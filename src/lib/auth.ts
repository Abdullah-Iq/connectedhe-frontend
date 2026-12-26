import type { Role, User } from "@/types";

const TOKEN_KEY = "connectedhe_token";
const USER_KEY = "connectedhe_user";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setSession(token: string, user: User): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function getHomePathForRole(role: Role): string {
  switch (role) {
    case "UNIVERSITY":
      return "/university";
    case "SUPER_ADMIN":
      return "/admin";
    case "AGENT":
    default:
      return "/agent";
  }
}
