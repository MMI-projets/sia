import { MapTrifold, Headphones, SlidersHorizontal, Ticket, GoogleCardboardLogo, Lightning, MagicWand } from "@phosphor-icons/react";
// Pas de banque d'images disponible : ces deux visuels sont réutilisés depuis les
// planches et vues immersives déjà présentes dans le dépôt, à défaut de photos dédiées.
import offerStandardImage from "../../assets/image/miroir.webp";
import offerPremiumImage from "../../assets/image/avec-vr.webp";

export const TIME_GROUPS = [
  {
    labelKey: "ticketing.timeGroup.morning",
    slots: ["09h00", "09h30", "10h00", "10h30", "11h00", "11h30", "12h00", "12h30"],
  },
  {
    labelKey: "ticketing.timeGroup.afternoon",
    slots: ["13h00", "13h30", "14h00", "14h30", "15h00", "15h30", "16h00", "16h30", "17h00", "17h30"],
  },
  {
    labelKey: "ticketing.timeGroup.evening",
    slots: ["18h00", "18h30", "19h00", "19h30"],
  },
];

export const TARIFFS = [
  {
    key: "outsideEee",
    titleKey: "ticketing.tariff.outsideEee.title",
    descriptionKey: "ticketing.tariff.outsideEee.description",
    price: 32,
  },
  {
    key: "insideEee",
    titleKey: "ticketing.tariff.insideEee.title",
    descriptionKey: "ticketing.tariff.insideEee.description",
    price: 22,
  },
  {
    key: "under18",
    titleKey: "ticketing.tariff.under18.title",
    descriptionKey: "ticketing.tariff.under18.description",
    price: 0,
  },
];

export const TICKET_OFFERS = [
  {
    key: "standard",
    nameKey: "ticketing.offer.standard.name",
    introKey: "ticketing.offer.standard.intro",
    image: offerStandardImage,
    pointKeys: [
      "ticketing.offer.standard.point1",
      "ticketing.offer.standard.point2",
      "ticketing.offer.standard.point3",
    ],
    // Libellé court affiché sous l'icône ; pointKeys reste le texte complet, montré en tooltip.
    pointLabelKeys: [
      "ticketing.offer.standard.point1Label",
      "ticketing.offer.standard.point2Label",
      "ticketing.offer.standard.point3Label",
    ],
    // Une icône par point « inclus », dans le même ordre que pointKeys.
    pointIcons: [MapTrifold, Headphones, SlidersHorizontal],
    profileKey: "ticketing.offer.standard.profile",
  },
  {
    key: "premium",
    nameKey: "ticketing.offer.premium.name",
    introKey: "ticketing.offer.premium.intro",
    image: offerPremiumImage,
    pointKeys: [
      "ticketing.offer.premium.point1",
      "ticketing.offer.premium.point2",
      "ticketing.offer.premium.point3",
      "ticketing.offer.premium.point4",
    ],
    pointLabelKeys: [
      "ticketing.offer.premium.point1Label",
      "ticketing.offer.premium.point2Label",
      "ticketing.offer.premium.point3Label",
      "ticketing.offer.premium.point4Label",
    ],
    pointIcons: [Ticket, GoogleCardboardLogo, Lightning, MagicWand],
    profileKey: "ticketing.offer.premium.profile",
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