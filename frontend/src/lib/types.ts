export type Plan = "FREE" | "PRO";

export interface Admin {
  id: number;
  email: string;
  nombre: string;
  plan: Plan;
}

export interface Evento {
  id: number;
  nombre: string;
  fechaCierre: string | null;
  activo: boolean;
}

export interface OptionItem {
  id: number;
  cuerpo: string;
  accionGanadora: string | null;
  votosTotales: number;
}

export interface Poll {
  id: number;
  title: string;
  isActive: boolean;
  options: OptionItem[];
}

export interface Slide {
  pollId: number;
  titulo: string;
  ganador: OptionItem | null;
}

export interface CrearEventoRequest {
  nombre: string;
  fechaCierre: string | null;
}

export interface OptionItemRequest {
  cuerpo: string;
  materialAdicional: string;
  accionGanadora: string;
}

export interface CategoriaRequest {
  titulo: string;
  opciones: OptionItemRequest[];
}

export interface VotarRequest {
  identificador: string;
  opcionIds: number[];
}
