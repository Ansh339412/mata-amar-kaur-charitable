import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";
import { createRealtimeClient } from "@neon/realtime/client";

const authUrl = __OFFLINE__ ? "" : import.meta.env?.VITE_NEON_AUTH_URL || "";
const realtimeUrl = __OFFLINE__
  ? ""
  : import.meta.env?.VITE_NEON_REALTIME_URL || "";

export const neonFunctionUrl = __OFFLINE__
  ? ""
  : (import.meta.env?.VITE_NEON_FUNCTION_URL || "").replace(/\/$/, "");

export const authClient = authUrl
  ? createAuthClient(authUrl, {
      adapter: BetterAuthReactAdapter(),
    })
  : null;

export const realtimeClient = realtimeUrl
  ? createRealtimeClient({ url: realtimeUrl })
  : null;

let cachedToken = "";
let cachedUntil = 0;
let inflightToken: Promise<string> | null = null;

export function clearAuthTokenCache() {
  cachedToken = "";
  cachedUntil = 0;
}

export async function getAuthToken(): Promise<string> {
  if (!authClient) return "";
  if (cachedToken && Date.now() < cachedUntil) return cachedToken;
  if (inflightToken) return inflightToken;
  inflightToken = (async () => {
    try {
      const tok = await authClient.token();
      const jwt = tok.data?.token || "";
      if (jwt) {
        cachedToken = jwt;
        cachedUntil = Date.now() + 30_000;
      }
      return jwt;
    } catch {
      return "";
    } finally {
      inflightToken = null;
    }
  })();
  return inflightToken;
}
