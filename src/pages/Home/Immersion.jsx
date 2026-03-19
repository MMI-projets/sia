import { Link, NavLink } from "react-router";
import { useState } from "react";
import "../../styles/homepage.css";
import logoSia from "../../assets/image/logo-sia-transparent.png";

export default function Immersion() {
  return (
    <div className="hp-root">
      <header className="hp-nav">
        <Link to="/" className="hp-logo" aria-label="SIA — retour accueil">
          <span className="hp-logo-mark" aria-hidden="true">
            <img src={logoSia} alt="" />
          </span>
        </Link>

        <nav aria-label="Navigation principale">
          <ul className="hp-nav-list">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `hp-nav-link${isActive ? " hp-nav-link--active" : ""}`
                }
              >
                Accueil
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/experience"
                className={({ isActive }) =>
                  `hp-nav-link${isActive ? " hp-nav-link--active" : ""}`
                }
              >
                Mini-Jeux
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/billetterie"
                className={({ isActive }) =>
                  `hp-nav-link${isActive ? " hp-nav-link--active" : ""}`
                }
              >
                Œuvres
              </NavLink>
            </li>
          </ul>
        </nav>

        <button type="button" className="hp-lang-btn">EN&nbsp;/&nbsp;FR</button>
      </header>

      <main className="hp-main">
        <h1 className="hp-main-title">L'IMMERSION</h1>
        <p className="hp-main-intro">
            Franchissez la ligne claire pour explorer l'envers du décor.
        </p>
      </main>

        <span className="hp-sparkle" aria-hidden="true" />
        );
}