import { bank, type Settings } from "../../server/bank.ts";
export const onRequestGet: PagesFunction<Settings> = ({ env }) =>
  Response.json(
    { details: bank(env) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
