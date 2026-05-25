# PostCraft AI — Stap-voor-stap handleiding
## Van nul naar live en geld verdienen in 45 minuten

---

## STAP 1 — Accounts aanmaken (15 min)

### 1A · Supabase (database + login)
1. Ga naar **supabase.com** → "Start your project" → maak gratis account
2. Klik **"New Project"** → geef het een naam (bijv. `postcraft`) → kies een sterk wachtwoord → kies regio **West EU (Frankfurt)**
3. Wacht 2 min tot project klaar is
4. Ga naar **Settings → API** en kopieer:
   - **Project URL** → dit is je `SUPABASE_URL`
   - **service_role** key (niet de anon key!) → dit is je `SUPABASE_SERVICE_ROLE_KEY`
5. Ga naar **SQL Editor → New Query** → plak de volledige inhoud van `supabase-schema.sql` → klik **Run**
   - Je ziet nu `users` en `posts` tabellen verschijnen in Table Editor ✅

### 1B · Stripe (betalingen)
1. Ga naar **stripe.com** → maak gratis account → verifieer je e-mail
2. Ga naar **Developers → API keys**
3. Kopieer **Secret key** (`sk_test_...` voor testen, later `sk_live_...`)
4. Ga naar **Settings → Billing → Customer portal** → activeer en sla op
   (Dit laat klanten hun abo zelf beheren/opzeggen)
5. Webhook komt later (na deploy)

### 1C · Resend (e-mails)
1. Ga naar **resend.com** → maak gratis account
2. Ga naar **API Keys → Create API Key** → kopieer de key
3. Ga naar **Domains → Add Domain** → voeg jouw domeinnaam toe
   - Volg de DNS instructies (of sla over voor nu en gebruik het test domein)
4. In `lib/emails.js` regel 3: verander `hello@postcraftai.com` naar `onboarding@resend.dev` voor nu

---

## STAP 2 — Vercel deploy (10 min)

### Installeer Node.js (als je dat nog niet hebt)
Download van **nodejs.org** → installeer → herstart terminal

### Deploy
Open **Terminal** (Mac/Linux) of **Command Prompt** (Windows):

```bash
# Installeer Vercel CLI
npm install -g vercel

# Ga naar de projectmap (pas pad aan naar waar je de zip uitpakte)
cd postcraft-full

# Installeer dependencies
npm install

# Deploy
vercel

# Volg de stappen:
# → Set up and deploy? Y
# → Which scope? kies jouw account
# → Link to existing project? N
# → Project name: postcraft-ai (of een andere naam)
# → Directory: ./ (enter)
# → Override settings? N
```

Na deploy krijg je een URL zoals: `https://postcraft-ai-abc123.vercel.app`
Noteer deze URL — je hebt hem nodig voor de volgende stap.

---

## STAP 3 — Environment Variables instellen (5 min)

1. Ga naar **vercel.com** → jouw project → **Settings → Environment Variables**
2. Voeg deze 6 variabelen toe (kopieer uit `.env.example`):

| Naam | Waarde | Waar vinden |
|------|--------|-------------|
| `STRIPE_SECRET_KEY` | `sk_test_xxx` | Stripe → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | `whsec_xxx` | Wordt aangemaakt in stap 4 |
| `SUPABASE_URL` | `https://xxx.supabase.co` | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` | Supabase → Settings → API |
| `RESEND_API_KEY` | `re_xxx` | Resend → API Keys |
| `ANTHROPIC_API_KEY` | `sk-ant-xxx` | console.anthropic.com |
| `APP_URL` | `https://jouw-url.vercel.app` | Jouw Vercel URL |

3. Klik **Redeploy** na het toevoegen

---

## STAP 4 — Stripe Webhook instellen (5 min)

1. Ga naar **Stripe → Developers → Webhooks → Add endpoint**
2. **Endpoint URL**: `https://JOUW-VERCEL-URL.vercel.app/api/webhook`
3. **Events** — selecteer:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Klik **Add endpoint**
5. Kopieer de **Signing secret** (`whsec_xxx`)
6. Ga terug naar Vercel → Settings → Environment Variables → update `STRIPE_WEBHOOK_SECRET`
7. Klik **Redeploy**

---

## STAP 5 — Testen (5 min)

1. Ga naar jouw live URL
2. Registreer een account
3. Genereer een post (controleer of hij in Supabase verschijnt: Table Editor → posts)
4. Klik **Upgrade naar Pro**
5. Je wordt doorgestuurd naar Stripe Checkout
6. Gebruik testkaart: **4242 4242 4242 4242** · vervaldatum: 12/26 · CVV: 123
7. Na betaling: controleer of je plan in Supabase op `pro` staat (Table Editor → users)
8. Check of je een welkomstmail hebt ontvangen in Resend → Emails

Alles werkt? ✅ Je bent live!

---

## STAP 6 — Live zetten (echte betalingen)

1. In Stripe: schakel van **Test mode** naar **Live mode** (toggle rechtsboven)
2. Kopieer je live **Secret key** (`sk_live_xxx`)
3. Maak een nieuwe webhook aan voor live mode (zelfde URL, zelfde events)
4. Update in Vercel: `STRIPE_SECRET_KEY` en `STRIPE_WEBHOOK_SECRET` naar live versies
5. Klik **Redeploy**
6. Klaar — je ontvangt nu echt geld 💰

---

## STAP 7 — Eigen domeinnaam (optioneel, ~10 min)

1. Koop een domein op **namecheap.com** of **porkbun.com** (~€10/jaar)
2. In Vercel → **Settings → Domains → Add**
3. Voer je domeinnaam in en volg de DNS instructies
4. Update `APP_URL` in environment variables naar je echte domein
5. Redeploy

---

## Wat je verdient

| Klanten | Plan | Maandelijks |
|---------|------|-------------|
| 10 Pro | €19 | €190/mnd |
| 50 Pro | €19 | €950/mnd |
| 100 Pro | €19 | **€1.900/mnd** |
| 20 Agency | €49 | €980/mnd |

Stripe neemt ~2.9% + €0.30 per transactie.

---

## Hulp nodig?

Stuur de exacte foutmelding naar Claude — ik los het op.
