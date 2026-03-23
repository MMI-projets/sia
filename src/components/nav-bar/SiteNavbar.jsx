import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import NavStyles from "./siteNavbar.module.css";
import logoSia from "../../assets/image/logo-sia-transparent.png";

const links = [
  { to: "/", label: "Accueil", end: true },
  { to: "/experience", label: "Mini-Jeux" },
];

export default function SiteNavbar({
  backgroundColor = "transparent",
  className = "",
  linkColor,
  activeColor,
  langColor,
  logoOnDark = false,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWorksOpen, setIsWorksOpen] = useState(false);
  const worksSelectRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!worksSelectRef.current?.contains(event.target)) {
        setIsWorksOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsWorksOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeMenus = () => {
    setIsWorksOpen(false);
    setIsMenuOpen(false);
  };

  const styleVars = {
    "--site-nav-page-bg": backgroundColor,
    ...(linkColor ? { "--site-nav-link-color": linkColor } : {}),
    ...(activeColor ? { "--site-nav-active-color": activeColor } : {}),
    ...(langColor ? { "--site-nav-lang-color": langColor } : {}),
  };

  return (
    <header className={`${NavStyles.siteNav} ${className}`.trim()} role="banner" style={styleVars}>
      <Link to="/" className={NavStyles.siteLogo} aria-label="SIA — retour accueil" onClick={closeMenus}>
        <span
          className={`${NavStyles.siteLogoMark}${logoOnDark ? ` ${NavStyles.siteLogoMarkOnDark}` : ""}`}
          aria-hidden="true"
        >
          <img src={logoSia} alt="Logo SIA" />
        </span>
      </Link>

      <button
        type="button"
        className={NavStyles.siteMenuBtn}
        aria-expanded={isMenuOpen}
        aria-controls="site-main-navigation"
        onClick={() => {
          setIsMenuOpen((open) => {
            const nextOpen = !open;
            if (!nextOpen) {
              setIsWorksOpen(false);
            }
            return nextOpen;
          });
        }}
      >
        Menu
      </button>

      <nav
        id="site-main-navigation"
        className={`${NavStyles.siteNavInner}${isMenuOpen ? ` ${NavStyles.siteNavInnerOpen}` : ""}`}
        aria-label="Navigation principale"
      >
        <ul className={NavStyles.siteNavList}>
          {links.map((link) => (
            <li key={link.to} className={NavStyles.siteNavItem}>
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `${NavStyles.siteNavLink}${isActive ? ` ${NavStyles.siteNavLinkActive}` : ""}`
                }
                onClick={closeMenus}
              >
                {link.label}
              </NavLink>
            </li>
          ))}

          <li
            className={`${NavStyles.siteNavItem} ${NavStyles.siteNavSelect}`}
            ref={worksSelectRef}
          >
            <button
              type="button"
              className={`${NavStyles.siteNavLink} ${NavStyles.siteSelectTrigger}`}
              aria-expanded={isWorksOpen}
              aria-controls="site-works-select"
              onClick={() => setIsWorksOpen((open) => !open)}
            >
              Oeuvres
            </button>

            <div
              id="site-works-select"
              className={`${NavStyles.siteSelectMenu}${isWorksOpen ? ` ${NavStyles.siteSelectMenuOpen}` : ""}`}
              role="menu"
              aria-label="Selection oeuvres"
            >
              <NavLink
                to="/billetterie"
                className={({ isActive }) => `${NavStyles.siteSelectOption}${isActive ? ` ${NavStyles.siteSelectOptionActive}` : ""}`}
                onClick={closeMenus}
                role="menuitem"
              >
                Oeuvres
              </NavLink>
              <NavLink
                to="/qui-sommes-nous"
                className={({ isActive }) => `${NavStyles.siteSelectOption}${isActive ? ` ${NavStyles.siteSelectOptionActive}` : ""}`}
                onClick={closeMenus}
                role="menuitem"
              >
                Qui sommes nous
              </NavLink>
            </div>
          </li>
        </ul>
      </nav>

      <div className={NavStyles.siteActions}>
        <Link to="/billetterie" className={NavStyles.siteCta} onClick={closeMenus}>Billetterie</Link>
        <button type="button" className={NavStyles.siteLangBtn}>EN&nbsp;/&nbsp;FR</button>
      </div>
    </header>
  );
}
