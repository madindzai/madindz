/* Simplification items 3-5: Studio sentence+button, Today complete
   result, Poster understood transition + interface-language name. */
const fs=require('fs');let n=0,bad=0;
const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m);}};
const read=f=>fs.readFileSync(f,'utf8');

// 3. Studio text video: sentence + make button first, options folded.
const st=read('studio/index.html');
const card=st.slice(st.indexOf('id="textCard"'),st.indexOf('id="step3"'));
ok(card.includes('id="textPrompt"')&&card.includes('id="runCmd"'),'make button beside the sentence');
ok(card.indexOf('id="textPrompt"')<card.indexOf('id="runCmd"'),'sentence before make');
const beforeMake=card.slice(0,card.indexOf('id="runCmd"'));
ok(!/data-hook|data-text-style|id="brandName"|id="voiceBtn"|id="splitBtn"|id="scene1"/.test(beforeMake),
  'no option wall before make');
const details=card.slice(card.indexOf('<details class="moreOptions"'));
ok(details.includes('<summary>خيارات إضافية</summary>'),'options folded under one summary');
for(const id of ['data-hook="story"','data-text-style="cards"','id="splitBtn"','id="textPreview"',
  'id="brandName"','id="voiceBtn"','id="scene1"'])
  ok(details.includes(id),'folded option kept: '+id);
ok(!st.slice(st.indexOf('id="step3"')).includes('id="runCmd"'),'make not duplicated in result card');
ok(read('studio/studio.js').includes('$("step3").scrollIntoView'),'run reveals progress/result');

// 4. Today: no silent default, editable text, photo preview/delete,
//    clear failure, caption does not assume WhatsApp.
const th=read('today.html'),tj=read('today.js');
ok(tj.includes("let cat='',photoUrl=''")&&!tj.includes('cat=cats[0]'),'no silent default category');
ok(tj.includes('اختر مجالك أو اكتب كلمة عن خدمتك أولاً'),'missing choice explained simply');
ok(/<textarea class="tool-caption" id="caption"/.test(th),'caption editable');
ok(/<textarea class="tool-tags" id="tags"/.test(th),'tags editable');
ok(tj.includes("$('caption').value=caption")&&tj.includes("$('caption').value.trim()"),
  'copy/share read the edited text');
ok(!tj.includes('ابعثولنا في واتساب'),'caption does not assume WhatsApp');
ok(th.includes('id="photoPreview"')&&th.includes('id="photoRemove"'),'photo preview + delete');
ok(tj.includes("$('photoRemove').onclick")&&tj.includes("URL.revokeObjectURL(photoUrl)"),
  'delete clears the chosen photo');
ok(tj.includes('تعذّرت قراءة صورتك، فصُنع المنشور دونها'),'photo failure stated, result still made');
ok(tj.includes('هذا الملف ليس صورة'),'non-image file rejected clearly');
ok(!tj.includes('publishBtn')&&!th.includes('draftBox'),'no dead publish/draft promises');

// 5. Poster: no instant flash redirect, transition explained, name in
//    the interface language, sheet still isolated inside the chat.
const po=read('poster/index.html'),idx=read('index.html'),mj=read('madindz.js');
ok(!po.includes('http-equiv="refresh"'),'no instant redirect flash');
ok(po.includes('المنشورات تعمل داخل محادثة MADINDZ'),'transition explained in one sentence');
ok(po.includes('href="https://madindz.eu.org/#poster"'),'link opens the posts sheet (handled route)');
ok(mj.includes("location.hash==='#poster'"),'main handles #poster');
ok(idx.includes('<span class="navLbl">المنشورات</span>'),'nav name in interface language');
ok(idx.includes('<span id="posterTitle">المنشورات والطلبيات</span>'),'sheet title in interface language');
ok(idx.includes('أنت في المنشورات داخل MADINDZ'),'arrival explained in the sheet');
for(const f of ['index.html','today.html','studio/index.html','tech.html','404.html',
  'privacy.html','terms.html','data-deletion.html','poster/index.html'])
  ok(!/>[^<]*Poster[^<]*</.test(read(f).replace(/<script[\s\S]*?<\/script>/g,'')),'no visible English Poster name: '+f);
ok(mj.includes("sheetPlatform:'المنشورات'"),'document title uses interface name');

console.log(bad?`SIMPLIFY_STP_FAIL ${bad}/${n}`:`SIMPLIFY_STP_OK ${n}/${n}`);
process.exit(bad?1:0);
