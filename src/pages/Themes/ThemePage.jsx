import { Link } from "react-router";
import "../../styles/homepage.css";
import "../../styles/section.css";
import SummaryNav from "../Home/SummaryNav";
import useAutoNextSummaryPage from "../Home/useAutoNextSummaryPage";

export default function ThemePage({ title, description }) {
  useAutoNextSummaryPage();

  return (
    <main className="theme-page im-section" aria-label={title}>
      <section className="theme-page-shell im-shell">
        <div className="im-content">
          <p className="theme-page-kicker">SIA · PARCOURS</p>
          <h1 className="theme-page-title">{title}</h1>
          <p className="theme-page-description">{description}</p>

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
