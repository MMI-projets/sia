import React from 'react';
import './legal.css';
import SiteNavbar from "../nav-bar/SiteNavbar";

// Politique de confidentialité, rédigée en français quel que soit la langue d'affichage
const Confidentialite = () => {
  return (
    <>
      <SiteNavbar backgroundColor="transparent"/>
      <main className="legal-page" lang="fr">
        <div className="legal-container">
          <h1 className="legal-title">Politique de confidentialité</h1>
          <p>Dernière mise à jour : 27 novembre 2026.</p>

          <section className="legal-section">
            <h2>Responsable du traitement</h2>
            <p>Léo Lesimple, éditeur du site, joignable à <a href="mailto:leo@leolesimple.fr">leo@leolesimple.fr</a>.</p>
          </section>

          <section className="legal-section">
            <h2>Données collectées automatiquement (journaux techniques)</h2>
            <p>
              À chaque visite, le serveur et Cloudflare traitent des données techniques : adresse IP, date et heure, page demandée, code de réponse, navigateur (user-agent) et page d'origine (referer).
            </p>
            <ul>
              <li><strong>Finalités :</strong> acheminer les pages, assurer la sécurité du site (détection des abus et des robots malveillants) et diagnostiquer les pannes.</li>
              <li><strong>Base légale :</strong> intérêt légitime de l'éditeur à assurer le fonctionnement et la sécurité du site (article 6, paragraphe 1, point f du RGPD).</li>
              <li><strong>Durée de conservation :</strong> 30 jours au plus, puis suppression automatique.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>Compte et réservations</h2>
            <p>
              La création d'un compte collecte : nom, prénom, nom d'utilisateur, adresse e-mail et mot de passe (enregistré sous forme chiffrée). Les réservations (date, créneau, formule, nombre de places) et les demandes envoyées au support sont rattachées à votre compte. Aucun paiement réel n'est effectué.
            </p>
            <ul>
              <li><strong>Finalité :</strong> gérer votre compte, vos réservations et vos demandes.</li>
              <li><strong>Base légale :</strong> exécution des conditions générales que vous acceptez (article 6, paragraphe 1, point b du RGPD).</li>
              <li><strong>Durée :</strong> tant que le compte existe. Vous pouvez demander sa suppression par e-mail.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>Protection contre les connexions abusives</h2>
            <p>
              Pour limiter les attaques par force brute, chaque tentative de connexion enregistre votre adresse IP ou l'identifiant saisi, avec l'heure. Ces données sont supprimées automatiquement au bout de 15 minutes (base légale : intérêt légitime).
            </p>
          </section>

          <section className="legal-section">
            <h2>Cookies et stockage local</h2>
            <p>
              Ce site ne dépose aucun cookie de mesure d'audience ni de publicité. Les seuls éléments déposés sont strictement nécessaires au fonctionnement ou à la sécurité du site, et ne demandent donc pas de consentement :
            </p>
            <ul>
              <li><strong>i18nextLng</strong> (stockage local) : langue d'affichage, conservée jusqu'à ce que vous l'effaciez.</li>
              <li><strong>token, account, role</strong> (stockage local) : maintien de la connexion, uniquement si vous êtes connecté ; effacés à la déconnexion.</li>
              <li><strong>cf_clearance</strong> (cookie Cloudflare) : mémorise qu'un contrôle anti-robots a été passé, déposé seulement si ce contrôle se déclenche ; jusqu'à 1 an.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>Destinataires et sous-traitant</h2>
            <p>
              Les données ne sont ni vendues ni cédées. Seuls y ont accès l'éditeur et son sous-traitant, Cloudflare, Inc. (États-Unis), pour l'acheminement, le cache et la protection du site.
            </p>
          </section>

          <section className="legal-section">
            <h2>Transfert hors de l'Union européenne</h2>
            <p>
              Cloudflare peut traiter les données techniques aux États-Unis. Ce transfert repose sur la décision d'adéquation de la Commission européenne du 10 juillet 2023 relative au cadre de protection des données UE–États-Unis (Data Privacy Framework), auquel Cloudflare, Inc. adhère, et à défaut sur les clauses contractuelles types prévues dans son accord de traitement des données.
            </p>
          </section>

          <section className="legal-section">
            <h2>Vos droits</h2>
            <p>
              Vous disposez d'un droit d'accès, de rectification, d'effacement, d'opposition et de limitation du traitement de vos données, et d'un droit à la portabilité pour les données de votre compte. Pour les exercer, écrivez à <a href="mailto:leo@leolesimple.fr">leo@leolesimple.fr</a> ; vous recevrez une réponse sous un mois.
            </p>
            <p>
              Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL : <a href="https://www.cnil.fr/fr/plaintes">cnil.fr/fr/plaintes</a>, ou CNIL, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07.
            </p>
          </section>
        </div>
      </main>
    </>
  );
};

export default Confidentialite;
