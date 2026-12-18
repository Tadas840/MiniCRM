import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { FIREBASE_DB_URL } from './firebase.config';
import { Imone, NaujaImone } from './imone';

@Injectable({ providedIn: 'root' })
export class ImonesService {
  private readonly http = inject(HttpClient);
  // nuimamas galinis "/", jei adresas nukopijuotas su juo
  private readonly url = `${FIREBASE_DB_URL.replace(/\/+$/, '')}/imones.json`;

  gautiVisas(): Observable<Imone[]> {
    // Firebase grąžina objektą { id: imone, ... } arba null, kai įrašų nėra
    return this.http.get<Record<string, NaujaImone> | null>(this.url).pipe(
      map((duomenys) =>
        Object.entries(duomenys ?? {}).map(([id, imone]) => ({ ...imone, id })),
      ),
      catchError((klaida) => throwError(() => new Error(klaidosTekstas(klaida, 'užkrauti')))),
    );
  }

  prideti(imone: NaujaImone): Observable<Imone> {
    // POST sukuria naują įrašą ir grąžina jo raktą: { name: "-Nx..." }
    return this.http.post<{ name: string }>(this.url, imone).pipe(
      map((atsakymas) => ({ ...imone, id: atsakymas.name })),
      catchError((klaida) => throwError(() => new Error(klaidosTekstas(klaida, 'išsaugoti')))),
    );
  }
}

function klaidosTekstas(klaida: unknown, veiksmas: string): string {
  if (klaida instanceof HttpErrorResponse) {
    if (klaida.status === 0) {
      return `Nepavyko prisijungti prie duomenų bazės. Patikrinkite interneto ryšį ir DB adresą.`;
    }
    if (klaida.status === 401 || klaida.status === 403) {
      return `Nepavyko ${veiksmas} duomenų: neturite teisių (patikrinkite Firebase taisykles).`;
    }
    if (klaida.status === 404) {
      return `Nepavyko ${veiksmas} duomenų: duomenų bazė nerasta.`;
    }
    return `Nepavyko ${veiksmas} duomenų (klaidos kodas ${klaida.status}).`;
  }
  return `Nepavyko ${veiksmas} duomenų.`;
}
