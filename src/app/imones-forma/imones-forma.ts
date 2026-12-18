import { Component, inject, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Imone } from '../imone';
import { ImonesService } from '../imones.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-imones-forma',
  styleUrl: './imones-forma.css',
  templateUrl: './imones-forma.html',
})
export class ImonesForma {
  private readonly imonesService = inject(ImonesService);

  // pranešama tėviniam komponentui, kai įmonė sėkmingai išsaugota
  readonly issaugota = output<Imone>();

  readonly saugoma = signal(false);
  readonly sekme = signal<string | null>(null);
  readonly klaida = signal<string | null>(null);

  // nonNullable: po reset() laukai tampa '' (ne null)
  imonesForma = new FormGroup({
    pavadinimas: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(30)],
    }),
    kodas: new FormControl('', { nonNullable: true, validators: [Validators.pattern('^[0-9]+$')] }),
    pvm: new FormControl('', { nonNullable: true, validators: [Validators.pattern('^(LT)?[0-9]+$')] }),
    adresas: new FormControl('', { nonNullable: true }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    telefonas: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern('^\\+[0-9]{9,11}$')],
    }),
  });

  // ar rodyti klaida prie lauko
  arKlaida(laukas: keyof typeof this.imonesForma.controls): boolean {
    const kontrole = this.imonesForma.controls[laukas];
    return kontrole.invalid && (kontrole.touched || kontrole.dirty);
  }

  registruotis(): void {
    this.sekme.set(null);
    this.klaida.set(null);

    if (this.imonesForma.invalid) {
      this.imonesForma.markAllAsTouched();
      return;
    }

    this.saugoma.set(true);
    this.imonesForma.disable();

    this.imonesService.prideti(this.imonesForma.getRawValue()).subscribe({
      next: (imone) => {
        this.saugoma.set(false);
        this.imonesForma.enable();
        this.imonesForma.reset();
        this.sekme.set(`Įmonė „${imone.pavadinimas}“ sėkmingai užregistruota.`);
        this.issaugota.emit(imone);
      },
      error: (klaida: Error) => {
        this.saugoma.set(false);
        this.imonesForma.enable();
        this.klaida.set(klaida.message);
      },
    });
  }
}
