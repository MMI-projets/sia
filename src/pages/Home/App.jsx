import {Link} from "react-router";
import "../../styles/homepage.css";
import caseBdAccueilImg from "../../assets/image/case-bd-accueil.png";
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import HomeHero from "./3d/hero";
import {useTranslation} from "react-i18next";

const themeItems = [
    {label: "L'immersion", to: "/immersion"},
    {label: "Les planches", to: "/planches"},
    {label: "Le miroir", to: "/miroir"},
    {label: "Le décodage", to: "/decodage"},
    {label: "L'héritage", to: "/heritage"},
];

export default function Home() {
    const t = useTranslation().t;

    const openOrClosed = () => {
        const now = new Date();
        const day = now.getDay();
        const hour = now.getHours();
        const minute = now.getMinutes();

        if (day === 0) {
            return "homepage.closedToday"; // Fermé le dimanche
        } else if (hour < 9 || (hour === 9 && minute < 30)) {
            return "homepage.openFrom"; // Ouvre à 9h30
        } else if (hour < 18 || (hour === 18 && minute === 0)) {
            return "homepage.openTo"; // Ouvert jusqu'à 18h00
        } else {
            return "homepage.openTomorrow"; // Ouvre demain à 9h30
        }
    }

    const dotColor = () => {
        return openOrClosed() === "homepage.closedToday" || openOrClosed() === "homepage.openTomorrow" ? "#f44336" : "#4caf50";
    }

    return (
        <div className="hp-root">
            <SiteNavbar
                className="hp-nav homepage"
                backgroundColor="transparent"
                linkColor="#eee"
                activeColor="#ddd"
                langColor="#eee"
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
                        <div className={"hp-dot-container"}>
                            <span className="hp-open-dot" style={{backgroundColor: dotColor()}} aria-hidden="true"/>
                            <span className="hp-open-text">{t(openOrClosed())}</span>
                        </div>
                        <Link to="/billetterie" className="hp-cta">{t("homepage.ticketing")}</Link>
                    </div>
                </footer>
            </HomeHero>

            <section className="hp-extended" aria-label="Suite de la page d'accueil">
                <div className="hp-extended-shell">
                    <h2 className="hp-extended-title">{t("homepage.subtitle")}</h2>
                    <p className="hp-extended-intro">
                        {t("homepage.description")}
                    </p>

                    <div className="hp-extended-row hp-extended-row--themes">
                        <figure className="hp-comic-spotlight">
                            <img src={caseBdAccueilImg} alt=""/>
                        </figure>

                        <ol className="hp-theme-list" aria-label="Un Parcours en cinq étapes">
                            {themeItems.map((item, index) => (
                                <li key={item.label}>
                                    <Link to={item.to} className="hp-theme-item"
                                          aria-label={`Aller vers ${item.label}`}>
                                        <span className="hp-theme-index">{index + 1}</span>
                                        <span>{item.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="hp-extended-row hp-extended-row--trailer">
                        <p className="hp-extended-copy">
                            L'exposition propose une relecture analytique des classiques de la bande dessinée...
                        </p>

                        <a href="/experience" className="hp-trailer-card" aria-label="Voir le trailer de l'exposition">
                            <span className="hp-trailer-play" aria-hidden="true"/>
                            <span className="hp-trailer-label">TRAILER VIDÉO : NOM DU TRAILER</span>
                        </a>
                    </div>
                </div>
            </section>

        </div>
    );
}