import { lazy, Suspense, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/homepage.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import { useTranslation } from "react-i18next";
import PetitPalais from "../../assets/image/petit-palais.webp";

// Le hero tire tout Three.js (~1 Mo). En import statique il partait dans le chunk
// d'entrée, donc chargé même pour aller à la billetterie. En lazy, il a son chunk.
const HomeHero = lazy(() => import("./3d/hero"));

// Servi depuis public/ : 10 Mo n'ont rien à faire dans le graphe d'assets du bundle.
const PODCAST_SRC = "/podcast/between-the-lines.mp3";

const themeItems = [
    {
        label: "immersion",
        to: "/immersion",
        image: "/assets/img/sommaire/immersion.webp",
        themeClass: "theme-immersion",
        shadow: "rgba(0, 180, 216, 0.6)",
        rotate: "2deg"
    },
    {
        label: "planche",
        to: "/planches",
        image: "/assets/img/sommaire/planches.webp",
        themeClass: "theme-planches",
        shadow: "rgba(255, 159, 28, 0.5)",
        rotate: "-1.5deg"
    },
    {
        label: "miroir",
        to: "/miroir",
        image: "/assets/img/sommaire/miroir.webp",
        themeClass: "theme-miroir",
        shadow: "rgba(189, 178, 255, 0.6)",
        rotate: "1deg"
    },
    {
        label: "décodage",
        to: "/decodage",
        image: "/assets/img/sommaire/decodage.webp",
        themeClass: "theme-decodage",
        shadow: "rgba(202, 255, 191, 0.5)",
        rotate: "-2deg"
    }
];

const Home = () => {
    const { t } = useTranslation();
    const [hoveredItem, setHoveredItem] = useState(null);
    
    // États distincts pour éviter les conflits
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);

    const videoRef = useRef(null);
    const audioRef = useRef(null);

    const activeItem = hoveredItem || themeItems[0];

    const handleVideoPlay = () => {
        if (videoRef.current) {
            videoRef.current.play();
            setIsVideoPlaying(true);
        }
    };

    const toggleAudio = () => {
        if (!audioRef.current) return;
        if (isAudioPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsAudioPlaying(!isAudioPlaying);
    };

    const getStatusKey = () => {
        const now = new Date();
        const day = now.getDay();
        const hour = now.getHours();
        if (day === 0) return "homepage.closedToday";
        if (hour < 9) return "homepage.openFrom";
        if (hour < 18) return "homepage.openTo";
        return "homepage.openTomorrow";
    };

    const dotColor = () => {
        return getStatusKey() === "homepage.openTo" ? "#4caf50" : "#f44336";
    };

    const heroContent = (
        <>
            <section className="hp-hero">
                <div className="hp-hero-copy">
                    <h1 className="hp-hero-title">{t("homepage.title")}</h1>
                    <p className="hp-hero-subtitle">{t("homepage.slogan")}</p>
                </div>
            </section>

            <footer className="hp-footer">
                <div className="hp-open-bar">
                    <div className="hp-dot-container">
                        <span className="hp-open-dot" style={{ backgroundColor: dotColor() }} />
                        <span className="hp-open-text">{t(getStatusKey())}</span>
                    </div>
                    <Link to="/billetterie" className="hp-cta">{t("homepage.ticketing")}</Link>
                </div>
            </footer>
        </>
    );

    return (
        <div className="hp-root">
            <SiteNavbar
                className="hp-nav homepage"
                backgroundColor="transparent"
                linkColor="#eee"
                // Sans cette prop, le lien actif retombait sur le noir par défaut,
                // illisible sur les zones sombres du hero.
                activeColor="#f5d78e"
                langColor="#eee"
            />

            {/* Le fallback reprend la structure du hero sans le canvas : le titre et
                le CTA s'affichent sans attendre le chargement de Three.js. */}
            <Suspense
                fallback={
                    <div className="hp-scene-pin">
                        <div className="hp-scene-placeholder" aria-hidden="true" />
                        <div className="hp-hero-overlay">{heroContent}</div>
                    </div>
                }
            >
                <HomeHero>{heroContent}</HomeHero>
            </Suspense>

            <section className="hp-extended">
                <div className="hp-extended-shell">
                    <h2 className="hp-extended-title">{t("homepage.subtitle")}</h2>
                    <p className="hp-extended-intro">{t("homepage.description")}</p>

                    <div className="hp-extended-row hp-extended-row--themes">
                        <figure
                            className={`hp-comic-spotlight ${activeItem.themeClass}`}
                            style={{
                                "--theme-shadow": activeItem.shadow,
                                "--theme-rotate": activeItem.rotate
                            }}
                        >
                            <img src={activeItem.image} alt="" key={activeItem.image} />
                        </figure>

                        <ol className="hp-theme-list">
                            {themeItems.map((item, index) => {
                                const isCurrent = activeItem.label === item.label;
                                const isOtherHovered = hoveredItem && hoveredItem.label !== item.label;

                                return (
                                    <li key={item.label}>
                                        <Link
                                            to={item.to}
                                            className={`hp-theme-item ${isOtherHovered ? 'is-dimmed' : ''} ${isCurrent ? 'is-active' : ''}`}
                                            onMouseEnter={() => setHoveredItem(item)}
                                            onMouseLeave={() => setHoveredItem(null)}
                                        >
                                            <span className="hp-theme-index">{index + 1}</span>
                                            <span>{t(`homepage.${item.label}`)}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>

                    <div className="hp-extended-row hp-extended-row--trailer">
                        <p className="hp-extended-copy">{t("homepage.trailerText")}</p>
                        <div className="hp-trailer-card">
                            <video
                                ref={videoRef}
                                className="hp-trailer-video"
                                playsInline
                                // 50 Mo de vidéo derrière un bouton de lecture : on ne
                                // télécharge rien tant que l'utilisateur ne clique pas.
                                preload="none"
                                poster="/trailer/teaser_poster.webp"
                                controls={isVideoPlaying}
                                onPause={() => setIsVideoPlaying(false)}
                                onEnded={() => setIsVideoPlaying(false)}
                            >
                                <source src="/trailer/teaser_sia_web.webm" type="video/webm" />
                                <source src="/trailer/teaser_sia_web.mp4" type="video/mp4" />
                            </video>
                            {!isVideoPlaying && (
                                <button className="hp-trailer-overlay" onClick={handleVideoPlay}>
                                    <span className="hp-trailer-play" />
                                    <span className="hp-trailer-label">{t("homepage.trailerLabel") || "Trailer"}</span>
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="hp-extended-row hp-extended-row--podcast">
                        <div className="hp-podcast-player-container">
                            <button
                                className={`hp-podcast-play ${isAudioPlaying ? "is-playing" : ""}`}
                                onClick={toggleAudio}
                                aria-label={isAudioPlaying ? "Pause podcast" : "Play podcast"}
                            />
                            <audio
                                ref={audioRef}
                                src={PODCAST_SRC}
                                preload="none"
                                className="hp-audio-element"
                                onPlay={() => setIsAudioPlaying(true)}
                                onPause={() => setIsAudioPlaying(false)}
                                onEnded={() => setIsAudioPlaying(false)}
                            />
                            <span className="hp-podcast-label">Between the Lines</span>
                        </div>
                        <div className="hp-extended-podcast">
                            <p>{t("homepage.podcast")}</p>
                        </div>
                    </div>

                    <div className="hp-extended-row hp-extended-row--location">
                        <h2 className="hp-extended-title">{t("homepage.locationTitle") || "Où nous trouver"}</h2>
                        <div className="hp-location-card">
                            <div className="hp-location-content">
                                <h3 className="hp-location-title">{t("homepage.informationTitle") || "Informations Pratiques"}</h3>
                                <p className="hp-location-venue"><strong>Petit Palais</strong>, Paris</p>
                                <p className="hp-location-address">Avenue Winston Churchill, 75008 Paris</p>
                                <h4 className="hp-transport-title">{t("homepage.transportTitle") || "Accès & Transports"}</h4>
                                <ul className="hp-transport-list">
                                    <li><strong>Métro :</strong> <span>Lignes 1 et 13 (Champs-Élysées - Clemenceau)<br />Ligne 9 (Franklin D. Roosevelt)</span></li>
                                    <li><strong>RER :</strong> <span>Ligne C (Invalides)</span></li>
                                    <li><strong>Bus :</strong> <span>28, 42, 72, 73, 83, 93</span></li>
                                </ul>
                            </div>
                            <div className="hp-location-visual">
                                <div className="hp-map-placeholder">
                                    <img src={PetitPalais} alt="Petit Palais" className="hp-location-image" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;