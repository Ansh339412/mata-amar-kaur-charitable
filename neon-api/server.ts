import { serve } from "@hono/node-server";
import app from "./index.ts";

const port = Number(process.env.PORT || 8787);

serve(
  {
    fetch: app.fetch,
    port,
    hostname: "0.0.0.0",
  },
  (info) => {
    console.log(
      `Dhanoa Welfare backend listening on http://0.0.0.0:${info.port}`,
    );
  },
);
