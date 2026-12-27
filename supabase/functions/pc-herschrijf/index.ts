// Herschrijft een post met feedback. Tot 5 keer per post, telt niet mee in het maandverbruik.
import { Fout, metLogin } from "../_shared/common.ts";
import { herschrijf } from "../_shared/schrijver.ts";

Deno.serve(metLogin(async (body, profiel, db) => {
  const id = String(body.bericht_id);
  const opmerking = typeof body.opmerking === "string" ? body.opmerking.trim() : "";
  if (!/^[0-9a-f-]{36}$/i.test(id) || opmerking.length < 2 || opmerking.length > 500) throw new Fout("ongeldig");

  const { data, error } = await db.rpc("pc_start_herschrijving", { p_gebruiker: profiel.id, p_bericht: id });
  if (error) throw error;
  if (!data?.length) throw new Fout("herschrijflimiet", 402);

  try {
    const tekst = await herschrijf(data[0], opmerking);
    const { data: nieuw, error: fout } = await db.rpc("pc_bewaar_herschrijving", { p_bericht: id, p_tekst: tekst, p_opmerking: opmerking });
    if (fout) throw fout;
    return { bericht: nieuw[0] };
  } catch (e) {
    const { error: terug } = await db.rpc("pc_stop_herschrijving", { p_bericht: id });
    if (terug) console.error("Teruggeven mislukt", terug);
    throw e;
  }
}));
