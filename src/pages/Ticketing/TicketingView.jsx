import {useEffect, useRef, useState} from "react";
import {Link} from "react-router";
import {useTranslation} from "react-i18next";
import pharaonImage from "../../assets/image/pharaon.webp";
import vrHeadsetImage from "../../assets/image/apple-vision-pro.webp";
import BeamOverlay from "../Auth/BeamOverlay";
import AuthTextField from "../../components/auth/AuthTextField";
import AuthPasswordField from "../../components/auth/AuthPasswordField";
import StepIndicator from "../../components/ticketing/StepIndicator";
import BasketCard from "../../components/ticketing/BasketCard";
import {useDialogA11y} from "../../utils/useDialogA11y";
import {
    CaretLeft,
    CaretRight,
    Minus,
    Plus,
    PencilSimple,
    Trash,
    Warning,
    X,
} from "@phosphor-icons/react";
import {
    TIME_GROUPS,
    TARIFFS,
    PREMIUM_OPTION_PRICE,
} from "./ticketingData";

export default function TicketingView({
                                          basePath = "/billetterie",
                                          savedPromoCode,
                                          isDateStage,
                                          isTimeStage,
                                          isTicketsStage,
                                          isHoldersStage,
                                          isPremiumComplement,
                                          isRecapPage,
                                          isIdentificationPage,
                                          isPaymentPage,
                                          isSuccessPage,
                                          isOfferPage,
                                          activeStep,
                                          totalSteps,
                                          selectedOffer,
                                          displayedOffers,
                                          navigate,
                                          setMonthOffset,
                                          monthBase,
                                          monthGrid,
                                          canGoToPreviousMonth = false,
                                          selectedDate,
                                          setSelectedDate,
                                          selectedTime,
                                          setSelectedTime,
                                          updateQty,
                                          quantities,
                                          slotAvailabilityByTime = {},
                                          classicRemainingSeats = 10,
                                          vrRemainingSeats = 10,
                                          isLoadingAvailability = false,
                                          capacityError = "",
                                          isSelectionUnavailable = false,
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
                                          handleDateContinue,
                                          handleTimeContinue,
                                          handleTimeBack,
                                          handleTicketsContinue,
                                          handleTicketsBack,
                                          handleHoldersContinue,
                                          handleHoldersBack,
                                          handleAddonsContinue,
                                          handleAddonsBack,
                                          handleRecapBack,
                                          handleIdentificationBack,
                                          handlePaymentBack,
                                          identificationEmail,
                                          setIdentificationEmail,
                                          identificationPassword,
                                          setIdentificationPassword,
                                          identificationError = "",
                                          isAuthenticating = false,
                                          handleIdentificationSubmit,
                                          handlePaymentSubmit,
                                          paymentError,
                                          isPaying,
                                          isGeneratingPdf,
                                          pdfDownloadError,
                                          downloadTicketsPdf,
                                          selectedTickets,
                                          ticketHolders,
                                          updateHolder,
                                          holdersComplete,
                                          handleEditMainBooking,
                                          handleDeleteMainBooking,
                                          handleEditPremiumOption,
                                          handleDeletePremiumOption,
                                      }) {
    const {t, i18n} = useTranslation();

    const MONTH_NAMES = Array.from({length: 12}, (_, i) =>
        new Intl.DateTimeFormat(i18n.language, {month: "short"}).format(new Date(2000, i, 1)).toUpperCase()
    );
    const WEEKDAYS = Array.from({length: 7}, (_, i) =>
        new Intl.DateTimeFormat(i18n.language, {weekday: "short"}).format(new Date(2000, 0, i + 1)).slice(0, 3)
    );

    // Nom accessible des cellules du calendrier : « vendredi 12 juin 2026 ».
    const fullDateFormatter = new Intl.DateTimeFormat(i18n.language, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
    const formatFullDate = (date) => fullDateFormatter.format(date);

    // Badges du fil d'Ariane : la longueur dépend de l'offre (l'étape « addons »
    // n'existe que pour le premium), donc calculée depuis totalSteps du contrôleur.
    const stepBadges = Array.from({length: totalSteps}, (_, i) => i + 1);

    // Modale de confirmation pour les actions critiques (suppression du billet
    // principal ou de l'option VR). La cible reste renseignée après la fermeture
    // pour que le texte ne se vide pas pendant l'animation de sortie.
    const [confirmDeleteTarget, setConfirmDeleteTarget] = useState(null);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
    const closeConfirmDelete = () => setIsConfirmDeleteOpen(false);
    const confirmDeleteDialogRef = useDialogA11y(isConfirmDeleteOpen, closeConfirmDelete);

    function requestDelete(messageKey, onConfirm) {
        setConfirmDeleteTarget({messageKey, onConfirm});
        setIsConfirmDeleteOpen(true);
    }

    function confirmDelete() {
        confirmDeleteTarget?.onConfirm();
        closeConfirmDelete();
    }

    const [showIdentificationPassword, setShowIdentificationPassword] = useState(false);
    const [beamOrigin, setBeamOrigin] = useState({x: 0, y: 0});
    const [beamTarget, setBeamTarget] = useState(0);
    const identificationCardRef = useRef(null);
    const identificationEyeRef = useRef(null);

    useEffect(() => {
        if (!showIdentificationPassword || !identificationCardRef.current || !identificationEyeRef.current) {
            return;
        }

        const cardRect = identificationCardRef.current.getBoundingClientRect();
        const eyeRect = identificationEyeRef.current.getBoundingClientRect();
        const origin = {
            x: eyeRect.left - cardRect.left + eyeRect.width / 2,
            y: eyeRect.top - cardRect.top + eyeRect.height / 2,
        };

        setBeamOrigin(origin);
        setBeamTarget(origin.y);
    }, [showIdentificationPassword]);

    function handleIdentificationMouseMove(event) {
        if (!showIdentificationPassword || !identificationCardRef.current) {
            return;
        }

        const rect = identificationCardRef.current.getBoundingClientRect();
        const y = event.clientY - rect.top;
        setBeamTarget(Math.max(0, Math.min(rect.height, y)));
    }

    const maxVrSelectable = Math.max(0, Math.min(totalTickets, vrRemainingSeats));

    return (
        <div className="ticketing-page">
            {savedPromoCode && (
                <p className="promo-import-banner">
                    {t("ticketing.promo.importedBanner")} <strong>{savedPromoCode}</strong>
                </p>
            )}

            {/* La vitrine des offres ne s'affiche que sur la page d'entrée : une fois
                le tunnel commencé, chaque étape reste concentrée sur son action
                (point 8), sans reproposer toute la fiche marketing de l'offre. */}
            {!isOfferPage && (
                <section className="ticketing-hero">
                    <h1>{t("ticketing.page.title")}</h1>
                    <p>{t("ticketing.page.subtitle")}</p>

                    <div className="offer-grid">
                        {displayedOffers.map((offer) => (
                            <article key={offer.key} className="offer-card">
                                <div
                                    className={`offer-visual offer-visual--${offer.key}`}
                                    style={{backgroundImage: `url(${offer.image})`}}
                                    role="img"
                                    aria-label={t(offer.nameKey)}
                                />
                                <div className="offer-card-body">
                                    <h2>{t(offer.nameKey)}</h2>
                                    <p>{t(offer.introKey)}</p>
                                    <h3>{t("ticketing.offer.included")}</h3>
                                    <ul className="offer-included-grid">
                                        {offer.pointKeys.map((pointKey, index) => {
                                            const PointIcon = offer.pointIcons[index];
                                            return (
                                                <li key={pointKey}>
                                                    <PointIcon aria-hidden="true" weight="duotone"/>
                                                    <span>{t(pointKey)}</span>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                    <p className="offer-profile">{t("ticketing.offer.bestFor")} {t(offer.profileKey)}</p>
                                    <button
                                        type="button"
                                        className="ticket-cta"
                                        onClick={() => navigate(`${basePath}/${offer.key}`)}
                                    >
                                        {t("ticketing.offer.select")}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {!isOfferPage && (
                <section className="ticketing-step">
                    <p className="step-reference">{t("ticketing.page.chooseOffer")}</p>
                </section>
            )}

            {isDateStage && (
                <section className="ticketing-step ticketing-step--single">
                    <nav className="step-topbar">
                        <Link to="/" className="back-btn">
                            <p>
                                {t("ticketing.nav.back")}
                            </p>
                        </Link>

                        <StepIndicator steps={stepBadges} activeStep={activeStep} label={t("ticketing.step.date")}
                                        showInactiveAfterLabel/>
                    </nav>

                    <h2 className="step-title">{t("ticketing.step.booking")}</h2>
                    <p className="step-reference">{t("ticketing.calendar.question")}</p>

                    <div className="step-screen-content">
                        <div className="calendar">
                            <div className="calendar-head">
                                <button type="button" className="calendar-nav"
                                        aria-label={t("ticketing.calendar.previousMonth")}
                                        disabled={!canGoToPreviousMonth}
                                        onClick={() => setMonthOffset((prev) => Math.max(0, prev - 1))}>
                                    <CaretLeft aria-hidden="true"/>
                                </button>
                                <strong>{`${MONTH_NAMES[monthBase.getMonth()]} ${monthBase.getFullYear()}`}</strong>
                                <button type="button" className="calendar-nav"
                                        aria-label={t("ticketing.calendar.nextMonth")}
                                        onClick={() => setMonthOffset((prev) => prev + 1)}>
                                    <CaretRight aria-hidden="true"/>
                                </button>
                            </div>

                            <div className="calendar-weekdays">
                                {WEEKDAYS.map((day) => (
                                    <span key={day}>{day}</span>
                                ))}
                            </div>

                            <div className="calendar-grid">
                                {monthGrid.map((cell, index) => {
                                    // Les cellules de remplissage en début et fin de mois n'ont pas de
                                    // date : en faire des <button> vides crée autant de contrôles sans
                                    // nom accessible.
                                    if (!cell.value) {
                                        return (
                                            <div
                                                key={`empty-${index}`}
                                                className="calendar-cell calendar-cell--empty"
                                                aria-hidden="true"
                                            />
                                        );
                                    }

                                    const isSelected =
                                        Boolean(selectedDate) &&
                                        cell.value.toDateString() === selectedDate.toDateString();

                                    return (
                                        <button
                                            key={cell.value.toISOString()}
                                            type="button"
                                            className={`calendar-cell${isSelected ? " selected" : ""}`}
                                            disabled={cell.disabled}
                                            aria-pressed={isSelected}
                                            // « 12 » seul ne dit rien à un lecteur d'écran.
                                            aria-label={formatFullDate(cell.value)}
                                            onClick={() => setSelectedDate(cell.value)}
                                        >
                                            {cell.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <footer className="step-footer">
                        <span/>
                        <button
                            type="button"
                            className="next-btn"
                            onClick={handleDateContinue}
                            disabled={!selectedDate}
                        >
                            {t("ticketing.nav.next")}
                        </button>
                    </footer>
                </section>
            )}

            {isTimeStage && (
                <section className="ticketing-step ticketing-step--single">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={handleTimeBack}>
                            <p>
                                {t("ticketing.nav.back")}
                            </p>
                        </button>

                        <StepIndicator steps={stepBadges} activeStep={activeStep} label={t("ticketing.step.time")}
                                        showInactiveAfterLabel/>
                    </nav>

                    <h2 className="step-title">{t("ticketing.step.timeTitle")}</h2>
                    <p className="step-reference">{selectedDate ? formatFullDate(selectedDate) : ""}</p>

                    <div className="step-screen-content">
                        <div className="slot-groups" role="radiogroup" aria-label={t("ticketing.slot.ariaLabel")}>
                            {TIME_GROUPS.map((group) => (
                                <div key={group.labelKey} className="slot-group">
                                    <p>{t(group.labelKey)}</p>
                                    <div className="slot-grid">
                                        {group.slots.map((slot) => {
                                            const slotAvailability = slotAvailabilityByTime[slot] || {
                                                classicRemaining: 10,
                                                vrRemaining: 10,
                                            };
                                            const isSlotFull =
                                                slotAvailability.classicRemaining <= 0 && slotAvailability.vrRemaining <= 0;

                                            return (
                                                <button
                                                    key={slot}
                                                    type="button"
                                                    className={`slot-btn${selectedTime === slot ? " active" : ""}`}
                                                    onClick={() => setSelectedTime(slot)}
                                                    disabled={!selectedDate || isSlotFull}
                                                    title={isSlotFull ? t("ticketing.slot.full") : t("ticketing.slot.spotsLeft", {count: slotAvailability.classicRemaining})}
                                                >
                                                    {slot}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {isLoadingAvailability ?
                            <p className="step-hint">{t("ticketing.slot.checkingAvailability")}</p> : null}
                    </div>

                    <footer className="step-footer">
                        <span/>
                        <button
                            type="button"
                            className="next-btn"
                            onClick={handleTimeContinue}
                            disabled={!selectedTime}
                        >
                            {t("ticketing.nav.next")}
                        </button>
                    </footer>
                </section>
            )}

            {isTicketsStage && (
                <section className="ticketing-step ticketing-step--single">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={handleTicketsBack}>
                            <p>
                                {t("ticketing.nav.back")}
                            </p>
                        </button>

                        <StepIndicator steps={stepBadges} activeStep={activeStep} label={t("ticketing.step.tickets")}
                                        showInactiveAfterLabel/>
                    </nav>

                    <h2 className="step-title">{t("ticketing.tickets.selectTitle")}</h2>

                    <div className="step-screen-content step-screen-content--scrollable">
                        <div className="tickets-layout">
                            <div className="tariff-list">
                                {TARIFFS.map((tariff) => (
                                    <article key={tariff.key} className="tariff-row">
                                        <div className="tariff-copy">
                                            <h4>{t(tariff.titleKey)}</h4>
                                            <p>{t(tariff.descriptionKey)}</p>
                                        </div>

                                        <div className="tariff-control">
                                            <span>{tariff.price}&#8364;</span>
                                            <button
                                                type="button"
                                                onClick={() => updateQty(tariff.key, "minus")}
                                                aria-label={t("ticketing.tickets.decreaseAria", {title: t(tariff.titleKey)})}
                                            >
                                                <Minus aria-hidden="true"/>
                                            </button>
                                            <strong>{quantities[tariff.key]}</strong>
                                            <button
                                                type="button"
                                                onClick={() => updateQty(tariff.key, "plus")}
                                                disabled={totalTickets >= classicRemainingSeats}
                                                aria-label={t("ticketing.tickets.increaseAria", {title: t(tariff.titleKey)})}
                                            >
                                                <Plus aria-hidden="true"/>
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>

                            <BasketCard>
                                <p>{firstSelectedTariff}</p>
                                <small>
                                    {t("ticketing.tickets.count", {count: totalTickets})}
                                    <br/>
                                    {selectedDate ? formatDate(selectedDate) : "--/--/----"} {selectedTime || "--h--"}
                                </small>
                                <strong>{totalPrice}&#8364;</strong>
                            </BasketCard>
                        </div>
                        {selectedDate && selectedTime ? (
                            <p className="step-hint">
                                {t("ticketing.tickets.capacityHint", {classic: classicRemainingSeats, vr: vrRemainingSeats})}
                            </p>
                        ) : null}
                        {capacityError ? <p className="success-error">{capacityError}</p> : null}
                    </div>

                    <footer className="step-footer">
                        <span/>
                        <button
                            type="button"
                            className="next-btn"
                            onClick={handleTicketsContinue}
                            disabled={totalTickets === 0}
                        >
                            {t("ticketing.nav.next")}
                        </button>
                    </footer>
                </section>
            )}

            {isHoldersStage && (
                <section className="ticketing-step ticketing-step--single">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={handleHoldersBack}>
                            <p>
                                {t("ticketing.nav.back")}
                            </p>
                        </button>

                        <StepIndicator steps={stepBadges} activeStep={activeStep} label={t("ticketing.step.holders")}
                                        showInactiveAfterLabel/>
                    </nav>

                    <h2 className="step-title">{t("ticketing.holders.title")}</h2>
                    <p className="step-reference">{t("ticketing.holders.instruction", {count: totalTickets})}</p>

                    {/* Point 3 : ex-modale, désormais une étape obligatoire du tunnel.
                        Liste potentiellement longue (jusqu'à 10 billets) : scroll interne
                        dédié à cette étape plutôt que de comprimer les champs. */}
                    <div className="step-screen-content step-screen-content--scrollable">
                        <div className="holder-list">
                            {selectedTickets.map((ticket) => {
                                const holder =
                                    ticketHolders.find((item) => item.ticketId === ticket.id) ||
                                    {firstName: "", lastName: ""};

                                return (
                                    <article key={ticket.id} className="holder-ticket-card">
                                        <h4>{`${ticket.tariffTitle} ${ticket.index}`}</h4>

                                        <div className="holder-fields">
                                            <label>
                                                {t("ticketing.holders.firstName")}
                                                <input
                                                    type="text"
                                                    value={holder.firstName}
                                                    onChange={(event) => updateHolder(ticket.id, "firstName", event.target.value)}
                                                    required
                                                />
                                            </label>

                                            <label>
                                                {t("ticketing.holders.lastName")}
                                                <input
                                                    type="text"
                                                    value={holder.lastName}
                                                    onChange={(event) => updateHolder(ticket.id, "lastName", event.target.value)}
                                                    required
                                                />
                                            </label>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>

                    <footer className="step-footer">
                        <span/>
                        <button
                            type="button"
                            className="next-btn"
                            onClick={handleHoldersContinue}
                            disabled={!holdersComplete}
                        >
                            {t("ticketing.nav.next")}
                        </button>
                    </footer>
                </section>
            )}

            {isPremiumComplement && (
                <section className="ticketing-step ticketing-step--premium ticketing-step--single">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={handleAddonsBack}>
                            <p>
                                {t("ticketing.nav.back")}
                            </p>
                        </button>

                        <StepIndicator steps={stepBadges} activeStep={activeStep} label={t("ticketing.step.addons")}
                                        showInactiveAfterLabel/>
                    </nav>

                    <h2 className="step-title">{t("ticketing.step.addonsTitle")}</h2>

                    <div className="premium-layout">
                        <article className="premium-option-card">
                            <div
                                className="premium-option-media"
                                style={{backgroundImage: `url(${vrHeadsetImage})`}}
                                aria-hidden="true"
                            />

                            <div className="premium-option-content">
                                <h3>{t("ticketing.premium.title")}</h3>
                                <p>
                                    {t("ticketing.premium.description")}
                                </p>

                                <div className="premium-box">
                                    <p>{t("ticketing.premium.optionAdds")}</p>
                                    <ul>
                                        <li>{t("ticketing.premium.vrSession")}</li>
                                        <li>{t("ticketing.premium.priorityAccess")}</li>
                                        <li>{t("ticketing.premium.digitalMemory")}</li>
                                    </ul>
                                </div>

                                <p>{t("ticketing.premium.currentTicket")}</p>
                                <ul>
                                    <li>{t("ticketing.offer.standard.point1")}</li>
                                    <li>{t("ticketing.offer.standard.point2")}</li>
                                    <li>{t("ticketing.offer.standard.point3")}</li>
                                </ul>

                                <div className="premium-option-controls">
                                    <button
                                        type="button"
                                        onClick={() => setPremiumOptionQty((prev) => Math.max(0, prev - 1))}
                                        aria-label={t("ticketing.premium.decreaseAria")}
                                    >
                                        <Minus aria-hidden="true"/>
                                    </button>
                                    <strong>{premiumOptionQty}</strong>
                                    <button
                                        type="button"
                                        onClick={() => setPremiumOptionQty((prev) => prev + 1)}
                                        disabled={premiumOptionQty >= maxVrSelectable}
                                        aria-label={t("ticketing.premium.increaseAria")}
                                    >
                                        <Plus aria-hidden="true"/>
                                    </button>
                                </div>
                                <p className="step-hint">{t("ticketing.tickets.capacityHint", {classic: classicRemainingSeats, vr: vrRemainingSeats})}</p>
                            </div>
                        </article>

                        <aside className="premium-baskets">
                            <BasketCard className="basket-card--compact">
                                <p>{firstSelectedTariff}</p>
                                <small>
                                    {t("ticketing.tickets.count", {count: totalTickets})}
                                    <br/>
                                    {selectedDate ? formatDate(selectedDate) : "--/--/----"} {selectedTime || "--h--"}
                                </small>
                                <strong>{totalPrice}&#8364;</strong>
                            </BasketCard>

                            <BasketCard className="basket-card--compact">
                                <p>{t("ticketing.cart.vrOption")}</p>
                                <small>{premiumOptionQty} {t("ticketing.recap.option")}</small>
                                <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                                {hasPromoDiscount && (
                                    <small className="promo-discount-line">
                                        {t("ticketing.cart.promoDiscount")} -{formatPrice(promoDiscountAmount)}&#8364;
                                    </small>
                                )}
                                <hr/>
                                <strong className="basket-total">{t("ticketing.cart.total")} {formatPrice(finalTotalPrice)}&#8364;</strong>
                            </BasketCard>
                        </aside>
                    </div>

                    <footer className="step-footer">
                        <span/>
                        <button type="button" className="next-btn" onClick={handleAddonsContinue}>
                            {t("ticketing.nav.next")}
                        </button>
                    </footer>
                </section>
            )}

            {isRecapPage && (
                <section className="ticketing-step ticketing-step--recap ticketing-step--single">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={handleRecapBack}>
                            <p>
                                {t("ticketing.nav.back")}
                            </p>
                        </button>

                        <StepIndicator
                            steps={stepBadges}
                            activeStep={activeStep}
                            label={t("ticketing.step.summary")}
                            showInactiveAfterLabel
                        />
                    </nav>

                    <h2 className="step-title">{t("ticketing.step.summaryTitle")}</h2>

                    <div className="recap-wrapper">
                        <article className="recap-card">
                            <h3>{t("ticketing.step.summaryOrder")}</h3>

                            <div className="recap-line">
                                <div className="recap-line-main">
                                    <div className="recap-line-top">
                                        <span className="recap-label">{t("ticketing.recap.ticketLabel", {offer: selectedOffer})}</span>
                                        <button
                                            type="button"
                                            className="recap-icon-btn"
                                            aria-label={t("ticketing.recap.deleteAria")}
                                            onClick={() => requestDelete("ticketing.confirmDelete.mainBookingMessage", handleDeleteMainBooking)}
                                        >
                                            <Trash aria-hidden="true"/>
                                        </button>
                                    </div>
                                    <small>
                                        {totalTickets > 1 ? t("ticketing.cart.tickets") : t("ticketing.cart.ticket")} {totalTickets}<br/>
                                        {selectedDate ? formatDate(selectedDate) : "--"} — {selectedTime || "--"}
                                    </small>
                                    <div className="recap-line-bottom">
                                        <strong>{totalPrice}&#8364;</strong>
                                        <button
                                            type="button"
                                            className="recap-icon-btn"
                                            aria-label={t("ticketing.recap.editAria")}
                                            onClick={handleEditMainBooking}
                                        >
                                            <PencilSimple aria-hidden="true"/>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {selectedOffer === "premium" && premiumOptionQty > 0 && (
                                <>
                                    <hr className="recap-separator"/>
                                    <div className="recap-line">
                                        <div className="recap-line-main">
                                            <div className="recap-line-top">
                                                <span className="recap-label">{t("ticketing.recap.vrOption")}</span>
                                                <button
                                                    type="button"
                                                    className="recap-icon-btn"
                                                    aria-label={t("ticketing.recap.deleteAria")}
                                                    onClick={() => requestDelete("ticketing.confirmDelete.premiumOptionMessage", handleDeletePremiumOption)}
                                                >
                                                    <Trash aria-hidden="true"/>
                                                </button>
                                            </div>
                                            <small>{premiumOptionQty} {t("ticketing.recap.option")}</small>
                                            <div className="recap-line-bottom">
                                                <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                                                <button
                                                    type="button"
                                                    className="recap-icon-btn"
                                                    aria-label={t("ticketing.recap.editAria")}
                                                    onClick={handleEditPremiumOption}
                                                >
                                                    <PencilSimple aria-hidden="true"/>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {hasPromoDiscount && (
                                <>
                                    <hr className="recap-separator"/>
                                    <div className="recap-line">
                                        <div className="recap-line-main">
                                            <div className="recap-line-top">
                                                <span className="recap-label">{t("ticketing.recap.promoCode", {code: savedPromoCode})}</span>
                                            </div>
                                            <div className="recap-line-bottom">
                                                <strong>-{formatPrice(promoDiscountAmount)}&#8364;</strong>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="recap-total">
                                {t("ticketing.cart.total")} <strong>{formatPrice(finalTotalPrice)}&#8364;</strong>
                            </div>
                        </article>
                    </div>

                    <footer className="step-footer">
                        <span/>
                        <button
                            type="button"
                            className="next-btn"
                            onClick={handleProceedToIdentification}
                        >
                            {t("ticketing.nav.next")}
                        </button>
                    </footer>
                </section>
            )}

            {isIdentificationPage && (
                <section className="ticketing-step ticketing-step--identification ticketing-step--single">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={handleIdentificationBack}>
                            <p>
                                {t("ticketing.nav.back")}
                            </p>
                        </button>

                        <StepIndicator steps={stepBadges} activeStep={activeStep} label={t("ticketing.step.signin")}
                                        showInactiveAfterLabel/>
                    </nav>

                    <h2 className="step-title">{t("ticketing.step.signin")}</h2>
                    <p className="step-reference">{t("ticketing.step.signinSubtitle")}</p>

                    <div className="identification-layout">
                        <article
                            ref={identificationCardRef}
                            className="identification-card"
                            onMouseMove={handleIdentificationMouseMove}
                        >
                            {showIdentificationPassword ? (
                                <BeamOverlay
                                    originX={beamOrigin.x}
                                    originY={beamOrigin.y}
                                    targetY={beamTarget}
                                    className="ticketing-beam-overlay"
                                />
                            ) : null}

                            <div className="identification-circle" aria-hidden="true">
                                <img src={pharaonImage} alt="" className="identification-pharaon"/>
                            </div>

                            <form
                                className="identification-form"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    void handleIdentificationSubmit();
                                }}
                            >
                                <AuthTextField
                                    id="ticketing-identification-email"
                                    name="ticketing-identification-email"
                                    label={t("ticketing.identification.emailLabel")}
                                    type="text"
                                    placeholder={t("ticketing.identification.emailPlaceholder")}
                                    value={identificationEmail}
                                    onChange={(event) => setIdentificationEmail(event.target.value)}
                                    required
                                    hideLabel
                                    ariaLabel={t("ticketing.identification.emailLabel")}
                                    wrapperClassName="identification-field"
                                    inputWrapClassName="identification-field-wrap"
                                    className="identification-input"
                                />
                                <AuthPasswordField
                                    id="ticketing-identification-password"
                                    name="ticketing-identification-password"
                                    label={t("ticketing.identification.passwordLabel")}
                                    placeholder="••••••••••"
                                    value={identificationPassword}
                                    onChange={(event) => setIdentificationPassword(event.target.value)}
                                    required
                                    showPassword={showIdentificationPassword}
                                    onTogglePassword={() => setShowIdentificationPassword((prev) => !prev)}
                                    buttonRef={identificationEyeRef}
                                    hideLabel
                                    inputAriaLabel={t("ticketing.identification.passwordLabel")}
                                    toggleAriaLabelOpen={t("ticketing.identification.showPassword")}
                                    toggleAriaLabelClose={t("ticketing.identification.hidePassword")}
                                    wrapperClassName="identification-field"
                                    inputWrapClassName="identification-password-wrap identification-field-wrap"
                                    inputClassName="form-input form-input--password identification-input identification-password-input"
                                    buttonClassName="identification-eye-button"
                                />
                                <button type="submit" className="next-btn" disabled={isAuthenticating}>
                                    {isAuthenticating ? t("ticketing.identification.signingIn") : t("ticketing.identification.submit")}
                                </button>
                                {identificationError ? <p className="success-error">{identificationError}</p> : null}
                            </form>
                        </article>

                        <BasketCard className="basket-card--id">
                            <p>{firstSelectedTariff}</p>
                            <small>
                                {totalTickets > 1 ? t("ticketing.cart.tickets") : t("ticketing.cart.ticket")} {totalTickets}
                                <br/>
                                {selectedDate ? formatDate(selectedDate) : "--/--/----"} {selectedTime || "--:--"}
                            </small>
                            <strong>{totalPrice}&#8364;</strong>

                            {selectedOffer === "premium" && (
                                <>
                                    <hr/>
                                    <p>{t("ticketing.cart.vrOption")}</p>
                                    <small>{premiumOptionQty} {t("ticketing.recap.option")}</small>
                                    <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                                </>
                            )}

                            {hasPromoDiscount && (
                                <>
                                    <hr/>
                                    <small className="promo-discount-line">
                                        {t("ticketing.cart.promoDiscount")} -{formatPrice(promoDiscountAmount)}&#8364;
                                    </small>
                                </>
                            )}

                            <hr/>
                            <strong className="basket-total">{t("ticketing.cart.total")} {formatPrice(finalTotalPrice)}&#8364;</strong>
                        </BasketCard>
                    </div>
                </section>
            )}

            {isPaymentPage && (
                <section className="ticketing-step ticketing-step--payment ticketing-step--single">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={handlePaymentBack}>
                            <p>
                                {t("ticketing.nav.back")}
                            </p>
                        </button>

                        <StepIndicator steps={stepBadges} activeStep={activeStep} label={t("ticketing.step.payment")}
                                        showInactiveAfterLabel/>
                    </nav>

                    <h2 className="step-title">{t("ticketing.step.paymentTitle")}</h2>

                    <div className="recap-wrapper payment-wrapper">
                        <article className="recap-card payment-card">
                            <h3>{t("ticketing.step.paymentSummary")}</h3>

                            <div className="recap-line payment-line">
                                <div className="recap-line-main">
                                    <div className="recap-line-top">
                                        <span className="recap-label">{t("ticketing.recap.ticketLabel", {offer: selectedOffer})}</span>
                                        <button
                                            type="button"
                                            className="recap-icon-btn"
                                            aria-label={t("ticketing.recap.deleteAria")}
                                            onClick={() => requestDelete("ticketing.confirmDelete.mainBookingMessage", handleDeleteMainBooking)}
                                        >
                                            <Trash aria-hidden="true"/>
                                        </button>
                                    </div>
                                    <small>
                                        {totalTickets > 1 ? t("ticketing.cart.tickets") : t("ticketing.cart.ticket")} {totalTickets}
                                        <br/>
                                        {selectedDate ? formatDate(selectedDate) : "--/--/----"} — {selectedTime || "--:--"}
                                    </small>
                                    <div className="recap-line-bottom">
                                        <strong>{totalPrice}&#8364;</strong>
                                        <button
                                            type="button"
                                            className="recap-icon-btn"
                                            aria-label={t("ticketing.recap.editAria")}
                                            onClick={handleEditMainBooking}
                                        >
                                            <PencilSimple aria-hidden="true"/>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <hr className="recap-separator"/>

                            {selectedOffer === "premium" && (
                                <div className="recap-line payment-line">
                                    <div className="recap-line-main">
                                        <div className="recap-line-top">
                                            <span className="recap-label">{t("ticketing.recap.vrOption")}</span>
                                            <button
                                                type="button"
                                                className="recap-icon-btn"
                                                aria-label={t("ticketing.recap.deleteAria")}
                                                onClick={() => requestDelete("ticketing.confirmDelete.premiumOptionMessage", handleDeletePremiumOption)}
                                            >
                                                <Trash aria-hidden="true"/>
                                            </button>
                                        </div>
                                        <small>{premiumOptionQty} {t("ticketing.recap.option")}</small>
                                        <div className="recap-line-bottom">
                                            <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                                            <button
                                                type="button"
                                                className="recap-icon-btn"
                                                aria-label={t("ticketing.recap.editAria")}
                                                onClick={handleEditPremiumOption}
                                            >
                                                <PencilSimple aria-hidden="true"/>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {hasPromoDiscount && (
                                <>
                                    <hr className="recap-separator"/>
                                    <div className="recap-line payment-line">
                                        <div className="recap-line-main">
                                            <div className="recap-line-top">
                                                <span className="recap-label">{t("ticketing.recap.promoCode", {code: savedPromoCode})}</span>
                                            </div>
                                            <div className="recap-line-bottom">
                                                <strong>-{formatPrice(promoDiscountAmount)}&#8364;</strong>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="recap-total">{t("ticketing.cart.total")} <strong>{formatPrice(finalTotalPrice)}&#8364;</strong>
                            </div>
                        </article>
                    </div>

                    <footer className="step-footer step-footer--pay">
                        <span/>
                        {capacityError ? <p className="success-error">{capacityError}</p> : null}
                        {paymentError ? <p className="success-error">{paymentError}</p> : null}
                        <button
                            type="button"
                            className="next-btn"
                            onClick={() => void handlePaymentSubmit?.()}
                            disabled={Boolean(isPaying) || isSelectionUnavailable || !handlePaymentSubmit}
                        >
                            {isPaying ? t("ticketing.payment.processing") : t("ticketing.payment.pay")}
                        </button>
                    </footer>
                </section>
            )}

            {isSuccessPage && (
                <section className="ticketing-step ticketing-step--success">
                    <h2 className="step-title">{t("ticketing.success.title")}</h2>
                    <p className="success-copy">
                        {t("ticketing.success.copy")}
                    </p>

                    <p className="success-note">
                        {isGeneratingPdf
                            ? t("ticketing.success.generatingPdf")
                            : t("ticketing.success.downloadHint")}
                    </p>

                    {pdfDownloadError && <p className="success-error">{pdfDownloadError}</p>}

                    <div className="success-actions">
                        <button
                            type="button"
                            className="next-btn"
                            onClick={() => void downloadTicketsPdf()}
                            disabled={isGeneratingPdf || totalTickets === 0}
                        >
                            {isGeneratingPdf ? t("ticketing.success.preparing") : t("ticketing.success.downloadBtn")}
                        </button>

                        <div className={"success-secondary-actions" + (pdfDownloadError ? " with-error" : "")}>
                            <button type="button" className="ghost-btn" onClick={() => navigate("/")}>
                                <p>
                                    {t("ticketing.success.backHome")}
                                </p>
                            </button>
                            <button type="button" className="ghost-btn" onClick={() => navigate("/profile")}>
                                {t("ticketing.success.myAccount")}
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* Toujours montée : transition sur opacity/pointer-events (pas visibility)
                pour que l'animation de fermeture ait le temps de jouer, contenu neutralisé
                par inert quand replié. */}
            <div
                className={`confirm-modal-overlay${isConfirmDeleteOpen ? " is-open" : ""}`}
                onClick={closeConfirmDelete}
            >
                <section
                    className="confirm-modal"
                    ref={confirmDeleteDialogRef}
                    role="alertdialog"
                    aria-modal="true"
                    aria-labelledby="confirm-delete-title"
                    aria-describedby="confirm-delete-desc"
                    tabIndex={-1}
                    inert={!isConfirmDeleteOpen ? true : undefined}
                    onClick={(event) => event.stopPropagation()}
                >
                    <header className="confirm-modal-head">
                        <Warning aria-hidden="true" weight="fill"/>
                        <h3 id="confirm-delete-title">{t("ticketing.confirmDelete.title")}</h3>
                        <button type="button" className="confirm-modal-close" onClick={closeConfirmDelete}
                                aria-label={t("ticketing.confirmDelete.close")}>
                            <X aria-hidden="true"/>
                        </button>
                    </header>

                    <p id="confirm-delete-desc">
                        {confirmDeleteTarget ? t(confirmDeleteTarget.messageKey) : ""}
                    </p>

                    <footer className="confirm-modal-actions">
                        <button type="button" className="holder-btn holder-btn--ghost" onClick={closeConfirmDelete}>
                            {t("ticketing.nav.cancel")}
                        </button>
                        <button type="button" className="confirm-modal-danger" onClick={confirmDelete}>
                            <Trash aria-hidden="true"/>
                            {t("ticketing.recap.deleteAria")}
                        </button>
                    </footer>
                </section>
            </div>
        </div>
    );
}
