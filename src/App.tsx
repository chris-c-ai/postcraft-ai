import { Link, Navigate, NavLink, Outlet, Route, Routes } from "react-router-dom";
import { SessieProvider, useSessie } from "./sessie";
import { supabase } from "./supabase";
import { Taal, useTaal } from "./taal";
import Abonnement from "./pages/Abonnement";
import Geschiedenis from "./pages/Geschiedenis";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Schrijven from "./pages/Schrijven";

function Kop() {
  const { t, taal, zetTaal } = useTaal();
  const { sessie } = useSessie();
  return (
    <header className="kop">
      <Link to="/" className="merk"><img src="/icoon.svg" alt="" width="28" height="28" />PostCraft AI</Link>
      {sessie && (
        <nav>
          <NavLink to="/schrijven">{t.schrijven}</NavLink>
          <NavLink to="/geschiedenis">{t.geschiedenis}</NavLink>
          <NavLink to="/abonnement">{t.abonnement}</NavLink>
        </nav>
      )}
      <div className="kop-rechts">
        <select className="taalkeuze" aria-label={t.taal} value={taal} onChange={(e) => zetTaal(e.target.value as Taal)}>
          <option value="nl">NL</option><option value="fr">FR</option><option value="en">EN</option>
        </select>
        {sessie
          ? <button className="stil" onClick={() => void supabase.auth.signOut({ scope: "local" })}>{t.uitloggen}</button>
          : <Link className="stil" to="/login">{t.inloggen}</Link>}
      </div>
    </header>
  );
}

function Besloten() {
  const { sessie, klaar, profiel, fout, ververs } = useSessie();
  const { t } = useTaal();
  if (!klaar) return <p className="vlak">{t.laden}</p>;
  if (!sessie) return <Navigate to="/login" replace />;
  if (!profiel) return fout
    ? <div className="vlak"><p role="alert">{t.fouten.server}</p><button onClick={() => void ververs()}>{t.opnieuw}</button></div>
    : <p className="vlak">{t.laden}</p>;
  return <Outlet />;
}

export default function App() {
  return (
    <SessieProvider>
      <Kop />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route element={<Besloten />}>
            <Route path="/schrijven" element={<Schrijven />} />
            <Route path="/geschiedenis" element={<Geschiedenis />} />
            <Route path="/abonnement" element={<Abonnement />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </SessieProvider>
  );
}
