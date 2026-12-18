import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { Imone } from '../imone';
import { ImonesService } from '../imones.service';
import { ImoniuSarasas } from './imoniu-sarasas';

describe('ImoniuSarasas', () => {
  let fixture: ComponentFixture<ImoniuSarasas>;
  let atsakymas: Subject<Imone[]>;

  beforeEach(async () => {
    atsakymas = new Subject<Imone[]>();

    await TestBed.configureTestingModule({
      imports: [ImoniuSarasas],
      providers: [{ provide: ImonesService, useValue: { gautiVisas: () => atsakymas.asObservable() } }],
    }).compileComponents();

    fixture = TestBed.createComponent(ImoniuSarasas);
    await fixture.whenStable();
  });

  const tekstas = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('rodo krovimo būseną', () => {
    expect(tekstas()).toContain('Duomenys kraunami...');
  });

  it('atvaizduoja užkrautas įmones', async () => {
    atsakymas.next([
      { id: '-a1', pavadinimas: 'UAB Testas', kodas: '', pvm: '', adresas: '', email: 'a@b.lt', telefonas: '' },
    ]);
    await fixture.whenStable();

    expect(tekstas()).toContain('UAB Testas');
    expect(tekstas()).toContain('Užkrauta įmonių: 1');
  });

  it('rodo pranešimą, kai įmonių nėra', async () => {
    atsakymas.next([]);
    await fixture.whenStable();

    expect(tekstas()).toContain('Įmonių dar nėra');
  });

  it('rodo klaidą, kai nepavyksta užkrauti', async () => {
    atsakymas.error(new Error('Nepavyko prisijungti prie duomenų bazės.'));
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Nepavyko prisijungti');
  });
});
