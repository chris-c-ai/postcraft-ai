# PostCraft AI

Zie `CLAUDE.md` voor de opbouw en de werkregels.

## Eerste keer online zetten
1. Supabase: project `postcraft-ai` heractiveren, oude gegevens nakijken (ook lopende abonnementen), dan de migratie uitvoeren.
   Het oude beleid `users_own_profile` laat gebruikers hun eigen plan wijzigen: schrijfrechten op de oude tabel `users` intrekken.
2. Supabase Auth: Site URL en redirect `https://<adres>/login`. Eigen mailserver (Resend) instellen voor de inloglinks.
3. Stripe: prijzen voor Pro (€ 19) en Agency (€ 49) per maand, klantenportaal aan, en een webhook naar
   `https://<ref>.supabase.co/functions/v1/pc-stripe-webhook` met `checkout.session.completed` en `customer.subscription.created`, `.updated`, `.deleted`.
4. Secrets invullen (zie `.env.example`) en de vier functies plaatsen. Alleen `pc-stripe-webhook` zonder JWT-controle.
5. Netlify: koppelen aan deze repository. De publieke Supabase-gegevens staan in `.env.production`.
6. Testen in de testmodus van Stripe, daarna pas echte sleutels en het domein.
7. Voorwaarden en privacyverklaring toevoegen voor de lancering.
