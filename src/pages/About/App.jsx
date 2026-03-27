import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import styles from "../../styles/about.module.css";
import kaleidoLogo from "../../assets/image/logo-agence-transparent.png";

/* ----------------------------------------------------------------
   Page
   ---------------------------------------------------------------- */
export default function AboutPage() {
  return (
    <main className={styles["about-page"]} aria-label="Qui sommes nous">
      <SiteNavbar backgroundColor="transparent" />

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className={styles["about-hero"]}>
        <div className={styles["about-shell"]}>
          <h1 className={styles["about-title"]}>L'Agence</h1>
        </div>
      </section>

      {/* ── Content ─────────────────────────────────────────── */}
      <section className={styles["about-content"]} aria-label="Notre mission">

        {/* left — logo illustration */}
        <div className={styles["about-logo-wrap"]}>
          <img
            src={kaleidoLogo}
            alt="Logo Kaleido"
            className={styles["about-logo-img"]}
          />
        </div>

        {/* right — text */}
        <div className={styles["about-text-col"]}>
          <h2>Qui sommes-nous ?</h2>

          <p>
            L'exposition Sia&nbsp;: Entre Deux Rives est une création originale de l'agence Kaleido.
            À l'image d'un kaléidoscope qui multiplie les points de vue, Kaleido conçoit des parcours
            culturels qui invitent à décaler le regard. À travers une médiation accessible et nuancée,
            l'agence interroge les représentations dans l'art pour révéler que le monde est plus vaste
            que son récit.
          </p>

          <a href="https://kaleido-agency.com/" className={styles["about-cta"]}>
            <span>Voir l'agence</span>
          </a>
        </div>

      </section>
    </main>
  );
}