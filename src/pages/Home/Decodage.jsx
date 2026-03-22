import { Link } from "react-router";
import "../../styles/section.css";

const themeItems = [
  { label: "L'immersion", to: "/immersion" },
  { label: "Les planches", to: "/planches" },
  { label: "Le miroir", to: "/miroir" },
  { label: "Le décodage", to: "/decodage" },
  { label: "L'héritage", to: "/heritage" },
];

export default function Decodage() {
  return (
    <section className="im-section" aria-label="Section décodage">
      <div className="im-shell">
        <div className="im-content">
          <header className="im-top" id="decodage-top">
            <h2 className="im-title">Le Décodage</h2>
          </header>

          <section>
            <div className="explanation">
              <h2>Tintin et les Cigares du Pharaon</h2>
              <p>
                Lorem ipsum dolor sit amet consectetur adipisicing elit.
                Laudantium excepturi quo quaerat quos architecto facilis,
                iure quam molestiae fugit dolores qui quae ab, beatae
                deleniti, omnis sed expedita ut officiis?
              </p>
            </div>

            <div className="explanation2">
              <h2>Tintin au Congo</h2>
              <p>
                Lorem ipsum dolor sit amet consectetur adipisicing elit.
                Laudantium excepturi quo quaerat quos architecto facilis,
                iure quam molestiae fugit dolores qui quae ab, beatae
                deleniti, omnis sed expedita ut officiis?
              </p>
            </div>
          </section>

          <div className="im-cta-wrap" id="decodage-ticket">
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
            {themeItems.map((item, index) => (
              <li key={index}>
                <Link to={item.to} className="im-summary-link">
                  {item.label}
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