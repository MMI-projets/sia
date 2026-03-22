import { Link } from "react-router";
import "../../styles/section.css";

const summaryItems = [
  { id: "immersion", label: "Immersion", to: "/immersion" },
  { id: "planches", label: "Planches", to: "/planches" },
  { id: "miroir", label: "Miroir", to: "/miroir" },
  { id: "decodage", label: "Décodage", to: "/decodage" },
  { id: "heritage", label: "Héritage", to: "/heritage" },
];

export default function Immersion() {
  return (
    <section className="im-section" aria-label="Section immersion">
      <div className="im-shell">
        <div className="im-content">
          <header className="im-top" id="immersion-top">
            <h2 className="im-title">Le Miroir</h2>
          </header>

          <div className="">

          </div>

          <section>
            <h3>
              Franchissez la ligne claire pour explorer l&apos;envers du décor
            </h3>

            <div className="explanation">
                <p className="">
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

          <div className="im-cta-wrap" id="immersion-ticket">
            <Link to="/billetterie" className="im-cta">
              RÉSERVER UN BILLET
            </Link>
          </div>
        </div>

        <aside
          className="im-summary"
          aria-label="Sommaire de la page d'accueil"
        >
          <ol className="im-summary-list">
            {summaryItems.map((item, index) => (
              <li key={item.id}>
                <Link
                  to={item.to}
                  className="im-summary-dot im-summary-dot--link"
                  aria-label={`Aller à la page ${item.label}`}
                >
                  {index + 1}
                </Link>
              </li>
            ))}
          </ol>
          <span className="im-summary-line" aria-hidden="true" />
        </aside>
      </div>
    </section>
  );
}