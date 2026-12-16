import { json, supplierFetch } from "./_shared.js";

export async function onRequestGet({ env }) {
  try {
    const data = await supplierFetch("wallet-balance", env);
    return json({ ok: true, balance: data.balance, currency: data.currency || "GHS" });
  } catch (e) {
    return json({ ok: false, error: e.message || "Unable to retrieve balance." }, 502);
  }
}
