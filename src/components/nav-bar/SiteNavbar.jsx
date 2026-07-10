import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import NavStyles from "./siteNavbar.module.css";
import logoSia from "../../assets/image/logo-sia-transparent.webp";
import { useTranslation } from "react-i18next";
import { isStoredTokenValid } from "../../utils/authSession";
import { useDialogA11y } from "../../utils/useDialogA11y";

const NAV_LINKS = [
    { to: "/", labelKey: "nav.accueil", end: true },
    { to: "/experience", labelKey: "nav.minijeu" },
    // Doublonne le bouton « Réserver » des actions, à dessein : la billetterie
    // doit être atteignable depuis le sommaire comme depuis l'appel à l'action.
    { to: "/billetterie", labelKey: "nav.billetterie" },
];

const WORKS_LINKS = [
    { to: "/univers", labelKey: "nav.univers" },
    { to: "/a-propos", labelKey: "nav.about" },
];

const LANGUAGES = [
    { code: "fr", labelKey: "nav.languageFr" },
    { code: "en", labelKey: "nav.languageEn" },
];

// Doit rester aligné sur la media query de siteNavbar.module.css.
const COLLAPSED_NAV_QUERY = "(max-width: 1024px)";


const THEMES = {
    light: {
        backgroundColor: "#ffffff",
        linkColor: "rgba(0,0,0,0.72)",
        activeColor: "#000000",
        langColor: "rgba(0,0,0,0.82)",
        logoOnDark: false,
    },
    dark: {
        backgroundColor: "#000000",
        linkColor: "rgba(255,255,255,0.72)",
        activeColor: "#ffffff",
        langColor: "rgba(255,255,255,0.82)",
        logoOnDark: true,
    },
};

export default function SiteNavbar({
    /** "light" | "dark"  — ou surcharge manuelle via les autres props */
    theme = "light",
    className = "",
    /** Barre resserrée : logo réduit et hauteur moindre. Pensée pour le tunnel
     *  de billetterie, où chaque pixel vertical compte. */
    compact = false,
    /* surcharges manuelles (optionnelles) */
    backgroundColor,
    linkColor,
    activeColor,
    langColor,
    logoOnDark,
}) {
    const preset = THEMES[theme] ?? THEMES.light;
    const isHomepage = className.split(" ").includes("homepage");

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isWorksOpen, setIsWorksOpen] = useState(false);
    const [isLangOpen, setIsLangOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    // Sous 1024px le menu est repliable ; au-dessus il est toujours déployé.
    const [isCollapsible, setIsCollapsible] = useState(
        () => typeof window !== "undefined" && window.matchMedia(COLLAPSED_NAV_QUERY).matches
    );
    const worksRef = useRef(null);
    const langRef = useRef(null);
    const { t, i18n } = useTranslation();

    // i18n.language peut valoir "fr-FR" ; resolvedLanguage retombe sur "fr".
    const currentLang = i18n.resolvedLanguage ?? "fr";

    useEffect(() => {
        const mql = window.matchMedia(COLLAPSED_NAV_QUERY);
        const sync = (event) => {
            setIsCollapsible(event.matches);
            // Repasser en desktop pendant que le tiroir est ouvert le laisserait ouvert.
            if (!event.matches) {
                setIsMenuOpen(false);
            }
        };
        mql.addEventListener("change", sync);
        return () => mql.removeEventListener("change", sync);
    }, []);

    // Sur la home la barre reste transparente tant que le hero 3D est derrière elle :
    // le dégradé suffit à détacher les liens. Elle ne se remplit qu'une fois le hero
    // entièrement passé, c'est-à-dire après la fin de son ScrollTrigger.
    // GSAP enveloppe l'élément épinglé dans un .pin-spacer qui porte toute la hauteur
    // de défilement de l'animation ; c'est son bord bas qui donne le seuil. Le spacer
    // n'existe pas tant que le hero, chargé en différé, n'est pas monté : on retombe
    // alors sur un simple seuil, comme sur les autres pages.
    useEffect(() => {
        const sync = () => {
            const pin = isHomepage ? document.querySelector(".hp-scene-pin") : null;
            if (pin) {
                const spacer = pin.closest(".pin-spacer") ?? pin;
                setIsScrolled(spacer.getBoundingClientRect().bottom <= 0);
                return;
            }
            setIsScrolled(window.scrollY > 24);
        };

        sync();
        window.addEventListener("scroll", sync, { passive: true });
        window.addEventListener("resize", sync);
        return () => {
            window.removeEventListener("scroll", sync);
            window.removeEventListener("resize", sync);
        };
    }, [isHomepage]);

    // Vérifier si l'utilisateur est connecté
    useEffect(() => {
        const checkAuth = () => setIsLoggedIn(isStoredTokenValid());

        checkAuth();
        // Vérifier régulièrement si le token est toujours valide
        const interval = setInterval(checkAuth, 60000); // Toutes les minutes

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const onOutside = (e) => {
            if (!worksRef.current?.contains(e.target)) setIsWorksOpen(false);
            if (!langRef.current?.contains(e.target)) setIsLangOpen(false);
        };
        const onEscape = (e) => {
            if (e.key !== "Escape") return;
            setIsWorksOpen(false);
            // Échap referme le sélecteur : le focus doit revenir à son
            // déclencheur, sinon il retombe sur <body> (WCAG 2.4.3).
            setIsLangOpen((open) => {
                if (open) langRef.current?.querySelector("button")?.focus();
                return false;
            });
        };
        document.addEventListener("mousedown", onOutside);
        document.addEventListener("keydown", onEscape);
        return () => {
            document.removeEventListener("mousedown", onOutside);
            document.removeEventListener("keydown", onEscape);
        };
    }, []);

    const closeAll = () => {
        setIsWorksOpen(false);
        setIsLangOpen(false);
        setIsMenuOpen(false);
    };

    const closeMenu = useCallback(() => {
        setIsWorksOpen(false);
        setIsLangOpen(false);
        setIsMenuOpen(false);
    }, []);

    const selectLanguage = (code) => {
        i18n.changeLanguage(code);
        setIsLangOpen(false);
        langRef.current?.querySelector("button")?.focus();
    };

    // Échap, focus déplacé dans le tiroir, piégé dedans, puis rendu au burger.
    // Inactif au-dessus de 1024px, où le menu n'est pas un dialogue.
    const isDrawerOpen = isCollapsible && isMenuOpen;
    const drawerRef = useDialogA11y(isDrawerOpen, closeMenu);

    // Un tiroir ouvert ne doit pas laisser la page défiler derrière lui.
    useEffect(() => {
        if (!isDrawerOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isDrawerOpen]);


    // Sur la home, la barre est transparente et habillée pour le hero sombre :
    // texte clair, socles sombres sous les boutons. Une fois défilée, elle prend
    // un fond clair — le logo est un chat noir, il disparaîtrait sur du sombre.
    // Les surcharges manuelles de la home ne valent donc que tant qu'on est en haut.
    const useLightBar = isHomepage && isScrolled;

    const resolved = useLightBar
        ? { ...THEMES.light, backgroundColor: "#f5f5f5" }
        : {
            backgroundColor: backgroundColor ?? preset.backgroundColor,
            linkColor: linkColor ?? preset.linkColor,
            activeColor: activeColor ?? preset.activeColor,
            langColor: langColor ?? preset.langColor,
            logoOnDark: logoOnDark ?? preset.logoOnDark,
        };

    const cssVars = {
        "--site-nav-page-bg": resolved.backgroundColor,
        "--site-nav-link-color": resolved.linkColor,
        "--site-nav-active-color": resolved.activeColor,
        "--site-nav-lang-color": resolved.langColor,
    };

    // Ensure 'homepage' class is present on the nav DOM node if passed in className
    const extraClasses = className.split(" ").filter(Boolean);
    const homepageClass = isHomepage ? "homepage" : "";
    // `is-scrolled` est volontairement une classe globale et non une classe de
    // module : homepage.css et section.css doivent pouvoir la cibler.
    const navClassName = [
        NavStyles.siteNav,
        compact ? NavStyles.siteNavCompact : "",
        homepageClass,
        isScrolled ? "is-scrolled" : "",
        ...extraClasses.filter((c) => c !== "homepage"),
    ].filter(Boolean).join(" ");

    return (
        <header
            className={navClassName}
            role="banner"
            style={cssVars}
        >
            {/* ── Logo ───────────────────────────────────────────── */}
            <Link to="/" className={NavStyles.siteLogo} aria-label={t("nav.ariaHome")} onClick={closeAll}>
                <span
                    className={`${NavStyles.siteLogoMark}${resolved.logoOnDark ? ` ${NavStyles.siteLogoMarkOnDark}` : ""}`}
                    aria-hidden="true"
                >
                    <img src={logoSia} alt="" />
                </span>
            </Link>

            <button
                type="button"
                className={`${NavStyles.siteMenuBtn}${isMenuOpen ? ` ${NavStyles.siteMenuBtnOpen}` : ""}`}
                aria-expanded={isMenuOpen}
                aria-controls="site-main-navigation"
                aria-label={isMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
                onClick={() => setIsMenuOpen((o) => {
                    if (o) setIsWorksOpen(false);
                    return !o;
                })}
            >
                <span className={NavStyles.siteBurger} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </span>
            </button>

            {/* Voile du tiroir mobile. Redondant avec Échap et le bouton de
                fermeture : purement décoratif pour les technologies d'assistance. */}
            <div
                className={`${NavStyles.siteNavScrim}${isMenuOpen ? ` ${NavStyles.siteNavScrimOpen}` : ""}`}
                onClick={closeMenu}
                aria-hidden="true"
            />

            <nav
                id="site-main-navigation"
                ref={drawerRef}
                className={`${NavStyles.siteNavInner}${isMenuOpen ? ` ${NavStyles.siteNavInnerOpen}` : ""}`}
                aria-label={t("nav.ariaMainNav")}
                // Hors écran, le tiroir reste dans le DOM pour pouvoir glisser :
                // inert le retire du parcours clavier et des lecteurs d'écran.
                inert={isCollapsible && !isMenuOpen}
            >
                <button
                    type="button"
                    className={NavStyles.siteDrawerClose}
                    onClick={closeMenu}
                    // Le nom accessible contient le libellé visible (WCAG 2.5.3).
                    aria-label={t("nav.closeMenu")}
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                    </svg>
                    <span>{t("nav.close")}</span>
                </button>

                <ul className={NavStyles.siteNavList}>

                    {NAV_LINKS.map((link) => (
                        <li key={link.to} className={NavStyles.siteNavItem}>
                            <NavLink
                                to={link.to}
                                end={link.end}
                                className={({ isActive }) =>
                                    `${NavStyles.siteNavLink}${isActive ? ` ${NavStyles.siteNavLinkActive}` : ""}`
                                }
                                onClick={closeAll}
                            >
                                {t(link.labelKey)}
                            </NavLink>
                        </li>
                    ))}

                    <li
                        className={`${NavStyles.siteNavItem} ${NavStyles.siteNavSelect}`}
                        ref={worksRef}
                    >
                        <button
                            type="button"
                            className={`${NavStyles.siteNavLink} ${NavStyles.siteSelectTrigger}`}
                            aria-expanded={isWorksOpen}
                            aria-controls="site-works-select"
                            onClick={() => setIsWorksOpen((o) => !o)}
                        >
                            {t("nav.univers")}
                        </button>

                        <div
                            id="site-works-select"
                            className={`${NavStyles.siteSelectMenu}${isWorksOpen ? ` ${NavStyles.siteSelectMenuOpen}` : ""}`}
                            role="menu"
                            aria-label="Sélection univers"
                        >
                            {WORKS_LINKS.map((link) => (
                                <NavLink
                                    key={link.to}
                                    to={link.to}
                                    className={({ isActive }) =>
                                        `${NavStyles.siteSelectOption}${isActive ? ` ${NavStyles.siteSelectOptionActive}` : ""}`
                                    }
                                    onClick={closeAll}
                                    role="menuitem"
                                >
                                    {t(link.labelKey)}
                                </NavLink>
                            ))}
                        </div>
                    </li>

                </ul>
            </nav>

            {/* ── Actions ────────────────────────────────────────── */}
            <div className={NavStyles.siteActions}>
                <Link to="/billetterie" className={NavStyles.siteCta} onClick={closeAll}>
                    {t("nav.ticketing")}
                </Link>
                <Link 
                    to={isLoggedIn ? "/profile" : "/login"}
                    className={NavStyles.siteLoginBtn}
                    aria-label={isLoggedIn ? (t("nav.profile") || "Profil") : (t("nav.login") || "Connexion")}
                    onClick={closeAll}
                >
                    <svg 
                        width="20" 
                        height="20" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                    >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </Link>
                <div className={NavStyles.siteLangSelect} ref={langRef}>
                    <button
                        type="button"
                        className={NavStyles.siteLangBtn}
                        aria-haspopup="true"
                        aria-expanded={isLangOpen}
                        aria-controls="site-lang-menu"
                        // Le bouton n'affiche qu'un code à deux lettres : sans nom
                        // accessible explicite, il s'annonce « FR bouton ».
                        aria-label={t("nav.language")}
                        onClick={() => setIsLangOpen((o) => !o)}
                    >
                        <span aria-hidden="true">{currentLang.toUpperCase()}</span>
                        <svg
                            className={NavStyles.siteLangChevron}
                            width="10"
                            height="6"
                            viewBox="0 0 10 6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M1 1 5 5l4-4" />
                        </svg>
                    </button>

                    <div
                        id="site-lang-menu"
                        className={`${NavStyles.siteLangMenu}${isLangOpen ? ` ${NavStyles.siteLangMenuOpen}` : ""}`}
                        role="menu"
                        aria-label={t("nav.language")}
                        // Replié, le menu reste dans le DOM pour pouvoir s'animer :
                        // inert le retire du parcours clavier et des lecteurs d'écran.
                        inert={!isLangOpen}
                    >
                        {LANGUAGES.map((language) => (
                            <button
                                key={language.code}
                                type="button"
                                role="menuitemradio"
                                aria-checked={language.code === currentLang}
                                lang={language.code}
                                className={`${NavStyles.siteLangOption}${language.code === currentLang ? ` ${NavStyles.siteLangOptionActive}` : ""}`}
                                onClick={() => selectLanguage(language.code)}
                            >
                                {t(language.labelKey)}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </header>
    );
}