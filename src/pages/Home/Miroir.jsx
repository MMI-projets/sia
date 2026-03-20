import { Link } from "react-router";
import "../../styles/immmersion.module.css";

const summaryItems = [
  { id: "immersion", label: "Immersion", to: "/immersion" },
  { id: "planches", label: "Planches", to: "/planches" },
  { id: "miroir", label: "Miroir", to: "/miroir" },
  { id: "decodage", label: "Decodage", to: "/decodage" },
  { id: "heritage", label: "Heritage", to: "/heritage" },
];

export default function Immersion() {
  return (
    <section className="im-section" aria-label="Section immersion">
      <div className="im-shell">
        <div className="im-content">
          <header className="im-top" id="immersion-top">
            <h2 className="im-title">L&apos;IMMERSION</h2>
            <p className="im-intro">
              Franchissez la ligne claire pour explorer l&apos;envers du decor.
            </p>
          </header>

          <section className="im-devices" id="immersion-devices" aria-label="Dispositifs de l'agence">
            <h3 className="im-devices-title">LES DISPOSITIFS DE L&apos;AGENCE</h3>

            <div className="im-vr-block">
              <div className="im-vr-copy">
                <p className="im-vr-kicker">L&apos;EXPERIENCE VR : "LE MYTHE A L&apos;EPREUVE DU REEL"</p>

                <h4 className="im-vr-subtitle" id="immersion-concept">LE CONCEPT</h4>
                <p className="im-vr-text">
                  Equipe d&apos;un casque, le visiteur commence l&apos;aventure dans une case mythique et poursuit
                  l&apos;exploration dans une numerisation 3D inspiree d&apos;un site archeologique reel.
                </p>

                <h4 className="im-vr-subtitle">L&apos;EFFET DE BASCULE</h4>
                <p className="im-vr-text">
                  D&apos;un simple clic sur la manette, le decor de ligne claire se transforme en espace
                  historise. Le passage souligne l&apos;ecart entre fiction et recherche.
                </p>

                <h4 className="im-vr-subtitle">LA VALEUR AJOUTEE</h4>
                <p className="im-vr-text">
                  En confrontant la retrofresque dessinee et les donnees documentees, l&apos;experience replace
                  l&apos;imaginaire dans un contexte culturel plus juste.
                </p>
              </div>

              <div className="im-vr-visual">
                <div className="im-image-placeholder im-image-placeholder--headset">PLACEHOLDER IMAGE CASQUE VR</div>
                <span className="im-visual-track" aria-hidden="true" />
              </div>
            </div>
          </section>

          <section className="im-comparison" id="immersion-comparison" aria-label="Comparaison experience">
            <article className="im-card">
              <h4 className="im-card-title">SANS CASQUE VR</h4>
              <div className="im-image-placeholder im-image-placeholder--card">PLACEHOLDER IMAGE AVANT</div>
            </article>
            <article className="im-card">
              <h4 className="im-card-title">AVEC CASQUE VR</h4>
              <div className="im-image-placeholder im-image-placeholder--card">PLACEHOLDER IMAGE APRES</div>
            </article>
          </section>

          <div className="im-cta-wrap" id="immersion-ticket">
            <Link to="/billetterie" className="im-cta">RESERVER UN BILLET</Link>
          </div>
        </div>

        <aside className="im-summary" aria-label="Sommaire de la page d'accueil">
          <ol className="im-summary-list">
            {summaryItems.map((item, index) => (
              <li key={item.id}>
                <Link
                  to={item.to}
                  className="im-summary-dot im-summary-dot--link"
                  aria-label={`Aller a la page ${item.label}`}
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