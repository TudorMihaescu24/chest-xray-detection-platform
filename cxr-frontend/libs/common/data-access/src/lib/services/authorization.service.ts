import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, switchMap, tap } from 'rxjs';
import {
  CredentialDTO,
  LoginDTO,
  RegisterDTO,
} from '../models/authorization.models';
import { APIResponse } from '../models/common.models';

@Injectable({ providedIn: 'root' })
export class AuthorizationService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/auth';

  readonly currentUser = signal<CredentialDTO | null>(null);

  login(credentials: LoginDTO): Observable<CredentialDTO> {
    return this.http
      .post<APIResponse<null>>(`${this.apiUrl}/login`, credentials, {
        withCredentials: true,
      })
      .pipe(switchMap(() => this.info()));
  }

  register(credentials: RegisterDTO): Observable<APIResponse<null>> {
    return this.http.post<APIResponse<null>>(
      `${this.apiUrl}/register`,
      credentials,
    );
  }

  verify(): Observable<boolean> {
    return this.http
      .get<APIResponse<boolean>>(`${this.apiUrl}/verify`, {
        withCredentials: true,
      })
      .pipe(map((res) => res.data));
  }

  info(): Observable<CredentialDTO> {
    return this.http
      .get<APIResponse<CredentialDTO>>(`${this.apiUrl}/info`, {
        withCredentials: true,
      })
      .pipe(
        map((res) => res.data),
        tap((data) => this.currentUser.set(data)),
      );
  }

  logout(): Observable<void> {
    return this.http
      .post<
        APIResponse<void>
      >(`${this.apiUrl}/logout`, {}, { withCredentials: true })
      .pipe(
        tap(() => this.currentUser.set(null)),
        map(() => void 0),
      );
  }
}
