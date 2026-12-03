// عنوان واجهة الحفظ: على Vercel نفس النطاق؛ على GitHub Pages يُرسل إلى نشر Vercel.
window.RIFADA_API = location.hostname.endsWith("github.io") ? "https://rifada-survey.vercel.app" : "";
