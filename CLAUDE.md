# PostCraft AI

Maakt van een losse notitie posts voor LinkedIn, Instagram, Facebook en X. Abonnementen via Stripe. Heropgebouwd op 27/12/2026, omdat de oude code (Replit) niet in GitHub stond.

## Opbouw
- `src/`: de app (React + Vite). Site in NL, FR en EN (`src/taal.tsx`), posts in 12 talen.
- `supabase/functions/`: `pc-genereer`, `pc-herschrijf`, `pc-betalen` (Stripe-link), `pc-stripe-webhook`.
- `supabase/migrations/`: database. Supabase-project `postcraft-ai` (`vhmbmburczpfkhnjmvhr`, Frankfurt).

## Werkregels
- Een wijziging op `main` gaat automatisch online via Netlify (project `postcraftai-app`, https://postcraftai-app.netlify.app). Upload niets rechtstreeks.
- `.env.production` bevat enkel publieke gegevens.
- Codenamen in het Nederlands. Elke tekst op het scherm in de drie talen.
- Nieuwe databasewijziging = nieuwe migratie. Pas nooit een migratie aan die al live staat. Elke nieuwe tabel krijgt RLS.
- De browser mag plan, verbruik en teksten enkel lezen. Schrijven gebeurt in de functies. Zo kan niemand zichzelf een betaald plan geven.
- Prijzen en limieten staan op drie plaatsen die gelijk moeten zijn: tabel `plannen`, `src/types.ts` en de prijzen in Stripe.
- Nooit geheime sleutels in GitHub. Ze staan in Supabase onder Edge Functions, Secrets (lijst in `.env.example`).
- `supabase/` gaat niet mee met Netlify: zet functies en migraties apart in Supabase.
- Controleer na wijzigingen: `npm run typecheck` en `npm run build`.
- De oude tabellen `users` en `posts` niet wissen zonder akkoord van Christophe.
