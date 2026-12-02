import { env as desarrollo } from './env.dev';
import { env as produccion } from './env.prod';
import { env as pruebas } from './env.pruebas';

describe('entornos', () => {
  it('producción solo deja abrir un período hasta el mes siguiente', () => {
    expect(produccion.mesesFuturosPermitidos).toBe(12);
  });

  it('desarrollo deja abrir meses por delante para poder ensayar, pero con un tope', () => {
    expect(desarrollo.mesesFuturosPermitidos).toBeGreaterThan(1);
    expect(desarrollo.mesesFuturosPermitidos).toBeLessThanOrEqual(24);
  });

  it('los dos entornos apuntan al mismo contrato de claves', () => {
    expect(Object.keys(produccion).sort()).toEqual(Object.keys(desarrollo).sort());
  });

  // Recorre también los grupos anidados (auth, api, ui) para devolver cada texto con su ruta: "api.baseUrl"
  const textos = (obj: object, prefijo = ''): [string, string][] =>
    Object.entries(obj).flatMap(([clave, valor]) =>
      typeof valor === 'string' ? [[prefijo + clave, valor] as [string, string]]
        : valor && typeof valor === 'object' ? textos(valor, `${prefijo}${clave}.`) : []);

  it('el entorno de pruebas tiene las mismas claves que desarrollo y usa rutas relativas del mismo sitio', () => {
    expect(textos(pruebas).map(([c]) => c).sort()).toEqual(textos(desarrollo).map(([c]) => c).sort());
    for (const [clave, valor] of textos(pruebas)) {
      expect(valor, clave).not.toMatch(/localhost|127\.0\.0\.1/);
      // Modelo Argos: el nginx del contenedor del front reenvía estas rutas; una URL absoluta rompería ese esquema
      if (/url$/i.test(clave)) expect(valor, clave).toMatch(/^\/(?!\/)/);
    }
  });

  it('las rutas de pruebas son las que reenvía nginx.conf', () => {
    expect(pruebas.api.rolesPagoApiUrl).toBe('/rrhh-roll-administration/');
    expect(pruebas.api.userProfileUrl.startsWith('/api-ad/')).toBe(true);
    for (const url of Object.values(pruebas.auth)) expect(url.startsWith('/authenticator/')).toBe(true);
  });

  it('test nunca deja entrar sin credenciales', () => {
    expect(pruebas.enableDebugLogin).toBe(false);
  });
});
