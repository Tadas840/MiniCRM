import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FIREBASE_DB_URL } from './firebase.config';
import { Imone, NaujaImone } from './imone';
import { ImonesService } from './imones.service';

const URL = `${FIREBASE_DB_URL.replace(/\/+$/, '')}/imones.json`;

const naujaImone: NaujaImone = {
  pavadinimas: 'UAB Testas',
  kodas: '123456789',
  pvm: 'LT123456789',
  adresas: 'Vilnius',
  email: 'info@testas.lt',
  telefonas: '+37065312345',
};

describe('ImonesService', () => {
  let service: ImonesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ImonesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('paverčia Firebase objektą į įmonių masyvą', () => {
    let rezultatas: Imone[] = [];
    service.gautiVisas().subscribe((imones) => (rezultatas = imones));

    http.expectOne(URL).flush({ '-a1': naujaImone });

    expect(rezultatas).toEqual([{ ...naujaImone, id: '-a1' }]);
  });

  it('grąžina tuščią masyvą, kai DB tuščia (null)', () => {
    let rezultatas: Imone[] | undefined;
    service.gautiVisas().subscribe((imones) => (rezultatas = imones));

    http.expectOne(URL).flush(null);

    expect(rezultatas).toEqual([]);
  });

  it('išsaugo įmonę POST užklausa ir grąžina ją su id', () => {
    let rezultatas: Imone | undefined;
    service.prideti(naujaImone).subscribe((imone) => (rezultatas = imone));

    const req = http.expectOne(URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(naujaImone);
    req.flush({ name: '-b2' });

    expect(rezultatas).toEqual({ ...naujaImone, id: '-b2' });
  });

  it('praneša apie nepavykusį prisijungimą prie DB', () => {
    let klaida: Error | undefined;
    service.gautiVisas().subscribe({ error: (e: Error) => (klaida = e) });

    http.expectOne(URL).error(new ProgressEvent('error'));

    expect(klaida?.message).toContain('Nepavyko prisijungti prie duomenų bazės');
  });

  it('praneša apie trūkstamas teises įrašant', () => {
    let klaida: Error | undefined;
    service.prideti(naujaImone).subscribe({ error: (e: Error) => (klaida = e) });

    http.expectOne(URL).flush({ error: 'Permission denied' }, { status: 401, statusText: 'Unauthorized' });

    expect(klaida?.message).toContain('neturite teisių');
  });
});
