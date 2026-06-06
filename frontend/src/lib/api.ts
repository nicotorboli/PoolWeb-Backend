import { auth, API_URL } from "./auth";
import { ApiError } from "./errors";
import type {
  Admin,
  CategoriaRequest,
  CrearEventoRequest,
  Evento,
  EventoPublic,
  Poll,
  PollPublic,
  Slide,
  VotarRequest,
} from "./types";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  const token = auth.getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    // Error de red, CORS, DNS — no exponemos detalles
    throw new ApiError(0, "Network error", "No te podemos conectar al servidor.");
  }

  if (res.status === 401) {
    auth.clear();
    throw new ApiError(401, "Unauthorized");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    // El backend devuelve { mensaje: "..." } via GlobalExceptionHandler
    const backendMsg = typeof body?.mensaje === "string" ? body.mensaje : "";
    throw new ApiError(res.status, backendMsg || res.statusText, backendMsg);
  }

  if (res.status === 204) return undefined as T;

  try {
    return await res.json();
  } catch {
    throw new ApiError(res.status, "Invalid JSON response", "Respuesta inválida del servidor.");
  }
}

// Subida de archivos (multipart). No seteamos Content-Type a mano: el browser
// agrega el boundary del multipart automáticamente al pasar un FormData.
async function upload<T>(path: string, file: File): Promise<T> {
  const formData = new FormData();
  formData.append("file", file);

  const headers = new Headers();
  const token = auth.getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method: "POST", body: formData, headers });
  } catch {
    throw new ApiError(0, "Network error", "No te podemos conectar al servidor.");
  }

  if (res.status === 401) {
    auth.clear();
    throw new ApiError(401, "Unauthorized");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const backendMsg = typeof body?.mensaje === "string" ? body.mensaje : "";
    throw new ApiError(res.status, backendMsg || res.statusText, backendMsg);
  }

  return res.json();
}

export const api = {
  // Admin
  me: () => request<Admin>("/admin/me"),

  // Eventos (admin)
  crearEvento: (data: CrearEventoRequest) =>
    request<Evento>("/eventos", { method: "POST", body: JSON.stringify(data) }),
  misEventos: () => request<Evento[]>("/eventos/mis-eventos"),
  getEvento: (eventoId: number) => request<Evento>(`/eventos/${eventoId}`),
  cerrarEvento: (eventoId: number) =>
    request<void>(`/eventos/${eventoId}/cerrar`, { method: "POST" }),
  agregarCategoria: (eventoId: number, data: CategoriaRequest) =>
    request<Poll>(`/eventos/${eventoId}/categorias`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  listarCategoriasAdmin: (eventoId: number, verResultados = false) =>
    request<Poll[]>(`/eventos/${eventoId}/categorias/admin?verResultados=${verResultados}`),
  actualizarTopResultados: (eventoId: number, pollId: number, topResultados: number) =>
    request<void>(`/eventos/${eventoId}/categorias/${pollId}/top`, {
      method: "POST",
      body: JSON.stringify({ topResultados }),
    }),
  subirLogoEvento: (eventoId: number, file: File) =>
    upload<{ imagenUrl: string }>(`/eventos/${eventoId}/imagen`, file),

  // Públicos
  getEventoPorCodigo: (shortCode: string) =>
    request<EventoPublic>(`/eventos/por-codigo/${shortCode}`),
  listarCategorias: (eventoId: number) =>
    request<PollPublic[]>(`/eventos/${eventoId}/categorias`),
  votar: (eventoId: number, data: VotarRequest) =>
    request<void>(`/eventos/${eventoId}/votar`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  presentacion: (eventoId: number) =>
    request<Slide[]>(`/eventos/${eventoId}/presentacion`),
};

export { ApiError };
