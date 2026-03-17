import { Link, NavLink } from "react-router";
import "../../styles/homepage.css";

export default function Home() {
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
            <svg viewBox="0 0 40 50" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 0 L12 10 Q6 13 4 20 Q2 28 6 36 Q10 44 20 48 Q30 44 34 36 Q38 28 36 20 Q34 13 28 10 L28 0 L22 6 L20 2 L18 6 Z"
                fill="currentColor"
              />
              <ellipse cx="15" cy="23" rx="2.2" ry="2.8" fill="white" />
              <ellipse cx="25" cy="23" rx="2.2" ry="2.8" fill="white" />
              <path d="M17 32 Q20 35 23 32" stroke="white" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </svg>
          </span>
          <span className="hp-logo-text">Sia</span>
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
                to="/oeuvres"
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

    </div>
  );
}