import { handle, json, fail, readJson } from "../lib/http.mjs";
import { getPin, pinMatches, issueToken } from "../lib/auth.mjs";
import { clientIp, lockedFor, recordFail, clearFails } from "../lib/rate-limit.mjs";

export default handle(async (req) => {
  if (req.method !== "POST") return fail(405, "Method tidak diizinkan");
  getPin(); // lempar 500 bila ADMIN_PIN belum diisi
  const ip = clientIp(req);
  const wait = await lockedFor(ip);
  if (wait) return json({ error: `Terlalu banyak percobaan. Coba lagi ${Math.ceil(wait / 60)} menit lagi.` }, 429, { "retry-after": String(wait) });
  const { pin } = await readJson(req, 10_000);
  if (typeof pin !== "string" || !pinMatches(pin)) {
    await recordFail(ip);
    return fail(401, "PIN salah");
  }
  await clearFails(ip);
  return json({ token: issueToken() });
});

export const config = { path: "/api/login" };
