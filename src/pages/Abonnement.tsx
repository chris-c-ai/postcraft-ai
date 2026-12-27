import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSessie } from "../sessie";
import { roepAan } from "../supabase";
import { useTaal } from "../taal";
import { PLANNEN } from "../types";

export default function Abonnement() {
  const { t, taal } = useTaal();
  const { profiel, verbruikt, limiet, ververs } = useSessie();
  const [params] = useSearchParams();
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");
  const wacht = params.has("betaald") && profiel!.plan === "gratis";

  useEffect(() => { void ververs(); }, [ververs]);
  // Na betaling komt de bevestiging van Stripe enkele seconden later binnen.
  useEffect(() => {
    if (!wacht) return;
    let n = 0;
    const timer = setInterval(() => { if (++n > 20) clearInterval(timer); else void ververs(); }, 3000);
    return () => clearInterval(timer);
  }, [wacht, ververs]);

  async function naarStripe(body: Record<string, unknown>) {
    setBezig(true); setFout("");
    try { window.location.assign((await roepAan<{ url: string }>("pc-betalen", body)).url); }
    catch (e) { setFout((e as Error).message); setBezig(false); }
  }
  const datum = (d: string) => new Date(d).toLocaleDateString(taal, { day: "numeric", month: "long", year: "numeric" });
  const p = profiel!, betalend = p.plan !== "gratis";

  return (
    <div className="smal">
      <h1>{t.abonnement}</h1>
      {wacht && <p className="melding" role="status">{t.betaald}</p>}
      {p.abonnement_status === "past_due" && <p className="fout" role="alert">{t.mislukt}</p>}
      <section className="huidig">
        <p>{t.huidig}: <b>{PLANNEN.find((x) => x.code === p.plan)!.naam}</b></p>
        <progress value={verbruikt} max={limiet} aria-label={t.dezeMaand(verbruikt, limiet)} />
        <p className="klein">{t.dezeMaand(verbruikt, limiet)}</p>
        {betalend && (p.stopt_op ? <p>{t.stopt} {datum(p.stopt_op)}</p> : p.periode_tot && <p>{t.verlengt} {datum(p.periode_tot)}</p>)}
        {p.stripe_klant_id && <button className="tweede" disabled={bezig} onClick={() => void naarStripe({ actie: "beheren" })}>{t.beheren}</button>}
      </section>
      {!betalend && (
        <section className="prijzen">
          <ul>
            {PLANNEN.filter((x) => x.code !== "gratis").map((x) => (
              <li key={x.code}>
                <h3>{x.naam}</h3><p><b>€ {x.prijs}</b> {t.perMaand}</p><p>{x.posts} {t.postsPerMaand}</p>
                <button disabled={bezig || wacht} onClick={() => void naarStripe({ actie: "starten", plan: x.code })}>{t.naarX} {x.naam}</button>
              </li>
            ))}
          </ul>
          <p className="klein">{t.herschrijvenInbegrepen}</p>
        </section>
      )}
      {fout && <p className="fout" role="alert">{t.fouten[fout] ?? t.fouten.server}</p>}
    </div>
  );
}
