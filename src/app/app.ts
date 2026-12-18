import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';
import { ImonesForma } from './imones-forma/imones-forma';
import { ImoniuSarasas } from './imoniu-sarasas/imoniu-sarasas';
import { Prisijungimas } from './prisijungimas/prisijungimas';

@Component({
  imports: [RouterOutlet, ImonesForma, ImoniuSarasas, Prisijungimas],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly title = signal('CRM');
}
