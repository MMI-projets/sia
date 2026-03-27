import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import "../../styles/section.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import AvecVr from "../../assets/image/avec-vr.png";
import SansVr from "../../assets/image/sans-vr.png";
import Planche01 from "../../assets/image/planches/planche01.png";
import Planche02 from "../../assets/image/planches/planche02.png";
import Planche03 from "../../assets/image/planches/planche03.png";
import Planche04 from "../../assets/image/planches/planche04.png";
import Planche05 from "../../assets/image/planches/planche05.png";
import Planche06 from "../../assets/image/planches/planche06.png";
import Planche07 from "../../assets/image/planches/planche07.png";
import Planche08 from "../../assets/image/planches/planche08.png";
import Planche09 from "../../assets/image/planches/planche09.png";
import Planche10 from "../../assets/image/planches/planche10.png";
import Planche11 from "../../assets/image/planches/planche11.png";


export default function Immersion() {
  const location = useLocation();
  const sections = useMemo(
    () => [
      { id: "imx-s1", label: "Les dispositifs de l'agence" },
      { id: "imx-s2", label: "Les planches" },
      { id: "imx-s3", label: "Le miroir" },
      { id: "imx-s4", label: "Le decodage" },
    ],
    []
  );

  const [showNav, setShowNav] = useState(false);
  const [activeId, setActiveId] = useState(sections[0].id);

  useEffect(() => {
    const routeToSection = {
      "/immersion": "imx-s1",
      "/planches": "imx-s2",
      "/miroir": "imx-s3",
      "/decodage": "imx-s4",
    };

    const targetId = routeToSection[location.pathname] || "imx-s1";
    requestAnimationFrame(() => {
      setActiveId(targetId);
    });

    if (targetId === "imx-s1") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      requestAnimationFrame(() => {
        setShowNav(false);
      });
      return;
    }

    requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "auto", block: "start" });
      setShowNav(true);
    });
  }, [location.pathname]);

  useEffect(() => {
    const hero = document.getElementById("imx-hero");
    if (!hero) {
      return undefined;
    }

    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        setShowNav(!entry.isIntersecting);
      },
      { threshold: 0.08 }
    );

    heroObserver.observe(hero);
    return () => heroObserver.disconnect();
  }, []);

  useEffect(() => {
    const nodes = sections
      .map((section) => document.getElementById(section.id))
      .filter(Boolean);

    if (!nodes.length) {
      return undefined;
    }

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (!visibleEntries.length) {
          return;
        }

        setActiveId(visibleEntries[0].target.id);
      },
      { threshold: [0.35, 0.55, 0.75] }
    );

    nodes.forEach((node) => sectionObserver.observe(node));
    return () => sectionObserver.disconnect();
  }, [sections]);

  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll(".imx-reveal"));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.18 }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
    return () => revealObserver.disconnect();
  }, []);

  const handleNavClick = (event, id) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="imx-page" aria-label="Parcours immersion">
      <SiteNavbar
        className="imx-navbar"
        backgroundColor="transparent"
        linkColor="rgba(232, 220, 200, 0.9)"
        activeColor="#f5d78e"
        langColor="rgba(232, 220, 200, 0.82)"
        logoOnDark
      />

      <section className="imx-hero" id="imx-hero" aria-label="Introduction immersion">
        <h1 className="imx-hero-title">L&apos;IMMERSION</h1>
      </section>

      <nav className={`imx-side-nav${showNav ? " is-visible" : ""}`} aria-label="Sommaire immersion">
        <ol className="imx-side-list">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={`imx-side-link${activeId === section.id ? " is-active" : ""}`}
                onClick={(event) => handleNavClick(event, section.id)}
                aria-label={`Aller a la section ${section.label}`}
                data-label={section.label}
                title={section.label}
              >
                {index + 1}
              </a>
            </li>
          ))}
        </ol>
        <span className="imx-side-line" aria-hidden="true" />
      </nav>


      <section className="imx-panel imx-panel--devices" id="imx-s1" aria-label="Les dispositifs de l'agence">
        <div className="imx-shell">
          <div className="imx-intro-bridge imx-reveal">
            <p>Franchissez la ligne claire pour explorer l'envers du decor.</p>
          </div>

          <h2 className="imx-panel-title imx-reveal">Les dispositifs de l'agence</h2>

          <div className="imx-vr-layout imx-reveal">
            <div className="imx-vr-copy">
              <p className="imx-vr-kicker">L&apos;EXPERIENCE VR : "LE MYTHE A L'EPREUVE DU REEL"</p>

              <div className="imx-vr-block">
                <h3>Le concept</h3>
                <p>
                  Equipe d&apos;un casque, le visiteur commence l'aventure dans une case mythique puis poursuit
                  l&apos;exploration dans une numerisation 3D inspiree d'un site archeologique reel.
                </p>
              </div>

              <div className="imx-vr-block">
                <h3>L&apos;effet de bascule</h3>
                <p>
                  D&apos;un simple clic sur la manette, le decor de ligne claire se transforme en espace
                  historise. Le passage souligne l&apos;ecart entre fiction et realite scientifique.
                </p>
              </div>

              <div className="imx-vr-block">
                <h3>La valeur ajoutée</h3>
                <p>
                  En confrontant les couloirs dessines et les donnees documentees, l&apos;experience replace
                  l&apos;imaginaire dans un contexte culturel plus juste.
                </p>
              </div>
            </div>

            <div className="imx-vr-visual" aria-hidden="true">
              <div className="imx-headset-orb">
              </div>
              <span className="imx-360">360°</span>
            </div>
          </div>

          <div className="imx-comparison imx-reveal">
            <article className="imx-card">
              <h4>SANS CASQUE VR</h4>
              <div className="imx-media-placeholder imx-media-placeholder--card" role="img" aria-label="Placeholder image sans casque VR">
                <img src={SansVr} alt="Vue sans casque VR" className="imx-headset-image imx-headset-image--sans-vr" />

              </div>
            </article>
            <article className="imx-card">
              <h4>AVEC CASQUE VR</h4>
              <div className="imx-media-placeholder imx-media-placeholder--card" role="img">
                <img src={AvecVr} alt="Vue avec casque VR" className="imx-headset-image imx-headset-image--avec-vr" />

              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="imx-panel imx-panel--planches" id="imx-s2" aria-label="Section les planches">
        <div className="imx-shell imx-reveal">
          <h2 className="imx-panel-title">LES PLANCHES</h2>
          <div className="planches-gallery">
            <img src={Planche01} alt="Planche 1" />
            <img src={Planche02} alt="Planche 2" />
            <img src={Planche03} alt="Planche 3" />
            <img src={Planche04} alt="Planche 4" />
            <img src={Planche05} alt="Planche 5" />
            <img src={Planche06} alt="Planche 6" />
            <img src={Planche07} alt="Planche 7" />
            <img src={Planche08} alt="Planche 8" />
            <img src={Planche09} alt="Planche 9" />
            <img src={Planche10} alt="Planche 10" />
            <img src={Planche11} alt="Planche 11" />
          </div>
        </div>
      </section>

      <section className="imx-panel imx-panel--miroir" id="imx-s3" aria-label="Section le miroir">
        <div className="imx-shell imx-reveal">
          <h2 className="imx-panel-title">LE MIROIR</h2>

          <div className="imx-media-placeholder imx-media-placeholder--hero">
            PLACEHOLDER IMAGE COMPARATIVE
          </div>

          <div className="imx-text-columns">
            <article>
              <h3>Franchissez la ligne claire pour explorer l&apos;envers du decor</h3>
              <p>
                Ici, la precision du dessin affronte la rigueur de la science. Si Herge et Jacobs ont copie les temples
                au millimetre pres, leur recit tord souvent la realite. Tandis que Tintin et Mortimer s&apos;aventurent
                dans une Egypte de fantasmes, l&apos;archeologie reelle se heurte au temps long.
              </p>
            </article>
            <article>
              <h3>Le « cliche » sous la loupe</h3>
              <p>
                Nous passons les bulles au revelateur: comment les fantasmes coloniaux de l&apos;epoque se sont glisses
                dans l&apos;aventure. L&apos;exposition decode ces biais sans les censurer, pour comprendre comment s&apos;est forge
                notre imaginaire collectif.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="imx-panel imx-panel--decodage" id="imx-s4" aria-label="Section le decodage">
        <div className="imx-shell imx-reveal">
          <h2 className="imx-panel-title">LE DECODAGE</h2>

          <div className="imx-decodage-row">
            <article className="imx-decodage-copy">
              <h3>Tintin et les Cigares du Pharaon</h3>
              <p>
                Analyse des signes visuels: cadrage, point de vue et mise en scene de l&apos;Orient dans l&apos;imaginaire
                d&apos;epoque. Chaque case est replacee dans son contexte historique et editorial.
              </p>
            </article>
            <div className="imx-media-placeholder imx-media-placeholder--landscape">PLACEHOLDER CASES PHARAON</div>
          </div>

          <div className="imx-decodage-row imx-decodage-row--reverse">
            <div className="imx-media-placeholder imx-media-placeholder--portrait">PLACEHOLDER CASES CONGO</div>
            <article className="imx-decodage-copy">
              <h3>Tintin au Congo</h3>
              <p>
                Lecture critique des stereotypes et du racisme ordinaire presents dans les planches, avec un travail de
                contextualisation pour comprendre les mecanismes narratifs et iconographiques.
              </p>
            </article>
          </div>
        </div>
      </section>


    </main>
  );
}