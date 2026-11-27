/* Penyimpanan tiruan di memori, meniru bagian API @netlify/blobs yang dipakai backend */
export function createMockFactory() {
  const stores = new Map();
  return (name) => {
    if (!stores.has(name)) {
      const m = new Map();
      stores.set(name, {
        async get(k, o = {}) {
          const e = m.get(k); if (!e) return null;
          if (o.type === "json") return JSON.parse(Buffer.from(e.v).toString());
          if (o.type === "arrayBuffer") return e.v.buffer.slice(e.v.byteOffset, e.v.byteOffset + e.v.byteLength);
          return Buffer.from(e.v).toString();
        },
        async getWithMetadata(k, o = {}) {
          const e = m.get(k); if (!e) return null;
          return { data: await this.get(k, o), metadata: e.meta };
        },
        async set(k, v, o = {}) { m.set(k, { v: Buffer.from(typeof v === "string" ? v : v), meta: o.metadata || {} }); },
        async setJSON(k, v) { m.set(k, { v: Buffer.from(JSON.stringify(v)), meta: {} }); },
        async delete(k) { m.delete(k); },
        async list(o = {}) { return { blobs: [...m.keys()].filter((k) => k.startsWith(o.prefix || "")).map((key) => ({ key })) }; },
      });
    }
    return stores.get(name);
  };
}
