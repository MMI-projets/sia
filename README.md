# Guide de Restauration / Déploiement React (Vite) sur Apache

Ce document détaille la procédure pour compiler votre projet en local et le transférer sur un serveur via FTP/SFTP.

## 1. Préparation du Build (Local)

Avant le transfert, vous devez générer les fichiers statiques optimisés que le serveur Apache pourra lire.

1.  Ouvrez votre terminal dans le dossier racine du projet.
2.  Assurez-vous que vos variables d'environnement (si utilisées) sont correctes dans votre fichier `.env.production`.
3.  Lancez la commande :
    ```bash
    npm run build
    ```
4.  Un dossier nommé **`dist/`** sera créé. C'est le contenu de ce dossier (et non le projet entier) qu'il faudra transférer.

---

## 2. Configuration du Proxy API (Apache)

Puisque vous utilisez un proxy en développement (`vite.config.js`), celui-ci ne fonctionne plus en production. Apache doit prendre le relais pour rediriger les appels API vers votre backend.

### Création du fichier `.htaccess`
À la racine de votre dossier **`dist/`** (avant le transfert) ou directement sur le serveur, créez un fichier nommé `.htaccess` et collez-y ceci :

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On

  # --- CONFIGURATION DU PROXY API ---
  # Remplacez /api par votre préfixe et l'URL par celle de votre backend
  SSLProxyEngine On
  ProxyPass /api http://votre-api-backend.com/api
  ProxyPassReverse /api http://votre-api-backend.com/api

  # --- GESTION DU ROUTING REACT ---
  # Redirige toutes les requêtes vers index.html pour éviter les erreurs 404 au rafraîchissement
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_FILENAME} !-l
  RewriteRule . /index.html [L]
</IfModule>
```

> **Note :** L'utilisation de `ProxyPass` nécessite que les modules `mod_proxy` et `mod_proxy_http` soient activés sur votre serveur Apache.

---

## 3. Transfert via FileZilla

1.  **Connexion :** Lancez FileZilla et connectez-vous à votre serveur (Hôte, Identifiant, Mot de passe).
2.  **Navigation :**
    * À gauche (**Site local**) : Allez dans le dossier `dist/` de votre projet.
    * À droite (**Site distant**) : Allez dans le répertoire web de votre serveur (généralement `/var/www/html/` ou `public_html/`).
3.  **Nettoyage :** Si vous effectuez une restauration, supprimez les anciens fichiers sur le serveur distant (gardez une sauvegarde si nécessaire).
4.  **Transfert :** Sélectionnez tout le contenu du dossier **`dist/`** (incluant le `.htaccess` et le dossier `assets/`) et glissez-le vers la fenêtre de droite.

---

## 4. Vérifications finales

* **Permissions :** Assurez-vous que les fichiers transférés ont des droits de lecture suffisants (généralement `644` pour les fichiers et `755` pour les dossiers).
* **Cache :** Videz le cache de votre navigateur ou testez en mode navigation privée.
* **Logs :** Si vous obtenez une erreur 500, vérifiez les logs d'Apache (souvent dans `/var/log/apache2/error.log`).

---

### Résumé de la structure sur le serveur
Une fois terminé, votre répertoire distant doit ressembler à ceci :
```text
/var/www/html/
├── assets/          # JS et CSS compilés
├── index.html       # Point d'entrée
├── .htaccess        # Config de redirection et Proxy
└── favicon.ico      # Icône
```