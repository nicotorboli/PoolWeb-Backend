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
  shortCode: string;
  fechaCierre: string | null;
  activo: boolean;
  votacionCerrada: boolean;
  adminEmail: string;
  imagenUrl: string | null;
}

// Vista pública del evento (sin email del admin)
export interface EventoPublic {
  id: number;
  nombre: string;
  shortCode: string;
  fechaCierre: string | null;
  votacionCerrada: boolean;
  imagenUrl: string | null;
}

// Opciones públicas — sin votosTotales para evitar spoilers
export interface PollPublic {
  id: number;
  title: string;
  options: { id: number; cuerpo: string; materialAdicional: string | null }[];
}

export interface OptionItem {
  id: number;
  cuerpo: string;
  accionGanadora: string | null;
  votosTotales: number | null;  // null cuando el backend oculta por anti-spoiler
}

export interface Poll {
  id: number;
  title: string;
  isActive: boolean;
  topResultados: number;
  options: OptionItem[];
}

export interface Slide {
  pollId: number;
  titulo: string;
  ganadores: OptionItem[];  // lista con todos los empatados incluidos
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
