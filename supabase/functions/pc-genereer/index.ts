// Maakt per gekozen platform één post van een notitie. Elke post telt voor één in het maandverbruik.
import { Fout, metLogin } from "../_shared/common.ts";
import { PLATFORMEN, schrijf, TALEN, TONEN } from "../_shared/schrijver.ts";

Deno.serve(metLogin(async (body, profiel, db) => {
  const notitie = typeof body.notitie === "string" ? body.notitie.trim() : "";
  const toon = String(body.toon), taal = String(body.taal);
  const platformen = Array.isArray(body.platformen) ? [...new Set(body.platformen.map(String))] : [];
  if (notitie.length < 10 || notitie.length > 3000 || !Object.hasOwn(TONEN, toon) || !Object.hasOwn(TALEN, taal)
    || !platformen.length || platformen.some((p) => !Object.hasOwn(PLATFORMEN, p))) throw new Fout("ongeldig");

  const { data: mag, error } = await db.rpc("pc_reserveer", { p_gebruiker: profiel.id, p_aantal: platformen.length });
  if (error) throw error;
  if (!mag) throw new Fout("limiet", 402);

  try {
    const teksten = await Promise.all(platformen.map((p) => schrijf(notitie, p, toon, taal)));
    const { data: berichten, error: fout } = await db.from("berichten").insert(
      platformen.map((platform, i) => ({ gebruiker_id: profiel.id, notitie, platform, toon, taal, tekst: teksten[i] })),
    ).select();
    if (fout) throw fout;
    return { berichten };
  } catch (e) {
    // Mislukt: niets aanrekenen.
    const { error: terug } = await db.rpc("pc_geef_terug", { p_gebruiker: profiel.id, p_aantal: platformen.length });
    if (terug) console.error("Teruggeven mislukt", terug);
    throw e;
  }
}));
