import { Link, NavLink } from "react-router";
import "../../styles/homepage.css";
import logoSia from "../../assets/image/logo-sia-transparent.png";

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