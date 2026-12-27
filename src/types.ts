export type Platform = "linkedin" | "instagram" | "facebook" | "x";
export type PlanCode = "gratis" | "pro" | "agency";
export interface Bericht {
  id: string; notitie: string; platform: Platform; toon: string; taal: string; tekst: string; herschrijvingen: number; gemaakt_op: string;
}
export interface Profiel {
  id: string; email: string; plan: PlanCode; stripe_klant_id: string | null; abonnement_status: string | null; periode_tot: string | null; stopt_op: string | null;
}
export const PLATFORMEN: Record<Platform, string> = { linkedin: "LinkedIn", instagram: "Instagram", facebook: "Facebook", x: "X" };
export const POSTTALEN: Record<string, string> = {
  nl: "Nederlands", fr: "Français", en: "English", de: "Deutsch", es: "Español", it: "Italiano",
  pt: "Português", pl: "Polski", sv: "Svenska", da: "Dansk", tr: "Türkçe", ar: "العربية",
};
/** Moet gelijk zijn aan de tabel `plannen` in de database. */
export const PLANNEN: { code: PlanCode; naam: string; prijs: number; posts: number }[] = [
  { code: "gratis", naam: "Gratis", prijs: 0, posts: 10 },
  { code: "pro", naam: "Pro", prijs: 19, posts: 200 },
  { code: "agency", naam: "Agency", prijs: 49, posts: 1000 },
];
export const MAX_HERSCHRIJVINGEN = 5;
