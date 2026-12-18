import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { AuthService, Vartotojas } from '../auth.service';
import { Prisijungimas } from './prisijungimas';

describe('Prisijungimas', () => {
  let fixture: ComponentFixture<Prisijungimas>;
  let component: Prisijungimas;
  let atsakymas: Subject<Vartotojas>;
  let prisijungti: ReturnType<typeof vi.fn>;
  let registruotis: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    atsakymas = new Subject<Vartotojas>();
    prisijungti = vi.fn(() => atsakymas.asObservable());
    registruotis = vi.fn(() => atsakymas.asObservable());

    await TestBed.configureTestingModule({
      imports: [Prisijungimas],
      providers: [
        { provide: AuthService, useValue: { prisijungti, registruotis, sesijaBaigesi: () => false } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Prisijungimas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('nesiunčia tuščios formos', () => {
    component.pateikti();
    expect(prisijungti).not.toHaveBeenCalled();
  });

  it('prisijungia su įvestais duomenimis', () => {
    component.forma.patchValue({ email: 'a@b.lt', slaptazodis: 'slaptas1' });
    component.pateikti();
    expect(prisijungti).toHaveBeenCalledWith('a@b.lt', 'slaptas1');
  });

  it('rodo klaidą, kai prisijungti nepavyksta', async () => {
    component.forma.patchValue({ email: 'a@b.lt', slaptazodis: 'blogas1' });
    component.pateikti();
    atsakymas.error(new Error('Neteisingas el. pašto adresas arba slaptažodis.'));
    await fixture.whenStable();

    expect(component.vykdoma()).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Neteisingas el. pašto adresas arba slaptažodis.',
    );
  });

  it('registracijos režime reikalauja vienodų slaptažodžių', () => {
    component.keistiRezima();
    component.forma.patchValue({ email: 'a@b.lt', slaptazodis: 'slaptas1', pakartotas: 'kitas12' });
    component.pateikti();

    expect(registruotis).not.toHaveBeenCalled();
    expect(component.slaptazodziaiNesutampa).toBe(true);

    component.forma.patchValue({ pakartotas: 'slaptas1' });
    component.pateikti();
    expect(registruotis).toHaveBeenCalledWith('a@b.lt', 'slaptas1');
  });
});
