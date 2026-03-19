import { Link, NavLink } from "react-router";
import NavStyles from "./siteNavbar.module.css";
import logoSia from "../../assets/image/logo-sia-transparent.png";

const links = [
  { to: "/", label: "Accueil", end: true },
  { to: "/experience", label: "Mini-Jeux" },
  { to: "/billetterie", label: "Œuvres" },
];

export default function SiteNavbar({ backgroundColor = "transparent" }) {
  return (
    <header className={NavStyles.siteNav} role="banner" style={{ "--site-nav-page-bg": backgroundColor }}>
      <Link to="/" className={NavStyles.siteLogo} aria-label="SIA — retour accueil">
        <span className={NavStyles.siteLogoMark} aria-hidden="true">
          <img src={logoSia} alt="" />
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
