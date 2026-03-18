import { Link, NavLink } from "react-router";
import "../styles/site-navbar.css";
import logoSia from "../assets/image/logo-sia-transparent.png";

const links = [
  { to: "/", label: "Accueil", end: true },
  { to: "/experience", label: "Mini-Jeux" },
  { to: "/billetterie", label: "Œuvres" },
];

export default function SiteNavbar({ backgroundColor = "transparent" }) {
  return (
    <header className="site-nav" role="banner" style={{ "--site-nav-page-bg": backgroundColor }}>
      <Link to="/" className="site-logo" aria-label="SIA — retour accueil">
        <span className="site-logo-mark" aria-hidden="true">
          <img src={logoSia} alt="" />
        </span>
      </Link>

      <nav className="site-nav-inner" aria-label="Navigation principale">
        <ul className="site-nav-list">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `site-nav-link${isActive ? " site-nav-link--active" : ""}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <button type="button" className="site-lang-btn">EN&nbsp;/&nbsp;FR</button>
    </header>
  );
}
