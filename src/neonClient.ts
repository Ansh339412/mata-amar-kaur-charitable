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
