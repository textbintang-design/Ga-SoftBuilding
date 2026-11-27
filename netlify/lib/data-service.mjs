import { randomBytes } from "node:crypto";
import { getStoreByName, DATA } from "./store.mjs";

const MAX_COLLECTION_BYTES = 5_000_000; // respons Netlify Functions dibatasi sekitar 6 MB
const newId = () => randomBytes(12).toString("hex");
const newVersion = () => Date.now().toString(36) + randomBytes(3).toString("hex");

const store = () => getStoreByName(DATA);
const loadRows = async (s, c) => (await s.get("c:" + c, { type: "json" })) || [];

async function saveRows(s, c, list) {
  if (JSON.stringify(list).length > MAX_COLLECTION_BYTES) {
    throw Object.assign(
      new Error("Koleksi sudah terlalu besar. Hapus data lama atau pindahkan ke database."),
      { status: 413 },
    );
  }
  await s.setJSON("c:" + c, list);
  await s.set("_version", newVersion());
}

export async function readAll(clientVersion) {
  const s = await store();
  const version = (await s.get("_version")) || "0";
  if (clientVersion && clientVersion !== "0" && clientVersion === version) return { same: true };
  const { blobs } = await s.list({ prefix: "c:" });
  const data = {};
  await Promise.all(blobs.map(async (b) => { data[b.key.slice(2)] = (await s.get(b.key, { type: "json" })) || []; }));
  return { version, data };
}

export async function addRows(c, newRows) {
  const s = await store();
  const list = await loadRows(s, c);
  const ids = newRows.map((r) => { const _id = newId(); list.push({ _id, ...r }); return _id; });
  await saveRows(s, c, list);
  return ids;
}

export async function replaceRow(c, id, r) {
  const s = await store();
  const list = await loadRows(s, c);
  const i = list.findIndex((x) => x._id === id);
  if (i < 0) throw Object.assign(new Error("Data tidak ditemukan"), { status: 404 });
  list[i] = { _id: id, ...r };
  await saveRows(s, c, list);
}

export async function removeRow(c, id) {
  const s = await store();
  const list = await loadRows(s, c);
  const next = list.filter((x) => x._id !== id);
  if (next.length === list.length) throw Object.assign(new Error("Data tidak ditemukan"), { status: 404 });
  await saveRows(s, c, next);
}
