// Proxy Vercel: API key cuma ada di server (Environment Variable GENCIPTA_API_KEY)
const BASE = "https://api.gencipta.com/api/mlbb/";
const ROUTES = Object.fromEntries(["heroes","skins","equipment","badges","rank","profile","stats","history","collection","download","poster","avatar"].map(n => [n, BASE + n]));
ROUTES.gateway = "https://gateway.gencipta.com/api/games/mlbb";
const ALLOWED = ["id", "zone", "q"]; // sesuaikan dengan dokumentasi GenCipta
const KEY_PARAM = "apikey";          // sesuaikan kalau dokumentasi pakai nama lain

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ status: false, message: "Method tidak didukung" });
  const name = String(req.query.ep || "");
  if (!Object.hasOwn(ROUTES, name)) return res.status(404).json({ status: false, message: "Menu tidak dikenal" });
  const key = process.env.GENCIPTA_API_KEY;
  if (!key) return res.status(500).json({ status: false, message: "GENCIPTA_API_KEY belum diisi di server" });

  const url = new URL(ROUTES[name]);
  for (const p of ALLOWED) if (req.query[p]) url.searchParams.set(p, String(req.query[p]).slice(0, 100));
  url.searchParams.set(KEY_PARAM, key);

  try {
    const up = await fetch(url, { signal: AbortSignal.timeout(15000) });
    const type = up.headers.get("content-type") || "application/json";
    const body = Buffer.from(await up.arrayBuffer());
    res.setHeader("Content-Type", /^(image\/(png|jpe?g|webp|gif)|application\/json)/.test(type) ? type : "text/plain; charset=utf-8");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.status(up.status).send(body);
  } catch {
    res.status(502).json({ status: false, message: "Gagal menghubungi server API" });
  }
}
