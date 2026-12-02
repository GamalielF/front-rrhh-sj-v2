import { AppEnvironment } from './env.model';

/**
 * Servidor de PRUEBAS desplegado con docker compose (modelo Argos). La imagen usa este archivo (ARG ENTORNO=pruebas).
 * Se llama «pruebas» y no «test» porque el ejecutor de pruebas toma cualquier *.test.ts por una prueba.
 * Todas las URL son RELATIVAS al mismo sitio (https://<servidor>:<puerto>/): el nginx del contenedor del front las reenvía
 *   /rrhh-roll-administration/ -> backend, /authenticator/ -> login de test, /api-ad/ -> datos del usuario.
 * Así no hay CORS y la misma imagen sirve en cualquier servidor y puerto.
 */
export const env: AppEnvironment = {
    production: false,
    enableDebugLogin: false,
    mesesFuturosPermitidos: 12,
    auth: {
        loginUrl: '/authenticator/api/v1/auth/login',
        logoutUrl: '/authenticator/api/v1/auth/logout',
        mfaVerifyUrl: '/authenticator/api/v1/auth/mfa/verify',
        refreshUrl: '/authenticator/api/v1/auth/refresh',
    },
    api: {
        baseUrl: '/',
        userProfileUrl: '/api-ad/Usuarios/busca-usuario',
        rolesPagoApiUrl: '/rrhh-roll-administration/',
    },
    ui: {
        systemTitle: 'S.I.R.P.A - Cooperativa de Ahorro y Crédito San José Ltda.',
        systemDescription: 'Sistema de Rol de Pagos Administrado',
        logoSrc: 'img/logo-blue.png',
        backgroundImage: '/img/sanjose-bg.jpg',
    },
};
