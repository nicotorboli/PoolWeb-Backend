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

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export function googleLoginUrl(): string {
  return `${API_URL}/oauth2/authorization/google`;
}
