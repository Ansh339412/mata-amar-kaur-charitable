import { neon } from "@neondatabase/serverless";
export type Query = (
  text: string,
  args?: unknown[],
) => Promise<Record<string, any>[]>;
export function database(url: string): Query {
  const sql = neon(url);
  return async (text, args = []) =>
    sql.query(text, args, {
      fetchOptions: { signal: AbortSignal.timeout(10000) },
    });
}
export async function limited(query: Query, id: string, max: number) {
  const result = await query(
    "insert into request_buckets as b values($1,1,now()+interval '10 minutes') on conflict(bucket) do update set hits=case when b.expires<=now() then 1 else b.hits+1 end,expires=case when b.expires<=now() then now()+interval '10 minutes' else b.expires end returning hits",
    [id],
  );
  return result[0].hits > max;
}
export async function bodyText(request: Request, max: number) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let total = 0,
    body = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
  return body + decoder.decode();
}
