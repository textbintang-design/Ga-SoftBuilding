import { randomBytes } from "node:crypto";
import { getStoreByName, PHOTOS } from "./store.mjs";

export async function savePhoto({ type, bytes }) {
  const id = randomBytes(12).toString("hex");
  const s = await getStoreByName(PHOTOS);
  await s.set(id, bytes, { metadata: { type } });
  return id;
}

export async function loadPhoto(id) {
  const s = await getStoreByName(PHOTOS);
  const r = await s.getWithMetadata(id, { type: "arrayBuffer" });
  return r ? { bytes: r.data, type: r.metadata?.type || "image/jpeg" } : null;
}
