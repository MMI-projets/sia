import {useTranslation} from "react-i18next";
import "./tunnelRecap.css";

// Sidebar de récap persistante (étapes date → options premium) : le détail
// complet en colonne desktop, la barre compacte bascule en CSS sur mobile
// (voir @media dans tunnelRecap.css), pas de détection de largeur en JS.
export default function TunnelRecap({
  offerLabel,
  selectedDate,
  selectedTime,
  formatDate,
  tariffLines,
  totalTickets,
  finalTotalPrice,
  showVrOption,
  vrQty,
  vrSubtotal,
  hasPromoDiscount,
  promoDiscountAmount,
  formatPrice,
}) {
  const {t} = useTranslation();

  return (
    <aside className="tunnel-recap">
      <div className="tunnel-recap-detail">
        <h3>{t("ticketing.cart.title")}</h3>
        <p className="tunnel-recap-offer">{offerLabel}</p>

        <p className="tunnel-recap-datetime">
          {selectedDate ? formatDate(selectedDate) : t("ticketing.cart.dateTbd")}
          {selectedDate && <> — {selectedTime || t("ticketing.cart.timeTbd")}</>}
        </p>

        <div className="tunnel-recap-lines">
          {tariffLines.length === 0 ? (
            <p className="tunnel-recap-empty">{t("ticketing.cart.noTickets")}</p>
          ) : (
            tariffLines.map((line) => (
              <div key={line.key} className="tunnel-recap-line">
                <span>{line.qty} × {line.title}</span>
                <span>{line.lineTotal}&#8364;</span>
              </div>
            ))
          )}

          {showVrOption && (
            <div className="tunnel-recap-line">
              <span>{vrQty} × {t("ticketing.recap.vrOption")}</span>
              <span>{vrSubtotal}&#8364;</span>
            </div>
          )}

          {hasPromoDiscount && (
            <div className="tunnel-recap-line tunnel-recap-line--discount">
              <span>{t("ticketing.cart.promoDiscount")}</span>
              <span>-{formatPrice(promoDiscountAmount)}&#8364;</span>
            </div>
          )}
        </div>

        <div className="tunnel-recap-total">
          <span>{t("ticketing.cart.total")}</span>
          <strong>{formatPrice(finalTotalPrice)}&#8364;</strong>
        </div>
      </div>

      <div className="tunnel-recap-compact">
        <span className="tunnel-recap-compact-count">
          {totalTickets > 1 ? t("ticketing.cart.tickets") : t("ticketing.cart.ticket")} {totalTickets}
        </span>
        <strong>{formatPrice(finalTotalPrice)}&#8364;</strong>
      </div>
    </aside>
  );
}
