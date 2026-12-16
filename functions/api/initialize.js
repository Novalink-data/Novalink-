import { json, supplierFetch, markup } from "./_shared.js";

const PAYSTACK_INITIALIZE = "https://api.paystack.co/transaction/initialize";

export async function onRequestPost({ request, env }) {
  try {
    if (!env.RESELLERXPRESS_API_KEY) return json({ok:false,error:"Supplier setup incomplete. Please contact support."},503);
    if (!env.PAYSTACK_SECRET_KEY) return json({ok:false,error:"Payment setup incomplete. Please contact support."},503);
    const input = await request.json().catch(() => null);
    if (!input || typeof input !== "object") return json({ok:false,error:"Invalid request."},400);
    const email = String(input.email || "").trim();
    const productId = Number(input.product_id);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ok:false,error:"Enter a valid email address."},400);
    if (!Number.isInteger(productId) || productId <= 0) return json({ok:false,error:"Choose a valid bundle."},400);

    const products = await supplierFetch("products.php", env);
    let chosen = null;
    for (const net of (products.networks || [])) {
      const match = (net.bundles || []).find(b => Number(b.product_id) === productId);
      if (match && net.available && match.available !== false) {
        chosen = match;
        break;
      }
    }
    if (!chosen) return json({ok:false,error:"That bundle is no longer available. Refresh and choose another."},409);
    const amountGhs = Number((Number(chosen.price) + markup(env)).toFixed(2));
    if (!Number.isFinite(amountGhs) || amountGhs <= 0) return json({ok:false,error:"Invalid bundle price."},502);

    const response = await fetch(PAYSTACK_INITIALIZE, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amountGhs * 100),
        currency: "GHS",
        metadata: { product_id: productId }
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.status !== true || !result.data?.authorization_url || !result.data?.reference) {
      return json({ok:false,error:result.message || "Unable to start payment. Please try again."},502);
    }
    return json({
      ok:true,
      authorization_url: result.data.authorization_url,
      reference: result.data.reference,
      amount: amountGhs,
      currency: "GHS"
    });
  } catch (e) {
    return json({ok:false,error:e.message || "Unable to start checkout."},502);
  }
}
