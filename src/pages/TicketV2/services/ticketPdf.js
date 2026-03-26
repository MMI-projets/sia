import { buildTicketCode, buildTicketPayload, buildPdfFileName } from "../../Ticketing/ticketingData";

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
                                         }) {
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
            ? `${premiumOptionQty} option(s) réalite virtuelle`
            : "Aucune option réalite virtuelle";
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
        doc.text("Exposition immersive - acces valide a l'entree", 20, 31);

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
            "Presentez ce billet PDF a l'entree avec une piece d'identite si un justificatif est requis.",
            20,
            230,
            { maxWidth: 170 }
        );
    }

    doc.save(buildPdfFileName(orderReference));
}
