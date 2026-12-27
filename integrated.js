
(()=>{const $=id=>document.getElementById(id);
const deviceId=(()=>{try{let d=localStorage.getItem('madindz-device');if(!d){d=(crypto.randomUUID?crypto.randomUUID():'dev-'+Date.now()+'-'+Math.random().toString(16).slice(2));try{localStorage.setItem('madindz-device',d)}catch(e){}}return d}catch(e){return 'dev-'+Date.now()}})();
let lang='ar';try{lang=localStorage.getItem('madindz-lang')||'ar'}catch(e){}

const MADINDZ_FEATURES={
 'chat':{state:'soon',label:'المحادثة تتأكد من الخادم درك — ما نقولوش تخدم حتى يثبت'},
 'voice.mic':{state:'beta',label:'الميك بيتا — حسب المتصفح'},
 'voice.mode':{state:'beta',label:'محادثة صوتية متتابعة — الرد مكتوب درك، والصوت الثابت قريباً'},
 'voice.tts':{state:'soon',label:'قراءة بصوت MADINDZ الثابت قريباً — العينة الثابتة برك درك'},
 'upload':{state:'live',label:'الرفع يخدم'},
 'one-click':{state:'beta',label:'وان-كليك بيتا'},
 'chat.image-card':{state:'beta',label:'تصميم صورة على جهازك — ماشي توليد ذكاء'},
 'studio.clean-photo':{state:'beta',label:'صورة على جهازك — بيتا'},
 'studio.video3':{state:'beta',label:'فيديو حركة متصفح — بيتا، ماشي توليد ذكاء'},
 'studio.auto-montage':{state:'beta',label:'مونتاج صامت (بدون موسيقى) على جهازك — بيتا'},
 'studio.edit-video':{state:'beta',label:'قص صامت (بدون موسيقى) على جهازك — بيتا'},
 'poster.publish':{state:'soon',label:'النشر الخارجي قريباً — المسودة تتحضر داخل MADINDZ وما يتنشر والو برا'},
 'poster.orders':{state:'beta',label:'طلبيات Poster داخل MADINDZ بعد الدخول — بيتا'},
 'poster.schedule':{state:'beta',label:'جدولة مسودة Poster داخل MADINDZ بعد الدخول — بيتا'},
 'poster.shop-page':{state:'beta',label:'صفحة محل Poster كمسودة داخل MADINDZ بعد الدخول — بيتا'},
 'poster.fb-ig':{state:'soon',label:'نشر فيسبوك/إنستغرام قريباً — قيد مراجعة Meta'},
 'auth.google':{state:'soon',label:'دخول Gmail قريباً — OAuth ما هوش مربوط درك، بلا كلمة سر هنا'},
 'auth.email':{state:'soon',label:'حساب بالبريد قريباً — مسارات الدخول ما هيش مربوطة درك'},
 'auth.phone-otp':{state:'soon',label:'الدخول برمز واتساب (قريباً) — ما يتبعث حتى رمز درك'},
 'memory':{state:'beta',label:'ذاكرة نص بيتا — بموافقتك قبل الحفظ'},
 'account.local':{state:'live',label:'حساب محلي على هذا الجهاز برك'},
 'transfer':{state:'live',label:'التصدير والاستيراد يخدمو'},
 'sync.devices':{state:'soon',label:'مزامنة الأجهزة قريباً — اليوم النقل بالتصدير والاستيراد'},
 'dashboard':{state:'beta',label:'لوحة الأعمال للمدير والموظفين بعد الدخول — بيتا'},
 'bridge':{state:'soon',label:'الجسر التقني قريباً — آخر مرحلة، ما هوش مربوط بجهاز درك، وكل فعل بموافقتك وحدو'}};
function stampFeature(el){
 const id=el.dataset.feature||el.dataset.tool;const f=MADINDZ_FEATURES[id];
 if(!f||el.dataset.honestStamped===f.state)return;
 el.dataset.honestStamped=f.state;el.dataset.featureState=f.state;
 el.querySelector(':scope > .featureState')?.remove();
 const off=f.state==='soon'||f.state==='disabled';
 if('disabled' in el)el.disabled=off;
 if(el.tagName==='A'){el.setAttribute('aria-disabled',String(off));
  if(off&&el.getAttribute('href')){el.dataset.href=el.getAttribute('href');el.removeAttribute('href')}
  if(!off&&el.dataset.href){el.setAttribute('href',el.dataset.href);delete el.dataset.href;el.removeAttribute('tabindex')}}
 if(off)el.setAttribute('aria-label',f.label);
 if(f.state==='live')return;
 if(el.classList.contains('tool')||el.classList.contains('switch')){el.title=f.label;return}
 const b=document.createElement('span');b.className='featureState';
 b.textContent=f.state==='beta'?'بيتا':'قريباً';el.title=f.label;el.appendChild(b);}
function stampFeatures(root=document){
 root.querySelectorAll('[data-feature],[data-tool]').forEach(stampFeature);
 root.querySelectorAll('[data-feature-note]').forEach(el=>{
  const f=MADINDZ_FEATURES[el.dataset.featureNote];
  if(f&&el.textContent!==f.label)el.textContent=f.label;});}
function setFeatureState(id,state){
 const f=MADINDZ_FEATURES[id];if(!f||!['live','beta','soon','disabled'].includes(state))return;
 f.state=state;stampFeatures();}
window.MADINDZ_FEATURES=MADINDZ_FEATURES;
window.MADINDZFeatureSet=setFeatureState;
window.MADINDZStampFeatures=stampFeatures;
function applyTruthFeatures(){
 const f=window.MADINDZState?.features;if(!f)return;
 setFeatureState('chat',f.chat==='live'?'live':'soon');
 setFeatureState('auth.google',f.oauth==='live'?'live':'soon');
 const p=f.poster==='live'?'beta':'soon';
 setFeatureState('poster.orders',p);setFeatureState('poster.schedule',p);
 setFeatureState('poster.shop-page',p);setFeatureState('poster.publish','soon');}
window.MADINDZState?.subscribe((st,name)=>{if(name==='truth')applyTruthFeatures()});
applyTruthFeatures();

let stampQueued=false;
new MutationObserver(recs=>{
 const hit=recs.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&
  (n.matches?.('[data-feature],[data-tool],[data-feature-note]')||
   n.querySelector?.('[data-feature],[data-tool],[data-feature-note]'))));
 if(!hit||stampQueued)return;stampQueued=true;
 setTimeout(()=>{stampQueued=false;stampFeatures()},60);
}).observe(document.body,{childList:true,subtree:true});
const T={
ar:{sub:'قلب واحد ❤️ يفهم كل واحد',hero:'واش حاب تدير؟',herop:'اكتب بكلامك، النتيجة هنا.',chat:'💬 المحادثة',studio:'🎬 Studio',poster:'🛍️ Poster',ph:'اكتب طلبك هنا… أي مجال، بكلامك',note:'الميك والرفع هنا في المحادثة. الذاكرة نص برك وبموافقتك قبل الحفظ — لا صور لا فيديوهات. النشر دائماً بموافقتك.',normal:'عادي',tech:'تقني',tone:'النبرة:',settings:'⚙ الإعدادات'},
fr:{sub:'Un seul cœur ❤️ qui comprend chacun',hero:'Que veux-tu faire ?',herop:'Écris avec tes mots, le résultat ici.',chat:'💬 Discussion',studio:'🎬 Studio',poster:'🛍️ Poster',ph:'Écris ta demande ici… n’importe quel domaine, avec tes mots',note:'Micro et envoi ici dans le chat. Mémoire texte uniquement, avec votre accord — aucune image ni vidéo conservée. Publication toujours avec votre accord.',normal:'Normal',tech:'Technique',tone:'Ton :',settings:'⚙ Réglages'},
en:{'صوت جزائري (بيتا)':'Algerian voice (beta)','الصوت الجزائري':'Algerian voice','صوت MADINDZ الثابت':'Fixed MADINDZ voice','اختيار الصوت الجزائري':'Algerian voice choice','صوت جزائري واجد (بيتا)':'Algerian voice ready (beta)',sub:'One heart ❤️ that understands everyone',hero:'What do you want to do?',herop:'Write in your words, result here.',chat:'💬 Chat',studio:'🎬 Studio',poster:'🛍️ Poster',ph:'Write your request here… any field, in your own words',note:'Mic and upload live in the chat. Memory is text only, with your approval — no images or videos saved. Publishing always needs your approval.',normal:'Normal',tech:'Technical',tone:'Tone:',settings:'⚙ Settings'}};

const EXTRA={
ar:{tones:['رسمي','ودي','تسويقي'],chips:[['🛍️ نبيع سلعة',''],['🎬 نصنع صورة ولا فيديو',''],['✍️ نكتب حاجة',''],['💡 اشرح لي','']],
 studioH:'🎬 Studio — صور وفيديو',studioLead:'يطلع فوق المحادثة. الخطة من الذكاء، والمعالجة على جهازك بلا رفع، وترجع بلا ما تخسر والو.',posterH:'🛍️ Poster — منشورات وطلبيات',
 posterLead:'تصميم، جدولة، نشر وطلبيات واتساب. حتى حاجة بلا موافقتك الصريحة.',carry:'فكرتك تمر معاك: ',support:'يدعم ويدعموه',
 pass:['المحادثة','Studio','Poster','الإعدادات'],tabs:['الواجهة','الصوت','الذاكرة','الجسر','الحساب'],theme:['داكن','نهاري'],
 setLead:'زر واضح وخلاص.',sections:['المساعد','التمرير والدعم المتبادل'],
 rows:[['المظهر',''],['حجم الخط',''],['اللغة',''],['الوضع',''],['النبرة',''],['التحسين التلقائي',''],['الفكرة تمر معاك',''],['صوت مصطفى',''],['الذاكرة','نص برك، بموافقتك'],['موافقة قبل الحفظ',''],['صدّر بياناتي',''],['امسح الذاكرة','اضغط مرتين للتأكيد'],['الجسر',''],['الحساب',''],['كيف يخدم وشروط الاستخدام','']],
 guest:'ضيف',langPanel:'الدارجة / العربية خدامة درك هنا. الفرنسية والإنجليزية خدامين: الواجهة والرد يتبدلوا ويتحفظ اختيارك.',
 newChat:'محادثة جديدة',settingsLabel:'الإعدادات',micLabel:'اكتب بصوتك بالدارجة',attachLabel:'ارفع ملف ولا صورة في المحادثة',sendLabel:'ابعت',stopLabel:'وقّف الرد',
 phTech:'اكتب المشكل ولا المهمة، نشرح خطوة بخطوة…',close:'ارجع للمحادثة',toPoster:'النتيجة جاهزة؟ ابعثها لـ Poster ←',toStudio:'خاصة صورة ولا فيديو؟ رجّعها لـ Studio ←',backChat:'ارجع للمحادثة — كمّل من هنا'},
fr:{tones:['Formel','Amical','Marketing'],chips:[['🛍️ Vendre',''],['🎬 Image ou vidéo',''],['✍️ Écrire',''],['💡 Explique-moi','']],
 studioH:'🎬 Studio — images et vidéo',studioLead:'Il glisse au-dessus du chat. Plan par IA, traitement sur ton appareil sans envoi, retour sans perte.',posterH:'🛍️ Poster — publications et commandes',
 posterLead:'Design, planification, publication et commandes WhatsApp. Rien sans ton accord explicite.',carry:'Ton idée te suit :',support:'Ils se soutiennent',
 pass:['Discussion','Studio','Poster','Réglages'],tabs:['Interface','Voix','Mémoire','Pont','Compte'],theme:['Sombre','Clair'],
 setLead:'Un bouton clair, c’est tout.',sections:['Assistant','Passage et soutien mutuel'],
 rows:[['Apparence',''],['Taille du texte',''],['Langue',''],['Mode',''],['Ton',''],['Amélioration automatique',''],['Ton idée te suit',''],['Voix de Mustapha',''],['Mémoire','Texte seulement, avec ton accord'],['Accord avant sauvegarde',''],['Exporter mes données',''],['Effacer la mémoire','Deux appuis pour confirmer'],['Pont',''],['Compte',''],['Fonctionnement et conditions','']],
 guest:'Invité',langPanel:'Le darija, le français et l’anglais fonctionnent : interface et réponses changent et ton choix est gardé.',
 newChat:'Nouvelle discussion',settingsLabel:'Réglages',micLabel:'Écrire avec ta voix',attachLabel:'Envoyer un fichier ou une image dans le chat',sendLabel:'Envoyer',stopLabel:'Arrêter la réponse',
 phTech:'Décris le problème ou la tâche, j’explique pas à pas…',close:'Fermer — retour au chat',toPoster:'Résultat prêt ? Envoie-le à Poster ←',toStudio:'Besoin d’une image ou vidéo ? Retour à Studio ←',backChat:'Retour au chat — continue ici'},
en:{tones:['Formal','Friendly','Marketing'],chips:[['🛍️ Sell something',''],['🎬 Image or video',''],['✍️ Write something',''],['💡 Explain to me','']],
 studioH:'🎬 Studio — images and video',studioLead:'It slides over the chat. AI plan, on-device processing with no upload, return without losing anything.',posterH:'🛍️ Poster — posts and orders',
 posterLead:'Design, scheduling, publishing and WhatsApp orders. Nothing without your explicit approval.',carry:'Your idea travels with you:',support:'They support each other',
 pass:['Chat','Studio','Poster','Settings'],tabs:['Interface','Voice','Memory','Bridge','Account'],theme:['Dark','Light'],
 setLead:'One clear button. That’s it.',sections:['Assistant','Passing and mutual support'],
 rows:[['Appearance',''],['Text size',''],['Language',''],['Mode',''],['Tone',''],['Automatic improvement',''],['Your idea travels',''],['Mustapha voice',''],['Memory','Text only, with your approval'],['Approval before saving',''],['Export my data',''],['Delete memory','Press twice to confirm'],['Bridge',''],['Account',''],['How it works and terms','']],
 guest:'Guest',langPanel:'Darija, French and English all work: UI and replies switch and your choice is saved.',
 newChat:'New chat',settingsLabel:'Settings',micLabel:'Write with your voice',attachLabel:'Upload a file or image in the chat',sendLabel:'Send',stopLabel:'Stop the reply',
 phTech:'Describe the problem or task, I explain step by step…',close:'Close — back to chat',toPoster:'Result ready? Send it to Poster ←',toStudio:'Need an image or video? Back to Studio ←',backChat:'Back to chat — continue here'}};
const snapText=new Map(),snapHtml=new Map(),snapAttr=new Map();
function keep(el){if(el&&!snapText.has(el))snapText.set(el,el.textContent)}
function keepHtml(el){if(el&&!snapHtml.has(el))snapHtml.set(el,el.innerHTML)}
function keepAttr(el,a){if(!el)return;const k=el.id+'|'+a;if(!snapAttr.has(k))snapAttr.set(k,[el,a,el.getAttribute(a)])}
function applyExtra(){
 const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
 // language checkmark always on selected
 qa('[data-lang]').forEach(b=>{const name=b.dataset.lang;
   const on=(lang==='ar'&&name==='دارجة')||(lang==='fr'&&name==='Français')||(lang==='en'&&name==='English');
   b.textContent=name+(on?' ✓':'');b.setAttribute('aria-pressed',String(on));});
 if(lang==='ar'){const x=EXTRA.ar;
  snapText.forEach((v,el)=>{if(el.isConnected)el.textContent=typeof revString==='function'?revString(v):v});
  snapHtml.forEach((v,el)=>{if(el.isConnected)el.innerHTML=v});
  snapAttr.forEach(([el,a,v])=>{if(el.isConnected&&v!=null)el.setAttribute(a,typeof revString==='function'?revString(v):v)});

  qa('.tones button').forEach((b,i)=>{if(x.tones[i])b.textContent=x.tones[i]});
  qa('[data-settone]').forEach((b,i)=>{if(x.tones[i])b.textContent=x.tones[i]});
  qa('#chips button').forEach((b,i)=>{if(!x.chips[i])return;const bb=b.querySelector('b'),sp=b.querySelector('span');
    if(bb)bb.textContent=x.chips[i][0];if(sp)sp.textContent=x.chips[i][1];});
  const sh=$('sheetStudio'),sp=$('sheetPlatform'),ss=$('sheetSettings');
  if(sh){const h=sh.querySelector('h3'),l=sh.querySelector('.lead');if(h)h.textContent=x.studioH;if(l)l.textContent=x.studioLead;}
  if(sp){const h=sp.querySelector('h3'),l=sp.querySelector('.lead');if(h)h.textContent=x.posterH;if(l)l.textContent=x.posterLead;}
  qa('.support b').forEach(b=>{if(b.closest('#sheetSettings'))b.textContent='إعداد واحد، الكل يستفاد';else b.textContent=x.support});
  qa('.passbar [data-pass]').forEach((b,i)=>{const label=b.querySelector('.navLbl');if(label&&x.pass[i])label.textContent=x.pass[i];});
  qa('[data-settings-target]').forEach((b,i)=>{if(x.tabs[i])b.textContent=x.tabs[i];});
  qa('[data-theme-choice]').forEach((b,i)=>{if(x.theme[i])b.textContent=x.theme[i];});
  if(ss){const lead=ss.querySelector('.sethead .lead');if(lead)lead.textContent=x.setLead;
    qa('#sheetSettings .settingsSubTitle').forEach((el,i)=>{if(x.sections[i])el.textContent=x.sections[i]});
    qa('#sheetSettings .srow .tx').filter(tx=>!tx.closest('#extrasMemorySlot,#extrasAccountSlot')).forEach((tx,i)=>{if(!x.rows[i])return;
      const b=tx.querySelector('b'),sp2=tx.querySelector('span');
      if(b&&b.id!=='wipeTitle')b.textContent=x.rows[i][0];
      if(sp2&&sp2.id!=='wipeDesc')sp2.textContent=x.rows[i][1];});
    const lp=document.querySelector('#panelLang p');if(lp)lp.textContent=x.langPanel;}
  [['newChat',x.newChat],['mic',x.micLabel],['attach',x.attachLabel],['send',x.sendLabel],['stop',x.stopLabel]]
   .forEach(([id,v])=>{const el=$(id);if(el)el.setAttribute('aria-label',v)});
  window.__phTech=x.phTech;return;}
 const x=EXTRA[lang];if(!x)return;
 qa('.tones button,[data-settone],#chips button b,#chips button span,.support b,#sheetSettings .settingsSubTitle,#sheetSettings .srow .tx b,#sheetSettings .srow .tx span,[data-settings-target],[data-theme-choice]').forEach(keep);
 ['sheetStudio','sheetPlatform'].forEach(id=>{const sh=$(id);if(sh){keep(sh.querySelector('h3'));keep(sh.querySelector('.lead'))}});
 qa('.passbar button').forEach(keepHtml);
 keep(document.querySelector('#sheetSettings .sethead .lead'));keep(document.querySelector('#panelLang p'));
 ['newChat','mic','attach','send','stop'].forEach(id=>keepAttr($(id),'aria-label'));
 qa('.tones button').forEach((b,i)=>{if(x.tones[i])b.textContent=x.tones[i]});
 qa('[data-settone]').forEach((b,i)=>{if(x.tones[i])b.textContent=x.tones[i]});
 qa('#chips button').forEach((b,i)=>{if(!x.chips[i])return;const bb=b.querySelector('b'),sp=b.querySelector('span');
   if(bb)bb.textContent=x.chips[i][0];if(sp)sp.textContent=x.chips[i][1];});
 const sh=$('sheetStudio'),sp=$('sheetPlatform'),ss=$('sheetSettings');
 if(sh){sh.querySelector('h3').textContent=x.studioH;sh.querySelector('.lead').textContent=x.studioLead;}
 if(sp){sp.querySelector('h3').textContent=x.posterH;sp.querySelector('.lead').textContent=x.posterLead;}
 qa('.support b').forEach(b=>b.textContent=x.support);
 qa('.passbar [data-pass]').forEach((b,i)=>{const label=b.querySelector('.navLbl');if(label&&x.pass[i])label.textContent=x.pass[i];});
 qa('[data-settings-target]').forEach((b,i)=>{if(x.tabs[i])b.textContent=x.tabs[i];});
 qa('[data-theme-choice]').forEach((b,i)=>{if(x.theme[i])b.textContent=x.theme[i];});
 if(ss){const lead=ss.querySelector('.sethead .lead');if(lead)lead.textContent=x.setLead;
   qa('#sheetSettings .settingsSubTitle').forEach((el,i)=>{if(x.sections[i])el.textContent=x.sections[i]});
   qa('#sheetSettings .srow .tx').filter(tx=>!tx.closest('#extrasMemorySlot,#extrasAccountSlot')).forEach((tx,i)=>{if(!x.rows[i])return;
     const b=tx.querySelector('b'),sp2=tx.querySelector('span');
     if(b&&b.id!=='wipeTitle')b.textContent=x.rows[i][0];
     if(sp2&&sp2.id!=='wipeDesc')sp2.textContent=x.rows[i][1];});
   const lp=document.querySelector('#panelLang p');if(lp)lp.textContent=x.langPanel;}
 $('newChat').setAttribute('aria-label',x.newChat);
 $('mic').setAttribute('aria-label',x.micLabel);$('attach').setAttribute('aria-label',x.attachLabel);
 $('send').setAttribute('aria-label',x.sendLabel);$('stop').setAttribute('aria-label',x.stopLabel);
 window.__phTech=x.phTech;
}

const REMAIN={
fr:{'واش ننشر اليوم؟ — منشور جاهز بضغطة، بلا تسجيل':'Que publier aujourd’hui ? — post prêt en un tap, sans inscription','الدخول برمز واتساب (قريباً) — ما يتبعث حتى رمز درك.':'Connexion par code WhatsApp (bientôt) — aucun code envoyé pour l’instant.','ستوري / ريلز 9:16':'Story / Reels 9:16','بوست مربع 1:1':'Post carré 1:1','بوست 4:5':'Post 4:5','بطاقة اقتباس — محتوى تثقيفي ولا خيري':'Carte citation — contenu éducatif ou caritatif','اصنع بطاقة الاقتباس':'Créer la carte citation','محتوى ذكاء اصطناعي':'Contenu IA','صوت جزائري (بيتا)':'Voix algérienne (bêta)','الصوت الجزائري':'Voix algérienne','صوت MADINDZ الثابت':'Voix MADINDZ fixe','اختيار الصوت الجزائري':'Choix de la voix algérienne','صوت جزائري واجد (بيتا)':'Voix algérienne prête (bêta)','— نضغطها WebP ونرفعها مؤقتاً برك، تتحذف بعد النشر. توافق؟':'— compressée en WebP, envoi temporaire, effacée après publication. D’accord ?','إيه، ارفع مؤقتاً':'Oui, envoyer temporairement','⏳ نضغط ونرفع مؤقتاً…':'⏳ Compression et envoi temporaire…','✅ ترفعت مؤقتاً':'✅ Envoyée temporairement','— تتحذف فوراً بعد النشر.':'— effacée aussitôt après publication.','ما قدرناش نرفعو الصورة درك — عاود، ولا ابعثها في المحادثة.':'Image impossible à envoyer — réessaie ou joins-la au chat.','⬇️ نزّل النتيجة':'⬇️ Télécharger le résultat','القص الكامل على الجهاز يحتاج MediaRecorder/captureStream — المعاينة واجدة، والتصدير يخدم في Chrome.':'La coupe complète exige MediaRecorder/captureStream — aperçu prêt, export dans Chrome.','✅ تجدولت':'✅ Planifié','✅ تنشرت':'✅ Publié','— الطلبيات:':'— commandes :','واتساب':'WhatsApp','اضغط مرة أخرى للتأكيد':'Appuie encore pour confirmer','التأكيد يتلغى وحدو بعد':'Confirmation annulée dans','ثواني':'secondes','🔗 رمز الربط:':'🔗 Code de liaison :','— يخلص في':'— expire dans','تجربة محلية: الربط بين الأجهزة قريباً.':'Essai local : vraie liaison bientôt.','⏰ خلص الرمز — أنشئ واحد جديد.':'⏰ Code expiré — crée-en un nouveau.','— حساب محلي على هذا الجهاز':'— compte local sur cet appareil','المزامنة بين الأجهزة قريباً؛ اليوم انقل بالتصدير والاستيراد.':'Vraie synchronisation bientôt ; aujourd’hui export/import.','📋 انسخ':'📋 Copier','🔁 عاود الرد':'🔁 Régénérer','🔁 عاود':'🔁 Réessayer','🔁 عاود المحاولة':'🔁 Réessayer','مثال محلي':'Exemple local','إيه، احفظ النص':'Oui, garder le texte','لا، بلا حفظ':'Non, sans sauvegarde','اقرأ الرد بصوت':'Lire la réponse à voix haute','ث':'s',
'عادي':'Normal','⚡ وان-كليك حقيقي':'⚡ One-click réel','صورة ولا فكرة: نجهّز كلش، وانت توافق بضغطة.':'Photo ou idée : je prépare tout, tu approuves en un appui.','📸 صورة / فكرة — ابدا':'📸 Photo / idée — commencer','✅ وافق وجدول':'✅ Approuver et planifier','↩️ تراجع':'↩️ Annuler','⚡ مسودة وان-كليك واجدة':'⚡ Brouillon one-click prêt','تقني':'Technique','راك ضيف.':'Tu es invité.','ابحث في محادثاتك':'Cherche dans tes discussions','امسح الذاكرة':'Effacer la mémoire définitivement','اضغط مرتين للتأكيد':'Effacement complet — deux appuis pour confirmer','فكرتك تمر معاك:':'Ton idée te suit :','فكرتك ما تمرش:':'Ton idée ne te suit pas :','التمرير موقوف من الإعدادات — فعّلو باش الفكرة تمشي معاك':'Passage arrêté dans les réglages — active-le pour que l’idée te suive','اكتب فكرة في المحادثة وتمر معاك هنا':'Écris une idée dans le chat, elle te suit ici','· نبرة رسمي':'· ton formel','· نبرة ودي':'· ton amical','· نبرة تسويقي':'· ton marketing','· وضع عادي':'· mode normal','· وضع تقني':'· mode technique','عين MADINDZ — اضغط باش ترجع للمحادثة':'Œil MADINDZ — retour au chat','عين MADINDZ — اضغط وسلام، نركّز لك على الكتابة':'Œil MADINDZ — focus sur l’écriture','الوضع':'Mode','الأماكن':'Lieux','النبرة':'Ton','فكرتك':'Ton idée','التمرير بين الأماكن':'Passer entre les lieux','اختيار اللغة':'Choix de la langue','النبرة الافتراضية':'Ton par défaut','تبديل المظهر':'Changer l’apparence','خط كبير':'Grand texte','التحسين التلقائي':'Amélioration automatique','الفكرة تمر معاك':'Ton idée te suit','الذاكرة الذكية':'Mémoire intelligente','موافقة قبل الحفظ':'Accord avant sauvegarde','امسح الذاكرة — اضغط مرتين للتأكيد':'Effacer la mémoire — deux appuis pour confirmer','الإعدادات':'Réglages','محادثاتي':'Mes discussions','ثبّت ولا نحّي التثبيت':'Épingler ou désépingler','أرشف ولا رجّع':'Archiver ou restaurer','امسح المحادثة':'Effacer la discussion','اقرأ الردود وحدك':'Lire les réponses automatiquement','اختيار الصوت':'Choix de la voix','ذكرى جديدة':'Nouvelle mémoire','اسم الحساب المحلي':'Nom du compte local','استورد ملف MADINDZ':'Importer un fichier MADINDZ','رمز الربط':'Code de liaison','عدّل الذكرى':'Modifier la mémoire','امسح الذكرى':'Effacer la mémoire','نص الذكرى':'Texte de la mémoire','احفظ':'Sauvegarder','لا':'Non','ما عندكش ذكريات محفوظة درك.':'Aucune mémoire gardée pour l’instant.','من ذاكرتك المحفوظة':'Depuis ta mémoire gardée','الخادم ما جاوبش — هذي نسخة هذا الجهاز برك':'Serveur sans réponse — copie de cet appareil seulement','محادثة':'Discussion','يصنع':'crée','يحضّر بموافقتك':'prépare avec ton accord','📚 محادثاتي':'📚 Mes discussions','🎬 يصنع':'🎬 crée',
'رجعت للمحادثة كيما خلّيتها.':'Tu retrouves le chat comme tu l’as laissé.','كمّل من هنا':'Continue ici',
'فيديو من 3 صور':'Vidéo depuis 3 images','احكي قصتك في جملة وخيّر صورك':'Raconte en une phrase et choisis tes images',
'قص فيديو 9:16':'Couper une vidéo 9:16','قص صامت (بدون موسيقى)':'Coupe silencieuse (sans musique)',
'مونتاج من صور':'Montage depuis images','حتى 8 صور · مونتاج صامت (بدون موسيقى)':'Jusqu’à 8 images · montage silencieux (sans musique)',
'حاب تخدم وحدك؟ اختياري:':'Travailler seul ? Optionnel :','اختياري':'optionnel','صورة وحدة':'Une seule image','تحسين وخلفية نظيفة بضغطة':'Amélioration et fond propre en un appui','اخترها ↓':'Choisir ↓',
'صوّر، صمّم، انشر':'Photo, design, publication','صوّر، راجع، وافق':'Photo, révision, accord','وبموافقتك دائماً':'toujours avec ton accord',
'الطلبيات':'Commandes','توصل لواتساب المحل مباشرة':'Directement sur le WhatsApp de la boutique',
'الجدولة':'Planification','أحسن وقت مقترح وموسوم':'Meilleur moment proposé et étiqueté',
'صفحة محلك':'Page de ta boutique','واجهة تليق بخدمتك':'Une vitrine à la hauteur de ton service',
'يدعم ويدعموه':'Ils se soutiennent',
'المحادثة فهمت الفكرة، Studio يصنعها صورة ولا فيديو، ومن بعد تمر لـ Poster للنشر بموافقتك — بلا ما تعاود تكتب والو.':'Le chat comprend, Studio crée image ou vidéo, puis Poster publie avec ton accord — sans rien réécrire.',
'Poster ياخذ النص من المحادثة والصورة من Studio ويحضّر المنشور بموافقتك؛ الجدولة والنشر والطلبيات قريباً كي يتربطو.':'Poster prend le texte du chat et l’image de Studio et prépare le post avec ton accord; planification, publication et commandes bientôt.',
'النتيجة جاهزة؟ ابعثها لـ Poster ←':'Résultat prêt ? Envoie-le à Poster ←','ارجع للمحادثة — كمّل من هنا':'Retour au chat — continue ici',
'خاصة صورة ولا فيديو؟ رجّعها لـ Studio ←':'Besoin d’une image ou vidéo ? Retour à Studio ←',
'إعداد واحد، الكل يستفاد':'Un réglage, tout en profite',
'النبرة والمظهر والذاكرة يتطبقوا في المحادثة وStudio وPoster في نفس الوقت، والتمرير بينهم من الشريط فوق بلا ما تخرج ولا تعاود.':'Ton, apparence et mémoire s’appliquent au chat, Studio et Poster en même temps.',
'ضيف':'Invité','راك ضيف.':'Tu es invité.','كلش خدام بلا حساب. رسالتك تروح للذكاء باش يجاوبك، والذاكرة ما تحفظ غير النص وبموافقتك.':'Tout marche sans compte. Ton message va à l’IA pour répondre; la mémoire ne garde que du texte, avec ton accord.',
'الحساب غير للحفظ والمزامنة بين أجهزتك — ماشي شرط للتجربة.':'Le compte sert seulement à sauvegarder et synchroniser — pas requis pour essayer.',
'إنشاء حساب — قريباً':'Créer un compte — bientôt','كيف يخدم:':'Fonctionnement :',
'اكتب فكرة في سطر واحد، نحسّنها قبل النتيجة، وتمر معاك بين المحادثة وStudio وPoster. حتى حاجة ما تتنشر بلا موافقتك الصريحة.':'Écris une idée en une ligne, je l’améliore avant le résultat, elle te suit entre chat, Studio et Poster. Rien sans ton accord explicite.',
'الخصوصية والذاكرة:':'Confidentialité et mémoire :',
'الذاكرة نص برك وبموافقتك قبل الحفظ — لا صور لا فيديوهات تتحفظ. الإعدادات والمحادثة على جهازك، وتقدر تصدّرها ولا تمسح الذاكرة في أي وقت من هنا.':'Mémoire texte uniquement, avec ton accord — aucune image ni vidéo. Réglages et chat sur ton appareil; export ou effacement à tout moment.',
'البيتا بصراحة:':'Bêta, honnêtement :','المحادثة والميك والرفع والذاكرة مربوطين بالخدمات. Studio وPoster مازالو قريباً، وحتى حاجة ما تتنشر بلا موافقتك.':'Chat, micro, envoi et mémoire sont connectés. Studio et Poster arrivent; rien sans ton accord.',
'ارجع للمحادثة':'Fermer — retour au chat','تمسحت الذاكرة.':'Mémoire effacée.',
'المحادثة والفكرة راحوا من هنا، والذاكرة ولات موقوفة. المظهر وحجم الخط بقاو كيما خيّرتهم.':'Chat et idée effacés ici, mémoire arrêtée. Apparence et taille de texte conservées.',
'Studio على جهازك':'Studio sur ton appareil','— بلا رفع، بلا حفظ.':'— sans envoi, sans conservation.',
'🖼️ صورة وحدة حتى 10 ميغا — خلفية نظيفة':'🖼️ Une image — fond propre','🎞️ مونتاج من صور (حتى 8، فيديو 9:16)':'🎞️ Montage depuis images (jusqu’à 8, 9:16)','✂️ قص فيديو 9:16 حتى 30 ميغا و15 ثانية — قص صامت (بدون موسيقى)':'✂️ Couper 9:16 — coupe silencieuse (sans musique)',
'Poster بموافقتك':'Poster avec ton accord','— حتى حاجة ما تتنشر بلا ما توافق.':'— rien sans ton accord.',
'النص':'Texte','الجدولة':'Planification','واتساب الطلبيات':'WhatsApp des commandes','نوافق على النشر':'J’approuve la publication','انشر بموافقتي':'Publier avec mon accord',
'محادثاتي':'Mes discussions','محفوظة هنا':'Gardées ici','يفهم':'comprend','تنظّم الكل':'organise tout',
'محفوظة على هذا الجهاز. الحساب والمزامنة بين الأجهزة قريباً — اليوم انقل بالتصدير والاستيراد من الإعدادات.':'Gardées sur cet appareil. Compte et synchronisation bientôt — aujourd’hui, export/import est le vrai transfert.',
'ابحث في محادثاتك…':'Cherche dans tes discussions…','بيّن المؤرشفة':'Afficher les archivées','ارجع للمحادثة':'Retour au chat',
'ما عندكش محادثات هنا درك — ابدأ وحدة وترجع تلقاها.':'Aucune discussion ici — commence-en une et retrouve-la.',
'🔊 الصوت والقراءة':'🔊 Voix et lecture','اقرأ الردود وحدك':'Lire les réponses automatiquement','كل رد يتقرا بصوت بعد ما يكمل':'Chaque réponse est lue à voix haute','سرعة القراءة':'Vitesse de lecture','طبقة الصوت':'Hauteur de la voix','الصوت':'Voix','أوضح صوت عربي في جهازك يختار وحدو — بلا رفع وبلا حفظ':'La voix arabe la plus claire est choisie automatiquement','الأوضح للدارجة (تلقائي)':'La plus claire pour la darija (auto)','جرّب الصوت':'Essayer la voix','سلام، أنا MADINDZ ونفهمك بالدارجة':'Bonjour, je suis MADINDZ et je te comprends.',
'ذكرياتي المحفوظة':'Mes mémoires','نص برك، بموافقتك قبل الحفظ — لا صور لا فيديوهات. تقدر تعدّل ولا تمسح أي ذكرى.':'Texte uniquement, avec ton accord — aucune image ni vidéo. Modifie ou efface chaque mémoire.',
'اضغط «جيب ذكرياتي» باش تشوف واش تحفظ.':'Appuie sur « Charger mes mémoires » pour voir ce qui est gardé.','جيب ذكرياتي':'Charger mes mémoires','من ذاكرتك المحفوظة إذا واجدة':'Depuis ta mémoire gardée si disponible',
'زيد ذكرى بيدك':'Ajouter une mémoire','نص قصير برك':'Texte court uniquement','مثال: محلي يبيع عسل طبيعي':'Exemple : ma boutique vend du miel naturel','نوافق على حفظ هذا النص في الذاكرة':'J’approuve la sauvegarde de ce texte','احفظ الذكرى':'Sauvegarder la mémoire','بلا موافقة ما يتحفظ والو':'Rien sans ton accord',
'حسابي والنقل بين الأجهزة':'Mon compte et transfert','اسم الحساب المحلي':'Nom du compte local','بلا كلمة سر وبلا إيميل — المزامنة بين الأجهزة قريباً':'Sans mot de passe ni e-mail — vraie synchronisation bientôt','اسمك ولا اسم محلك':'Ton nom ou ta boutique','أنشئ حسابي المحلي':'Créer mon compte local','يبدّل «ضيف» باسمك على هذا الجهاز':'Remplace « Invité » par ton nom sur cet appareil',
'صدّر كلش للنقل':'Tout exporter pour transférer','محادثات + ذكريات + إعدادات، بلا صور لا فيديوهات':'Discussions + mémoires + réglages, sans images ni vidéos','استورد من جهاز آخر':'Importer depuis un autre appareil','ملف صدّرتو من MADINDZ':'Fichier exporté de MADINDZ',
'رمز ربط جهاز':'Code de liaison','رمز قصير يخلص في 10 دقائق — تجربة محلية حتى تخدم المزامنة':'Code court valable 10 minutes — essai local jusqu’à la synchronisation','عندي رمز ربط':'J’ai un code de liaison','اكتبو هنا قبل ما يخلص':'Écris-le ici avant expiration','اربط هذا الجهاز':'Lier cet appareil','الرمز الغالط ولا المنتهي يترفض':'Code faux ou expiré refusé','🔊 اسمع':'🔊 Écouter','رسالة':'messages','مؤرشفة':'archivée','💬 المحادثة':'💬 Discussion','⚙ الإعدادات':'⚙ Réglages','كلش خدام بلا حساب. الحساب المحلي يحفظ اسمك هنا برك — المزامنة بين الأجهزة قريباً.':'Tout marche sans compte. Le compte local garde ton nom ici — vraie synchronisation bientôt.','الدخول بـ Gmail':'Entrer avec Gmail','بلا كلمة سر هنا. OAuth ما هوش مربوط درك — الزر يبان ويتفعّل كي يتربط.':'Sans mot de passe ici. OAuth n’est pas encore relié — le bouton s’activera quand il le sera.','الاسم':'Nom','البريد':'E-mail','موافق على حفظ بريدي للحساب برك':'J’accepte de garder mon e-mail pour le compte uniquement','إنشاء حساب بالبريد':'Créer un compte par e-mail','بلا كلمة سر: رابط تأكيد للبريد، والذاكرة نص برك وبموافقتك.':'Sans mot de passe : lien de confirmation par e-mail, mémoire texte uniquement avec ton accord.','المحادثة والميك والرفع والذاكرة مربوطين بالخدمات. Studio على جهازك وPoster بالموافقة والجدولة، وحتى حاجة ما تتنشر بلا موافقتك.':'Chat, micro, envoi et mémoire sont connectés. Studio sur ton appareil, Poster avec ton accord et planification; rien sans ton accord.','🗂️ لوحة أعمالي':'🗂️ Mes travaux','كل واحد يشوف أعمالو برك: مهام، وسائط، ذاكرة، محادثات.':'Chacun ne voit que ses travaux : tâches, médias, mémoire, discussions.','جيب أعمالي':'Charger mes travaux','تتزامن محادثات هذا الجهاز مع حسابك ولا جهازك':'Synchronise les discussions de cet appareil avec ton compte ou appareil','— اخترها':'— choisir','اخترها':'choisir',},
en:{'واش ننشر اليوم؟ — منشور جاهز بضغطة، بلا تسجيل':'What to post today? — ready post in one tap, no signup','الدخول برمز واتساب (قريباً) — ما يتبعث حتى رمز درك.':'WhatsApp code login (soon) — no code sent yet.','ستوري / ريلز 9:16':'Story / Reels 9:16','بوست مربع 1:1':'Square post 1:1','بوست 4:5':'Post 4:5','بطاقة اقتباس — محتوى تثقيفي ولا خيري':'Quote card — educational or charity content','اصنع بطاقة الاقتباس':'Make the quote card','محتوى ذكاء اصطناعي':'AI content','— نضغطها WebP ونرفعها مؤقتاً برك، تتحذف بعد النشر. توافق؟':'— compressed to WebP, temporary upload, deleted after publishing. OK?','إيه، ارفع مؤقتاً':'Yes, upload temporarily','⏳ نضغط ونرفع مؤقتاً…':'⏳ Compressing and uploading temporarily…','✅ ترفعت مؤقتاً':'✅ Uploaded temporarily','— تتحذف فوراً بعد النشر.':'— deleted instantly after publishing.','ما قدرناش نرفعو الصورة درك — عاود، ولا ابعثها في المحادثة.':'Could not upload the image — retry or attach it in chat.','⬇️ نزّل النتيجة':'⬇️ Download result','القص الكامل على الجهاز يحتاج MediaRecorder/captureStream — المعاينة واجدة، والتصدير يخدم في Chrome.':'Full on-device cutting needs MediaRecorder/captureStream — preview ready, export works in Chrome.','✅ تجدولت':'✅ Scheduled','✅ تنشرت':'✅ Published','— الطلبيات:':'— orders:','واتساب':'WhatsApp','اضغط مرة أخرى للتأكيد':'Press again to confirm','التأكيد يتلغى وحدو بعد':'Confirmation cancels in','ثواني':'seconds','🔗 رمز الربط:':'🔗 Link code:','— يخلص في':'— expires in','تجربة محلية: الربط بين الأجهزة قريباً.':'Local trial: real device linking soon.','⏰ خلص الرمز — أنشئ واحد جديد.':'⏰ Code expired — create a new one.','— حساب محلي على هذا الجهاز':'— local account on this device','المزامنة بين الأجهزة قريباً؛ اليوم انقل بالتصدير والاستيراد.':'Real sync soon; today use export/import.','📋 انسخ':'📋 Copy','🔁 عاود الرد':'🔁 Regenerate','🔁 عاود':'🔁 Retry','🔁 عاود المحاولة':'🔁 Try again','مثال محلي':'Local example','إيه، احفظ النص':'Yes, save the text','لا، بلا حفظ':'No, do not save','اقرأ الرد بصوت':'Read reply aloud','ث':'s',
'عادي':'Normal','تقني':'Technical','⚡ وان-كليك حقيقي':'⚡ Real one-click','صورة ولا فكرة: نجهّز كلش، وانت توافق بضغطة.':'Photo or idea: I prepare everything, you approve in one tap.','📸 صورة / فكرة — ابدا':'📸 Photo / idea — start','✅ وافق وجدول':'✅ Approve & schedule','↩️ تراجع':'↩️ Undo','⚡ مسودة وان-كليك واجدة':'⚡ One-click draft ready','راك ضيف.':'You are a guest.','ابحث في محادثاتك':'Search your chats','امسح الذاكرة':'Delete memory permanently','اضغط مرتين للتأكيد':'Complete deletion — press twice to confirm','فكرتك تمر معاك:':'Your idea travels with you:','فكرتك ما تمرش:':'Your idea does not travel:','التمرير موقوف من الإعدادات — فعّلو باش الفكرة تمشي معاك':'Passing is off in settings — turn it on so your idea travels','اكتب فكرة في المحادثة وتمر معاك هنا':'Write an idea in chat and it travels here','· نبرة رسمي':'· formal tone','· نبرة ودي':'· friendly tone','· نبرة تسويقي':'· marketing tone','· وضع عادي':'· normal mode','· وضع تقني':'· technical mode','عين MADINDZ — اضغط باش ترجع للمحادثة':'MADINDZ eye — back to chat','عين MADINDZ — اضغط وسلام، نركّز لك على الكتابة':'MADINDZ eye — focus writing','الوضع':'Mode','الأماكن':'Places','النبرة':'Tone','فكرتك':'Your idea','التمرير بين الأماكن':'Move between places','اختيار اللغة':'Language choice','النبرة الافتراضية':'Default tone','تبديل المظهر':'Switch appearance','خط كبير':'Large text','التحسين التلقائي':'Automatic improvement','الفكرة تمر معاك':'Your idea travels','الذاكرة الذكية':'Smart memory','موافقة قبل الحفظ':'Approval before saving','امسح الذاكرة — اضغط مرتين للتأكيد':'Delete memory permanently — press twice to confirm','الإعدادات':'Settings','محادثاتي':'My chats','ثبّت ولا نحّي التثبيت':'Pin or unpin','أرشف ولا رجّع':'Archive or restore','امسح المحادثة':'Delete chat','اقرأ الردود وحدك':'Read replies automatically','اختيار الصوت':'Voice choice','ذكرى جديدة':'New memory','اسم الحساب المحلي':'Local account name','استورد ملف MADINDZ':'Import MADINDZ file','رمز الربط':'Link code','عدّل الذكرى':'Edit memory','امسح الذكرى':'Delete memory','نص الذكرى':'Memory text','احفظ':'Save','لا':'No','ما عندكش ذكريات محفوظة درك.':'No saved memories yet.','من ذاكرتك المحفوظة':'From your saved memory','الخادم ما جاوبش — هذي نسخة هذا الجهاز برك':'Server did not answer — this device copy only','محادثة':'Chat','يصنع':'creates','يحضّر بموافقتك':'prepares with your approval','📚 محادثاتي':'📚 My chats',
'رجعت للمحادثة كيما خلّيتها.':'Back to the chat as you left it.','كمّل من هنا':'Continue here',
'فيديو من 3 صور':'Video from 3 images','احكي قصتك في جملة وخيّر صورك':'Tell it in one line and pick your images',
'قص فيديو 9:16':'Cut a 9:16 video','قص صامت (بدون موسيقى)':'Silent cut (no music)',
'مونتاج من صور':'Montage from images','حتى 8 صور · مونتاج صامت (بدون موسيقى)':'Up to 8 images · silent montage (no music)',
'حاب تخدم وحدك؟ اختياري:':'Work on your own? Optional:','اختياري':'optional','صورة وحدة':'One image','تحسين وخلفية نظيفة بضغطة':'Enhance and clean background in one tap','اخترها ↓':'Choose ↓',
'صوّر، صمّم، انشر':'Photo, design, publish','صوّر، راجع، وافق':'Photo, review, approve','وبموافقتك دائماً':'always with your approval',
'الطلبيات':'Orders','توصل لواتساب المحل مباشرة':'Straight to the shop WhatsApp',
'الجدولة':'Scheduling','أحسن وقت مقترح وموسوم':'Best suggested time, labelled',
'صفحة محلك':'Your shop page','واجهة تليق بخدمتك':'A storefront worthy of your service',
'يدعم ويدعموه':'They support each other',
'المحادثة فهمت الفكرة، Studio يصنعها صورة ولا فيديو، ومن بعد تمر لـ Poster للنشر بموافقتك — بلا ما تعاود تكتب والو.':'Chat understands, Studio creates image or video, then Poster publishes with your approval — no retyping.',
'Poster ياخذ النص من المحادثة والصورة من Studio ويحضّر المنشور بموافقتك؛ الجدولة والنشر والطلبيات قريباً كي يتربطو.':'Poster takes text from chat and image from Studio and prepares the post with your approval; scheduling, publishing and orders soon.',
'النتيجة جاهزة؟ ابعثها لـ Poster ←':'Result ready? Send it to Poster ←','ارجع للمحادثة — كمّل من هنا':'Back to chat — continue here',
'خاصة صورة ولا فيديو؟ رجّعها لـ Studio ←':'Need an image or video? Back to Studio ←',
'إعداد واحد، الكل يستفاد':'One setting, everything benefits',
'النبرة والمظهر والذاكرة يتطبقوا في المحادثة وStudio وPoster في نفس الوقت، والتمرير بينهم من الشريط فوق بلا ما تخرج ولا تعاود.':'Tone, appearance and memory apply to chat, Studio and Poster at once.',
'ضيف':'Guest','راك ضيف.':'You are a guest.','كلش خدام بلا حساب. رسالتك تروح للذكاء باش يجاوبك، والذاكرة ما تحفظ غير النص وبموافقتك.':'Everything works without an account. Your message goes to the AI to reply; memory keeps text only, with your approval.',
'الحساب غير للحفظ والمزامنة بين أجهزتك — ماشي شرط للتجربة.':'An account is only for saving and syncing — not required to try.',
'إنشاء حساب — قريباً':'Create account — soon','كيف يخدم:':'How it works:',
'اكتب فكرة في سطر واحد، نحسّنها قبل النتيجة، وتمر معاك بين المحادثة وStudio وPoster. حتى حاجة ما تتنشر بلا موافقتك الصريحة.':'Write an idea in one line, I improve it before the result, it travels between chat, Studio and Poster. Nothing without your explicit approval.',
'الخصوصية والذاكرة:':'Privacy and memory:',
'الذاكرة نص برك وبموافقتك قبل الحفظ — لا صور لا فيديوهات تتحفظ. الإعدادات والمحادثة على جهازك، وتقدر تصدّرها ولا تمسح الذاكرة في أي وقت من هنا.':'Memory is text only, with your approval — no images or videos. Settings and chat stay on your device; export or delete anytime.',
'البيتا بصراحة:':'Beta, honestly:','المحادثة والميك والرفع والذاكرة مربوطين بالخدمات. Studio وPoster مازالو قريباً، وحتى حاجة ما تتنشر بلا موافقتك.':'Chat, mic, upload and memory are connected. Studio and Poster are coming; nothing without your approval.',
'ارجع للمحادثة':'Close — back to chat','تمسحت الذاكرة.':'Memory deleted.',
'المحادثة والفكرة راحوا من هنا، والذاكرة ولات موقوفة. المظهر وحجم الخط بقاو كيما خيّرتهم.':'Chat and idea deleted here, memory off. Appearance and text size kept.',
'Studio على جهازك':'Studio on your device','— بلا رفع، بلا حفظ.':'— no upload, no saving.',
'🖼️ صورة وحدة حتى 10 ميغا — خلفية نظيفة':'🖼️ One image — clean background','🎞️ مونتاج من صور (حتى 8، فيديو 9:16)':'🎞️ Montage from images (up to 8, 9:16)','✂️ قص فيديو 9:16 حتى 30 ميغا و15 ثانية — قص صامت (بدون موسيقى)':'✂️ Cut 9:16 — silent cut (no music)',
'Poster بموافقتك':'Poster with your approval','— حتى حاجة ما تتنشر بلا ما توافق.':'— nothing without your approval.',
'النص':'Text','الجدولة':'Scheduling','واتساب الطلبيات':'Orders WhatsApp','نوافق على النشر':'I approve publishing','انشر بموافقتي':'Publish with my approval',
'محادثاتي':'My chats','محفوظة هنا':'Saved here','يفهم':'understands','تنظّم الكل':'organizes everything',
'محفوظة على هذا الجهاز. الحساب والمزامنة بين الأجهزة قريباً — اليوم انقل بالتصدير والاستيراد من الإعدادات.':'Saved on this device. Account and sync soon — today export/import is the real transfer.',
'ابحث في محادثاتك…':'Search your chats…','بيّن المؤرشفة':'Show archived','ارجع للمحادثة':'Back to chat',
'ما عندكش محادثات هنا درك — ابدأ وحدة وترجع تلقاها.':'No chats here yet — start one and find it again.',
'🔊 الصوت والقراءة':'🔊 Voice and reading','اقرأ الردود وحدك':'Read replies automatically','كل رد يتقرا بصوت بعد ما يكمل':'Every reply is read aloud when done','سرعة القراءة':'Reading speed','طبقة الصوت':'Voice pitch','الصوت':'Voice','أوضح صوت عربي في جهازك يختار وحدو — بلا رفع وبلا حفظ':'Clearest Arabic device voice, chosen automatically','الأوضح للدارجة (تلقائي)':'Clearest for Darija (auto)','جرّب الصوت':'Try the voice','سلام، أنا MADINDZ ونفهمك بالدارجة':'Hello, I am MADINDZ and I understand you.',
'ذكرياتي المحفوظة':'My saved memories','نص برك، بموافقتك قبل الحفظ — لا صور لا فيديوهات. تقدر تعدّل ولا تمسح أي ذكرى.':'Text only, with your approval — no images or videos. Edit or delete any memory.',
'اضغط «جيب ذكرياتي» باش تشوف واش تحفظ.':'Press “Load my memories” to see what is saved.','جيب ذكرياتي':'Load my memories','من ذاكرتك المحفوظة إذا واجدة':'From your saved memory if available',
'زيد ذكرى بيدك':'Add a memory','نص قصير برك':'Short text only','مثال: محلي يبيع عسل طبيعي':'Example: my shop sells natural honey','نوافق على حفظ هذا النص في الذاكرة':'I approve saving this text to memory','احفظ الذكرى':'Save memory','بلا موافقة ما يتحفظ والو':'Nothing without your approval',
'حسابي والنقل بين الأجهزة':'My account and transfer','اسم الحساب المحلي':'Local account name','بلا كلمة سر وبلا إيميل — المزامنة بين الأجهزة قريباً':'No password or email — real sync soon','اسمك ولا اسم محلك':'Your name or shop','أنشئ حسابي المحلي':'Create my local account','يبدّل «ضيف» باسمك على هذا الجهاز':'Replaces “Guest” with your name on this device',
'صدّر كلش للنقل':'Export all for transfer','محادثات + ذكريات + إعدادات، بلا صور لا فيديوهات':'Chats + memories + settings, no images or videos','استورد من جهاز آخر':'Import from another device','ملف صدّرتو من MADINDZ':'File exported from MADINDZ',
'رمز ربط جهاز':'Device link code','رمز قصير يخلص في 10 دقائق — تجربة محلية حتى تخدم المزامنة':'Short code expires in 10 minutes — local trial until sync works','عندي رمز ربط':'I have a link code','اكتبو هنا قبل ما يخلص':'Type it here before it expires','اربط هذا الجهاز':'Link this device','الرمز الغالط ولا المنتهي يترفض':'Wrong or expired code is refused','🔊 اسمع':'🔊 Listen','رسالة':'messages','مؤرشفة':'archived','💬 المحادثة':'💬 Chat','⚙ الإعدادات':'⚙ Settings','كلش خدام بلا حساب. الحساب المحلي يحفظ اسمك هنا برك — المزامنة بين الأجهزة قريباً.':'Everything works without an account. The local account keeps your name here — real sync soon.','الدخول بـ Gmail':'Sign in with Gmail','بلا كلمة سر هنا. OAuth ما هوش مربوط درك — الزر يبان ويتفعّل كي يتربط.':'No password here. OAuth is not connected yet — the button will activate when it is.','الاسم':'Name','البريد':'Email','موافق على حفظ بريدي للحساب برك':'I agree to keep my email for the account only','إنشاء حساب بالبريد':'Create account by email','بلا كلمة سر: رابط تأكيد للبريد، والذاكرة نص برك وبموافقتك.':'No password: email confirmation link, memory text only with your approval.','المحادثة والميك والرفع والذاكرة مربوطين بالخدمات. Studio على جهازك وPoster بالموافقة والجدولة، وحتى حاجة ما تتنشر بلا موافقتك.':'Chat, mic, upload and memory are connected. Studio on your device, Poster with approval and scheduling; nothing without your approval.','🗂️ لوحة أعمالي':'🗂️ My work','كل واحد يشوف أعمالو برك: مهام، وسائط، ذاكرة، محادثات.':'Everyone sees only their own work: jobs, media, memory, chats.','جيب أعمالي':'Load my work','تتزامن محادثات هذا الجهاز مع حسابك ولا جهازك':'Syncs this device chats with your account or device','— اخترها':'— choose','اخترها':'choose',}};
const origText=new WeakMap(),origAttr=new WeakMap(),lastText=new WeakMap(),lastAttr=new WeakMap();
Object.assign(REMAIN.fr,{'اكتب طلبك ولا ارفع ملف، راجع النتيجة، وكمّل في نفس المحادثة.':'Écris ta demande ou envoie un fichier, relis le résultat et continue dans la même discussion.','يبعث طلبك':'envoie ta demande','يوقف الرد':'arrête la réponse','يزيد ملف ولا صورة':'ajoute un fichier ou une image','يحوّل كلامك لنص تراجعو قبل الإرسال':'transforme ta voix en texte à relire avant envoi','تبدأ محادثة جديدة':'commence une nouvelle discussion','تبدّل المظهر واللغة والذاكرة':'change l’apparence, la langue et la mémoire','صور وفيديو على جهازك':'images et vidéo sur ton appareil','يحضّر منشور وطلبيات، والنشر بموافقتك':'prépare publications et commandes, publication avec ton accord','شروط الاستخدام:':'Conditions :','راجع النتيجة قبل استعمالها ولا نشرها. الذاكرة نص وبموافقتك، وتقدر تصدّر بياناتك ولا تمسحها من الإعدادات.':'Relis le résultat avant de l’utiliser ou de le publier. La mémoire est en texte et avec ton accord ; tu peux exporter ou effacer tes données dans les réglages.','حذف البيانات':'Suppression des données'});
Object.assign(REMAIN.en,{'اكتب طلبك ولا ارفع ملف، راجع النتيجة، وكمّل في نفس المحادثة.':'Write your request or upload a file, review the result, and continue in the same conversation.','يبعث طلبك':'sends your request','يوقف الرد':'stops the reply','يزيد ملف ولا صورة':'adds a file or image','يحوّل كلامك لنص تراجعو قبل الإرسال':'turns your voice into text you review before sending','تبدأ محادثة جديدة':'starts a new conversation','تبدّل المظهر واللغة والذاكرة':'changes appearance, language and memory','صور وفيديو على جهازك':'images and video on your device','يحضّر منشور وطلبيات، والنشر بموافقتك':'prepares posts and orders, publishing with your approval','شروط الاستخدام:':'Terms:','راجع النتيجة قبل استعمالها ولا نشرها. الذاكرة نص وبموافقتك، وتقدر تصدّر بياناتك ولا تمسحها من الإعدادات.':'Review the result before using or publishing it. Memory is text with your approval, and you can export or delete your data in Settings.','حذف البيانات':'Data deletion'});

const REV={};for(const d of [REMAIN.fr,REMAIN.en])for(const [k,v] of Object.entries(d))if(!(v in REV))REV[v]=k;

for(const l of ['fr','en'])for(const [k,v] of Object.entries(T[l]))if(T.ar[k]&&!(v in REV))REV[v]=T.ar[k];
function revWalk(a,b){if(typeof a==='string'&&typeof b==='string'){if(a&&!(a in REV))REV[a]=b;return}
 if(Array.isArray(a)&&Array.isArray(b))a.forEach((v,i)=>revWalk(v,b[i]));}
for(const l of ['fr','en'])for(const [k,v] of Object.entries(EXTRA[l]))revWalk(v,EXTRA.ar[k]);
Object.assign(REV,{'New chat':'محادثة جديدة','Settings':'الإعدادات','Formal':'رسمي','Friendly':'ودي','Marketing':'تسويقي',
 'Send':'ابعت','Upload a file or image in the chat':'ارفع ملف ولا صورة في المحادثة','Write with your voice':'اكتب بصوتك بالدارجة',
 'Stop the reply':'وقّف الرد','Nouvelle discussion':'محادثة جديدة','Réglages':'الإعدادات','Formel':'رسمي','Amical':'ودي',
 'Envoyer':'ابعت','Envoyer un fichier ou une image dans le chat':'ارفع ملف ولا صورة في المحادثة'});

const REV_KEYS=Object.keys(REV).sort((a,b)=>b.length-a.length);
const DICT_KEYS=new Map();
function dictKeys(dict){let k=DICT_KEYS.get(dict);
 if(!k){k=Object.keys(dict).sort((a,b)=>b.length-a.length);DICT_KEYS.set(dict,k)}return k}
function revString(v){const key=String(v).trim();if(!key||!/[A-Za-zÀ-ÿ]/.test(key))return v;
 if(REV[key])return v.replace(key,REV[key]);
 const bare=key.replace(/^[^\p{L}]+/u,'');if(bare!==key&&REV[bare])
  return v.replace(key,key.slice(0,key.length-bare.length)+REV[bare]);
 let out=v;for(const k of REV_KEYS)
  if(k.length>3&&out.includes(k))out=out.split(k).join(REV[k]);return out;}
function trString(v,dict){if(!dict)return v;const key=v.trim();
 if(!key||!/[\u0600-\u06FF]/.test(key))return v;
 const bare=key.replace(/^[^\p{L}]+/u,'');const hit=dict[key]||dict[bare];
 if(hit)return v.replace(key,key.slice(0,key.length-bare.length)+hit);
 let out=v;for(const k of dictKeys(dict))
  if(k.length>2&&out.includes(k))out=out.split(k).join(dict[k]);
 return out;}
function skipNode(n){const e=n.parentElement;if(!e)return true;
 if(e.closest('script,style,#msgs .txt,#msgs .tag,[data-lang],#langVal,#convList .convOpen b,#memList .convOpen b,#pending b'))return true;
 if(e.closest('.carry b')&&!e.closest('.nowrap'))return true;
 return false;}
function translateRemaining(roots){
 const dict=REMAIN[lang];
 const scope=roots&&roots.length?roots:[document.body];
 const nodes=[];
 for(const root of scope){
  if(!root||root.nodeType!==1||root.closest?.('#msgs'))continue;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(walker.nextNode())nodes.push(walker.currentNode);}
 nodes.forEach(n=>{if(skipNode(n))return;
  if(!origText.has(n)||(lastText.has(n)&&n.nodeValue!==lastText.get(n)))origText.set(n,n.nodeValue);
  const orig=origText.get(n);const out=dict?trString(orig,dict):revString(orig);
  if(n.nodeValue!==out)n.nodeValue=out;lastText.set(n,out);});
 const attrEls=new Set();
 for(const root of scope){if(!root||root.nodeType!==1||root.closest?.('#msgs'))continue;
  if(root.matches?.('[placeholder],[aria-label]'))attrEls.add(root);
  root.querySelectorAll?.('[placeholder],[aria-label]').forEach(el=>attrEls.add(el));}
 attrEls.forEach(el=>{
  if(el.closest('[data-lang]'))return;
  if(!origAttr.has(el))origAttr.set(el,{});
  const o=origAttr.get(el),l=lastAttr.get(el)||{};lastAttr.set(el,l);
  ['placeholder','aria-label'].forEach(a=>{const cur=el.getAttribute(a);if(cur==null)return;
   if(!(a in o)||(a in l&&cur!==l[a]))o[a]=cur;
   let out=dict?trString(o[a],dict):revString(o[a]);
   if(dict&&o[a].startsWith('نحّي '))out=(lang==='fr'?'Retirer ':'Remove ')+o[a].slice(5);
   if(dict&&o[a].startsWith('معاينة '))out=(lang==='fr'?'Aperçu ':'Preview ')+o[a].slice(7);
   if(cur!==out)el.setAttribute(a,out);l[a]=out;});});
 document.title=lang==='fr'?'MADINDZ — assistant en darija':lang==='en'?'MADINDZ — Darija assistant':'MADINDZ | مساعد ذكي بالدارجة الجزائرية — نتيجة واجدة بلا تعقيد';
 document.querySelectorAll('#chips button').forEach((b,i)=>{
  const qs={fr:["J’ai un produit à vendre, aide-moi","Je veux créer une image ou une vidéo","Aide-moi à écrire","Explique simplement"],
   en:['I have something to sell, help me','I want to make an image or video','Help me write something','Explain simply'],
   ar:['عندي سلعة للبيع، عاونّي نبيعها','حاب نصنع صورة ولا فيديو','عاونّي نكتب حاجة','اشرح لي ببساطة']};
  if(qs[lang]?.[i])b.dataset.q=qs[lang][i];});
}

let remainQueued=false;const remainRoots=new Set();
new MutationObserver(recs=>{
 for(const r of recs)for(const n of r.addedNodes)
  if(n.nodeType===1&&!n.closest?.('#msgs'))remainRoots.add(n);
 if(!remainRoots.size||remainQueued)return;remainQueued=true;
 setTimeout(()=>{remainQueued=false;const roots=[...remainRoots];
  remainRoots.clear();translateRemaining(roots)},120);
}).observe(document.body,{childList:true,subtree:true});

function applyLang(l){lang=['ar','fr','en'].includes(l)?l:'ar';localStorage.setItem('madindz-lang',lang);
 document.documentElement.lang=lang==='ar'?'ar':lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 const t=T[lang];const q=s=>document.querySelector(s);
 if(q('.brand .sub'))q('.brand .sub').textContent=t.sub; if(q('.hero h2'))q('.hero h2').textContent=t.hero;
 if(q('.hero p'))q('.hero p').textContent=t.herop;
 $('inp').placeholder=($('mTech').getAttribute('aria-pressed')==='true'&&EXTRA[lang])?EXTRA[lang].phTech:($('mTech').getAttribute('aria-pressed')==='true'?'اكتب المشكل ولا المهمة، نشرح خطوة بخطوة…':t.ph); if(q('.note'))q('.note').textContent=t.note;
 $('mNormal').textContent=t.normal;$('mTech').textContent=t.tech;
 if(q('.tones .lbl'))q('.tones .lbl').textContent=t.tone;
 const sh=document.querySelector('#sheetSettings h3');if(sh)sh.textContent=t.settings;
 $('langVal').textContent=lang==='ar'?'دارجة':lang==='fr'?'Français':'English';
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(
   (lang==='ar'&&b.dataset.lang==='دارجة')||(lang==='fr'&&b.dataset.lang==='Français')||(lang==='en'&&b.dataset.lang==='English'))));
 window.__madindzLang=lang;applyExtra();translateRemaining();
 if(lang==='ar'){const tEl=$('toast');if(tEl&&tEl.textContent)tEl.textContent=revString(tEl.textContent);
  const g=document.querySelector('#accountVal');if(g&&/^(Guest|Invité)$/.test(g.textContent.trim()))g.textContent='ضيف';}}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();
 applyLang(b.dataset.lang==='دارجة'?'ar':b.dataset.lang==='Français'?'fr':'en');
 toast(lang==='fr'?'🌍 Langue : français — interface et réponses.':lang==='en'?'🌍 Language: English — UI and replies.':'🌍 اللغة: دارجة — الواجهة والرد.');},true));

const rawFetch=window.fetch.bind(window);
window.fetch=async(u,o={})=>{const url=String(u);const headers=new Headers(o.headers||{});
 headers.set('x-device-id',deviceId);headers.set('x-madindz-lang',lang);
 let body=o.body;
 if(url.includes('/api/chat')&&typeof body==='string'){try{const b=JSON.parse(body);b.language=lang;b.locale=lang==='ar'?'ar-DZ':lang==='fr'?'fr-DZ':'en';
  b.replyLanguage=lang;body=JSON.stringify(b)}catch(e){}}
 return (window.__fetchImpl||rawFetch)(u,{...o,headers,body});};

const STUDIO_LIMITS={imageBytes:10*1024*1024,montageCount:8,montageBytes:5*1024*1024,
 videoBytes:30*1024*1024,outBytes:300*1024,montageSeconds:24,videoSeconds:15,
 imageTypes:['image/jpeg','image/png','image/webp']};
let studioBusy=false;
function studioRefuse(msg){const e=new Error(msg);e.studioRefusal=msg;return e}
function checkStudioImage(file,maxBytes,label){
 if(!file)throw studioRefuse('اختر صورة أولاً.');
 if(!STUDIO_LIMITS.imageTypes.includes(file.type))
  throw studioRefuse('الصورة لازم تكون JPG ولا PNG ولا WebP برك.');
 if(file.size>maxBytes)
  throw studioRefuse(label+' كبيرة بزاف ('+Math.ceil(file.size/1048576)+' ميغا) — الحد '+(maxBytes/1048576)+' ميغا. صغّرها وعاود.');
 return file}
async function studioJob(fn){if(studioBusy)
  throw studioRefuse('كاين خدمة Studio خدامة درك — استنى تكمل، وحدة وحدة باش ما تثقلش الذاكرة.');
 studioBusy=true;try{return await fn()}finally{studioBusy=false}}
function releaseCanvas(c){if(c){c.width=0;c.height=0}}
async function canvasWebp300(c){for(let q=.85;q>=.3;q-=.1){
  const blob=await new Promise(r=>c.toBlob(r,'image/webp',q));
  if(blob&&blob.size<=STUDIO_LIMITS.outBytes)return blob}
 throw studioRefuse('النتيجة بقات كبيرة فوق 300KB — جرّب صورة أصغر.')}
window.MADINDZStudioLimits=STUDIO_LIMITS;

const STUDIO_STOP=new Set(('جهزيدلي جهزلي جهز حضرلي حضر وجدلي وجد اصنع صنع نصنع صمم ديرليا ديرلي دير اعمل نعمل اخدم تخدم ولّد ولد صاوبلي صاوب اكتبلي اكتب واكتب وجهز نخدم عندي إعلان اعلان انشرها وانشرها انشر وانشر فيسبوك انستغرام تيكتوك كل يوم قصير قصيرة صورة وصورة صور فيديو وفيديو ريلز وريلز مونتاج موقع صفحة نموذج بوستر تصميم بطاقة توضح توضيحية حاب حابة نحب نريد اريد نحتاج اعطيني عطيني وريني ابعثلي ليا لي في على من فضلك عفاك please image photo poster design make create video reels').split(' '));
const STUDIO_GENERIC={'لمنتجي':'منتجنا الجديد','منتجي':'منتجنا الجديد','لمنتج':'منتجنا الجديد','منتج':'منتجنا الجديد','لخدمتي':'خدمتك','خدمتي':'خدمتك','لمحل':'محل','لصيانة':'صيانة','لإعلان':'','للاعلان':''};
function studioCleanSubject(t){const words=String(t||'')
 .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,' ')
 .replace(/(?:\+213|00213|0)[\s.-]?(?:5|6|7)(?:[\s.-]?\d){8}/g,' ')
 .split(/[\s،,.؛;:!?؟|/\\()\[\]{}"']+/).filter(w=>w&&!STUDIO_STOP.has(w.toLowerCase()))
 .map(w=>Object.prototype.hasOwnProperty.call(STUDIO_GENERIC,w)?STUDIO_GENERIC[w]:w).filter(Boolean);
 const joined=words.join(' ').trim();
 return (joined==='منتجنا الجديد منتجنا الجديد'?'منتجنا الجديد':joined).slice(0,90)}
function studioSubject(q,prior){const own=studioCleanSubject(q);
 if(own.length>=3)return own;
 const prev=studioCleanSubject(prior||'');
 return prev.length>=3?prev:(own||'خدمتك')}
const STUDIO_CATS=[
 [/تبريد|مكيف|ثلاجة|فريجيدار|clim/i,'❄️','صيانة وتبريد — احجز خدمتك'],
 [/صيانة|تصليح|سباكة|كهرباء|ميكانيك|réparation/i,'🔧','تصليح وصيانة — احجز خدمتك'],
 [/عسل|miel|honey/i,'🍯','اطلب درك 📲'],
 [/هاتف|هواتف|سمارتفون|téléphone|phone/i,'📱','اطلب درك 📲'],
 [/ملابس|قميص|فستان|حذاء|chaussure/i,'👕','اطلب درك 📲'],
 [/تجميل|مكياج|عطر|parfum|beauté/i,'💄','اطلب درك 📲'],
 [/قهوة|مقهى|café/i,'☕','مرحبا بيك عندنا'],
 [/مطعم|أكل|بيتزا|حلويات|gâteau/i,'🍽️','اطلب درك 📲'],
 [/دراسة|بكالوريا|درس|تعليم|مدرسة|cours/i,'📚','ابدأ درك — خطوة بخطوة'],
 [/سيارة|سيارات|voiture/i,'🚗','احجز خدمتك'],
 [/رياضة|كرة|gym|fitness/i,'⚽','ابدأ درك']];
function studioCategory(text){const t=String(text||'');
 for(const [re,icon,cta] of STUDIO_CATS)if(re.test(t))return{icon,cta};
 if(/بيع|للبيع|سعر|توصيل|محل|اطلب|عرض|promo/i.test(t))
  return{icon:'🛍️',cta:/توصيل[^،,.]*(?:داخل الولاية)/.test(t)?'التوصيل داخل الولاية 🚚':/توصيل[^،,.]*(?:لكل الولايات|لجميع الولايات)/.test(t)?'التوصيل لكل الولايات 🚚':/توصيل/.test(t)?'التوصيل حسب الولاية 🚚':'اطلب درك'};
 return{icon:'✨',cta:'MADINDZ Studio — تصميم على جهازك'}}
window.MADINDZStudioSubject=studioSubject;
window.MADINDZStudioCategory=studioCategory;

function studioHeadline(subject){const s=studioCleanSubject(subject)||'خدمتك';
 if(/مكيف|تبريد/.test(s))return 'مكيفك يرجع يبرّد… صيانة وتبريد بلا تعقيد';
 if(/صيانة|تصليح|سباكة|كهرباء|ميكانيك/.test(s))return s+'… تتصلّح وترجع تخدم';
 if(/عسل/.test(s))return s+'… ذوق الفرق بنفسك';
 if(/هواتف|هاتف/.test(s))return s+'… الجديد وصل، اختر تاعك';
 if(/ملابس|قميص|فستان|حذاء/.test(s))return s+'… شوف الجديد واختر تاعك';
 if(/بكالوريا|درس|دراسة|تعليم/.test(s))return s+'… خطوة بخطوة حتى تفهم';
 if(s==='منتجنا الجديد')return 'منتجنا الجديد… شوفو بعينيك';
 if(s==='خدمتك')return 'خدمتك… واضحة من أول نظرة';
 return s+'… شوف التفاصيل';}
window.MADINDZStudioHeadline=studioHeadline;

function studioFitFont(x,text,maxW,base,weight){let size=base;
 x.font=(weight||'bold')+' '+size+'px sans-serif';
 while(size>26&&x.measureText(String(text||'')).width>maxW){
  size-=4;x.font=(weight||'bold')+' '+size+'px sans-serif'}
 return size}

async function compress(file){const bmp=await createImageBitmap(file);
 try{let w=Math.min(1600,bmp.width),h=Math.round(bmp.height*w/bmp.width);
 for(let q=.85;q>=.3;q-=.1){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bmp,0,0,w,h);
  const blob=await new Promise(r=>c.toBlob(r,'image/webp',q));releaseCanvas(c);
  if(blob&&blob.size<=STUDIO_LIMITS.outBytes)return blob;
  if(q<=.45){w=Math.round(w*.8);h=Math.round(h*.8)}}throw new Error('too-large')}
 finally{bmp.close()}}

let mediaKey=null;
$('fileInput').addEventListener('change',e=>{const f=[...e.target.files].find(x=>x.type.startsWith('image/'));if(!f)return;
 e.stopImmediatePropagation();const p=$('pending');p.hidden=false;
 p.innerHTML='<div class="consentChip" role="status"><span>🖼️ '+ocEsc(f.name)+' — نضغطها WebP ونرفعها مؤقتاً برك، تتحذف بعد النشر. توافق؟</span><button type="button" id="consentUpload">إيه، ارفع مؤقتاً</button><button type="button" id="cancelUpload">لا</button></div>';
 $('cancelUpload').onclick=()=>{p.hidden=true;p.innerHTML='';toast('ما ترفع والو.')};
 $('consentUpload').onclick=async()=>{const st=document.createElement('div');st.className='uploadStatus';st.setAttribute('role','status');st.textContent='⏳ نضغط ونرفع مؤقتاً…';p.appendChild(st);$('consentUpload').disabled=true;try{const blob=await compress(f);
   let done=false;
   try{const ir=await fetch('/api/media/presign',{method:'POST',headers:{'content-type':'application/json'},
     body:JSON.stringify({consent:true,kind:'image',type:'image/webp',size:blob.size,turnstile:typeof window.turnstileToken==='function'?await window.turnstileToken():''})});
    if(ir.ok){const intent=await ir.json();let mediaUrl=null;
     if(intent.provider==='cloudinary'){const fd=new FormData();
      Object.entries(intent.upload.fields).forEach(([k,v])=>fd.append(k,v));
      fd.append('file',blob,kind==='video'?'madindz.webm':'madindz.webp');
      const up=await rawFetch(intent.upload.url,{method:'POST',body:fd});
      if(!up.ok)throw new Error('cloudinary-upload');
      mediaUrl=(await up.json()).secure_url;}
     else{const up=await rawFetch(intent.upload.url,{method:intent.upload.method||'PUT',
       headers:intent.upload.headers||{'content-type':blob.type||'image/webp'},body:blob});
      if(!up.ok)throw new Error('supabase-upload');}
     const cr=await fetch('/api/media/complete-url',{method:'POST',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({mediaId:intent.mediaId,media_url:mediaUrl})});
     if(!cr.ok)throw new Error('media-complete');
     const cd=await cr.json();window.__mediaUrl=cd.media_url;
     window.__mediaId=cd.mediaId;window.__mediaProvider=cd.provider;done=true;}}
   catch(e){}
   if(!done){const r=await fetch('/api/media/temp-upload',{method:'POST',headers:{'content-type':'image/webp','x-transient-consent':'true','x-turnstile-token':typeof window.turnstileToken==='function'?await window.turnstileToken():''},body:blob});
   if(!r.ok)throw new Error(r.status);const d=await r.json();mediaKey=d.key;window.__mediaKey=mediaKey;}
   p.innerHTML='<div class="consentChip">✅ ترفعت مؤقتاً ('+Math.round(blob.size/1024)+'KB) — تتحذف فوراً بعد النشر.</div>';
   toast('✅ الصورة واجدة مؤقتاً، بلا حفظ في الذاكرة.');}
  catch(err){st.textContent='ما قدرناش نرفعو الصورة درك — عاود، ولا ابعثها في المحادثة.';$('consentUpload').disabled=false;toast('📎 الرفع ما كملش.')}};
 e.target.value='';},true);

let recorder=null,chunks=[];
function setMic(on,label){const m=$('mic');m.classList.toggle('live',!!on);
 m.setAttribute('aria-pressed',String(!!on));
 const lbl=$('micLbl');if(lbl)lbl.textContent=on?'وقّف':'صوت';
 m.title=on?'وقّف التسجيل':'اكتب بصوتك بالدارجة';
 m.setAttribute('aria-label',label||(on?'راني نسمعك — اضغط باش توقف':'اكتب بصوتك بالدارجة'));
 document.body.classList.toggle('listening',!!on);}
function cleanTranscript(t){return String(t||'').replace(/\s+/g,' ').trim()}
function applyTranscript(t){const q=cleanTranscript(t);if(!q)return;
 if(window.MADINDZDynamic&&window.MADINDZDynamic.voiceOn&&window.MADINDZSend){
  window.MADINDZSend(q,{inputMode:'voice'});return}
 $('inp').value=q;window.MADINDZSyncComposer?.();toast('🎙️ ولّى صوتك نص — راجع وابعت.');}
function speechFallback(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast('🎙️ الصوت ما يخدمش في هذا المتصفح — اكتب بيدك.');return}
 const rec=new SR();rec.lang=lang==='fr'?'fr-FR':lang==='en'?'en-US':'ar-DZ';rec.interimResults=true;
 rec.onresult=e=>{let s='';for(const r of e.results)s+=r[0].transcript;$('inp').value=cleanTranscript(s);window.MADINDZSyncComposer?.()};
 rec.onend=()=>setMic(false);rec.onerror=e=>{setMic(false);toast(e&&(e.error==='not-allowed'||e.error==='service-not-allowed')?'🎙️ الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان وعاود.':'🎙️ ما سمعتكش مليح، قرّب وعاود.');};try{rec.start();setMic(true);toast('🎙️ راني نسمعك… تكلّم.');}catch(_){setMic(false);toast('🎙️ ما قدرناش نشغّلو الميكروفون.')}}
$('mic').onclick=async()=>{if(recorder&&recorder.state==='recording'){recorder.stop();return}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  recorder=new MediaRecorder(stream);chunks=[];
  recorder.ondataavailable=e=>chunks.push(e.data);
  recorder.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());setMic(false,'نحوّل صوتك لنص…');toast('⏳ نحوّل صوتك لنص…');
   try{const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});
    const r=await fetch('/api/voice',{method:'POST',headers:{'content-type':blob.type,'x-turnstile-token':typeof window.turnstileToken==='function'?await window.turnstileToken():''},body:blob});
    if(!r.ok)throw new Error(r.status);const d=await r.json();if(d.text)applyTranscript(d.text);}catch(e){setMic(false);if(e&&(e.name==='NotAllowedError'||e.name==='SecurityError'))toast('🎙️ الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان في المتصفح وعاود.');else speechFallback()}};
  recorder.start();setMic(true);toast('🎙️ راني نسمعك… اضغط مرة أخرى باش توقف.');}
 catch(e){setMic(false);if(e&&(e.name==='NotAllowedError'||e.name==='SecurityError'))toast('🎙️ الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان في المتصفح وعاود.');else speechFallback()}};

$('exportBtn').addEventListener('click',async e=>{e.stopImmediatePropagation();
 let server=null;try{const r=await fetch('/api/memory/export');if(r.ok)server=await r.json()}catch(_){}
 let conv=[];try{conv=JSON.parse(localStorage.getItem('madindz-real-chat-v1')||'[]')}catch(_){}
 const data={app:'MADINDZ',exported:new Date().toISOString(),language:lang,
  conversation:conv,serverMemory:server};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 a.download='madindz-data.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 toast(server?'⬇️ تصدّرت بياناتك (محلي + ذاكرة الخادم).':'⬇️ تصدّرت بياناتك المحلية — الخادم ما جاوبش.');},true);

async function enhancePhoto(file,text=''){checkStudioImage(file,STUDIO_LIMITS.imageBytes,'الصورة');const bmp=await createImageBitmap(file);try{
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#0b5ed7');g.addColorStop(.55,'#7b4ddb');g.addColorStop(1,'#e2497f');
 x.fillStyle=g;x.fillRect(0,0,1080,1350);x.filter='brightness(1.08) contrast(1.08) saturate(1.15)';
 const s=Math.max(1080/bmp.width,1150/bmp.height);x.drawImage(bmp,(1080-bmp.width*s)/2,0,bmp.width*s,bmp.height*s);
 x.filter='none';x.fillStyle='rgba(10,8,30,.72)';x.fillRect(0,1150,1080,200);
 x.fillStyle='#fff';x.textAlign='center';
 const ttl=(studioCleanSubject(text)||'MADINDZ').slice(0,60);studioFitFont(x,ttl,940,54);
 x.fillText(ttl,540,1265);
 const blob=await canvasWebp300(c);releaseCanvas(c);return blob}finally{bmp.close()}}
async function montage(files,scenes){files=[...files];
 if(!files.length)throw studioRefuse('اختر صورة وحدة على الأقل للمونتاج.');
 if(files.length>STUDIO_LIMITS.montageCount)
  throw studioRefuse('المونتاج حتى 8 صور برك — اخترت '+files.length+'. نقص وعاود.');
 files.forEach(f=>checkStudioImage(f,STUDIO_LIMITS.montageBytes,'صورة من المونتاج'));
 const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d');
 const stream=c.captureStream(30);const rec=new MediaRecorder(stream,{mimeType:'video/webm'});const chunks=[];
 rec.ondataavailable=e=>chunks.push(e.data);const done=new Promise(r=>rec.onstop=()=>r(new Blob(chunks,{type:'video/webm'})));
 rec.start();let i=0,elapsed=0;for(const f of files){const bmp=await createImageBitmap(f);try{
  const s=Math.max(540/bmp.width,960/bmp.height);x.drawImage(bmp,(540-bmp.width*s)/2,(960-bmp.height*s)/2,bmp.width*s,bmp.height*s);
  const scene=scenes&&scenes[Math.min(i,scenes.length-1)];
  if(scene&&scene.text){x.fillStyle='rgba(10,8,30,.72)';x.fillRect(0,790,540,170);
   x.fillStyle='#fff';x.textAlign='center';
   const st=String(scene.text).slice(0,60);studioFitFont(x,st,480,40,'800');
   x.fillText(st,270,880);}
  i++;const wait=Math.min(3000,Math.max(600,(scene?.duration_s||0.7)*1000),
   Math.max(0,STUDIO_LIMITS.montageSeconds*1000-elapsed));elapsed+=wait;
  await new Promise(r=>setTimeout(r,wait));}finally{bmp.close()}}
 rec.stop();const blob=await done;releaseCanvas(c);return blob;}

async function cleanPhoto(file,text=''){checkStudioImage(file,STUDIO_LIMITS.imageBytes,'الصورة');const bmp=await createImageBitmap(file);try{
 const sc=Math.min(720/bmp.width,1080/bmp.height,1);
 const W=Math.max(1,Math.round(bmp.width*sc)),H=Math.max(1,Math.round(bmp.height*sc));
 const src=document.createElement('canvas');src.width=W;src.height=H;
 const sx=src.getContext('2d',{willReadFrequently:true});sx.drawImage(bmp,0,0,W,H);
 const img=sx.getImageData(0,0,W,H),d=img.data;
 const corner=[0,(W-1)*4,(H-1)*W*4,((H-1)*W+W-1)*4]
  .map(i=>[d[i],d[i+1],d[i+2]]);
 const bg=[0,1,2].map(k=>corner.reduce((a,c)=>a+c[k],0)/4);
 const seen=new Uint8Array(W*H),stack=[];
 const push=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;
  if(seen[i])return;const o=i*4;
  const dist=Math.abs(d[o]-bg[0])+Math.abs(d[o+1]-bg[1])+Math.abs(d[o+2]-bg[2]);
  if(dist>110)return;seen[i]=1;stack.push(i);};
 for(let x=0;x<W;x++){push(x,0);push(x,H-1);}
 for(let y=0;y<H;y++){push(0,y);push(W-1,y);}
 while(stack.length){const i=stack.pop(),x=i%W,y=(i/W)|0;
  push(x+1,y);push(x-1,y);push(x,y+1);push(x,y-1);}
 let removed=0;for(let i=0;i<W*H;i++)if(seen[i]){d[i*4+3]=0;removed++;}
 sx.putImageData(img,0,0);
 const ratio=removed/(W*H);
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#14112a');
 g.addColorStop(.55,'#3b2a7a');g.addColorStop(1,'#7b2a5e');
 x.fillStyle=g;x.fillRect(0,0,1080,1350);
 x.filter='brightness(1.06) contrast(1.06) saturate(1.12)';
 if(ratio>0.02&&ratio<0.92){const s=Math.min(980/W,1080/H);
  x.drawImage(src,(1080-W*s)/2,(1080-H*s)/2,W*s,H*s);}
 else{const s=Math.max(1080/bmp.width,1150/bmp.height);
  x.drawImage(bmp,(1080-bmp.width*s)/2,0,bmp.width*s,bmp.height*s);}
 x.filter='none';x.fillStyle='rgba(10,8,30,.72)';x.fillRect(0,1150,1080,200);
 x.fillStyle='#fff';x.textAlign='center';
 const ttl=(text||'MADINDZ').slice(0,60);studioFitFont(x,ttl,940,54);
 x.fillText(ttl,540,1265);
 const blob=await canvasWebp300(c);releaseCanvas(c);releaseCanvas(src);
 return{blob,cleaned:ratio>0.02&&ratio<0.92,ratio};}finally{bmp.close()}}

async function editVideo(file,plan){if(!window.MediaRecorder)throw new Error('video-unsupported');
 if(!file)throw studioRefuse('اختر فيديو أولاً.');
 if(file.type&&!file.type.startsWith('video/'))
  throw studioRefuse('الملف لازم يكون فيديو برك.');
 if(file.size>STUDIO_LIMITS.videoBytes)
  throw studioRefuse('الفيديو كبير بزاف ('+Math.ceil(file.size/1048576)+' ميغا) — الحد 30 ميغا. قصّو ولا صغّرو وعاود.');
 const url=URL.createObjectURL(file);const v=document.createElement('video');
 v.src=url;v.muted=true;v.playsInline=true;
 await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=rej;});
 const maxS=Math.min(STUDIO_LIMITS.videoSeconds,plan?.settings?.max_seconds||STUDIO_LIMITS.videoSeconds);
 const dur=Math.min(maxS,v.duration||maxS);
 const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d');
 const stream=c.captureStream(30);let mime='video/webm;codecs=vp9';
 if(!MediaRecorder.isTypeSupported(mime))mime='video/webm';
 const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2500000});
 const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 const done=new Promise(r=>rec.onstop=()=>r(new Blob(chunks,{type:'video/webm'})));
 rec.start();await v.play();
 await new Promise(res=>{const frame=()=>{const s=Math.max(540/v.videoWidth,960/v.videoHeight);
   x.drawImage(v,(540-v.videoWidth*s)/2,(960-v.videoHeight*s)/2,v.videoWidth*s,v.videoHeight*s);
   const sub=plan?.subtitle||plan?.title||'';
   if(sub){x.fillStyle='rgba(10,8,30,.72)';x.fillRect(0,790,540,170);
    x.fillStyle='#fff';x.textAlign='center';
    const st2=String(sub).slice(0,60);studioFitFont(x,st2,480,40,'800');
    x.fillText(st2,270,880);}
   if(v.currentTime<dur&&!v.ended)setTimeout(frame,33);else res();};
  frame();});
 v.pause();rec.stop();
 try{const blob=await done;if(!blob.size)throw new Error('video-empty');return blob}
 finally{URL.revokeObjectURL(url);v.removeAttribute('src');v.load();releaseCanvas(c)}}

const STUDIO_FORMATS={'9:16':{w:1080,h:1920,label:'ستوري / ريلز 9:16'},
 '1:1':{w:1080,h:1080,label:'بوست مربع 1:1'},
 '4:5':{w:1080,h:1350,label:'بوست 4:5'}};
let studioFormat='4:5';
function aiLabelHtml(realistic){return realistic
 ?'<p class="aiLabel" data-ai-label="ai"><b>محتوى ذكاء اصطناعي</b> — هذا الوسم يرافق المنشور عند النشر في فيسبوك/إنستغرام باش ما يتستبعدش من التوصيات.</p>'
 :'<p class="aiLabel" data-ai-label="none">صورة/تصميم من عندك على جهازك — بلا وسم ذكاء اصطناعي.</p>'}
window.MADINDZAiLabel=aiLabelHtml;
async function quoteCard(text,format){const f=STUDIO_FORMATS[format]||STUDIO_FORMATS['4:5'];
 const quote=String(text||'').trim().slice(0,220);
 if(quote.length<3)throw studioRefuse('اكتب الاقتباس أولاً، جملة وحدة تكفي.');
 const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,f.w,f.h);g.addColorStop(0,'#14112a');
 g.addColorStop(.55,'#3b2a7a');g.addColorStop(1,'#7b2a5e');
 x.fillStyle=g;x.fillRect(0,0,f.w,f.h);
 x.fillStyle='rgba(255,255,255,.16)';x.textAlign='center';
 x.font='900 '+Math.round(f.w*.34)+'px sans-serif';x.fillText('”',f.w/2,f.h*.34);
 x.fillStyle='#fff';const words=quote.split(/\s+/);let lines=[],line='';
 x.font='800 64px sans-serif';
 for(const w of words){if(x.measureText(line+' '+w).width>f.w-180&&line){lines.push(line);line=w}else line=line?line+' '+w:w}
 if(line)lines.push(line);lines=lines.slice(0,7);
 let size=64;while(size>34&&lines.length*size*1.45>f.h*.5){size-=6}
 x.font='800 '+size+'px sans-serif';
 let y=f.h/2-(lines.length-1)*size*.72;
 for(const l of lines){x.fillText(l,f.w/2,y);y+=size*1.45}
 x.font='600 34px sans-serif';x.fillStyle='rgba(255,255,255,.82)';
 x.fillText('MADINDZ Studio · بطاقة اقتباس على جهازك',f.w/2,f.h-70);
 try{return await canvasWebp300(c)}finally{releaseCanvas(c)}}
window.MADINDZStudioFormats=STUDIO_FORMATS;
window.MADINDZStudio={enhancePhoto,montage,compress,cleanPhoto,editVideo,quoteCard};
function injectStudio(){const sheet=$('sheetStudio');if(!sheet||$('studioTools'))return;
 const d=document.createElement('div');d.id='studioTools';d.className='panel';
 d.className='panel toolForm';d.innerHTML='<p><b>Studio على جهازك</b> — بلا رفع ولا حفظ.</p>'+
 '<label data-tool-panel="studio.clean-photo">🖼️ صورة وحدة حتى 10 ميغا — خلفية نظيفة <input type="file" id="studioPhoto" accept="image/jpeg,image/png,image/webp"></label>'+
 '<label data-tool-panel="studio.auto-montage studio.video3">🎞️ مونتاج ولا فيديو من صور (حتى 8، كل وحدة حتى 5 ميغا، فيديو 9:16) <input type="file" id="studioMontage" accept="image/jpeg,image/png,image/webp" multiple></label>'+
 '<label data-tool-panel="studio.edit-video">✂️ قص فيديو 9:16 حتى 30 ميغا و15 ثانية — قص صامت (بدون موسيقى) <input type="file" id="studioVideo" accept="video/mp4,video/webm,video/quicktime"></label>'+
 '<div class="studioFormats" role="group" aria-label="مقاس النتيجة">'+
 Object.keys(STUDIO_FORMATS).map(k=>'<button type="button" data-studio-format="'+k+'" aria-pressed="'+String(k===studioFormat)+'">'+STUDIO_FORMATS[k].label+'</button>').join('')+'</div>'+
 '<label>بطاقة اقتباس — محتوى تثقيفي ولا خيري <input type="text" id="studioQuote" maxlength="220" placeholder="اكتب جملة وحدة…"></label>'+
 '<button type="button" id="studioQuoteBtn">اصنع بطاقة الاقتباس</button>'+
 '<div id="studioOut" role="status"></div>';
 sheet.insertBefore(d,sheet.querySelector('.primary'));
 let studioUrl=null;
 const out=(blob,name,opts={})=>{if(studioUrl&&studioUrl!==window.__studioPreview)URL.revokeObjectURL(studioUrl);
  const url=URL.createObjectURL(blob);studioUrl=url;
  window.__studioAiRealistic=!!opts.aiRealistic;
  $('studioOut').innerHTML='<a download="'+name+'" href="'+url+'">نزّل النتيجة</a> <button type="button" id="readyHere">جهّز النتيجة هنا</button>'+
   aiLabelHtml(!!opts.aiRealistic)+
   (opts.video?'<p class="studioNote">مونتاج صامت (بدون موسيقى) على الجهاز — زيد الصوت الرائج داخل TikTok ولا Instagram عند النشر في Poster.</p>':'');
  $('readyHere').onclick=()=>{
   const idea=ocCurrentIdea()||'منتج جديد';
   const intent=window.MADINDZAdaptive?.detect(idea)||'media';
   const toneName=window.__tone||'ودي';
   const commerce=intent==='merchant'||intent==='media';
   const whatsapp=commerce?ocExplicitWhatsApp(idea):'';
   const cap=commerce?ocLocalCaption(idea,toneName,{whatsapp})
    : {caption:window.MADINDZAdaptive?.localResult?.(idea,intent,toneName)||studioCleanSubject(idea),hashtags:'',price:'',whatsapp:''};
   const fingerprint=ocFingerprint(idea,intent,toneName);
   ocDraft={idea,intent,tone:toneName,fingerprint,blob,preview:url,hasPhoto:true,
    generated:false,...cap,when:ocBestTime(),status:'',linkNote:'',jobId:null,
    adaptive:true,localOnly:true,whatsapp,price:cap.price||''};
   window.__studioBlob=blob;window.__studioPreview=url;window.__mediaUrl=null;
   window.MADINDZAdaptive?.set(intent,idea);
   window.MADINDZAdaptive?.setResult({idea,intent,tone:toneName,fingerprint});
   prefillPosterFields();
   document.querySelector('.passbar [data-pass="chat"]')?.click();ocRender();};};
 sheet.querySelectorAll('[data-studio-format]').forEach(b=>b.onclick=()=>{
  studioFormat=b.dataset.studioFormat;
  sheet.querySelectorAll('[data-studio-format]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  toast('المقاس: '+STUDIO_FORMATS[studioFormat].label);});
 $('studioQuoteBtn').onclick=async()=>{const q=$('studioQuote').value;
  $('studioOut').textContent='⏳ نصنع بطاقة الاقتباس على جهازك…';
  try{out(await studioJob(()=>quoteCard(q,studioFormat)),'madindz-quote-'+studioFormat.replace(':','x')+'.webp');
   $('studioOut').insertAdjacentHTML('beforeend','<p>✅ بطاقة الاقتباس واجدة بمقاس '+studioFormat+' على جهازك.</p>');}
  catch(err){$('studioOut').textContent=''+(err.studioRefusal||'البطاقة ما كملتش — عاود.');}};
 $('studioPhoto').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  $('studioOut').textContent='⏳ ننظّف الخلفية على جهازك…';
  const plan=await toolPlan('studio.clean-photo',1);
  try{const r=await studioJob(()=>cleanPhoto(f,studioCleanSubject(plan?.title||ocCurrentIdea())));
   out(r.blob,'madindz-clean.webp');
   $('studioOut').insertAdjacentHTML('beforeend','<p>'+(r.cleaned
    ?'✅ الخلفية تنظّفت على جهازك (تنظيف بسيط، ماشي إزالة ذكاء).'
    :'ℹ️ الخلفية معقدة: حطينا الصورة على خلفية نظيفة بلا قصّ المنتج.')+'</p>');}
  catch(err){$('studioOut').textContent=''+(err.studioRefusal||'الصورة ما كملتش — عاود بصورة أخرى.');}};
 $('studioMontage').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;
  const tool=toolState.tool==='studio.video3'?'studio.video3':'studio.auto-montage';
  if(tool==='studio.video3'&&files.length<3){
   $('studioOut').textContent='فيديو من 3 صور يحتاج 3 صور على الأقل — اخترت '+files.length+'.';return;}
  $('studioOut').textContent='⏳ نصنع الفيديو على جهازك…';
  const plan=await toolPlan(tool,files.length);
  try{out(await studioJob(()=>montage(tool==='studio.video3'?files.slice(0,3):files,plan?.scenes)),
   tool==='studio.video3'?'madindz-video-3.webm':'madindz-montage.webm',{video:true});
   $('studioOut').insertAdjacentHTML('beforeend','<p>✅ الفيديو واجد على جهازك (حركة متصفح، ماشي توليد ذكاء).</p>');}
  catch(err){$('studioOut').textContent=''+(err.studioRefusal||'الفيديو ما كملش في هذا المتصفح.');}};
 $('studioVideo').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  $('studioOut').textContent='⏳ نقصّ الفيديو 9:16 على جهازك…';
  const plan=await toolPlan('studio.edit-video',1);
  try{out(await studioJob(()=>editVideo(f,plan)),'madindz-video-9x16.webm',{video:true});
   $('studioOut').insertAdjacentHTML('beforeend','<p>✅ تقصّ 9:16 مع ترجمة على جهازك. الصوت الأصلي ما يمرش في هذا التصدير.</p>');}
  catch(err){if(err.studioRefusal){$('studioOut').textContent=''+err.studioRefusal;return}
   $('studioOut').innerHTML='<video controls class="mediaFit" src="'+
   URL.createObjectURL(f)+'"></video><p>القص على الجهاز يحتاج MediaRecorder/captureStream — المعاينة واجدة، والتصدير يخدم في Chrome.</p>';}};}
function watchJob(id,outEl){let done=false;const out=outEl||$('posterOut');
 const finish=st=>{if(done)return;done=true;
  out.textContent=st==='cancelled'?'↩️ تلغى الطلب — ما تنشر والو.':(st==='done'||st==='published'||st==='scheduled')?'✅ كمل Poster: '+st:'ما كملش: '+st;
  toast(out.textContent)};
 try{const es=new EventSource('/api/events/'+encodeURIComponent(id));
  es.addEventListener('status',e=>{try{const d=JSON.parse(e.data);
   if(['done','published','scheduled','dead','failed','cancelled'].includes(d.status)){es.close();finish(d.status)}}catch{}});
  es.onerror=()=>{es.close();poll()};}catch{poll()}
 function poll(){let n=0;const t=setInterval(async()=>{if(done||++n>24){clearInterval(t);return}
  try{const r=await fetch('/api/jobs/'+encodeURIComponent(id)+'/status');
   const d=await r.json().catch(()=>({}));
   if(['done','published','scheduled','dead','failed','cancelled'].includes(d.status)){clearInterval(t);finish(d.status)}}catch{}},5000)}}

async function madindzApprovalToken(draft){
 const r=await fetch('/api/approval/token',{method:'POST',
  headers:{'content-type':'application/json'},body:JSON.stringify(draft)});
 const d=await r.json().catch(()=>({}));
 if(!r.ok||!d.approvalToken)throw new Error(d.error||('approval-'+r.status));
 return d.approvalToken}
window.madindzApprovalToken=madindzApprovalToken;

function injectPoster(){const sheet=$('sheetPlatform');if(!sheet||$('posterTools'))return;
 const d=document.createElement('div');d.id='posterTools';d.className='panel';
 d.className='panel toolForm posterForm';d.innerHTML='<p><b>Poster داخل MADINDZ</b> — المسودة والجدولة والطلبيات وصفحة المحل يتحفظو هنا بعد الدخول. <b>Poster بموافقتك</b> — النشر الخارجي ما هوش مربوط درك، وحتى حاجة ما تتنشر برا بلا موافقتك.</p>'+
 '<label data-tool-panel="poster.publish poster.schedule poster.orders poster.shop-page">النص <textarea id="posterCaption" rows="3" aria-describedby="posterReadyHint"></textarea></label>'+
 '<label data-tool-panel="poster.orders poster.publish">واتساب الطلبيات <input id="posterWa" inputmode="tel" autocomplete="tel" placeholder="+213…" aria-describedby="posterWaNote posterReadyHint"></label>'+
 '<p class="posterWaNote" id="posterWaNote">رقم واتساب يتحفظ على جهازك برك باش ما تعاودش تكتبو، وما يتبعث غير مع طلب النشر بموافقتك. <button type="button" id="posterWaClear">امسح الرقم من الجهاز</button></p>'+
 '<label data-tool-panel="poster.schedule poster.publish">الجدولة (اختيارية — خليها فارغة للنشر درك) <input type="datetime-local" id="posterWhen"></label>'+
 '<p id="posterModeLine">المسودة داخل MADINDZ، والنشر الخارجي ما هوش مربوط درك.</p>'+
 '<button type="button" id="posterModeBtn" disabled>النشر الحقيقي قريباً</button>'+
 '<label><input type="checkbox" id="posterApprove"> نوافق على حفظ المسودة داخل MADINDZ</label>'+
 '<p class="posterReadyHint" id="posterReadyHint" role="status" aria-live="polite"></p>'+
 '<button type="button" id="posterPublish" disabled>حضّر مسودة داخل MADINDZ</button><div id="posterOut" role="status"></div>';
 sheet.insertBefore(d,sheet.querySelector('.primary'));
 const wa=$('posterWa');
 wa.value=ocExplicitWhatsApp(ocCurrentIdea());
 wa.addEventListener('input',()=>{try{const v=wa.value.trim();
   if(v)localStorage.setItem('madindz-poster-wa',v);
   else localStorage.removeItem('madindz-poster-wa')}catch(e){}posterReady();});
 const validWa=v=>{const d=String(v||'').replace(/\D/g,'');
   return /^(?:213|00213|0)?[5-7]\d{8}$/.test(d)};
 function posterReady(){const clear=$('posterWaClear');if(clear){clear.disabled=!wa.value.trim();clear.setAttribute('aria-disabled',String(clear.disabled));}const missing=[];
   if($('posterCaption').value.trim().length<3)missing.push('اكتب نص المنشور');
   if(!validWa(wa.value))missing.push('اكتب رقم واتساب صحيح للطلبيات');
   const when=$('posterWhen').value;
   if(when&&new Date(when)<=new Date())missing.push('التاريخ فات — اختر تاريخ جديد');
   if(when&&(!(new Date(when).getTime()>Date.now()+60000)))missing.push('الجدولة لازم تكون في المستقبل ولا خليها فارغة للنشر درك');
   if(!$('posterApprove').checked)missing.push('وافق على حفظ المسودة');
   const btn=$('posterPublish');btn.disabled=missing.length>0;
   btn.setAttribute('aria-disabled',String(missing.length>0));
   $('posterReadyHint').textContent=missing.length?'للمسودة: '+missing.join('، ')+'.':'المسودة واجدة — تتحفظ داخل MADINDZ وما يتنشر والو برا.';
   return missing;}
 window.MADINDZPosterReady=posterReady;
 ['posterCaption','posterWhen','posterApprove'].forEach(id=>{
   $(id).addEventListener('input',posterReady);$(id).addEventListener('change',posterReady);});
 $('posterWaClear').onclick=()=>{wa.value='';try{localStorage.removeItem('madindz-poster-wa')}catch(e){}
   posterReady();toast('تمسح رقم واتساب من هذا الجهاز.');wa.focus();};
 prefillPosterFields();posterReady();
 const modeBtn=$('posterModeBtn'),modeLine=$('posterModeLine');
 const showMode=m=>{modeLine.textContent=m==='live'
  ?'النشر الحقيقي مفعّل بضغطتك — وكل منشور يبقى بموافقة صريحة، والرد يدوي بموافقتك.'
  :'وضع اختبار افتراضي: النشر تجريبي (dry-run) ما يتنشر والو حتى تفعّل الحقيقي.';
  modeBtn.textContent=m==='live'?'ارجع لوضع الاختبار':'فعّل النشر الحقيقي';
  modeBtn.dataset.mode=m};
 showMode('sandbox');modeBtn.disabled=true;
 modeBtn.onclick=async()=>{const next=modeBtn.dataset.mode==='live'?'sandbox':'live';
  if(next==='live'&&!confirm('تفعيل النشر الحقيقي؟ من بعد، كل منشور يبقى يحتاج موافقتك الصريحة، بصح الضغطة على «انشر بموافقتي» تولي نشرًا حقيقيًا ماشي تجربة.'))return;
  modeBtn.disabled=true;
  try{const r=await fetch('/api/poster/mode',{method:'POST',
    headers:{'content-type':'application/json'},body:JSON.stringify({mode:next})});
   const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||r.status);
   showMode(d.mode);toast(d.note||'تبدل الوضع');}
  catch(e){toast('ما تبدلش الوضع درك — بقى وضع الاختبار، عاود بعد شوية.')}
  modeBtn.disabled=false};
 $('posterPublish').onclick=async()=>{const missing=posterReady();
  if(missing.length){toast('ما زال: '+missing.join('، ')+' — ما تنشر والو.');return}
  if(!(await window.MADINDZState?.requireTruth('poster'))){
   window.MADINDZState?.saveDraft({idea:$('inp')?.value||'',caption:$('posterCaption').value});
   $('posterOut').textContent='Poster ما تفعّلش درك — المسودة محفوظة على جهازك، ما تنشر والو. تقدر تنسخ النص ولا تستعمل واتساب من بطاقة النتيجة.';
   return}
  $('posterPublish').disabled=true;
  const contract=madindzPayload('poster',{source:'poster',approvalState:'approved',
   caption:$('posterCaption').value||$('inp').value,
   scheduleAt:$('posterWhen').value||null,language:lang});
  const payload={caption:contract.caption,scheduleAt:contract.scheduleAt,
   whatsapp:$('posterWa').value||null,mediaKey:window.__mediaKey||null,mediaId:window.__mediaId||null,mediaProvider:window.__mediaProvider||null,media_url:window.__mediaUrl||null,language:contract.language,
   payloadSchema:contract.schema,payloadId:contract.id,hashtags:contract.hashtags};
  try{
   if(window.__studioBlob&&!payload.media_url&&!payload.mediaKey){
    $('posterOut').textContent='⏳ نرفع نتيجة Studio مؤقتاً بموافقتك…';
    const media=await ocUploadEphemeral(window.__studioBlob);
    Object.assign(payload,media);}
   payload.approval=true;payload.consent=true;
   const r=await fetch(payload.scheduleAt?'/api/poster/schedule':'/api/poster/prepare',{method:'POST',headers:{'content-type':'application/json','idempotency-key':contract.id},body:JSON.stringify(payload)});
   const data=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(data.error||r.status);
   if(data.record){$('posterOut').textContent='✅ تحفظت المسودة داخل MADINDZ — ما تنشر والو برا.';toast('✅ المسودة واجدة داخل MADINDZ.');return}
   if(data.sandbox){$('posterOut').textContent='🧪 وضع اختبار: تجربة ناجحة، ما تنشر والو وما تجدول والو.';
    toast('🧪 تجربة برك — ما تنشر والو.');return}
   if(data.status==='queued'&&data.jobId){$('posterOut').textContent='⏳ تحفظ الطلب، Render ينوض ويتبعث وحدو…';
    watchJob(data.jobId);return}
   if(!payload.scheduleAt&&payload.mediaId)await fetch('/api/media/delete-url',{method:'POST',headers:{'content-type':'application/json'},
     body:JSON.stringify({mediaId:payload.mediaId,published:true})});
   if(!payload.scheduleAt&&payload.mediaKey)await fetch('/api/media/delete',{method:'POST',headers:{'content-type':'application/json'},
     body:JSON.stringify({key:payload.mediaKey,published:true})});
   if(!payload.scheduleAt){window.__mediaKey=null;window.__mediaId=null;window.__mediaUrl=null;window.__studioBlob=null;}
   $('posterOut').innerHTML='✅ '+(data.scheduled?'تجدولت':'تنشرت')+(payload.whatsapp?
     ' — الطلبيات: <a target="_blank" rel="noopener" href="https://wa.me/'+payload.whatsapp.replace(/\D/g,'')+'">واتساب</a>':'');
   toast('✅ Poster كمل — والصورة المؤقتة تحذفت فوراً.');}
  catch(e){toast(/auth_required|401/.test(e.message)?'ادخل بـ Gmail أولاً باش تحفظ المسودة — بلا كلمة سر هنا.'
   :/feature_not_connected|501/.test(e.message)?'Poster ما تفعّلش درك — المسودة محفوظة هنا، ما تنشر والو.'
   :'🛍️ المسودة ما تحفظتش درك — ما تنشر والو، عاود بعد شوية.')}
  finally{$('posterApprove').checked=false;posterReady();}}};

const MADINDZStore=window.MADINDZState;
window.MADINDZStore=MADINDZStore;

const MP_TO={sheetStudio:'studio',studio:'studio',
 sheetPlatform:'poster',poster:'poster',chat:'chat'};
function mpId(){try{return 'mp-'+crypto.randomUUID()}catch(e){
 return 'mp-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)}}
function madindzPayload(to,patch={}){
 const prev=MADINDZStore.state.payload;
 const idea=String(patch.idea||document.getElementById('inp')?.value||'').trim().slice(0,500);
 const intent=patch.intent||window.MADINDZAdaptive?.detect(idea)||'general';
 const toneName=patch.tone||window.__tone||'ودي';
 const fingerprint=ocFingerprint(idea,intent,toneName);
 const draft=(typeof ocDraft!=='undefined'&&ocDraft&&ocDraft.fingerprint===fingerprint)?ocDraft:null;
 const blob=draft?.blob||null;
 const capEl=document.getElementById('posterCaption');
 const rawCaption=String(patch.caption??(capEl?.dataset.fingerprint===fingerprint?capEl.value.trim():
  (draft?.caption||'')||(prev?.fingerprint===fingerprint?prev.caption:'')||'')).slice(0,2200);
 const rawHashtags=patch.hashtags??(draft?.hashtags||(prev?.fingerprint===fingerprint?prev.hashtags||[]:[]));
 const parts=ocCaptionParts(rawCaption,rawHashtags);
 const caption=parts.caption,hashtags=ocUniqueHashtags(parts.hashtags);
 const whenRaw=patch.scheduleAt??(draft?.when?new Date(draft.when).toISOString():
  prev?.fingerprint===fingerprint?prev.scheduleAt:null);
 const when=whenRaw&&!isNaN(new Date(whenRaw))?new Date(whenRaw).toISOString():null;
 const payload={schema:'madindz-payload/1',
  id:(prev&&prev.fingerprint===fingerprint&&prev.id)||mpId(),
  to:MP_TO[to]||'chat',source:patch.source||(prev?.fingerprint===fingerprint?prev.source:'chat'),
  idea,intent,fingerprint,caption,hashtags:ocUniqueHashtags(hashtags),
  tone:toneName,
  language:patch.language||(typeof lang!=='undefined'?lang:'ar'),
  media:{kind:blob?(String(blob.type||'').startsWith('video')?'video':'image'):'none',
   ref:null,size:blob?blob.size:null,ready:!!blob},
  scheduleAt:when,
  approval:{state:patch.approvalState||'pending',token:null},
  createdAt:prev?.fingerprint===fingerprint?prev.createdAt:new Date().toISOString(),
  updatedAt:new Date().toISOString()};
 MADINDZStore.set({idea,payload});
 const draftSave={...payload,approval:{...payload.approval,token:null}};
 try{localStorage.setItem('madindz-payload-draft',JSON.stringify(draftSave))}catch(e){}
 try{window.__mpBc?.postMessage(draftSave)}catch(e){}
 return payload}
function madindzPayloadValid(p){return !!p&&p.schema==='madindz-payload/1'&&
 typeof p.id==='string'&&p.id.startsWith('mp-')&&
 ['chat','studio','poster'].includes(p.to)&&typeof p.idea==='string'&&
 typeof p.caption==='string'&&Array.isArray(p.hashtags)&&
 ['none','image','video'].includes(p.media?.kind)&&
 (p.scheduleAt===null||!isNaN(new Date(p.scheduleAt)))&&
 ['pending','approved','rejected'].includes(p.approval?.state)&&
 !('whatsapp' in p)&&!JSON.stringify(p).includes('blob:')}
window.MADINDZPayload=madindzPayload;window.MADINDZPayloadValid=madindzPayloadValid;
try{const saved=JSON.parse(localStorage.getItem('madindz-payload-draft')||'null');
 if(madindzPayloadValid(saved)&&saved.fingerprint&&
    saved.fingerprint===ocFingerprint(saved.idea,saved.intent,saved.tone))
  MADINDZStore.set({idea:saved.idea,payload:saved})}catch(e){}
try{window.__mpBc=new BroadcastChannel('madindz-payload');
 window.__mpBc.onmessage=e=>{if(madindzPayloadValid(e.data)&&e.data.fingerprint===
    ocFingerprint(e.data.idea,e.data.intent,e.data.tone)&&
    (!$('inp')?.value.trim()||$('inp').value.trim()===e.data.idea))
  MADINDZStore.set({idea:e.data.idea,payload:e.data})}}catch(e){}
window.addEventListener('storage',e=>{if(e.key!=='madindz-payload-draft')return;
 try{const p=JSON.parse(e.newValue||'null');
  if(madindzPayloadValid(p)&&p.fingerprint===ocFingerprint(p.idea,p.intent,p.tone)&&
     (!$('inp')?.value.trim()||$('inp').value.trim()===p.idea))
   MADINDZStore.set({idea:p.idea,payload:p})}catch(err){}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pass="sheetStudio"],[data-pass="sheetPlatform"]');
 if(b)madindzPayload(b.dataset.pass||b.id)},true);
let ocDraft=null;
const ocValidWhatsApp=v=>/^(?:213|00213|0)?[5-7]\d{8}$/.test(String(v||'').replace(/\D/g,''));
const ocNormalizeWhatsApp=v=>{const d=String(v||'').replace(/\D/g,'');
 return d.startsWith('00213')?d.slice(2):d.startsWith('0')?'213'+d.slice(1):d;};
const ocExplicitWhatsApp=idea=>{const m=String(idea||'').match(/(\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/);
 return m&&ocValidWhatsApp(m[0])?ocNormalizeWhatsApp(m[0]):'';};
const ocCurrentIdea=()=>{const typed=($('inp')?.value||'').trim();
 if(typed)return typed;
 const result=window.MADINDZAdaptive?.result;
 if(ocDraft&&result&&ocDraft.fingerprint===result.fingerprint)return ocDraft.idea;
 return (window.MADINDZAdaptive?.idea||MADINDZStore.state.idea||'').trim();};
const ocFingerprint=(idea,intent,toneName,files)=>window.MADINDZAdaptive?.fingerprint(idea,intent,toneName||window.__tone||'ودي',files||[]);
function ocUniqueHashtags(value){const norm=v=>String(v||'').toLocaleLowerCase('ar-DZ')
 .replace(/[\u064b-\u065f\u0670]/g,'').replace(/[إأآ]/g,'ا').replace(/ة/g,'ه')
 .replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
 const tokens=tag=>norm(tag.replace(/^#+/,'')).split('_').filter(Boolean)
  .map(w=>w.replace(/^ال(?=.{3,})/,'')).map(w=>/^جزا/.test(w)?'جزائر':w);
 const seen=new Set(),out=[],sets=[];
 for(const raw of String(Array.isArray(value)?value.join(' '):value||'').split(/\s+/)){
  const tag=raw.trim().replace(/^#+/,'#');if(!/^#[^\s#]+$/.test(tag))continue;
  const toks=tokens(tag),key=toks.join('_');
  if(!key||seen.has(key))continue;
  if(sets.some(set=>toks.every(t=>set.has(t))))continue;
  for(let i=out.length-1;i>=0;i--)if([...sets[i]].every(t=>toks.includes(t))){
   seen.delete([...sets[i]].join('_'));out.splice(i,1);sets.splice(i,1);}
  seen.add(key);out.push(tag);sets.push(new Set(toks));}
 return out.slice(0,8)}
function ocCaptionParts(caption,hashtags){
 const tags=ocUniqueHashtags([caption,hashtags].map(x=>String(x||'').match(/#[^\s#]+/g)||[]).flat());
 const body=String(caption||'').split('\n').map(line=>line.replace(/#[^\s#]+/g,'').trim())
  .filter(Boolean).join('\n').trim();
 return{caption:body,hashtags:tags.join(' '),text:body+(tags.length?'\n'+tags.join(' '):'')};}
window.MADINDZHashtags={unique:ocUniqueHashtags,parts:ocCaptionParts};
function ocClearResultState(){if(ocDraft?.preview)try{URL.revokeObjectURL(ocDraft.preview)}catch(e){}
 ocDraft=null;window.__studioBlob=null;window.__studioPreview=null;window.__studioPreviewFingerprint=null;
 window.__studioAiRealistic=false;window.__mediaUrl=null;
 const cap=$('posterCaption');if(cap){cap.value='';delete cap.dataset.fingerprint;}
 const wa=$('posterWa');if(wa)wa.value='';
 if($('ocHost'))$('ocHost').innerHTML='';renderSheetPosters();}
document.addEventListener('madindz:invalidate-result',()=>ocClearResultState());
const ocEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ocBestTime(now=new Date()){const d=new Date(now);d.setHours(19,0,0,0);
 if(now.getTime()>d.getTime()-30*60e3)d.setDate(d.getDate()+1);return d;}
function ocLocalCaption(idea,toneName,opts={}){
 const raw=String(idea||'منتجنا الجديد').replace(/\s+/g,' ').trim();
 const priceM=raw.match(/(\d[\d\s.,]*)\s*(دج|دينار|da\b)/i);
 const price=priceM?priceM[1].replace(/[\s.,]/g,'')+' دج':'';
 const places=['الجزائر العاصمة','وهران','قسنطينة','سطيف','عنابة','البليدة','تلمسان','ورقلة','بجاية','مستغانم'];
 const place=places.find(x=>raw.includes(x))||'';
 const deliveryM=raw.match(/(?:التوصيل|توصيل)\s+(?:داخل الولاية|لكل الولايات|لجميع الولايات|داخل [^،,.]+|ل[^،,.]+)/);
 const delivery=deliveryM?('التوصيل '+deliveryM[0].replace(/^(?:التوصيل|توصيل)\s+/,'').trim()):'';
 const unitM=raw.match(/(قرعة\s+(?:لتر|\d+\s*(?:لتر|مل|غ|كغ))|\d+\s*(?:لتر|مل|غ|كغ|حبة|قطعة))/);
 const unit=unitM?unitM[0].trim():'';
 let product=raw
  .replace(priceM?priceM[0]:'','')
  .replace(deliveryM?deliveryM[0]:'','')
  .replace(/(?:\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/g,' ')
  .replace(/(?:اكتبلي|اكتب لي|اكتب|جهّزلي|جهزلي|جهّز|جهز|حضّرلي|حضرلي|حضّر|حضر|ديرلي|اعمللي|اصنعلي)\s*(?:إعلان|اعلان|منشور|نص|بوستر)?\s*(?:بيع\s*)?(?:محلي\s*)?(?:واجد\s*)?(?:للنشر)?/g,' ')
  .replace(/(?:إعلان|اعلان)\s+(?:بيع\s*)?(?:محلي\s*)?(?:واجد\s*)?(?:للنشر)?/g,' ')
  .replace(/(?:عندي|حاب نبيع|نحب نبيع|نبيع|للبيع|سلعة للبيع|منتج للبيع|واجد للنشر|للنشر)/g,' ')
  .replace(place,'').replace(unit,'')
  .replace(/(^|\s)(?:في|بـ|ب)(?=\s|$)/g,' ').replace(/[،,:؛.-]+/g,' ')
  .replace(/\s+/g,' ').trim().slice(0,60)||'منتجنا الجديد';
 const words=product.split(' ').filter(w=>w.length>1);
 const compound=words.length>1?'#'+words.slice(0,2).join('_'):'';
 const tags=[compound||(words[0]?'#'+words[0]:''),
  ...(place?['#'+place.replace(/\s+/g,'_')]:[]),'#منتجات_جزائرية']
  .filter(Boolean);const uniqueTags=ocUniqueHashtags(tags).slice(0,5).join(' ');
 const open={'رسمي':'يسرّنا أن نقدّم لكم','تسويقي':'وصل الجديد','ودي':'أهلاً بيكم'}[toneName||window.__tone||'ودي']||'أهلاً بيكم';
 const lines=[open+': '+product+(unit?' — '+unit:'')+(place?' من '+place:'')+'.'];
 if(price)lines.push('السعر: '+price+'.');
 if(delivery)lines.push(delivery+'.');
 else if(place)lines.push('التوصيل داخل '+place+'.');
 const wa=ocValidWhatsApp(opts.whatsapp)?ocNormalizeWhatsApp(opts.whatsapp):'';
 if(wa)lines.push('للطلب، ابعث في واتساب: '+wa+'.');
 return{caption:lines.join('\n'),hashtags:uniqueTags,source:'local',price,place,product,unit,delivery,whatsapp:wa};}
async function ocOrchestrate(idea){
 try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),20000);
  const r=await fetch('/api/agent/orchestrate',{method:'POST',signal:ctl.signal,
   headers:{'content-type':'application/json'},
   body:JSON.stringify({text:idea,purpose:'one-click',language:lang,tone:window.__tone||'friendly',turnstile:typeof window.turnstileToken==='function'?await window.turnstileToken():''})});
  clearTimeout(t);if(!r.ok)throw new Error(r.status);
  const d=await r.json();if(!d.ok||!d.copywriter)throw new Error('orchestrate');
  MADINDZStore.set({idea,orchestration:d,studio:d.studio,
   poster:{caption:d.copywriter.caption,hashtags:d.copywriter.hashtags,
    best_time:d.copywriter.best_time}});
  return{caption:d.copywriter.caption,
   hashtags:ocUniqueHashtags(d.copywriter.hashtags||[]).join(' '),
   source:d.copywriter.source==='local-fallback-labelled'?'local':'ai',
   bestTime:d.copywriter.best_time,orchestration:d};
 }catch(e){return null}}
async function ocCaption(idea){const orch=await ocOrchestrate(idea);
 if(orch)return orch;const local=ocLocalCaption(idea);
 try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),12000);
  const r=await fetch('/api/chat',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json'},
   body:JSON.stringify({skill:'poster',persona:'general',memory:false,messages:[
    {role:'system',content:'Reply ONLY JSON {"caption":"...","hashtags":"#a #b"} in Algerian Darija, short shop post, no invented price or numbers.'},
    {role:'user',content:String(idea||'منتج جديد من صورة وحدة')}],turnstile:typeof window.turnstileToken==='function'?await window.turnstileToken():''})});
  clearTimeout(t);if(!r.ok)throw new Error(r.status);
  let text='';const raw=await r.text();
  for(const line of raw.split('\n')){if(line.startsWith('data:')){try{text+=JSON.parse(line.slice(5)).response||''}catch{}}}
  if(!text){try{text=JSON.parse(raw).reply||''}catch{}}
  const m=text.match(/\{[\s\S]*\}/);if(!m)throw new Error('no-json');
  const d=JSON.parse(m[0]);
  if(d.caption&&d.hashtags)return{caption:String(d.caption).slice(0,600),
   hashtags:ocUniqueHashtags(String(d.hashtags).slice(0,200)).join(' '),source:'ai'};
 }catch(e){}
 return local;}
async function ocUploadEphemeral(blob){
 const kind=(blob.type||'').startsWith('video/')?'video':'image';
 const presign=await fetch('/api/media/presign',{method:'POST',
  headers:{'content-type':'application/json'},
  body:JSON.stringify({consent:true,kind,type:blob.type||'image/webp',size:blob.size,turnstile:typeof window.turnstileToken==='function'?await window.turnstileToken():''})});
 if(presign.ok){const intent=await presign.json();let mediaUrl=null;
  if(intent.provider==='cloudinary'){const fd=new FormData();
   Object.entries(intent.upload.fields).forEach(([k,v])=>fd.append(k,v));
   fd.append('file',blob,'madindz.webp');
   const up=await (window.__fetchImpl||rawFetch)(intent.upload.url,{method:'POST',body:fd});
   if(!up.ok)throw new Error('media-upload-failed');
   mediaUrl=(await up.json()).secure_url;}
  else{const up=await (window.__fetchImpl||rawFetch)(intent.upload.url,{method:intent.upload.method||'PUT',
    headers:intent.upload.headers||{'content-type':'image/webp'},body:blob});
   if(!up.ok)throw new Error('media-upload-failed');}
  const cr=await fetch('/api/media/complete-url',{method:'POST',
   headers:{'content-type':'application/json'},
   body:JSON.stringify({mediaId:intent.mediaId,media_url:mediaUrl})});
  if(!cr.ok)throw new Error('media-complete-failed');
  const cd=await cr.json();
  return{media_url:cd.media_url,mediaId:cd.mediaId,mediaProvider:cd.provider};}
 const d=await presign.json().catch(()=>({}));
 if(d.error!=='media-provider-unavailable')throw new Error(d.error||'media-presign-failed');
 const r=await fetch('/api/media/temp-upload',{method:'POST',
  headers:{'content-type':'image/webp','x-transient-consent':'true','x-turnstile-token':typeof window.turnstileToken==='function'?await window.turnstileToken():''},body:blob});
 if(!r.ok){const e=await r.json().catch(()=>({}));
  throw new Error(e.error||'media-provider-unavailable');}
 const up=await r.json();return{mediaKey:up.key};}

function ocWrap(x,text,maxW){const words=String(text||'').replace(/\s+/g,' ').trim().split(' ');const lines=[];let cur='';
 for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}
 if(cur)lines.push(cur);return lines.slice(0,4);}
function ocPosterCanvas(idea,cap){const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#14112a');g.addColorStop(.55,'#3b2a7a');g.addColorStop(1,'#7b2a5e');
 x.fillStyle=g;x.fillRect(0,0,1080,1350);
 const glow=(cx,cy,r,col)=>{const rg=x.createRadialGradient(cx,cy,0,cx,cy,r);rg.addColorStop(0,col);rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;x.fillRect(cx-r,cy-r,r*2,r*2)};
 glow(920,180,520,'rgba(226,73,127,.55)');glow(140,1180,560,'rgba(11,94,215,.55)');glow(540,620,420,'rgba(123,77,219,.35)');
 x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=3;x.strokeRect(42,42,996,1266);
 const cat=studioCategory(idea+' '+(cap?.caption||''));
 x.textAlign='center';x.fillStyle='#fff';x.font='150px sans-serif';x.fillText(cat.icon,540,330);
 const price=cap?.price||(String(idea).match(/(\d[\d\s.,]*)\s*(دج|دينار|DA|DZD)/i)||[])[0]||'';
 const title=studioHeadline(cap?.product||studioCleanSubject(String(idea||'').replace(price,''))||'منتجنا الجديد').slice(0,70);
 x.font='800 84px sans-serif';let y=520;
 for(const line of ocWrap(x,title,900)){x.fillText(line,540,y);y+=104;}
 if(price){y+=26;x.font='800 72px sans-serif';const w=Math.min(760,x.measureText(price).width+120);
  x.fillStyle='#e2497f';x.beginPath();x.roundRect(540-w/2,y-78,w,116,58);x.fill();
  x.fillStyle='#fff';x.fillText(price,540,y+6);y+=110;}
 const sub=cap?.delivery?cap.delivery+' 🚚':(cap?.place?'التوصيل داخل '+cap.place+' 🚚':cat.cta);
 x.fillStyle='rgba(255,255,255,.94)';studioFitFont(x,sub,920,52,'700');
 x.fillText(sub,540,Math.max(y+70,1080));
 x.font='600 34px sans-serif';x.fillStyle='rgba(255,255,255,.78)';
 x.fillText('MADINDZ · بوستر مولّد على جهازك — تصميم، ماشي صورة منتج حقيقية',540,1268);
 return c;}
async function ocGeneratePoster(idea,cap){const c=ocPosterCanvas(idea,cap);
 try{return await canvasWebp300(c)}finally{releaseCanvas(c)}}

async function ocGenerateVideo(draft){if(!window.MediaRecorder)throw new Error('video-unsupported');
 const c=document.createElement('canvas');c.width=540;c.height=960;const x=c.getContext('2d');
 const poster=ocPosterCanvas(draft.idea,{caption:draft.caption});
 const scenes=[studioHeadline(draft.idea||''),studioCleanSubject(draft.idea||'')||'منتجنا الجديد',studioCategory(draft.idea||'').cta];
 const stream=c.captureStream(30);let mime='video/webm;codecs=vp9';
 if(!MediaRecorder.isTypeSupported(mime))mime='video/webm';
 const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2500000});const chunks=[];
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 const done=new Promise(r=>rec.onstop=()=>r(new Blob(chunks,{type:'video/webm'})));
 rec.start();const t0=performance.now(),DUR=3600;
 await new Promise(res=>{const frame=now=>{const t=Math.min(1,(now-t0)/DUR);
   const scene=Math.min(2,Math.floor(t*3)),local=(t*3)%1;
   const g=x.createLinearGradient(0,0,540,960);g.addColorStop(0,'#14112a');g.addColorStop(1,'#4a2f9e');
   x.fillStyle=g;x.fillRect(0,0,540,960);
   const scale=1.02+local*.07,w=500*scale,h=625*scale;
   x.save();x.beginPath();x.roundRect(20,60,500,625,28);x.clip();
   x.drawImage(poster,270-w/2,372-h/2,w,h);x.restore();
   x.textAlign='center';x.fillStyle='#fff';x.font='800 40px sans-serif';
   const lines=ocWrap(x,scenes[scene].slice(0,80),480);let y=790;
   for(const line of lines.slice(0,2)){x.fillText(line,270,y);y+=50;}
   x.font='600 22px sans-serif';x.fillStyle='rgba(255,255,255,.8)';
   x.fillText('MADINDZ · حركة متصفح على جهازك — ماشي توليد فيديو بالذكاء',270,922);
   if(t<1)setTimeout(()=>frame(performance.now()),33);else res();};
  frame(performance.now());});
 rec.stop();const blob=await done;if(!blob.size)throw new Error('video-empty');return blob;}
function studioCurrentFingerprint(){const idea=ocCurrentIdea();
 const intent=window.MADINDZAdaptive?.detect(idea)||'general';
 return{fingerprint:ocFingerprint(idea,intent,window.__tone||'ودي'),idea,intent}}
function sheetPosterHtml(){const idea=ocCurrentIdea();const current0=studioCurrentFingerprint();const d=ocDraft&&ocDraft.fingerprint===current0.fingerprint?ocDraft:null;
 const current=studioCurrentFingerprint();
 if(d&&d.preview)return '<b>البوستر واجد هنا</b><img alt="البوستر المولّد" src="'+d.preview+'">'+
  '<p>'+ocEsc((d.caption||'').split('\n')[0])+'</p>'+
  '<a class="ocDl" download="madindz-poster.webp" href="'+d.preview+'">⬇️ نزّل الصورة</a>'+
  '<p>بوستر مولّد على جهازك من فكرتك — تصميم، ماشي صورة منتج حقيقية. النشر بموافقتك برك.</p>';
 if(window.__studioPreview&&window.__studioPreviewFingerprint===current.fingerprint)
  return '<b>نتيجة Studio واجدة هنا</b><img alt="نتيجة Studio" src="'+window.__studioPreview+'">'+
  aiLabelHtml(!!window.__studioAiRealistic)+'<p>النشر بموافقتك برك.</p>';
 if(idea){const brief=window.MADINDZAdaptive?.localResult?.(idea,current.intent,window.__tone||'ودي')||'';
  const subject=studioCleanSubject(idea)||'فكرة جديدة';
  return '<b>موجز Studio: '+ocEsc(subject)+'</b><p>'+ocEsc(brief.split('\n').slice(0,5).join(' '))+'</p>'+
  '<p>ما تولد حتى صورة ولا فيديو بعد — اختر ملفك ولا أكمل هنا أولًا.</p>';}
 return '<b>البوستر يبان هنا</b><p>اكتب فكرة في المحادثة — النتيجة تتجهز هنا بلا سياق قديم.</p>';}
function renderSheetPosters(){['studioPosterPreview','posterPosterPreview'].forEach(id=>{
 const el=$(id);if(el)el.innerHTML=sheetPosterHtml();});}
function injectSheetPosters(){[['sheetStudio','studioPosterPreview','carryStudio'],
 ['sheetPlatform','posterPosterPreview','carryPlatform']].forEach(([sheet,id,after])=>{
  if($(id))return;const d=document.createElement('div');d.id=id;d.className='sheetPoster';
  const a=$(after);if(a)a.after(d);else $(sheet)?.prepend(d);});renderSheetPosters();}
let ocEnsuring=false;

function posterLocalWhen(d){const pad=n=>String(n).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+
  'T'+pad(d.getHours())+':'+pad(d.getMinutes());}
const ocLeaveWhenEmpty=idea=>/(?:خليه|خليها|اتركه|اتركها|خلي|اترك)\s+(?:الوقت\s+)?فارغ|بلا\s+وقت|ما\s+تحددش\s+الوقت|دون\s+تحديد\s+الوقت/i.test(String(idea||''));
function prefillPosterFields(){
 const capEl=$('posterCaption'),whenEl=$('posterWhen'),waEl=$('posterWa');
 if(!capEl&&!whenEl&&!waEl)return;
 const idea=ocCurrentIdea();
 const intent=window.MADINDZAdaptive?.detect(idea)||'general';
 const toneName=window.__tone||'ودي';
 const fingerprint=ocFingerprint(idea,intent,toneName);
 const coherent=ocDraft&&ocDraft.fingerprint===fingerprint?ocDraft:null;
 if(capEl){
  const commerceMedia=intent==='media'&&/منتج|سلعة|إعلان|اعلان|للبيع|نبيع|محل/i.test(idea);
 if(!idea||(intent!=='merchant'&&!commerceMedia)){
   if(capEl.dataset.fingerprint!==fingerprint){capEl.value='';capEl.dataset.fingerprint=fingerprint;}
  }else if(capEl.dataset.fingerprint!==fingerprint){
   const cap=coherent?.caption?coherent:ocLocalCaption(idea,toneName,{whatsapp:coherent?.whatsapp||ocExplicitWhatsApp(idea)});
   capEl.value=ocCaptionParts(cap.caption,cap.hashtags).text;
   capEl.dataset.fingerprint=fingerprint;}}
 if(whenEl){
  if(ocLeaveWhenEmpty(idea)){whenEl.value='';whenEl.dataset.fingerprint=fingerprint;whenEl.dataset.leaveEmpty='1';}
  else if(!coherent){whenEl.value='';delete whenEl.dataset.leaveEmpty;}
  else if(!whenEl.value||whenEl.dataset.fingerprint!==fingerprint){delete whenEl.dataset.leaveEmpty;
   let when=coherent.when?new Date(coherent.when):ocBestTime();
   if(when<=new Date()){when=ocBestTime();
    const hint=$('posterReadyHint');if(hint)hint.textContent='التاريخ المستعاد فات — اقترحنا تاريخ جديد، راجعو قبل التأكيد.';}
   whenEl.value=posterLocalWhen(when);whenEl.dataset.fingerprint=fingerprint;}}
 if(waEl){
  const wa=coherent?.whatsapp||ocExplicitWhatsApp(idea);
  if(waEl.dataset.fingerprint!==fingerprint){waEl.value=wa||'';waEl.dataset.fingerprint=fingerprint;}}
 window.MADINDZPosterReady?.();
}
window.MADINDZPrefillPoster=prefillPosterFields;
async function ensurePosterForIdea(){injectSheetPosters();
 const idea=ocCurrentIdea();
 const intent=window.MADINDZAdaptive?.detect(idea)||'general';
 const toneName=window.__tone||'ودي';
 if(!idea||(intent!=='merchant'&&intent!=='media')){
  if(ocDraft&&ocDraft.idea!==idea)window.MADINDZAdaptive?.invalidateResult('studio-idea-changed');
  const fp=ocFingerprint(idea,intent,toneName);
  if(window.__studioPreviewFingerprint!==fp){window.__studioPreview=null;window.__studioBlob=null;
   window.__studioPreviewFingerprint=null;window.__mediaUrl=null;}
  const quote=$('studioQuote');
  if(quote&&quote.dataset.fingerprint!==fp){quote.value=idea?studioCleanSubject(idea):'';
   quote.dataset.fingerprint=fp;}
  prefillPosterFields();renderSheetPosters();refreshLivePrev();return}
 const fingerprint=ocFingerprint(idea,intent,toneName);
 if(ocDraft&&ocDraft.fingerprint===fingerprint&&ocDraft.preview){
  prefillPosterFields();renderSheetPosters();return}
 if(ocEnsuring)return;ocEnsuring=true;
 try{const whatsapp=ocExplicitWhatsApp(idea);
  const cap=ocLocalCaption(idea,toneName,{whatsapp});
  const blob=await ocGeneratePoster(idea,cap);
  if(ocDraft?.preview)URL.revokeObjectURL(ocDraft.preview);
  ocDraft={idea,intent,tone:toneName,fingerprint,blob,preview:URL.createObjectURL(blob),
   hasPhoto:false,generated:true,...cap,when:ocBestTime(),status:'',linkNote:'',
   jobId:null,adaptive:true,localOnly:true,whatsapp,price:cap.price||''};
  window.MADINDZAdaptive?.set(intent,idea);
  window.MADINDZAdaptive?.setResult({idea,intent,tone:toneName,fingerprint});
  MADINDZStore.set({idea});window.__studioBlob=blob;window.__studioPreview=ocDraft.preview;
  window.__studioPreviewFingerprint=fingerprint;window.__studioAiRealistic=false;
  prefillPosterFields();renderSheetPosters();
 }catch(e){prefillPosterFields();renderSheetPosters()}finally{ocEnsuring=false}}
window.__madindzSheetOpened=id=>{if(id==='sheetStudio'||id==='sheetPlatform')ensurePosterForIdea();};
function ocSimulationHtml(d){
 const when=d.when.toLocaleString(lang==='fr'?'fr-DZ':lang==='en'?'en-GB':'ar-DZ',
  {weekday:'long',hour:'2-digit',minute:'2-digit'});
 const expired=d.when&&new Date(d.when)<=new Date();
 const posterLive=!expired&&window.MADINDZState?.features?.poster==='live';
 const truthLine=expired?'التاريخ فات — الجدولة معطّلة حتى تختار تاريخ جديد.':posterLive?'Poster مربوط — الجدولة تخرج غير بعد تأكيدك هنا.'
  :'Poster الخارجي ما هوش مربوط درك — المسار المحلي خدام: احفظ المسودة، انسخ، ولا نزّل'+(ocValidWhatsApp(d.whatsapp)?'، وواتساب بضغطتك.':'.');
 return '<div class="simulationCard" id="ocSimulation" hidden role="group" aria-label="محاكاة قبل الإجراء الخارجي">'+
  '<b>قبل ما يخرج والو</b><dl>'+
  '<div><dt>يخرج</dt><dd>الصورة والنص اللي راجعتهم، والوقت المقترح: '+ocEsc(when)+'</dd></div>'+
  '<div><dt>لوين</dt><dd>Poster بعد تأكيدك؛ واتساب غير إذا ضغطت زر واتساب وحدو</dd></div>'+
  '<div><dt>وقتاش</dt><dd>الجدولة المقترحة برك، ماشي نشر فوري بلا تأكيد</dd></div>'+
  '<div><dt>ما يخرجش</dt><dd>الصورة الأصلية، الذاكرة، الأسرار، ولا أي ملف آخر</dd></div>'+
  '<div><dt>الحالة</dt><dd>'+ocEsc(truthLine)+'</dd></div></dl>'+
  '<div class="ocActions">'+(posterLive
   ?'<button type="button" class="ocApprove" id="ocApprove">أكّد الجدولة</button>'
   :'<button type="button" class="ocApprove" id="ocSaveLocal">احفظ مسودة محلية</button>')+
  '<button type="button" class="ocUndo" id="ocSimCopy">انسخ النص</button>'+
  (d.preview?'<a class="ocDl" download="madindz-poster.webp" href="'+d.preview+'">نزّل الصورة</a>':'')+
  (ocValidWhatsApp(d.whatsapp)?'<button type="button" class="ocUndo" id="ocWhatsApp">افتح واتساب</button>':'')+
  '<button type="button" class="ocUndo" id="ocSimCancel">رجوع</button></div></div>';}
function ocBindSimulation(){const approve=$('ocApprove');if(approve)approve.onclick=ocApprove;
 const wa=$('ocWhatsApp');if(wa)wa.onclick=ocWhatsAppOpen;
 const save=$('ocSaveLocal');if(save)save.onclick=()=>{if(!ocDraft)return;
  const parts=ocCaptionParts($('ocCaption')?.value||ocDraft.caption,ocDraft.hashtags);
  ocDraft.caption=parts.caption;ocDraft.hashtags=parts.hashtags;
  window.MADINDZState?.saveDraft({idea:ocDraft.idea,text:ocDraft.idea,surface:ocDraft.intent,
   intent:ocDraft.intent,fingerprint:ocDraft.fingerprint,caption:parts.text,resultText:parts.text,hashtags:parts.hashtags,
   price:ocDraft.price||'',tone:ocDraft.tone,imageBlob:ocDraft.blob||null});
  const st=$('ocStatus');if(st)st.textContent='تحفظت مسودة محلية على جهازك — ما خرج والو.';
  save.textContent='تحفظت محليًا';};
 const copy=$('ocSimCopy');if(copy)copy.onclick=()=>copyText($('ocCaption')?.value||'');
 const cancel=$('ocSimCancel');if(cancel)cancel.onclick=()=>{$('ocSimulation').hidden=true;$('ocReview')?.focus({preventScroll:true});};}
function ocWhatsAppOpen(){
  if(!ocValidWhatsApp($('ocWa').value)){$('ocStatus').textContent='اكتب رقم واتساب صحيح أولاً — ما خرج والو.';$('ocWa').focus();return}
  const wa=ocNormalizeWhatsApp($('ocWa').value);
  ocDraft.whatsapp=wa;try{localStorage.setItem('madindz-poster-wa',wa)}catch(e){}
  window.open('https://wa.me/'+wa+'?text='+encodeURIComponent($('ocCaption').value),'_blank','noopener');}
function ocRender(scroll=true){const host=(ocDraft?.adaptive&&$('adaptiveSurface'))||$('ocHost');
 if(!host||!ocDraft)return;
 if(!window.MADINDZAdaptive?.resultMatches(ocDraft,ocCurrentIdea(),window.MADINDZAdaptive.mode,ocDraft.tone)){
  window.MADINDZAdaptive?.invalidateResult('render-mismatch');return}
 const d=ocDraft,when=d.when.toLocaleString(lang==='fr'?'fr-DZ':lang==='en'?'en-GB':'ar-DZ',
  {weekday:'long',hour:'2-digit',minute:'2-digit'});
 if(d.adaptive){host.hidden=false;host.dataset.resultReady='1';}
 const localBadge=d.localOnly
  ?'<span class="localBadge">معالجة محلية على جهازك</span>'
  :(d.hasPhoto||d.generated?'<span class="localBadge">الصورة على جهازك</span>':'');
 const resultTitle=d.intent==='media'?'إبداع · تجارة':'تجارة حية';
 host.innerHTML='<div class="ocCard adaptiveResult" id="ocCard" data-result-intent="'+d.intent+'" data-fingerprint="'+ocEsc(d.fingerprint||'')+'">'+
   '<div class="adaptiveTop"><b>'+resultTitle+' — النتيجة واجدة</b><span class="contextChip" data-context-chip data-result-intent="'+d.intent+'" data-intent="'+d.intent+'">'+window.MADINDZAdaptive.intentLabel(d.intent)+'</span><span>'+localBadge+' <button type="button" class="adaptiveReset" id="ocGeneral">رجوع عام</button></span></div>'+
  (d.preview?'<img alt="نتيجة السلعة" src="'+d.preview+'">':'')+
  '<textarea id="ocCaption" aria-label="نص العرض والهاشتاغ">'+ocEsc(ocCaptionParts(d.caption,d.hashtags).text)+'</textarea>'+
  (window.MADINDZAdaptive?.contextBarHtml()||'')+
  '<label class="ocWaLabel">السعر (اختياري)<input id="ocPrice" inputmode="decimal" value="'+ocEsc(d.price||'')+'" placeholder="مثال: 1500 دج"></label>'+
  '<label class="ocWaLabel">واتساب الطلبيات<input id="ocWa" inputmode="tel" autocomplete="tel" dir="ltr" value="'+ocEsc(d.whatsapp||'')+'" placeholder="+213..."></label>'+
  '<p class="ocMeta">مسودة على جهازك برك · تتمسح وحدها بعد 24 ساعة · <button type="button" id="ocDraftDelete">امسح المسودة</button></p>'+
  '<div class="ocMeta">وقت مقترح: '+ocEsc(when)+
  (d.generated?' · تصميم مولّد على جهازك، ماشي صورة منتج حقيقية.':'')+
  (d.linkNote?' · '+ocEsc(d.linkNote):'')+'</div>'+
  '<div class="ocStatus" id="ocStatus" role="status">'+ocEsc(d.status||'')+'</div>'+
  '<div class="ocActions"><button type="button" class="ocApprove" id="ocReview">راجع قبل النشر</button>'+
  '<a class="ocDl" id="ocDownload" download="madindz-poster.webp" href="'+(d.preview||'#')+'">نزّل الصورة</a>'+
  '<button type="button" class="ocUndo" id="ocCopy">انسخ النص</button>'+
  '<button type="button" class="ocUndo" id="ocVideo">فيديو 9:16</button>'+
  '<button type="button" class="ocUndo" id="ocUndo">تراجع</button></div>'+
  ocSimulationHtml(d)+
  '<div class="ocStatus" id="ocMediaStatus" role="status"></div></div>';
 if(scroll)requestAnimationFrame(()=>host.scrollIntoView({behavior:'smooth',block:'nearest'}));
 renderSheetPosters();
 window.MADINDZAdaptive?.bindContextControls(host);
 $('ocUndo').onclick=ocUndo;
 $('ocGeneral').onclick=()=>{const idea=ocDraft.idea;if($('inp'))$('inp').value=idea;window.MADINDZSyncComposer?.();window.MADINDZAdaptive?.set('general',idea);$('inp')?.focus();};
 $('ocCopy').onclick=()=>window.copyText?copyText($('ocCaption').value):navigator.clipboard?.writeText($('ocCaption').value);
 $('ocReview').onclick=async()=>{await window.MADINDZState?.refreshTruth(true);
  const old=$('ocSimulation');if(old)old.outerHTML=ocSimulationHtml(ocDraft);
  ocBindSimulation();
  const sim=$('ocSimulation');sim.hidden=false;
  sim.scrollIntoView({behavior:'smooth',block:'nearest'});$('ocApprove').focus({preventScroll:true});};
 ocBindSimulation();
 $('ocWa').addEventListener('input',e=>{ocDraft.whatsapp=e.target.value.trim();
  const btn=$('ocWhatsApp');if(btn){btn.disabled=!ocValidWhatsApp(ocDraft.whatsapp);
   btn.setAttribute('aria-disabled',String(btn.disabled));}
  if($('posterWa')){$('posterWa').value=ocDraft.whatsapp;
   $('posterWa').dataset.fingerprint=ocDraft.fingerprint;}});
 const saveOcDraft=()=>window.MADINDZState?.saveDraft({idea:ocDraft.idea,text:ocDraft.idea,surface:ocDraft.intent,intent:ocDraft.intent,fingerprint:ocDraft.fingerprint,
  caption:ocCaptionParts($('ocCaption').value,ocDraft.hashtags).text,resultText:ocCaptionParts($('ocCaption').value,ocDraft.hashtags).text,hashtags:ocDraft.hashtags,price:$('ocPrice')?.value||'',tone:ocDraft.tone,
  imageBlob:ocDraft.blob||null});
 $('ocCaption').addEventListener('input',e=>{const parts=ocCaptionParts(e.target.value,'');
  ocDraft.caption=parts.caption;ocDraft.hashtags=parts.hashtags;
  if($('posterCaption')){$('posterCaption').value=e.target.value;
   $('posterCaption').dataset.fingerprint=ocDraft.fingerprint;}saveOcDraft();});
 let priceTimer=0;
 $('ocPrice')?.addEventListener('input',e=>{ocDraft.price=e.target.value.trim();
  const cap=ocLocalCaption(ocDraft.idea,ocDraft.tone,{whatsapp:ocDraft.whatsapp});
  if(ocDraft.price)cap.caption=cap.caption.replace(/السعر: [^.]+\./,'السعر: '+ocDraft.price+'.')+
   (cap.caption.includes('السعر:')?'':'\nالسعر: '+ocDraft.price+'.');
  ocDraft.caption=cap.caption;ocDraft.hashtags=cap.hashtags;
  $('ocCaption').value=ocCaptionParts(cap.caption,cap.hashtags).text;
  if($('posterCaption')){$('posterCaption').value=$('ocCaption').value;
   $('posterCaption').dataset.fingerprint=ocDraft.fingerprint;}
  saveOcDraft();
  clearTimeout(priceTimer);priceTimer=setTimeout(async()=>{
   if(!ocDraft?.generated)return;
   try{const blob=await ocGeneratePoster(ocDraft.idea,{...cap,price:ocDraft.price});
    if(ocDraft.preview)URL.revokeObjectURL(ocDraft.preview);
    ocDraft.blob=blob;ocDraft.preview=URL.createObjectURL(blob);
    const img=document.querySelector('#ocCard img');if(img)img.src=ocDraft.preview;
    const dl=$('ocDownload');if(dl)dl.href=ocDraft.preview;renderSheetPosters();}catch(err){}},350)});
 $('ocDraftDelete').onclick=async()=>{await window.MADINDZState?.clearDraft();
  window.MADINDZAdaptive?.invalidateResult('draft-cleared');
  window.MADINDZAdaptive?.set(window.MADINDZAdaptive.mode,ocDraft?.idea||'');};
 saveOcDraft();
 $('ocVideo').onclick=async e=>{const b=e.currentTarget,st=$('ocMediaStatus');
  b.disabled=true;st.textContent='نصنع فيديو 9:16 على جهازك…';
  try{const blob=await ocGenerateVideo(ocDraft);const url=URL.createObjectURL(blob);
   st.innerHTML='الفيديو واجد: <a download="madindz-video-9x16.webm" href="'+url+'">نزّل الفيديو 9:16</a>';
   ocDraft.videoBlob=blob;}
  catch(err){st.textContent='الفيديو ما كملش في هذا المتصفح — الصورة باقية وتقدر تنزّلها.';}
  b.disabled=false;};}
document.addEventListener('madindz:tone',async e=>{
 if(!ocDraft||!$('ocCaption'))return;
 if(ocDraft.idea!==ocCurrentIdea())return;
 const cap=ocLocalCaption(ocDraft.idea,e.detail.tone,{whatsapp:ocDraft.whatsapp});
 ocDraft.caption=cap.caption;ocDraft.hashtags=cap.hashtags;ocDraft.tone=e.detail.tone;
 ocDraft.fingerprint=ocFingerprint(ocDraft.idea,ocDraft.intent,e.detail.tone);
 window.MADINDZAdaptive?.setResult({idea:ocDraft.idea,intent:ocDraft.intent,
  tone:e.detail.tone,fingerprint:ocDraft.fingerprint});
 window.__madindzToneRegenerated=true;
 $('ocCaption').value=ocCaptionParts(cap.caption,cap.hashtags).text;
 const card=$('ocCard');if(card)card.dataset.fingerprint=ocDraft.fingerprint;
 if($('posterCaption')){$('posterCaption').value=$('ocCaption').value;
  $('posterCaption').dataset.fingerprint=ocDraft.fingerprint;}
 if(ocDraft.generated){try{const blob=await ocGeneratePoster(ocDraft.idea,cap);
   if(ocDraft.preview)URL.revokeObjectURL(ocDraft.preview);
   ocDraft.blob=blob;ocDraft.preview=URL.createObjectURL(blob);
   const img=document.querySelector('#ocCard img');if(img)img.src=ocDraft.preview;
   const dl=$('ocDownload');if(dl)dl.href=ocDraft.preview;renderSheetPosters();}catch(err){}}});
async function adaptivePipeline(input={}){
 const idea=String(input.idea||$('inp')?.value||'').trim();
 const files=[...(input.files||[])];
 const file=input.file||files.find(f=>f.type&&f.type.startsWith('image/'))||null;
 const intent=window.MADINDZAdaptive?.detect(idea,files)||'general';
 window.MADINDZAdaptive?.set(intent,idea);
 if(!input.force&&!window.MADINDZAdaptive?.isPipeline(idea,files)){
  return null;}
 if(intent!=='merchant'&&intent!=='media')window.MADINDZAdaptive?.set('merchant',idea);
 const host=$('adaptiveSurface')||$('ocHost');
 const toneName=window.__tone||'ودي';
 const fingerprint=ocFingerprint(idea,intent,toneName,files);
 if(host){host.hidden=false;delete host.dataset.resultReady;
  host.innerHTML='<article class="adaptiveCard"><div class="adaptiveTop"><b>'+(intent==='media'?'إبداع · تجارة':'تجارة حية')+'</b><span class="contextChip" data-context-chip data-intent="'+intent+'">'+window.MADINDZAdaptive.intentLabel(intent)+'</span><span class="localBadge">معالجة محلية على جهازك</span></div><p class="adaptiveIdea">نجهّز النتيجة هنا…</p></article>';
  window.MADINDZAdaptive?.syncContextChip();}
 try{
  let blob=null,preview=null,generated=false;
  const whatsapp=ocExplicitWhatsApp(idea);
  const cap=ocLocalCaption(idea,toneName,{whatsapp});
  try{
   if(file){blob=await enhancePhoto(file,idea);preview=URL.createObjectURL(blob);}
   else{blob=await ocGeneratePoster(idea,cap);preview=URL.createObjectURL(blob);generated=true;}
  }catch(mediaErr){blob=null;preview=null;generated=false;
   cap.linkNote='الصورة ما تولدتش في هذا المتصفح — النص واجد وتقدر تراجعو.';}
  if(ocCurrentIdea()!==idea||window.MADINDZAdaptive.mode!==intent){
   if(preview)URL.revokeObjectURL(preview);return null;}
  if(ocDraft?.preview&&ocDraft.preview!==preview)URL.revokeObjectURL(ocDraft.preview);
  ocDraft={idea,intent,tone:toneName,fingerprint,blob,preview,hasPhoto:!!file,generated,
   ...cap,when:ocBestTime(),status:'النتيجة واجدة هنا — ما خرج والو.',linkNote:cap.linkNote||'',jobId:null,adaptive:true,
   localOnly:true,whatsapp,price:cap.price||''};
  window.MADINDZAdaptive?.setResult({idea,intent,tone:toneName,fingerprint});
  MADINDZStore.set({idea,studio:{action:file?'enhance':'poster',aspect:'4:5',local:true},
   poster:{caption:cap.caption,hashtags:cap.hashtags,best_time:ocDraft.when.toISOString()}});
  window.__studioBlob=blob;window.__mediaUrl=null;
  if($('posterCaption')){$('posterCaption').value=ocCaptionParts(cap.caption,cap.hashtags).text;
   $('posterCaption').dataset.fingerprint=fingerprint;}
  if($('posterWa')){$('posterWa').value=whatsapp||'';
   $('posterWa').dataset.fingerprint=fingerprint;}
  prefillPosterFields();
  window.MADINDZState?.saveDraft({idea,text:idea,surface:intent,intent,fingerprint,
   caption:ocCaptionParts(cap.caption,cap.hashtags).text,resultText:ocCaptionParts(cap.caption,cap.hashtags).text,hashtags:cap.hashtags,price:cap.price||'',tone:toneName,imageBlob:blob});
  ocRender();
  return ocDraft;
 }catch(e){
  if(host)host.innerHTML='<article class="adaptiveCard"><b>ما كملتش النتيجة</b><p class="adaptiveIdea">فكرتك محفوظة هنا، وما خرج والو. عاود بصورة أخرى ولا اكتب السلعة.</p><div class="adaptiveActions"><button type="button" class="adaptivePrimary" id="adaptiveRetry">عاود</button></div></article>';
  const retry=$('adaptiveRetry');if(retry)retry.onclick=()=>adaptivePipeline({idea,files});
  return null;}}
window.MADINDZPipeline={start:adaptivePipeline,get draft(){return ocDraft}};
window.MADINDZState?.loadDraft().then(rec=>{
 if(!rec||(!rec.caption&&!rec.image)){
  try{const mirror=JSON.parse(localStorage.getItem('madindz-draft-sync-v1')||'null');
   if(mirror&&mirror.expiresAt>Date.now()&&(mirror.caption||mirror.resultText))
    rec={...mirror,caption:mirror.caption||mirror.resultText};}catch(e){}}
 if(!rec||ocDraft||(!rec.caption&&!rec.image))return;
 const idea=rec.idea||rec.text||'';
 const typed=($('inp')?.value||'').trim();if(typed&&typed!==idea)return;
 const intent=window.MADINDZAdaptive?.detect(idea)||'general';
 if(intent!=='merchant'&&intent!=='media')return;
 const toneName=rec.tone||window.__tone||'ودي';
 const fingerprint=ocFingerprint(idea,intent,toneName);
 if(rec.fingerprint&&rec.fingerprint!==fingerprint)return;
 ocDraft={idea,intent,tone:toneName,fingerprint,blob:rec.image||null,
  preview:rec.image?URL.createObjectURL(rec.image):null,hasPhoto:!!rec.image,
  generated:false,...ocCaptionParts(rec.caption||'',rec.hashtags||''),price:rec.price||'',
  when:ocBestTime(),status:'رجعت مسودتك من هذا الجهاز — ما تنشر والو.',
  linkNote:'',jobId:null,adaptive:true,localOnly:true,
  whatsapp:ocExplicitWhatsApp(idea)};
 window.MADINDZAdaptive?.set(intent,idea);
 window.MADINDZAdaptive?.setResult({idea,intent,tone:toneName,fingerprint});
 ocRender(false);
}).catch(()=>{});
async function ocStart(file){const idea=($('inp').value||'').trim();
 const intent=window.MADINDZAdaptive?.detect(idea,file?[file]:[])||'general';
 window.MADINDZAdaptive?.set(intent,idea);
 if(!window.MADINDZAdaptive?.isPipeline(idea,file?[file]:[])){
  toast('هذي ماشي سلعة للبيع — النتيجة تبقى في سياقها، بلا إعلان بيع.');return}
 const host=$('ocHost');host.innerHTML='<div class="ocCard"><b>⏳ وان-كليك يخدم…</b><span class="ocMeta">تحسين + كابشن + هاشتاغ + وقت مقترح، بلا ما تكتب والو.</span></div>';
 host.scrollIntoView({behavior:'smooth',block:'center'});
 try{let blob=null,preview=null,generated=false;
  if(file){blob=await enhancePhoto(file,idea);preview=URL.createObjectURL(blob);}
  const cap=await ocCaption(idea||file?.name?.replace(/\.[^.]+$/,'')||'منتج جديد');
  if(!file){blob=await ocGeneratePoster(idea,cap);preview=URL.createObjectURL(blob);generated=true;}
  if(ocDraft?.preview&&ocDraft.preview!==preview)URL.revokeObjectURL(ocDraft.preview);
  const toneName=window.__tone||'ودي';
  const fingerprint=ocFingerprint(idea,intent,toneName,file?[file]:[]);
  ocDraft={idea,intent,tone:toneName,fingerprint,blob,preview,hasPhoto:!!file,
   generated,...cap,when:cap.bestTime?new Date(cap.bestTime):ocBestTime(),
   status:'',linkNote:'',jobId:null,adaptive:true,localOnly:true,
   whatsapp:ocExplicitWhatsApp(idea),price:cap.price||''};
  window.MADINDZAdaptive?.setResult({idea,intent,tone:toneName,fingerprint});

  const orch=cap.orchestration;
  if(orch){const so=$('studioOut');
   if(so)so.innerHTML='<p>🎬 Studio واجد: '+ocEsc(orch.studio?.action||'enhance')+
    ' · '+ocEsc(orch.studio?.aspect||'9:16')+' — المعالجة على جهازك.</p>';
   if($('posterCaption'))$('posterCaption').value=ocCaptionParts(cap.caption,cap.hashtags).text;
   if($('posterWhen')){const w=ocDraft.when,pad=n=>String(n).padStart(2,'0');
    $('posterWhen').value=w.getFullYear()+'-'+pad(w.getMonth()+1)+'-'+pad(w.getDate())+
     'T'+pad(w.getHours())+':'+pad(w.getMinutes());}}
  prefillPosterFields();
  window.MADINDZState?.saveDraft({idea:ocDraft?.idea||'',text:ocDraft?.idea||'',surface:ocDraft?.intent,intent:ocDraft?.intent,fingerprint:ocDraft?.fingerprint,caption:ocDraft?.caption||'',price:ocDraft?.price||'',tone:ocDraft?.tone,imageBlob:ocDraft?.blob||null});
  ocRender();}
 catch(e){host.innerHTML='<div class="ocCard"><b>ما كملش وان-كليك</b><span class="ocMeta">عاود بصورة أخرى ولا اكتب فكرة في سطر واحد. ما تنشر والو.</span></div>';}}
async function ocApprove(){if(!ocDraft)return;const btn=$('ocApprove'),st=$('ocStatus');
 if(ocDraft.when&&new Date(ocDraft.when)<=new Date()){
  ocDraft.when=ocBestTime();st.textContent='التاريخ فات — اقترحنا تاريخ جديد، راجع المحاكاة وعاود أكّد.';return}
 if(!(await window.MADINDZState?.requireTruth('poster'))){
  st.textContent='Poster ما هوش مربوط درك — ما تجدول والو. المسودة محفوظة على جهازك، والبدائل: نسخ، تنزيل، واتساب.';
  return}
 btn.disabled=true;st.textContent='نجهّز الجدولة بعد تأكيدك…';
 const caption=$('ocCaption').value.trim();
 try{let media={};
  if(ocDraft.blob){st.textContent='نرفع الصورة مؤقتاً بعد تأكيدك…';
   try{media=await ocUploadEphemeral(ocDraft.blob);}
   catch(e){st.innerHTML='الرفع ما كملش درك — الصورة بقات على جهازك وما تجدول والو. '+
    '<button type="button" id="ocTextOnly">جدول بلا صورة</button>';
    btn.disabled=false;
    $('ocTextOnly').onclick=()=>{ocDraft.blob=null;ocDraft.hasPhoto=false;ocApprove();};
    return;}}
  const payload={caption,scheduleAt:ocDraft.when.toISOString(),
   language:lang,source:'madindz-oneclick',...media};
  payload.approvalToken=await madindzApprovalToken(payload);
  const r=await fetch('/api/poster/dispatch',{method:'POST',
   headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(data.error||('poster-'+r.status));
  ocDraft.jobId=data.jobId||data.id||null;MADINDZStore.set({job:{id:ocDraft.jobId,status:data.status||'scheduled'}});
  window.MADINDZState?.saveDraft({idea:ocDraft?.idea||'',text:ocDraft?.idea||'',surface:ocDraft?.intent,intent:ocDraft?.intent,fingerprint:ocDraft?.fingerprint,caption:ocDraft?.caption||'',price:ocDraft?.price||'',tone:ocDraft?.tone,imageBlob:ocDraft?.blob||null});
  if(data.sandbox){st.textContent='🧪 وضع اختبار: تجربة ناجحة، ما تجدول والو. فعّل النشر الحقيقي من Poster باش تنشر.';
   btn.disabled=false;btn.textContent='🧪 تجربة برك';return}
  if(data.status==='queued'&&ocDraft.jobId){
   st.textContent='⏳ تحفظ الطلب في الطابور — Render ينوض ويتبعث وحدو. تقدر تتراجع قبل ما يتبعث.';
   $('ocUndo').textContent='↩️ إلغاء الطلب';
   watchJob(ocDraft.jobId,st);btn.textContent='⏳ في الطابور';return;}
  st.textContent='✅ تجدولت بموافقتك — الحالة: '+(data.status||'scheduled');
  btn.textContent='✅ تجدولت';$('ocUndo').textContent='↩️ تراجع';
  toast('✅ وان-كليك كمل: تجدولت بموافقتك.');}
 catch(e){btn.disabled=false;
  st.textContent=/not-configured/.test(e.message)
   ?'النشر مزال ما تربطش من جهة الموقع — ما تجدول والو، والمسودة بقات عندك.'
   :'ما تجدولش درك — ما تنشر والو، عاود ولا تراجع.';}}
async function ocUndo(){if(ocDraft?.jobId){const st=$('ocStatus');
  try{const r=await fetch('/api/jobs/'+encodeURIComponent(ocDraft.jobId),{method:'DELETE'});
   const d=await r.json().catch(()=>({}));
   if(r.ok){st.textContent='↩️ تلغى الطلب قبل ما يتبعث — ما تنشر والو.';
    $('ocApprove').disabled=true;$('ocApprove').textContent='↩️ تلغى';
    window.MADINDZState?.clearDraft();return;}
   st.textContent='ما قدرناش نلغيو من هنا درك — عاود من Poster.';return;}
  catch(e){st.textContent='الإلغاء ما وصلش — عاود.';return;}}
 const idea=ocDraft?.idea||ocCurrentIdea();
 window.MADINDZAdaptive?.invalidateResult('undo');
 window.MADINDZState?.clearDraft();
 const adaptive=$('adaptiveSurface');if(adaptive){adaptive.innerHTML='';adaptive.hidden=true;}
 window.MADINDZAdaptive?.set('general',idea);toast('تراجعت — ما تنشر والو.');}
function injectOneClick(){if(!$('oneClick')||$('ocHost'))return;
 const host=document.createElement('div');host.id='ocHost';
 $('oneClick').after(host);
 $('ocStart').onclick=()=>{if(($('inp').value||'').trim())ocStart(null);
  else $('ocFile').click();};
 $('ocFile').addEventListener('change',e=>{const f=e.target.files[0];
  e.target.value='';if(f)ocStart(f);});}
window.MADINDZOneClick={bestTime:ocBestTime,localCaption:ocLocalCaption,generatePoster:ocGeneratePoster,generateVideo:ocGenerateVideo,pipeline:adaptivePipeline,
 get draft(){return ocDraft}};

const TOASTS={
fr:{'تنسخ الرد.':'Réponse copiée.','ما قدرناش ننسخو درك.':'Copie impossible pour l’instant.','اكتب فكرة في سطر واحد ولا ارفع ملف، ومن بعد ابعث.':'Écris une idée en une ligne ou envoie un fichier, puis envoie.','استنى حتى يكمل الرد، ولا وقّفو بزر ⏹.':'Attends la fin de la réponse, ou arrête-la avec ⏹.','اكتب حاجة ولا ارفع ملف قبل ما تبعث.':'Écris quelque chose ou envoie un fichier avant d’envoyer.','محادثة جديدة — القديمة تمسحت من هذا الجهاز.':'Nouvelle discussion — l’ancienne est effacée de cet appareil.','راك في Studio — فكرتك معاك، والمحادثة تستنى تحت.':'Tu es dans Studio — ton idée te suit, le chat attend dessous.','راك في Poster — فكرتك معاك، والنشر بموافقتك.':'Tu es dans Poster — ton idée te suit, publication avec ton accord.','الإعدادات — كل تبديل يخدم الأماكن كامل.':'Réglages — chaque changement sert tous les lieux.','الخط كبر في المحادثة.':'Texte agrandi dans le chat.','الخط رجع عادي.':'Texte revenu à la normale.','التحسين التلقائي خدام قبل النتيجة.':'Amélioration automatique active avant le résultat.','التحسين موقوف — تشوف صياغتك كما هي.':'Amélioration arrêtée — ta formulation telle quelle.','الفكرة تمر معاك بين الأماكن.':'Ton idée te suit entre les lieux.','التمرير موقوف — كل مكان وحدو.':'Passage arrêté — chaque lieu séparé.','الذاكرة تحتاج موافقتك أولاً — جاوب في المحادثة.':'La mémoire a besoin de ton accord — réponds dans le chat.','الذاكرة خدامة: نص برك، وبموافقتك.':'Mémoire active : texte uniquement, avec ton accord.','الذاكرة موقوفة — ما يتحفظ والو.':'Mémoire arrêtée — rien n’est gardé.','الموافقة قبل الحفظ قاعدة ثابتة — ما تتنحاش.':'Accord avant sauvegarde : règle fixe.','بدا تنزيل madindz-data.json — شوف تنزيلات جهازك.':'Téléchargement de madindz-data.json commencé.','تلغى المسح — ما تمسح والو.':'Effacement annulé — rien n’a été effacé.','اضغط مرة أخرى في 10 ثواني للتأكيد.':'Appuie encore dans 10 secondes pour effacer définitivement.','تمسحت الذاكرة والمحادثة — والذاكرة ولات موقوفة.':'Mémoire et chat effacés — mémoire arrêtée.','سلام! رجعنا للمحادثة — القلب هنا.':'Bonjour ! Retour au chat — le cœur est ici.','سلام! اكتب فكرتك في سطر واحد، وأنا نكمّل معاك.':'Bonjour ! Écris ton idée en une ligne, je continue avec toi.','4 ملفات في رسالة وحدة يكفي — ابعث هذو أولاً.':'4 fichiers par message suffisent — envoie ceux-ci d’abord.','تزاد في المحادثة — الصورة تتحلل في الرسالة برك، والذاكرة ما تحفظ لا صور لا فيديوهات.':'Ajouté au chat — image analysée dans ce message seulement, mémoire sans images ni vidéos.','الكتابة بالصوت ما تخدمش في هذا المتصفح — جرّب Chrome، ولا اكتب بيدك.':'Voix indisponible dans ce navigateur — essaie Chrome ou écris.','الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان في المتصفح وعاود.':'Micro : autorise-le depuis le cadenas du navigateur.','الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان وعاود.':'Micro : autorise-le depuis le cadenas.','ما سمعتكش مليح، قرّب من الميكروفون وعاود جرّب.':'Je t’ai mal entendu, rapproche-toi du micro.','ما سمعتكش مليح، قرّب وعاود.':'Je t’ai mal entendu, rapproche-toi.','راني نسمعك… تكلّم بالدارجة، واضغط مرة أخرى باش توقف.':'Je t’écoute… parle, appuie encore pour arrêter.','راني نسمعك… تكلّم.':'Je t’écoute… parle.','راني نسمعك… اضغط مرة أخرى باش توقف.':'Je t’écoute… appuie encore pour arrêter.','ما قدرناش نشغّلو الميكروفون، عاود جرّب.':'Micro impossible à démarrer, réessaie.','ما قدرناش نشغّلو الميكروفون.':'Micro impossible à démarrer.','الصوت ما يخدمش في هذا المتصفح — اكتب بيدك.':'Voix indisponible ici — écris à la main.','نحوّل صوتك لنص…':'Je transforme ta voix en texte…','ولّى صوتك نص — راجع وابعت.':'Ta voix est en texte — relis et envoie.','ما ترفع والو.':'Rien n’a été envoyé.','الصورة واجدة مؤقتاً، بلا حفظ في الذاكرة.':'Image prête temporairement, sans mémoire.','الرفع ما كملش.':'Envoi incomplet.','تصدّرت بياناتك (محلي + ذاكرة الخادم).':'Données exportées (local + serveur).','النتيجة تمرّت لـ Poster — النشر بموافقتك.':'Résultat passé à Poster — publication avec ton accord.','وافق أولاً — بلا موافقة ما يتنشر والو.':'Approuve d’abord — rien sans ton accord.','Poster كمل — والصورة المؤقتة تحذفت فوراً.':'Poster terminé — image temporaire effacée aussitôt.','تأرشفت — ترجعها من «بيّن المؤرشفة».':'Archivée — retrouve-la via « Afficher les archivées ».','رجعت للقائمة.':'Retour dans la liste.','تمسحت المحادثة من هذا الجهاز.':'Discussion effacée de cet appareil.','القراءة ما تخدمش في هذا المتصفح.':'Lecture indisponible dans ce navigateur.','الردود تتقرا وحدها.':'Réponses lues automatiquement.','القراءة التلقائية توقفت.':'Lecture automatique arrêtée.','تمسحت الذكرى.':'Mémoire effacée.','النص فارغ — ما تبدّل والو.':'Texte vide — rien n’a changé.','تبدّلت الذكرى.':'Mémoire modifiée.','اكتب الذكرى أولاً.':'Écris d’abord la mémoire.','وافق على الحفظ أولاً — بلا موافقة ما يتحفظ والو.':'Approuve la sauvegarde — rien sans accord.','تحفظت الذكرى — نص برك.':'Mémoire gardée — texte uniquement.','اكتب اسم الحساب أولاً.':'Écris d’abord le nom du compte.','تصدّر كلش — بلا صور لا فيديوهات.':'Tout exporté — sans images ni vidéos.','استوردنا بياناتك — المحادثات في 📚.':'Données importées — discussions dans 📚.','الملف ماشي تاع MADINDZ — ما استوردنا والو.':'Fichier non MADINDZ — rien importé.','الرمز خلص ولا ما لقيناهش — أنشئ واحد جديد.':'Code expiré ou absent — crée-en un nouveau.','الرمز غالط — ما تربط والو.':'Code faux — rien n’est lié.','تربط الجهاز (تجربة محلية) — المزامنة بين الأجهزة قريباً.':'Appareil lié (essai local) — vraie synchronisation bientôt.'},
en:{'تنسخ الرد.':'Reply copied.','ما قدرناش ننسخو درك.':'Could not copy right now.','اكتب فكرة في سطر واحد ولا ارفع ملف، ومن بعد ابعث.':'Write an idea in one line or upload a file, then send.','استنى حتى يكمل الرد، ولا وقّفو بزر ⏹.':'Wait for the reply to finish, or stop it with ⏹.','اكتب حاجة ولا ارفع ملف قبل ما تبعث.':'Write something or upload a file before sending.','محادثة جديدة — القديمة تمسحت من هذا الجهاز.':'New chat — the old one was deleted from this device.','راك في Studio — فكرتك معاك، والمحادثة تستنى تحت.':'You are in Studio — your idea travels, chat waits below.','راك في Poster — فكرتك معاك، والنشر بموافقتك.':'You are in Poster — your idea travels, publishing with your approval.','الإعدادات — كل تبديل يخدم الأماكن كامل.':'Settings — every change serves all places.','الخط كبر في المحادثة.':'Chat text enlarged.','الخط رجع عادي.':'Text back to normal.','التحسين التلقائي خدام قبل النتيجة.':'Automatic improvement on before the result.','التحسين موقوف — تشوف صياغتك كما هي.':'Improvement off — your wording as-is.','الفكرة تمر معاك بين الأماكن.':'Your idea travels between places.','التمرير موقوف — كل مكان وحدو.':'Passing off — each place separate.','الذاكرة تحتاج موافقتك أولاً — جاوب في المحادثة.':'Memory needs your approval first — answer in chat.','الذاكرة خدامة: نص برك، وبموافقتك.':'Memory on: text only, with your approval.','الذاكرة موقوفة — ما يتحفظ والو.':'Memory off — nothing is saved.','الموافقة قبل الحفظ قاعدة ثابتة — ما تتنحاش.':'Approval before saving is a fixed rule.','بدا تنزيل madindz-data.json — شوف تنزيلات جهازك.':'madindz-data.json download started.','تلغى المسح — ما تمسح والو.':'Deletion cancelled — nothing deleted.','اضغط مرة أخرى في 10 ثواني للتأكيد.':'Press again within 10 seconds to delete permanently.','تمسحت الذاكرة والمحادثة — والذاكرة ولات موقوفة.':'Memory and chat deleted — memory off.','سلام! رجعنا للمحادثة — القلب هنا.':'Hello! Back to chat — the heart is here.','سلام! اكتب فكرتك في سطر واحد، وأنا نكمّل معاك.':'Hello! Write your idea in one line and I continue.','4 ملفات في رسالة وحدة يكفي — ابعث هذو أولاً.':'4 files per message is enough — send these first.','تزاد في المحادثة — الصورة تتحلل في الرسالة برك، والذاكرة ما تحفظ لا صور لا فيديوهات.':'Added to chat — image analysed in this message only, memory saves no images or videos.','الكتابة بالصوت ما تخدمش في هذا المتصفح — جرّب Chrome، ولا اكتب بيدك.':'Voice typing unavailable here — try Chrome or type.','الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان في المتصفح وعاود.':'Microphone: allow it from the browser lock.','الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان وعاود.':'Microphone: allow it from the lock.','ما سمعتكش مليح، قرّب من الميكروفون وعاود جرّب.':'I did not hear you well, move closer to the mic.','ما سمعتكش مليح، قرّب وعاود.':'I did not hear you well, move closer.','راني نسمعك… تكلّم بالدارجة، واضغط مرة أخرى باش توقف.':'Listening… speak, press again to stop.','راني نسمعك… تكلّم.':'Listening… speak.','راني نسمعك… اضغط مرة أخرى باش توقف.':'Listening… press again to stop.','ما قدرناش نشغّلو الميكروفون، عاود جرّب.':'Could not start the microphone, try again.','ما قدرناش نشغّلو الميكروفون.':'Could not start the microphone.','الصوت ما يخدمش في هذا المتصفح — اكتب بيدك.':'Voice unavailable here — type instead.','نحوّل صوتك لنص…':'Turning your voice into text…','ولّى صوتك نص — راجع وابعت.':'Your voice is text — review and send.','ما ترفع والو.':'Nothing was uploaded.','الصورة واجدة مؤقتاً، بلا حفظ في الذاكرة.':'Image ready temporarily, not saved to memory.','الرفع ما كملش.':'Upload did not finish.','تصدّرت بياناتك (محلي + ذاكرة الخادم).':'Your data exported (local + server memory).','النتيجة تمرّت لـ Poster — النشر بموافقتك.':'Result passed to Poster — publishing with your approval.','وافق أولاً — بلا موافقة ما يتنشر والو.':'Approve first — nothing publishes without approval.','Poster كمل — والصورة المؤقتة تحذفت فوراً.':'Poster done — temporary image deleted instantly.','تأرشفت — ترجعها من «بيّن المؤرشفة».':'Archived — restore it from “Show archived”.','رجعت للقائمة.':'Back in the list.','تمسحت المحادثة من هذا الجهاز.':'Chat deleted from this device.','القراءة ما تخدمش في هذا المتصفح.':'Reading unavailable in this browser.','الردود تتقرا وحدها.':'Replies read automatically.','القراءة التلقائية توقفت.':'Automatic reading stopped.','تمسحت الذكرى.':'Memory deleted.','النص فارغ — ما تبدّل والو.':'Empty text — nothing changed.','تبدّلت الذكرى.':'Memory updated.','اكتب الذكرى أولاً.':'Write the memory first.','وافق على الحفظ أولاً — بلا موافقة ما يتحفظ والو.':'Approve saving first — nothing without approval.','تحفظت الذكرى — نص برك.':'Memory saved — text only.','اكتب اسم الحساب أولاً.':'Write the account name first.','تصدّر كلش — بلا صور لا فيديوهات.':'Everything exported — no images or videos.','استوردنا بياناتك — المحادثات في 📚.':'Your data imported — chats in 📚.','الملف ماشي تاع MADINDZ — ما استوردنا والو.':'Not a MADINDZ file — nothing imported.','الرمز خلص ولا ما لقيناهش — أنشئ واحد جديد.':'Code expired or missing — create a new one.','الرمز غالط — ما تربط والو.':'Wrong code — nothing linked.','تربط الجهاز (تجربة محلية) — المزامنة بين الأجهزة قريباً.':'Device linked (local trial) — real sync soon.'}};
function trToast(t){if(lang==='ar')return t;const d=TOASTS[lang];let out=trString(String(t),d);
 const toneMap={fr:{'رسمي':'formel','ودي':'amical','تسويقي':'marketing'},en:{'رسمي':'formal','ودي':'friendly','تسويقي':'marketing'}}[lang];
 out=out.replace(/النبرة ولات «(.+?)» — في المحادثة وتمر مع المسودة لـ Poster\./,(m,x)=>
  lang==='fr'?`Ton : ${toneMap[x]||x} — dans le chat et transmis à Poster.`:`Tone: ${toneMap[x]||x} — in chat and carried to Poster.`);
 out=out.replace(/اخترت «(.+?)» — الفكرة تمر معاك، وحتى حاجة ما تتنشر بلا موافقتك\./,(m,x)=>
  lang==='fr'?`Choisi : « ${trString(x,REMAIN.fr)} » — l’idée te suit, rien sans ton accord.`:`Chosen: “${trString(x,REMAIN.en)}” — the idea travels, nothing without your approval.`);
 out=out.replace(/«(.+?)» كبير بزاف هنا \(الحد 20 ميغا\)\./,(m,x)=>
  lang==='fr'?`« ${x} » est trop grand ici (limite 20 Mo).`:`“${x}” is too large here (20 MB limit).`);
 out=out.replace(/ولى عندك حساب محلي: (.+)/,(m,x)=>
  lang==='fr'?`Compte local créé : ${x}`:`Local account created: ${x}`);
 out=out.replace(/النشر ما كملش: (.+?) — ما تنشر والو\./,(m,x)=>
  lang==='fr'?`Publication incomplète : ${x} — rien n’a été publié.`:`Publishing did not finish: ${x} — nothing was published.`);
 return out;}
const rawToast=window.toast;
if(typeof rawToast==='function'){window.toast=t=>rawToast(trToast(t));}

const TOOL_ROUTES={'studio.video3':'/api/studio/video-from-images',
 'studio.edit-video':'/api/studio/edit-video',
 'studio.auto-montage':'/api/studio/auto-montage',
 'studio.clean-photo':'/api/studio/clean-photo',
 'poster.publish':'/api/poster/prepare',
 'poster.orders':'/api/poster/orders',
 'poster.schedule':'/api/poster/schedule',
 'poster.shop-page':'/api/poster/shop-page'};
const toolState={tool:null,plans:{},lastError:''};
function toolIdea(tile){return ($('inp').value||'').trim();}
async function toolPlan(tool,mediaCount=0,tile=null){
 const idea=toolIdea(tile);
 try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),20000);
  const r=await fetch(TOOL_ROUTES[tool],{method:'POST',signal:ctl.signal,
   headers:{'content-type':'application/json'},
   body:JSON.stringify({idea,language:lang,tone:window.__tone||'friendly',
    media_count:mediaCount,
    turnstile:typeof window.turnstileToken==='function'?await window.turnstileToken():''})});
  clearTimeout(t);if(!r.ok)throw new Error(r.status);
  const d=await r.json();if(!d.ok||!d.plan)throw new Error('tool-plan');
  toolState.plans[tool]=d;toolState.lastError='';return d.plan;}
 catch(e){toolState.lastError=String(e&&e.message||e);return null;}}
function toolStatus(sheetId,html){const sheet=$(sheetId);if(!sheet)return;
 let el=sheet.querySelector('.toolStatus');
 if(!el){el=document.createElement('div');el.className='panel toolStatus';
  el.setAttribute('role','status');
  sheet.querySelector('.tiles')?.after(el);}
 el.innerHTML=html;el.scrollIntoView({behavior:'smooth',block:'nearest'});}
function planSourceNote(d){if(d)return d.source==='workers-ai'
  ?'خطة من الذكاء المتخصص.':'📝 خطة محلية موسومة (الذكاء ما جاوبش).';
 if(/403|turnstile/i.test(toolState.lastError||''))
  return 'ما كملش التحقق. نكملو بخطة على جهازك.';
 return '📝 الخادم ما جاوبش — نكملو بخطة على جهازك، موسومة.';}
function openToolPanel(tool){
 const sheetId=tool.startsWith('studio.')?'sheetStudio':'sheetPlatform';
 const sheet=$(sheetId);if(!sheet)return;
 sheet.querySelectorAll('[data-tool]').forEach(t=>{const on=t.dataset.tool===tool;t.setAttribute('aria-pressed',String(on));t.setAttribute('aria-expanded',String(on));});
 sheet.querySelectorAll('[data-tool-panel]').forEach(el=>{
  const tools=el.dataset.toolPanel.split(/\s+/);
  el.hidden=!tools.includes(tool);});
 const first=sheet.querySelector('[data-tool-panel]:not([hidden]) input,[data-tool-panel]:not([hidden]) textarea');
 first?.scrollIntoView({behavior:'smooth',block:'center'});
 first?.focus({preventScroll:true});}
window.MADINDZOpenToolPanel=openToolPanel;
async function runToolTile(tile){
 const tool=tile.dataset.tool;if(!TOOL_ROUTES[tool])return;
 toolState.tool=tool;openToolPanel(tool);
 if(!toolIdea(tile)){const sheetId=tool.startsWith('studio.')?'sheetStudio':'sheetPlatform';
  toolStatus(sheetId,'<p><b>اكتب فكرتك الحالية أولًا</b></p><p>ما نستعملوش فكرة قديمة ولا مثال مخزن. ارجع للمحادثة، اكتبها، ومن بعد اختر الأداة.</p>');
  return;}
 const studio=tool.startsWith('studio.');
 const sheetId=studio?'sheetStudio':'sheetPlatform';
 toolStatus(sheetId,'<p>⏳ نجهّز الخطة المتخصصة…</p>');
 const d=await (async()=>{const idea=toolIdea(tile);
  try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),20000);
   const r=await fetch(TOOL_ROUTES[tool],{method:'POST',signal:ctl.signal,
    headers:{'content-type':'application/json'},
    body:JSON.stringify({idea,language:lang,tone:window.__tone||'friendly',
     media_count:0,
     turnstile:typeof window.turnstileToken==='function'?await window.turnstileToken():''})});
   clearTimeout(t);if(!r.ok)throw new Error(r.status);
   const j=await r.json();if(!j.ok||!j.plan)throw new Error('tool-plan');
   toolState.plans[tool]=j;toolState.lastError='';return j;}
  catch(e){toolState.lastError=String(e&&e.message||e);return null;}})();
 const plan=d?.plan||null;
 const note=planSourceNote(d);
 if(studio){
  const inputId={'studio.video3':'studioMontage','studio.auto-montage':'studioMontage',
   'studio.edit-video':'studioVideo','studio.clean-photo':'studioPhoto'}[tool];
  const scenes=plan?.scenes?.map(x=>ocEsc(x.text)).join(' ← ')||'';
  toolStatus(sheetId,'<p><b>'+ocEsc(plan?.title||tile.querySelector('b').textContent)+'</b></p>'+
   (scenes?'<p>🎬 المشاهد: '+scenes+'</p>':'')+
   (plan?.subtitle?'<p>💬 الترجمة: '+ocEsc(plan.subtitle)+'</p>':'')+
   (plan?.background?'<p>🖼️ الخلفية: '+ocEsc(plan.background)+'</p>':'')+
   '<p>'+note+' اختر '+(tool==='studio.video3'?'3 صور':tool==='studio.edit-video'?'الفيديو':'الصور')+
   ' تحت، والمعالجة على جهازك بلا رفع.</p>');
  const input=$(inputId);
  if(input){input.scrollIntoView({behavior:'smooth',block:'center'});
   input.focus({preventScroll:true});}
  return;}

 const parts=ocCaptionParts(plan?.caption||'',plan?.hashtags||[]);
 const caption=parts.caption;
 const hashtags=parts.hashtags;
 if($('posterCaption')){$('posterCaption').value=caption+(hashtags?'\n'+hashtags:'');
  $('posterCaption').dataset.fingerprint=ocFingerprint(toolIdea(tile),
   window.MADINDZAdaptive?.detect(toolIdea(tile))||'merchant',window.__tone||'ودي');}
 prefillPosterFields();
 if(tool==='poster.schedule'||tool==='poster.publish'){
  const leaveEmpty=ocLeaveWhenEmpty(toolIdea(tile));
  const when=plan?.best_time?new Date(plan.best_time):ocBestTime();
  if($('posterWhen')){const pad=n=>String(n).padStart(2,'0');
   $('posterWhen').value=leaveEmpty?'':when.getFullYear()+'-'+pad(when.getMonth()+1)+'-'+
    pad(when.getDate())+'T'+pad(when.getHours())+':'+pad(when.getMinutes());
   $('posterWhen').dataset.leaveEmpty=leaveEmpty?'1':'';}
  toolStatus(sheetId,'<p><b>🗓️ المسودة واجدة للموافقة</b></p><p>'+note+
   ' الوقت مقترح وموسوم. راجع النص، وافق، واضغط «انشر بموافقتي».</p>'+
   (plan?.reason?'<p>'+ocEsc(plan.reason)+'</p>':''));
  window.MADINDZPosterReady?.();
  $('posterTools')?.scrollIntoView({behavior:'smooth',block:'center'});
  const focusEl=!$('posterCaption')?.value.trim()?$('posterCaption'):
    !$('posterWa')?.value.trim()?$('posterWa'):$('posterApprove');
  focusEl?.focus({preventScroll:true});return;}
 if(tool==='poster.orders'){
  const wa=ocValidWhatsApp($('posterWa')?.value)?ocNormalizeWhatsApp($('posterWa').value):'';
  const text=encodeURIComponent(plan?.whatsapp_text||('سلام، حاب نطلب: '+toolIdea(tile)));
  toolStatus(sheetId,'<p><b>📦 الطلبيات لواتساب محلك</b></p><p>'+note+'</p>'+
   '<p>💬 رسالة الطلبية: '+ocEsc(plan?.whatsapp_text||'')+'</p>'+
   (wa?'<p><a target="_blank" rel="noopener" href="https://wa.me/'+wa+'?text='+text+
     '">افتح واتساب بالطلبية</a></p>'
    :'<p>اكتب رقم واتساب المحل تحت، ومن بعد عاود اضغط الطلبيات.</p>'));
  if(!wa){$('posterWa')?.scrollIntoView({behavior:'smooth',block:'center'});
   $('posterWa')?.focus({preventScroll:true});}
  return;}
 if(tool==='poster.shop-page'){
  const shop=plan?.shop||{};
  toolStatus(sheetId,'<p><b>🏪 مسودة صفحة محلك</b></p><p>'+note+'</p>'+
   '<p><b>'+ocEsc(shop.name||'محلنا')+'</b> — '+ocEsc(shop.tagline||'')+'</p>'+
   '<p>'+(shop.sections||[]).map(ocEsc).join(' · ')+'</p>'+
   '<p>المسودة تبقى هنا في MADINDZ — ما تنشرت حتى تتربط Poster وتوافق بنفسك.</p>');
  return;}}
function injectToolTiles(){
 document.querySelectorAll('[data-tool]').forEach(tile=>{

  tile.addEventListener('click',()=>{toolState.typedIdea=($('inp').value||'').trim();},true);
  tile.addEventListener('click',()=>{runToolTile(tile);});});
 window.MADINDZTools={routes:TOOL_ROUTES,state:toolState,run:runToolTile,plan:toolPlan};}

function injectBridge(){const btn=$('bridgePlanBtn');if(!btn||btn.dataset.wired)return;
 btn.dataset.wired='1';let current=null;
 const post=async(path,body)=>{const r=await fetch(path,{method:'POST',
  headers:{'content-type':'application/json','x-device-id':deviceId},
  body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.hint||d.error||('bridge-'+r.status));return d};
 const show=t=>{$('bridgePlan').textContent=t;window.MADINDZAdaptive?.log(t)};
 fetch('/api/bridge/mode',{headers:{'x-device-id':deviceId}})
  .then(r=>r.json()).then(d=>{if(d.enabled===false){
   $('bridgeState').textContent='موقوف من عندك';
   $('bridgeKill').textContent='فعّل الجسر';}}).catch(()=>{});
 btn.onclick=async()=>{const kind=$('bridgeKind').value,
   text=$('bridgeText').value.trim();
  $('bridgeDecide').hidden=true;current=null;
  if(!text){show('اكتب الفعل بجملة واضحة أولاً.');return}
  btn.disabled=true;
  try{const d=await post('/api/bridge/plan',{kind,text});current={kind,text};
   show('الخطة: '+d.plan.label+' — «'+d.plan.text+'» · الخطورة: '+
    ({low:'خفيفة',medium:'متوسطة',high:'عالية'}[d.plan.risk]||d.plan.risk)+
    '. '+d.hint);
   $('bridgeDecide').hidden=false;}
  catch(e){show('ما تجهزتش الخطة درك — عاود بعد شوية، ما تنفذ والو.')}btn.disabled=false};
 $('bridgeReject').onclick=()=>{current=null;$('bridgeDecide').hidden=true;
  show('رفضت — ما تنفذ والو، والموافقة ما تحفظتش.')};
 $('bridgeApprove').onclick=async()=>{if(!current)return;
  const a=$('bridgeApprove');a.disabled=true;
  try{const t=await post('/api/bridge/approve',current);
   const d=await post('/api/bridge/execute',
    {...current,approvalToken:t.approvalToken});
   show(d.hint);current=null;$('bridgeDecide').hidden=true;}
  catch(e){show('ما كملتش الموافقة درك — ما تنفذ والو.')}a.disabled=false};
 $('bridgeKill').onclick=async e=>{const kill=e.currentTarget;
  const off=kill.textContent.includes('وقّف');kill.disabled=true;
  try{const d=await post('/api/bridge/mode',{mode:off?'off':'on'});
   $('bridgeState').textContent=d.enabled?'غير مربوط':'موقوف من عندك';
   kill.textContent=d.enabled?'وقّف الجسر':'فعّل الجسر';
   show(d.enabled?'الجسر تفعّل — يبقى غير مربوط بجهاز، وكل فعل بموافقتك.'
    :'الجسر توقّف فوراً — حتى فعل ما يمر.');}
  catch(err){show('ما تبدلش وضع الجسر درك — عاود بعد شوية.')}kill.disabled=false};}

const ACTIVITY_STYLE=[
 [/عسل|سلعة|بيع|محل|هاتف|ملابس|اطلب/i,'#e2497f','🛍️','تجارة'],
 [/فيديو|ريلز|محتوى|نصائح|تقنية/i,'#7b4ddb','🎬','محتوى'],
 [/تبرع|جمعية|حملة|خير|متطوع/i,'#0b9d6e','🤝','جمعية'],
 [/درس|دراسة|بكالوريا|تعليم/i,'#0b5ed7','📚','تعليم']];
function stampActivity(){const idea=ocCurrentIdea();
 const hit=ACTIVITY_STYLE.find(([re])=>re.test(idea));
 document.querySelectorAll('[data-pass]').forEach(b=>{
  if(hit){b.style.setProperty('--activity',hit[1]);b.dataset.activity=hit[3];
   b.classList.add('activityPass')}else{b.classList.remove('activityPass');
   delete b.dataset.activity}});}
document.addEventListener('input',e=>{if(e.target.id==='inp')stampActivity()});
document.addEventListener('click',e=>{if(e.target.closest('[data-pass],#chips button'))setTimeout(stampActivity,80)});
stampActivity();

injectStudio();injectPoster();injectBridge();injectOneClick();injectSheetPosters();injectToolTiles();applyLang(lang);stampFeatures();
['mTech','mNormal','setTech','setNormal'].forEach(id=>{const el=$(id);if(el)el.addEventListener('click',()=>{
 const tech=$('mTech').getAttribute('aria-pressed')==='true';
 $('inp').placeholder=tech?(EXTRA[lang]?.phTech||'اكتب المشكل ولا المهمة، نشرح خطوة بخطوة…'):T[lang].ph;});});
window.MADINDZIntegrated={applyLang,deviceId,get lang(){return lang}};
})();

function drawLivePrev(cv,text,sub){if(!cv)return;const x=cv.getContext('2d');const g=x.createLinearGradient(0,0,540,675);
 g.addColorStop(0,'#0b5ed7');g.addColorStop(.55,'#7b4ddb');g.addColorStop(1,'#e2497f');x.fillStyle=g;x.fillRect(0,0,540,675);
 x.fillStyle='rgba(20,17,42,.55)';x.fillRect(24,430,492,220);x.fillStyle='#fff';x.textAlign='center';
 x.font='800 34px system-ui';const words=String(text||'فكرتك تبان هنا').split(/\s+/);let line='',y=490;
 for(const w of words){if((line+' '+w).length>22){x.fillText(line,270,y);y+=44;line=w;if(y>600)break}else line=line?line+' '+w:w}
 if(line&&y<=600)x.fillText(line,270,y);x.font='600 20px system-ui';x.fillText(sub||'MADINDZ',270,640);}
function refreshLivePrev(){const idea=ocCurrentIdea();
 const intent=window.MADINDZAdaptive?.detect(idea)||'general';
 const fp=ocFingerprint(idea,intent,window.__tone||'ودي');
 const capEl=$('posterCaption');
 const cap=capEl?.dataset.fingerprint===fp?capEl.value:
  (window.MADINDZAdaptive?.cleanSubject?.(idea,intent)||'فكرتك تبان هنا');
 if(window.__studioPreview&&window.__studioPreviewFingerprint!==fp){
  window.__studioPreview=null;window.__studioBlob=null;window.__studioPreviewFingerprint=null;renderSheetPosters();}
 drawLivePrev($('studioCanvas'),window.MADINDZAdaptive?.cleanSubject?.(idea,intent)||'فكرتك تبان هنا','Studio · MADINDZ');
 drawLivePrev($('posterCanvas'),cap.split('\n')[0],'Poster · بموافقتك');}
document.addEventListener('input',e=>{if(['inp','posterCaption'].includes(e.target.id))refreshLivePrev()});
document.addEventListener('click',e=>{if(e.target.closest('[data-pass]'))setTimeout(refreshLivePrev,60)});
refreshLivePrev();
document.addEventListener('madindz:return-sync',()=>{prefillPosterFields();renderSheetPosters();refreshLivePrev();});
window.addEventListener('pageshow',()=>{prefillPosterFields();renderSheetPosters();refreshLivePrev();});
