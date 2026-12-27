import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { PLANNEN, Profiel } from "./types";

interface Stand { sessie: Session | null; klaar: boolean; profiel: Profiel | null; verbruikt: number; limiet: number; fout: boolean; ververs: () => Promise<void> }
const Ctx = createContext<Stand>(null!);
export const useSessie = () => useContext(Ctx);

/** Eerste dag van deze maand in Brussel, zoals pc_maand() in de database. */
const maand = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Brussels" }).slice(0, 7) + "-01";

export function SessieProvider({ children }: { children: ReactNode }) {
  const [sessie, setSessie] = useState<Session | null>(null);
  const [klaar, setKlaar] = useState(false);
  const [profiel, setProfiel] = useState<Profiel | null>(null);
  const [verbruikt, setVerbruikt] = useState(0);
  const [fout, setFout] = useState(false);
  const id = sessie?.user.id;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSessie(data.session); setKlaar(true); }, () => setKlaar(true));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSessie(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const ververs = useCallback(async () => {
    if (!id) return;
    const [p, v] = await Promise.all([
      supabase.from("profielen").select("*").eq("id", id).maybeSingle(),
      supabase.from("verbruik").select("aantal").eq("gebruiker_id", id).eq("maand", maand()).maybeSingle(),
    ]);
    setFout(!!p.error || !!v.error || !p.data);
    if (p.data) setProfiel(p.data as Profiel);
    if (!v.error) setVerbruikt(v.data?.aantal ?? 0);
  }, [id]);

  useEffect(() => { setProfiel(null); setVerbruikt(0); void ververs(); }, [ververs]);

  const limiet = PLANNEN.find((p) => p.code === profiel?.plan)?.posts ?? 0;
  return <Ctx.Provider value={{ sessie, klaar, profiel, verbruikt, limiet, fout, ververs }}>{children}</Ctx.Provider>;
}
