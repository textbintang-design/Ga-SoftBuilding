import { createHash } from "node:crypto";
import { getStoreByName, SECURITY } from "./store.mjs";

const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const keyFor = (ip) => "login:" + createHash("sha256").update(ip || "unknown").digest("hex").slice(0, 32);

export const clientIp = (req) =>
  req.headers.get("x-nf-client-connection-ip") ||
  (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
  "unknown";

/* Mengembalikan sisa detik terkunci, atau 0 bila boleh mencoba */
export async function lockedFor(ip) {
  const s = await getStoreByName(SECURITY);
  const rec = await s.get(keyFor(ip), { type: "json" });
  if (!rec || Date.now() - rec.since > WINDOW_MS) return 0;
  return rec.fails >= MAX_FAILS ? Math.ceil((rec.since + WINDOW_MS - Date.now()) / 1000) : 0;
}

export async function recordFail(ip) {
  const s = await getStoreByName(SECURITY);
  const k = keyFor(ip);
  const rec = await s.get(k, { type: "json" });
  const fresh = !rec || Date.now() - rec.since > WINDOW_MS;
  await s.setJSON(k, { fails: fresh ? 1 : rec.fails + 1, since: fresh ? Date.now() : rec.since });
}

export async function clearFails(ip) {
  const s = await getStoreByName(SECURITY);
  await s.delete(keyFor(ip));
}
