import { identity, type Env } from "../../server/identity.ts";
import { database } from "../../server/db.ts";
import { respond } from "../../server/staff.ts";
export const onRequest: PagesFunction<Env> = async ({ env, request, next }) => {
  // API independently authorizes every operation and checks the active manager.
  if (new URL(request.url).pathname === "/manage/api") return next();
  const email = await identity(env, request);
  if (typeof email !== "string") return email;
  const [manager] = await database(env.STAFF_DATABASE_URL)(
    "select 1 from trust_manager where enabled and email=$1",
    [email],
  );
  if (!manager) return respond({ error: "Staff access required." }, 403);
  return next();
};
