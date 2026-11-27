import { handle, json, fail, readJson } from "../lib/http.mjs";
import { requireAuth } from "../lib/auth.mjs";
import * as v from "../lib/validate.mjs";
import { savePhoto, loadPhoto } from "../lib/photo-service.mjs";

export default handle(async (req) => {
  const url = new URL(req.url);

  /* GET /api/photo/<id> : terbuka (tag <img> tidak bisa kirim header Authorization) */
  if (req.method === "GET") {
    const id = v.id(url.pathname.split("/").pop());
    const p = await loadPhoto(id);
    if (!p) return fail(404, "Foto tidak ditemukan");
    return new Response(p.bytes, {
      headers: {
        "content-type": p.type,
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  }

  /* POST /api/photo : unggah, wajib login */
  if (req.method === "POST") {
    const denied = requireAuth(req);
    if (denied) return denied;
    const { data } = await readJson(req, 5_000_000);
    const id = await savePhoto(v.photo(data));
    return json({ url: `/api/photo/${id}` });
  }

  return fail(405, "Method tidak diizinkan");
});

export const config = { path: ["/api/photo", "/api/photo/*"] };
