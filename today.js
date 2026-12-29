'use strict';
/* واش ننشر اليوم؟ — on-device only: no upload, no publish. */
(function(){
const $=id=>document.getElementById(id);
const cats=['محل','حلاقة','ماكلة','ملابس','خدمة','حرفة'];
let cat='',photoUrl='';
const box=$('cats');
function showError(text,fixLabel,fix){
 const b=$('errorBox');$('errorText').textContent=text;
 const f=$('errorFix');f.textContent=fixLabel||'';f.hidden=!fixLabel;
 f.onclick=fix||null;b.hidden=false;}
function hideError(){$('errorBox').hidden=true;}
cats.forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;
 b.setAttribute('aria-pressed','false');
 b.onclick=()=>{cat=c;hideError();[...box.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};
 box.appendChild(b);});
function clearPhoto(){
 if(photoUrl)URL.revokeObjectURL(photoUrl);
 photoUrl='';$('photo').value='';$('photoPreview').removeAttribute('src');
 $('photoPrev').hidden=true;}
$('photoRemove').onclick=()=>{clearPhoto();hideError();};
$('photo').addEventListener('change',e=>{const f=e.target.files[0];
 clearPhoto();hideError();if(!f)return;
 if(!f.type.startsWith('image/')){
  showError('هذا الملف ليس صورة. اختر صورة من هاتفك.','اختر صورة أخرى',()=>$('photo').click());return;}
 photoUrl=URL.createObjectURL(f);
 const prev=$('photoPreview');
 prev.onerror=()=>{clearPhoto();
  showError('تعذّرت قراءة هذه الصورة. اختر صورة أخرى.','اختر صورة أخرى',()=>$('photo').click());};
 prev.src=photoUrl;$('photoPrev').hidden=false;});
function draw(title){
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
 const x=cv.getContext('2d');const g=x.createLinearGradient(0,0,1080,1350);
 g.addColorStop(0,'#0b5ed7');g.addColorStop(.55,'#7b4ddb');g.addColorStop(1,'#e2497f');
 x.fillStyle=g;x.fillRect(0,0,1080,1350);
 x.fillStyle='rgba(10,8,30,.55)';x.fillRect(60,760,960,470);
 x.fillStyle='#fff';x.textAlign='center';x.direction='rtl';
 x.font='800 72px Arial';x.fillText(title.slice(0,42),540,900,920);
 x.font='42px Arial';x.fillText('MADINDZ · بالدارجة الجزائرية',540,1010,920);
 return cv;}
$('make').onclick=()=>{
 const idea=($('idea').value||'').trim();
 if(!cat&&!idea){
  showError('اختر مجالك أو اكتب كلمة عن خدمتك أولاً.');
  box.children[0].focus();return;}
 hideError();
 const title=idea||('جديد اليوم في '+cat);
 const caption='سلام! '+title+' — مرحباً بكم، زورونا اليوم.';
 const tags='#الجزائر #دارجة '+(cat?'#'+cat.replace(/\s+/g,'_')+' ':'')+'#MADINDZ';
 const finish=cv=>{cv.toBlob(blob=>{
   if(!blob){showError('تعذّر تجهيز الصورة. حاول مرة أخرى.');return;}
   const url=URL.createObjectURL(blob);
   $('poster').src=url;$('dlBtn').href=url;
   $('caption').value=caption;$('tags').value=tags;
   $('status').textContent='المنشور واجد على جهازك — ما ترفع والو وما تنشر والو.';
   $('result').hidden=false;$('result').scrollIntoView({behavior:'smooth'});
  },'image/webp',.92);};
 if(photoUrl){const img=new Image();img.onload=()=>{const cv=draw(title);
   const x=cv.getContext('2d');x.globalCompositeOperation='destination-over';
   x.drawImage(img,0,0,1080,760);finish(cv);};
  img.onerror=()=>{showError('تعذّرت قراءة صورتك، فصُنع المنشور دونها. اختر صورة أخرى إن أردت.',
   'اختر صورة أخرى',()=>$('photo').click());finish(draw(title));};
  img.src=photoUrl;}
 else finish(draw(title));};
const resultText=()=>$('caption').value.trim()+'\n'+$('tags').value.trim();
$('copyBtn').onclick=async()=>{try{await navigator.clipboard.writeText(resultText());
 $('copyBtn').textContent='تنسخ ✓';}
 catch(e){$('copyBtn').textContent='عاود النسخ';}};
$('waBtn').onclick=()=>{window.open('https://wa.me/?text='+encodeURIComponent(resultText()),'_blank','noopener');};
$('againBtn').onclick=()=>{$('result').hidden=true;$('idea').focus();};
})();
