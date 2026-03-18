import { Link, NavLink } from "react-router";
import { useState } from "react";
import "../../styles/homepage.css";
import logoSia from "../../assets/image/logo-sia-transparent.png";
import caseBdAccueilImg from "../../assets/image/case-bd-accueil.png";

const themeItems = [
  "L'immersion",
  "Les planches",
  "Le miroir",
  "Le décodage",
  "L'héritage",
];

export default function Home() {
  const [selectedThemeIndex, setSelectedThemeIndex] = useState(null);

  return (
    <div className="hp-root">

      {/* === Placeholder scène 3D (sera remplacé par Three.js) === */}
      <div className="hp-scene-placeholder" aria-hidden="true">
        <span className="hp-scene-hint">Scène 3D · à intégrer</span>
      </div>

      {/* === Décoration sparkle === */}
      <span className="hp-sparkle" aria-hidden="true" />

      {/* === Barre de navigation === */}
      <header className="hp-nav">
        <Link to="/" className="hp-logo" aria-label="SIA — retour accueil">
          <span className="hp-logo-mark" aria-hidden="true">
            <img src={logoSia} alt="" />
          </span>
        </Link>

        <nav aria-label="Navigation principale">
          <ul className="hp-nav-list">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `hp-nav-link${isActive ? " hp-nav-link--active" : ""}`
                }
              >
                Accueil
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/experience"
                className={({ isActive }) =>
                  `hp-nav-link${isActive ? " hp-nav-link--active" : ""}`
                }
              >
                Mini-Jeux
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/billetterie"
                className={({ isActive }) =>
                  `hp-nav-link${isActive ? " hp-nav-link--active" : ""}`
                }
              >
                Œuvres
              </NavLink>
            </li>
          </ul>
        </nav>

        <button type="button" className="hp-lang-btn">EN&nbsp;/&nbsp;FR</button>
      </header>

      {/* === Contenu héro === */}
      <section className="hp-hero" aria-label="Présentation de l'exposition">
        <div className="hp-hero-copy">
          <h1 className="hp-hero-title">SIA&nbsp;: ENTRE DEUX RIVES</h1>
          <p className="hp-hero-subtitle">Visions d'Orient et regards d'Occident.</p>
        </div>
      </section>

      {/* === Barre d'ouverture === */}
      <footer className="hp-footer">
        <div className="hp-open-bar">
          <span className="hp-open-dot" aria-hidden="true" />
          <span className="hp-open-text">Ouvert aujourd'hui de 9h30 à 18h00</span>
          <Link to="/billetterie" className="hp-cta">BILLETTERIE</Link>
        </div>
      </footer>

      <section className="hp-extended" aria-label="Suite de la page d'accueil">
        <div className="hp-extended-shell">
          <h2 className="hp-extended-title">REDOUVREZ VOS BD COMME VOUS LES AVEZ JAMAIS CONNUS</h2>
          <p className="hp-extended-intro">
            <strong>Bienvenue dans SIA</strong>
            <br />
            Ici, votre perception peut évoluer à travers de nouveaux récits. Notre exposition a pour objectif de
            revisiter certaines BD classiques comme Blake et Mortimer ou Tintin et de questionner les visions très
            occidentales qu'elles véhiculaient à l'époque. Nous sommes ici pour raconter ces histoires autrement,
            en donnant une voix et un point de vue différents, pour offrir une lecture plus inclusive et nuancée des
            récits que nous aimons.
          </p>

          <div className="hp-extended-row hp-extended-row--themes">
            <figure className="hp-comic-spotlight">
              <img src={caseBdAccueilImg} alt="Case de bande dessinee mise en avant" />
            </figure>

            <ol className="hp-theme-list" aria-label="Parcours en cinq étapes">
              {themeItems.map((item, index) => {
                const isSelected = selectedThemeIndex === index;
                const hasSelection = selectedThemeIndex !== null;

                return (
                  <li key={item}>
                    <button
                      type="button"
                      className={`hp-theme-item${isSelected ? " is-selected" : ""}${
                        hasSelection && !isSelected ? " is-dimmed" : ""
                      }`}
                      onClick={() => setSelectedThemeIndex(index)}
                      aria-pressed={isSelected}
                    >
                      <span className="hp-theme-index">{index + 1}</span>
                      <span>{item}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="hp-extended-row hp-extended-row--trailer">
            <p className="hp-extended-copy">
              L'exposition propose une relecture analytique des classiques de la bande dessinée
              (Tintin : Les Cigares du Pharaon, Blake &amp; Mortimer : Le Mystère de la Grande Pyramide)
              en confrontant l'imaginaire des auteurs aux réalités culturelles et archéologiques.
            </p>

            <a href="/experience" className="hp-trailer-card" aria-label="Voir le trailer de l'exposition">
              <span className="hp-trailer-play" aria-hidden="true" />
              <span className="hp-trailer-label">TRAILER VIDÉO : NOM DU TRAILER</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}