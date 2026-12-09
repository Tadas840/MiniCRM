import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ImonesForma } from './imones-forma/imones-forma';

@Component({
  imports: [RouterOutlet, ImonesForma],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('CRM');
}
