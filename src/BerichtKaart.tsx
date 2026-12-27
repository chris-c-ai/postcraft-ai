import { FormEvent, ReactNode, useState } from "react";
import { roepAan, supabase } from "./supabase";
import { useTaal } from "./taal";
import { Bericht, MAX_HERSCHRIJVINGEN, PLATFORMEN } from "./types";

export default function BerichtKaart({ bericht: b, gewijzigd, extra }: { bericht: Bericht; gewijzigd: (b: Bericht) => void; extra?: ReactNode }) {
  const { t } = useTaal();
  const [opmerking, setOpmerking] = useState("");
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");
  const [gekopieerd, setGekopieerd] = useState(false);
  const [versies, setVersies] = useState<{ id: number; tekst: string; opmerking: string | null }[] | null>(null);
  const over = MAX_HERSCHRIJVINGEN - b.herschrijvingen;

  async function kopieer() {
    try { await navigator.clipboard.writeText(b.tekst); setGekopieerd(true); setTimeout(() => setGekopieerd(false), 2000); } catch { /* geen toegang tot het klembord */ }
  }
  async function herschrijf(e: FormEvent) {
    e.preventDefault();
    setBezig(true); setFout("");
    try {
      const { bericht } = await roepAan<{ bericht: Bericht }>("pc-herschrijf", { bericht_id: b.id, opmerking });
      gewijzigd(bericht); setOpmerking(""); setVersies(null);
    } catch (err) { setFout((err as Error).message); }
    setBezig(false);
  }
  async function toonVersies() {
    if (versies) return setVersies(null);
    const { data, error } = await supabase.from("versies").select("id, tekst, opmerking").eq("bericht_id", b.id).order("id", { ascending: false });
    if (error) setFout("server"); else setVersies(data);
  }

  return (
    <article className="bericht">
      <header>
        <h3>{PLATFORMEN[b.platform]}</h3>
        <span className="klein">{[...b.tekst].length} {t.tekens}</span>
        <button className="tweede" onClick={() => void kopieer()}>{gekopieerd ? t.gekopieerd : t.kopieer}</button>
      </header>
      <p className="posttekst" dir="auto" lang={b.taal} aria-busy={bezig}>{b.tekst}</p>
      {over > 0 && (
        <form className="herschrijf" onSubmit={(e) => void herschrijf(e)}>
          <label htmlFor={`h-${b.id}`}>{t.watAnders}</label>
          <div>
            <input id={`h-${b.id}`} value={opmerking} onChange={(e) => setOpmerking(e.target.value)} placeholder={t.watAndersVb} minLength={2} maxLength={500} required disabled={bezig} />
            <button className="tweede" disabled={bezig}>{bezig ? t.herschrijvenBezig : t.herschrijf}</button>
          </div>
        </form>
      )}
      {fout && <p className="fout" role="alert">{t.fouten[fout] ?? t.fouten.server}</p>}
      <footer>
        <span className="klein">{t.nogKeer(over)}</span>
        {b.herschrijvingen > 0 && <button className="stil" aria-expanded={!!versies} onClick={() => void toonVersies()}>{t.vorige}</button>}
        {extra}
      </footer>
      {versies?.map((v) => <div className="versie" key={v.id}>{v.opmerking && <p className="klein">{t.watAnders} {v.opmerking}</p>}<p className="posttekst" dir="auto">{v.tekst}</p></div>)}
    </article>
  );
}
