import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/contact";

/* Everything the "Mentions légales" page (LCEN art. 6, Code de la consommation) displays.
   Values left as null are shown as "à compléter" and must be filled in before publishing. */
export const LEGAL = {
  siteUrl: "https://www.yalm-events.com",
  companyName: "YALM Events",
  legalForm: "société par actions simplifiée (SAS)",
  capital: "1 000 €",
  // Dirigeants (source : fiche Societe.com / RNE, décembre 2026).
  owner: "sa présidente, la société AKSNAYIS CORPORATION (SAS, SIREN 994 967 818)",
  generalManager: "Jonathan Loquemanique, directeur général",
  activity:
    "Organisation, conception et coordination d'événements privés et festifs (mariages, anniversaires, baby showers et autres événements) ; location de matériel événementiel (photobooth, mobilier, décoration, bars à thème, fontaines) ; prestations de décoration, d'animation et de scénographie personnalisée.",
  naf: "9329Z — Autres activités récréatives et de loisirs",
  createdAt: "1er juin 2026",
  address: "10 passage d'Adrienne, 95000 Cergy",
  siren: "105 185 342",
  siret: "105 185 342 00018",
  rcsOrRm: "RCS Pontoise 105 185 342 (immatriculée le 1er juin 2026)" as string | null,
  vatNumber: "FR03 105 185 342",
  publicationDirector: "Jonathan Loquemanique",
  mediator: null as { name: string; url: string } | null, // médiateur de la consommation
  email: CONTACT_EMAIL,
  phone: CONTACT_PHONE,
  host: {
    name: "Vercel Inc.",
    address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
    url: "https://vercel.com",
    phone: "+1 951-383-6898",
    email: "support@vercel.com",
  },
};

/* Companies linked to YALM Events, listed on the "Mentions légales" page (source : fiches
   Societe.com / RNE, décembre 2026). */
export const RELATED_COMPANIES = [
  {
    name: "AKSNAYIS CORPORATION",
    role: "Présidente de YALM Events et directrice générale d'AK FRAGRANCE",
    details: [
      ["SIREN", "994 967 818"],
      ["Dirigeants", "Abdennour Almabouada, Mohamed-Yacine Zetat, Mouna Chekima"],
    ],
  },
  {
    name: "AK FRAGRANCE",
    role: "Société liée (même directrice générale : AKSNAYIS CORPORATION)",
    details: [
      ["Forme juridique", "Société par actions simplifiée (SAS) au capital de 1 000 €"],
      ["Siège social", "5 rue des Heuruelles Brunes, 95000 Cergy"],
      ["SIREN", "105 089 734"],
      ["SIRET du siège", "105 089 734 00013"],
      ["N° de TVA intracommunautaire", "FR08 105 089 734"],
      ["Code NAF / APE", "4791B — Vente à distance sur catalogue spécialisé"],
      ["Date de création", "19 mai 2026"],
      ["Président", "Aymane Ould Teibe"],
      ["Directeur général", "AKSNAYIS CORPORATION"],
      [
        "Activité",
        "Achat, importation, exportation, vente en gros, demi-gros et au détail, par tous moyens et sur tous supports, de parfums, eaux de toilette, produits cosmétiques, produits de soins, produits d'hygiène et de beauté, ainsi que de tous accessoires et articles non réglementés s'y rapportant.",
      ],
    ],
  },
] as const;

/* Business rules quoted in the CGV (/cgv), taken from YALM Events' "Contrat de prestations de services
   événementiels". */
export const CGV_RULES = {
  depositPercent: 40, // acompte (au sens du Code civil, pas des arrhes)
  balanceDaysBefore: 7, // solde dû au plus tard N jours calendaires avant l'événement
  cautionRefundDays: 15, // délai maximal de restitution du dépôt de garantie
  includedTravelKm: 15, // déplacement inclus autour du siège
  waitingMinutes: 30, // attente imputable au client au-delà de laquelle un supplément peut être facturé
  filesKeptMonths: 6, // conservation des photos et vidéos après livraison
  // Sommes restant dues en cas d'annulation par le client, selon le délai avant l'événement.
  cancellation: [
    { when: "Plus de 90 jours avant l'événement", due: "l'acompte reste acquis" },
    { when: "Entre 90 et 31 jours", due: "70 % du montant TTC de la commande" },
    { when: "Entre 30 et 15 jours", due: "85 % du montant TTC de la commande" },
    { when: "Moins de 15 jours", due: "100 % du montant TTC de la commande" },
  ],
  updatedAt: "8 octobre 2026",
};
