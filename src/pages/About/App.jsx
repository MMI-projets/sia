import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import styles from "../../styles/about.module.css";
import kaleidoLogo from "../../assets/image/logo-agence-transparent.webp";

gsap.registerPlugin(ScrollTrigger);

export default function AboutPage() {
    const { t } = useTranslation();
    const rootRef = useRef(null);

    // Même parti que /immersion : chaque bloc .about-reveal monte en entrant dans
    // la fenêtre. Rien n'est masqué en CSS, donc sans JavaScript tout reste lisible.
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return undefined;

        const context = gsap.context(() => {
            gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
                gsap.utils.toArray(`.${styles["about-reveal"]}`).forEach((node) => {
                    gsap.fromTo(
                        node,
                        { autoAlpha: 0, y: 48 },
                        {
                            autoAlpha: 1,
                            y: 0,
                            duration: 0.8,
                            ease: "power2.out",
                            scrollTrigger: { trigger: node, start: "top 82%" },
                        }
                    );
                });
            });
        }, root);

        return () => context.revert();
    }, []);

    return (
        <>
            <SiteNavbar className="about-nav" backgroundColor="transparent" linkColor="#f5f5f5" activeColor="#FFB8E7" langColor="#f5f5f5" logoOnDark />

            <main className={styles["about-page"]} aria-label={t("agency.hero.kicker")} ref={rootRef}>

                {/* HERO — kaléidoscope en fond */}
                <section className={styles["about-hero"]}>
                    <div className={styles["about-kaleido"]} aria-hidden="true" />
                    <div className={styles["about-hero-shell"]}>
                        <p className={styles["about-hero-kicker"]}>{t("agency.hero.kicker")}</p>
                        <h1 className={styles["about-title"]}>{t("agency.name")}</h1>
                        <p className={styles["about-hero-tagline"]}>{t("agency.hero.tagline")}</p>
                    </div>
                    <span className={styles["about-scroll"]} aria-hidden="true">
                        {t("agency.hero.scroll")}
                        <svg width="14" height="24" viewBox="0 0 14 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M7 1v22M1 17l6 6 6-6" />
                        </svg>
                    </span>
                </section>

                {/* CONCEPT */}
                <section className={styles["about-chapter"]} aria-labelledby="about-concept-label">
                    <div className={`${styles["about-chapter-shell"]} ${styles["about-reveal"]}`}>
                        <p id="about-concept-label" className={styles["about-chapter-label"]}>{t("agency.concept.label")}</p>
                        <p className={styles["about-chapter-text"]}>{t("agency.concept.text")}</p>
                    </div>
                </section>

                {/* MISSION */}
                <section className={styles["about-chapter"]} aria-labelledby="about-mission-label">
                    <div className={`${styles["about-chapter-shell"]} ${styles["about-reveal"]}`}>
                        <p id="about-mission-label" className={styles["about-chapter-label"]}>{t("agency.mission.label")}</p>
                        <p className={styles["about-chapter-text"]}>{t("agency.mission.text")}</p>
                    </div>
                </section>

                {/* CTA */}
                <section className={styles["about-outro"]}>
                    <div className={`${styles["about-outro-shell"]} ${styles["about-reveal"]}`}>
                        <img src={kaleidoLogo} alt="Kaleido" className={styles["about-logo-img"]} />
                        <p className={styles["about-outro-label"]}>{t("agency.cta.label")}</p>
                        <Link
                            to="https://kaleido-agency.com/"
                            className={styles["about-cta"]}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {t("agency.cta.button")}
                        </Link>
                    </div>
                </section>
            </main>
        </>
    );
}
