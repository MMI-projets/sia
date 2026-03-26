import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import "../../styles/ticketing.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import TicketingView from "../Ticketing/TicketingView";
import {
  TARIFFS,
  TICKET_OFFERS,
  PREMIUM_OPTION_PRICE,
  PROMO_DISCOUNT_RATE,
  PROMO_STORAGE_KEY,
  PROMO_UNLOCK_KEY,
  MAX_PLACES_PER_SLOT_AND_TYPE,
  createOrderReference,
  buildTicketCode,
  buildPdfFileName,
  buildTicketPayload,
  buildMonthGrid,
} from "./ticketingData";

export default function Ticketing() {
  const navigate = useNavigate();
  const location = useLocation();
  const { offerType } = useParams();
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
  const [capacityError, setCapacityError] = useState("");

  const isKnownOffer = offerType === "standard" || offerType === "premium";
  const isOfferPage = Boolean(offerType) && isKnownOffer;

  const monthBase = useMemo(() => new Date(2026, 2 + monthOffset, 1), [monthOffset]);
  const monthGrid = useMemo(() => buildMonthGrid(monthBase), [monthBase]);
  const totalTickets = quantities.outsideEee + quantities.insideEee + quantities.under18;
  const totalPrice = quantities.outsideEee * 32 + quantities.insideEee * 22;

  const firstSelectedTariff =
    TARIFFS.find((item) => quantities[item.key] > 0)?.title || "BILLET ACCES STANDARD";
  const isPremiumComplement = isOfferPage && selectedOffer === "premium" && showPremiumComplement && !showRecap;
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

  function formatPrice(amount) {
    return amount.toFixed(2).replace(".", ",");
  }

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

  const downloadTicketsPdf = useCallback(async () => {
    if (totalTickets === 0 || isGeneratingPdf) {
      return;
    }

    setIsGeneratingPdf(true);
    setPdfDownloadError("");

    try {
      const [{ jsPDF }, qrCodeModule, jsBarcodeModule] = await Promise.all([
        import("jspdf"),
        import("qrcode"),
        import("jsbarcode"),
      ]);
      const QRCode = qrCodeModule.default;
      const JsBarcode = jsBarcodeModule.default;
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const visitDate = selectedDate ? formatDate(selectedDate) : "Date à confirmer";
      const visitTime = selectedTime || "Horaire à confirmer";
      const issueTimestamp = paymentTimestamp || new Date().toLocaleString("fr-FR");
      const offerLabel = selectedOffer === "premium" ? "Accès premium" : "Accès standard";
      const premiumLabel =
        selectedOffer === "premium" && premiumOptionQty > 0
          ? `${premiumOptionQty} option(s) réalité virtuelle`
          : "Aucune option réalité virtuelle";
      const promoLabel = hasPromoDiscount
        ? `${savedPromoCode} (-${formatPrice(promoDiscountAmount)} EUR)`
        : "Aucun code promo";
      const buyerEmail = identificationEmail.trim() || "Non renseigné";

      for (const [index, ticket] of ticketDownloadData.entries()) {
        const ticketCode = buildTicketCode(orderReference, index);
        const qrPayload = buildTicketPayload({
          orderReference,
          ticketCode,
          fullName: ticket.fullName,
          tariffTitle: ticket.tariffTitle,
          offerLabel,
          visitDate,
          visitTime,
        });
        const qrCodeDataUrl = await QRCode.toDataURL(qrPayload, {
          errorCorrectionLevel: "M",
          margin: 1,
          width: 256,
          color: {
            dark: "#202127",
            light: "#FFFFFF",
          },
        });
        const barcodeCanvas = document.createElement("canvas");

        JsBarcode(barcodeCanvas, ticketCode, {
          format: "CODE128",
          displayValue: false,
          margin: 0,
          width: 2,
          height: 52,
          background: "#ffffff",
          lineColor: "#202127",
        });

        const barcodeDataUrl = barcodeCanvas.toDataURL("image/png");

        if (index > 0) {
          doc.addPage();
        }

        doc.setFillColor(61, 126, 132);
        doc.roundedRect(12, 12, 186, 26, 6, 6, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.text("Billet SIA", 20, 24);
        doc.setFontSize(10);
        doc.text("Exposition immersive - accès validé a l'entrée", 20, 31);

        doc.setTextColor(32, 33, 39);
        doc.setDrawColor(214, 216, 221);
        doc.roundedRect(12, 46, 186, 172, 6, 6);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.text(ticket.fullName, 20, 62);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.text(ticket.tariffTitle, 20, 71);

        doc.setFont("helvetica", "bold");
        doc.text("Informations de visite", 20, 86);
        doc.setFont("helvetica", "normal");
        doc.text(`Offre : ${offerLabel}`, 20, 95);
        doc.text(`Date : ${visitDate}`, 20, 103);
        doc.text(`Heure : ${visitTime}`, 20, 111);
        doc.text(`Billet : ${ticket.index}/${totalTickets}`, 20, 119);
        doc.text(`Code billet : ${ticketCode}`, 20, 127);

        doc.addImage(qrCodeDataUrl, "PNG", 146, 54, 36, 36);
        doc.addImage(barcodeDataUrl, "PNG", 136, 95, 52, 16);
        doc.setFontSize(8);
        doc.text("QR code de controle", 153, 93, { align: "center" });
        doc.text(ticketCode, 162, 114, { align: "center" });

        doc.setFont("helvetica", "bold");
        doc.text("Commande", 20, 136);
        doc.setFont("helvetica", "normal");
        doc.text(`Reference : ${orderReference}`, 20, 145);
        doc.text(`Code billet : ${ticketCode}`, 20, 153);
        doc.text(`Emission : ${issueTimestamp}`, 20, 161);
        doc.text(`Contact : ${buyerEmail}`, 20, 169);

        doc.setFont("helvetica", "bold");
        doc.text("Complement", 20, 186);
        doc.setFont("helvetica", "normal");
        doc.text(`Option VR : ${premiumLabel}`, 20, 195);
        doc.text(`Code promo : ${promoLabel}`, 20, 203);
        doc.text(`Montant total commande : ${formatPrice(finalTotalPrice)} EUR`, 20, 211);

        doc.setFontSize(9);
        doc.setTextColor(95, 100, 112);
        doc.text(
          "Présentez ce billet PDF a l'entrée avec une pièce d'identité si un justificatif est requis.",
          20,
          230,
          { maxWidth: 170 }
        );
      }

      doc.save(buildPdfFileName(orderReference));
    } catch {
      setPdfDownloadError("Impossible de générer le PDF pour le moment.");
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
  ]);

  const handlePaymentSubmit = useCallback(async () => {
    setIsPaying(true);
    setPaymentError("");
    setPaymentTimestamp(new Date().toLocaleString("fr-FR"));
    setPdfDownloadError("");
    setCheckoutStage("success");
    setIsPaying(false);
  }, []);

  function toggleSection(section) {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }

  function updateQty(key, direction) {
    const MAX = MAX_PLACES_PER_SLOT_AND_TYPE;
    setQuantities((prev) => {
      const currentTotal = prev.outsideEee + prev.insideEee + prev.under18;

      if (direction === "plus" && currentTotal >= MAX) {
        setCapacityError(`Maximum ${MAX} billets classiques par creneau.`);
        return prev;
      }

      setCapacityError("");
      const nextValue = direction === "plus" ? prev[key] + 1 : Math.max(0, prev[key] - 1);
      return { ...prev, [key]: nextValue };
    });
  }

  function formatDate(date) {
    if (!date) return "";
    const d = String(date.getDate()).padStart(2, "0");
    const m = String(date.getMonth() + 1).padStart(2, "0");
    return `${d}/${m}/${date.getFullYear()}`;
  }

  function openHolderPopup() {
    if (!selectedDate || !selectedTime || totalTickets === 0) {
      return;
    }

    setIsHolderPopupOpen(true);
  }

  function closeHolderPopup() {
    setIsHolderPopupOpen(false);
  }

  function updateHolder(ticketId, field, value) {
    setTicketHolders((prev) =>
      prev.map((holder) =>
        holder.ticketId === ticketId ? { ...holder, [field]: value } : holder
      )
    );
  }

  function handleHolderContinue() {
    setIsHolderPopupOpen(false);
  }

  function handleSelectionContinue() {
    if (selectedOffer === "premium") {
      setShowPremiumComplement(true);
    } else {
      setShowRecap(true);
    }
  }

  function handleEditMainBooking() {
    setShowRecap(false);
    setShowPremiumComplement(false);
    setOpenSections({
      date: true,
      time: true,
      tickets: true,
    });
  }

  function handleDeleteMainBooking() {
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
  }

  function handleEditPremiumOption() {
    setShowRecap(false);
    setShowPremiumComplement(true);
  }

  function handleDeletePremiumOption() {
    setPremiumOptionQty(0);
  }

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
    if (offerType && !isKnownOffer) {
      navigate("/billetterie", { replace: true });
    }
  }, [offerType, isKnownOffer, navigate]);

  useEffect(() => {
    const queryPromo = new URLSearchParams(location.search).get("promo")?.trim().toUpperCase() || "";
    let storedPromo = "";
    let hasPromoUnlock = false;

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
        // Ignore storage errors and keep UI state only.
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
      // Ignore storage errors and keep UI state only.
    }
  }, [location.search]);

  useEffect(() => {
    if (isOfferPage) {
      setSelectedOffer(offerType);
      setCheckoutStage("selection");
    }
  }, [isOfferPage, offerType]);

  return (
    <>
      <SiteNavbar backgroundColor="#ebebed" />
      <TicketingView
        basePath="/billetterie"
        savedPromoCode={savedPromoCode}
        isPremiumComplement={isPremiumComplement}
        isRecapPage={isRecapPage}
        isIdentificationPage={isIdentificationPage}
        isPaymentPage={isPaymentPage}
        isSuccessPage={isSuccessPage}
        isOfferPage={isOfferPage}
        selectedOffer={selectedOffer}
        displayedOffers={displayedOffers}
        navigate={navigate}
        openSections={openSections}
        toggleSection={toggleSection}
        setMonthOffset={setMonthOffset}
        monthBase={monthBase}
        monthGrid={monthGrid}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        setOpenSections={setOpenSections}
        selectedTime={selectedTime}
        setSelectedTime={setSelectedTime}
        updateQty={updateQty}
        quantities={quantities}
        firstSelectedTariff={firstSelectedTariff}
        totalTickets={totalTickets}
        formatDate={formatDate}
        totalPrice={totalPrice}
        openHolderPopup={openHolderPopup}
        setShowPremiumComplement={setShowPremiumComplement}
        premiumOptionQty={premiumOptionQty}
        setPremiumOptionQty={setPremiumOptionQty}
        hasPromoDiscount={hasPromoDiscount}
        formatPrice={formatPrice}
        promoDiscountAmount={promoDiscountAmount}
        finalTotalPrice={finalTotalPrice}
        setShowRecap={setShowRecap}
        setCheckoutStage={setCheckoutStage}
        identificationEmail={identificationEmail}
        setIdentificationEmail={setIdentificationEmail}
        identificationPassword={identificationPassword}
        setIdentificationPassword={setIdentificationPassword}
        setPaymentTimestamp={setPaymentTimestamp}
        setPdfDownloadError={setPdfDownloadError}
        handlePaymentSubmit={handlePaymentSubmit}
        paymentError={paymentError}
        isPaying={isPaying}
        isGeneratingPdf={isGeneratingPdf}
        pdfDownloadError={pdfDownloadError}
        downloadTicketsPdf={downloadTicketsPdf}
        isHolderPopupOpen={isHolderPopupOpen}
        closeHolderPopup={closeHolderPopup}
        selectedTickets={selectedTickets}
        ticketHolders={ticketHolders}
        updateHolder={updateHolder}
        handleHolderContinue={handleHolderContinue}
        handleSelectionContinue={handleSelectionContinue}
        handleEditMainBooking={handleEditMainBooking}
        handleDeleteMainBooking={handleDeleteMainBooking}
        handleEditPremiumOption={handleEditPremiumOption}
        handleDeletePremiumOption={handleDeletePremiumOption}
      />
    </>
  );
}
