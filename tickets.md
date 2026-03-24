# Ticketing - audit, fonctionnement et feuille de route API

## Checklist d'execution

- [x] Auditer `src/pages/Ticketing` (structure, logique, risques)
- [x] Proposer une factorisation vers `src/pages/TicketV2`
- [x] Mettre en place les routes `/v2/billeterie/...` (+ alias `/v2/billetterie/...`)
- [x] Expliquer le fonctionnement metier actuel
- [x] Donner une marche a suivre pour brancher l'API de billetterie

## 1) Ce qui saute aux yeux dans `src/pages/Ticketing`

### A. Gros composant et fort couplage

- `src/pages/Ticketing/Profile.jsx` porte beaucoup de responsabilites en meme temps:
  - routing implicite (`offerType`),
  - machine d'etats checkout,
  - logique metier (totaux, promo),
  - generation PDF,
  - persistance locale promo,
  - orchestration UI.
- `src/pages/Ticketing/TicketingView.jsx` est un gros composant de rendu avec de tres nombreuses props (prop drilling), ce qui complique l'evolution.

### B. Incoherences fonctionnelles / UX

- Flux paiement local uniquement (pas de vrai appel API) dans la version legacy.
- Quelques labels/chiffres incoherents:
  - remise affichee `-15%` a un endroit alors que le calcul est a `10%` (`PROMO_DISCOUNT_RATE = 0.1`),
  - duplication de textes differents selon etape.
- Chemins hardcodes dans la vue (`/billetterie/...`) qui bloquent la reutilisation sur d'autres prefixes.

### C. Qualite technique

- Une alerte lint existante etait presente: usage de `useEffectEvent` passe en prop (`downloadTicketsPdf`).
- Duplication de logique complexe (actions de reset/edit) sans couche de domaine dediee.

## 2) Ce qui a ete factorise (TicketV2)

### Nouveaux fichiers

- `src/pages/TicketV2/Profile.jsx`
- `src/pages/TicketV2/hooks/useTicketingController.js`
- `src/pages/TicketV2/services/bookingsApi.js`
- `src/pages/TicketV2/services/ticketPdf.js`
- `src/pages/TicketV2/ticketingData.js`

### Principes appliques

1. **Controller hook** (`useTicketingController`)  
   Centralise etats derives + handlers metier du parcours.
2. **Services dedies**
   - `bookingsApi.js`: creation de reservations API (avec JWT).
   - `ticketPdf.js`: generation PDF sortie du composant principal.
3. **Vue reutilisable**  
   `TicketingView` accepte maintenant un `basePath` et un `handlePaymentSubmit` injectable.
4. **Routes V2 isolees**  
   Nouveau namespace `/v2/...` sans casser le legacy.

## 3) Routes ajoutees

Dans `src/Profile.jsx`:

- `/v2/billeterie`
- `/v2/billeterie/:offerType`
- `/v2/billetterie`
- `/v2/billetterie/:offerType`

> Note: la V2 utilise `basePath = /v2/billeterie` en interne pour garder un chemin canonique.

## 4) Comment le systeme fonctionne (lecture metier)

### Etape 1: Choix de l'offre

- Si l'URL contient `:offerType` (`standard` ou `premium`), la page passe en mode reservation.
- Sinon, la page affiche les offres.

### Etape 2: Reservation

- L'utilisateur choisit date, heure, quantites par tarif.
- Le panier calcule:
  - `totalTickets`
  - `totalPrice`
- Une popup permet de saisir les noms/prenoms des titulaires.

### Etape 3: Complement premium (optionnel)

- En offre premium, ajout d'options VR (`premiumOptionQty`).
- Le total integre `PREMIUM_OPTION_PRICE`.

### Etape 4: Recap + identification

- Recapitulatif de commande.
- Etape identification (email/mot de passe) cote front.

### Etape 5: Paiement / creation

- V1 legacy: bascule locale vers succes.
- V2: appel API de creation de reservation(s), puis succes si OK.

### Etape 6: PDF

- Generation locale du PDF billet (QRCode + code-barres), telechargeable en page succes.

## 5) Connexion API - marche a suivre

Reference docs: `https://docs.sia-exposition.fr/docs/billetterie/`

### Endpoints exposes par la doc

- `POST /api/bookings/create`
- `GET /api/bookings/my`
- `PUT /api/bookings/transfer`
- `DELETE /api/bookings/delete`

### Regles metier importantes

- `date`: format `Y-m-d`
- `start_time`: `HH:mm` (09:30 -> 18:00, pas de 30 min)
- `type`: `classic` ou `vr`
- `nb_places`: 1 a 10
- Auth JWT obligatoire (header `Authorization: Bearer <token>`)

### Ce que fait deja la V2

- `bookingsApi.js` envoie la creation en JWT via `postJsonWithFallback`.
- Mapping actuel:
  - billets standards -> booking `classic` avec `nb_places = totalTickets`
  - options VR -> booking `vr` avec `nb_places = premiumOptionQty`

### Variables d'environnement a verifier

- `VITE_API_BASE_URL` doit pointer vers votre backend API.

Exemple `.env`:

```bash
VITE_API_BASE_URL=https://api.sia-exposition.fr
```

### Validation manuelle rapide

1. Se connecter pour avoir un `token` en localStorage.
2. Aller sur `/v2/billeterie`.
3. Faire une reservation complete.
4. Cliquer `Payer`.
5. Verifier:
   - pas d'erreur UI,
   - reservations creees cote API,
   - ecran succes puis PDF.

## 6) Prochaine phase de factorisation recommandee

1. Creer des composants de section (`OfferStep`, `ScheduleStep`, `RecapStep`, `PaymentStep`) pour reduire `TicketingView`.
2. Introduire un `TicketingContext` V2 pour limiter le prop drilling.
3. Ajouter une couche `schemas/validators` (normalisation heure/date, bornes nb_places).
4. Ajouter tests:
   - unitaires sur calculs (`promo`, `totaux`, `mapping payload API`),
   - integration sur le flux V2 (selection -> paiement API -> succes).

## 7) Points de vigilance

- La doc API indique des contraintes strictes: un depassement de `nb_places` ou un format horaire invalide est rejete.
- Sans token JWT valide, la creation echouera (comportement attendu).
- Le front V2 cree potentiellement 2 reservations (classic + vr) si option VR > 0.

