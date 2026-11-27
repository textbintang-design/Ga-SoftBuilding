import { createHmac, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { fail } from "./http.mjs";

const TTL_MS = 30 * 24 * 3600 * 1000; // token berlaku 30 hari
let cache = { pin: null, key: null };

export function getPin() {
  const pin = process.env.ADMIN_PIN || "";
  if (pin.length < 6) {
    throw Object.assign(new Error("ADMIN_PIN belum diisi atau kurang dari 6 karakter"), { status: 500 });
  }
  return pin;
}

/* Kunci penanda token diturunkan dari ADMIN_PIN, jadi TOKEN_SECRET tidak diperlukan.
   Mengganti ADMIN_PIN otomatis membuat semua token lama tidak berlaku. */
function signingKey() {
  const pin = getPin();
  if (cache.pin !== pin) cache = { pin, key: scryptSync(pin, "ga-maju/token-key/v1", 32) };
  return cache.key;
}

const b64 = (b) => Buffer.from(b).toString("base64url");
const sign = (payload) => createHmac("sha256", signingKey()).update(payload).digest("base64url");

export function issueToken() {
  const payload = b64(JSON.stringify({ exp: Date.now() + TTL_MS }));
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (typeof token !== "string") return false;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return false;
  const want = Buffer.from(sign(payload));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return false;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now();
  } catch {
    return false;
  }
}

export function pinMatches(input) {
  const h = (s) => createHash("sha256").update(String(s)).digest();
  return timingSafeEqual(h(input), h(getPin()));
}

/* Dipakai semua endpoint selain login dan GET foto. Mengembalikan Response bila ditolak. */
export function requireAuth(req) {
  const m = /^Bearer (.+)$/.exec(req.headers.get("authorization") || "");
  if (!m || !verifyToken(m[1])) return fail(401, "Belum login");
  return null;
}
