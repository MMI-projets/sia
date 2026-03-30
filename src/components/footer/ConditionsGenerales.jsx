import React from 'react';
import './legal.css'; 
import { Link } from 'react-router-dom';
import SiteNavbar from "../nav-bar/SiteNavbar";

const ConditionsGenerales = () => {
  return (
    <>
      <SiteNavbar backgroundColor="transparent"/>
      
      <main className="legal-page">
        <div className="legal-container">
          <h1 className="legal-title">Conditions Générales (CGU / CGV)</h1>

          <section className="legal-section">
            <h2>1. Objet</h2>
            <p>
              Les présentes conditions ont pour objet de définir les modalités d'utilisation du site <strong>SIA</strong> (https://sia-exposition.fr/) et les conditions dans lesquelles les utilisateurs peuvent effectuer des réservations en ligne pour l'exposition.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Accès au site et création de compte</h2>
            <p>
              L'accès à la consultation du site est libre. Cependant, pour effectuer une réservation pour l'exposition, l'utilisateur doit obligatoirement se créer un compte personnel.
            </p>
            <p>
              Lors de la création de ce compte, l'utilisateur s'engage à fournir des informations exactes et à jour. L'utilisateur est seul responsable de la confidentialité de ses identifiants et de son mot de passe, ainsi que de toutes les actions effectuées sous son compte.
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Réservation en ligne</h2>
            <p>Le site permet de réserver des accès à l'exposition SIA. Les règles suivantes s'appliquent :</p>
            <ul>
              <li>La réservation n'est définitive qu'après validation de la commande via le compte utilisateur.</li>
              <li>L'utilisateur recevra une confirmation de sa réservation par voie électronique.</li>
              <li>L'éditeur du site se réserve le droit d'annuler ou de refuser une réservation en cas de litige existant avec l'utilisateur ou en cas d'indisponibilité.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>4. Données personnelles</h2>
            <p>
              Dans le cadre de la création du compte et de la gestion des réservations, le site SIA est amené à collecter des données personnelles (nom, prénom, adresse e-mail, etc.). 
            </p>
            <p>
              Ces données sont destinées uniquement à l'équipe de développement et d'administration du site (Léo Lesimple) à des fins de gestion des réservations et de bon fonctionnement du service. Elles ne seront en aucun cas vendues ou cédées à des tiers.
            </p>
            <p>
              Conformément à la réglementation en vigueur (RGPD), l'utilisateur dispose d'un droit d'accès, de rectification, de suppression et d'opposition sur ses données personnelles. Pour exercer ce droit, l'utilisateur peut formuler sa demande par e-mail à l'adresse suivante : <strong>leo.lesimple@edu.univ-eiffel.fr</strong>.
            </p>
          </section>

          <section className="legal-section">
            <h2>5. Responsabilité</h2>
            <p>
              L'éditeur et l'équipe de développement s'efforcent de maintenir le site accessible et à jour. Toutefois, ils ne sauraient être tenus pour responsables en cas de dysfonctionnement du serveur, de bugs, d'indisponibilité temporaire du site, ou de pertes de données liées au compte utilisateur.
            </p>
          </section>

          <section className="legal-section">
            <h2>6. Droit applicable</h2>
            <p>
              Les présentes conditions sont soumises au droit français. En cas de litige, et à défaut de résolution amiable, les tribunaux français seront seuls compétents.
            </p>
          </section>
        </div>
      </main>
    </>
  );
};

export default ConditionsGenerales;