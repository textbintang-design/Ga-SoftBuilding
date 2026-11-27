import { getStoreByName, PRESENCE } from "./store.mjs";

const TTL_MS = 2 * 60 * 1000; // heartbeat tiap 60 dtk; dianggap offline setelah 2 menit

export async function beat({ id, pg, name }) {
  const s = await getStoreByName(PRESENCE);
  const now = Date.now();
  const all = (await s.get("peers", { type: "json" })) || {};
  for (const k of Object.keys(all)) if (now - all[k].t > TTL_MS) delete all[k];
  all[id] = { name, pg, t: now };
  await s.setJSON("peers", all);
  return Object.entries(all).map(([pid, p]) => ({ id: pid, name: p.name, pg: p.pg }));
}
