import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TARIFFS,
  TICKET_OFFERS,
  PREMIUM_OPTION_PRICE,
  PROMO_DISCOUNT_RATE,
  PROMO_STORAGE_KEY,
  PROMO_UNLOCK_KEY,
  MAX_PLACES_PER_SLOT_AND_TYPE,
  buildDefaultSlotAvailabilityMap,
  createOrderReference,
  buildMonthGrid,
} from "../ticketingData";
import { generateTicketsPdf } from "../services/ticketPdf";
import {
  createBookingsForSelection,
  fetchSlotAvailabilityByDate,
  fetchMyBookings,
  confirmBooking,
  cancelBooking,
} from "../services/bookingsApi";
import { buildApiEndpoints } from "../../../utils/apiEndpoint";
import { postJsonWithFallback } from "../../../utils/postJsonWithFallback";
import {
  isStoredTokenValid,
  saveAuthSession,
  readStoredAccount,
} from "../../../utils/authSession";

const TARIFF_KEYS = ["outsideEee", "insideEee", "under18"];
// Mars 2026 : mois d'ouverture de l'exposition.
const EXHIBITION_FIRST_MONTH = new Date(2026, 2, 1);
const LOGIN_ENDPOINTS = buildApiEndpoints([
  import.meta.env.VITE_LOGIN_PATH,
  "/api/auth/login",
  "/api/login",
]);
// NOUVEAU : Endpoints pour l'inscription
const REGISTER_ENDPOINTS = buildApiEndpoints([
  import.meta.env.VITE_REGISTER_PATH,
  "/api/auth/register",
  "/api/register",
]);

// Le tunnel est une machine à états linéaire : chaque étape occupe tout l'écran
// (point 8). « datetime » réunit date et horaire sur le même écran (l'un ne va
// pas sans l'autre pour vérifier une disponibilité, autant les choisir ensemble).
// Les billets sont émis au nom de l'acheteur (compte connecté) : pas d'étape
// de saisie des titulaires. L'étape « addons » n'existe que pour le premium.
const STAGE_SEQUENCE_STANDARD = ["datetime", "tickets", "recap", "identification", "payment"];
const STAGE_SEQUENCE_PREMIUM = ["datetime", "tickets", "addons", "recap", "identification", "payment"];

function normalizeLoginError(status, data, t) {
  if (status === 400) return data?.error || data?.message || t("ticketing.error.invalidRequest");
  if (status === 401) return data?.error || data?.message || t("ticketing.error.wrongCredentials");
  if (status === 405) return data?.error || data?.message || t("ticketing.error.methodNotAllowed");
  if (status >= 500) return data?.error || data?.message || t("ticketing.error.serverUnavailable");
  return data?.error || data?.message || t("ticketing.error.generic");
}

function clampClassicQuantities(quantities, maxClassicTickets) {
  if (maxClassicTickets <= 0) {
    return {
      outsideEee: 0,
      insideEee: 0,
      under18: 0,
    };
  }

  const next = { ...quantities };
  let runningTotal = TARIFF_KEYS.reduce((sum, key) => sum + next[key], 0);

  if (runningTotal <= maxClassicTickets) {
    return next;
  }

  for (const key of [...TARIFF_KEYS].reverse()) {
    if (runningTotal <= maxClassicTickets) {
      break;
    }

    const overflow = runningTotal - maxClassicTickets;
    const removed = Math.min(next[key], overflow);
    next[key] -= removed;
    runningTotal -= removed;
  }

  return next;
}

export function useTicketingController({ offerType, isOfferPage, locationSearch, navigate, basePath }) {
  const { t } = useTranslation();
  const [orderReference] = useState(() => createOrderReference());
  const [selectedOffer, setSelectedOffer] = useState("standard");
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [monthOffset, setMonthOffset] = useState(0);
  const [quantities, setQuantities] = useState({
    outsideEee: 0,
    insideEee: 0,
    under18: 0,
  });
  const [premiumOptionQty, setPremiumOptionQtyState] = useState(0);
  const [checkoutStage, setCheckoutStage] = useState("datetime");

  // NOUVEAU : États pour gérer l'identification (Connexion vs Inscription)
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [identificationFirstName, setIdentificationFirstName] = useState("");
  const [identificationLastName, setIdentificationLastName] = useState("");
  const [identificationEmail, setIdentificationEmail] = useState("");
  const [identificationPassword, setIdentificationPassword] = useState("");
  const [identificationError, setIdentificationError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [savedPromoCode, setSavedPromoCode] = useState("");
  const [paymentTimestamp, setPaymentTimestamp] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfDownloadError, setPdfDownloadError] = useState("");
  const [slotAvailabilityByTime, setSlotAvailabilityByTime] = useState(() =>
    buildDefaultSlotAvailabilityMap()
  );
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [capacityError, setCapacityError] = useState("");
  const [myBookings, setMyBookings] = useState([]);
  const [myBookingsError, setMyBookingsError] = useState("");
  const [isLoadingMyBookings, setIsLoadingMyBookings] = useState(false);
  const [activeBookingActionId, setActiveBookingActionId] = useState("");

  // Le calendrier démarrait sur mars 2026 en dur : passé cette date, il s'ouvrait
  // sur un mois entièrement désactivé. On part du mois courant, sans jamais
  // remonter avant l'ouverture de l'exposition.
  const monthBase = useMemo(() => {
    const today = new Date();
    const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstMonth = currentMonth > EXHIBITION_FIRST_MONTH ? currentMonth : EXHIBITION_FIRST_MONTH;
    return new Date(firstMonth.getFullYear(), firstMonth.getMonth() + monthOffset, 1);
  }, [monthOffset]);
  const monthGrid = useMemo(() => buildMonthGrid(monthBase), [monthBase]);
  // Rien à réserver avant le premier mois affiché : la flèche gauche n'a pas de sens.
  const canGoToPreviousMonth = monthOffset > 0;
  const totalTickets = quantities.outsideEee + quantities.insideEee + quantities.under18;
  const totalPrice = quantities.outsideEee * 32 + quantities.insideEee * 22;

  const firstSelectedTariff = (() => {
    const tariff = TARIFFS.find((item) => quantities[item.key] > 0);
    return tariff ? t(tariff.titleKey) : t("ticketing.pdf.offerStandard");
  })();

  const stageSequence = selectedOffer === "premium" ? STAGE_SEQUENCE_PREMIUM : STAGE_SEQUENCE_STANDARD;
  const stageIndex = stageSequence.indexOf(checkoutStage);
  const totalSteps = stageSequence.length;
  // +1 : la numérotation affichée par StepIndicator démarre à 1, pas 0.
  const activeStep = stageIndex + 1;

  const isDateTimeStage = isOfferPage && checkoutStage === "datetime";
  const isTicketsStage = isOfferPage && checkoutStage === "tickets";
  const isPremiumComplement = isOfferPage && checkoutStage === "addons";
  const isRecapPage = isOfferPage && checkoutStage === "recap";
  const isIdentificationPage = isOfferPage && checkoutStage === "identification";
  const isPaymentPage = isOfferPage && checkoutStage === "payment";
  const isSuccessPage = isOfferPage && checkoutStage === "success";

  const premiumTotalPrice = totalPrice + premiumOptionQty * PREMIUM_OPTION_PRICE;
  const hasPromoDiscount = Boolean(savedPromoCode);
  const promoDiscountAmount = hasPromoDiscount
    ? Math.round(premiumTotalPrice * PROMO_DISCOUNT_RATE * 100) / 100
    : 0;
  const finalTotalPrice = Math.max(
    0,
    Math.round((premiumTotalPrice - promoDiscountAmount) * 100) / 100
  );
  const selectedSlotAvailability = slotAvailabilityByTime[selectedTime] || {
    classicRemaining: MAX_PLACES_PER_SLOT_AND_TYPE,
    vrRemaining: MAX_PLACES_PER_SLOT_AND_TYPE,
  };
  const classicRemainingSeats = selectedDate
    ? selectedSlotAvailability.classicRemaining
    : MAX_PLACES_PER_SLOT_AND_TYPE;
  const vrRemainingSeats = selectedDate
    ? selectedSlotAvailability.vrRemaining
    : MAX_PLACES_PER_SLOT_AND_TYPE;
  const maxPremiumOptions = Math.max(0, Math.min(totalTickets, vrRemainingSeats));
  const isSelectionUnavailable =
    !selectedDate ||
    !selectedTime ||
    totalTickets <= 0 ||
    totalTickets > classicRemainingSeats ||
    premiumOptionQty > vrRemainingSeats;

  const displayedOffers = useMemo(() => {
    if (!isOfferPage) {
      return TICKET_OFFERS;
    }

    return TICKET_OFFERS.filter((offer) => offer.key === selectedOffer);
  }, [isOfferPage, selectedOffer]);

  const selectedTickets = useMemo(() => {
    const list = [];

    TARIFFS.forEach((tariff) => {
      const qty = quantities[tariff.key];

      for (let index = 1; index <= qty; index += 1) {
        list.push({
          id: `${tariff.key}-${index}`,
          tariffKey: tariff.key,
          tariffTitle: t(tariff.titleKey),
          index,
        });
      }
    });

    return list;
  }, [quantities, t]);

  // Les billets sont émis au nom de l'acheteur : on lit le compte au moment
  // de générer le PDF (pas dans un useMemo, dont la valeur serait figée avant
  // la connexion à l'étape identification).
  const buildTicketDownloadData = useCallback(() => {
    const account = readStoredAccount();
    const firstName = account?.name?.trim() || "Visiteur";
    const lastName = account?.surname?.trim() || "";

    return selectedTickets.map((ticket) => {
      const resolvedLastName = lastName || `#${ticket.index}`;
      return {
        ...ticket,
        firstName,
        lastName: resolvedLastName,
        fullName: `${firstName} ${resolvedLastName}`,
      };
    });
  }, [selectedTickets]);

  const formatPrice = useCallback((amount) => amount.toFixed(2).replace(".", ","), []);

  const formatDate = useCallback((date) => {
    if (!date) return "";
    const d = String(date.getDate()).padStart(2, "0");
    const m = String(date.getMonth() + 1).padStart(2, "0");
    return `${d}/${m}/${date.getFullYear()}`;
  }, []);

  const downloadTicketsPdf = useCallback(async () => {
    if (totalTickets === 0 || isGeneratingPdf) {
      return;
    }

    setIsGeneratingPdf(true);
    setPdfDownloadError("");

    try {
      await generateTicketsPdf({
        totalTickets,
        selectedDate,
        selectedTime,
        paymentTimestamp,
        selectedOffer,
        premiumOptionQty,
        hasPromoDiscount,
        savedPromoCode,
        promoDiscountAmount,
        identificationEmail,
        ticketDownloadData: buildTicketDownloadData(),
        orderReference,
        finalTotalPrice,
        formatDate,
        formatPrice,
        t,
      });
    } catch {
      setPdfDownloadError(t("ticketing.error.cannotGeneratePdf"));
    } finally {
      setIsGeneratingPdf(false);
    }
  }, [
    totalTickets,
    isGeneratingPdf,
    selectedDate,
    selectedTime,
    paymentTimestamp,
    selectedOffer,
    premiumOptionQty,
    hasPromoDiscount,
    savedPromoCode,
    promoDiscountAmount,
    identificationEmail,
    buildTicketDownloadData,
    orderReference,
    finalTotalPrice,
    formatDate,
    formatPrice,
    t,
  ]);

  const refreshAvailability = useCallback(async (dateToCheck = selectedDate) => {
    setSlotAvailabilityByTime(buildDefaultSlotAvailabilityMap());
    setCapacityError("");

    if (!dateToCheck) {
      setIsLoadingAvailability(false);
      return;
    }

    setIsLoadingAvailability(true);
    try {
      const availability = await fetchSlotAvailabilityByDate(dateToCheck);
      if (availability) {
        setSlotAvailabilityByTime(availability);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : t("ticketing.error.cannotCheckAvailability");
      setCapacityError(message);
    } finally {
      setIsLoadingAvailability(false);
    }
  }, [selectedDate, t]);

  const refreshReservations = useCallback(async () => {
    if (!isStoredTokenValid()) {
      setMyBookings([]);
      setMyBookingsError("");
      setIsLoadingMyBookings(false);
      return;
    }

    setIsLoadingMyBookings(true);
    setMyBookingsError("");
    try {
      const bookings = await fetchMyBookings();
      setMyBookings(bookings);
    } catch (error) {
      const message = error instanceof Error ? error.message : t("ticketing.error.cannotLoadBookings");
      setMyBookingsError(message);
    } finally {
      setIsLoadingMyBookings(false);
    }
  }, [t]);

  const handleIdentificationSubmit = useCallback(async () => {
    setIdentificationError("");

    if (isStoredTokenValid()) {
      setCheckoutStage("payment");
      return;
    }

    setIsAuthenticating(true);

    const payload = {
      email: identificationEmail.trim().toLowerCase(),
      password: identificationPassword,
    };

    if (!payload.email || !payload.password) {
      setIdentificationError(t("ticketing.error.emailPasswordRequired"));
      setIsAuthenticating(false);
      return;
    }

    try {
      const { response, data, allNotFound } = await postJsonWithFallback(LOGIN_ENDPOINTS, payload);

      if (allNotFound) {
        setIdentificationError(t("ticketing.error.loginApiNotFound"));
        return;
      }

      if (!response.ok) {
        setIdentificationError(normalizeLoginError(response.status, data, t));
        return;
      }

      if (!data?.token) {
        setIdentificationError(t("ticketing.error.missingToken"));
        return;
      }

      saveAuthSession({ token: data.token, account: data?.account });
      setCheckoutStage("payment");
      await refreshReservations();
    } catch {
      setIdentificationError(t("ticketing.error.cannotReachServer"));
    } finally {
      setIsAuthenticating(false);
    }
  }, [identificationEmail, identificationPassword, refreshReservations, t]);

  // NOUVEAU : Fonction pour gérer l'inscription et la connexion automatique
  const handleRegisterSubmit = useCallback(async () => {
    setIdentificationError("");
    setIsAuthenticating(true);

    const payload = {
      firstname: identificationFirstName.trim(),
      lastname: identificationLastName.trim(),
      email: identificationEmail.trim().toLowerCase(),
      password: identificationPassword,
    };

    if (!payload.email || !payload.password || !payload.firstname || !payload.lastname) {
      setIdentificationError(t("ticketing.error.allFieldsRequired"));
      setIsAuthenticating(false);
      return;
    }

    try {
      const { response, data, allNotFound } = await postJsonWithFallback(REGISTER_ENDPOINTS, payload);

      if (allNotFound) {
        setIdentificationError(t("ticketing.error.registerApiNotFound"));
        return;
      }

      if (!response.ok) {
        setIdentificationError(normalizeLoginError(response.status, data, t));
        return;
      }

      // Si l'API renvoie directement un token (pratique courante)
      if (data?.token) {
        saveAuthSession({ token: data.token, account: data?.account });
        setCheckoutStage("payment");
        await refreshReservations();
      } else {
        // Sinon, on connecte l'utilisateur en arrière-plan avec les identifiants qu'il vient de créer
        const loginPayload = { email: payload.email, password: payload.password };
        const { response: loginRes, data: loginData } = await postJsonWithFallback(LOGIN_ENDPOINTS, loginPayload);

        if (loginRes.ok && loginData?.token) {
          saveAuthSession({ token: loginData.token, account: loginData?.account });
          setCheckoutStage("payment");
          await refreshReservations();
        } else {
          setIdentificationError(t("ticketing.error.autoLoginFailed"));
          setIsLoginMode(true);
        }
      }
    } catch {
      setIdentificationError(t("ticketing.error.registerFailed"));
    } finally {
      setIsAuthenticating(false);
    }
  }, [identificationFirstName, identificationLastName, identificationEmail, identificationPassword, refreshReservations, t]);

  const handleProceedToIdentification = useCallback(() => {
    setIdentificationError("");

    if (isStoredTokenValid()) {
      const account = readStoredAccount();
      if (!identificationEmail && account?.email) {
        setIdentificationEmail(account.email);
      }
      setCheckoutStage("payment");
      return;
    }

    setCheckoutStage("identification");
  }, [identificationEmail]);

  const handlePaymentSubmit = useCallback(async () => {
    setIsPaying(true);
    setPaymentError("");

    if (!isStoredTokenValid()) {
      setPaymentError(t("ticketing.error.mustBeSignedIn"));
      setIsPaying(false);
      return;
    }

    if (isSelectionUnavailable) {
      const message = totalTickets > classicRemainingSeats
        ? t("ticketing.error.classicSpotsLeft", { count: classicRemainingSeats })
        : premiumOptionQty > vrRemainingSeats
          ? t("ticketing.error.vrSpotsLeft", { count: vrRemainingSeats })
          : t("ticketing.error.selectionUnavailable");
      setPaymentError(message);
      setIsPaying(false);
      return;
    }

    if (totalTickets > classicRemainingSeats) {
      setPaymentError(t("ticketing.error.classicSpotsLeft", { count: classicRemainingSeats }));
      setIsPaying(false);
      return;
    }

    if (premiumOptionQty > vrRemainingSeats) {
      setPaymentError(t("ticketing.error.vrSpotsLeft", { count: vrRemainingSeats }));
      setIsPaying(false);
      return;
    }

    let createdBookingIds = [];

    try {
      const createdBookings = await createBookingsForSelection({
        selectedDate,
        selectedTime,
        totalTickets,
        premiumOptionQty,
      });

      createdBookingIds = createdBookings
        .map((item) => item?.id_booking)
        .filter(Boolean);

      if (createdBookings.length > 0) {
        setMyBookings((prev) => {
          const next = [...createdBookings, ...prev];
          const seen = new Set();
          return next.filter((item) => {
            if (!item?.id_booking) {
              return false;
            }
            if (seen.has(item.id_booking)) {
              return false;
            }
            seen.add(item.id_booking);
            return true;
          });
        });
      }

      if (createdBookingIds.length > 0) {
        const confirmedBookings = await Promise.all(
          createdBookingIds.map((id_booking) => confirmBooking(id_booking))
        );

        setMyBookings((prev) =>
          prev.map((item) => {
            const confirmed = confirmedBookings.find(
              (booking) => String(booking?.id_booking) === String(item.id_booking)
            );
            return confirmed ? { ...item, ...confirmed, status: "confirmed" } : item;
          })
        );
      }

      setPaymentTimestamp(new Date().toLocaleString("fr-FR"));
      setPdfDownloadError("");
      setCheckoutStage("success");
      await Promise.all([refreshAvailability(selectedDate), refreshReservations()]);
    } catch (error) {
      if (createdBookingIds.length > 0) {
        try {
          await Promise.all(createdBookingIds.map((id_booking) => cancelBooking(id_booking)));
        } catch {
          // Le rollback a échoué : on remonte quand même l'erreur de paiement
          // d'origine, plus utile à l'utilisateur. Les réservations orphelines
          // restent annulables depuis /profile.
        }
      }

      const message = error instanceof Error ? error.message : t("ticketing.error.paymentFailed");
      setPaymentError(message);
    } finally {
      setIsPaying(false);
    }
  }, [
    selectedDate,
    selectedTime,
    totalTickets,
    premiumOptionQty,
    classicRemainingSeats,
    vrRemainingSeats,
    isSelectionUnavailable,
    refreshAvailability,
    refreshReservations,
    t,
  ]);

  const handleConfirmBooking = useCallback(async (id_booking) => {
    if (!id_booking) {
      return;
    }

    if (!isStoredTokenValid()) {
      setMyBookingsError(t("ticketing.error.mustBeSignedInConfirm"));
      return;
    }

    setActiveBookingActionId(String(id_booking));
    setMyBookingsError("");
    try {
      const updated = await confirmBooking(id_booking);
      setMyBookings((prev) =>
        prev.map((item) =>
          item.id_booking === id_booking ? { ...item, ...updated, status: "confirmed" } : item
        )
      );
      await Promise.all([refreshAvailability(selectedDate), refreshReservations()]);
    } catch (error) {
      const message = error instanceof Error ? error.message : t("ticketing.error.cannotConfirm");
      setMyBookingsError(message);
    } finally {
      setActiveBookingActionId("");
    }
  }, [refreshAvailability, refreshReservations, selectedDate, t]);

  const handleCancelBooking = useCallback(async (id_booking) => {
    if (!id_booking) {
      return;
    }

    if (!isStoredTokenValid()) {
      setMyBookingsError(t("ticketing.error.mustBeSignedInCancel"));
      return;
    }

    setActiveBookingActionId(String(id_booking));
    setMyBookingsError("");
    try {
      const updated = await cancelBooking(id_booking);
      setMyBookings((prev) =>
        prev.map((item) =>
          item.id_booking === id_booking ? { ...item, ...updated, status: "cancelled" } : item
        )
      );
      await Promise.all([refreshAvailability(selectedDate), refreshReservations()]);
    } catch (error) {
      const message = error instanceof Error ? error.message : t("ticketing.error.cannotCancel");
      setMyBookingsError(message);
    } finally {
      setActiveBookingActionId("");
    }
  }, [refreshAvailability, refreshReservations, selectedDate, t]);

  const updateQty = useCallback((key, direction) => {
    setQuantities((prev) => {
      const maxClassicTickets = selectedDate
        ? selectedTime
          ? classicRemainingSeats
          : MAX_PLACES_PER_SLOT_AND_TYPE
        : MAX_PLACES_PER_SLOT_AND_TYPE;

      const currentTotal = prev.outsideEee + prev.insideEee + prev.under18;
      if (direction === "plus" && currentTotal >= maxClassicTickets) {
        setCapacityError(
          t("ticketing.error.classicMaxReached", { count: maxClassicTickets })
        );
        return prev;
      }

      setCapacityError("");
      const nextValue = direction === "plus" ? prev[key] + 1 : Math.max(0, prev[key] - 1);
      return { ...prev, [key]: nextValue };
    });
  }, [selectedDate, selectedTime, classicRemainingSeats, t]);

  const setPremiumOptionQty = useCallback(
    (valueOrUpdater) => {
      setCapacityError("");
      setPremiumOptionQtyState((prev) => {
        const nextRaw =
          typeof valueOrUpdater === "function" ? valueOrUpdater(prev) : valueOrUpdater;
        const nextValue = Math.max(0, Number.parseInt(nextRaw, 10) || 0);

        if (nextValue <= maxPremiumOptions) {
          return nextValue;
        }

        setCapacityError(
          t("ticketing.error.vrMaxReached", { count: maxPremiumOptions })
        );
        return maxPremiumOptions;
      });
    },
    [maxPremiumOptions, t]
  );

  // Navigation du tunnel : chaque étape n'avance que si sa condition est
  // remplie, et sait revenir à l'étape précédente (point 8 : bouton Retour
  // partout, pas de saut en arrière vers /).
  const handleDateTimeContinue = useCallback(() => {
    if (!selectedDate || !selectedTime) return;
    setCheckoutStage("tickets");
  }, [selectedDate, selectedTime]);

  const handleTicketsContinue = useCallback(() => {
    if (!selectedDate || !selectedTime || totalTickets === 0) return;
    setCheckoutStage(selectedOffer === "premium" ? "addons" : "recap");
  }, [selectedDate, selectedTime, totalTickets, selectedOffer]);

  const handleTicketsBack = useCallback(() => setCheckoutStage("datetime"), []);

  const handleAddonsContinue = useCallback(() => setCheckoutStage("recap"), []);

  const handleAddonsBack = useCallback(() => setCheckoutStage("tickets"), []);

  const handleRecapBack = useCallback(() => {
    setCheckoutStage(selectedOffer === "premium" ? "addons" : "tickets");
  }, [selectedOffer]);

  const handleIdentificationBack = useCallback(() => setCheckoutStage("recap"), []);

  const handlePaymentBack = useCallback(() => setCheckoutStage("identification"), []);

  const handleEditMainBooking = useCallback(() => {
    setCheckoutStage("datetime");
  }, []);

  const handleDeleteMainBooking = useCallback(() => {
    setQuantities({
      outsideEee: 0,
      insideEee: 0,
      under18: 0,
    });
    setSelectedDate(null);
    setSelectedTime("");
    setPremiumOptionQty(0);
    setCapacityError("");
    setCheckoutStage("datetime");
  }, [setPremiumOptionQty]);

  const handleEditPremiumOption = useCallback(() => {
    setCheckoutStage("addons");
  }, []);

  const handleDeletePremiumOption = useCallback(() => setPremiumOptionQtyState(0), []);

  useEffect(() => {
    void refreshAvailability(selectedDate);

    if (!selectedDate) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      void refreshAvailability(selectedDate);
    }, 15_000);

    return () => window.clearInterval(intervalId);
  }, [selectedDate, refreshAvailability]);

  useEffect(() => {
    void refreshReservations();
  }, [refreshReservations]);

  useEffect(() => {
    if (!selectedTime) {
      return;
    }

    const slotAvailability = slotAvailabilityByTime[selectedTime];
    if (!slotAvailability) {
      return;
    }

    if (slotAvailability.classicRemaining <= 0) {
      setSelectedTime("");
      setCapacityError(t("ticketing.error.slotFull"));
      return;
    }

    setQuantities((prev) => clampClassicQuantities(prev, slotAvailability.classicRemaining));
    setPremiumOptionQtyState((prev) => Math.min(prev, slotAvailability.vrRemaining));
  }, [selectedTime, slotAvailabilityByTime, t]);

  useEffect(() => {
    setPremiumOptionQtyState((prev) => Math.min(prev, maxPremiumOptions));
  }, [maxPremiumOptions]);

  useEffect(() => {
    const queryPromo = new URLSearchParams(locationSearch).get("promo")?.trim().toUpperCase() || "";
    let storedPromo;
    let hasPromoUnlock;

    try {
      storedPromo = window.localStorage.getItem(PROMO_STORAGE_KEY)?.trim().toUpperCase() || "";
      hasPromoUnlock = window.localStorage.getItem(PROMO_UNLOCK_KEY) === "1";
    } catch {
      storedPromo = "";
      hasPromoUnlock = false;
    }

    if (!hasPromoUnlock) {
      try {
        window.localStorage.removeItem(PROMO_STORAGE_KEY);
      } catch {
        // Storage indisponible (mode privé, quota) : l'état React fait foi.
      }

      setSavedPromoCode("");
      return;
    }

    const nextPromoCode = queryPromo || storedPromo;
    if (!nextPromoCode) {
      return;
    }

    setSavedPromoCode(nextPromoCode);

    try {
      window.localStorage.setItem(PROMO_STORAGE_KEY, nextPromoCode);
    } catch {
      // Storage indisponible (mode privé, quota) : l'état React fait foi.
    }
  }, [locationSearch]);

  useEffect(() => {
    if (isOfferPage) {
      setSelectedOffer(offerType);
      setCheckoutStage("datetime");
    }
  }, [isOfferPage, offerType]);

  useEffect(() => {
    if (checkoutStage !== "identification") {
      return;
    }

    if (isStoredTokenValid()) {
      setCheckoutStage("payment");
    }
  }, [checkoutStage]);

  useEffect(() => {
    const isKnownOffer = offerType === "standard" || offerType === "premium";
    if (offerType && !isKnownOffer) {
      navigate(basePath, { replace: true });
    }
  }, [offerType, navigate, basePath]);

  return {
    savedPromoCode,
    checkoutStage,
    isDateTimeStage,
    isTicketsStage,
    isPremiumComplement,
    isRecapPage,
    isIdentificationPage,
    isPaymentPage,
    isSuccessPage,
    activeStep,
    totalSteps,
    selectedOffer,
    displayedOffers,
    setMonthOffset,
    monthBase,
    monthGrid,
    canGoToPreviousMonth,
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    updateQty,
    quantities,
    slotAvailabilityByTime,
    classicRemainingSeats,
    vrRemainingSeats,
    isLoadingAvailability,
    capacityError,
    myBookings,
    myBookingsError,
    isLoadingMyBookings,
    activeBookingActionId,
    handleConfirmBooking,
    handleCancelBooking,
    isSelectionUnavailable,
    firstSelectedTariff,
    totalTickets,
    formatDate,
    totalPrice,
    premiumOptionQty,
    setPremiumOptionQty,
    hasPromoDiscount,
    formatPrice,
    promoDiscountAmount,
    finalTotalPrice,
    handleProceedToIdentification,
    handleDateTimeContinue,
    handleTicketsContinue,
    handleTicketsBack,
    handleAddonsContinue,
    handleAddonsBack,
    handleRecapBack,
    handleIdentificationBack,
    handlePaymentBack,

    // NOUVEAUX EXPORTS (Identification et Inscription)
    isLoginMode,
    setIsLoginMode,
    identificationFirstName,
    setIdentificationFirstName,
    identificationLastName,
    setIdentificationLastName,
    identificationEmail,
    setIdentificationEmail,
    identificationPassword,
    setIdentificationPassword,
    identificationError,
    isAuthenticating,
    handleIdentificationSubmit,
    handleRegisterSubmit, // <-- Fonction d'inscription exportée ici

    setPaymentTimestamp,
    setPdfDownloadError,
    handlePaymentSubmit,
    paymentError,
    isPaying,
    isGeneratingPdf,
    pdfDownloadError,
    downloadTicketsPdf,
    selectedTickets,
    handleEditMainBooking,
    handleDeleteMainBooking,
    handleEditPremiumOption,
    handleDeletePremiumOption,
  };
}
