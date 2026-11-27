import { handle, json, fail, readJson } from "../lib/http.mjs";
import { requireAuth } from "../lib/auth.mjs";
import * as v from "../lib/validate.mjs";
import * as svc from "../lib/data-service.mjs";

export default handle(async (req) => {
  const denied = requireAuth(req);
  if (denied) return denied;
  const url = new URL(req.url);
  const q = url.searchParams;

  switch (req.method) {
    case "GET":
      return json(await svc.readAll(q.get("v")));
    case "POST": {
      const b = await readJson(req);
      return json({ ids: await svc.addRows(v.collection(b.c), v.rows(b.rows)) });
    }
    case "PUT": {
      const b = await readJson(req);
      await svc.replaceRow(v.collection(q.get("c")), v.id(q.get("id")), v.row(b.row));
      return json({ ok: true });
    }
    case "DELETE":
      await svc.removeRow(v.collection(q.get("c")), v.id(q.get("id")));
      return json({ ok: true });
    default:
      return fail(405, "Method tidak diizinkan");
  }
});

export const config = { path: "/api/data" };
