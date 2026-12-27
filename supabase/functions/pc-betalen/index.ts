// Geeft een link naar Stripe: betalen voor een nieuw abonnement, of het bestaande beheren en opzeggen.
import { APP_URL, Fout, metLogin } from "../_shared/common.ts";
import { prijsVan, stripe } from "../_shared/stripe.ts";

const portaal = (klant: string) =>
  stripe<{ url: string }>("POST", "billing_portal/sessions", { customer: klant, return_url: `${APP_URL}/abonnement` });

Deno.serve(metLogin(async (body, profiel, db) => {
  if (body.actie === "beheren") {
    if (!profiel.stripe_klant_id) throw new Fout("ongeldig");
    return { url: (await portaal(profiel.stripe_klant_id)).url };
  }

  const plan = String(body.plan);
  if (body.actie !== "starten" || !["pro", "agency"].includes(plan)) throw new Fout("ongeldig");
  const prijs = prijsVan(plan);
  if (!prijs) throw new Fout("instelling", 500);

  let klant = profiel.stripe_klant_id;
  if (!klant) {
    klant = (await stripe<{ id: string }>("POST", "customers", { email: profiel.email, "metadata[gebruiker_id]": profiel.id }, `klant-${profiel.id}`)).id;
    const { error } = await db.from("profielen").update({ stripe_klant_id: klant }).eq("id", profiel.id);
    if (error) throw error;
  }
  // Vraag het aan Stripe zelf, zodat niemand door een trage webhook twee keer betaalt.
  const lopend = await stripe<{ data: { status: string }[] }>("GET", "subscriptions", { customer: klant, limit: "10" });
  if (lopend.data.some((a) => ["active", "trialing", "past_due", "unpaid"].includes(a.status))) return { url: (await portaal(klant)).url };

  const sessie = await stripe<{ url: string }>("POST", "checkout/sessions", {
    mode: "subscription", customer: klant, "line_items[0][price]": prijs, "line_items[0][quantity]": "1",
    success_url: `${APP_URL}/abonnement?betaald=1`, cancel_url: `${APP_URL}/abonnement`,
  });
  return { url: sessie.url };
}));
