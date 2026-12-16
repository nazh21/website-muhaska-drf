"use client";

import { getPublicApiBaseUrl } from "@/lib/config";
import type { TokenPair } from "@/lib/types";

const ACCESS_KEY = "muhaska_access_token";
const REFRESH_KEY = "muhaska_refresh_token";
const USERNAME_KEY = "muhaska_staff_username";

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_KEY);
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_KEY);
}

export function getStoredUsername(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(USERNAME_KEY);
}

export function saveAuthSession(tokens: TokenPair, username: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_KEY, tokens.access);
  window.localStorage.setItem(REFRESH_KEY, tokens.refresh);
  window.localStorage.setItem(USERNAME_KEY, username);
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
  window.localStorage.removeItem(USERNAME_KEY);
}

async function tryRefreshAccessToken(): Promise<string | null> {
  const refresh = getStoredRefreshToken();
  if (!refresh) return null;

  try {
    const baseUrl = getPublicApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access?: string };
    if (!data.access) return null;
    window.localStorage.setItem(ACCESS_KEY, data.access);
    return data.access;
  } catch {
    return null;
  }
}

/**
 * Fetch terautentikasi menggunakan header Authorization: Bearer <token>.
 * Otomatis mencoba refresh token sekali bila access token kedaluwarsa (401),
 * lalu membersihkan sesi bila refresh token juga sudah tidak berlaku.
 */
export async function authFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const baseUrl = getPublicApiBaseUrl();
  let token = getStoredAccessToken();
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const buildHeaders = (accessToken: string) => {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);
    return headers;
  };

  let res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: buildHeaders(token),
  });

  if (res.status === 401) {
    const refreshed = await tryRefreshAccessToken();
    if (!refreshed) {
      clearAuthSession();
      throw new Error("AUTH_EXPIRED");
    }
    token = refreshed;
    res = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: buildHeaders(token),
    });
    if (res.status === 401) {
      clearAuthSession();
      throw new Error("AUTH_EXPIRED");
    }
  }

  return res;
}
