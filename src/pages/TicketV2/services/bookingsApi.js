import { buildApiEndpoints } from "../../../utils/apiEndpoint";
import { postJsonWithFallback } from "../../../utils/postJsonWithFallback";
import {
  MAX_PLACES_PER_SLOT_AND_TYPE,
  buildDefaultSlotAvailabilityMap,
} from "../ticketingData";

const CREATE_BOOKING_ENDPOINTS = buildApiEndpoints([
  "/api/bookings/create",
]);
const MY_BOOKINGS_ENDPOINTS = buildApiEndpoints([
  "/api/bookings/my",
]);
const CONFIRM_BOOKING_ENDPOINTS = buildApiEndpoints([
  "/api/bookings/confirm",
]);
const DELETE_BOOKING_ENDPOINTS = buildApiEndpoints([
  "/api/bookings/delete",
]);
const AVAILABILITY_ENDPOINTS = buildApiEndpoints([
  "/api/bookings/availability",
]);

function formatDateForApi(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeStartTime(value) {
  return (value || "").trim().replace("h", ":");
}

function formatDateFromApi(value) {
  if (!value) {
    return "";
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`;
  }

  return String(value);
}

function normalizeUiSlotTime(value) {
  const [hours = "", minutes = ""] = String(value || "").trim().split(":");
  if (!hours || !minutes) {
    return "";
  }

  return `${hours.padStart(2, "0")}h${minutes.padStart(2, "0")}`;
}

function toIntOrFallback(value, fallback = MAX_PLACES_PER_SLOT_AND_TYPE) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.max(0, Math.min(MAX_PLACES_PER_SLOT_AND_TYPE, parsed));
}

function getAuthToken() {
  return window.localStorage.getItem("token") || "";
}

function buildAuthHeaders() {
  const token = getAuthToken();
  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}

function parseJsonSafely(text) {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function normalizeBookingStatus(status) {
  const value = String(status || "pending").trim().toLowerCase();

  if (value === "confirmed" || value === "cancelled" || value === "pending") {
    return value;
  }

  if (value === "canceled") {
    return "cancelled";
  }

  return "pending";
}

function normalizeBookingRecord(raw) {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const id = raw.id_booking ?? raw.idBooking ?? raw.id ?? null;
  if (!id) {
    return null;
  }

  const date = raw.date || raw.booking_date || raw.bookingDate || "";
  const startTime = raw.start_time || raw.startTime || raw.time || "";
  const type = String(raw.type || "classic").toLowerCase() === "vr" ? "vr" : "classic";
  const places = Number.parseInt(raw.nb_places ?? raw.nbPlaces ?? raw.places ?? 1, 10);

  return {
    id_booking: id,
    status: normalizeBookingStatus(raw.status),
    date,
    dateLabel: formatDateFromApi(date),
    start_time: startTime,
    startTimeLabel: normalizeUiSlotTime(startTime) || startTime,
    type,
    nb_places: Number.isFinite(places) ? Math.max(0, places) : 0,
  };
}

function extractBookingList(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.bookings)) {
    return payload.bookings;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (payload?.booking && typeof payload.booking === "object") {
    return [payload.booking];
  }

  return [];
}

function normalizeBookingsList(payload) {
  return extractBookingList(payload).map(normalizeBookingRecord).filter(Boolean);
}

function buildRequestHeaders(includeJson = true) {
  return {
    ...(includeJson
      ? {
          "Content-Type": "application/json",
        }
      : {}),
    Accept: "application/json",
    ...buildAuthHeaders(),
  };
}

async function requestJsonWithFallback(endpoints, { method = "GET", body } = {}) {
  const payload = body ?? {};

  // Reuse existing fallback helper for non-GET calls.
  if (method !== "GET") {
    const { response, data, allNotFound } = await postJsonWithFallback(
      endpoints,
      payload,
      {
        method,
        headers: buildRequestHeaders(true),
      }
    );

    return {
      response,
      data,
      allNotFound,
    };
  }

  let lastError = null;

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: buildRequestHeaders(false),
      });
      const data = parseJsonSafely(await response.text());

      if (response.status === 404 || response.status === 405) {
        continue;
      }

      return {
        response,
        data,
        allNotFound: false,
      };
    } catch (error) {
      if (error instanceof TypeError) {
        continue;
      }

      lastError = error;
    }
  }

  if (lastError) {
    throw lastError;
  }

  return {
    response: new Response(null, { status: 404, statusText: "Not Found" }),
    data: null,
    allNotFound: true,
  };
}

function extractAvailabilitySlots(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.slots)) {
    return payload.slots;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  return [];
}

function normalizeSlotAvailabilityResponse(payload) {
  const availability = buildDefaultSlotAvailabilityMap();
  const slots = extractAvailabilitySlots(payload);

  slots.forEach((slot) => {
    const rawTime = slot?.start_time || slot?.startTime || slot?.time;
    const uiTime = normalizeUiSlotTime(rawTime);

    if (!uiTime || !availability[uiTime]) {
      return;
    }

    const bookedClassic = slot?.classic_booked ?? slot?.classicBooked;
    const bookedVr = slot?.vr_booked ?? slot?.vrBooked;
    const remainingClassic = slot?.classic_remaining ?? slot?.classicRemaining;
    const remainingVr = slot?.vr_remaining ?? slot?.vrRemaining;

    availability[uiTime] = {
      classicRemaining:
        remainingClassic != null
          ? toIntOrFallback(remainingClassic)
          : toIntOrFallback(MAX_PLACES_PER_SLOT_AND_TYPE - toIntOrFallback(bookedClassic, 0)),
      vrRemaining:
        remainingVr != null
          ? toIntOrFallback(remainingVr)
          : toIntOrFallback(MAX_PLACES_PER_SLOT_AND_TYPE - toIntOrFallback(bookedVr, 0)),
    };
  });

  return availability;
}

export async function fetchSlotAvailabilityByDate(selectedDate) {
  if (!selectedDate) {
    return buildDefaultSlotAvailabilityMap();
  }

  const date = formatDateForApi(selectedDate);
  const headers = {
    Accept: "application/json",
  };

  let lastError = null;

  for (const endpoint of AVAILABILITY_ENDPOINTS) {
    const separator = endpoint.includes("?") ? "&" : "?";
    const url = `${endpoint}${separator}date=${encodeURIComponent(date)}`;

    try {
      const response = await fetch(url, {
        method: "GET",
        headers,
      });

      if (response.status === 404 || response.status === 405) {
        continue;
      }

      const text = await response.text();
      const data = parseJsonSafely(text);

      if (!response.ok) {
        const message = data?.message || data?.error || "Impossible de verifier les disponibilites.";
        lastError = new Error(message);
        continue;
      }

      return normalizeSlotAvailabilityResponse(data);
    } catch (error) {
      if (error instanceof TypeError) {
        continue;
      }

      lastError = error;
    }
  }

  if (lastError) {
    throw lastError;
  }

  return null;
}

export async function fetchMyBookings() {
  const { response, data, allNotFound } = await requestJsonWithFallback(
    MY_BOOKINGS_ENDPOINTS,
    { method: "GET" }
  );

  if (allNotFound) {
    return [];
  }

  if (!response.ok) {
    const message = data?.message || data?.error || "Impossible de charger les reservations.";
    throw new Error(message);
  }

  return normalizeBookingsList(data);
}

export async function confirmBooking(id_booking) {
  const { response, data, allNotFound } = await requestJsonWithFallback(
    CONFIRM_BOOKING_ENDPOINTS,
    {
      method: "PUT",
      body: { id_booking },
    }
  );

  if (allNotFound) {
    throw new Error("Endpoint de confirmation introuvable.");
  }

  if (!response.ok) {
    const message = data?.message || data?.error || "Impossible de confirmer la reservation.";
    throw new Error(message);
  }

  const [booking] = normalizeBookingsList(data);
  return booking || { id_booking, status: "confirmed" };
}

export async function cancelBooking(id_booking) {
  const { response, data, allNotFound } = await requestJsonWithFallback(
    DELETE_BOOKING_ENDPOINTS,
    {
      method: "DELETE",
      body: { id_booking },
    }
  );

  if (allNotFound) {
    throw new Error("Endpoint d'annulation introuvable.");
  }

  if (!response.ok) {
    const message = data?.message || data?.error || "Impossible d'annuler la reservation.";
    throw new Error(message);
  }

  const [booking] = normalizeBookingsList(data);
  return booking || { id_booking, status: "cancelled" };
}

async function createBooking(payload) {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Vous devez etre connecte pour finaliser la reservation API.");
  }

  const { response, data, allNotFound } = await postJsonWithFallback(
    CREATE_BOOKING_ENDPOINTS,
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (allNotFound) {
    throw new Error("Endpoint de creation introuvable (verifiez VITE_API_BASE_URL). ");
  }

  if (!response.ok) {
    const message = data?.message || data?.error || "La creation de reservation a echoue.";
    throw new Error(message);
  }

  return data;
}

export async function createBookingsForSelection({
  selectedDate,
  selectedTime,
  totalTickets,
  premiumOptionQty,
}) {
  if (!selectedDate || !selectedTime) {
    throw new Error("Date et horaire obligatoires.");
  }

  if (totalTickets <= 0) {
    throw new Error("Aucun billet a reserver.");
  }

  if (totalTickets > MAX_PLACES_PER_SLOT_AND_TYPE) {
    throw new Error(`Maximum ${MAX_PLACES_PER_SLOT_AND_TYPE} billets classiques par creneau.`);
  }

  if (premiumOptionQty > MAX_PLACES_PER_SLOT_AND_TYPE) {
    throw new Error(`Maximum ${MAX_PLACES_PER_SLOT_AND_TYPE} options VR par creneau.`);
  }

  const date = formatDateForApi(selectedDate);
  const start_time = normalizeStartTime(selectedTime);

  const availability = await fetchSlotAvailabilityByDate(selectedDate);
  const slotAvailability = availability?.[selectedTime];

  if (slotAvailability) {
    if (totalTickets > slotAvailability.classicRemaining) {
      throw new Error(
        `Il ne reste que ${slotAvailability.classicRemaining} place(s) classique sur ce creneau.`
      );
    }

    if (premiumOptionQty > slotAvailability.vrRemaining) {
      throw new Error(
        `Il ne reste que ${slotAvailability.vrRemaining} place(s) VR sur ce creneau.`
      );
    }
  }

  const calls = [
    createBooking({
      date,
      start_time,
      type: "classic",
      nb_places: totalTickets,
      status: "pending",
    }),
  ];

  if (premiumOptionQty > 0) {
    calls.push(
      createBooking({
        date,
        start_time,
        type: "vr",
        nb_places: premiumOptionQty,
        status: "pending",
      })
    );
  }

  const results = await Promise.all(calls);
  return results.flatMap((result) => normalizeBookingsList(result));
}

