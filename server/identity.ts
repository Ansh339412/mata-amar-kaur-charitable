import { createRemoteJWKSet, jwtVerify } from "jose";

import { respond } from "./staff.ts";
export type Env = import("./bank.ts").Settings & {
  STAFF_DATABASE_URL: string;
  ACCESS_ISSUER: string;
  ACCESS_AUD: string;
  SITE_URL: string;
  RELEASE_STAGE: string;
};
let keyIssuer = "";
let keys: ReturnType<typeof createRemoteJWKSet> | undefined;
export async function identity(env: Env, request: Request) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (
    !token ||
    !["preview", "production"].includes(env.RELEASE_STAGE) ||
    !env.ACCESS_AUD ||
    !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.ACCESS_ISSUER) ||
    env.SITE_URL !== new URL(request.url).origin
  )
    return respond({ error: "Sign in through Cloudflare Access." }, 401);
  let email;
  try {
    if (!keys || env.ACCESS_ISSUER !== keyIssuer) {
      keyIssuer = env.ACCESS_ISSUER;
      keys = createRemoteJWKSet(
        new URL("/cdn-cgi/access/certs", env.ACCESS_ISSUER),
      );
    }
    const { payload } = await jwtVerify(token, keys, {
      issuer: env.ACCESS_ISSUER,
      audience: env.ACCESS_AUD,
      algorithms: ["RS256"],
      requiredClaims: ["exp", "sub", "email"],
    });
    if (typeof payload.email !== "string") throw Error();
    email = payload.email.toLowerCase();
  } catch {
    return respond({ error: "Sign-in expired. Reload to sign in again." }, 401);
  }
  return email;
}
