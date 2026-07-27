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

## Déploiement Docker (préféré)

L'image construit le front (`node:22.12.0-alpine`, cf. `.nvmrc`) puis le sert
avec Apache (`httpd:2.4-alpine`) et le même `.htaccess` qu'en production.
**0 vulnérabilités** (npm audit — dernières dépendances).

```bash
git fetch origin
git reset --hard origin/prod  # ou le tag de la release : v1.1.2
docker compose up -d --build
```

Le site répond sur `http://localhost:8080`. Pour le HTTPS, voir plus bas.

### Configuration

| Variable | Rôle | Défaut |
|---|---|---|
| `API_PROXY_TARGET` | Cible du proxy `/api` réécrite dans le `.htaccess` au démarrage | `http://api.sia-exposition.fr` |

Le service est connecté au réseau externe **`heartbeat-net`** (créé par
cloudflared sur le serveur). Depuis un autre conteneur de ce réseau, le site
est joignable à `http://sia-exposition:80`.

### TLS (Cloudflare Tunnel)

Le chiffrement est terminé par Cloudflare. Le trafic arrive via le tunnel
jusqu'au serveur, puis en HTTP local jusqu'au conteneur. Aucun certificat
à gérer.

**Si cloudflared tourne sur l'hôte** (service systemd) — l'ingress du
`config.yml` cible `http://localhost:8080`.

**Si cloudflared tourne en conteneur** sur `heartbeat-net` — l'ingress cible
`http://sia-exposition:80`.

Test rapide sans config (depuis le serveur) :

```bash
cloudflared tunnel --url http://localhost:8080
```

Renvoie une URL `https://hash.trycloudflare.com` valide tant que le
process tourne.

### Structure des fichiers Docker

```
docker/
├── apache/
│   └── sia.conf               # AllowOverride FileInfo Indexes
├── docker-entrypoint.sh        # réécrit API_PROXY_TARGET dans .htaccess
├── Dockerfile                  # multi-stage : build → httpd
└── docker-compose.yml          # orchestration
```

### Mise à jour

```bash
git fetch origin
git reset --hard origin/main
docker compose down --remove-orphans
docker compose up -d --build
```

### Vérifications

```bash
curl -o /dev/null -w '%{http_code}' http://localhost:8080/           # → 200
curl -o /dev/null -w '%{http_code}' http://localhost:8080/billetterie # → 200
curl -sI http://localhost:8080/assets/main-*.js | grep immutable      # → public, immutable
curl -sI http://localhost:8080/draco/draco_decoder.wasm | grep wasm   # → application/wasm
```

---

## Déploiement legacy (Apache direct, sans Docker)

Le serveur récupère la branche et construit lui-même :

```bash
git fetch origin
git checkout main
git reset --hard origin/main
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

## Vérifications après déploiement

* Rafraîchir directement `/billetterie` : doit répondre 200, pas 404.
  *(C'est le test du fallback SPA.)*
* Onglet réseau sur la page d'accueil : `draco_decoder.wasm` doit arriver en
  `Content-Type: application/wasm`.
* Une connexion : `POST /api/auth/login` doit renvoyer du JSON, pas du HTML.
  *(Du HTML = le proxy ne prend pas, la requête est tombée sur `index.html`.)*
* `dist/assets/*.js` doit sortir avec `Cache-Control: immutable`, et
  `index.html` avec `no-cache`.
