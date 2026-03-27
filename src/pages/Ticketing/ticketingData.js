export const MONTH_NAME = [
  "JAN",
  "FEV",
  "MARS",
  "AVR",
  "MAI",
  "JUIN",
  "JUIL",
  "AOUT",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

export const WEEKDAY = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export const TIME_GROUPS = [
  {
    label: "Matin",
    slots: ["09h00", "09h30", "10h00", "10h30", "11h00", "11h30", "12h00", "12h30"],
  },
  {
    label: "Apres-midi",
    slots: ["13h00", "13h30", "14h00", "14h30", "15h00", "15h30", "16h00", "16h30", "17h00", "17h30"],
  },
  {
    label: "Nocturne",
    slots: ["18h00", "18h30", "19h00", "19h30"],
  },
];

export const TARIFFS = [
  {
    key: "outsideEee",
    title: "TARIF VISITEURS HORS EEE",
    description: "Visiteurs non résidents et/ou non ressortissants des pays de l'Espace Economique Europeen",
    price: 32,
  },
  {
    key: "insideEee",
    title: "TARIF VISITEURS EEE",
    description: "Visiteurs residents et/ou ressortissants d'un pays de l'Espace Economique Europeen",
    price: 22,
  },
  {
    key: "under18",
    title: "JEUNES DE MOINS DE 18 ANS TOUTES NATIONALITES",
    description: "Gratuite d'acces sur presentation d'un justificatif en cours de validite",
    price: 0,
  },
];

export const TICKET_OFFERS = [
  {
    key: "standard",
    name: "ACCÈS STANDARD",
    intro: "Une immersion visuelle au cœur de la bande dessinée franco-belge. Traversez les planches, de l'Afrique d'Hergé à l'Orient de Jacobs, et confrontez-les aux archives historiques de l'Agence.",
    points: [
      "Accès complet aux 5 zones d'exposition (de la Genèse à l'Héritage).",
      "Audioguide interactif \"Le Décodeur\" sur smartphone (analyses d'historiens et de bédéastes).",
      "Accès à la Galerie des Comparaisons (dispositifs de sliders numériques Réel/Fiction).",
    ],
    profile: "Pour ceux qui veulent comprendre l'envers du décor et l'évolution du regard occidental.",
  },
  {
    key: "premium",
    name: "ACCÈS PREMIUM",
    intro: "Ne vous contentez pas d'analyser l'image, brisez le cadre. Ce billet vous ouvre les portes de notre laboratoire technologique pour une expérience de réalité virtuelle unique au monde.",
    points: [
      "Tout le contenu du billet \"L'Observateur\".",
      "Session VR \"La Case Totale\" (20 min) : Un voyage à 360° où vous passez instantanément du dessin à la photogrammétrie réelle des sites archéologiques.",
      "Accès Prioritaire : Évitez les files d'attente pour les dispositifs interactifs.",
      "Souvenir Numérique : Votre portrait \"pixellisé\" dans le style de votre auteur préféré, envoyé par mail.",
    ],
    profile: "Pour les explorateurs de demain qui veulent vivre la collision entre le papier et le pixel.",
  },
];

export const PREMIUM_OPTION_PRICE = 10;
export const PROMO_DISCOUNT_RATE = 0.1;
export const PROMO_STORAGE_KEY = "sia_promo_code";
export const PROMO_UNLOCK_KEY = "sia_promo_unlocked_by_game";
export const MAX_PLACES_PER_SLOT_AND_TYPE = 10;

export function buildDefaultSlotAvailabilityMap() {
  return TIME_GROUPS.reduce((map, group) => {
    group.slots.forEach((slot) => {
      map[slot] = {
        classicRemaining: MAX_PLACES_PER_SLOT_AND_TYPE,
        vrRemaining: MAX_PLACES_PER_SLOT_AND_TYPE,
      };
    });

    return map;
  }, {});
}

function padNumber(value) {
  return String(value).padStart(2, "0");
}

export function createOrderReference() {
  const now = new Date();
  const datePart = `${now.getFullYear()}${padNumber(now.getMonth() + 1)}${padNumber(now.getDate())}`;
  const timePart = `${padNumber(now.getHours())}${padNumber(now.getMinutes())}${padNumber(now.getSeconds())}`;
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SIA-${datePart}-${timePart}-${randomPart}`;
}

export function buildTicketCode(orderReference, ticketIndex) {
  return `${orderReference}-${padNumber(ticketIndex + 1)}`;
}

export function buildPdfFileName(orderReference) {
  return `billets-${orderReference.toLowerCase()}.pdf`;
}

export function buildTicketPayload({
  orderReference,
  ticketCode,
  fullName,
  tariffTitle,
  offerLabel,
  visitDate,
  visitTime,
}) {
  return [
    `ref=${orderReference}`,
    `ticket=${ticketCode}`,
    `name=${encodeURIComponent(fullName)}`,
    `tariff=${encodeURIComponent(tariffTitle)}`,
    `offer=${encodeURIComponent(offerLabel)}`,
    `date=${visitDate}`,
    `time=${visitTime}`,
  ].join(";");
}

export function buildMonthGrid(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const firstWeekday = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push({ label: "", value: null, disabled: true });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const value = new Date(year, month, day);
    cells.push({
      label: String(day),
      value,
      disabled: value < new Date(new Date().setHours(0, 0, 0, 0)),
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ label: "", value: null, disabled: true });
  }

  return cells;
}