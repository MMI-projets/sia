import {useRef, useState} from "react";
import {Link} from "react-router";
import "../../styles/homepage.css";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import HomeHero from "./3d/hero";
import {useTranslation} from "react-i18next";
import Podcast from "../../assets/podcast.mp3";

// Configuration des thèmes avec leurs styles spécifiques
const themeItems = [
    {
        label: "immersion",
        to: "/immersion",
        image: "/assets/img/sommaire/immersion.webp",
        themeClass: "theme-immersion",
        shadow: "rgba(0, 180, 216, 0.6)", // Bleu cyan
        rotate: "2deg"
    },
    {
        label: "planche",
        to: "/planches",
        image: "/assets/img/sommaire/planches.webp",
        themeClass: "theme-planches",
        shadow: "rgba(255, 159, 28, 0.5)", // Orange chaud
        rotate: "-1.5deg"
    },
    {
        label: "miroir",
        to: "/miroir",
        image: "/assets/img/sommaire/miroir.webp",
        themeClass: "theme-miroir",
        shadow: "rgba(189, 178, 255, 0.6)", // Violet/Argent
        rotate: "1deg"
    },
    {
        label: "décodage",
        to: "/decodage",
        image: "/assets/img/sommaire/decodage.webp",
        themeClass: "theme-decodage",
        shadow: "rgba(202, 255, 191, 0.5)", // Vert acide
        rotate: "-2deg"
    }
];

const Home = () => {
    const {t} = useTranslation();
    const [hoveredItem, setHoveredItem] = useState(null);
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Fallback sur le premier item (Immersion)
    const defaultItem = themeItems[0];
    const activeItem = hoveredItem || defaultItem;

    const handlePlay = () => {
        if (!videoRef.current) return;
        videoRef.current.play();
        setIsPlaying(true);
    };

    const openOrClosed = () => {
        const now = new Date();
        const day = now.getDay();
        const hour = now.getHours();
        if (day === 0) return "homepage.closedToday";
        if (hour < 9) return "homepage.openFrom";
        if (hour < 18) return "homepage.openTo";
        return "homepage.openTomorrow";
    };

    const dotColor = () => {
        const status = openOrClosed();
        return status.includes("openTo") ? "#4caf50" : "#f44336";
    };

    const audioRef = useRef(null);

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
            <SiteNavbar
                className="hp-nav homepage"
                backgroundColor="transparent"
                linkColor="#eee"
            />

            <HomeHero>
                <section className="hp-hero">
                    <div className="hp-hero-copy">
                        <h1 className="hp-hero-title">{t("homepage.title")}</h1>
                        <p className="hp-hero-subtitle">{t("homepage.slogan")}</p>
                    </div>
                </section>

                <footer className="hp-footer">
                    <div className="hp-open-bar">
                        <div className="hp-dot-container">
                            <span className="hp-open-dot" style={{backgroundColor: dotColor()}}/>
                            <span className="hp-open-text">{t(openOrClosed())}</span>
                        </div>
                        <Link to="/billetterie" className="hp-cta">{t("homepage.ticketing")}</Link>
                    </div>
                </footer>
            </HomeHero>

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
                            <img
                                src={activeItem.image}
                                alt=""
                                key={activeItem.image} // Déclenche la transition CSS proprement
                            />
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
                                controls={isPlaying}
                                onPause={() => setIsPlaying(false)}
                                onEnded={() => setIsPlaying(false)}
                            >
                                <source src="/trailer/teaser_sia_web.webm" type="video/webm"/>
                                <source src="/trailer/teaser_sia_web.mp4" type="video/mp4"/>
                            </video>
                            {!isPlaying && (
                                <button className="hp-trailer-overlay" onClick={handlePlay}>
                                    <span className="hp-trailer-play"/>
                                    <span className="hp-trailer-label">{t("homepage.trailerLabel") || "Trailer"}</span>
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="hp-extended-row hp-extended-row--podcast">
                        <div className="hp-podcast-player-container">
                            <button
                                className={`hp-podcast-play ${isPlaying ? "is-playing" : ""}`}
                                onClick={toggleAudio}
                                aria-label={isPlaying ? "Pause podcast" : "Play podcast"}
                            />
                            <audio
                                ref={audioRef}
                                src={Podcast}
                                className="hp-audio-element"
                                controls
                                onPlay={() => setIsPlaying(true)}
                                onPause={() => setIsPlaying(false)}
                                onEnded={() => setIsPlaying(false)}
                            />
                            <span className="hp-podcast-label">Between the Lines</span>
                        </div>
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
};

export default Home;