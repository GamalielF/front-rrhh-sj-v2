import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AUTH_CONFIG, AuthService, authInterceptor } from '@lumen/auth';

/**
 * Al autenticador (login, MFA, renovación) nunca se le envía el token guardado: si es viejo, el autenticador
 * responde 401 y el usuario no puede volver a entrar desde el modal "Tu sesión caducó".
 * A las demás APIs (SIRPA, consulta de usuarios) sí se les envía.
 */
describe('interceptor: token Bearer y autenticador', () => {
  const config = {
    loginUrl: '/authenticator/api/v1/auth/login',
    mfaVerifyUrl: '/authenticator/api/v1/auth/mfa/verify',
    refreshUrl: '/authenticator/api/v1/auth/refresh',
    loginRedirectUrl: '/login',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AUTH_CONFIG, useValue: config },
        { provide: AuthService, useValue: { getToken: () => 'token.viejo.guardado', canRefresh: () => false, getUser: () => null } },
      ],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it.each([config.loginUrl, config.mfaVerifyUrl, config.refreshUrl])('no envía el token guardado a %s', (url) => {
    TestBed.inject(HttpClient).post(url, {}).subscribe();
    const peticion = TestBed.inject(HttpTestingController).expectOne(url);
    expect(peticion.request.headers.has('Authorization')).toBe(false);
    peticion.flush({});
  });

  it('sí envía el token a SIRPA', () => {
    TestBed.inject(HttpClient).get('/rrhh-roll-administration/api/v1/roles-pago/mi-perfil').subscribe();
    const peticion = TestBed.inject(HttpTestingController).expectOne((r) => r.url.includes('mi-perfil'));
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer token.viejo.guardado');
    peticion.flush({});
  });
});
