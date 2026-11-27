/* Penyimpanan: Netlify Blobs. Test/dev-mock memasang pabrik tiruan lewat setStoreFactory. */
let factory = null;
export const setStoreFactory = (f) => { factory = f; };

export async function getStoreByName(name) {
  if (factory) return factory(name);
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name, consistency: "strong" });
}

export const DATA = "ga-maju-data";
export const PHOTOS = "ga-maju-photos";
export const PRESENCE = "ga-maju-presence";
export const SECURITY = "ga-maju-security";
