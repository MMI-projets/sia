import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useDialogA11y } from "../../utils/useDialogA11y";
import "../../styles/section.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import AvecVr from "../../assets/image/avec-vr.webp";
import SansVr from "../../assets/image/sans-vr.webp";
import Planche01 from "../../assets/image/planches/planche-01.webp";
import Planche02 from "../../assets/image/planches/planche-02.webp";
import Planche03 from "../../assets/image/planches/planche-03.webp";
import Planche04 from "../../assets/image/planches/planche-04.webp";
import Planche05 from "../../assets/image/planches/planche-05.webp";
import Planche06 from "../../assets/image/planches/planche-06.webp";
import Planche07 from "../../assets/image/planches/planche-07.webp";
import Planche08 from "../../assets/image/planches/planche-08.webp";
import TintinCongo from "../../assets/image/tintin-congo.webp";
import TintinPharaon from "../../assets/image/tintin-pharaon.webp";
import Miroir from "../../assets/image/miroir.webp";
import CasqueVr from "../../assets/image/apple-vision-pro.webp";

gsap.registerPlugin(ScrollTrigger);

export default function Immersion() {
  const { t } = useTranslation();
  const location = useLocation();
  const pageRef = useRef(null);
  const [selectedPlanche, setSelectedPlanche] = useState(null);

  const closeLightbox = useCallback(() => setSelectedPlanche(null), []);
  const lightboxRef = useDialogA11y(Boolean(selectedPlanche), closeLightbox);

  const sections = useMemo(
      () => [
        { id: "imx-s1", label: t("immersion.sections.devices") },
        { id: "imx-s2", label: t("immersion.sections.planches") },
        { id: "imx-s3", label: t("immersion.sections.mirror") },
        { id: "imx-s4", label: t("immersion.sections.decoding") },
      ],
      [t]
  );

  const [showNav, setShowNav] = useState(false);
  const [activeId, setActiveId] = useState(sections[0].id);

  const planchesData = useMemo(() => [
    { id: 1, src: Planche01, title: t("immersion.planches.items.cigares_1.title"), desc: t("immersion.planches.items.cigares_1.desc") },
    { id: 2, src: Planche02, title: t("immersion.planches.items.cigares_2.title"), desc: t("immersion.planches.items.cigares_2.desc") },
    { id: 3, src: Planche03, title: t("immersion.planches.items.cigares_3.title"), desc: t("immersion.planches.items.cigares_3.desc") },
    { id: 4, src: Planche04, title: t("immersion.planches.items.cigares_4.title"), desc: t("immersion.planches.items.cigares_4.desc") },
    { id: 5, src: Planche05, title: t("immersion.planches.items.pyramide_1.title"), desc: t("immersion.planches.items.pyramide_1.desc") },
    { id: 6, src: Planche06, title: t("immersion.planches.items.pyramide_2.title"), desc: t("immersion.planches.items.pyramide_2.desc") },
    { id: 7, src: Planche07, title: t("immersion.planches.items.pyramide_3.title"), desc: t("immersion.planches.items.pyramide_3.desc") },
    { id: 8, src: Planche08, title: t("immersion.planches.items.pyramide_4.title"), desc: t("immersion.planches.items.pyramide_4.desc") },
  ], [t]);

  // --- Logique useEffect (Inchangée) ---
  useEffect(() => {
    const routeToSection = { "/immersion": "imx-s1", "/planches": "imx-s2", "/miroir": "imx-s3", "/decodage": "imx-s4" };
    const targetId = routeToSection[location.pathname] || "imx-s1";
    requestAnimationFrame(() => setActiveId(targetId));
    if (targetId === "imx-s1") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      requestAnimationFrame(() => setShowNav(false));
      return;
    }
    requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "auto", block: "start" });
      setShowNav(true);
    });
  }, [location.pathname]);

  useEffect(() => {
    const hero = document.getElementById("imx-hero");
    if (!hero) return;
    const heroObserver = new IntersectionObserver(([entry]) => setShowNav(!entry.isIntersecting), { threshold: 0.08 });
    heroObserver.observe(hero);
    return () => heroObserver.disconnect();
  }, []);

  useEffect(() => {
    const nodes = sections.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!nodes.length) return;
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length) setActiveId(visible[0].target.id);
    }, { threshold: [0.35, 0.55, 0.75] });
    nodes.forEach((node) => sectionObserver.observe(node));
    return () => sectionObserver.disconnect();
  }, [sections]);

  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll(".imx-reveal"));
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add("visible"); });
    }, { threshold: 0.18 });
    revealNodes.forEach((node) => revealObserver.observe(node));
    return () => revealObserver.disconnect();
  }, []);

  // Les quatre panneaux se lisent comme des chapitres : chacun monte en entrant
  // dans la fenêtre et s'efface en la quittant. Le dernier ne s'efface pas, sinon
  // le bas de page finirait sur du vide.
  // Rien n'est posé en CSS : sans JavaScript, tout reste visible.
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const panels = gsap.utils.toArray(".imx-panel");

        panels.forEach((panel, index) => {
          const shell = panel.querySelector(".imx-shell");
          if (!shell) return;

          gsap.fromTo(
              shell,
              { autoAlpha: 0, y: 56 },
              {
                autoAlpha: 1,
                y: 0,
                ease: "none",
                scrollTrigger: { trigger: panel, start: "top 85%", end: "top 30%", scrub: 0.4 },
              }
          );

          if (index === panels.length - 1) return;

          gsap.to(shell, {
            autoAlpha: 0,
            y: -40,
            ease: "none",
            // Sans ça, la position finale serait appliquée au montage et
            // écraserait l'état initial du fromTo ci-dessus.
            immediateRender: false,
            scrollTrigger: { trigger: panel, start: "bottom 70%", end: "bottom 15%", scrub: 0.4 },
          });
        });

        gsap.set(".planche-thumb-btn", { autoAlpha: 0, y: 36 });
        ScrollTrigger.batch(".planche-thumb-btn", {
          start: "top 88%",
          onEnter: (batch) =>
              gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.07,
                ease: "power2.out",
                overwrite: true,
              }),
        });
      });
    }, root);

    // Les images de la page n'ont pas de dimensions déclarées : les bornes des
    // déclencheurs ne sont fiables qu'une fois la mise en page stabilisée.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      context.revert();
    };
  }, []);

  const handleNavClick = (event, id) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
      <main className="imx-page" aria-label="Parcours immersion" ref={pageRef}>
        <SiteNavbar
            floatOverDark
            backgroundColor="transparent"
            linkColor="rgba(232, 220, 200, 0.9)"
            activeColor="#f5d78e"
            langColor="rgba(232, 220, 200, 0.82)"
            logoOnDark
        />

        <section className="imx-hero" id="imx-hero">
          <h1 className="imx-hero-title">{t("immersion.hero.title")}</h1>
        </section>

        <nav className={`imx-side-nav${showNav ? " is-visible" : ""}`} aria-label="Sommaire immersion">
          <ol className="imx-side-list">
            {sections.map((section, index) => (
                <li key={section.id}>
                  <a
                      href={`#${section.id}`}
                      className={`imx-side-link${activeId === section.id ? " is-active" : ""}`}
                      onClick={(event) => handleNavClick(event, section.id)}
                      aria-current={activeId === section.id ? "true" : undefined}
                      aria-label={section.label}
                      data-label={section.label}
                  >
                    <span className="imx-side-num" aria-hidden="true">{index + 1}</span>
                    {/* Visible seulement dans la barre basse mobile, où un simple
                        numéro ne dirait rien. L'infobulle desktop reste sur data-label. */}
                    <span className="imx-side-label" aria-hidden="true">{section.label}</span>
                  </a>
                </li>
            ))}
          </ol>
          <span className="imx-side-line" aria-hidden="true" />
        </nav>

        {/* SECTION DEVICES */}
        <section className="imx-panel imx-panel--devices" id="imx-s1">
          <div className="imx-shell">
            <div className="imx-intro-bridge imx-reveal">
              <p>{t("immersion.hero.bridge")}</p>
            </div>

            <h2 className="imx-panel-title imx-reveal">{t("immersion.sections.devices")}</h2>

            <div className="imx-vr-layout imx-reveal">
              <div className="imx-vr-copy">
                <h2 className="imx-vr-kicker">{t("immersion.vr_experience.kicker")}</h2>

                <div className="imx-vr-block">
                  <h3>{t("immersion.vr_experience.concept.title")}</h3>
                  <p>{t("immersion.vr_experience.concept.text")}</p>
                </div>

                <div className="imx-vr-block">
                  <h3>{t("immersion.vr_experience.switch.title")}</h3>
                  <p>{t("immersion.vr_experience.switch.text")}</p>
                </div>

                <div className="imx-vr-block">
                  <h3>{t("immersion.vr_experience.value.title")}</h3>
                  <p>{t("immersion.vr_experience.value.text")}</p>
                </div>
              </div>

              <div className="imx-vr-visual" aria-hidden="true">
                <div className="imx-headset-orb">
                  <img src={CasqueVr} alt="VR Headset" className="imx-headset-image" />
                </div>
              </div>
            </div>

            <div className="imx-comparison imx-reveal">
              <article className="imx-card">
                <h4>{t("immersion.vr_experience.without_vr")}</h4>
                <div className="imx-media-placeholder imx-media-placeholder--card">
                  <img src={SansVr} alt="Without VR" className="imx-headset-image imx-headset-image--sans-vr" />
                </div>
              </article>
              <article className="imx-card">
                <h4>{t("immersion.vr_experience.with_vr")}</h4>
                <div className="imx-media-placeholder imx-media-placeholder--card">
                  <img src={AvecVr} alt="With VR" className="imx-headset-image imx-headset-image--avec-vr" />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION PLANCHES */}
        <section className="imx-panel imx-panel--planches" id="imx-s2">
          <div className="imx-shell">
            <h2 className="imx-panel-title imx-reveal">{t("immersion.planches.title")}</h2>
            <div className="planches-gallery">
              {planchesData.map((planche) => (
                  <button
                      key={planche.id}
                      type="button"
                      className="planche-thumb-btn"
                      onClick={() => setSelectedPlanche(planche)}
                  >
                    <img src={planche.src} alt={planche.title} loading="lazy" decoding="async" />
                    <span className="planche-thumb-overlay" aria-hidden="true">
                      <span className="planche-thumb-overlay-title">{planche.title}</span>
                      <svg
                          className="planche-thumb-overlay-arrow"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                      >
                        <path d="M7 17 17 7" />
                        <path d="M9 7h8v8" />
                      </svg>
                    </span>
                  </button>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION MIROIR */}
        <section className="imx-panel imx-panel--miroir" id="imx-s3">
          <div className="imx-shell">
            <h2 className="imx-panel-title">{t("immersion.mirror.title")}</h2>
            <img src={Miroir} alt="Fiction vs Reality" className="imx-miroir-image" />
            <div className="imx-text-columns">
              <article>
                <h3>{t("immersion.mirror.col1_title")}</h3>
                <p>{t("immersion.mirror.col1_text")}</p>
              </article>
              <article>
                <h3>{t("immersion.mirror.col2_title")}</h3>
                <p>{t("immersion.mirror.col2_text")}</p>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION DECODAGE */}
        <section className="imx-panel imx-panel--decodage" id="imx-s4">
          <div className="imx-shell">
            <h2 className="imx-panel-title">{t("immersion.decoding.title")}</h2>

            <div className="imx-decodage-row">
              <article className="imx-decodage-copy">
                <h3>{t("immersion.decoding.cigares_title")}</h3>
                <p>{t("immersion.decoding.cigares_text")}</p>
              </article>
              <div className="media-bd">
                <img src={TintinPharaon} alt={t("immersion.a11y.pharaonAlt")} />
              </div>
            </div>

            <div className="imx-decodage-row imx-decodage-row--reverse">
              <div className="media-bd">
                <img src={TintinCongo} alt={t("immersion.a11y.congoAlt")} />
              </div>
              <article className="imx-decodage-copy">
                <h3>{t("immersion.decoding.congo_title")}</h3>
                <p>{t("immersion.decoding.congo_text")}</p>
              </article>
            </div>
          </div>
        </section>

        {/* MODALE */}
        {selectedPlanche && (
            <div className="imx-lightbox-overlay" onClick={closeLightbox}>
              <div
                  className="imx-lightbox-content"
                  onClick={(e) => e.stopPropagation()}
                  ref={lightboxRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label={t("immersion.a11y.lightbox")}
                  tabIndex={-1}
              >
                <button
                    className="imx-lightbox-close"
                    onClick={closeLightbox}
                    aria-label={t("immersion.a11y.close")}
                >
                  <span aria-hidden="true">✕</span>
                </button>
                <figure className="imx-lightbox-figure">
                  <div className="imx-lightbox-img-wrapper">
                    <img src={selectedPlanche.src} alt={selectedPlanche.title} />
                  </div>
                  <figcaption className="imx-lightbox-text">
                    <h3>{selectedPlanche.title}</h3>
                    <p>{selectedPlanche.desc}</p>
                  </figcaption>
                </figure>
              </div>
            </div>
        )}
      </main>
  );
}