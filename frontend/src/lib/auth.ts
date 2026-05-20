const TOKEN_KEY = "poll_jwt";

export const auth = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
  },

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  },
};

// Todo el tráfico pasa por el mismo dominio (Vercel) y se proxea al backend.
// El usuario nunca ve la URL real del backend.
export const API_URL = "/api";

export function googleLoginUrl(): string {
  // El proxy de Next reescribe /oauth2/* al backend
  return "/oauth2/authorization/google";
}
