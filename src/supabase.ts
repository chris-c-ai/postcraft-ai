import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL as string, import.meta.env.VITE_SUPABASE_ANON_KEY as string);

/** Roept een Edge Function aan als de ingelogde gebruiker. Een fout draagt de code van de server. */
export async function roepAan<T>(naam: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(naam, { body });
  if (error) {
    let code = "server";
    try { const j = await (error as { context?: Response }).context?.json(); if (j?.fout) code = j.fout; } catch { /* geen json */ }
    throw new Error(code);
  }
  return data as T;
}
