import { Link } from "react-router";
import "../../styles/homepage.css";
import caseBdAccueilImg from "../../assets/image/case-bd-accueil.png";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import HomeHero from "./3d/hero";

const themeItems = [
  { label: "L'immersion", to: "/immersion" },
  { label: "Les planches", to: "/planches" },
  { label: "Le miroir", to: "/miroir" },
  { label: "Le décodage", to: "/decodage" },
  { label: "L'héritage", to: "/heritage" },
];

export default function Home() {
  return (
      <div className="hp-root">

        {/* === Barre de navigation (Toujours visible en haut) === */}
        <SiteNavbar
            className="hp-nav homepage"
            backgroundColor="transparent"
            linkColor="#eee"
            activeColor="#ddd"
            langColor="#eee"
        />

        {/* === Scène 3D avec le contenu HTML superposé === */}
        <HomeHero>
          <section className="hp-hero" aria-label="Présentation de l'exposition">
            <div className="hp-hero-copy">
              <h1 className="hp-hero-title">SIA&nbsp;: ENTRE DEUX RIVES</h1>
              <p className="hp-hero-subtitle">Visions d'Orient et regards d'Occident.</p>
            </div>
          </section>

          {/* Le footer est maintenant enfant de HomeHero et sera animé avec le titre ! */}
          <footer className="hp-footer">
            <div className="hp-open-bar">
              <span className="hp-open-dot" aria-hidden="true" />
              <span className="hp-open-text">Ouvert aujourd'hui de 9h30 à 18h00</span>
              <Link to="/billetterie" className="hp-cta">BILLETTERIE</Link>
            </div>
          </footer>
        </HomeHero>

        <section className="hp-extended" aria-label="Suite de la page d'accueil">
          <div className="hp-extended-shell">
            <h2 className="hp-extended-title">RETOUVEZ VOS BD COMME VOUS LES AVEZ JAMAIS CONNUS</h2>
            <p className="hp-extended-intro">
              <strong>Bienvenue dans SIA</strong>
              <br />
              Ici, votre perception peut évoluer à travers de nouveaux récits...
            </p>

            <div className="hp-extended-row hp-extended-row--themes">
              <figure className="hp-comic-spotlight">
                <img src={caseBdAccueilImg} alt="Case de bande dessinee mise en avant" />
              </figure>

              <ol className="hp-theme-list" aria-label="Parcours en cinq étapes">
                {themeItems.map((item, index) => (
                    <li key={item.label}>
                      <Link to={item.to} className="hp-theme-item" aria-label={`Aller vers ${item.label}`}>
                        <span className="hp-theme-index">{index + 1}</span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                ))}
              </ol>
            </div>

            <div className="hp-extended-row hp-extended-row--trailer">
              <p className="hp-extended-copy">
                L'exposition propose une relecture analytique des classiques de la bande dessinée...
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