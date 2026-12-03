/**
 * WebServicers — Session Cookie Helpers
 *
 * The ws_session cookie stores the raw session token. On the server we hash it
 * (SHA-256) to compare against `Session.tokenHash` in the database.
 */

import { cookies } from "next/headers";

const SESSION_COOKIE_NAME = "ws_session";

/**
 * Read the raw session token from the ws_session cookie.
 * Must be called after `await cookies()` in an async context.
 */
export async function getSessionCookie(): Promise<string | null> {
  "use server";
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

/**
 * Set the ws_session cookie (used by login/register/oauth callbacks).
 */
export async function setSessionCookie(token: string, options: {
  expires?: Date;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none";
  path?: string;
} = {}): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    path: options.path ?? "/",
    httpOnly: options.httpOnly ?? true,
    secure: options.secure ?? process.env.NODE_ENV === "production",
    sameSite: options.sameSite ?? "lax",
    expires: options.expires,
  });
}

/**
 * Clear the ws_session cookie (used by logout).
 */
export async function clearSessionCookie(): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: new Date(0),
  });
}
