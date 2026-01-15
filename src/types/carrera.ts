export interface Programa {
  id: number;
  codigo: string;
  nombre: string;
}

export interface Sede {
  id: number;
  nombre: string;
}

export interface Carrera {
  id: number;
  codigo: string;
  nombre: string;
  programa: Programa;
  sede: Sede;
  estado: string;
  periodo_ingreso: string;
}
