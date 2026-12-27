// Houdt het plan gelijk met Stripe. Haalt bij elk bericht het abonnement opnieuw op, dus volgorde en herhaling maken niet uit.
import { admin, APP_URL } from "../_shared/common.ts";
import { Abonnement, handtekeningKlopt, planVan, stripe } from "../_shared/stripe.ts";

const datum = (s: number | null) => (s ? new Date(s * 1000).toISOString() : null);

async function welkom(email: string, plan: string) {
  const sleutel = Deno.env.get("RESEND_API_KEY"), van = Deno.env.get("MAIL_AFZENDER");
  if (!sleutel || !van) return;
  const naam = plan === "agency" ? "Agency" : "Pro";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${sleutel}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: van, to: [email], subject: `PostCraft AI ${naam} is active`,
      text: `Your PostCraft AI ${naam} plan is active.\n\nStart writing: ${APP_URL}/schrijven\nManage or cancel your plan: ${APP_URL}/abonnement`,
    }),
  });
  if (!res.ok) console.error("Resend", res.status);
}

Deno.serve(async (req) => {
  const geheim = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  const ruw = await req.text();
  if (!geheim || !(await handtekeningKlopt(ruw, req.headers.get("stripe-signature") ?? "", geheim))) return new Response("handtekening", { status: 400 });

  try {
    const { type, data: { object } } = JSON.parse(ruw);
    const id = type.startsWith("customer.subscription.") ? object.id : type === "checkout.session.completed" ? object.subscription : null;
    if (!id) return new Response("ok");

    const abo = await stripe<Abonnement>("GET", `subscriptions/${id}`);
    const db = admin();
    const { data: profiel, error } = await db.from("profielen").select("*").eq("stripe_klant_id", abo.customer).maybeSingle();
    if (error) throw error;
    if (!profiel) { console.error("Geen profiel voor", abo.customer); return new Response("ok"); }

    const loopt = ["active", "trialing", "past_due"].includes(abo.status);
    // Een oud, gestopt abonnement mag een nieuwer lopend abonnement niet uitzetten.
    if (!loopt && profiel.abonnement_id && profiel.abonnement_id !== abo.id) return new Response("ok");
    const plan = loopt ? planVan(abo.items.data[0]?.price.id) : "gratis";
    if (!plan) throw new Error(`Onbekende prijs in abonnement ${abo.id}`);

    const { error: fout } = await db.from("profielen").update({
      plan, abonnement_id: abo.id, abonnement_status: abo.status, periode_tot: datum(abo.current_period_end),
      stopt_op: datum(abo.cancel_at ?? (abo.cancel_at_period_end ? abo.current_period_end : null)),
    }).eq("id", profiel.id);
    if (fout) throw fout;
    if (loopt && profiel.abonnement_id !== abo.id) await welkom(profiel.email, plan);
    return new Response("ok");
  } catch (e) {
    console.error(e);
    return new Response("fout", { status: 500 }); // Stripe probeert later opnieuw.
  }
});
