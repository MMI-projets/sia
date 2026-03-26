import {useEffect, useRef, useState} from "react";
import {Link} from "react-router";
import pharaonImage from "../../assets/image/pharaon.png";
import BeamOverlay from "../Auth/BeamOverlay";
import AuthTextField from "../../components/auth/AuthTextField";
import AuthPasswordField from "../../components/auth/AuthPasswordField";
import StepIndicator from "../../components/ticketing/StepIndicator";
import BasketCard from "../../components/ticketing/BasketCard";
import {
    MONTH_NAME,
    WEEKDAY,
    TIME_GROUPS,
    TARIFFS,
    PREMIUM_OPTION_PRICE,
} from "./ticketingData";

export default function TicketingView({
                                          basePath = "/billetterie",
                                          savedPromoCode,
                                          isPremiumComplement,
                                          isRecapPage,
                                          isIdentificationPage,
                                          isPaymentPage,
                                          isSuccessPage,
                                          isOfferPage,
                                          selectedOffer,
                                          displayedOffers,
                                          navigate,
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
                                          handleProceedToIdentification,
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
                                      }) {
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
                    Code promo importé automatiquement : <strong>{savedPromoCode}</strong>
                </p>
            )}

            {!isPremiumComplement && !isRecapPage && !isIdentificationPage && !isPaymentPage && !isSuccessPage && (
                <section className="ticketing-hero">
                    <h1>La Billeterie</h1>
                    <p>
                        {isOfferPage
                            ? `Offre ${selectedOffer.toUpperCase()} sélectionnée.`
                            : "Prêt à franchir le cadre ? Sélectionnez votre porte d'entrée."}
                    </p>

                    <div className={`offer-grid${isOfferPage ? " offer-grid--selected" : ""}`}>
                        {displayedOffers.map((offer) => (
                            <article key={offer.key}
                                     className={`offer-card${isOfferPage ? " offer-card--selected" : ""}`}>
                                <div className={`offer-visual offer-visual--${offer.key}`}/>
                                <div className="offer-card-body">
                                    <h2>{offer.name}</h2>
                                    <p>{offer.intro}</p>
                                    <h3>Ce qui est inclus :</h3>
                                    <ul>
                                        {offer.points.map((point) => (
                                            <li key={point}>{point}</li>
                                        ))}
                                    </ul>
                                    <p className="offer-profile">Profil recommandé : {offer.profile}</p>
                                    <button
                                        type="button"
                                        className="ticket-cta"
                                        onClick={() => {
                                            if (!isOfferPage) {
                                                navigate(`${basePath}/${offer.key}`);
                                            }
                                        }}
                                        disabled={isOfferPage}
                                    >
                                        {isOfferPage ? "Offre sélectionnée" : "Reserver un billet"}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {!isOfferPage && !isPremiumComplement && !isRecapPage && !isIdentificationPage && !isPaymentPage && !isSuccessPage && (
                <section className="ticketing-step">
                    <p className="step-reference">Choisissez une offre pour accéder à sa page dédiée de réservation.</p>
                </section>
            )}

            {isOfferPage && !isPremiumComplement && !isRecapPage && !isIdentificationPage && !isPaymentPage && !isSuccessPage && (
                <section className="ticketing-step">
                    <nav className="step-topbar">
                        <Link to="/" className="back-btn">
                            <p>
                                Retour
                            </p>
                        </Link>

                        <StepIndicator steps={[1, 2, 3, 4, 5]} activeStep={1}/>
                    </nav>

                    <h2 className="step-title">Votre Réservation</h2>

                    <div className={`step-block${openSections.date ? " is-open" : ""}`}>
                        <button
                            type="button"
                            className="step-block-trigger"
                            onClick={() => toggleSection("date")}
                            aria-expanded={openSections.date}
                        >
                            <h3>Quand souhaitez-vous venir ?</h3>
                            <span className="step-block-icon">{openSections.date ? "-" : "+"}</span>
                        </button>
                        <div className={"step-container"}>
                            <div className="step-block-content" hidden={!openSections.date}>
                                <div className="calendar">
                                    <div className="calendar-head">
                                        <button type="button" className="calendar-nav"
                                                onClick={() => setMonthOffset((prev) => prev - 1)}>
                                            &#8249;
                                        </button>
                                        <strong>{`${MONTH_NAME[monthBase.getMonth()]} ${monthBase.getFullYear()}`}</strong>
                                        <button type="button" className="calendar-nav"
                                                onClick={() => setMonthOffset((prev) => prev + 1)}>
                                            &#8250;
                                        </button>
                                    </div>

                                    <div className="calendar-weekdays">
                                        {WEEKDAY.map((day) => (
                                            <span key={day}>{day}</span>
                                        ))}
                                    </div>

                                    <div className="calendar-grid">
                                        {monthGrid.map((cell, index) => {
                                            const isSelected =
                                                Boolean(cell.value) &&
                                                Boolean(selectedDate) &&
                                                cell.value.toDateString() === selectedDate.toDateString();

                                            return (
                                                <button
                                                    key={`${cell.label}-${index}`}
                                                    type="button"
                                                    className={`calendar-cell${isSelected ? " selected" : ""}`}
                                                    disabled={cell.disabled}
                                                    onClick={() => {
                                                        if (cell.value) {
                                                            setSelectedDate(cell.value);
                                                            setOpenSections((prev) => ({...prev, time: true}));
                                                        }
                                                    }}
                                                >
                                                    {cell.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                            <div className="step-block-content" hidden={!openSections.time}>
                                <div className="slot-groups" role="radiogroup" aria-label="Choix horaire">
                                    {TIME_GROUPS.map((group) => (
                                        <div key={group.label} className="slot-group">
                                            <p>{group.label}</p>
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
                                                            onClick={() => {
                                                                setSelectedTime(slot);
                                                                setOpenSections((prev) => ({...prev, tickets: true}));
                                                            }}
                                                            disabled={!selectedDate || isSlotFull}
                                                            title={isSlotFull ? "Complet" : `${slotAvailability.classicRemaining} place(s) restante(s)`}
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
                                    <p className="step-hint">Verification des disponibilites...</p> : null}
                            </div>
                        </div>
                    </div>

                    <div className={`step-block${openSections.tickets ? " is-open" : ""}`}>
                        <button
                            type="button"
                            className="step-block-trigger"
                            onClick={() => toggleSection("tickets")}
                            aria-expanded={openSections.tickets}
                        >
                            <h3 className="step-block-icon-h3">SELECTIONNER VOS BILLETS</h3>
                            <span className="step-block-icon">{openSections.tickets ? "-" : "+"}</span>
                        </button>

                        <div className="step-block-content" hidden={!openSections.tickets}>
                            <div className="tickets-layout">
                                <div className="tariff-list">
                                    {TARIFFS.map((tariff) => (
                                        <article key={tariff.key} className="tariff-row">
                                            <div className="tariff-copy">
                                                <h4>{tariff.title}</h4>
                                                <p>{tariff.description}</p>
                                            </div>

                                            <div className="tariff-control">
                                                <span>{tariff.price}&#8364;</span>
                                                <button type="button" onClick={() => updateQty(tariff.key, "minus")}>
                                                    -
                                                </button>
                                                <strong>{quantities[tariff.key]}</strong>
                                                <button type="button" onClick={() => updateQty(tariff.key, "plus")}
                                                        disabled={totalTickets >= classicRemainingSeats}>
                                                    +
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>

                                <BasketCard>
                                    <p>{firstSelectedTariff}</p>
                                    <small>
                                        {totalTickets} billet(s)
                                        <br/>
                                        {selectedDate ? formatDate(selectedDate) : "--/--/----"} {selectedTime || "--h--"}
                                    </small>
                                    <strong>{totalPrice}&#8364;</strong>
                                    <button type="button" onClick={openHolderPopup} className={"btn-name"}
                                            disabled={!selectedDate || !selectedTime || totalTickets === 0}>
                                        <p>
                                            Renseigner les noms
                                        </p>
                                    </button>
                                </BasketCard>
                            </div>
                            {selectedDate && selectedTime ? (
                                <p className="step-hint">
                                    Restant sur ce creneau - Classique: {classicRemainingSeats} / 10,
                                    VR: {vrRemainingSeats} / 10
                                </p>
                            ) : null}
                            {capacityError ? <p className="success-error">{capacityError}</p> : null}
                        </div>
                    </div>

                    <footer className="step-footer">
                        <p>
                            Sélection
                            : {selectedOffer.toUpperCase()} {selectedDate ? `| ${formatDate(selectedDate)}` : ""}
                            {selectedTime ? ` | ${selectedTime}` : ""}
                        </p>
                        <button
                            type="button"
                            className="next-btn"
                            onClick={handleSelectionContinue}
                            disabled={!selectedDate || !selectedTime || totalTickets === 0}
                        >
                            Suivant
                        </button>
                    </footer>
                </section>
            )}

            {isPremiumComplement && (
                <section className="ticketing-step ticketing-step--premium">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={() => setShowPremiumComplement(false)}>
                            <p>
                                Retour
                            </p>
                        </button>

                        <StepIndicator steps={[1, 2, 3, 4, 5]} activeStep={2} label="EN COMPLEMENT"/>
                    </nav>

                    <h2 className="step-title">ENRICHISSEZ VOTRE EXPÉRIENCE</h2>

                    <div className="premium-layout">
                        <article className="premium-option-card">
                            <div className="premium-option-media" aria-hidden="true"/>

                            <div className="premium-option-content">
                                <h3>ACCÈS PREMIUM : OPTION RÉALITÉ VIRTUELLE</h3>
                                <p>
                                    Vous pouvez ajouter une option réalité virtuelle à votre visite. Celle-ci
                                    vous permettra une expérience unique.
                                </p>

                                <div className="premium-box">
                                    <p>Ce que cette option ajoute :</p>
                                    <ul>
                                        <li>Une session VR</li>
                                        <li>Un accès prioritaire</li>
                                        <li>Des souvenirs numériques</li>
                                    </ul>
                                </div>

                                <p>Votre billet comprend actuellement :</p>
                                <ul>
                                    <li>Accès complet aux 5 zones d'exposition</li>
                                    <li>Audioguide interactif "Le Décodeur" sur smartphone</li>
                                    <li>Accès à la Galerie des Comparaisons</li>
                                </ul>

                                <div className="premium-option-controls">
                                    <button
                                        type="button"
                                        onClick={() => setPremiumOptionQty((prev) => Math.max(0, prev - 1))}
                                    >
                                        -
                                    </button>
                                    <strong>{premiumOptionQty}</strong>
                                    <button
                                        type="button"
                                        onClick={() => setPremiumOptionQty((prev) => prev + 1)}
                                        disabled={premiumOptionQty >= maxVrSelectable}
                                    >
                                        +
                                    </button>
                                </div>
                                <p className="step-hint">VR restant sur ce creneau: {vrRemainingSeats} / 10</p>
                            </div>
                        </article>

                        <aside className="premium-baskets">
                            <BasketCard className="basket-card--compact">
                                <p>{firstSelectedTariff}</p>
                                <small>
                                    {totalTickets} billet(s)
                                    <br/>
                                    {selectedDate ? formatDate(selectedDate) : "--/--/----"} {selectedTime || "--h--"}
                                </small>
                                <strong>{totalPrice}&#8364;</strong>
                                <button type="button">Suivant</button>
                            </BasketCard>

                            <BasketCard className="basket-card--compact">
                                <p>OPTION RÉALITÉ VIRTUELLE</p>
                                <small>{premiumOptionQty} option</small>
                                <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                                {hasPromoDiscount && (
                                    <small className="promo-discount-line">
                                        Remise promo (-10%) : -{formatPrice(promoDiscountAmount)}&#8364;
                                    </small>
                                )}
                                <hr/>
                                <strong className="basket-total">TOTAL : {formatPrice(finalTotalPrice)}&#8364;</strong>
                                <button type="button" onClick={() => setShowRecap(true)}>Suivant</button>
                            </BasketCard>
                        </aside>
                    </div>
                </section>
            )}

            {isRecapPage && (
                <section className="ticketing-step ticketing-step--recap">
                    <nav className="step-topbar">
                        <button
                            type="button"
                            className="back-btn"
                            onClick={() => {
                                setShowRecap(false);
                                if (selectedOffer === "premium") {
                                    setShowPremiumComplement(true);
                                }
                            }}
                        >
                            <p>
                                Retour
                            </p>
                        </button>

                        <StepIndicator
                            steps={[1, 2, 3, 4, 5]}
                            activeStep={3}
                            label="Récapitulatif"
                            showInactiveAfterLabel
                        />
                    </nav>

                    <h2 className="step-title">RÉCAPITULATIF</h2>

                    <div className="recap-wrapper">
                        <article className="recap-card">
                            <h3>VOTRE RÉCAPITULATIF DE COMMANDE</h3>

                            <div className="recap-line">
                                <div className="recap-line-main">
                                    <div className="recap-line-top">
                                        <span className="recap-label">Billet accès {selectedOffer}</span>
                                        <button
                                            type="button"
                                            className="recap-icon-btn"
                                            aria-label="Supprimer"
                                            onClick={handleDeleteMainBooking}
                                        >
                                            &#128465;
                                        </button>
                                    </div>
                                    <small>
                                        {totalTickets} billet{totalTickets > 1 ? "s" : ""}<br/>
                                        {selectedDate ? formatDate(selectedDate) : "--"} à {selectedTime || "--"}
                                    </small>
                                    <div className="recap-line-bottom">
                                        <strong>{totalPrice}&#8364;</strong>
                                        <button
                                            type="button"
                                            className="recap-icon-btn"
                                            aria-label="Modifier"
                                            onClick={handleEditMainBooking}
                                        >
                                            &#9998;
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
                                                <span className="recap-label">Option réalité virtuelle</span>
                                                <button
                                                    type="button"
                                                    className="recap-icon-btn"
                                                    aria-label="Supprimer"
                                                    onClick={handleDeletePremiumOption}
                                                >
                                                    &#128465;
                                                </button>
                                            </div>
                                            <small>{premiumOptionQty} option</small>
                                            <div className="recap-line-bottom">
                                                <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                                                <button
                                                    type="button"
                                                    className="recap-icon-btn"
                                                    aria-label="Modifier"
                                                    onClick={handleEditPremiumOption}
                                                >
                                                    &#9998;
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
                                                <span className="recap-label">Code promo ({savedPromoCode})</span>
                                            </div>
                                            <div className="recap-line-bottom">
                                                <strong>-{formatPrice(promoDiscountAmount)}&#8364;</strong>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="recap-total">
                                TOTAL : <strong>{formatPrice(finalTotalPrice)}&#8364;</strong>
                            </div>
                        </article>
                    </div>

                    <footer className="step-footer">
                        <span/>
                        <button
                            type="button"
                            className="next-btn"
                            onClick={() => {
                                if (handleProceedToIdentification) {
                                    handleProceedToIdentification();
                                    return;
                                }
                                setCheckoutStage("identification");
                            }}
                        >
                            Suivant
                        </button>
                    </footer>
                </section>
            )}

            {isIdentificationPage && (
                <section className="ticketing-step ticketing-step--identification">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={() => setCheckoutStage("selection")}>
                            <p>
                                Retour
                            </p>
                        </button>

                        <StepIndicator steps={[1, 2, 3, 4, 5]} activeStep={4} label="IDENTIFICATION"/>
                    </nav>

                    <h2 className="step-title">IDENTIFICATION</h2>
                    <p className="step-reference">SAISISSEZ VOS IDENTIFIANTS</p>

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
                                    if (handleIdentificationSubmit) {
                                        void handleIdentificationSubmit();
                                        return;
                                    }
                                    setCheckoutStage("payment");
                                }}
                            >
                                <AuthTextField
                                    id="ticketing-identification-email"
                                    name="ticketing-identification-email"
                                    label="Identifiant"
                                    type="text"
                                    placeholder="Identifiant"
                                    value={identificationEmail}
                                    onChange={(event) => setIdentificationEmail(event.target.value)}
                                    required
                                    hideLabel
                                    ariaLabel="Identifiant"
                                    wrapperClassName="identification-field"
                                    inputWrapClassName="identification-field-wrap"
                                    className="identification-input"
                                />
                                <AuthPasswordField
                                    id="ticketing-identification-password"
                                    name="ticketing-identification-password"
                                    label="Mot de passe"
                                    placeholder="••••••••••"
                                    value={identificationPassword}
                                    onChange={(event) => setIdentificationPassword(event.target.value)}
                                    required
                                    showPassword={showIdentificationPassword}
                                    onTogglePassword={() => setShowIdentificationPassword((prev) => !prev)}
                                    buttonRef={identificationEyeRef}
                                    hideLabel
                                    inputAriaLabel="Mot de passe"
                                    toggleAriaLabelOpen="Afficher le mot de passe"
                                    toggleAriaLabelClose="Masquer le mot de passe"
                                    wrapperClassName="identification-field"
                                    inputWrapClassName="identification-password-wrap identification-field-wrap"
                                    inputClassName="form-input form-input--password identification-input identification-password-input"
                                    buttonClassName="identification-eye-button"
                                />
                                <button type="submit" className="next-btn" disabled={isAuthenticating}>
                                    {isAuthenticating ? "Connexion..." : "Se connecter"}
                                </button>
                                {identificationError ? <p className="success-error">{identificationError}</p> : null}
                            </form>
                        </article>

                        <BasketCard className="basket-card--id">
                            <p>{firstSelectedTariff}</p>
                            <small>
                                {totalTickets} billet{totalTickets > 1 ? "s" : ""}
                                <br/>
                                {selectedDate ? formatDate(selectedDate) : "31/03/2026"} {selectedTime || "14:00"}
                            </small>
                            <strong>{totalPrice}&#8364;</strong>

                            {selectedOffer === "premium" && (
                                <>
                                    <hr/>
                                    <p>OPTION RÉALITÉ VIRTUELLE</p>
                                    <small>{premiumOptionQty} option</small>
                                    <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                                </>
                            )}

                            {hasPromoDiscount && (
                                <>
                                    <hr/>
                                    <small className="promo-discount-line">
                                        Remise promo (-10%) : -{formatPrice(promoDiscountAmount)}&#8364;
                                    </small>
                                </>
                            )}

                            <hr/>
                            <strong className="basket-total">TOTAL : {formatPrice(finalTotalPrice)}&#8364;</strong>
                        </BasketCard>
                    </div>
                </section>
            )}

            {isPaymentPage && (
                <section className="ticketing-step ticketing-step--payment">
                    <nav className="step-topbar">
                        <button type="button" className="back-btn" onClick={() => setCheckoutStage("identification")}>
                            <p>
                                Retour
                            </p>
                        </button>

                        <StepIndicator steps={[1, 2, 3, 4, 5]} activeStep={5} label="PAIEMENT"/>
                    </nav>

                    <h2 className="step-title">Validation de commande</h2>

                    <div className="recap-wrapper payment-wrapper">
                        <article className="recap-card payment-card">
                            <h3>Votre récapitulatif de commande</h3>

                            <div className="recap-line payment-line">
                                <div className="recap-line-main">
                                    <div className="recap-line-top">
                                        <span className="recap-label">Billet Accès Standard</span>
                                        <button type="button" className="recap-icon-btn" aria-label="Supprimer">🗑
                                        </button>
                                    </div>
                                    <small>
                                        {totalTickets} billet{totalTickets > 1 ? "s" : ""}
                                        <br/>
                                        {selectedDate ? formatDate(selectedDate) : "31/03/2026"} à {selectedTime || "14:00"}
                                    </small>
                                    <div className="recap-line-bottom">
                                        <strong>{totalPrice}&#8364;</strong>
                                        <button type="button" className="recap-icon-btn" aria-label="Modifier">✎
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <hr className="recap-separator"/>

                            {selectedOffer === "premium" && (
                                <div className="recap-line payment-line">
                                    <div className="recap-line-main">
                                        <div className="recap-line-top">
                                            <span className="recap-label">Option Réalité Augmentée</span>
                                            <button type="button" className="recap-icon-btn" aria-label="Supprimer">🗑
                                            </button>
                                        </div>
                                        <small>{premiumOptionQty} option</small>
                                        <div className="recap-line-bottom">
                                            <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                                            <button type="button" className="recap-icon-btn" aria-label="Modifier">✎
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
                                                <span className="recap-label">Code promo ({savedPromoCode})</span>
                                            </div>
                                            <div className="recap-line-bottom">
                                                <strong>-{formatPrice(promoDiscountAmount)}&#8364;</strong>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="recap-total">TOTAL : <strong>{formatPrice(finalTotalPrice)}&#8364;</strong>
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
                            {isPaying ? "Paiement en cours..." : "Payer"}
                        </button>
                    </footer>
                </section>
            )}

            {isSuccessPage && (
                <section className="ticketing-step ticketing-step--success">
                    <h2 className="step-title">MERCI POUR VOTRE COMMANDE !</h2>
                    <p className="success-copy">
                        Vous allez recevoir un email de confirmation avec vos billets.
                        <br/>
                        Vos billets sont également disponibles depuis votre espace « Mon compte ».
                    </p>

                    <p className="success-note">
                        {isGeneratingPdf
                            ? "Generation du PDF en cours..."
                            : "Cliquez sur le bouton ci-dessous pour telecharger vos billets en PDF."}
                    </p>

                    {pdfDownloadError && <p className="success-error">{pdfDownloadError}</p>}

                    <div className="success-actions">
                        <button
                            type="button"
                            className="next-btn"
                            onClick={() => void downloadTicketsPdf()}
                            disabled={isGeneratingPdf || totalTickets === 0}
                        >
                            {isGeneratingPdf ? "Preparation..." : "Telecharger mes billets en PDF"}
                        </button>

                        <div className={"success-secondary-actions" + (pdfDownloadError ? " with-error" : "")}>
                            <button type="button" className="ghost-btn" onClick={() => navigate("/")}>
                                <p>
                                    Retour a l'accueil
                                </p>
                            </button>
                            <button type="button" className="ghost-btn" onClick={() => navigate("/auth/profile")}>
                                Accéder a mon compte
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {isHolderPopupOpen && (
                <div className="holder-popup-overlay" onClick={closeHolderPopup}>
                    <section
                        className="holder-popup"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Informations des billets"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <header className="holder-popup-head">
                            <h3>INFORMATIONS DES BILLETS</h3>
                            <button type="button" onClick={closeHolderPopup} aria-label="Fermer">
                                ×
                            </button>
                        </header>

                        <p>
                            Renseignez prénom et nom pour chaque billet sélectionné ({totalTickets} au total).
                        </p>

                        <div className="holder-popup-list">
                            {selectedTickets.map((ticket) => {
                                const holder =
                                    ticketHolders.find((item) => item.ticketId === ticket.id) ||
                                    {firstName: "", lastName: ""};

                                return (
                                    <article key={ticket.id} className="holder-ticket-card">
                                        <h4>{`${ticket.tariffTitle} ${ticket.index}`}</h4>

                                        <div className="holder-fields">
                                            <label>
                                                Prénom*
                                                <input
                                                    type="text"
                                                    value={holder.firstName}
                                                    onChange={(event) => updateHolder(ticket.id, "firstName", event.target.value)}
                                                    required
                                                />
                                            </label>

                                            <label>
                                                Nom*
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

                        <footer className="holder-popup-actions">
                            <button type="button" className="holder-btn holder-btn--ghost" onClick={closeHolderPopup}>
                                Annuler
                            </button>
                            <button type="button" className="holder-btn holder-btn--primary"
                                    onClick={handleHolderContinue}>
                                Continuer
                            </button>
                        </footer>
                    </section>
                </div>
            )}
        </div>
    );
}