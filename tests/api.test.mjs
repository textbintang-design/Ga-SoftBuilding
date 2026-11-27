import { test, before } from "node:test";
import assert from "node:assert/strict";
import { setStoreFactory } from "../netlify/lib/store.mjs";
import { createMockFactory } from "../scripts/mock-store.mjs";
import login from "../netlify/functions/login.mjs";
import data from "../netlify/functions/data.mjs";
import photo from "../netlify/functions/photo.mjs";
import presence from "../netlify/functions/presence.mjs";
import { verifyToken, issueToken } from "../netlify/lib/auth.mjs";

process.env.ADMIN_PIN = "482913";
delete process.env.TOKEN_SECRET; // bukti: tidak diperlukan
const B = "http://x/api";
const call = (h, path, { method = "GET", body, token, ip = "1.1.1.1" } = {}) =>
  h(new Request(B + path, {
    method,
    headers: { "content-type": "application/json", "x-forwarded-for": ip, ...(token ? { authorization: "Bearer " + token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  }));
let token;
before(() => setStoreFactory(createMockFactory()));

test("login: PIN salah ditolak, PIN benar dapat token", async () => {
  assert.equal((await call(login, "/login", { method: "POST", body: { pin: "000000" } })).status, 401);
  const r = await call(login, "/login", { method: "POST", body: { pin: "482913" } });
  assert.equal(r.status, 200);
  token = (await r.json()).token;
  assert.ok(verifyToken(token));
});

test("login: terkunci setelah 5 kali gagal", async () => {
  for (let i = 0; i < 5; i++) await call(login, "/login", { method: "POST", body: { pin: "bad" + i }, ip: "9.9.9.9" });
  const r = await call(login, "/login", { method: "POST", body: { pin: "482913" }, ip: "9.9.9.9" });
  assert.equal(r.status, 429);
});

test("token: dipalsukan / kedaluwarsa / PIN diganti ditolak", async () => {
  assert.equal(verifyToken(token.slice(0, -2) + "xx"), false);
  assert.equal(verifyToken("abc"), false);
  process.env.ADMIN_PIN = "999999";
  assert.equal(verifyToken(token), false); // ganti PIN = semua sesi batal
  process.env.ADMIN_PIN = "482913";
  assert.equal(verifyToken(token), true);
});

test("ADMIN_PIN kosong: login 500 dengan pesan jelas", async () => {
  process.env.ADMIN_PIN = "";
  const r = await call(login, "/login", { method: "POST", body: { pin: "x" } });
  assert.equal(r.status, 500);
  assert.match((await r.json()).error, /ADMIN_PIN/);
  process.env.ADMIN_PIN = "482913";
});

test("data: wajib login", async () => {
  assert.equal((await call(data, "/data")).status, 401);
  assert.equal((await call(data, "/data", { token: "salah" })).status, 401);
});

test("data: tambah, baca, ubah, hapus, versi", async () => {
  let r = await call(data, "/data", { method: "POST", token, body: { c: "kendaraan", rows: [{ nama: "A", _id: "palsu" }, { nama: "B" }] } });
  const { ids } = await r.json();
  assert.equal(ids.length, 2);
  r = await (await call(data, "/data?v=0", { token })).json();
  assert.equal(r.data.kendaraan.length, 2);
  assert.notEqual(r.data.kendaraan[0]._id, "palsu");
  const ver = r.version;
  assert.deepEqual(await (await call(data, "/data?v=" + ver, { token })).json(), { same: true });
  await call(data, `/data?c=kendaraan&id=${ids[0]}`, { method: "PUT", token, body: { row: { nama: "A2" } } });
  r = await (await call(data, "/data?v=" + ver, { token })).json();
  assert.equal(r.data.kendaraan.find((x) => x._id === ids[0]).nama, "A2");
  assert.equal((await call(data, `/data?c=kendaraan&id=${ids[1]}`, { method: "DELETE", token })).status, 200);
  assert.equal((await call(data, `/data?c=kendaraan&id=${ids[1]}`, { method: "DELETE", token })).status, 404);
});

test("data: validasi nama koleksi & isi", async () => {
  for (const c of ["../x", "A", "", "a-b"]) assert.equal((await call(data, "/data", { method: "POST", token, body: { c, rows: [{}] } })).status, 400);
  assert.equal((await call(data, "/data", { method: "POST", token, body: { c: "ok", rows: ["str"] } })).status, 400);
  assert.equal((await call(data, "/data?c=ok&id=zzz", { method: "DELETE", token })).status, 400);
});

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
test("foto: unggah (login) lalu buka tanpa login", async () => {
  assert.equal((await call(photo, "/photo", { method: "POST", body: { data: PNG } })).status, 401);
  const { url } = await (await call(photo, "/photo", { method: "POST", token, body: { data: PNG } })).json();
  assert.match(url, /^\/api\/photo\/[a-f0-9]{24}$/);
  const r = await photo(new Request("http://x" + url));
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("content-type"), "image/png");
  assert.equal((await r.arrayBuffer()).byteLength > 20, true);
});

test("foto: tolak SVG, isi palsu, id aneh", async () => {
  const bad = ["data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=", "data:image/png;base64," + Buffer.from("bukan gambar").toString("base64"), "http://evil"];
  for (const data of bad) assert.equal((await call(photo, "/photo", { method: "POST", token, body: { data } })).status, 400);
  assert.equal((await photo(new Request("http://x/api/photo/..%2f..%2fetc"))).status, 400);
  assert.equal((await photo(new Request("http://x/api/photo/" + "a".repeat(24)))).status, 404);
});

test("presence: daftar peserta", async () => {
  assert.equal((await call(presence, "/presence", { method: "POST", body: {} })).status, 401);
  await call(presence, "/presence", { method: "POST", token, body: { id: "c1", pg: "apar", name: "Budi" } });
  const r = await (await call(presence, "/presence", { method: "POST", token, body: { id: "c2", pg: "laptop", name: "Sari" } })).json();
  assert.deepEqual(r.peers.map((p) => p.name).sort(), ["Budi", "Sari"]);
});
