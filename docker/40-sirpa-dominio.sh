#!/bin/sh
# =====================================================================================================
# SIRPA: al ARRANCAR el contenedor cambia el dominio con el que se compiló el front.
# Así UNA misma imagen sirve para cualquier servidor (la que se sube al repositorio de la cooperativa):
#     docker run -e DOMINIO=<dominio-del-servidor> [-e DOMINIO_AUTH=<dominio-del-login>] ...
# Sin DOMINIO se queda con el dominio de la compilación. Sin DOMINIO_AUTH, el login sigue donde estaba.
# Lo ejecuta solo la entrada de nginx (todo script de /docker-entrypoint.d/ corre antes de arrancar nginx).
# =====================================================================================================
set -eu
DIR=/usr/share/nginx/html/roles-de-pago
ESTADO=/usr/share/nginx/sirpa/dominio-actual    # dominios que tienen hoy los archivos (fuera de la carpeta publicada)
[ -f "$ESTADO" ] || exit 0
. "$ESTADO"                                       # define DOMINIO_ACTUAL y AUTH_ACTUAL

NUEVO="${DOMINIO:-$DOMINIO_ACTUAL}"
NUEVO_AUTH="${DOMINIO_AUTH:-$AUTH_ACTUAL}"
valido() { echo "$1" | grep -Eq '^[A-Za-z0-9.-]+(:[0-9]+)?$'; }
valido "$NUEVO"      || { echo "SIRPA: DOMINIO no válido: '$NUEVO' (sin https:// ni barras)" >&2; exit 1; }
valido "$NUEVO_AUTH" || { echo "SIRPA: DOMINIO_AUTH no válido: '$NUEVO_AUTH'" >&2; exit 1; }

if [ "$NUEVO" != "$DOMINIO_ACTUAL" ] || [ "$NUEVO_AUTH" != "$AUTH_ACTUAL" ]; then
  e() { printf '%s' "$1" | sed 's/[.]/\\./g'; }  # el punto del dominio, literal en la expresión
  for f in "$DIR"/*.js; do
    sed -i -e "s#https://$(e "$AUTH_ACTUAL")/authenticator/#@@SIRPA_AUTH@@#g" \
           -e "s#https://$(e "$DOMINIO_ACTUAL")/#https://$NUEVO/#g" \
           -e "s#@@SIRPA_AUTH@@#https://$NUEVO_AUTH/authenticator/#g" "$f"
  done
  printf 'DOMINIO_ACTUAL=%s\nAUTH_ACTUAL=%s\n' "$NUEVO" "$NUEVO_AUTH" > "$ESTADO"
fi
echo "SIRPA: front para https://$NUEVO/roles-de-pago/ (login en https://$NUEVO_AUTH/authenticator/)"
