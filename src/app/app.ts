import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ImonesForma } from './imones-forma/imones-forma';
import { ImoniuSarasas } from './imoniu-sarasas/imoniu-sarasas';

@Component({
  imports: [RouterOutlet, ImonesForma, ImoniuSarasas],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('CRM');
}
