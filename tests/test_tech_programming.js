const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('tech.html','utf8'),j=fs.readFileSync('tech.js','utf8'),
      c=fs.readFileSync('tech.css','utf8'),w=fs.readFileSync('_worker.js','utf8');
// Behavioural: run the real pure helpers from tech.js.
const seg=j.split('/* tech code tools:')[1].split('*/').slice(1).join('*/').split('/* tech code tools end */')[0];
const api=new Function("var techLang='ar';function tt(k){return {previewHeading:'معاينة',previewSample:'نص مثال',previewButton:'زر'}[k]||k;}"+seg+';return{techExtractCode,techFileName,techPreviewDoc};')();
const ans='الهدف واضح.\n\n```html\n<button id="b">انسخ</button>\n```\n\nجرّب الزر.\n\n```js\nconsole.log("سلام");\n```';
const parts=api.techExtractCode(ans);
ok(parts.length===4&&parts[1].lang==='html'&&parts[3].lang==='js','extracts prose+code in order');
ok(parts[1].code.includes('<button'),'code kept verbatim');
ok(api.techExtractCode('بلا كود').length===1,'prose-only answer stays prose');
ok(api.techExtractCode('```css\n.x{color:red}').length===1,'unclosed fence still yields code');
ok(api.techFileName('html',0)==='madindz-tech-1.html'&&api.techFileName('python',1)==='madindz-tech-2.py'&&api.techFileName('zzz',2)==='madindz-tech-3.txt','download filenames by language');
ok(api.techPreviewDoc({lang:'html',code:'<b>x</b>'}).includes('<b>x</b>')&&api.techPreviewDoc({lang:'html',code:'<b>x</b>'}).includes('Content-Security-Policy'),'html preview with CSP, no network');
ok(api.techPreviewDoc({lang:'css',code:'.x{}'}).includes('<style>.x{}'),'css preview wrapped');
const jsDoc=api.techPreviewDoc({lang:'js',code:'console.log(1)</script><script>alert(1)'});
ok(!jsDoc.includes('</script><script>alert'),'js preview escapes script close');
ok(api.techPreviewDoc({lang:'py',code:'print(1)'})==='','no preview for non-web code');
// Tools wired safely in the page.
ok(j.includes("frame.setAttribute('sandbox','allow-scripts')")&&!j.includes('allow-same-origin'),'preview sandboxed, opaque origin');
ok(j.includes('navigator.clipboard.writeText')&&j.includes("execCommand('copy')"),'copy with fallback');
ok(j.includes('URL.createObjectURL')&&j.includes('a.download=techFileName'),'download real file');
ok(j.includes('codeEl.textContent=part.code')&&!j.includes('answerText.innerHTML'),'code rendered as text, never HTML');
ok(j.includes('techRenderAnswer(out)'),'rich render on final answer');
// Wing context retrieved and sent; kinds are programming tasks.
for(const wing of['madindz','poster','studio'])ok(h.includes('data-wing="'+wing+'"'),'wing chip '+wing);
ok(j.includes('wing:techWing')&&j.includes('mode:techKind'),'wing+mode sent, server registry owns context');
for(const k of['build','fix','review','check'])ok(h.includes('data-kind="'+k+'"'),'kind '+k);
ok(h.includes('maxlength="6000"')&&j.includes('.slice(0,6000)'),'code paste fits');
// Server persona: real programmer, anti-hallucination, full code.
ok(w.includes('مبرمج حقيقي يبني ويصلح كود أجنحة MADINDZ وPoster وStudio'),'tech persona is wing programmer');
ok(w.includes('ممنوع اختراع ملف أو دالة أو سطر موجود'),'no invented files/functions');
ok(w.includes('الكود الكامل العامل في كتلة مغلقة')&&w.includes('لا مقتطف ولا سطر واحد'),'full code, not one line');
ok(w.includes('لا تملك وصولاً حياً إلى المستودع'),'honest no live repo access');
ok(w.includes('code:      { max_tokens: 1200'),'code token budget for full code');
ok(c.includes('.techCode')&&c.includes('.techPreviewFrame'),'code card styles');
ok(/tech\.(css|js)\?v=[0-9a-f]{12}/.test(h),'cache fingerprinted');
console.log(`tech_programming ${n-f}/${n}`);process.exit(f?1:0);
