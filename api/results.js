// يعيد كل الردود للفريق فقط (مفتاح RESULTS_KEY في متغيرات البيئة). الحساب يتم في صفحة النتائج.
import { list, get } from "@vercel/blob";
import { timingSafeEqual } from "node:crypto";
import { cors } from "../lib/schema.js";

const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
async function readAll(prefix) {
  const blobs = []; let cursor;
  do { const r = await list({ prefix, cursor, limit: 1000 }); blobs.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined; } while (cursor);
  const out = [];
  for (let i = 0; i < blobs.length; i += 25) {
    const part = await Promise.all(blobs.slice(i, i + 25).map(async (b) => {
      try { const g = await get(b.pathname, { access: "private", useCache: false }); return g && g.statusCode === 200 ? JSON.parse(await new Response(g.stream).text()) : null; } catch { return null; }
    }));
    out.push(...part.filter(Boolean));
  }
  return out.sort((a, b) => String(a.at).localeCompare(String(b.at)));
}
export default async function handler(req, res) {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  const key = req.headers["x-key"] || "";
  if (!process.env.RESULTS_KEY || !same(key, process.env.RESULTS_KEY)) return res.status(401).json({ ok: false, error: "key" });
  res.setHeader("Cache-Control", "no-store");
  try {
    const [visitors, mentors] = await Promise.all([readAll("v/"), readAll("m/")]);
    return res.status(200).json({ ok: true, visitors, mentors });
  } catch (e) {
    console.error("results failed", e?.message);
    return res.status(503).json({ ok: false, error: "store" });
  }
}
