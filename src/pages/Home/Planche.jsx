import { Link } from "react-router";
import "../../styles/homepage.css";

export default function Planche() {
  return (
    <main className="theme-page" aria-label="Page Les Planches">
      <section className="theme-page-shell">
        <p className="theme-page-kicker">SIA · PARCOURS</p>
        <h1 className="theme-page-title">LES PLANCHES</h1>
        <p className="theme-page-description">
          Explorez les planches originales et la composition des cases pour comprendre
          les choix narratifs, graphiques et symboliques des auteurs.
        </p>

        <div className="theme-page-actions">
          <Link to="/" className="theme-page-link">Retour accueil</Link>
          <Link to="/billetterie" className="theme-page-link theme-page-link--solid">Reserver un billet</Link>
        </div>
      </section>
    </main>
  );
}
