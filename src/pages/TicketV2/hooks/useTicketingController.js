import { useCallback, useEffect, useMemo, useState } from "react";
import {
  TARIFFS,
  TICKET_OFFERS,
  PREMIUM_OPTION_PRICE,
  PROMO_DISCOUNT_RATE,
  PROMO_STORAGE_KEY,
  PROMO_UNLOCK_KEY,
  createOrderReference,
  buildMonthGrid,
} from "../ticketingData";
import { generateTicketsPdf } from "../services/ticketPdf";
import { createBookingsForSelection } from "../services/bookingsApi";

export function useTicketingController({ offerType, isOfferPage, locationSearch, navigate, basePath }) {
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
  const [openSections, setOpenSections] = useState({
    date: true,
    time: true,
    tickets: true,
  });
  const [isHolderPopupOpen, setIsHolderPopupOpen] = useState(false);
  const [ticketHolders, setTicketHolders] = useState([]);
  const [showPremiumComplement, setShowPremiumComplement] = useState(false);
  const [premiumOptionQty, setPremiumOptionQty] = useState(0);
  const [showRecap, setShowRecap] = useState(false);
  const [checkoutStage, setCheckoutStage] = useState("selection");
  const [identificationEmail, setIdentificationEmail] = useState("");
  const [identificationPassword, setIdentificationPassword] = useState("");
  const [savedPromoCode, setSavedPromoCode] = useState("");
  const [paymentTimestamp, setPaymentTimestamp] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfDownloadError, setPdfDownloadError] = useState("");

  const monthBase = useMemo(() => new Date(2026, 2 + monthOffset, 1), [monthOffset]);
  const monthGrid = useMemo(() => buildMonthGrid(monthBase), [monthBase]);
  const totalTickets = quantities.outsideEee + quantities.insideEee + quantities.under18;
  const totalPrice = quantities.outsideEee * 32 + quantities.insideEee * 22;

  const firstSelectedTariff =
    TARIFFS.find((item) => quantities[item.key] > 0)?.title || "BILLET ACCES STANDARD";
  const isPremiumComplement =
    isOfferPage && selectedOffer === "premium" && showPremiumComplement && !showRecap;
  const isRecapPage = isOfferPage && showRecap && checkoutStage === "selection";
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
          tariffTitle: tariff.title,
          index,
        });
      }
    });

    return list;
  }, [quantities]);

  const ticketDownloadData = useMemo(
    () =>
      selectedTickets.map((ticket) => {
        const holder = ticketHolders.find((item) => item.ticketId === ticket.id);
        const firstName = holder?.firstName?.trim() || "Visiteur";
        const lastName = holder?.lastName?.trim() || `#${ticket.index}`;

        return {
          ...ticket,
          firstName,
          lastName,
          fullName: `${firstName} ${lastName}`,
        };
      }),
    [selectedTickets, ticketHolders]
  );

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
        ticketDownloadData,
        orderReference,
        finalTotalPrice,
        formatDate,
        formatPrice,
      });
    } catch {
      setPdfDownloadError("Impossible de generer le PDF pour le moment.");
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
    ticketDownloadData,
    orderReference,
    finalTotalPrice,
    formatDate,
    formatPrice,
  ]);

  const handlePaymentSubmit = useCallback(async () => {
    setIsPaying(true);
    setPaymentError("");

    try {
      await createBookingsForSelection({
        selectedDate,
        selectedTime,
        totalTickets,
        premiumOptionQty,
      });
      setPaymentTimestamp(new Date().toLocaleString("fr-FR"));
      setPdfDownloadError("");
      setCheckoutStage("success");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Paiement impossible.";
      setPaymentError(message);
    } finally {
      setIsPaying(false);
    }
  }, [selectedDate, selectedTime, totalTickets, premiumOptionQty]);

  const toggleSection = useCallback((section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  const updateQty = useCallback((key, direction) => {
    setQuantities((prev) => {
      const nextValue = direction === "plus" ? prev[key] + 1 : Math.max(0, prev[key] - 1);
      return { ...prev, [key]: nextValue };
    });
  }, []);

  const openHolderPopup = useCallback(() => {
    if (!selectedDate || !selectedTime || totalTickets === 0) {
      return;
    }

    setIsHolderPopupOpen(true);
  }, [selectedDate, selectedTime, totalTickets]);

  const closeHolderPopup = useCallback(() => setIsHolderPopupOpen(false), []);

  const updateHolder = useCallback((ticketId, field, value) => {
    setTicketHolders((prev) =>
      prev.map((holder) =>
        holder.ticketId === ticketId ? { ...holder, [field]: value } : holder
      )
    );
  }, []);

  const handleHolderContinue = useCallback(() => setIsHolderPopupOpen(false), []);

  const handleSelectionContinue = useCallback(() => {
    if (selectedOffer === "premium") {
      setShowPremiumComplement(true);
      return;
    }

    setShowRecap(true);
  }, [selectedOffer]);

  const handleEditMainBooking = useCallback(() => {
    setShowRecap(false);
    setShowPremiumComplement(false);
    setOpenSections({
      date: true,
      time: true,
      tickets: true,
    });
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
    setShowPremiumComplement(false);
    setShowRecap(false);
    setOpenSections({
      date: true,
      time: true,
      tickets: true,
    });
  }, []);

  const handleEditPremiumOption = useCallback(() => {
    setShowRecap(false);
    setShowPremiumComplement(true);
  }, []);

  const handleDeletePremiumOption = useCallback(() => setPremiumOptionQty(0), []);

  useEffect(() => {
    setTicketHolders((prev) =>
      selectedTickets.map((ticket) => {
        const existingHolder = prev.find((holder) => holder.ticketId === ticket.id);

        return (
          existingHolder || {
            ticketId: ticket.id,
            firstName: "",
            lastName: "",
          }
        );
      })
    );
  }, [selectedTickets]);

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
        // Keep UI-only state when storage is unavailable.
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
      // Keep UI-only state when storage is unavailable.
    }
  }, [locationSearch]);

  useEffect(() => {
    if (isOfferPage) {
      setSelectedOffer(offerType);
      setCheckoutStage("selection");
    }
  }, [isOfferPage, offerType]);

  useEffect(() => {
    const isKnownOffer = offerType === "standard" || offerType === "premium";
    if (offerType && !isKnownOffer) {
      navigate(basePath, { replace: true });
    }
  }, [offerType, navigate, basePath]);

  return {
    savedPromoCode,
    isPremiumComplement,
    isRecapPage,
    isIdentificationPage,
    isPaymentPage,
    isSuccessPage,
    selectedOffer,
    displayedOffers,
    openSections,
    toggleSection,
    setMonthOffset,
    monthBase,
    monthGrid,
    selectedDate,
    setSelectedDate,
    setOpenSections,
    selectedTime,
    setSelectedTime,
    updateQty,
    quantities,
    firstSelectedTariff,
    totalTickets,
    formatDate,
    totalPrice,
    openHolderPopup,
    setShowPremiumComplement,
    premiumOptionQty,
    setPremiumOptionQty,
    hasPromoDiscount,
    formatPrice,
    promoDiscountAmount,
    finalTotalPrice,
    setShowRecap,
    setCheckoutStage,
    identificationEmail,
    setIdentificationEmail,
    identificationPassword,
    setIdentificationPassword,
    setPaymentTimestamp,
    setPdfDownloadError,
    handlePaymentSubmit,
    paymentError,
    isPaying,
    isGeneratingPdf,
    pdfDownloadError,
    downloadTicketsPdf,
    isHolderPopupOpen,
    closeHolderPopup,
    selectedTickets,
    ticketHolders,
    updateHolder,
    handleHolderContinue,
    handleSelectionContinue,
    handleEditMainBooking,
    handleDeleteMainBooking,
    handleEditPremiumOption,
    handleDeletePremiumOption,
  };
}

