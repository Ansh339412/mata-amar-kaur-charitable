import { database } from "../../server/db.ts";
export const onRequestGet: PagesFunction<{
  DATABASE_URL: string;
  STAFF_DATABASE_URL: string;
}> = async ({ env }) => {
  try {
    if (
      !env.DATABASE_URL ||
      !env.STAFF_DATABASE_URL ||
      env.DATABASE_URL === env.STAFF_DATABASE_URL
    )
      throw Error();
    const [pub] = await database(env.DATABASE_URL)(
      "select current_user as role,has_table_privilege(current_user,'transfers','select') as private_access from (select count(*) from public_articles where false) t",
    );
    if (pub.role !== "dhanoa_app" || pub.private_access) throw Error();
    const [privateRole] = await database(env.STAFF_DATABASE_URL)(
      "select current_user as role from (select count(*) from transfers where false) t",
    );
    if (privateRole.role !== "dhanoa_staff") throw Error();
    return Response.json({ ready: true });
  } catch {
    return Response.json({ ready: false }, { status: 503 });
  }
};
