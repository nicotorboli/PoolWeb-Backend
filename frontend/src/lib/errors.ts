// Mapea errores técnicos a mensajes amigables en español.
// Nunca exponemos códigos HTTP crudos, URLs internas, stack traces, etc.

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly userMessage?: string,
  ) {
    super(message);
  }
}

const MENSAJES_POR_STATUS: Record<number, string> = {
  400: "Algo en los datos no es válido. Revisá e intentá de nuevo.",
  401: "Tu sesión expiró. Iniciá sesión de nuevo.",
  403: "No tenés permiso para hacer esto.",
  404: "No encontramos lo que buscabas.",
  409: "Hay un conflicto con datos existentes.",
  413: "El archivo es demasiado grande.",
  429: "Estás haciendo demasiadas acciones muy rápido. Esperá un poco.",
  500: "Tuvimos un problema en el servidor. Intentá de nuevo en un momento.",
  502: "El servidor no responde. Probá de nuevo en unos segundos.",
  503: "Servicio no disponible momentáneamente.",
  504: "El servidor tardó demasiado en responder.",
};

// Convierte cualquier error (de red, ApiError, Error genérico) en un mensaje seguro
export function mensajeAmigable(error: unknown): string {
  if (error instanceof ApiError) {
    // Si el backend mandó un mensaje útil del dominio (ej: "El plan FREE solo permite..."),
    // lo usamos. Si vino vacío o muy técnico, fallback al mapeo por status.
    if (error.userMessage) return error.userMessage;
    if (esMensajeAmigable(error.message)) return error.message;
    return MENSAJES_POR_STATUS[error.status] ?? "Algo salió mal.";
  }

  if (error instanceof TypeError && error.message.includes("fetch")) {
    return "No te podemos conectar al servidor. Revisá tu conexión.";
  }

  // No exponer mensajes técnicos por defecto
  return "Algo salió mal. Intentá de nuevo.";
}

// Considera "amigable" un mensaje en español que no contiene términos técnicos
function esMensajeAmigable(msg: string): boolean {
  if (!msg) return false;
  const tecnicos = [
    "null",
    "undefined",
    "Exception",
    "stack",
    "at org.",
    "java.",
    "SQLException",
    "ConstraintViolation",
    "JpaSystemException",
    "BeanCreationException",
    "Cannot",
    "Failed to",
  ];
  return !tecnicos.some((t) => msg.includes(t));
}
