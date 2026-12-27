// Kleine Stripe-client. De versie staat vast, zodat velden niet verschuiven als het account een nieuwere versie gebruikt.
import { Fout } from "./common.ts";

export interface Abonnement {
  id: string; customer: string; status: string; current_period_end: number;
  cancel_at: number | null; cancel_at_period_end: boolean; items: { data: { price: { id: string } }[] };
}

export async function stripe<T>(methode: "GET" | "POST", pad: string, velden: Record<string, string> = {}, idempotent?: string): Promise<T> {
  const sleutel = Deno.env.get("STRIPE_SECRET_KEY");
  if (!sleutel) throw new Fout("instelling", 500);
  const q = new URLSearchParams(velden).toString();
  const res = await fetch(`https://api.stripe.com/v1/${pad}${methode === "GET" && q ? `?${q}` : ""}`, {
    method: methode,
    headers: {
      Authorization: `Bearer ${sleutel}`, "Stripe-Version": "2023-10-16", "Content-Type": "application/x-www-form-urlencoded",
      ...(idempotent ? { "Idempotency-Key": idempotent } : {}),
    },
    body: methode === "POST" ? q : undefined,
  });
  const data = await res.json();
  if (!res.ok) { console.error("Stripe", res.status, data?.error?.message); throw new Fout("betaling", 502); }
  return data as T;
}

export const prijsVan = (plan: string) => Deno.env.get(`STRIPE_PRIJS_${plan.toUpperCase()}`);
export const planVan = (prijs: string | undefined) => ["pro", "agency"].find((p) => prijs && prijsVan(p) === prijs);

/** Controleert de Stripe-handtekening op de ruwe tekst (HMAC-SHA256, max. 5 minuten oud). */
export async function handtekeningKlopt(ruw: string, kop: string, geheim: string): Promise<boolean> {
  const delen = kop.split(",").map((d) => d.trim().split("=") as [string, string]);
  const t = delen.find(([k]) => k === "t")?.[1];
  if (!t || !(Math.abs(Date.now() / 1000 - Number(t)) <= 300)) return false;
  const enc = new TextEncoder();
  const sleutel = await crypto.subtle.importKey("raw", enc.encode(geheim), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const [k, v] of delen) {
    if (k !== "v1" || !/^[0-9a-f]{64}$/.test(v)) continue;
    const bytes = Uint8Array.from(v.match(/../g)!, (h) => parseInt(h, 16));
    if (await crypto.subtle.verify("HMAC", sleutel, bytes, enc.encode(`${t}.${ruw}`))) return true;
  }
  return false;
}
