import React, { useRef, useState } from "react";
import { Link } from "react-router"; // (ou "react-router-dom" selon ta version)
import "../../styles/homepage.css";
import caseBdAccueilImg from "../../assets/image/case-bd-accueil.png";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import Podcast from "../../assets/podcast.mp3";

const themeItems = [
  { label: "L'immersion", to: "/immersion" },
  { label: "Les planches", to: "/planches" },
  { label: "Le miroir", to: "/miroir" },
  { label: "Le décodage", to: "/decodage" },
];

export default function Home() {
  // Déplacement de la logique du podcast directement dans le composant Home
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const toggleAudio = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  return (
    <div className="hp-root">
      {/* === Placeholder scène 3D (sera remplacé par Three.js) === */}
      <div className="hp-scene-placeholder" aria-hidden="true">
        <span className="hp-scene-hint">Scène 3D · à intégrer</span>
      </div>

      {/* === Décoration sparkle === */}
      <span className="hp-sparkle" aria-hidden="true" />

      {/* === Barre de navigation === */}
      <SiteNavbar
        className="hp-nav homepage"
        backgroundColor="transparent"
        linkColor="#111"
        activeColor="#111"
        langColor="#111"
      />

      {/* === Contenu héro === */}
      <section className="hp-hero" aria-label="Présentation de l'exposition">
        <div className="hp-hero-copy">
          <h1 className="hp-hero-title">SIA&nbsp;: ENTRE DEUX RIVES</h1>
          <p className="hp-hero-subtitle">Visions d'Orient et regards d'Occident.</p>
        </div>
      </section>

      {/* === Barre d'ouverture === */}
      <footer className="hp-footer">
        <div className="hp-open-bar">
          <span className="hp-open-dot" aria-hidden="true" />
          <span className="hp-open-text">Ouvert aujourd'hui de 9h30 à 18h00</span>
          <Link to="/billetterie" className="hp-cta">
            BILLETTERIE
          </Link>
        </div>
      </footer>

      <section className="hp-extended" aria-label="Suite de la page d'accueil">
        <div className="hp-extended-shell">
          <h2 className="hp-extended-title">RETROUVEZ VOS BD COMME VOUS NE LES AVEZ JAMAIS CONNUES</h2>
          <p className="hp-extended-intro">
            <strong>Bienvenue dans SIA</strong>
            <br />
            Ici, votre perception peut évoluer à travers de nouveaux récits. Notre exposition a pour objectif de
            revisiter certaines BD classiques comme Blake et Mortimer ou Tintin et de questionner les visions très
            occidentales qu'elles véhiculaient à l'époque. Nous sommes ici pour raconter ces histoires autrement,
            en donnant une voix et un point de vue différents, pour offrir une lecture plus inclusive et nuancée des
            récits que nous aimons.
          </p>

          <div className="hp-extended-row hp-extended-row--themes">
            <figure className="hp-comic-spotlight">
              <img src={caseBdAccueilImg} alt="Case de bande dessinee mise en avant" />
            </figure>

            <ol className="hp-theme-list" aria-label="Parcours en cinq étapes">
              {themeItems.map((item, index) => (
                <li key={item.label}>
                  <Link to={item.to} className="hp-theme-item" aria-label={`Aller vers ${item.label}`}>
                    <span className="hp-theme-index">{index + 1}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <div className="hp-extended-row hp-extended-row--trailer">
            <p className="hp-extended-copy">
              L'exposition propose une relecture analytique des classiques de la bande dessinée
              (Tintin : Les Cigares du Pharaon, Blake &amp; Mortimer : Le Mystère de la Grande Pyramide)
              en confrontant l'imaginaire des auteurs aux réalités culturelles et archéologiques.
            </p>

            <a href="/experience" className="hp-trailer-card" aria-label="Voir le trailer de l'exposition">
              <span className="hp-trailer-play" aria-hidden="true" />
              <span className="hp-trailer-label">TRAILER VIDÉO : NOM DU TRAILER</span>
            </a>
          </div>

          {/* SECTION PODCAST (Désormais bien intégrée avec le < manquant) */}
          <div className="hp-extended-row hp-extended-row--podcast">
            {/* PLAYER GAUCHE */}
            <div className="hp-podcast-player-container">
              {/* BOUTON PLAY */}
              <button
                className={`hp-podcast-play ${isPlaying ? "is-playing" : ""}`}
                onClick={toggleAudio}
                aria-label={isPlaying ? "Pause podcast" : "Play podcast"}
              />

              {/* AUDIO */}
              <audio
                ref={audioRef}
                src={Podcast}
                className="hp-audio-element"
                controls
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              />

              {/* LABEL */}
              <span className="hp-podcast-label">Between the Lines</span>
            </div>

            {/* TEXTE DROITE */}
            <div className="hp-extended-podcast">
              <p>
                Notre équipe a également réalisé un podcast en anglais pour accompagner l'exposition, afin de vous
                permettre d'en apprendre davantage sur les thématiques abordées.
              </p>
            </div>
          </div>
          
        </div>
      </section>
    </div>
  );
}