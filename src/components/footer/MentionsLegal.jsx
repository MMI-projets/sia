import React from 'react';
import './legal.css'; 
import { Link } from 'react-router';
import SiteNavbar from "../nav-bar/SiteNavbar";

const MentionsLegales = () => {
  return (
    <>
      <SiteNavbar backgroundColor="transparent"/>
      <main className="legal-page" lang="fr">
        <div className="legal-container">
          <h1 className="legal-title">Mentions Légales</h1>
          <p>Dernière mise à jour : 27 novembre 2026.</p>

          {/* J'ai laissé un encart visible pour l'équipe étudiante concernant les droits */}
          <div className="legal-warning">
            <strong>⚠️ Note de projet (Propriété Intellectuelle)</strong>
            <p>
              Ce site est un projet étudiant. L'utilisation d'images soumises à des droits d'auteur (Tintin, Blake et Mortimer) est tolérée uniquement dans le strict cadre pédagogique (exception pédagogique). Si le site devait être rendu public et commercialisé, des accords préalables avec Moulinsart / Éditions Dargaud seraient obligatoires.
            </p>
          </div>

          <section className="legal-section">
            <h2>1. Éditeur et hébergeur</h2>
            <p>
              Le site <strong>SIA</strong> (accessible à l'adresse https://sia-exposition.fr) est édité à titre non professionnel par Léo Lesimple, qui l'héberge lui-même sur un serveur personnel.
            </p>
            <address>
              <p>
                Léo Lesimple<br />
                53, rue Ledru-Rollin<br />
                78800 Houilles<br />
                France
              </p>
            </address>
            <p>Directeur de la publication : Léo Lesimple.</p>
          </section>

          <section className="legal-section">
            <h2>2. Acheminement du trafic et contact</h2>
            <p>
              Le trafic du site transite par Cloudflare, Inc. (101 Townsend Street, San Francisco, CA 94107, États-Unis), qui assure la diffusion, la mise en cache et la protection du site. Cloudflare n'héberge pas le site.
            </p>
            <p>
              Pour toute question, demande ou exercice du droit de réponse : <a href="mailto:leo@leolesimple.fr">leo@leolesimple.fr</a>.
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
              <li><strong>Polices d'écriture :</strong> L'affichage du site utilise les typographies <em>Rousseau Deco</em>, <em>ITC Benguiat</em> et <em>DX Rigraf</em>, hébergées avec le site.</li>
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

          <section className="legal-section">
            <h2>5. Données personnelles</h2>
            <p>
              Les traitements de données réalisés sur ce site sont décrits dans la <Link to="/confidentialite">politique de confidentialité</Link>.
            </p>
          </section>
        </div>
      </main>
    </>
  );
};

export default MentionsLegales;