import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-imones-forma',
  styleUrl: './imones-forma.css',
  templateUrl: './imones-forma.html',
})
export class ImonesForma {
  imonesForma = new FormGroup({
    pavadinimas: new FormControl('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(30),
    ]),
    kodas: new FormControl('', [Validators.pattern('^[0-9]+$')]),
    pvm: new FormControl('', [Validators.pattern('^(LT)?[0-9]+$')]),
    adresas: new FormControl(''),
    email: new FormControl('', [Validators.required, Validators.email]),
    telefonas: new FormControl('', [Validators.pattern('^\\+[0-9]{9,11}$')]),
  });

  // ar rodyti klaida prie lauko
  arKlaida(laukas: string): boolean {
    const kontrole = this.imonesForma.get(laukas);
    return kontrole != null && kontrole.invalid && (kontrole.touched || kontrole.dirty);
  }

  registruotis(): void {
    if (this.imonesForma.invalid) {
      this.imonesForma.markAllAsTouched();
      console.log('Forma užpildyta neteisingai');
      return;
    }

    console.log('Įmonė užregistruota:');
    console.log(this.imonesForma.value);

    this.imonesForma.reset();
  }
}
