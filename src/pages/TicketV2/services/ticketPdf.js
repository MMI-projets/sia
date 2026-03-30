import { buildTicketCode, buildTicketPayload, buildPdfFileName } from "../ticketingData";

export async function generateTicketsPdf({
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
  t,
}) {
  const [{ jsPDF }, qrCodeModule, jsBarcodeModule] = await Promise.all([
    import("jspdf"),
    import("qrcode"),
    import("jsbarcode"),
  ]);
  const QRCode = qrCodeModule.default;
  const JsBarcode = jsBarcodeModule.default;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const visitDate = selectedDate ? formatDate(selectedDate) : t("ticketing.pdf.dateUnknown");
  const visitTime = selectedTime || t("ticketing.pdf.timeUnknown");
  const issueTimestamp = paymentTimestamp || new Date().toLocaleString();
  const offerLabel = selectedOffer === "premium" ? t("ticketing.pdf.offerPremium") : t("ticketing.pdf.offerStandard");
  const premiumLabel =
    selectedOffer === "premium" && premiumOptionQty > 0
      ? t("ticketing.pdf.vrCount", { count: premiumOptionQty })
      : t("ticketing.pdf.noVr");
  const promoLabel = hasPromoDiscount
    ? `${savedPromoCode} (-${formatPrice(promoDiscountAmount)} EUR)`
    : t("ticketing.pdf.noPromo");
  const buyerEmail = identificationEmail.trim() || t("ticketing.pdf.noEmail");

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
    doc.text(t("ticketing.pdf.title"), 20, 24);
    doc.setFontSize(10);
    doc.text(t("ticketing.pdf.subtitle"), 20, 31);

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
    doc.text(t("ticketing.pdf.visitInfo"), 20, 86);
    doc.setFont("helvetica", "normal");
    doc.text(`${t("ticketing.pdf.offer")} ${offerLabel}`, 20, 95);
    doc.text(`${t("ticketing.pdf.date")} ${visitDate}`, 20, 103);
    doc.text(`${t("ticketing.pdf.time")} ${visitTime}`, 20, 111);
    doc.text(`${t("ticketing.pdf.ticketNum")} ${ticket.index}/${totalTickets}`, 20, 119);
    doc.text(`${t("ticketing.pdf.ticketCode")} ${ticketCode}`, 20, 127);

    doc.addImage(qrCodeDataUrl, "PNG", 146, 54, 36, 36);
    doc.addImage(barcodeDataUrl, "PNG", 136, 95, 52, 16);
    doc.setFontSize(8);
    doc.text(t("ticketing.pdf.qrLabel"), 153, 93, { align: "center" });
    doc.text(ticketCode, 162, 114, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.text(t("ticketing.pdf.order"), 20, 136);
    doc.setFont("helvetica", "normal");
    doc.text(`${t("ticketing.pdf.reference")} ${orderReference}`, 20, 145);
    doc.text(`${t("ticketing.pdf.ticketCode")} ${ticketCode}`, 20, 153);
    doc.text(`${t("ticketing.pdf.issued")} ${issueTimestamp}`, 20, 161);
    doc.text(`${t("ticketing.pdf.contact")} ${buyerEmail}`, 20, 169);

    doc.setFont("helvetica", "bold");
    doc.text(t("ticketing.pdf.addons"), 20, 186);
    doc.setFont("helvetica", "normal");
    doc.text(`${t("ticketing.pdf.vrOption")} ${premiumLabel}`, 20, 195);
    doc.text(`${t("ticketing.pdf.promoCode")} ${promoLabel}`, 20, 203);
    doc.text(`${t("ticketing.pdf.total")} ${formatPrice(finalTotalPrice)} EUR`, 20, 211);

    doc.setFontSize(9);
    doc.setTextColor(95, 100, 112);
    doc.text(
      t("ticketing.pdf.footer"),
      20,
      230,
      { maxWidth: 170 }
    );
  }

  doc.save(buildPdfFileName(orderReference));
}
