export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

export const fail = (status, error) => json({ error }, status);

export async function readJson(req, maxBytes = 5_000_000) {
  const text = await req.text();
  if (text.length > maxBytes) throw Object.assign(new Error("Permintaan terlalu besar"), { status: 413 });
  try {
    const v = JSON.parse(text || "{}");
    if (v === null || typeof v !== "object") throw 0;
    return v;
  } catch {
    throw Object.assign(new Error("JSON tidak valid"), { status: 400 });
  }
}

/* Bungkus handler: tangkap error supaya selalu kembali JSON */
export const handle = (fn) => async (req, ctx) => {
  try {
    return await fn(req, ctx);
  } catch (e) {
    if (e && e.status) return fail(e.status, e.message);
    console.error(e);
    return fail(500, "Kesalahan server");
  }
};
