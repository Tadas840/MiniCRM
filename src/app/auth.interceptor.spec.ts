import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { authInterceptor } from './auth.interceptor';
import { Vartotojas } from './auth.service';
import { FIREBASE_DB_URL } from './firebase.config';

const DB_URL = `${FIREBASE_DB_URL.replace(/\/+$/, '')}/imones.json`;

describe('authInterceptor', () => {
  let http: HttpClient;
  let kontroleris: HttpTestingController;

  function paruosti(vartotojas: Vartotojas | null): void {
    localStorage.clear();
    if (vartotojas) localStorage.setItem('mini-crm-vartotojas', JSON.stringify(vartotojas));

    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    kontroleris = TestBed.inject(HttpTestingController);
  }

  afterEach(() => kontroleris.verify());

  it('prideda žetoną prie DB užklausų, kai vartotojas prisijungęs', () => {
    paruosti({ email: 'a@b.lt', id: 'uid1', token: 'zetonas', galiojaIki: Date.now() + 60_000 });
    http.get(DB_URL).subscribe();

    const req = kontroleris.expectOne((r) => r.url === DB_URL);
    expect(req.request.params.get('auth')).toBe('zetonas');
    req.flush(null);
  });

  it('nieko neprideda, kai vartotojas neprisijungęs', () => {
    paruosti(null);
    http.get(DB_URL).subscribe();

    const req = kontroleris.expectOne(DB_URL);
    expect(req.request.params.has('auth')).toBe(false);
    req.flush(null);
  });

  it('nesiunčia žetono į kitus adresus', () => {
    paruosti({ email: 'a@b.lt', id: 'uid1', token: 'zetonas', galiojaIki: Date.now() + 60_000 });
    http.get('https://kitas.lt/duomenys').subscribe();

    const req = kontroleris.expectOne('https://kitas.lt/duomenys');
    expect(req.request.params.has('auth')).toBe(false);
    req.flush(null);
  });
});
