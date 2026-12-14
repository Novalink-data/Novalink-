import { json, supplierFetch, markup } from "./_shared.js";

const PAYSTACK_VERIFY = "https://api.paystack.co/transaction/verify/";

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DATA_MINES_API_KEY) return json({ok:false,error:"Server setup incomplete: DATA_MINES_API_KEY is missing."},503);
    if (!env.PAYSTACK_SECRET_KEY) return json({ok:false,error:"Payment setup incomplete: PAYSTACK_SECRET_KEY is missing."},503);

    const input = await request.json().catch(() => null);
    if (!input || typeof input !== "object") return json({ok:false,error:"Invalid request body."},400);
    const phone = String(input.phone || "").trim();
    const email = String(input.email || "").trim();
    const payRef = String(input.paystack_reference || "").trim();
    const productId = Number(input.product_id);
    if (!/^0\d{9}$/.test(phone)) return json({ok:false,error:"Enter a valid 10-digit Ghana phone number."},400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ok:false,error:"Enter a valid email address."},400);
    if (!Number.isInteger(productId) || productId <= 0) return json({ok:false,error:"Invalid bundle selected."},400);
    if (!/^[A-Za-z0-9._:-]{8,100}$/.test(payRef)) return json({ok:false,error:"Invalid payment reference."},400);

    // Fetch current product data server-side. Never trust a browser-supplied price.
    const products = await supplierFetch("products.php", env);
    let chosen = null;
    for (const net of (products.networks || [])) {
      const match = (net.bundles || []).find(b => Number(b.product_id) === productId);
      if (match && net.available && match.available !== false) {
        chosen = { ...match, network: net.code };
        break;
      }
    }
    if (!chosen) return json({ok:false,error:"That bundle is no longer available. Refresh the page and choose another."},409);

    const expectedGhs = Number((Number(chosen.price) + markup(env)).toFixed(2));
    const verifyRes = await fetch(PAYSTACK_VERIFY + encodeURIComponent(payRef), {
      headers: { "Authorization": `Bearer ${env.PAYSTACK_SECRET_KEY}` }
    });
    const verify = await verifyRes.json().catch(() => ({}));
    const transaction = verify.data || {};
    if (!verifyRes.ok || verify.status !== true || transaction.status !== "success") {
      return json({ok:false,error:"Payment could not be verified as successful. No data order was submitted."},402);
    }
    if (String(transaction.currency).toUpperCase() !== "GHS" ||
        Math.round(Number(transaction.amount)) !== Math.round(expectedGhs * 100) ||
        String(transaction.customer?.email || "").toLowerCase() !== email.toLowerCase()) {
      return json({ok:false,error:"Payment amount, currency or customer email does not match this order. Contact support before retrying."},409);
    }

    // Stable supplier client_ref makes a retry idempotent.
    const clientRef = `NVL-${payRef}`.slice(0,64);
    const order = await supplierFetch("orders.php", env, {
      method: "POST",
      body: JSON.stringify({ product_id: productId, phone, client_ref: clientRef })
    });
    return json({ok:true,order:order.order || order.data || order});
  } catch (e) {
    return json({ok:false,error:e.message || "Order could not be processed."},502);
  }
}
