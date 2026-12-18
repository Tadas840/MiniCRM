import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import { FIREBASE_API_KEY } from './firebase.config';

export interface Vartotojas {
  email: string;
  id: string;
  token: string;
  // laikas (ms), kada baigiasi Firebase žetono galiojimas
  galiojaIki: number;
}

// Firebase Authentication REST API atsakymas
interface AuthAtsakymas {
  idToken: string;
  email: string;
  localId: string;
  expiresIn: string;
}

const AUTH_URL = 'https://identitytoolkit.googleapis.com/v1/accounts';
const SAUGYKLOS_RAKTAS = 'mini-crm-vartotojas';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private atsijungimoLaikmatis?: ReturnType<typeof setTimeout>;

  private readonly _vartotojas = signal<Vartotojas | null>(null);
  readonly vartotojas = this._vartotojas.asReadonly();
  readonly prisijunges = computed(() => this._vartotojas() !== null);
  // true, kai vartotojas atjungtas automatiškai pasibaigus sesijai
  readonly sesijaBaigesi = signal(false);

  constructor() {
    this.atkurtiSesija();
  }

  registruotis(email: string, slaptazodis: string): Observable<Vartotojas> {
    return this.autentifikuoti('signUp', email, slaptazodis);
  }

  prisijungti(email: string, slaptazodis: string): Observable<Vartotojas> {
    return this.autentifikuoti('signInWithPassword', email, slaptazodis);
  }

  atsijungti(): void {
    clearTimeout(this.atsijungimoLaikmatis);
    localStorage.removeItem(SAUGYKLOS_RAKTAS);
    this._vartotojas.set(null);
  }

  private autentifikuoti(
    veiksmas: 'signUp' | 'signInWithPassword',
    email: string,
    slaptazodis: string,
  ): Observable<Vartotojas> {
    return this.http
      .post<AuthAtsakymas>(
        `${AUTH_URL}:${veiksmas}`,
        { email, password: slaptazodis, returnSecureToken: true },
        { params: { key: FIREBASE_API_KEY } },
      )
      .pipe(
        catchError((klaida) => throwError(() => new Error(authKlaidosTekstas(klaida)))),
        map((a) => ({
          email: a.email,
          id: a.localId,
          token: a.idToken,
          galiojaIki: Date.now() + Number(a.expiresIn) * 1000,
        })),
        tap((vartotojas) => this.nustatytiVartotoja(vartotojas)),
      );
  }

  private nustatytiVartotoja(vartotojas: Vartotojas): void {
    localStorage.setItem(SAUGYKLOS_RAKTAS, JSON.stringify(vartotojas));
    this.sesijaBaigesi.set(false);
    this._vartotojas.set(vartotojas);

    // Firebase žetonas galioja 1 val. – tada vartotojas atjungiamas
    clearTimeout(this.atsijungimoLaikmatis);
    this.atsijungimoLaikmatis = setTimeout(() => {
      this.atsijungti();
      this.sesijaBaigesi.set(true);
    }, vartotojas.galiojaIki - Date.now());
  }

  // perkrovus puslapį vartotojas lieka prisijungęs, jei žetonas dar galioja
  private atkurtiSesija(): void {
    try {
      const issaugotas = localStorage.getItem(SAUGYKLOS_RAKTAS);
      if (!issaugotas) return;

      const vartotojas = JSON.parse(issaugotas) as Vartotojas;
      if (vartotojas.galiojaIki > Date.now()) {
        this.nustatytiVartotoja(vartotojas);
      } else {
        localStorage.removeItem(SAUGYKLOS_RAKTAS);
      }
    } catch {
      localStorage.removeItem(SAUGYKLOS_RAKTAS);
    }
  }
}

function authKlaidosTekstas(klaida: unknown): string {
  if (!(klaida instanceof HttpErrorResponse)) {
    return 'Įvyko nežinoma klaida.';
  }
  if (klaida.status === 0) {
    return 'Nepavyko prisijungti prie serverio. Patikrinkite interneto ryšį.';
  }

  // Firebase klaidos kodas, pvz. "EMAIL_EXISTS" arba "WEAK_PASSWORD : Password should be ..."
  const kodas: string = klaida.error?.error?.message ?? '';

  if (kodas.includes('API key not valid') || kodas.includes('API_KEY_INVALID')) {
    return 'Neteisingas Firebase API raktas (patikrinkite firebase.config.ts).';
  }

  switch (kodas.split(' ')[0]) {
    case 'EMAIL_EXISTS':
      return 'Vartotojas su šiuo el. pašto adresu jau užregistruotas.';
    case 'INVALID_LOGIN_CREDENTIALS':
    case 'EMAIL_NOT_FOUND':
    case 'INVALID_PASSWORD':
      return 'Neteisingas el. pašto adresas arba slaptažodis.';
    case 'INVALID_EMAIL':
      return 'Neteisingas el. pašto adresas.';
    case 'WEAK_PASSWORD':
      return 'Slaptažodis per silpnas – turi būti bent 6 simboliai.';
    case 'USER_DISABLED':
      return 'Šis vartotojas užblokuotas.';
    case 'TOO_MANY_ATTEMPTS_TRY_LATER':
      return 'Per daug nesėkmingų bandymų. Pabandykite vėliau.';
    case 'OPERATION_NOT_ALLOWED':
    case 'CONFIGURATION_NOT_FOUND':
      return 'Prisijungimas el. paštu neįjungtas Firebase projekte.';
    default:
      return `Nepavyko prisijungti (klaidos kodas ${kodas || klaida.status}).`;
  }
}
