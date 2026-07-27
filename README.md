# SIA — site de l'exposition

Application React 19 + Vite, servie en statique par Apache. Le backend est un
service séparé, atteint via un proxy Apache (voir plus bas).

## Développement

```bash
nvm use            # Node 20.19+ ou 22.12+ (cf. .nvmrc)
npm ci             # installe exactement package-lock.json
npm run dev        # http://localhost:5173
npm run dev -- --host   # expose sur le réseau local (test mobile)
npm run lint
npm run build      # génère dist/
npm run preview    # sert dist/ tel qu'il sera en prod
```

Copier `.env.example` en `.env.local` si tu as besoin de surcharger la cible du
proxy de dev. Aucune variable n'est obligatoire.

En développement, c'est Vite qui proxifie `/api` (voir `vite.config.js`). En
production ce proxy n'existe plus : **Apache doit prendre le relais**, sinon
tous les appels API tombent sur le front et remontent du HTML.

## Déploiement (pré-prod et prod)

Le serveur récupère la branche et construit lui-même :

```bash
git fetch origin
git checkout preprod        # ou main pour la prod
git reset --hard origin/preprod
npm ci
npm run build
```

Puis publier le contenu de `dist/` dans la racine web (`rsync -a --delete
dist/ /var/www/html/` par exemple).

### Points d'attention

* **`npm ci`, pas `npm install`.** `package-lock.json` est versionné ; `npm ci`
  garantit que la pré-prod installe les mêmes versions que le poste de dev.
* **Ne pas créer `.htaccess` à la main sur le serveur.** Il vit dans
  `public/.htaccess` et Vite le recopie dans `dist/` à chaque build : un
  fichier posé manuellement serait écrasé au déploiement suivant.
* **`rsync --delete`** : les noms de fichiers de `dist/assets/` sont hashés,
  sans purge les anciens bundles s'accumulent indéfiniment.

### Configuration Apache

`public/.htaccess` couvre le routing React, les types MIME (`.wasm` pour le
décodeur Draco du hero, `.glb` pour les modèles du jeu), le cache et le proxy
API. Il suppose sur le vhost :

```apache
<Directory /var/www/html>
    AllowOverride FileInfo Indexes
    Require all granted
</Directory>
```

Modules requis : `mod_rewrite`, `mod_proxy`, `mod_proxy_http`, `mod_headers`,
`mod_expires`, `mod_deflate`.

> **Attention :** `ProxyPass` **n'est pas autorisé dans un `.htaccess`** — sa
> documentation ne l'accepte qu'en `server config`, `virtual host` et
> `directory`. L'y placer renvoie une erreur 500. `public/.htaccess` utilise
> donc le drapeau `[P]` de `mod_rewrite`, qui fonctionne en per-directory.

Si tu as la main sur le vhost, le proxy y est mieux placé — c'est plus rapide
et ça permet `ProxyPassReverse`. Dans ce cas, supprime le bloc `mod_proxy` de
`public/.htaccess` et ajoute :

```apache
SSLProxyEngine On
ProxyPass        /api http://api.sia-exposition.fr/api
ProxyPassReverse /api http://api.sia-exposition.fr/api
```

### Variables d'environnement

Le front appelle `/api/...` en chemin relatif et laisse Apache proxifier :
`VITE_API_BASE_URL` reste donc **vide**, et il n'y a aucun CORS à configurer.
Ne la renseigner que si l'API doit être appelée en cross-origin. Voir
`.env.example` pour la liste complète.

Rappel : toute variable `VITE_*` est inlinée en clair dans le bundle envoyé au
navigateur. Aucun secret ne doit y figurer.

## Docker

Alternative au déploiement Apache classique : une image autonome qui build le
front (`node:22.12.0-alpine`, cf. `.nvmrc`) puis sert `dist/` avec le même
Apache et le même `.htaccess` qu'en prod (`httpd:2.4-alpine`).

```bash
docker compose up -d --build   # http://localhost:8080
```

Sans compose :

```bash
docker build -t sia-web .
docker run -d -p 8080:80 sia-web
```

* **Cible du proxy /api** : variable `API_PROXY_TARGET` (déjà renseignée dans
  `docker-compose.yml`). L'entrypoint réécrit la règle du `.htaccess` au
  démarrage du conteneur ; sans elle, la valeur par défaut du `.htaccess`
  s'applique.
* **TLS** : assuré par le **tunnel Cloudflare** de l'hôte — le conteneur
  reste en HTTP, l'ingress du `config.yml` global cible
  `http://localhost:8080`.
* Les fichiers de config vivent dans `docker/` (`apache/sia.conf`,
  `docker-entrypoint.sh`). Le `Dockerfile` active les modules Apache requis
  par `public/.htaccess` ; si tu modifies l'un, pense à l'autre.

## Vérifications après déploiement

* Rafraîchir directement `/billetterie` : doit répondre 200, pas 404.
  *(C'est le test du fallback SPA.)*
* Onglet réseau sur la page d'accueil : `draco_decoder.wasm` doit arriver en
  `Content-Type: application/wasm`.
* Une connexion : `POST /api/auth/login` doit renvoyer du JSON, pas du HTML.
  *(Du HTML = le proxy ne prend pas, la requête est tombée sur `index.html`.)*
* `dist/assets/*.js` doit sortir avec `Cache-Control: immutable`, et
  `index.html` avec `no-cache`.
