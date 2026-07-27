#!/bin/sh
set -e

# Remplace la cible du proxy /api dans le .htaccess.
# Si API_PROXY_TARGET est défini, la règle est réécrite au démarrage.
# Éviter '|', '&' et '#' dans la valeur (délimiteurs sed).
if [ -n "$API_PROXY_TARGET" ]; then
    sed -i "s|http://api\.sia-exposition\.fr|${API_PROXY_TARGET%/}|g" \
        /usr/local/apache2/htdocs/.htaccess
fi

exec "$@"
