import { useState } from "react";
import { Link } from "react-router-dom";
import { useSessie } from "../sessie";
import { useTaal } from "../taal";
import { PLANNEN, Platform, PLATFORMEN } from "../types";

export default function Landing() {
  const { t } = useTaal();
  const { sessie } = useSessie();
  const [p, setP] = useState<Platform>("linkedin");
  const start = sessie ? "/schrijven" : "/login";
  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-tekst">
          <h1>{t.heroTitel}</h1>
          <p>{t.heroTekst}</p>
          <Link className="knop" to={start}>{sessie ? t.schrijven : t.startGratis}</Link>
          <p className="klein">{t.gratisUitleg}</p>
        </div>
        <figure className="demo" aria-label={t.voorbeeld}>
          <div className="briefje"><strong>{t.jouwNotitie}</strong><p>{t.demoNotitie}</p></div>
          <div className="bericht">
            <div className="keuzes" role="group" aria-label={t.waarvoor}>
              {(Object.keys(PLATFORMEN) as Platform[]).map((k) => <button key={k} aria-pressed={k === p} onClick={() => setP(k)}>{PLATFORMEN[k]}</button>)}
            </div>
            <p className="posttekst" aria-live="polite">{t.demo[p]}</p>
          </div>
          <figcaption className="klein">{t.voorbeeld}</figcaption>
        </figure>
      </section>
      <section className="feiten">
        <h2>{t.feitTitel}</h2>
        <dl>{t.feiten.map(([kop, tekst]) => <div key={kop}><dt>{kop}</dt><dd>{tekst}</dd></div>)}</dl>
      </section>
      <section className="prijzen">
        <h2>{t.prijzen}</h2>
        <ul>
          {PLANNEN.map((pl) => (
            <li key={pl.code}>
              <h3>{pl.naam}</h3>
              <p><b>€ {pl.prijs}</b> {t.perMaand}</p>
              <p>{pl.posts} {t.postsPerMaand}</p>
              <Link className="tweede" to={sessie ? "/abonnement" : "/login"}>{t.naarX} {pl.naam}</Link>
            </li>
          ))}
        </ul>
        <p className="klein">{t.herschrijvenInbegrepen}</p>
      </section>
    </div>
  );
}
