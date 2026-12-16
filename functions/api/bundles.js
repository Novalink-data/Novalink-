
import { json, supplierFetch, markup } from "./_shared.js";

export async function onRequestGet({ env }) {
  try {
    const data = await supplierFetch("plans", env);

    if (!Array.isArray(data)) {
      throw new Error("Unexpected plans response from ResellerXpress.");
    }

    const extra = markup(env);

    const networkNames = {
      mtn: "MTN",
      airteltigo: "AirtelTigo",
      telecel: "Telecel"
    };

    const networks = Object.keys(networkNames).map(code => ({
      code: code.toUpperCase(),
      name: networkNames[code],
      available: data.some(plan => plan.network === code),
      bundles: data
        .filter(plan => plan.network === code)
        .map(plan => ({
          product_id: plan.id,
          name: plan.name,
          volume: plan.volume,
          volume_mb: plan.volume_mb,
          supplier_price: Number(plan.price),
          selling_price: Number(
            (Number(plan.price) + extra).toFixed(2)
          )
        }))
    }));

    return json({
      ok: true,
      currency: "GHS",
      networks
    });

  } catch (e) {
    return json({
      ok: false,
      error: e.message || "Unable to load bundles."
    }, 502);
  }
}
