// Cloudflare Worker: keeps your Google API key secret and forwards chat questions to Gemma.
const hits = new Map(); // best-effort per-IP limiter (resets when the worker restarts)

export default {
  async fetch(req, env) {
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
    const origin = (req.headers.get("Origin") || "").replace(/\/+$/, "");
    const normalizedAllowed = allowed.map(s => s.replace(/\/+$/, ""));
    const ok = normalizedAllowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": ok ? origin : allowed[0] || "",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
    const send = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (req.method === "GET" && new URL(req.url).pathname === "/health") {
      return send({ ok: true, service: "pata-gemma-proxy" });
    }
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return send({ error: "Use POST." }, 405);
    if (!ok) return send({ error: "This site is not allowed to use the guide." }, 403);

    // 20 questions per 10 minutes per visitor (best effort)
    const ip = req.headers.get("CF-Connecting-IP") || "unknown";
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter(t => now - t < 600000);
    if (recent.length >= 20) return send({ error: "Too many questions. Please wait a few minutes." }, 429);
    recent.push(now); hits.set(ip, recent);

    let prompt = "";
    try { prompt = String((await req.json()).prompt || ""); } catch { return send({ error: "Bad request." }, 400); }
    if (!prompt.trim() || prompt.length > 6000) return send({ error: "Question is empty or too long." }, 400);

    const model = env.MODEL || "gemini-3.5-flash-lite";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 800, temperature: 0.4 },
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return send({ error: j.error?.message || "The AI service returned an error." }, 502);
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
    return send({ text });
  },
};
