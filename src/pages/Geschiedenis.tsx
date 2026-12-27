import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BerichtKaart from "../BerichtKaart";
import { supabase } from "../supabase";
import { useTaal } from "../taal";
import { Bericht, PLATFORMEN } from "../types";

const PER_KEER = 30;

export default function Geschiedenis() {
  const { t, taal } = useTaal();
  const [lijst, setLijst] = useState<Bericht[] | null>(null);
  const [meer, setMeer] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [wissen, setWissen] = useState<string | null>(null);
  const [fout, setFout] = useState(false);

  const laad = useCallback(async (voor?: string) => {
    let q = supabase.from("berichten").select("*").order("gemaakt_op", { ascending: false }).order("id").limit(PER_KEER);
    if (voor) q = q.lte("gemaakt_op", voor);
    const { data, error } = await q;
    setFout(!!error);
    if (error) return;
    // Posts van één notitie delen hun tijdstip, dus de grens komt mee terug en dubbels vallen hier weg.
    setLijst((l) => (voor && l ? [...l, ...(data as Bericht[]).filter((b) => !l.some((x) => x.id === b.id))] : (data as Bericht[])));
    setMeer(data.length === PER_KEER);
  }, []);
  useEffect(() => { void laad(); }, [laad]);

  async function verwijder(id: string) {
    const { error } = await supabase.from("berichten").delete().eq("id", id);
    setFout(!!error);
    if (!error) setLijst((l) => l!.filter((b) => b.id !== id));
    setWissen(null);
  }

  return (
    <div className="smal">
      <h1>{t.geschiedenis}</h1>
      {fout && <p className="fout" role="alert">{t.fouten.server} <button className="stil" onClick={() => void laad()}>{t.opnieuw}</button></p>}
      {!lijst && !fout && <p>{t.laden}</p>}
      {lijst?.length === 0 && <div className="leeg"><p>{t.geenGeschiedenis}</p><Link className="knop" to="/schrijven">{t.eerste}</Link></div>}
      <ul className="lijst">
        {lijst?.map((b) => (
          <li key={b.id}>
            <button className="regel" aria-expanded={open === b.id} onClick={() => { setOpen(open === b.id ? null : b.id); setWissen(null); }}>
              <span className="klein">{new Date(b.gemaakt_op).toLocaleDateString(taal, { day: "numeric", month: "short", year: "numeric" })}</span>
              <b>{PLATFORMEN[b.platform]}</b>
              <span className="begin" dir="auto">{b.tekst}</span>
            </button>
            {open === b.id && (
              <>
                <div className="briefje mini"><strong>{t.notitie}</strong><p dir="auto">{b.notitie}</p></div>
                <BerichtKaart bericht={b} gewijzigd={(n) => setLijst((l) => l!.map((x) => (x.id === n.id ? n : x)))}
                  extra={wissen === b.id
                    ? <span className="zeker">{t.zeker} <button className="stil gevaar" onClick={() => void verwijder(b.id)}>{t.ja}</button> <button className="stil" onClick={() => setWissen(null)}>{t.nee}</button></span>
                    : <button className="stil" onClick={() => setWissen(b.id)}>{t.verwijder}</button>} />
              </>
            )}
          </li>
        ))}
      </ul>
      {meer && lijst && <button className="tweede" onClick={() => void laad(lijst[lijst.length - 1].gemaakt_op)}>{t.meer}</button>}
    </div>
  );
}
