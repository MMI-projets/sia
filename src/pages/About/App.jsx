import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import styles from "../../styles/about.module.css";
import kaleidoLogo from "../../assets/image/logo-agence-transparent.png";
import {useTranslation} from "react-i18next";
import {Link} from "react-router";

/* ----------------------------------------------------------------
   Page
   ---------------------------------------------------------------- */
export default function AboutPage() {
    const {t} = useTranslation();

    return (
        <main className={styles["about-page"]} aria-label="Qui sommes nous">
            <SiteNavbar backgroundColor="transparent"/>

            {/* ── Hero ────────────────────────────────────────────── */}
            <section className={styles["about-hero"]}>
                <div className={styles["about-shell"]}>
                    <h1 className={styles["about-title"]}>{t('agency.name')}</h1>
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
                    <h2>{t("agency.section.title")}</h2>

                    <p>
                        {t("agency.section.p")}
                    </p>

                    <Link to="https://kaleido-agency.com/" className={styles["about-cta"]} target="_blank" rel="noopener noreferrer">
                        <span>{t("agency.section.cta")}</span>
                    </Link>
                </div>

            </section>
        </main>
    );
}