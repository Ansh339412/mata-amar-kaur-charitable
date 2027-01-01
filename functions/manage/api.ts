import { identity, type Env } from "../../server/identity.ts";
import { database } from "../../server/db.ts";
import { staff, respond } from "../../server/staff.ts";
export const onRequest: PagesFunction<Env> = async ({ env, request }) => {
  const email = await identity(env, request);
  if (typeof email !== "string") return email;
  try {
    return await staff(
      request,
      email,
      database(env.STAFF_DATABASE_URL),
      env.RELEASE_STAGE,
      env,
    );
  } catch {
    return respond({ error: "Service unavailable. Please retry." }, 503);
  }
};
