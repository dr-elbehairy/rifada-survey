// قائمة القيم المسموحة — يرفض الخادم أي قيمة خارجها (لا يُخزَّن إلا ما في الاستمارة).
export const V = {
  src: ["البرمجان", "المكان", "الرسائل", "رابط"],
  q1: ["مواطن", "مقيم", "زائر من خارج المملكة"],
  q2: ["أقل من 25", "25–34", "35–44", "45 فأكثر"],
  q3: ["لا شيء", "1–2", "3–5", "6 فأكثر"],
  q4: { multi: 4, o: ["حرّ شديد", "ازدحام خانق", "إلغاء أو تأجيل", "لم يحدث"] },
  q5: ["نعم", "لا", "لا أعرف"],
  q6: ["بالتأكيد", "غالبًا", "ربما", "غالبًا لا", "لا"],
  q7: ["لا أدفع", "5 ريالات", "9 ريالات", "12 ريالًا", "15 ريالًا", "20 فأكثر"],
  q8: ["الحرّ", "الازدحام", "الإلغاء أو التأجيل"],
  q9: { multi: 2, o: ["الصرف خلال دقائق", "اسم شركة التأمين", "مبالغ ثابتة معلنة", "إشعار واضح بالعربية", "توصية الجهة المنظِّمة"] },
  q10: { text: 400 },
};
export const M = {
  st: ["الأولى (الخميس 17:25)", "الثانية (الجمعة 17:25)", "الثالثة (السبت 10:30)", "جولة تخصصية"],
  sp: ["التأمين", "التقنية والبيانات", "الأعمال", "المنتج", "ريادة الأعمال"],
  rates: { scale: 7 },
  weak: { text: 500 }, action: { text: 500 },
  similar: ["لا", "نعم"], trial: ["نعم", "بشروط", "لا"], quote: ["نعم", "لا"],
  teamAction: { text: 300 },
};
const clean = (s, n) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n);
export function validate(spec, body, required) {
  const out = {};
  for (const [k, rule] of Object.entries(spec)) {
    const v = body[k];
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(rule)) { if (!rule.includes(v)) return null; out[k] = v; }
    else if (rule.multi) { if (!Array.isArray(v) || v.length > rule.multi || v.some((x) => !rule.o.includes(x))) return null; out[k] = [...new Set(v)]; }
    else if (rule.text) { out[k] = clean(v, rule.text); }
    else if (rule.scale) { if (!Array.isArray(v) || v.length !== rule.scale || v.some((x) => !Number.isInteger(x) || x < 0 || x > 5)) return null; out[k] = v; }
  }
  for (const r of required) if (!(r in out)) return null;
  return out;
}
export const ORIGINS = ["https://dr-elbehairy.github.io"];
export function cors(req, res) {
  const o = req.headers.origin;
  if (o && ORIGINS.includes(o)) { res.setHeader("Access-Control-Allow-Origin", o); res.setHeader("Vary", "Origin"); }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "content-type,x-key");
}
