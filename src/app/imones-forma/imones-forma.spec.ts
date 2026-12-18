import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { Imone } from '../imone';
import { ImonesService } from '../imones.service';
import { ImonesForma } from './imones-forma';

describe('ImonesForma', () => {
  let component: ImonesForma;
  let fixture: ComponentFixture<ImonesForma>;
  let atsakymas: Subject<Imone>;
  let prideti: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    atsakymas = new Subject<Imone>();
    prideti = vi.fn(() => atsakymas.asObservable());

    await TestBed.configureTestingModule({
      imports: [ImonesForma],
      providers: [{ provide: ImonesService, useValue: { prideti } }],
    }).compileComponents();

    fixture = TestBed.createComponent(ImonesForma);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  function uzpildytiTeisingai(): void {
    component.imonesForma.setValue({
      pavadinimas: 'UAB Testas',
      kodas: '123456789',
      pvm: 'LT123456789',
      adresas: '',
      email: 'info@testas.lt',
      telefonas: '',
    });
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('nesiunčia neteisingos formos', () => {
    component.registruotis();

    expect(prideti).not.toHaveBeenCalled();
    expect(component.imonesForma.controls.pavadinimas.touched).toBe(true);
  });

  it('rodo „Saugoma...“, o po sėkmės – pranešimą ir išvalo formą', async () => {
    uzpildytiTeisingai();
    const issaugota = vi.fn();
    component.issaugota.subscribe(issaugota);

    component.registruotis();
    await fixture.whenStable();
    const mygtukas = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(mygtukas.disabled).toBe(true);
    expect(mygtukas.textContent).toContain('Saugoma...');

    const imone = { ...component.imonesForma.getRawValue(), id: '-a1' };
    atsakymas.next(imone);
    atsakymas.complete();
    await fixture.whenStable();

    expect(component.saugoma()).toBe(false);
    expect(component.imonesForma.controls.pavadinimas.value).toBe('');
    expect(issaugota).toHaveBeenCalledWith(imone);
    expect(fixture.nativeElement.querySelector('.sekme')?.textContent).toContain('sėkmingai');
  });

  it('rodo klaidą, kai nepavyksta išsaugoti, ir palieka įvestus duomenis', async () => {
    uzpildytiTeisingai();

    component.registruotis();
    atsakymas.error(new Error('Nepavyko išsaugoti duomenų.'));
    await fixture.whenStable();

    expect(component.saugoma()).toBe(false);
    expect(component.imonesForma.controls.pavadinimas.value).toBe('UAB Testas');
    expect(fixture.nativeElement.querySelector('.nesekme')?.textContent).toContain('Nepavyko');
  });
});
