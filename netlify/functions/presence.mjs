import { handle, json, fail, readJson } from "../lib/http.mjs";
import { requireAuth } from "../lib/auth.mjs";
import { beat } from "../lib/presence-service.mjs";

const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f]/g, "").slice(0, n);

export default handle(async (req) => {
  if (req.method !== "POST") return fail(405, "Method tidak diizinkan");
  const denied = requireAuth(req);
  if (denied) return denied;
  const b = await readJson(req, 5_000);
  const id = clean(b.id, 24);
  if (!id) return fail(400, "id wajib");
  return json({ peers: await beat({ id, pg: clean(b.pg, 40) || "dashboard", name: clean(b.name, 40) || "Anonim" }) });
});

export const config = { path: "/api/presence" };
