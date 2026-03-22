import { Link, NavLink } from "react-router";
import NavStyles from "./siteNavbar.module.css";
import logoSia from "../../assets/image/logo-sia-transparent.png";

const links = [
  { to: "/", label: "Accueil", end: true },
  { to: "/experience", label: "Mini-Jeux" },
  { to: "/billetterie", label: "Œuvres" },
];

export default function SiteNavbar({
  backgroundColor = "transparent",
  className = "",
  linkColor,
  activeColor,
  langColor,
  logoOnDark = false,
}) {
  const styleVars = {
    "--site-nav-page-bg": backgroundColor,
    ...(linkColor ? { "--site-nav-link-color": linkColor } : {}),
    ...(activeColor ? { "--site-nav-active-color": activeColor } : {}),
    ...(langColor ? { "--site-nav-lang-color": langColor } : {}),
  };

  return (
    <header className={`${NavStyles.siteNav} ${className}`.trim()} role="banner" style={styleVars}>
      <Link to="/" className={NavStyles.siteLogo} aria-label="SIA — retour accueil">
        <span
          className={`${NavStyles.siteLogoMark}${logoOnDark ? ` ${NavStyles.siteLogoMarkOnDark}` : ""}`}
          aria-hidden="true"
        >
          <img src={logoSia} alt="Logo SIA" />
        </span>
      </Link>

      <nav className={NavStyles.siteNavInner} aria-label="Navigation principale">
        <ul className={NavStyles.siteNavList}>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `${NavStyles.siteNavLink}${isActive ? ` ${NavStyles.siteNavLinkActive}` : ""}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <button type="button" className={NavStyles.siteLangBtn}>EN&nbsp;/&nbsp;FR</button>
    </header>
  );
}
