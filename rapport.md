# Rapport de finition — SIA

Rédigé le 9 juillet 2026. Cinq chantiers sur cinq branches empilées, aucune poussée.

```
main
 └── chore/dette-de-code        edd2170
      └── feat/finition-produit  23d3e3c
           └── perf/poids-et-bundle  5c6cc94
                └── a11y/rgaa          cfb994e
                     └── ui/navbar-polish  cc7394d   ← branche courante
```

Les branches s'empilent : `ui/navbar-polish` contient tout. Tu peux la merger
seule, ou relire chantier par chantier en comparant chaque branche à sa parente.

## Situation

| | Avant | Après |
|---|---|---|
| ESLint | 10 erreurs, 16 warnings | 0 / 0 |
| `npm audit` | 9 vulnérabilités (3 hautes) | 0 |
| Page d'accueil (transfert réel) | 6 589 ko | 950 ko |
| Page billetterie | ~1,5 Mo | 197 ko |
| Chunk JS d'entrée | 1 164 ko (336 ko gzip) | 312 ko (102 ko gzip) |
| `dist/` | 100 Mo | 66 Mo |
| `dist/` hors trailer et podcast | 15,3 Mo | 6,4 Mo |
| Parité i18n | 366 / 367 clés | 446 / 446 |
| Violations axe-core | non mesuré | 0 sur 9 pages, en 380 px et 1280 px |
| Hauteur navbar mobile | 158 px (297 px sur la home) | 79 px |
| Débordement horizontal | `/a-propos` +116 px, `/login` +5 px | aucun |

Le poids de la page d'accueil est mesuré sur le build de production, comparé à un
build de `main` servi en parallèle. Ce n'est pas une estimation.

---

## Chantier 1 — Dette de code

**Fait.** Lint à zéro, code mort supprimé, lecture du JWT unifiée dans
`src/utils/authSession.js` (elle existait en quatre exemplaires divergents).

Bugs corrigés au passage :

- Le profil calculait les messages de succès du changement de mot de passe et
  les erreurs de suppression, mais ne les affichait jamais.
- L'overlay de rappel des touches de la salle 4 n'était jamais monté.
- `t` manquait dans les dépendances de 12 hooks de la billetterie : changer de
  langue en cours de réservation laissait les messages dans l'ancienne langue.
- `/backoffice/experience` rendait deux `BackOfficeLayout` imbriqués et n'était
  liée depuis nulle part. Route et composant supprimés.

**Vérifié** dans le navigateur : `ProtectedRoute` et `AdminRoute` testés sur
quatre cas (pas de token, token expiré, token non-admin, token admin).

### Reste à faire

- **L'overlay de la salle 4 n'est pas exercé de bout en bout.** Il faudrait finir
  les trois premières salles du jeu. Le branchement est direct (`keyboardHints`
  non vide ⇒ affichage) mais non prouvé à l'usage.
- **`.gitignore` s'ignore lui-même** (`\.gitignore` y figure) et prétend exclure
  `package-lock.json`, qui est pourtant suivi par git. Incohérence à trancher.
- `useTicketingController.js` fait 930 lignes et `TicketingView.jsx` 940, pilotée
  par une cinquantaine de props. Ça marche, c'est lisible, mais un découpage par
  étape du tunnel (date/horaire, billets, récapitulatif, paiement) rendrait le
  tout nettement plus maniable. Non fait : gros refactor, hors périmètre.

---

## Chantier 2 — Finition produit

**Fait.** La favicon était cassée (`index.html` pointait vers `/vite.svg`,
absent du dépôt). Générés : `favicon-32.png`, `favicon.png`,
`apple-touch-icon.png`, et une carte Open Graph 1200×630.

`<html lang>`, `<title>` et la meta description suivent désormais la langue.
Le jeu (`game.js` et les quatre salles) était intégralement en français en dur :
~55 chaînes extraites, `t` injecté via `options.t`.

Bugs corrigés au passage :

- `room3` n'envoyait ni `found` ni `total` : le HUD affichait
  « Progression : undefined/undefined leviers ».
- L'encart d'instructions testait `title.includes("transition")`, ce qui échoue
  dès qu'on passe en anglais. Le jeu émet maintenant un drapeau `isTransition`.

**Vérifié** : HUD du jeu joué en anglais puis en français, `lang`/titre/description
qui basculent, favicon servie.

### Reste à faire

- **Le domaine de production dans `index.html` est à confirmer.**
  J'ai mis `https://sia-exposition.fr/` (déduit des mentions légales, qui citent
  cette adresse). `og:image` **doit** être une URL absolue : Facebook et LinkedIn
  ignorent les chemins relatifs. Si le domaine change, deux lignes à corriger.
- **Les pages légales restent en français uniquement.** Choix délibéré : les
  mentions légales relèvent du droit français et sont couramment monolingues, et
  je ne voulais pas rédiger du texte juridique en anglais à ta place. À trancher.
- **Le back-office est normalisé en français, pas internationalisé.** Il mélangeait
  « Chargement des réservations… » et « Loading users… ». Comme il ne sert qu'à
  deux administrateurs, j'ai uniformisé plutôt que d'ajouter 30 clés. Si le
  back-office doit devenir bilingue, c'est à refaire.
- **Le changement de langue en cours de partie ne retraduit pas le HUD déjà
  affiché.** Les chaînes sont figées au moment où le jeu les émet. La partie
  suivante sera dans la bonne langue. Corriger demanderait de stocker les clés
  plutôt que les chaînes dans `uiState`.
- L'image Open Graph est le logo sur fond de marque. Tu voulais une planche pour
  montrer le propos critique de l'expo ; j'ai gardé le logo parce que la vignette
  circule **sans** son commentaire (sur LinkedIn ou WhatsApp, la planche apparaît
  seule, sans la page qui la décode) et qu'une planche à neuf cases est illisible
  en 1200×630. C'est ton appel : une ligne dans `index.html`.

---

## Chantier 3 — Poids et performance

**Fait.** 27,5 Mo d'images converties en WebP à leur taille d'affichage, soit
2,4 Mo. Le logo de la navbar faisait **9010×11373 pixels et 2,88 Mo** pour un
rendu à 70 px ; il pèse 20 ko.

Le hero de la home importait Three.js statiquement, ce qui envoyait le moteur 3D
dans le chunk d'entrée — chargé jusque sur la billetterie. Il est passé en `lazy`,
avec un fallback qui garde le `<h1>` et le CTA à l'écran pendant le chargement.
Toutes les routes sauf la home sont en `lazy`, et `three`/`gsap` ont leur chunk.

~9 Mo d'assets morts supprimés, dont `chat.glb` (3,4 Mo) et `chat-v1.glb` (2,9 Mo)
alors que seul `chat-v2.glb`, qui fait 50 ko, est chargé.

**Vérifié** : rendu identique à la référence, aucune image cassée, Three.js absent
de `/planches` et `/billetterie`.

### Reste à faire

- **La lecture du trailer n'est pas vérifiée.** Elle échoue dans le Chrome piloté
  que j'utilise (`readyState` reste à 0), **mais identiquement sur `main`** : ce
  n'est donc pas une régression de `preload="none"`. Les codecs (VP9/Opus,
  H.264/AAC) et les requêtes `Range` du serveur sont corrects. **À tester à la
  main sur ta machine**, c'est le seul point du chantier que je n'ai pas pu clore.
- Le trailer pèse encore 49 Mo (28 Mo de MP4 + 22 Mo de WebM) et le podcast 10 Mo.
  Grâce à `preload="none"` ils ne sont plus téléchargés au chargement, mais
  quiconque clique sur lecture les tire en entier. Un ré-encodage (CRF plus élevé,
  720p) diviserait ça par trois ou quatre. Non fait : hors périmètre code.
- Les polices (~700 ko de WOFF/WOFF2) sont chargées sans `font-display: swap`
  ni préchargement. Gain modeste mais réel sur le premier rendu.
- Aucune balise `<link rel="preload">` sur le chunk `three`. La home pourrait le
  précharger pendant que le reste s'affiche.

---

## Chantier 4 — Accessibilité / RGAA

**Fait.** Audit `axe-core` (wcag2a, wcag2aa, wcag21a, wcag21aa) sur huit pages :
`/`, `/planches`, `/univers`, `/a-propos`, `/login`, `/profile`,
`/billetterie/standard`, `/backoffice/users`. **Zéro violation restante.**

Deux violations relevées et corrigées : 11 cellules de calendrier rendues en
`<button disabled>` vides (critique), et un contraste à 4,27:1 sur le bouton
« Retour ».

Le plus important est ce qu'`axe` ne voit pas. Un hook `useDialogA11y` gère
maintenant, pour les quatre modales du site, la fermeture par `Escape`, le
déplacement du focus à l'ouverture, son piégeage dans le dialogue et sa
restitution à l'élément déclencheur.

**Bug notable** : la modale du back-office portait `role="button"` et un
`onKeyDown` qui fermait sur Entrée **ou Espace**. Comme elle sert à éditer un
utilisateur, taper une espace dans un champ nom fermait la fenêtre.

**Vérifié** au clavier : ouverture, `Escape`, cycle de `Tab` piégé, focus rendu,
et saisie d'une espace dans un champ sans fermeture.

### Deux bugs trouvés en testant, sans rapport avec l'accessibilité

- **Le calendrier de réservation était inutilisable.** Il démarrait sur mars 2026
  codé en dur : en juillet 2026, il s'ouvrait sur un mois dont les 31 jours
  étaient désactivés, sans rien de réservable et sans indice qu'il fallait cliquer
  quatre fois sur « › ». Il part désormais du mois courant, borné à l'ouverture de
  l'exposition. **C'est probablement le bug le plus grave de cette session.**
- Le bouton « Mon compte » de la page de confirmation d'achat menait à
  `/auth/profile`, route qui n'existe pas : 404 juste après un paiement.

### Reste à faire

- **Le jeu 3D n'a aucun équivalent accessible.** Le canvas est annoncé et déclare
  franchement cette limite, mais l'expérience reste inaccessible au clavier seul
  et aux lecteurs d'écran. C'est structurel, pas réparable par une balise.
- **Aucun test avec un vrai lecteur d'écran** (VoiceOver, NVDA). `axe` couvre
  30 à 40 % des critères ; le reste demande un passage manuel.
- **Le tunnel de paiement complet n'a pas été audité** : je me suis arrêté à la
  popup des porteurs de billets. Les étapes identification, paiement et
  confirmation n'ont pas reçu de passage `axe`.
- Le contraste n'a été vérifié que sur les états rendus au moment du scan. Les
  états `:hover`, `:disabled` et les messages d'erreur n'ont pas été mesurés.
- `Modal.jsx` porte un `aria-label` en dur (« Fenêtre de dialogue ») : correct,
  mais un `aria-labelledby` pointant sur le titre réel serait meilleur.

---

## Chantier 5 — UI / polish

**Fait.** Toutes les décisions esthétiques ont été validées avant application.

**Navbar mobile.** La rangée `"actions actions"` s'étendait sur les deux colonnes
`auto` et gonflait leurs largeurs : le logo et MENU se retrouvaient mal placés, et
RÉSERVER collé au bord gauche. Une rangée unique (logo | actions | MENU) la fait
passer de 158 px à 79 px. Le menu se déplie avec une animation
(`grid-template-rows` de `0fr` à `1fr`), neutralisée sous `prefers-reduced-motion` ;
replié, il porte `inert` et sort du parcours clavier.

**Nav desktop.** `.siteNav` n'avait **aucun** `background`. La prop
`backgroundColor`, passée par chaque page, n'alimentait que le fond du menu
déroulant. La barre repose désormais sur le fond de page, gagne une bordure basse
et devient collante. La home et le parcours immersion la superposent à un visuel :
ils gardent leur fond propre.

**Bugs trouvés en parcourant le site :**

- Sur la home mobile, le menu était **déplié en permanence**. `homepage.css`
  redéfinissait `.hp-nav.homepage` en grille 3 colonnes sans media query, et
  `.hp-nav > nav` (0,1,1) l'emportait sur le `display: none` du module (0,1,0).
  La barre y faisait 297 px de haut.
- Le menu mobile de la home reposait sur un panneau noir à 8 %, quasi transparent,
  au-dessus du hero 3D. Selon la zone traversée, le lien actif (noir, faute
  d'`activeColor`) **ou** les autres (`#eee`) tombaient à 1,97:1. Désormais
  13,57:1 et 16,38:1 sur un panneau opaque.
- `.siteNav.homepage` du module n'a **jamais** rien fait : CSS Modules hashe
  `.homepage` alors que le JSX pose la chaîne littérale.
- `/a-propos` défilait horizontalement (472 px de contenu pour 356 px) : titre
  figé à `5rem` et logo à `440px`, jamais réinitialisés sous 680 px.
- `/login` débordait de 5 px : `.login-shell` est un item flex de `main.content`
  et, sans `min-width: 0`, refusait de descendre sous sa largeur de contenu.
- `.ticket-cta` affichait `#f8fbfe` sur le teal, soit 4,47:1. Cette page,
  `/billetterie`, n'avait jamais été auditée au chantier 4 — seule
  `/billetterie/standard` l'avait été.
- Le back-office gardait « Dashboard », « Overview of recent activity »,
  « Error: », « Missing auth token… », et mélangeait `Error:` et `Erreur :`.

**Effet de bord assumé :** passer `activeColor` à la home teinte aussi la bordure
du bouton RÉSERVER et du cercle profil, du noir au doré. Sur le dégradé sombre de
la barre, c'est plus lisible qu'avant. J'ai ajouté `langColor="#eee"` dans la
foulée : le sélecteur de langue était noir sur ce même dégradé.

### Reste à faire

- **Aucun test sur un vrai téléphone.** Tout a été mesuré dans des `iframe` de
  360 à 380 px, ce qui applique fidèlement les media queries mais ne reproduit ni
  le pouce, ni la barre d'URL mobile, ni `100dvh` sur iOS.
- **L'animation du menu n'a pas pu être observée en temps réel** : dans le Chrome
  piloté, l'onglet est en arrière-plan et `requestAnimationFrame` ne s'exécute
  jamais (0 frame en 600 ms). J'ai fait avancer les transitions à la main via
  `getAnimations()` et relevé l'interpolation (2 → 30 → 92 → 114 → 118 px), donc
  elle est correcte, mais **à regarder de tes yeux**.
- `.hp-logo`, `.hp-logo-mark`, `.hp-nav-list`, `.hp-nav-link` dans `homepage.css`
  ne ciblent aucun élément rendu : la navbar utilise des classes de module. Encore
  du CSS mort, non supprimé faute de validation.
- La navbar collante peut masquer une ancre visée par un lien interne. Aucun lien
  d'ancrage n'existe aujourd'hui hors de `/planches` (qui a sa propre barre fixe
  et son `scroll-margin`), mais `scroll-padding-top` serait à prévoir.
- Le back-office est normalisé en français, toujours pas internationalisé.

---

## Les blocages

Les six points de ce rapport qui reposent sur la lecture du code ou une mesure
indirecte, et non sur une observation directe. Ce sont eux qu'il faut lever.

1. **La lecture du trailer.** Échoue dans mon navigateur piloté (`readyState`
   reste à 0), **mais identiquement sur `main`**. Codecs (VP9/Opus, H.264/AAC) et
   requêtes `Range` corrects. Ce n'est donc pas une régression de `preload="none"`,
   mais ça reste à confirmer à la main.
2. **L'animation du menu mobile.** L'onglet piloté est en arrière-plan, donc
   `requestAnimationFrame` ne tourne pas : les neuf transitions sont créées et
   `running` mais gelées à `currentTime: 0`. Avancées manuellement, elles
   interpolent correctement. À regarder en vrai.
3. **L'overlay de rappel des touches de la salle 4.** Nécessite de finir les trois
   premières salles du jeu.
4. **La modale du back-office en conditions réelles.** L'API n'a pas répondu depuis
   mon poste. Son comportement clavier est vérifié via la popup des porteurs de
   billets, qui utilise le même hook.
5. **Le tunnel de paiement au-delà de la sélection des billets** (identification,
   paiement, confirmation) n'a reçu ni passage `axe`, ni test clavier.
6. **Aucun test sur un appareil réel**, ni avec un lecteur d'écran (VoiceOver, NVDA).
   `axe` couvre 30 à 40 % des critères RGAA.

Tout le reste a été exercé dans un navigateur, sur le build de production quand la
mesure l'exigeait.
