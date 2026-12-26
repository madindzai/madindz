'use strict';
/* واش ننشر اليوم؟ — on-device only: no upload, no publish. */
(function(){
const $=id=>document.getElementById(id);
const cats=['محل','حلاقة','ماكلة','ملابس','خدمة','حرفة'];
let cat=cats[0],photoUrl='';
const box=$('cats');
cats.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c;
 b.setAttribute('aria-pressed',String(i===0));
 b.onclick=()=>{cat=c;[...box.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};
 box.appendChild(b);});
$('photo').addEventListener('change',e=>{const f=e.target.files[0];
 if(photoUrl)URL.revokeObjectURL(photoUrl);
 photoUrl=f?URL.createObjectURL(f):'';});
function draw(title){
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
 const x=cv.getContext('2d');const g=x.createLinearGradient(0,0,1080,1350);
 g.addColorStop(0,'#0b5ed7');g.addColorStop(.55,'#7b4ddb');g.addColorStop(1,'#e2497f');
 x.fillStyle=g;x.fillRect(0,0,1080,1350);
 x.fillStyle='rgba(10,8,30,.55)';x.fillRect(60,760,960,470);
 x.fillStyle='#fff';x.textAlign='center';x.direction='rtl';
 x.font='800 72px Arial';x.fillText(title.slice(0,42),540,900,920);
 x.font='42px Arial';x.fillText('MADINDZ · بالدارجة الجزائرية',540,1010,920);
 x.font='36px Arial';x.fillText('راجع، وافق، ومن بعد انشر بنفسك',540,1090,920);
 return cv;}
$('make').onclick=()=>{
 const idea=($('idea').value||'').trim();
 const title=idea||('جديد اليوم في '+cat);
 const caption='سلام! '+title+' — مرحبا بيكم، ابعثولنا في واتساب ولا زورونا اليوم.';
 const tags='#الجزائر #دارجة #'+cat.replace(/\s+/g,'_')+' #MADINDZ';
 const finish=cv=>{cv.toBlob(blob=>{const url=URL.createObjectURL(blob);
   $('poster').src=url;$('dlBtn').href=url;
   $('caption').textContent=caption;$('tags').textContent=tags;
   $('status').textContent='المنشور واجد على جهازك — ما ترفع والو وما تنشر والو.';
   $('result').hidden=false;$('result').scrollIntoView({behavior:'smooth'});
  },'image/webp',.92);};
 if(photoUrl){const img=new Image();img.onload=()=>{const cv=draw(title);
   const x=cv.getContext('2d');x.globalCompositeOperation='destination-over';
   x.drawImage(img,0,0,1080,760);finish(cv);};
  img.onerror=()=>finish(draw(title));img.src=photoUrl;}
 else finish(draw(title));};
$('copyBtn').onclick=async()=>{try{await navigator.clipboard.writeText(
 $('caption').textContent+'\n'+$('tags').textContent);$('copyBtn').textContent='تنسخ ✓';}
 catch(e){$('copyBtn').textContent='عاود النسخ';}};
$('waBtn').onclick=()=>{const t=encodeURIComponent(
 $('caption').textContent+'\n'+$('tags').textContent);
 window.open('https://wa.me/?text='+t,'_blank','noopener');};
$('againBtn').onclick=()=>{$('result').hidden=true;$('idea').focus();};
$('publishBtn').onclick=()=>{$('publishNote').hidden=false;};
})();
