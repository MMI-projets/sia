import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import "../../styles/about.css";

export default function AboutPage() {
  return (
    <main className="about-page" aria-label="Qui sommes nous">
      <SiteNavbar backgroundColor="transparent" />

      <section className="about-hero">
        <div className="about-shell">
          <p className="about-kicker">SIA</p>
          <h1>Qui sommes nous</h1>
          <p className="about-lead">
            Nous sommes une equipe pluridisciplinaire qui relie creation visuelle, mediation culturelle et
            innovation numerique pour faire vivre l&apos;exposition sous de nouveaux angles.
          </p>
        </div>
      </section>

      <section className="about-content" aria-label="Notre mission">
        <div className="about-shell about-grid">
          <article className="about-card">
            <h2>Notre mission</h2>
            <p>
              Proposer des experiences accessibles, sensibles et documentees pour mieux comprendre
              l&apos;imaginaire de la bande dessinee franco-belge et son contexte historique.
            </p>
          </article>

          <article className="about-card">
            <h2>Notre approche</h2>
            <p>
              Nous croisons archives, scenographie et outils interactifs pour faire dialoguer fiction,
              regard critique et transmission contemporaine.
            </p>
          </article>

          <article className="about-card">
            <h2>Notre equipe</h2>
            <p>
              Commissaires, mediateurs, designers et developpeurs travaillent ensemble pour construire
              un parcours coherent, engageant et responsive sur tous les ecrans.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
