import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import "../../styles/ticketing.css";

const MONTH_NAME = [
  "JAN",
  "FEV",
  "MARS",
  "AVR",
  "MAI",
  "JUIN",
  "JUIL",
  "AOUT",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

const WEEKDAY = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];

const TIME_GROUPS = [
  {
    label: "Matin",
    slots: ["09h00", "09h30", "10h00", "10h30", "11h00", "11h30", "12h00", "12h30"],
  },
  {
    label: "Apres-midi",
    slots: ["13h00", "13h30", "14h00", "14h30", "15h00", "15h30", "16h00", "16h30", "17h00", "17h30"],
  },
  {
    label: "Nocturne",
    slots: ["18h00", "18h30", "19h00", "19h30"],
  },
];

const TARIFFS = [
  {
    key: "outsideEee",
    title: "TARIF VISITEURS HORS EEE",
    description: "Visiteurs non résidents et/ou non ressortissants des pays de l'Espace Economique Europeen",
    price: 32,
  },
  {
    key: "insideEee",
    title: "TARIF VISITEURS EEE",
    description: "Visiteurs residents et/ou ressortissants d'un pays de l'Espace Economique Europeen",
    price: 22,
  },
  {
    key: "under18",
    title: "JEUNES DE MOINS DE 18 ANS TOUTES NATIONALITES",
    description: "Gratuite d'acces sur presentation d'un justificatif en cours de validite",
    price: 0,
  },
];

const TICKET_OFFERS = [
  {
    key: "standard",
    name: "ACCÈS STANDARD",
    intro: "Une immersion visuelle au cœur de la bande dessinée franco-belge. Traversez les planches, de l'Afrique d'Hergé à l'Orient de Jacobs, et confrontez-les aux archives historiques de l'Agence.",
    points: [
      "Accès complet aux 5 zones d'exposition (de la Genèse à l'Héritage).",
      "Audioguide interactif \"Le Décodeur\" sur smartphone (analyses d'historiens et de bédéastes).",
      "Accès à la Galerie des Comparaisons (dispositifs de sliders numériques Réel/Fiction).",
    ],
    profile: "Pour ceux qui veulent comprendre l'envers du décor et l'évolution du regard occidental.",
  },
  {
    key: "premium",
    name: "ACCÈS PREMIUM",
    intro: "Ne vous contentez pas d'analyser l'image, brisez le cadre. Ce billet vous ouvre les portes de notre laboratoire technologique pour une expérience de réalité virtuelle unique au monde.",
    points: [
      "Tout le contenu du billet \"L'Observateur\".",
      "Session VR \"La Case Totale\" (20 min) : Un voyage à 360° où vous passez instantanément du dessin à la photogrammétrie réelle des sites archéologiques.",
      "Accès Prioritaire : Évitez les files d'attente pour les dispositifs interactifs.",
      "Souvenir Numérique : Votre portrait \"pixellisé\" dans le style de votre auteur préféré, envoyé par mail.",
    ],
    profile: "Pour les explorateurs de demain qui veulent vivre la collision entre le papier et le pixel.",
  },
];

const PREMIUM_OPTION_PRICE = 10;

function buildMonthGrid(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const firstWeekday = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push({ label: "", value: null, disabled: true });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const value = new Date(year, month, day);
    cells.push({
      label: String(day),
      value,
      disabled: value < new Date(new Date().setHours(0, 0, 0, 0)),
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ label: "", value: null, disabled: true });
  }

  return cells;
}

export default function Ticketing() {
  const navigate = useNavigate();
  const { offerType } = useParams();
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

  const isKnownOffer = offerType === "standard" || offerType === "premium";
  const isOfferPage = Boolean(offerType) && isKnownOffer;

  const monthBase = useMemo(() => new Date(2026, 2 + monthOffset, 1), [monthOffset]);
  const monthGrid = useMemo(() => buildMonthGrid(monthBase), [monthBase]);
  const totalTickets = quantities.outsideEee + quantities.insideEee + quantities.under18;
  const totalPrice =
    quantities.outsideEee * 32 +
    quantities.insideEee * 22 +
    quantities.under18 * 0;

  const firstSelectedTariff =
    TARIFFS.find((item) => quantities[item.key] > 0)?.title || "BILLET ACCES STANDARD";
  const isPremiumComplement = isOfferPage && selectedOffer === "premium" && showPremiumComplement && !showRecap;
  const isRecapPage = isOfferPage && showRecap && checkoutStage === "selection";
  const isIdentificationPage = isOfferPage && checkoutStage === "identification";
  const isPaymentPage = isOfferPage && checkoutStage === "payment";
  const isSuccessPage = isOfferPage && checkoutStage === "success";
  const premiumTotalPrice = totalPrice + premiumOptionQty * PREMIUM_OPTION_PRICE;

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

  function toggleSection(section) {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }

  function updateQty(key, direction) {
    setQuantities((prev) => {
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

    setTicketHolders(
      selectedTickets.map((ticket) => ({
        ticketId: ticket.id,
        firstName: "",
        lastName: "",
      }))
    );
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

    if (selectedOffer === "premium") {
      setShowPremiumComplement(true);
    } else {
      setShowRecap(true);
    }
  }

  useEffect(() => {
    if (offerType && !isKnownOffer) {
      navigate("/billetterie", { replace: true });
    }
  }, [offerType, isKnownOffer, navigate]);

  useEffect(() => {
    if (isOfferPage) {
      setSelectedOffer(offerType);
      setCheckoutStage("selection");
    }
  }, [isOfferPage, offerType]);

  return (
    <main className="ticketing-page">
      {!isPremiumComplement && !isRecapPage && !isIdentificationPage && !isPaymentPage && !isSuccessPage && (
        <section className="ticketing-hero">
          <h1>LA BILLETTERIE</h1>
          <p>
            {isOfferPage
              ? `Offre ${selectedOffer.toUpperCase()} sélectionnée.`
              : "Prêt à franchir le cadre ? Sélectionnez votre porte d'entrée."}
          </p>

          <div className="offer-grid">
            {displayedOffers.map((offer) => (
              <article key={offer.key} className="offer-card">
                <div className={`offer-visual offer-visual--${offer.key}`} />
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
                      navigate(`/billetterie/${offer.key}`);
                    }
                  }}
                  disabled={isOfferPage}
                >
                  {isOfferPage ? "Offre sélectionnée" : "Reserver un billet"}
                </button>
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
          <header className="step-topbar">
            <Link to="/" className="back-btn">
              Retour
            </Link>

            <div className="step-indicator" aria-label="Progression reservation">
              {[1, 2, 3, 4, 5].map((step) => (
                <span key={step} className={`step-badge${step === 1 ? " active" : ""}`}>
                  {step}
                </span>
              ))}
            </div>
          </header>

          <h2 className="step-title">VOTRE RÉSERVATION</h2>

          <div className={`step-block${openSections.date ? " is-open" : ""}`}>
            <button
              type="button"
              className="step-block-trigger"
              onClick={() => toggleSection("date")}
              aria-expanded={openSections.date}
            >
              <h3>SÉLECTIONNER UNE DATE</h3>
              <span className="step-block-icon">{openSections.date ? "-" : "+"}</span>
            </button>

            <div className="step-block-content" hidden={!openSections.date}>
              <div className="calendar">
                <div className="calendar-head">
                  <button type="button" className="calendar-nav" onClick={() => setMonthOffset((prev) => prev - 1)}>
                    &#8249;
                  </button>
                  <strong>{`${MONTH_NAME[monthBase.getMonth()]} ${monthBase.getFullYear()}`}</strong>
                  <button type="button" className="calendar-nav" onClick={() => setMonthOffset((prev) => prev + 1)}>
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
                            setOpenSections((prev) => ({ ...prev, time: true }));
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
          </div>

          <div className={`step-block${openSections.time ? " is-open" : ""}`}>
            <button
              type="button"
              className="step-block-trigger"
              onClick={() => toggleSection("time")}
              aria-expanded={openSections.time}
            >
              <h3 className="step-block-icon-h3">SÉLECTIONNER UNE HEURE</h3>
              <span className="step-block-icon">{openSections.time ? "-" : "+"}</span>
            </button>

            <div className="step-block-content" hidden={!openSections.time}>
              <div className="slot-groups" role="radiogroup" aria-label="Choix horaire">
                {TIME_GROUPS.map((group) => (
                  <div key={group.label} className="slot-group">
                    <p>{group.label}</p>
                    <div className="slot-grid">
                      {group.slots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          className={`slot-btn${selectedTime === slot ? " active" : ""}`}
                          onClick={() => {
                            setSelectedTime(slot);
                            setOpenSections((prev) => ({ ...prev, tickets: true }));
                          }}
                          disabled={!selectedDate}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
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
                        <button type="button" onClick={() => updateQty(tariff.key, "plus")}>
                          +
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                <aside className="basket-card">
                  <h4>VOTRE PANIER</h4>
                  <p>{firstSelectedTariff}</p>
                  <small>
                    {totalTickets} billet(s)
                    <br />
                    {selectedDate ? formatDate(selectedDate) : "--/--/----"} {selectedTime || "--h--"}
                  </small>
                  <strong>{totalPrice}&#8364;</strong>
                  <button
                    type="button"
                    onClick={openHolderPopup}
                    disabled={!selectedDate || !selectedTime || totalTickets === 0}
                  >
                    Suivant
                  </button>
                </aside>
              </div>
            </div>
          </div>

          <footer className="step-footer">
            <p>
              Sélection : {selectedOffer.toUpperCase()} {selectedDate ? `| ${formatDate(selectedDate)}` : ""}
              {selectedTime ? ` | ${selectedTime}` : ""}
            </p>
            <button
              type="button"
              className="next-btn"
              disabled={!selectedDate || !selectedTime || totalTickets === 0}
            >
              Suivant
            </button>
          </footer>
        </section>
      )}

      {isPremiumComplement && (
        <section className="ticketing-step ticketing-step--premium">
          <header className="step-topbar">
            <button type="button" className="back-btn" onClick={() => setShowPremiumComplement(false)}>
              Retour
            </button>

            <div className="step-indicator" aria-label="Progression reservation">
              {[1, 2, 3, 4, 5].map((step) => (
                <span key={step} className={`step-badge${step === 2 ? " active" : ""}`}>
                  {step}
                </span>
              ))}
              <small className="step-complement-label">EN COMPLEMENT</small>
            </div>
          </header>

          <h2 className="step-title">ENRICHISSEZ VOTRE EXPÉRIENCE</h2>

          <div className="premium-layout">
            <article className="premium-option-card">
              <div className="premium-option-media" aria-hidden="true" />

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
                  <button type="button" onClick={() => setPremiumOptionQty((prev) => prev + 1)}>
                    +
                  </button>
                </div>
              </div>
            </article>

            <aside className="premium-baskets">
              <article className="basket-card basket-card--compact">
                <h4>VOTRE PANIER</h4>
                <p>{firstSelectedTariff}</p>
                <small>
                  {totalTickets} billet(s)
                  <br />
                  {selectedDate ? formatDate(selectedDate) : "--/--/----"} {selectedTime || "--h--"}
                </small>
                <strong>{totalPrice}&#8364;</strong>
                <button type="button">Suivant</button>
              </article>

              <article className="basket-card basket-card--compact">
                <h4>VOTRE PANIER</h4>
                <p>OPTION RÉALITÉ VIRTUELLE</p>
                <small>{premiumOptionQty} option</small>
                <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                <hr />
                <strong className="basket-total">TOTAL : {premiumTotalPrice}&#8364;</strong>
                <button type="button" onClick={() => setShowRecap(true)}>Suivant</button>
              </article>
            </aside>
          </div>
        </section>
      )}

      {isRecapPage && (
        <section className="ticketing-step ticketing-step--recap">
          <header className="step-topbar">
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
              Retour
            </button>

            <div className="step-indicator" aria-label="Progression reservation">
              {[1, 2, 3].map((step) => (
                <span key={step} className={`step-badge${step === 3 ? " active" : ""}`}>
                  {step}
                </span>
              ))}
              <small className="step-complement-label">Récapitulatif</small>
              {[4, 5].map((step) => (
                <span key={step} className="step-badge">
                  {step}
                </span>
              ))}
            </div>
          </header>

          <h2 className="step-title">RÉCAPITULATIF</h2>

          <div className="recap-wrapper">
            <article className="recap-card">
              <h3>VOTRE RÉCAPITULATIF DE COMMANDE</h3>

              <div className="recap-line">
                <div className="recap-line-main">
                  <div className="recap-line-top">
                    <span className="recap-label">Billet accès {selectedOffer}</span>
                    <button type="button" className="recap-icon-btn" aria-label="Supprimer">&#128465;</button>
                  </div>
                  <small>
                    {totalTickets} billet{totalTickets > 1 ? "s" : ""}<br />
                    {selectedDate ? formatDate(selectedDate) : "--"} à {selectedTime || "--"}
                  </small>
                  <div className="recap-line-bottom">
                    <strong>{totalPrice}&#8364;</strong>
                    <button type="button" className="recap-icon-btn" aria-label="Modifier">&#9998;</button>
                  </div>
                </div>
              </div>

              {selectedOffer === "premium" && premiumOptionQty > 0 && (
                <>
                  <hr className="recap-separator" />
                  <div className="recap-line">
                    <div className="recap-line-main">
                      <div className="recap-line-top">
                        <span className="recap-label">Option réalité virtuelle</span>
                        <button type="button" className="recap-icon-btn" aria-label="Supprimer">&#128465;</button>
                      </div>
                      <small>{premiumOptionQty} option</small>
                      <div className="recap-line-bottom">
                        <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                        <button type="button" className="recap-icon-btn" aria-label="Modifier">&#9998;</button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="recap-total">
                TOTAL : <strong>{premiumTotalPrice}&#8364;</strong>
              </div>
            </article>
          </div>

          <footer className="step-footer">
            <span />
            <button type="button" className="next-btn" onClick={() => setCheckoutStage("identification")}>
              Suivant
            </button>
          </footer>
        </section>
      )}

      {isIdentificationPage && (
        <section className="ticketing-step ticketing-step--identification">
          <header className="step-topbar">
            <button type="button" className="back-btn" onClick={() => setCheckoutStage("selection")}>
              Retour
            </button>

            <div className="step-indicator" aria-label="Progression reservation">
              {[1, 2, 3, 4, 5].map((step) => (
                <span key={step} className={`step-badge${step === 4 ? " active" : ""}`}>
                  {step}
                </span>
              ))}
              <small className="step-complement-label">IDENTIFICATION</small>
            </div>
          </header>

          <h2 className="step-title">IDENTIFICATION</h2>
          <p className="step-reference">SAISISSEZ VOS IDENTIFIANTS</p>

          <div className="identification-layout">
            <article className="identification-card">
              <div className="identification-circle" aria-hidden="true">
                <div className="identification-emblem">SIA</div>
              </div>

              <form
                className="identification-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setCheckoutStage("payment");
                }}
              >
                <input
                  type="text"
                  placeholder="Identifiant"
                  value={identificationEmail}
                  onChange={(event) => setIdentificationEmail(event.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="••••••••••"
                  value={identificationPassword}
                  onChange={(event) => setIdentificationPassword(event.target.value)}
                  required
                />
                <button type="submit" className="next-btn">
                  Se connecter
                </button>
              </form>
            </article>

            <aside className="basket-card basket-card--id">
              <h4>VOTRE PANIER</h4>
              <p>{firstSelectedTariff}</p>
              <small>
                {totalTickets} billet{totalTickets > 1 ? "s" : ""}
                <br />
                {selectedDate ? formatDate(selectedDate) : "31/03/2026"} {selectedTime || "14:00"}
              </small>
              <strong>{totalPrice}&#8364;</strong>

              <hr />
              <p>OPTION RÉALITÉ VIRTUELLE</p>
              <small>{premiumOptionQty} option</small>
              <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>

              <hr />
              <strong className="basket-total">TOTAL : {premiumTotalPrice}&#8364;</strong>
            </aside>
          </div>
        </section>
      )}

      {isPaymentPage && (
        <section className="ticketing-step ticketing-step--payment">
          <header className="step-topbar">
            <button type="button" className="back-btn" onClick={() => setCheckoutStage("identification")}>
              Retour
            </button>

            <div className="step-indicator" aria-label="Progression reservation">
              {[1, 2, 3, 4, 5].map((step) => (
                <span key={step} className={`step-badge${step === 5 ? " active" : ""}`}>
                  {step}
                </span>
              ))}
              <small className="step-complement-label">PAIEMENT</small>
            </div>
          </header>

          <h2 className="step-title">VALIDATION DE VOTRE COMMANDE</h2>

          <div className="recap-wrapper payment-wrapper">
            <article className="recap-card payment-card">
              <h3>VOTRE RÉCAPITULATIF DE COMMANDE</h3>

              <div className="recap-line payment-line">
                <div className="recap-line-main">
                  <div className="recap-line-top">
                    <span className="recap-label">BILLET ACCÈS STANDARD</span>
                    <button type="button" className="recap-icon-btn" aria-label="Supprimer">🗑</button>
                  </div>
                  <small>
                    {totalTickets} billet{totalTickets > 1 ? "s" : ""}
                    <br />
                    {selectedDate ? formatDate(selectedDate) : "31/03/2026"} à {selectedTime || "14:00"}
                  </small>
                  <div className="recap-line-bottom">
                    <strong>{totalPrice}&#8364;</strong>
                    <button type="button" className="recap-icon-btn" aria-label="Modifier">✎</button>
                  </div>
                </div>
              </div>

              <hr className="recap-separator" />

              <div className="recap-line payment-line">
                <div className="recap-line-main">
                  <div className="recap-line-top">
                    <span className="recap-label">OPTION RÉALITÉ VIRTUELLE</span>
                    <button type="button" className="recap-icon-btn" aria-label="Supprimer">🗑</button>
                  </div>
                  <small>{premiumOptionQty} option</small>
                  <div className="recap-line-bottom">
                    <strong>{premiumOptionQty * PREMIUM_OPTION_PRICE}&#8364;</strong>
                    <button type="button" className="recap-icon-btn" aria-label="Modifier">✎</button>
                  </div>
                </div>
              </div>

              <div className="recap-total">TOTAL : <strong>{premiumTotalPrice}&#8364;</strong></div>
            </article>
          </div>

          <footer className="step-footer step-footer--pay">
            <span />
            <button type="button" className="next-btn" onClick={() => setCheckoutStage("success")}>Payer</button>
          </footer>
        </section>
      )}

      {isSuccessPage && (
        <section className="ticketing-step ticketing-step--success">
          <h2 className="step-title">MERCI POUR VOTRE COMMANDE !</h2>
          <p className="success-copy">
            Vous allez recevoir un email de confirmation avec vos billets.
            <br />
            Vos billets sont également disponibles depuis votre espace « Mon compte ».
          </p>

          <button type="button" className="next-btn" onClick={() => navigate("/")}>
            Télécharger mes billets
          </button>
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
                  { firstName: "", lastName: "" };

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
              <button type="button" className="holder-btn holder-btn--primary" onClick={handleHolderContinue}>
                Continuer
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
