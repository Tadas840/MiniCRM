import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { AuthService } from '../auth.service';

// registruojantis slaptažodis turi būti įvestas du kartus vienodai
function slaptazodziaiSutampa(grupe: AbstractControl): ValidationErrors | null {
  const slaptazodis = grupe.get('slaptazodis');
  const pakartotas = grupe.get('pakartotas');
  if (!slaptazodis || !pakartotas || pakartotas.disabled) return null;
  return slaptazodis.value === pakartotas.value ? null : { nesutampa: true };
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-prisijungimas',
  styleUrl: './prisijungimas.css',
  templateUrl: './prisijungimas.html',
})
export class Prisijungimas {
  protected readonly auth = inject(AuthService);

  readonly registracija = signal(false);
  readonly vykdoma = signal(false);
  readonly klaida = signal<string | null>(null);

  forma = new FormGroup(
    {
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      slaptazodis: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(6)],
      }),
      // naudojamas tik registracijos režime
      pakartotas: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
    },
    { validators: slaptazodziaiSutampa },
  );

  arKlaida(laukas: keyof typeof this.forma.controls): boolean {
    const kontrole = this.forma.controls[laukas];
    return kontrole.invalid && kontrole.touched;
  }

  get slaptazodziaiNesutampa(): boolean {
    return this.forma.hasError('nesutampa') && this.forma.controls.pakartotas.touched;
  }

  keistiRezima(): void {
    const registracija = !this.registracija();
    this.registracija.set(registracija);
    this.klaida.set(null);

    const pakartotas = this.forma.controls.pakartotas;
    if (registracija) {
      pakartotas.enable();
    } else {
      pakartotas.disable();
      pakartotas.reset();
    }
  }

  pateikti(): void {
    this.klaida.set(null);

    if (this.forma.invalid) {
      this.forma.markAllAsTouched();
      return;
    }

    const { email, slaptazodis } = this.forma.getRawValue();
    const uzklausa = this.registracija()
      ? this.auth.registruotis(email, slaptazodis)
      : this.auth.prisijungti(email, slaptazodis);

    this.vykdoma.set(true);
    uzklausa.subscribe({
      // sėkmės atveju AuthService pakeičia vartotoją ir App parodo duomenis
      next: () => this.vykdoma.set(false),
      error: (klaida: Error) => {
        this.vykdoma.set(false);
        this.klaida.set(klaida.message);
      },
    });
  }
}
