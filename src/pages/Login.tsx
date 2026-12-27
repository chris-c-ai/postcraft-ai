import { FormEvent, useState } from "react";
import { Navigate } from "react-router-dom";
import { useSessie } from "../sessie";
import { supabase } from "../supabase";
import { useTaal } from "../taal";

export default function Login() {
  const { t } = useTaal();
  const { sessie } = useSessie();
  const [email, setEmail] = useState("");
  const [stand, setStand] = useState<"open" | "bezig" | "verstuurd">("open");
  // Een verlopen link komt hier terug met een foutcode in het adres.
  const [fout, setFout] = useState(() => (/error(_code)?=/.test(window.location.hash + window.location.search) ? "link" : ""));
  if (sessie) return <Navigate to="/schrijven" replace />;

  async function stuur(e: FormEvent) {
    e.preventDefault();
    setStand("bezig"); setFout("");
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/login` } });
    if (error) { setFout("mail"); setStand("open"); } else setStand("verstuurd");
  }
  return (
    <div className="login briefje">
      <h1>{t.loginTitel}</h1>
      {stand === "verstuurd" ? (
        <><p role="status">{t.linkVerstuurd} <b>{email}</b>.</p><button className="stil" onClick={() => setStand("open")}>{t.anderAdres}</button></>
      ) : (
        <form onSubmit={(e) => void stuur(e)}>
          <p>{t.loginTekst}</p>
          <label htmlFor="email">{t.email}</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {fout && <p className="fout" role="alert">{t.fouten[fout]}</p>}
          <button disabled={stand === "bezig"}>{t.stuurLink}</button>
        </form>
      )}
    </div>
  );
}
