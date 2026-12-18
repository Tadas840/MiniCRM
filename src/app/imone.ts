export interface NaujaImone {
  pavadinimas: string;
  kodas: string;
  pvm: string;
  adresas: string;
  email: string;
  telefonas: string;
}

export interface Imone extends NaujaImone {
  id: string;
}
