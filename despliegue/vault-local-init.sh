#!/bin/sh
# SOLO PARA PROBAR EN SU PC: carga en el Vault local el MISMO vault-test.json que se entrega a TI,
# completando sus <...> con los valores locales (localhost, clave local de la base, correo de prueba).
set -e
sed -e "s#<MISMA CLAVE QUE MYSQL_PASSWORD de sirpa.env>#${MYSQL_PASSWORD}#" \
    -e "s#https://<servidor-de-pruebas>:<puerto-sirpa>#https://localhost:${PUERTO_SIRPA}#g" \
    -e "s#\"correo_redirigir_a\": \"\"#\"correo_redirigir_a\": \"${CORREO_REDIRIGIR_A}\"#" \
    /despliegue/vault-test.json > /tmp/test.json
if grep -q '<' /tmp/test.json; then echo "[vault-local] Quedaron valores sin completar en vault-test.json"; exit 1; fi
vault kv put secret/coacsanjose/rrhh-roll-administration/test @/tmp/test.json >/dev/null
echo "[vault-local] secret/coacsanjose/rrhh-roll-administration/test cargado (correo_redirigir_a=${CORREO_REDIRIGIR_A:-vacío})"
