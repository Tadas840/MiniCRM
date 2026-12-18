import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService, Vartotojas } from './auth.service';

const PRISIJUNGIMO_URL = 'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword';
const REGISTRACIJOS_URL = 'https://identitytoolkit.googleapis.com/v1/accounts:signUp';

const atsakymas = { idToken: 'zetonas', email: 'a@b.lt', localId: 'uid1', expiresIn: '3600' };

describe('AuthService', () => {
  let http: HttpTestingController;

  function sukurti(): AuthService {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  }

  function klaida(kodas: string) {
    return [{ error: { message: kodas } }, { status: 400, statusText: 'Bad Request' }] as const;
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => http.verify());

  it('prisijungia ir išsaugo vartotoją', () => {
    const auth = sukurti();
    auth.prisijungti('a@b.lt', 'slaptas1').subscribe();

    const req = http.expectOne((r) => r.url === PRISIJUNGIMO_URL);
    expect(req.request.body).toEqual({ email: 'a@b.lt', password: 'slaptas1', returnSecureToken: true });
    req.flush(atsakymas);

    expect(auth.prisijunges()).toBe(true);
    expect(auth.vartotojas()?.token).toBe('zetonas');
    expect(localStorage.getItem('mini-crm-vartotojas')).toContain('zetonas');
  });

  it('registruoja naują vartotoją', () => {
    const auth = sukurti();
    auth.registruotis('a@b.lt', 'slaptas1').subscribe();

    http.expectOne((r) => r.url === REGISTRACIJOS_URL).flush(atsakymas);

    expect(auth.prisijunges()).toBe(true);
  });

  it('praneša apie neteisingus prisijungimo duomenis', () => {
    const auth = sukurti();
    let pranesimas = '';
    auth.prisijungti('a@b.lt', 'blogas').subscribe({ error: (e: Error) => (pranesimas = e.message) });

    http.expectOne((r) => r.url === PRISIJUNGIMO_URL).flush(...klaida('INVALID_LOGIN_CREDENTIALS'));

    expect(pranesimas).toBe('Neteisingas el. pašto adresas arba slaptažodis.');
    expect(auth.prisijunges()).toBe(false);
  });

  it('praneša, kad el. paštas jau užimtas', () => {
    const auth = sukurti();
    let pranesimas = '';
    auth.registruotis('a@b.lt', 'slaptas1').subscribe({ error: (e: Error) => (pranesimas = e.message) });

    http.expectOne((r) => r.url === REGISTRACIJOS_URL).flush(...klaida('EMAIL_EXISTS'));

    expect(pranesimas).toContain('jau užregistruotas');
  });

  it('praneša, kai nėra ryšio su serveriu', () => {
    const auth = sukurti();
    let pranesimas = '';
    auth.prisijungti('a@b.lt', 'slaptas1').subscribe({ error: (e: Error) => (pranesimas = e.message) });

    http.expectOne((r) => r.url === PRISIJUNGIMO_URL).error(new ProgressEvent('error'));

    expect(pranesimas).toContain('Nepavyko prisijungti prie serverio');
  });

  it('atsijungia ir ištrina išsaugotą sesiją', () => {
    const auth = sukurti();
    auth.prisijungti('a@b.lt', 'slaptas1').subscribe();
    http.expectOne((r) => r.url === PRISIJUNGIMO_URL).flush(atsakymas);

    auth.atsijungti();

    expect(auth.prisijunges()).toBe(false);
    expect(localStorage.getItem('mini-crm-vartotojas')).toBeNull();
  });

  it('atkuria galiojančią sesiją perkrovus puslapį', () => {
    const vartotojas: Vartotojas = { email: 'a@b.lt', id: 'uid1', token: 't', galiojaIki: Date.now() + 60_000 };
    localStorage.setItem('mini-crm-vartotojas', JSON.stringify(vartotojas));

    expect(sukurti().vartotojas()).toEqual(vartotojas);
  });

  it('neatkuria pasibaigusios sesijos', () => {
    const vartotojas: Vartotojas = { email: 'a@b.lt', id: 'uid1', token: 't', galiojaIki: Date.now() - 1 };
    localStorage.setItem('mini-crm-vartotojas', JSON.stringify(vartotojas));

    expect(sukurti().prisijunges()).toBe(false);
    expect(localStorage.getItem('mini-crm-vartotojas')).toBeNull();
  });
});
