import { buildApiEndpoints } from "../../../utils/apiEndpoint";
import { postJsonWithFallback } from "../../../utils/postJsonWithFallback";

const CREATE_BOOKING_ENDPOINTS = buildApiEndpoints([
  "/api/bookings/create",
  "/bookings/create",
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

function getAuthToken() {
  return window.localStorage.getItem("token") || "";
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

  const date = formatDateForApi(selectedDate);
  const start_time = normalizeStartTime(selectedTime);
  const calls = [
    createBooking({
      date,
      start_time,
      type: "classic",
      nb_places: totalTickets,
    }),
  ];

  if (premiumOptionQty > 0) {
    calls.push(
      createBooking({
        date,
        start_time,
        type: "vr",
        nb_places: premiumOptionQty,
      })
    );
  }

  return Promise.all(calls);
}

