import type { Language, Theme } from "./i18n";

export interface Account {
  email: string;
  displayName: string;
  language: Language;
  theme: Theme;
  lastLoginAt: string;
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { error?: unknown };
      if (typeof body.error === "string") message = body.error;
    } catch {
      // Keep the HTTP status as the surfaced error when no JSON body is sent.
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function getCurrentAccount(): Promise<Account | null> {
  const response = await fetch("/api/me", { credentials: "same-origin" });
  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error(`Account request failed (${response.status})`);
  }
  return (await response.json()) as Account;
}

export function saveAccountPreferences(
  language: Language,
  theme: Theme,
): Promise<{ language: Language; theme: Theme }> {
  return request("/api/me/preferences", {
    method: "PUT",
    body: JSON.stringify({ language, theme }),
  });
}

export function signOut(): Promise<void> {
  return request("/api/auth/logout", { method: "POST" });
}
