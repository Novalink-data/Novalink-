import { json, supplierFetch, markup } from "./_shared.js";

export async function onRequestGet({ env }) {
  try {
    const data = await supplierFetch("products.php", env);
    const extra = markup(env);
    const networks = (data.networks || []).map(net => ({
      code: String(net.code || "").toUpperCase(),
      name: net.name || net.code || "Network",
      available: Boolean(net.available),
      bundles: (net.bundles || []).map(bundle => ({
        product_id: bundle.product_id,
        name: bundle.name,
        volume_mb: bundle.volume_mb,
        supplier_price: Number(bundle.price),
        selling_price: Number((Number(bundle.price) + extra).toFixed(2))
      }))
    }));
    return json({ ok: true, currency: data.currency || "GHS", networks });
  } catch (e) {
    return json({ ok: false, error: e.message || "Unable to load bundles." }, 502);
  }
}
