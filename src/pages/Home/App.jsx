import { lazy, Suspense, useRef, useState } from "react";
import { Link } from "react-router";
import "../../styles/homepage.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import { useTranslation } from "react-i18next";
import PetitPalais from "../../assets/image/petit-palais.webp";

// Le hero tire tout Three.js (~1 Mo). En import statique il partait dans le chunk
// d'entrée, donc chargé même pour aller à la billetterie. En lazy, il a son chunk.
const HomeHero = lazy(() => import("./3d/hero"));

// Servi depuis public/ : 10 Mo n'ont rien à faire dans le graphe d'assets du bundle.
const PODCAST_SRC = "/podcast/between-the-lines.mp3";

// Provisoire : l'affiche du teaser sert de jaquette faute de visuel dédié.
const PODCAST_ARTWORK = "/trailer/teaser_poster.webp";

function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const total = Math.floor(seconds);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

const themeItems = [
    {
        label: "immersion",
        to: "/immersion",
        image: "/assets/img/sommaire/immersion.webp",
        rotate: "2deg"
    },
    {
        label: "planche",
        to: "/planches",
        image: "/assets/img/sommaire/planches.webp",
        rotate: "-1.5deg"
    },
    {
        label: "miroir",
        to: "/miroir",
        image: "/assets/img/sommaire/miroir.webp",
        rotate: "1deg"
    },
    {
        label: "décodage",
        to: "/decodage",
        image: "/assets/img/sommaire/decodage.webp",
        rotate: "-2deg"
    }
];

const Home = () => {
    const { t } = useTranslation();
    const [hoveredItem, setHoveredItem] = useState(null);
    
    // États distincts pour éviter les conflits
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const [audioTime, setAudioTime] = useState(0);
    const [audioDuration, setAudioDuration] = useState(0);

    const videoRef = useRef(null);
    const audioRef = useRef(null);

    const activeItem = hoveredItem || themeItems[0];
    const hasAudioDuration = Number.isFinite(audioDuration) && audioDuration > 0;

    const handleVideoPlay = () => {
        if (videoRef.current) {
            videoRef.current.play();
            setIsVideoPlaying(true);
        }
    };

    // isAudioPlaying est piloté par les évènements play/pause de l'élément et non
    // par le clic : la lecture peut échouer (autoplay refusé, réseau) et l'audio
    // peut aussi être arrêté depuis les contrôles média du système.
    const toggleAudio = () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (audio.paused) {
            audio.play().catch(() => setIsAudioPlaying(false));
        } else {
            audio.pause();
        }
    };

    const seekAudio = (event) => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.currentTime = Number(event.target.value);
        setAudioTime(audio.currentTime);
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
                floatOverDark
                pinnedHeroSelector=".hp-scene-pin"
                backgroundColor="transparent"
                linkColor="#eee"
                // Sans cette prop, le lien actif retombait sur le noir par défaut,
                // illisible sur les zones sombres du hero.
                activeColor="#f5d78e"
                langColor="#eee"
                logoOnDark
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
                        {/* Les quatre planches sont empilées dans la même cellule de
                            grille et ne varient que par leur opacité : monter une seule
                            image et la remplacer coupait le fondu net à chaque survol. */}
                        <figure className="hp-comic-spotlight">
                            {themeItems.map((item) => (
                                <div
                                    key={item.label}
                                    className={`hp-comic-slide${item.label === activeItem.label ? " is-visible" : ""}`}
                                    style={{ "--theme-rotate": item.rotate }}
                                >
                                    {/* Ambilight : une copie floutée de la planche, sous la
                                        nette. Le flou étale ses propres couleurs en halo, qui
                                        s'adapte donc à chaque image sans extraction. Décorative. */}
                                    <img
                                        src={item.image}
                                        alt=""
                                        aria-hidden="true"
                                        loading="lazy"
                                        decoding="async"
                                        className="hp-comic-glow"
                                    />
                                    <img
                                        src={item.image}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        className="hp-comic-image"
                                    />
                                </div>
                            ))}
                        </figure>

                        <div className="hp-theme-col">
                            <p className="hp-theme-kicker">{t("homepage.themesLabel")}</p>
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
                                                <span className="hp-theme-name">{t(`homepage.${item.label}`)}</span>
                                                {/* Le texte du lien porte le sens ; la flèche n'est qu'un
                                                    indice d'action, invisible aux technologies d'assistance. */}
                                                <svg className="hp-theme-arrow" width="26" height="12" viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                    <path d="M1 6h23M19 1l5 5-5 5" />
                                                </svg>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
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
                        <figure className="hp-podcast-card">
                            <img
                                className="hp-podcast-artwork"
                                src={PODCAST_ARTWORK}
                                alt=""
                                loading="lazy"
                                decoding="async"
                            />

                            <figcaption className="hp-podcast-meta">
                                <span className="hp-podcast-kicker">{t("homepage.podcastKicker")}</span>
                                <span className="hp-podcast-title">{t("homepage.podcastEpisode")}</span>
                            </figcaption>

                            <div className="hp-podcast-controls">
                                <span className="hp-podcast-time">{hasAudioDuration ? formatTime(audioTime) : "--:--"}</span>

                                {/* Le lecteur natif est masqué : sans cette glissière on
                                    perdrait toute navigation dans une piste de 40 minutes.
                                    Tant que les métadonnées ne sont pas arrivées, la durée
                                    est inconnue : un max à 0 en ferait un contrôle mort. */}
                                <input
                                    type="range"
                                    className="hp-podcast-seek"
                                    min={0}
                                    max={hasAudioDuration ? audioDuration : 1}
                                    step={1}
                                    value={audioTime}
                                    onChange={seekAudio}
                                    disabled={!hasAudioDuration}
                                    aria-label={t("homepage.podcastSeek")}
                                    aria-valuetext={`${formatTime(audioTime)} / ${formatTime(audioDuration)}`}
                                />

                                <span className="hp-podcast-time">{formatTime(audioDuration)}</span>


                                <button
                                    type="button"
                                    className={`hp-podcast-play ${isAudioPlaying ? "is-playing" : ""}`}
                                    onClick={toggleAudio}
                                    aria-label={isAudioPlaying ? t("homepage.podcastPause") : t("homepage.podcastPlay")}
                                >
                                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                        {isAudioPlaying ? (
                                            <path d="M8 5h3v14H8zm5 0h3v14h-3z" fill="currentColor" />
                                        ) : (
                                            <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                                        )}
                                    </svg>
                                </button>
                            </div>

                            <audio
                                ref={audioRef}
                                src={PODCAST_SRC}
                                preload="metadata"
                                onPlay={() => setIsAudioPlaying(true)}
                                onPause={() => setIsAudioPlaying(false)}
                                onEnded={() => setIsAudioPlaying(false)}
                                onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
                                onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
                            />
                        </figure>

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