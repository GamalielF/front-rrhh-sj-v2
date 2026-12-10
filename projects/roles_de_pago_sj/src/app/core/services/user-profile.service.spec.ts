import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { ApiService } from '@lumen/http';
import { SKIP_AUTH } from '@lumen/auth';
import { UserProfileService } from './user-profile.service';

describe('UserProfileService', () => {
  const api = { get: vi.fn() };

  beforeEach(() => {
    api.get.mockReset();
    TestBed.configureTestingModule({ providers: [{ provide: ApiService, useValue: api }] });
  });

  const respuesta = {
    status: '200',
    data: [
      {
        CODIGOUSUARIO: 'fsepa',
        NOMBRE: 'SEPA MORA FABIO',
        IDENTIFICACION: '1712345675',
        NOMBREROLES: 'ADMIN, RRHH',
        EMAIL: 'fsepa@coopsanjose.fin.ec',
      },
    ],
    success: true,
  };

  it('envía el token Bearer de la sesión a la API de consulta', async () => {
    api.get.mockReturnValue(of(respuesta));
    const servicio = TestBed.inject(UserProfileService);

    await firstValueFrom(servicio.loadProfile({ username: 'fsepa', token: 'abc.def.ghi' }));

    const [, opciones] = api.get.mock.calls[0];
    expect(opciones.headers).toEqual({ Authorization: 'Bearer abc.def.ghi' });
    expect(opciones.params).toEqual({ codUsuario: 'fsepa' });
    expect(opciones.context.get(SKIP_AUTH)).toBe(true);
  });

  it('arma el perfil desde «data» con roles separados por coma y el correo', async () => {
    api.get.mockReturnValue(of(respuesta));
    const perfil = await firstValueFrom(
      TestBed.inject(UserProfileService).loadProfile({ username: 'fsepa', token: 't' }),
    );

    expect(perfil).toMatchObject({
      username: 'fsepa',
      name: 'SEPA MORA FABIO',
      email: 'fsepa@coopsanjose.fin.ec',
      roles: ['ADMIN', 'RRHH'],
    });
  });

  it('sin token no inventa la cabecera y si la API falla no rompe el inicio de sesión', async () => {
    api.get.mockReturnValue(throwError(() => new Error('401')));
    const perfil = await firstValueFrom(
      TestBed.inject(UserProfileService).loadProfile({ username: 'fsepa' }),
    );

    expect(api.get.mock.calls[0][1].headers).toEqual({});
    expect(perfil).toBeNull();
  });
});
