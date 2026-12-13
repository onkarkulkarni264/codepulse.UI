import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { loginrequest } from '../models/login-request';
import { Loginresponse } from '../models/login-response.model';
import { RegisterRequest } from '../models/register-request.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { User } from '../models/user.model';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = environment.apibaseurl.replace(/\/+$/, '');
  $User: BehaviorSubject<User | undefined> = new BehaviorSubject<User | undefined>(undefined);

  constructor(
    private http: HttpClient,
    private cookieService: CookieService,
    private router: Router
  ) {}

  login(request: loginrequest): Observable<Loginresponse> {
    return this.http.post<Loginresponse>(`${this.baseUrl}/api/auth/login`, {
      email: request.email,
      password: request.password
    });
  }

  register(request: RegisterRequest): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/api/auth/register`, {
      name: request.name,
      email: request.email,
      password: request.password,
      phoneNumber: request.phoneNumber?.trim() || null
    });
  }

  googleLogin(idToken: string): Observable<Loginresponse> {
    return this.http.post<Loginresponse>(`${this.baseUrl}/api/auth/google`, { idToken });
  }

  getGoogleClientId(): Observable<{ clientId: string }> {
    return this.http.get<{ clientId: string }>(`${this.baseUrl}/api/auth/google-client-id`);
  }

  setUser(user: User): void {
    this.$User.next(user);
    localStorage.setItem('user-email', user.email);
    localStorage.setItem('user-role', user.role.join(','));
  }

  handleAuthResponse(response: Loginresponse, returnUrl: string = '/'): void {
    const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
    this.cookieService.set(
      'Authorization',
      `Bearer ${response.token}`,
      undefined,
      '/',
      undefined,
      isSecure,
      'Strict'
    );
    this.setUser({ email: response.email, role: response.roles });
    this.router.navigateByUrl(returnUrl || '/');
  }

  user(): Observable<User | undefined> {
    return this.$User.asObservable();
  }

  getUser(): User | undefined {
    const email = localStorage.getItem('user-email');
    const role = localStorage.getItem('user-role');
    if (email && role) {
      return { email, role: role.split(',') };
    }
    return undefined;
  }

  getCurrentUserId(): string | null {
    const rawToken = this.cookieService.get('Authorization');
    if (!rawToken) return null;
    try {
      const decoded: any = jwtDecode(rawToken.replace('Bearer ', ''));
      return (
        decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ??
        decoded.nameid ??
        decoded.sub ??
        null
      );
    } catch {
      return null;
    }
  }

  logout(): void {
    localStorage.removeItem('user-email');
    localStorage.removeItem('user-role');
    this.cookieService.delete('Authorization', '/');
    this.$User.next(undefined);
  }
}
