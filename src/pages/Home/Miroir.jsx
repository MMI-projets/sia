import { Link } from "react-router";
import "../../styles/section.css";
import MiroirImage from "../../assets/image/miroir.png";
import SummaryNav from "./SummaryNav";
import useAutoNextSummaryPage from "./useAutoNextSummaryPage";

export default function Miroir() {
  useAutoNextSummaryPage();

  return (
    <section className="im-section" aria-label="Section immersion">
      <div className="im-shell">
        <div className="im-content">
          <header className="im-top" id="miroir-top">
            <h2 className="im-title">Le Miroir</h2>
          </header>

          <div className="presentation">
          <img src={MiroirImage} alt="Image du miroir" />

          </div>

          <section>
            <h3>
              Franchissez la ligne claire pour explorer l&apos;envers du décor
            </h3>

            <div className="explanation">
                <p className="explanation-text">
                  Ici la précision du dessin affronte la rigueur de la science.
                </p>
                <p>
                  Si Hergé et Jacobs ont copié les temples au millimètre près,
                  leur récit tord souvent la réalité.
                </p>
                <p>
                  Tandis que Tintin, Blake et Mortimer s&apos;aventurent dans une
                  Égypte de fantasmes et de chambres secrètes, l&apos;archéologie
                  réelle, elle, se heurte à la poussière et au temps long.
                </p>
                
            </div>
          </section>

          <div className="im-cta-wrap" id="miroir-ticket">
            <Link to="/billetterie" className="im-cta">
              RÉSERVER UN BILLET
            </Link>
          </div>
        </div>

        <SummaryNav />
      </div>
    </section>
  );
}