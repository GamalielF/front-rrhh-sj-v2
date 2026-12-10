import { HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { SKIP_AUTH, UserProfileLoader, UserSession } from '@lumen/auth';
import { ApiService } from '@lumen/http';
import { env } from '@env';
import type { UserProfileResponse } from '@models';

@Injectable({
  providedIn: 'root',
})
export class UserProfileService implements UserProfileLoader<UserSession> {
  private api = inject(ApiService);

  loadProfile(context: {
    username?: string;
    token?: string;
    currentUser?: UserSession | null;
  }): Observable<UserSession | null> {
    if (!context.username) {
      return of(null);
    }

    const url = env.api.userProfileUrl;

    // La API de consulta exige el token Bearer del autenticador. Se envía explícitamente el token de esta sesión
    // (SKIP_AUTH evita que un 401 aquí dispare la renovación o el modal de reautenticación en pleno inicio de sesión).
    const headers: Record<string, string> = context.token ? { Authorization: `Bearer ${context.token}` } : {};

    return this.api.get<UserProfileResponse>(url, {
      params: { codUsuario: context.username },
      headers,
      context: new HttpContext().set(SKIP_AUTH, true),
    }).pipe(
      map((response) => {
        const item = response?.data?.[0] ?? response?.content?.[0];
        if (!item) {
          return null;
        }

        const roles: string[] = Array.isArray(item.NOMBREROLES)
          ? item.NOMBREROLES
          : item.NOMBREROLES
            ? item.NOMBREROLES.split(',').map((role) => role.trim()).filter(Boolean)
            : [];

        return {
          id: item.IDENTIFICACION || item.CODIGOUSUARIO || 'DEFAULT_ID',
          username: item.CODIGOUSUARIO || context.username || 'DEFAULT_USERNAME',
          name: item.NOMBRE || 'DEFAULT_NAME',
          email: item.EMAIL,
          roles,
          raw: item,
        };
      }),
      catchError(() => of(null))
    );
  }
}
