export const DATA_MINES_BASE = "https://www.dataminesgh.com/api/reseller/v1";

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export function getApiKey(env) {
  return env.DATA_MINES_API_KEY || "";
}

export async function supplierFetch(path, env, options = {}) {
  const key = getApiKey(env);
  if (!key) throw new Error("Server setup incomplete: DATA_MINES_API_KEY secret is missing.");
  const response = await fetch(`${DATA_MINES_BASE}/${path}`, {
    ...options,
    headers: {
      "Authorization": `Bearer ${key}`,
      ...(options.body ? {"Content-Type":"application/json"} : {}),
      ...(options.headers || {})
    }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.ok === false) {
    const message = body?.error?.message || `Data supplier returned HTTP ${response.status}.`;
    throw new Error(message);
  }
  return body;
}

export function markup(env) {
  const n = Number(env.PRICE_MARKUP_GHS ?? "0.50");
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : 0.50;
}
