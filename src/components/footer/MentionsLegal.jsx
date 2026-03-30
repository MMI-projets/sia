import React from 'react';
import './legal.css'; 
import { Link } from 'react-router-dom';
import SiteNavbar from "../nav-bar/SiteNavbar";

const MentionsLegales = () => {
  return (
    <>
      <SiteNavbar backgroundColor="transparent"/>
      <main className="legal-page">
        <div className="legal-container">
          <h1 className="legal-title">Mentions Légales</h1>

          {/* J'ai laissé un encart visible pour l'équipe étudiante concernant les droits */}
          <div className="legal-warning">
            <strong>⚠️ Note de projet (Propriété Intellectuelle)</strong>
            <p>
              Ce site est un projet étudiant. L'utilisation d'images soumises à des droits d'auteur (Tintin, Blake et Mortimer) est tolérée uniquement dans le strict cadre pédagogique (exception pédagogique). Si le site devait être rendu public et commercialisé, des accords préalables avec Moulinsart / Éditions Dargaud seraient obligatoires.
            </p>
          </div>

          <section className="legal-section">
            <h2>1. Éditeur du site</h2>
            <p>
              Le site internet <strong>SIA</strong> (accessible à l'adresse https://sia-exposition.fr/) est édité dans le cadre d'un projet de création et de développement web.
            </p>
            <p>
              <strong>Contact principal :</strong> Léo LESIMPLE<br />
              <strong>Email de contact :</strong> leo.lesimple@edu.univ-eiffel.fr
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Hébergement</h2>
            <p>
              Le site https://sia-exposition.fr/ est hébergé sur un serveur personnel administré par :<br />
              <strong>Léo LESIMPLE</strong>
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Équipe de conception et de développement</h2>
            <p>Ce site a été réalisé par l'équipe suivante :</p>
            <ul>
              <li><strong>Léo Lesimple :</strong> Développeur Fullstack & Administrateur serveur</li>
              <li><strong>Alex Fiol :</strong> Développeur Front-end & Game Designer/Developer</li>
              <li><strong>Nene-Mariam Sarr :</strong> UX / UI Designeuse & Graphiste</li>
              <li><strong>Mariam Zoukrou :</strong> UX / UI Designeuse & Graphiste</li>
              <li><strong>Ines Tahi :</strong> UX / UI Designeuse & Graphiste</li>
              <li><strong>Thelma Tabury :</strong> UX / UI Designeuse & Graphiste</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>4. Propriété intellectuelle et crédits</h2>
            <p>
              La structure générale du site, ainsi que les textes et le code source, sont la propriété de l'équipe éditrice. Toutefois, ce site utilise des éléments soumis à des droits d'auteur tiers, crédités ci-dessous :
            </p>
            <ul>
              <li><strong>Polices d'écriture :</strong> L'affichage du site utilise les typographies <em>Rousseaudeco</em> et <em>ITC Benguiat</em>.</li>
              <li><strong>Œuvres graphiques et illustrations :</strong> Ce site intègre des images tirées des œuvres littéraires et graphiques suivantes, utilisées à des fins strictement pédagogiques dans le cadre d'un projet universitaire :
                <ul>
                  <li><em>Les Cigares du Pharaon</em> (Les Aventures de Tintin) - © Hergé / Tintinimaginatio</li>
                  <li><em>Le Mystère de la Grande Pyramide</em> (Blake et Mortimer) - © Edgar P. Jacobs / Éditions Dargaud</li>
                </ul>
              </li>
            </ul>
            <p>
              Toute reproduction de ces œuvres sans l'accord de leurs ayants droit respectifs est interdite.
            </p>
          </section>
        </div>
      </main>
    </>
  );
};

export default MentionsLegales;