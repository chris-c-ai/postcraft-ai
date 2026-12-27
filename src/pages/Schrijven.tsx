import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import BerichtKaart from "../BerichtKaart";
import { useSessie } from "../sessie";
import { roepAan } from "../supabase";
import { useTaal } from "../taal";
import { Bericht, Platform, PLATFORMEN, POSTTALEN } from "../types";

export default function Schrijven() {
  const { t, taal } = useTaal();
  const { verbruikt, limiet, ververs } = useSessie();
  const [notitie, setNotitie] = useState("");
  const [platformen, setPlatformen] = useState<Platform[]>(["linkedin"]);
  const [toon, setToon] = useState("zakelijk");
  const [posttaal, setPosttaal] = useState<string>(taal);
  const [berichten, setBerichten] = useState<Bericht[]>([]);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  const wissel = (p: Platform) => setPlatformen((l) => (l.includes(p) ? l.filter((x) => x !== p) : [...l, p]));

  async function schrijf(e: FormEvent) {
    e.preventDefault();
    setBezig(true); setFout("");
    try {
      const r = await roepAan<{ berichten: Bericht[] }>("pc-genereer", { notitie, platformen, toon, taal: posttaal });
      setBerichten(r.berichten);
    } catch (err) { setFout((err as Error).message); }
    await ververs();
    setBezig(false);
  }

  return (
    <div className="werkblad">
      <form className="briefje" onSubmit={(e) => void schrijf(e)}>
        <h1><label htmlFor="notitie">{t.notitieVraag}</label></h1>
        <textarea id="notitie" rows={7} minLength={10} maxLength={3000} required value={notitie} onChange={(e) => setNotitie(e.target.value)} placeholder={t.notitieLeeg} aria-describedby="hulp" />
        <p id="hulp" className="klein">{t.notitieHulp}</p>
        <fieldset>
          <legend>{t.waarvoor}</legend>
          <div className="keuzes">
            {(Object.keys(PLATFORMEN) as Platform[]).map((p) => <button type="button" key={p} aria-pressed={platformen.includes(p)} onClick={() => wissel(p)}>{PLATFORMEN[p]}</button>)}
          </div>
        </fieldset>
        <div className="rij">
          <label>{t.toon}<select value={toon} onChange={(e) => setToon(e.target.value)}>{Object.entries(t.tonen).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>{t.inTaal}<select value={posttaal} onChange={(e) => setPosttaal(e.target.value)}>{Object.entries(POSTTALEN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
        {fout && <p className="fout" role="alert">{t.fouten[fout] ?? t.fouten.server} {fout === "limiet" && <Link to="/abonnement">{t.abonnement}</Link>}</p>}
        <button disabled={bezig || !platformen.length}>{bezig ? t.bezig : t.schrijf(platformen.length)}</button>
        <p className="klein">{t.over(Math.max(0, limiet - verbruikt), limiet)}</p>
      </form>
      <section className="resultaat" aria-live="polite" aria-busy={bezig}>
        {berichten.length
          ? berichten.map((b) => <BerichtKaart key={b.id} bericht={b} gewijzigd={(n) => setBerichten((l) => l.map((x) => (x.id === n.id ? n : x)))} />)
          : <p className="leeg">{bezig ? t.bezig : t.resultaatLeeg}</p>}
      </section>
    </div>
  );
}
