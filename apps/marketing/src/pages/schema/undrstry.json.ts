import type { APIRoute } from "astro";

import { buildUndrstryProjectFileJsonSchema } from "@undrstrytools/shared/undrstryProjectFile";

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(buildUndrstryProjectFileJsonSchema(), null, 2)}\n`, {
    headers: { "Content-Type": "application/json" },
  });
