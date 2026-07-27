# syntax=docker/dockerfile:1

# --- Build -------------------------------------------------------------------
# Version alignée sur .nvmrc et sur le champ engines de package.json.
FROM node:22.12.0-alpine AS build
WORKDIR /app

# Dépendances d'abord : cette couche n'est refaite que si le lockfile change.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Runtime -----------------------------------------------------------------
# Apache, comme en prod : le .htaccess de public/ (recopié dans dist/ par Vite)
# garde la main sur le fallback SPA, le proxy /api, le cache et les MIME types.
FROM httpd:2.4-alpine

# Modules requis par public/.htaccess (commentés par défaut dans httpd.conf).
RUN sed -i -E \
      -e 's/^#(LoadModule (rewrite|proxy|proxy_http|headers|expires|deflate)_module)/\1/' \
      -e 's|^#ServerName www\.example\.com:80|ServerName localhost|' \
      /usr/local/apache2/conf/httpd.conf \
    && echo 'Include conf/extra/sia.conf' >> /usr/local/apache2/conf/httpd.conf

# AllowOverride FileInfo Indexes sur le DocumentRoot, comme demandé par le README.
COPY docker/apache/sia.conf /usr/local/apache2/conf/extra/sia.conf

COPY --from=build /app/dist/ /usr/local/apache2/htdocs/

COPY docker/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD wget -q -O /dev/null http://localhost/ || exit 1

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["httpd-foreground"]
