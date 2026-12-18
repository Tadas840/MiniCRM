import { Component, OnInit, inject, signal } from '@angular/core';
import { Imone } from '../imone';
import { ImonesService } from '../imones.service';

@Component({
  selector: 'app-imoniu-sarasas',
  styleUrl: './imoniu-sarasas.css',
  templateUrl: './imoniu-sarasas.html',
})
export class ImoniuSarasas implements OnInit {
  private readonly imonesService = inject(ImonesService);

  readonly imones = signal<Imone[]>([]);
  readonly kraunama = signal(false);
  readonly klaida = signal<string | null>(null);

  ngOnInit(): void {
    this.ikelti();
  }

  ikelti(): void {
    this.kraunama.set(true);
    this.klaida.set(null);

    this.imonesService.gautiVisas().subscribe({
      next: (imones) => {
        this.imones.set(imones);
        this.kraunama.set(false);
      },
      error: (klaida: Error) => {
        this.klaida.set(klaida.message);
        this.kraunama.set(false);
      },
    });
  }
}
