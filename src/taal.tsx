import { createContext, ReactNode, useContext, useEffect, useState } from "react";

const nl = {
  schrijven: "Schrijven", geschiedenis: "Geschiedenis", abonnement: "Abonnement", inloggen: "Inloggen", uitloggen: "Uitloggen", taal: "Taal van de site",
  heroTitel: "Jij noteert wat er gebeurde. PostCraft maakt er de post van.",
  heroTekst: "Voor zelfstandigen, coaches en kleine zaken die wel iets te vertellen hebben, maar geen avond willen besteden aan LinkedIn.",
  startGratis: "Gratis beginnen", gratisUitleg: "10 posts per maand. Geen kaart nodig.",
  voorbeeld: "Voorbeeld", jouwNotitie: "Jouw notitie",
  demoNotitie: "vandaag laatste werf vh jaar opgeleverd, badkamer. klant had 3 offertes, koos ons omdat we zelf belden toen levering tegels te laat was",
  demo: {
    linkedin: "“Jullie belden zelf toen het misliep.”\n\nVandaag leverden we onze laatste werf van het jaar op: een badkamer.\n\nDe klant had drie offertes liggen. Wat de doorslag gaf? De tegels kwamen te laat, en wij hingen als eerste aan de lijn.\n\nSlecht nieuws vertel je beter zelf, en meteen.\n\n#vakmanschap #renovatie",
    instagram: "Laatste werf van het jaar: check ✅\n\nEen badkamer waar we trots op zijn. De tegels kwamen te laat, dus belden we de klant zelf op. Precies daarom koos die voor ons.\n\n#badkamer #renovatie #vakmanschap",
    facebook: "De laatste werf van het jaar is opgeleverd! Een badkamer deze keer.\n\nDe klant koos ons uit drie offertes, omdat we zelf belden toen de tegels te laat waren. Zo werken we graag.",
    x: "Laatste werf van het jaar opgeleverd. De klant had 3 offertes en koos ons omdat we zelf belden toen de tegels te laat waren. Slecht nieuws breng je best zelf.",
  },
  feitTitel: "Wat je ervan mag verwachten",
  feiten: [
    ["Een versie per platform", "LinkedIn krijgt een verhaal, X krijgt één zin. Je kiest zelf voor welke platformen."],
    ["Niet goed? Zeg wat er anders moet", "“Korter” of “minder verkoperig” volstaat. Je kan elke post vijf keer laten herschrijven."],
    ["In 12 talen", "Schrijf je notitie in het Nederlands en krijg de post in het Frans, Duits of negen andere talen."],
  ],
  prijzen: "Prijzen", perMaand: "per maand", postsPerMaand: "posts per maand", herschrijvenInbegrepen: "Herschrijven telt niet mee. Maandelijks opzegbaar.",
  naarX: "Kies", loginTitel: "Inloggen of beginnen", loginTekst: "Vul je e-mailadres in. Je krijgt een link waarmee je meteen binnen bent, zonder wachtwoord.",
  email: "E-mailadres", stuurLink: "Stuur mij de link", linkVerstuurd: "Kijk in je mailbox. De link is verstuurd naar", anderAdres: "Ander adres gebruiken",
  notitieVraag: "Wat is er gebeurd?", notitieHulp: "Een paar losse woorden volstaan. PostCraft gebruikt alleen wat hier staat.",
  notitieLeeg: "bv. vandaag eerste klant die terugkwam na 2 jaar...",
  waarvoor: "Voor welke platformen?", toon: "Toon", inTaal: "Taal van de post",
  tonen: { zakelijk: "Zakelijk", warm: "Warm", direct: "Direct", luchtig: "Luchtig" } as Record<string, string>,
  schrijf: (n: number) => (n === 1 ? "Schrijf 1 post" : `Schrijf ${n} posts`), bezig: "Bezig met schrijven…",
  over: (n: number, t: number) => `Nog ${n} van ${t} posts deze maand`,
  resultaatLeeg: "Je posts verschijnen hier.", kopieer: "Kopieer", gekopieerd: "Gekopieerd", tekens: "tekens",
  watAnders: "Wat moet er anders?", watAndersVb: "bv. korter, en begin met de klant", herschrijf: "Herschrijf", herschrijvenBezig: "Bezig…",
  nogKeer: (n: number) => (n === 0 ? "Vijf keer herschreven, het maximum" : `Nog ${n} keer herschrijven`),
  vorige: "Vorige versies", geenGeschiedenis: "Nog geen posts. Je eerste post begint met een notitie.", eerste: "Schrijf je eerste post",
  meer: "Toon oudere posts", verwijder: "Verwijder", zeker: "Definitief verwijderen?", ja: "Verwijder", nee: "Annuleer", notitie: "Notitie",
  huidig: "Je huidige plan", dezeMaand: (n: number, t: number) => `${n} van ${t} posts gebruikt deze maand`, beheren: "Beheren of opzeggen",
  verlengt: "Wordt verlengd op", stopt: "Stopt op", mislukt: "De laatste betaling is mislukt. Pas je betaalgegevens aan via Beheren.",
  betaald: "Bedankt. Je betaling wordt verwerkt, je plan past zich zo aan.", laden: "Laden…", opnieuw: "Probeer opnieuw",
  fouten: {
    limiet: "Je hebt niet genoeg posts over deze maand. Kies minder platformen of een groter plan.", herschrijflimiet: "Deze post is al vijf keer herschreven.",
    login: "Je bent niet meer ingelogd. Log opnieuw in.", ai: "Het schrijven is niet gelukt. Er is niets aangerekend. Probeer het opnieuw.",
    betaling: "Stripe gaf een fout. Er is niets betaald. Probeer het opnieuw.", ongeldig: "Controleer wat je invulde en probeer het opnieuw.",
    instelling: "PostCraft is nog niet volledig ingesteld.", server: "Er ging iets mis bij ons. Probeer het opnieuw.", mail: "De link kon niet verstuurd worden. Wacht een minuut en probeer het opnieuw.",
    link: "Deze link is verlopen of al gebruikt. Vraag een nieuwe aan.",
  } as Record<string, string>,
};
type Teksten = typeof nl;

const en: Teksten = {
  schrijven: "Write", geschiedenis: "History", abonnement: "Plan", inloggen: "Log in", uitloggen: "Log out", taal: "Site language",
  heroTitel: "You jot down what happened. PostCraft turns it into the post.",
  heroTekst: "For freelancers, coaches and small businesses with something to say, and no wish to spend the evening on LinkedIn.",
  startGratis: "Start for free", gratisUitleg: "10 posts a month. No card needed.", voorbeeld: "Example", jouwNotitie: "Your note",
  demoNotitie: "finished last job of the year today, bathroom. client had 3 quotes, chose us because we called them ourselves when tiles were late",
  demo: {
    linkedin: "“You called us yourselves when it went wrong.”\n\nToday we finished our last job of the year: a bathroom.\n\nThe client had three quotes on the table. What decided it? The tiles were late, and we were the first to call.\n\nBad news is better coming from you, and right away.\n\n#craftsmanship #renovation",
    instagram: "Last job of the year: done ✅\n\nA bathroom we're proud of. The tiles were late, so we called the client ourselves. That's exactly why they chose us.\n\n#bathroom #renovation #craftsmanship",
    facebook: "The last job of the year is finished! A bathroom this time.\n\nThe client picked us out of three quotes, because we called them ourselves when the tiles were late. That's how we like to work.",
    x: "Last job of the year, done. The client had 3 quotes and chose us because we called them ourselves when the tiles were late. Bad news is best delivered in person.",
  },
  feitTitel: "What you can expect",
  feiten: [
    ["A version for each platform", "LinkedIn gets a story, X gets one sentence. You choose the platforms."],
    ["Not right? Say what should change", "“Shorter” or “less salesy” is enough. You can have each post rewritten five times."],
    ["In 12 languages", "Write your note in English and get the post in French, German or nine other languages."],
  ],
  prijzen: "Pricing", perMaand: "per month", postsPerMaand: "posts a month", herschrijvenInbegrepen: "Rewrites don't count. Cancel any month.",
  naarX: "Choose", loginTitel: "Log in or get started", loginTekst: "Enter your email address. You get a link that lets you straight in, no password.",
  email: "Email address", stuurLink: "Send me the link", linkVerstuurd: "Check your inbox. The link was sent to", anderAdres: "Use another address",
  notitieVraag: "What happened?", notitieHulp: "A few loose words will do. PostCraft only uses what is written here.", notitieLeeg: "e.g. first client came back today after 2 years...",
  waarvoor: "For which platforms?", toon: "Tone", inTaal: "Language of the post", tonen: { zakelijk: "Professional", warm: "Warm", direct: "Direct", luchtig: "Light" },
  schrijf: (n) => (n === 1 ? "Write 1 post" : `Write ${n} posts`), bezig: "Writing…", over: (n, t) => `${n} of ${t} posts left this month`,
  resultaatLeeg: "Your posts appear here.", kopieer: "Copy", gekopieerd: "Copied", tekens: "characters",
  watAnders: "What should change?", watAndersVb: "e.g. shorter, and start with the client", herschrijf: "Rewrite", herschrijvenBezig: "Rewriting…",
  nogKeer: (n) => (n === 0 ? "Rewritten five times, the maximum" : `${n} ${n === 1 ? "rewrite" : "rewrites"} left`),
  vorige: "Earlier versions", geenGeschiedenis: "No posts yet. Your first one starts with a note.", eerste: "Write your first post",
  meer: "Show older posts", verwijder: "Delete", zeker: "Delete for good?", ja: "Delete", nee: "Cancel", notitie: "Note",
  huidig: "Your current plan", dezeMaand: (n, t) => `${n} of ${t} posts used this month`, beheren: "Manage or cancel",
  verlengt: "Renews on", stopt: "Ends on", mislukt: "The last payment failed. Update your payment details under Manage.",
  betaald: "Thank you. Your payment is being processed and your plan will update shortly.", laden: "Loading…", opnieuw: "Try again",
  fouten: {
    limiet: "You don't have enough posts left this month. Pick fewer platforms or a bigger plan.", herschrijflimiet: "This post has already been rewritten five times.",
    login: "You are no longer logged in. Log in again.", ai: "Writing failed. Nothing was charged. Try again.",
    betaling: "Stripe returned an error. Nothing was paid. Try again.", ongeldig: "Check what you entered and try again.",
    instelling: "PostCraft is not fully set up yet.", server: "Something went wrong on our side. Try again.", mail: "The link could not be sent. Wait a minute and try again.",
    link: "This link has expired or was already used. Request a new one.",
  },
};

const fr: Teksten = {
  schrijven: "Écrire", geschiedenis: "Historique", abonnement: "Abonnement", inloggen: "Se connecter", uitloggen: "Se déconnecter", taal: "Langue du site",
  heroTitel: "Vous notez ce qui s'est passé. PostCraft en fait un post.",
  heroTekst: "Pour les indépendants, coachs et petites entreprises qui ont des choses à dire, mais pas une soirée à passer sur LinkedIn.",
  startGratis: "Commencer gratuitement", gratisUitleg: "10 posts par mois. Sans carte bancaire.", voorbeeld: "Exemple", jouwNotitie: "Votre note",
  demoNotitie: "dernier chantier de l'année livré aujourd'hui, salle de bain. client avait 3 devis, nous a choisis car on a appelé nous-mêmes quand carrelage en retard",
  demo: {
    linkedin: "« Vous nous avez appelés vous-mêmes quand ça a coincé. »\n\nAujourd'hui, nous avons livré notre dernier chantier de l'année : une salle de bain.\n\nLe client avait trois devis. Ce qui a fait la différence ? Le carrelage était en retard, et nous avons appelé les premiers.\n\nUne mauvaise nouvelle, mieux vaut l'annoncer soi-même, et tout de suite.\n\n#artisanat #rénovation",
    instagram: "Dernier chantier de l'année : livré ✅\n\nUne salle de bain dont nous sommes fiers. Le carrelage était en retard, alors nous avons appelé le client nous-mêmes. C'est pour ça qu'il nous a choisis.\n\n#salledebain #rénovation #artisanat",
    facebook: "Le dernier chantier de l'année est livré ! Une salle de bain, cette fois.\n\nLe client nous a choisis parmi trois devis, parce que nous l'avons appelé nous-mêmes quand le carrelage était en retard. C'est notre façon de travailler.",
    x: "Dernier chantier de l'année livré. Le client avait 3 devis et nous a choisis parce que nous avons appelé nous-mêmes quand le carrelage était en retard.",
  },
  feitTitel: "Ce que vous pouvez en attendre",
  feiten: [
    ["Une version par plateforme", "LinkedIn reçoit une histoire, X une seule phrase. Vous choisissez les plateformes."],
    ["Pas convaincu ? Dites ce qui doit changer", "« Plus court » ou « moins commercial » suffit. Chaque post peut être réécrit cinq fois."],
    ["En 12 langues", "Écrivez votre note en français et recevez le post en néerlandais, en allemand ou dans neuf autres langues."],
  ],
  prijzen: "Tarifs", perMaand: "par mois", postsPerMaand: "posts par mois", herschrijvenInbegrepen: "Les réécritures ne comptent pas. Résiliable chaque mois.",
  naarX: "Choisir", loginTitel: "Se connecter ou commencer", loginTekst: "Indiquez votre adresse e-mail. Vous recevez un lien qui vous connecte directement, sans mot de passe.",
  email: "Adresse e-mail", stuurLink: "Envoyez-moi le lien", linkVerstuurd: "Consultez votre boîte mail. Le lien a été envoyé à", anderAdres: "Utiliser une autre adresse",
  notitieVraag: "Que s'est-il passé ?", notitieHulp: "Quelques mots suffisent. PostCraft n'utilise que ce qui est écrit ici.", notitieLeeg: "p. ex. premier client revenu aujourd'hui après 2 ans...",
  waarvoor: "Pour quelles plateformes ?", toon: "Ton", inTaal: "Langue du post", tonen: { zakelijk: "Professionnel", warm: "Chaleureux", direct: "Direct", luchtig: "Léger" },
  schrijf: (n) => (n === 1 ? "Écrire 1 post" : `Écrire ${n} posts`), bezig: "Rédaction en cours…", over: (n, t) => `Encore ${n} posts sur ${t} ce mois-ci`,
  resultaatLeeg: "Vos posts apparaissent ici.", kopieer: "Copier", gekopieerd: "Copié", tekens: "caractères",
  watAnders: "Que faut-il changer ?", watAndersVb: "p. ex. plus court, et commencer par le client", herschrijf: "Réécrire", herschrijvenBezig: "En cours…",
  nogKeer: (n) => (n === 0 ? "Réécrit cinq fois, le maximum" : `Encore ${n} ${n === 1 ? "réécriture" : "réécritures"}`),
  vorige: "Versions précédentes", geenGeschiedenis: "Pas encore de posts. Le premier commence par une note.", eerste: "Écrire votre premier post",
  meer: "Afficher les posts plus anciens", verwijder: "Supprimer", zeker: "Supprimer définitivement ?", ja: "Supprimer", nee: "Annuler", notitie: "Note",
  huidig: "Votre formule actuelle", dezeMaand: (n, t) => `${n} posts utilisés sur ${t} ce mois-ci`, beheren: "Gérer ou résilier",
  verlengt: "Renouvellement le", stopt: "Se termine le", mislukt: "Le dernier paiement a échoué. Modifiez vos données de paiement via Gérer.",
  betaald: "Merci. Votre paiement est en cours de traitement, votre formule sera bientôt à jour.", laden: "Chargement…", opnieuw: "Réessayer",
  fouten: {
    limiet: "Il ne vous reste pas assez de posts ce mois-ci. Choisissez moins de plateformes ou une formule supérieure.", herschrijflimiet: "Ce post a déjà été réécrit cinq fois.",
    login: "Vous n'êtes plus connecté. Reconnectez-vous.", ai: "La rédaction a échoué. Rien n'a été décompté. Réessayez.",
    betaling: "Stripe a renvoyé une erreur. Rien n'a été payé. Réessayez.", ongeldig: "Vérifiez votre saisie et réessayez.",
    instelling: "PostCraft n'est pas encore entièrement configuré.", server: "Un problème est survenu de notre côté. Réessayez.", mail: "Le lien n'a pas pu être envoyé. Attendez une minute et réessayez.",
    link: "Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.",
  },
};

export const TALEN = { nl, fr, en };
export type Taal = keyof typeof TALEN;
const isTaal = (t: string | null | undefined): t is Taal => !!t && t in TALEN;

function beginTaal(): Taal {
  try { const t = localStorage.getItem("pc-taal"); if (isTaal(t)) return t; } catch { /* geen opslag */ }
  return navigator.languages.map((l) => l.slice(0, 2)).find(isTaal) ?? "en";
}

const Ctx = createContext<{ t: Teksten; taal: Taal; zetTaal: (t: Taal) => void }>({ t: nl, taal: "nl", zetTaal: () => {} });
export const useTaal = () => useContext(Ctx);

export function TaalProvider({ children }: { children: ReactNode }) {
  const [taal, zet] = useState<Taal>(beginTaal);
  useEffect(() => { document.documentElement.lang = taal; }, [taal]);
  const zetTaal = (t: Taal) => { zet(t); try { localStorage.setItem("pc-taal", t); } catch { /* geen opslag */ } };
  return <Ctx.Provider value={{ t: TALEN[taal], taal, zetTaal }}>{children}</Ctx.Provider>;
}
