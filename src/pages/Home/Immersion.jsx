import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import "../../styles/section.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import AvecVr from "../../assets/image/avec-vr.png";
import SansVr from "../../assets/image/sans-vr.png";
import Planche01 from "../../assets/image/planches/planche-01.png";
import Planche02 from "../../assets/image/planches/planche-02.png";
import Planche03 from "../../assets/image/planches/planche-03.png";
import Planche04 from "../../assets/image/planches/planche-04.png";
import Planche05 from "../../assets/image/planches/planche-05.png";
import Planche06 from "../../assets/image/planches/planche-06.png";
import Planche07 from "../../assets/image/planches/planche-07.png";
import Planche08 from "../../assets/image/planches/planche-08.png";
import TintinCongo from "../../assets/image/tintin-congo.png";
import TintinPharaon from "../../assets/image/tintin-pharaon.png";
import Miroir from "../../assets/image/miroir.png";
import CasqueVr from "../../assets/image/apple-vision-pro.png";

export default function Immersion() {
  const location = useLocation();
  const [selectedPlanche, setSelectedPlanche] = useState(null);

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

  const planchesData = [
    {
      id: 1,
      src: Planche01,
      title: "Les Cigares du Pharaon",
      desc: "Tintin et Milou découvrent le mystérieux symbole de Kih-Oskh sur des cigares, point de départ d'une aventure haletante à travers l'Orient."
    },
    {
      id: 2,
      src: Planche02,
      title: "Les Cigares du Pharaon",
      desc: "Après un crash spectaculaire en avion, Tintin se retrouve au cœur de la jungle, illustrant parfaitement la maîtrise de la 'ligne claire' d'Hergé."
    },
    {
      id: 3,
      src: Planche03,
      title: "Les Cigares du Pharaon",
      desc: "Une séquence dynamique montrant Tintin aux prises avec des ennemis dans un hôpital psychiatrique, mêlant suspense et humour visuel."
    },
    {
      id: 4,
      src: Planche04,
      title: "Les Cigares du Pharaon",
      desc: "Poursuite effrénée à travers les fourrés où Milou seconde son maître avec courage, une planche riche en mouvement et en décors naturels."
    },
    {
      id: 5,
      src: Planche05,
      title: "Le Mystère de la Grande Pyramide",
      desc: "Blake et Mortimer explorent les bas-fonds du Caire, entre complots archéologiques et ambiance nocturne mystérieuse signée Edgar P. Jacobs."
    },
    {
      id: 6,
      src: Planche06,
      title: "Le Mystère de la Grande Pyramide",
      desc: "Une confrontation tendue dans un entrepôt où le Capitaine Blake fait face au redoutable Olrik, soulignant le réalisme détaillé des décors."
    },
    {
      id: 7,
      src: Planche07,
      title: "Le Mystère de la Grande Pyramide",
      desc: "Une planche iconique dominée par la majesté de la pyramide de Khéops, capturant l'immensité du désert et la quête des secrets enfouis."
    },
    {
      id: 8,
      src: Planche08,
      title: "Le Mystère de la Grande Pyramide",
      desc: "L'enquête s'intensifie sous le soleil brûlant de l'Égypte, entre interrogatoires et découvertes archéologiques majeures au pied des monuments."
    },
  ];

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
        <h1 className="imx-hero-title">L'IMMERSION</h1>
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
            <p>Franchissez la ligne claire pour explorer l'envers du décor.</p>
          </div>

          <h2 className="imx-panel-title imx-reveal">Les dispositifs de l'agence</h2>

          <div className="imx-vr-layout imx-reveal">
            <div className="imx-vr-copy">
              <h2 className="imx-vr-kicker">L'EXPERIENCE VR : "LE MYTHE A L'EPREUVE DU RÉEL"</h2>

              <div className="imx-vr-block">
                <h3>Le concept</h3>
                <p>
                  Équipé d'un casque, le visiteur commence l'aventure dans une case mythique puis poursuit
                  l'exploration dans une numérisation 3D inspirée d'un site archéologique réel.
                </p>
              </div>

              <div className="imx-vr-block">
                <h3>L'effet de bascule</h3>
                <p>
                  D'un simple clic sur la manette, le décor de ligne claire se transforme en espace
                  historisé. Le passage souligne l'écart entre fiction et réalite scientifique.
                </p>
              </div>

              <div className="imx-vr-block">
                <h3>La valeur ajoutée</h3>
                <p>
                  En confrontant les couloirs dessines et les donnees documentées, l'experience replace
                  l'imaginaire dans un contexte culturel plus juste.
                </p>
              </div>
            </div>

            <div className="imx-vr-visual" aria-hidden="true">
              <div className="imx-headset-orb">
                <img src={CasqueVr} alt="Image du casque de réalité virtuelle Apple Vision Pro" className="imx-headset-image" />
              </div>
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
        <div className="imx-shell">
          <h2 className="imx-panel-title imx-reveal">LES PLANCHES</h2>
          <div className="planches-gallery">
            {planchesData.map((planche, index) => (
              <button
                key={planche.id}
                className="planche-thumb-btn imx-reveal"
                style={{ transitionDelay: `${index * 0.1}s` }}
                onClick={() => setSelectedPlanche(planche)}
                aria-label={`Agrandir la planche ${planche.title}`}
              >
                <img src={planche.src} alt={`Planche de ${planche.title}`} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="imx-panel imx-panel--miroir" id="imx-s3" aria-label="Section le miroir">
        <div className="imx-shell imx-reveal">
          <h2 className="imx-panel-title">LE MIROIR</h2>

          <img src={Miroir} alt="Image de la comparaison entre la réalité et la fiction" className="imx-miroir-image" />

          <div className="imx-text-columns">
            <article>
              <h3>Franchissez la ligne claire pour explorer l'envers du décor</h3>
              <p>
                Ici, la précision du dessin affronte la rigueur de la science. Si Herge et Jacobs ont copié les temples
                au millimètre pres, leur récit tord souvent la réalite. Tandis que Tintin et Mortimer s'aventurent
                dans une Egypte de fantasmes, l'archéologie réelle se heurte au temps long.
              </p>
            </article>
            <article>
              <h3>Le « cliché » sous la loupe</h3>
              <p>
                Nous passons les bulles au révélateur: comment les fantasmes coloniaux de l'époque se sont glissés
                dans l'aventure. L'exposition décode ces biais sans les censurer, pour comprendre comment s'est forgé
                notre imaginaire collectif.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="imx-panel imx-panel--decodage" id="imx-s4" aria-label="Section le decodage">
        <div className="imx-shell imx-reveal">
          <h2 className="imx-panel-title">LE DÉCODAGE</h2>

          <div className="imx-decodage-row">
            <article className="imx-decodage-copy">
              <h3>Tintin et les Cigares du Pharaon</h3>
              <p>
                Cette aventure de 1932-1934 illustre un orientalisme colonial typique. L'Égypte sert de simple décor exotique aux aventures d'un héros blanc, tandis que les Égyptiens sont réduits à des rôles secondaires stéréotypés : serviteurs, marchands malhonnêtes ou figurants dans leur propre pays. Le regard occidental domine, transformant une civilisation millénaire en mystère pittoresque. Cette vision paternaliste reflète l'appropriation culturelle de l'époque, où les cultures non-européennes étaient observées sans profondeur ni respect véritable de leur complexité.
              </p>
            </article>
            <div className="media-bd">
              <img src={TintinPharaon} alt="Tintin et les Cigares du Pharaon" />
            </div>
          </div>

          <div className="imx-decodage-row imx-decodage-row--reverse">
            <div className="media-bd">
              <img src={TintinCongo} alt="Tintin au Congo" />

            </div>
            <article className="imx-decodage-copy">
              <h3>Tintin au Congo</h3>
              <p>
                Publié en 1930-1931, cet album reste le plus controversé de la série. Les Congolais y sont caricaturés avec des traits exagérés et systématiquement infantilisés, parlant un français approximatif et apparaissant comme naïfs et superstitieux. Tintin incarne le "bon blanc civilisateur", reflétant la propagande coloniale belge. Les Africains sont déshumanisés, réduits à des serviteurs sans individualité propre. Cette représentation véhicule des stéréotypes racistes profondément nocifs qui ont normalisé la hiérarchie raciale coloniale et justifié l'exploitation brutale du Congo.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* MODALE POUR PLANCHES */}
      {selectedPlanche && (
        <div className="imx-lightbox-overlay" onClick={() => setSelectedPlanche(null)}>
          <div className="imx-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="imx-lightbox-close" onClick={() => setSelectedPlanche(null)}>✕</button>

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