const fs=require('fs'),assert=require('assert');
const idx=fs.readFileSync('index.html','utf8'),tech=fs.readFileSync('tech.html','utf8'),priv=fs.readFileSync('privacy.html','utf8'),css=fs.readFileSync('madindz.css','utf8');
assert(idx.includes('مساعد ذكي بالدارجة الجزائرية'));assert(idx.includes('هاك نتيجة واجدة')&&idx.includes('بلا حساب'));assert(!idx.includes('قلب واحد'));assert(!tech.includes('قلب واحد'));
assert(idx.includes('تابعنا — MADINDZ')&&idx.includes('https://poster.madindz.eu.org/')&&!/(instagram|tiktok|youtube|twitter|x)\.com\//i.test(idx)&&[...idx.matchAll(/facebook\.com\/([^"/]+)/g)].every(m=>m[1]==='madindz.eu'));assert(priv.includes('Cloudflare Workers AI')&&priv.includes('Google Gemini')&&priv.includes('OpenRouter'));
assert(idx.includes('interactive-widget=resizes-content'));assert(css.includes('100dvh'));assert(idx.includes('dir="rtl"'));assert(idx.includes('alt='));
console.log('identity_privacy_lighthouse 10/10');
