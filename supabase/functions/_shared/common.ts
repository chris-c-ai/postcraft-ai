// Gedeelde hulpfuncties voor de PostCraft-functies.
import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2";

const zonderSlash = (s: string) => s.trim().replace(/\/+$/, "");
export const APP_URL = zonderSlash(Deno.env.get("APP_URL") ?? "https://postcraftai.org");
const ORIGINS = [APP_URL, ...(Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map(zonderSlash).filter(Boolean)];

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

export const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

/** Fout met een code die de app in de taal van de gebruiker toont. */
export class Fout extends Error {
  constructor(public code: string, public status = 400) { super(code); }
}

export const admin = (): SupabaseClient =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

export interface Profiel { id: string; email: string; plan: string; stripe_klant_id: string | null; abonnement_id: string | null }

/** Handelt CORS, login en fouten af. `werk` krijgt enkel een geldig aangemelde gebruiker. */
export function metLogin(werk: (body: Record<string, unknown>, profiel: Profiel, db: SupabaseClient) => Promise<unknown>) {
  return async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    try {
      if (req.method !== "POST") throw new Fout("ongeldig", 405);
      const db = admin();
      const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
      const { data: { user } } = await db.auth.getUser(token);
      if (!user) throw new Fout("login", 401);
      const { data: profiel } = await db.from("profielen").select("*").eq("id", user.id).maybeSingle();
      if (!profiel) throw new Fout("login", 401);
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== "object") throw new Fout("ongeldig");
      return json(req, await werk(body, profiel as Profiel, db));
    } catch (e) {
      if (e instanceof Fout) return json(req, { fout: e.code }, e.status);
      console.error(e);
      return json(req, { fout: "server" }, 500);
    }
  };
}
