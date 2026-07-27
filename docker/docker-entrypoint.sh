#!/bin/sh
set -e

# Surcharge optionnelle de la cible du proxy /api.
# public/.htaccess pointe en dur vers http://api.sia-exposition.fr : si
# API_PROXY_TARGET est défini, on réécrit la règle au démarrage du conteneur.
# Éviter les caractères '|', '&' et '#' dans la valeur (délimiteurs sed).
if [ -n "$API_PROXY_TARGET" ]; then
    sed -i "s|http://api\.sia-exposition\.fr|${API_PROXY_TARGET%/}|g" \
        /usr/local/apache2/htdocs/.htaccess
fi

exec "$@"
