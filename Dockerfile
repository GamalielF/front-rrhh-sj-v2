# =====================================================================================================
# SIRPA - imagen del front (modelo Argos): Angular compilado + nginx con HTTPS que reenvía el API.
#   docker build -t coacsanjoseltda/apps-coacsanjose:sirpa-frontend-v2 .
# La imagen NO lleva certificados ni claves: el certificado se monta en /etc/nginx/ssl al levantar el compose.
# =====================================================================================================

# --- construcción ---
# Debian (no Alpine): las dependencias nativas de Angular (esbuild, lmdb, parcel) traen binarios para glibc
FROM node:24-bookworm-slim AS build
WORKDIR /app
# La misma versión de pnpm que declara package.json ("packageManager")
RUN npm install -g pnpm@12.15.0
COPY . .
RUN pnpm install --frozen-lockfile

# ENTORNO elige src/env/env.<ENTORNO>.ts (no puede llamarse "test": el ejecutor de pruebas lo tomaría por una prueba).
# src/env/index.ts exporta env.dev; aquí se cambia esa línea SOLO dentro de la imagen. Si el archivo no existe, falla.
# env.pruebas.ts usa rutas RELATIVAS (/rrhh-roll-administration/, /authenticator/, /api-ad/): la imagen sirve en
# cualquier servidor y puerto sin reconstruirla; nginx.conf reenvía esas rutas.
ARG ENTORNO=pruebas
RUN sed -i -E "s#'\./env\.(dev|prod)'#'./env.${ENTORNO}'#" projects/roles_de_pago_sj/src/env/index.ts \
 && grep -q "env.${ENTORNO}" projects/roles_de_pago_sj/src/env/index.ts \
 && pnpm exec ng build roles_de_pago_sj --configuration production --base-href /

# --- ejecución ---
# nginx que NO corre como root: HTTPS en 8443 (se publica en el puerto que asigne TI) y /healthz en 8080
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/roles_de_pago_sj/browser/ /usr/share/nginx/html/
EXPOSE 8443 8080
