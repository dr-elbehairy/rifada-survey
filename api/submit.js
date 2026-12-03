// يحفظ ردًا واحدًا (زائر أو مرشد) ملفًّا JSON خاصًّا في Vercel Blob. لا بيانات شخصية.
import { put } from "@vercel/blob";
import { randomBytes } from "node:crypto";
import { V, M, validate, cors } from "../lib/schema.js";

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method" });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { return res.status(400).json({ ok: false, error: "json" }); } }
  if (!b || typeof b !== "object" || JSON.stringify(b).length > 6000) return res.status(400).json({ ok: false, error: "body" });
  if (b.hp) return res.status(200).json({ ok: true }); // فخ الروبوتات: يُقبل بصمت ولا يُخزَّن
  const kind = b.kind === "m" ? "m" : b.kind === "v" ? "v" : null;
  if (!kind) return res.status(400).json({ ok: false, error: "kind" });
  const rec = kind === "v" ? validate(V, b, ["q6"]) : validate(M, b, []);
  if (!rec) return res.status(400).json({ ok: false, error: "values" });
  if (kind === "m" && !(rec.rates?.some(Boolean) || rec.weak)) return res.status(400).json({ ok: false, error: "empty" });
  rec.at = new Date().toISOString();
  const name = `${kind}/${Date.now()}-${randomBytes(6).toString("hex")}.json`;
  try {
    await put(name, JSON.stringify(rec), { access: "private", contentType: "application/json", addRandomSuffix: false });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("put failed", e?.message);
    return res.status(503).json({ ok: false, error: "store" });
  }
}
