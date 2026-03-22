import { Link } from "react-router";
import "../../styles/homepage.css";
import "../../styles/section.css";
import SummaryNav from "./SummaryNav";
import useAutoNextSummaryPage from "./useAutoNextSummaryPage";

export default function Planche() {
  useAutoNextSummaryPage();

  return (
    <main className="theme-page im-section" aria-label="Page Les Planches">
      <section className="theme-page-shell im-shell">
        <div className="im-content">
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
        </div>

        <SummaryNav />
      </section>
    </main>
  );
}
