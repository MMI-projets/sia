import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import NavStyles from "./siteNavbar.module.css";
import logoSia from "../../assets/image/logo-sia-transparent.png";

const NAV_LINKS = [
  { to: "/", label: "Accueil", end: true },
  { to: "/experience", label: "Mini-Jeu" },
];

const WORKS_LINKS = [
  { to: "/nos-univers", label: "Nos univers" },
  { to: "/qui-sommes-nous", label: "Qui sommes nous" },
];


const THEMES = {
  light: {
    backgroundColor: "#ffffff",
    linkColor:        "rgba(0,0,0,0.72)",
    activeColor:      "#000000",
    langColor:        "rgba(0,0,0,0.82)",
    logoOnDark:       false,
  },
  dark: {
    backgroundColor: "#000000",
    linkColor:        "rgba(255,255,255,0.72)",
    activeColor:      "#ffffff",
    langColor:        "rgba(255,255,255,0.82)",
    logoOnDark:       true,
  },
};

export default function SiteNavbar({
  /** "light" | "dark"  — ou surcharge manuelle via les autres props */
  theme = "light",
  className = "",
  /* surcharges manuelles (optionnelles) */
  backgroundColor,
  linkColor,
  activeColor,
  langColor,
  logoOnDark,
}) {
  const preset = THEMES[theme] ?? THEMES.light;

  /* Les props manuelles écrasent le preset si fournies */
  const resolved = {
    backgroundColor: backgroundColor ?? preset.backgroundColor,
    linkColor:        linkColor        ?? preset.linkColor,
    activeColor:      activeColor      ?? preset.activeColor,
    langColor:        langColor        ?? preset.langColor,
    logoOnDark:       logoOnDark       ?? preset.logoOnDark,
  };

  const [isMenuOpen,  setIsMenuOpen]  = useState(false);
  const [isWorksOpen, setIsWorksOpen] = useState(false);
  const worksRef = useRef(null);

  /* Ferme le dropdown si clic extérieur ou Escape */
  useEffect(() => {
    const onOutside = (e) => { if (!worksRef.current?.contains(e.target)) setIsWorksOpen(false); };
    const onEscape  = (e) => { if (e.key === "Escape") setIsWorksOpen(false); };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown",   onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown",   onEscape);
    };
  }, []);

  const closeAll = () => { setIsWorksOpen(false); setIsMenuOpen(false); };

  const cssVars = {
    "--site-nav-page-bg":    resolved.backgroundColor,
    "--site-nav-link-color": resolved.linkColor,
    "--site-nav-active-color": resolved.activeColor,
    "--site-nav-lang-color": resolved.langColor,
  };

  return (
    <header
      className={`${NavStyles.siteNav} ${className}`.trim()}
      role="banner"
      style={cssVars}
    >
      {/* ── Logo ───────────────────────────────────────────── */}
      <Link to="/" className={NavStyles.siteLogo} aria-label="SIA — retour accueil" onClick={closeAll}>
        <span
          className={`${NavStyles.siteLogoMark}${resolved.logoOnDark ? ` ${NavStyles.siteLogoMarkOnDark}` : ""}`}
          aria-hidden="true"
        >
          <img src={logoSia} alt="Logo SIA" />
        </span>
      </Link>

      {/* ── Burger (mobile) ────────────────────────────────── */}
      <button
        type="button"
        className={NavStyles.siteMenuBtn}
        aria-expanded={isMenuOpen}
        aria-controls="site-main-navigation"
        onClick={() => setIsMenuOpen((o) => { if (o) setIsWorksOpen(false); return !o; })}
      >
        Menu
      </button>

      {/* ── Nav links ──────────────────────────────────────── */}
      <nav
        id="site-main-navigation"
        className={`${NavStyles.siteNavInner}${isMenuOpen ? ` ${NavStyles.siteNavInnerOpen}` : ""}`}
        aria-label="Navigation principale"
      >
        <ul className={NavStyles.siteNavList}>

          {/* Liens simples */}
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
                {link.label}
              </NavLink>
            </li>
          ))}

          {/* Dropdown Univers */}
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
              Nos univers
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
                  {link.label}
                </NavLink>
              ))}
            </div>
          </li>

        </ul>
      </nav>

      {/* ── Actions ────────────────────────────────────────── */}
      <div className={NavStyles.siteActions}>
        <Link to="/billetterie" className={NavStyles.siteCta} onClick={closeAll}>
          Billetterie
        </Link>
        <button type="button" className={NavStyles.siteLangBtn}>EN&nbsp;/&nbsp;FR</button>
      </div>
    </header>
  );
}