export const COLLECTION_RE = /^[a-z][a-z0-9_]{0,39}$/;
export const ID_RE = /^[a-f0-9]{24}$/;
const MAX_ROWS_PER_POST = 200;
const MAX_ROW_BYTES = 1_000_000;

const bad = (msg) => Object.assign(new Error(msg), { status: 400 });

export function collection(name) {
  if (typeof name !== "string" || !COLLECTION_RE.test(name)) throw bad("Nama koleksi tidak valid");
  return name;
}

export function id(v) {
  if (typeof v !== "string" || !ID_RE.test(v)) throw bad("ID tidak valid");
  return v;
}

/* Baris harus objek biasa; kunci berawalan "_" (mis. _id) dibuang, server yang mengaturnya */
export function row(o) {
  if (!o || typeof o !== "object" || Array.isArray(o)) throw bad("Baris harus berupa objek");
  const out = {};
  for (const [k, v] of Object.entries(o)) {
    if (k[0] === "_" || k === "__proto__" || k === "constructor" || k === "prototype") continue;
    out[k] = v;
  }
  if (JSON.stringify(out).length > MAX_ROW_BYTES) {
    throw Object.assign(new Error("Satu baris terlalu besar"), { status: 413 });
  }
  return out;
}

export function rows(list) {
  if (!Array.isArray(list) || !list.length) throw bad("rows kosong");
  if (list.length > MAX_ROWS_PER_POST) throw bad(`Maksimal ${MAX_ROWS_PER_POST} baris per permintaan`);
  return list.map(row);
}

const PHOTO_RE = /^data:image\/(jpeg|png|gif|webp);base64,([A-Za-z0-9+/=]+)$/;
const MAGIC = {
  jpeg: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  png: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  gif: (b) => b.toString("latin1", 0, 4) === "GIF8",
  webp: (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP",
};
export const MAX_PHOTO_BYTES = 3_000_000;

/* Kembalikan {type, bytes} atau lempar 400 */
export function photo(dataUrl) {
  const m = typeof dataUrl === "string" ? PHOTO_RE.exec(dataUrl) : null;
  if (!m) throw bad("Format foto tidak didukung (hanya JPEG/PNG/GIF/WebP)");
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > MAX_PHOTO_BYTES) throw Object.assign(new Error("Foto terlalu besar"), { status: 413 });
  if (!MAGIC[m[1]](bytes)) throw bad("Isi file bukan gambar yang valid");
  return { type: `image/${m[1]}`, bytes };
}
