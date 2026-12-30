"use strict";
const $ = id => document.getElementById(id);
/* Language: Arabic/Darija first, clear saved FR/EN choice. User media and
   typed text are never rewritten when the interface language changes. */
const MDZ_LANGS = ["ar", "fr", "en"];
let MDZ_LANG = (() => { try {
  const q = new URLSearchParams(location.search).get("lang");
  const s = q || localStorage.getItem("madindz-lang") || "ar";
  return MDZ_LANGS.includes(s) ? s : "ar";
} catch { return "ar"; } })();
const mdzPick = (ar, fr, en) => MDZ_LANG === "fr" ? fr : MDZ_LANG === "en" ? en : ar;
const MDZ_UI_TEXT = {"اكتب فكرتك في سطر واحد أو أرفق ملفاً، ثم أرسل.":["Écris ton idée en une ligne ou joins un fichier, puis envoie.","Write your idea in one line or attach a file, then send."],"انتظر حتى يكتمل الرد، أو أوقفه بزر الوقف.":["Attends la fin de la réponse, ou arrête-la avec le bouton d’arrêt.","Wait for the reply to finish, or stop it with the stop button."],"أنت دون اتصال. بقي نصك هنا، أرسله عند عودة الإنترنت.":["Tu es hors ligne. Ton texte reste ici, envoie-le quand la connexion revient.","You are offline. Your text stays here; send it when the connection returns."],"النص طويل جداً. قصّره أو أرسله على جزأين.":["Le texte est trop long. Raccourcis-le ou envoie-le en deux parties.","The text is too long. Shorten it or send it in two parts."],"انظر إلى هذا المرفق وقل لي ما فيه":["Regarde cette pièce jointe et dis-moi ce qu’elle contient","Look at this attachment and tell me what is in it"],"تم نسخ الرد.":["Réponse copiée.","Reply copied."],"تعذّر النسخ الآن.":["Copie impossible pour le moment.","Copy failed just now."],"الصفحة غير موجودة في MADINDZ. ارجع إلى المحادثة أو المنشورات أو الاستوديو.":["Page introuvable dans MADINDZ. Retourne à la discussion, aux publications ou au studio.","Page not found in MADINDZ. Go back to the chat, publications, or studio."],"هذا الرابط غير صحيح أو تغيّر. ارجع إلى حيث كنت، أو إلى":["Ce lien est incorrect ou a changé. Retourne où tu étais, ou vers","This link is incorrect or has changed. Go back to where you were, or to"],"ارجع":["Retour","Back"],"الاستوديو":["Studio","Studio"],"أطلب حذف بياناتي المرتبطة بهذا البريد في MADINDZ.":["Je demande la suppression de mes données liées à cet e-mail dans MADINDZ.","I request deletion of my data linked to this email in MADINDZ."],"توقف الرد هنا قبل اكتماله. اضغط «أكمل» أسفله ليكمل من هذه النقطة.":["La réponse s’est arrêtée ici avant d’être complète. Appuie sur « Continuer » ci-dessous pour reprendre à ce point.","The reply stopped here before it was complete. Tap “Continue” below to resume from this point."],"اضغط «عاود الرد» أسفله للمحاولة من جديد.":["Appuie sur « Réessayer » ci-dessous pour tenter à nouveau.","Tap “Retry” below to try again."],"أكمل من حيث توقف الرد السابق دون تكرار ما قيل.":["Continue là où la réponse précédente s’est arrêtée, sans répéter ce qui a été dit.","Continue where the previous reply stopped, without repeating what was said."],"بعض الملفات لا تُقرأ هنا بعد، فلم تُضف. المقبول: صورة أو نص.":["Certains fichiers ne sont pas encore lisibles ici et n’ont pas été ajoutés. Acceptés : image ou texte.","Some files cannot be read here yet and were not added. Accepted: image or text."],"لم أسمع كلاماً واضحاً. قرّب الميكروفون وحاول مجدداً، أو اكتب طلبك.":["Je n’ai pas entendu de parole claire. Rapproche le micro et réessaie, ou écris ta demande.","I did not hear clear speech. Move the microphone closer and try again, or type your request."],"هذا الملف ليس من MADINDZ، فلم نستورد شيئاً.":["Ce fichier ne vient pas de MADINDZ, rien n’a été importé.","This file is not from MADINDZ, so nothing was imported."],"محادثة مستوردة":["Conversation importée","Imported conversation"],"لم تكتمل الخطة الآن":["Le plan n’est pas terminé pour le moment","The plan did not complete just now"],"بقي نصك كما كتبته. راجعه ووافق على حفظه مسودة، أو حاول مجدداً.":["Ton texte reste tel que tu l’as écrit. Relis-le et approuve son enregistrement en brouillon, ou réessaie.","Your text remains as you wrote it. Review it and approve saving it as a draft, or try again."],"المسودة جاهزة للموافقة":["Le brouillon est prêt à approuver","The draft is ready for approval"],"المسودة جاهزة، تُحفظ داخل MADINDZ ولا يُنشر شيء خارجها.":["Le brouillon est prêt, enregistré dans MADINDZ, et rien n’est publié à l’extérieur.","The draft is ready, saved inside MADINDZ, and nothing is published outside it."],"اختر وقتاً في المستقبل، أو اتركه فارغاً لحفظ المسودة الآن":["Choisis un moment dans le futur, ou laisse vide pour enregistrer le brouillon maintenant","Choose a time in the future, or leave it empty to save the draft now"],"2 · ترى":["2 · Tu vois","2 · You see"],"أنت ضيف.":["Tu es invité.","You are a guest."],"كل شيء يعمل دون حساب. رسالتك تذهب إلى الذكاء ليجيبك، والذاكرة لا تحفظ إلا النص وبموافقتك.":["Tout fonctionne sans compte. Ton message va à l’assistant pour te répondre, et la mémoire ne garde que du texte, avec ton accord.","Everything works without an account. Your message goes to the assistant to answer you, and memory keeps only text, with your consent."],"الحساب للحفظ والمزامنة بين أجهزتك فقط، وليس شرطاً للتجربة.":["Le compte sert seulement à enregistrer et synchroniser entre tes appareils, il n’est pas requis pour essayer.","The account is only for saving and syncing across your devices, not required to try."],"هذا القسم لا يعمل بعد، ولم يُنفذ شيء على جهازك. حين يعمل ستجده هنا. إلى ذلك الحين جرّب":["Cette section ne fonctionne pas encore, et rien n’a été exécuté sur ton appareil. Quand elle fonctionnera, tu la trouveras ici. En attendant, essaie","This section does not work yet, and nothing was executed on your device. When it works, you will find it here. Until then, try"],"لبناء الكود ومراجعته.":["pour construire et relire du code.","to build and review code."],"أكمل":["Continuer","Continue"],
  "المظهر":["Thème","Theme"],
  "رجوع للمساعد":["Retour à l’assistant","Back to assistant"],
  "افتح في Chrome":["Ouvrir dans Chrome","Open in Chrome"],
  "اكتب جملة برك":["Écris une phrase","Write one sentence"],
  "جملتك تولي فيديو 9:16، موسيقى مولّدة على جهازك ترافق كل مشهد.":["Ta phrase devient une vidéo verticale 9:16 sur ton appareil ; pour expliquer, écris « explique… ».","Your sentence becomes a vertical 9:16 video on your device; to explain, write “explain…”."],
  "آلي":["Auto","Auto"],
  "مخطوطة عتيقة":["Manuscrit ancien","Old manuscript"],
  "بطاقات عصرية":["Cartes modernes","Modern cards"],
  "موجات وبودكاست":["Ondes et podcast","Waves and podcast"],
  "إنفوجرافيك":["Infographie","Infographic"],
  "المعاينة تتبدل وانت تكتب، بنفس الحركة والترجمة كلمة بكلمة في كل محرك.":["L’aperçu change pendant que tu écris, même mouvement et sous-titres mot à mot dans chaque moteur.","The preview updates as you type, same motion and word-by-word captions in every engine."],
  "نزّل الفيديو":["Télécharger la vidéo","Download video"],
  "نزّل النتيجة":["Télécharger le résultat","Download result"],
  "شارك النتيجة":["Partager le résultat","Share result"],
  "سجل المعالجة":["Journal de traitement","Processing log"],
  "أوقفت المعالجة.":["Traitement arrêté.","Processing stopped."],
  "عاود تحميل المحرك":["Recharger le moteur","Reload engine"],
  "تنسخ ✓ الصقو في Chrome":["Copié ✓ colle-le dans Chrome","Copied ✓ paste it in Chrome"],
  "تقدم المعالجة":["Progression du traitement","Processing progress"],
  "اسم حسابك (اختياري)":["Ton nom de compte (optionnel)","Your account name (optional)"],
  "يظهر في الفيديو":["Afficher dans la vidéo","Show in the video"],
  "امسح الهوية":["Effacer l’identité","Clear identity"],
  "يتحفظ على جهازك برك، ويظهر صغيراً أسفل الفيديو.":["Enregistré sur ton appareil seulement, affiché en petit en bas de la vidéo.","Saved on your device only, shown small at the bottom of the video."],
  "صورة مع فريقك":["Photo avec ton équipe","Photo with your team"],
  "فيديو من نص":["Vidéo depuis un texte","Video from text"],
  "↕️ تحويل فيديو":["↕️ Convertir une vidéo","↕️ Convert video"],
  "صوّر واصنع البوستر":["Photographie et crée le poster","Take a selfie, make the poster"],
  "شاشة منقسمة":["Écran partagé","Split screen"],
  "البصريات الفوق والنص التحت، اختيارية.":["Visuels en haut, texte en bas, optionnel.","Visuals on top, text below, optional."],
  "حوّل فيديو أفقي لعمودي":["Convertir une vidéo horizontale en verticale","Turn a horizontal video vertical"],
  "اختر فيديو أفقي":["Choisir une vidéo horizontale","Pick a horizontal video"],
  "وقّف التحويل":["Arrêter la conversion","Stop conversion"],
  "قصة عبرة":["Histoire et leçon","Story with a lesson"],
  "معلومة تصدمك":["Info qui surprend","Surprising fact"],
  "نصيحة للمشاريع":["Conseil business","Business tip"],
  "لغز سريع":["Énigme rapide","Quick riddle"],
  "بوستر سالفي":["Poster selfie","Selfie poster"],
  "المنتخب الوطني":["Équipe nationale","National team"],
  "مولودية الجزائر":["Mouloudia d’Alger","Mouloudia Algiers"],
  "اتحاد العاصمة":["USM Alger","USM Algiers"],
  "شباب بلوزداد":["CR Belouizdad","CR Belouizdad"],
  "وفاق سطيف":["ES Sétif","ES Setif"],
  "شبيبة القبائل":["JS Kabylie","JS Kabylie"],
  "ملحمي ناري":["Épique de feu","Epic fire"],
  "أسطوري سينمائي":["Légendaire cinéma","Legendary cinematic"],
  "وسط المدرجات":["Au cœur des tribunes","In the stands"],
  "عالم خيالي":["Monde imaginaire","Fantasy world"],
  "نزّل الصورة":["Télécharger l’image","Download image"],
  "شارك الصورة":["Partager l’image","Share image"],
  "ما عرفتش واش تكتب؟ اضغط خطاف جاهز وبدّل فيه.":["Tu ne sais pas quoi écrire ? Touche un accroche prête et modifie-le comme tu veux.","Not sure what to write? Tap a ready hook and edit it as you like."],
};
Object.assign(MDZ_UI_TEXT,{"اكتب فكرتك في سطر واحد أو أرفق ملفاً، ثم أرسل.":["Écris ton idée en une ligne ou joins un fichier, puis envoie.","Write your idea in one line or attach a file, then send."],"انتظر حتى يكتمل الرد، أو أوقفه بزر الوقف.":["Attends la fin de la réponse, ou arrête-la avec le bouton d’arrêt.","Wait for the reply to finish, or stop it with the stop button."],"أنت دون اتصال. بقي نصك هنا، أرسله عند عودة الإنترنت.":["Tu es hors ligne. Ton texte reste ici, envoie-le quand la connexion revient.","You are offline. Your text stays here; send it when the connection returns."],"النص طويل جداً. قصّره أو أرسله على جزأين.":["Le texte est trop long. Raccourcis-le ou envoie-le en deux parties.","The text is too long. Shorten it or send it in two parts."],"انظر إلى هذا المرفق وقل لي ما فيه":["Regarde cette pièce jointe et dis-moi ce qu’elle contient","Look at this attachment and tell me what is in it"],"تم نسخ الرد.":["Réponse copiée.","Reply copied."],"تعذّر النسخ الآن.":["Copie impossible pour le moment.","Copy failed just now."],"الصفحة غير موجودة في MADINDZ. ارجع إلى المحادثة أو المنشورات أو الاستوديو.":["Page introuvable dans MADINDZ. Retourne à la discussion, aux publications ou au studio.","Page not found in MADINDZ. Go back to the chat, publications, or studio."],"هذا الرابط غير صحيح أو تغيّر. ارجع إلى حيث كنت، أو إلى":["Ce lien est incorrect ou a changé. Retourne où tu étais, ou vers","This link is incorrect or has changed. Go back to where you were, or to"],"ارجع":["Retour","Back"],"أطلب حذف بياناتي المرتبطة بهذا البريد في MADINDZ.":["Je demande la suppression de mes données liées à cet e-mail dans MADINDZ.","I request deletion of my data linked to this email in MADINDZ."],"توقف الرد هنا قبل اكتماله. اضغط «أكمل» أسفله ليكمل من هذه النقطة.":["La réponse s’est arrêtée ici avant d’être complète. Appuie sur « Continuer » ci-dessous pour reprendre à ce point.","The reply stopped here before it was complete. Tap “Continue” below to resume from this point."],"اضغط «عاود الرد» أسفله للمحاولة من جديد.":["Appuie sur « Réessayer » ci-dessous pour tenter à nouveau.","Tap “Retry” below to try again."],"أكمل من حيث توقف الرد السابق دون تكرار ما قيل.":["Continue là où la réponse précédente s’est arrêtée, sans répéter ce qui a été dit.","Continue where the previous reply stopped, without repeating what was said."],"بعض الملفات لا تُقرأ هنا بعد، فلم تُضف. المقبول: صورة أو نص.":["Certains fichiers ne sont pas encore lisibles ici et n’ont pas été ajoutés. Acceptés : image ou texte.","Some files cannot be read here yet and were not added. Accepted: image or text."],"لم أسمع كلاماً واضحاً. قرّب الميكروفون وحاول مجدداً، أو اكتب طلبك.":["Je n’ai pas entendu de parole claire. Rapproche le micro et réessaie, ou écris ta demande.","I did not hear clear speech. Move the microphone closer and try again, or type your request."],"هذا الملف ليس من MADINDZ، فلم نستورد شيئاً.":["Ce fichier ne vient pas de MADINDZ, rien n’a été importé.","This file is not from MADINDZ, so nothing was imported."],"محادثة مستوردة":["Conversation importée","Imported conversation"],"لم تكتمل الخطة الآن":["Le plan n’est pas terminé pour le moment","The plan did not complete just now"],"بقي نصك كما كتبته. راجعه ووافق على حفظه مسودة، أو حاول مجدداً.":["Ton texte reste tel que tu l’as écrit. Relis-le et approuve son enregistrement en brouillon, ou réessaie.","Your text remains as you wrote it. Review it and approve saving it as a draft, or try again."],"المسودة جاهزة للموافقة":["Le brouillon est prêt à approuver","The draft is ready for approval"],"المسودة جاهزة، تُحفظ داخل MADINDZ ولا يُنشر شيء خارجها.":["Le brouillon est prêt, enregistré dans MADINDZ, et rien n’est publié à l’extérieur.","The draft is ready, saved inside MADINDZ, and nothing is published outside it."],"اختر وقتاً في المستقبل، أو اتركه فارغاً لحفظ المسودة الآن":["Choisis un moment dans le futur, ou laisse vide pour enregistrer le brouillon maintenant","Choose a time in the future, or leave it empty to save the draft now"],"2 · ترى":["2 · Tu vois","2 · You see"],"أنت ضيف.":["Tu es invité.","You are a guest."],"كل شيء يعمل دون حساب. رسالتك تذهب إلى الذكاء ليجيبك، والذاكرة لا تحفظ إلا النص وبموافقتك.":["Tout fonctionne sans compte. Ton message va à l’assistant pour te répondre, et la mémoire ne garde que du texte, avec ton accord.","Everything works without an account. Your message goes to the assistant to answer you, and memory keeps only text, with your consent."],"الحساب للحفظ والمزامنة بين أجهزتك فقط، وليس شرطاً للتجربة.":["Le compte sert seulement à enregistrer et synchroniser entre tes appareils, il n’est pas requis pour essayer.","The account is only for saving and syncing across your devices, not required to try."],"هذا القسم لا يعمل بعد، ولم يُنفذ شيء على جهازك. حين يعمل ستجده هنا. إلى ذلك الحين جرّب":["Cette section ne fonctionne pas encore, et rien n’a été exécuté sur ton appareil. Quand elle fonctionnera, tu la trouveras ici. En attendant, essaie","This section does not work yet, and nothing was executed on your device. When it works, you will find it here. Until then, try"],"لبناء الكود ومراجعته.":["pour construire et relire du code.","to build and review code."],"أكمل":["Continuer","Continue"],"الذاكرة الذكية نص برك وبموافقتك قبل الحفظ — لا صور لا فيديوهات تتحفظ في الذاكرة، وتقدر توقفها ولا تمسحها من الإعدادات.":["La mémoire intelligente est du texte seulement, avec ton accord avant l’enregistrement — aucune photo ni vidéo n’est gardée en mémoire, et tu peux l’arrêter ou l’effacer dans les réglages.","Smart memory is text only, with your consent before saving — no photos or videos are kept in memory, and you can stop or delete it in Settings."],"MADINDZ في نسخة تجريبية مجانية. قاعدتنا: أقل بيانات ممكنة، وما نبيعوش بياناتك، وما كاش تتبع خفي ولا إعلانات مخفية.":["MADINDZ est en version d’essai gratuite. Notre règle : le minimum de données, nous ne vendons pas tes données, aucun suivi caché ni publicité cachée.","MADINDZ is in a free trial version. Our rule: minimum data, we do not sell your data, no hidden tracking or hidden ads."],"صورة وفيديو":["Image et vidéo","Image and video"],"Studio — صورة وفيديو":["Studio — Image et vidéo","Studio — Image and video"],"صورتك مع فريقك: صوّر سالفي، خيّر لون فريقك، والبوستر يجهز وحدو على جهازك بلا رفع.":["Ta photo avec ton équipe : prends un selfie, choisis la couleur de ton équipe, et l’affiche se prépare sur ton appareil sans envoi.","Your photo with your team: take a selfie, choose your team colour, and the poster is made on your device with no upload."],"الوجهة":["Où ça va","Destination"],"اكتب ما تريد واحصل على نتيجة كاملة تنسخها أو تنزّلها.":["Écris ce que tu veux et reçois un résultat complet à copier ou télécharger.","Write what you want and get a complete result to copy or download."],"تقني MADINDZ: ورشة برمجة: اكتب ما تريد واحصل على كود كامل تنسخه أو تنزّله أو تعاينه. لا يُنفّذ شيء على جهازك.":["Technique MADINDZ : atelier de programmation : écris ce que tu veux et reçois un code complet à copier, télécharger ou prévisualiser. Rien ne s’exécute sur ton appareil.","MADINDZ Tech: a programming workshop: write what you want and get complete code to copy, download or preview. Nothing runs on your device."],"واتساب ما جهزش — ما خرج والو. انسخ النص ولا نزّل الصورة.":["WhatsApp n’est pas prêt — rien n’est sorti. Copie le texte ou télécharge l’image.","WhatsApp is not ready — nothing went out. Copy the text or download the image."],"هذي مسودة أولى، تقدر تعدلها.":["Voici un premier brouillon, tu peux le modifier.","Here is a first draft, you can edit it."],"نصغّرها وتبقى على جهازك، ما تخرجش منه. توافق؟":["On la réduit et elle reste sur ton appareil. D’accord ?","We shrink it and it stays on your device. OK?"],"نجهّز المشاركة…":["Préparation du partage…","Preparing sharing…"],"مراجعة قبل المشاركة":["Relecture avant partage","Review before sharing"],"مجانية · بلا تسجيل":["Gratuit · sans inscription","Free · no sign-up"],"لمن يريد التفاصيل":["Pour qui veut les détails","For those who want details"],"كملت تجارب اليوم — ما تنشر والو، عاود غدوة":["Essais du jour terminés — rien n’est publié, réessaie demain","Today’s tries are done — nothing is published, try again tomorrow"],"فيديو أفقي حتى دقيقة واحدة يصير عمودياً للهاتف، على جهازك.":["Une vidéo horizontale jusqu’à une minute devient verticale pour le téléphone, sur ton appareil.","A horizontal video up to one minute becomes vertical for the phone, on your device."],"علّم خانة الموافقة أولاً، ما تنشر والو.":["Coche d’abord la case d’accord, rien n’est publié.","Tick the approval box first, nothing is published."],"طلبات كثيرة في وقت قصير":["Trop de demandes en peu de temps","Too many requests in a short time"],"شارك من جهازك بعد ما تراجع وتأكد، احفظ المسودة، انسخ، ولا نزّل":["Partage depuis ton appareil après relecture et confirmation, enregistre le brouillon, copie ou télécharge","Share from your device after reviewing and confirming, save the draft, copy or download"],"خطة واجدة، راجعها.":["Plan prêt, relis-le.","Plan ready, review it."],"خطة واجدة — الحفظ يكون بعد موافقتك.":["Plan prêt — l’enregistrement se fait après ton accord.","Plan ready — saving happens after your approval."],"حماية من الإساءة والرسائل المزعجة، دون حفظ عنوانك.":["Protection contre les abus et les messages indésirables, sans conserver ton adresse.","Protection against abuse and spam, without keeping your address."],"حتى حاجة ما تتنشر برا بلا موافقتك.":["Rien ne se publie dehors sans ton accord.","Nothing is published outside without your approval."],"جرّب صورة أخرى.":["Essaie une autre image.","Try another image."],"تُرسل رسالتك إلى خدمة ذكاء اصطناعي لتوليد الرد، ولا نبيع بياناتك.":["Ton message est envoyé à un service d’intelligence artificielle pour générer la réponse, et nous ne vendons pas tes données.","Your message is sent to an AI service to generate the reply, and we do not sell your data."],"توقّف فوراً — لا فعل يمر.":["Arrêté aussitôt — aucune action ne passe.","Stopped at once — no action goes through."],"تحفظت، المرة الجاية نكملو من هنا.":["Enregistré, on continuera d’ici la prochaine fois.","Saved, we will continue from here next time."],"بياناتك على جهازك خفيفة، وتقدر تمسحها وقت ما تحب من الإعدادات.":["Tes données sur ton appareil sont légères, tu peux les effacer quand tu veux dans les réglages.","Your data on your device is light, and you can delete it anytime in Settings."],"الوقت مقترح. راجع النص ووافق.":["Heure proposée. Relis le texte et approuve.","Suggested time. Review the text and approve."],"المشاركة ما جهزتش — ما خرج والو. انسخ النص ولا نزّل الصورة.":["Le partage n’est pas prêt — rien n’est sorti. Copie le texte ou télécharge l’image.","Sharing is not ready — nothing went out. Copy the text or download the image."],"المسودة محفوظة هنا، ما تنشر والو.":["Brouillon enregistré ici, rien n’est publié.","Draft saved here, nothing is published."],"المسودة محفوظة عندك، وما تنشر والو":["Brouillon enregistré chez toi, rien n’est publié","Draft saved with you, nothing is published"],"المسودة محفوظة على جهازك. تقدر تنسخ، تنزّل، ولا تبعث بواتساب.":["Brouillon enregistré sur ton appareil. Tu peux copier, télécharger ou envoyer par WhatsApp.","Draft saved on your device. You can copy, download, or send by WhatsApp."],"المسودة تتحفظ على جهازك، وما تنشر والو.":["Le brouillon est enregistré sur ton appareil, rien n’est publié.","The draft is saved on your device, nothing is published."],"المساعد الآلي في جهازك لا يعمل بعد، ولم يُنفذ شيء.":["L’assistant sur ton appareil ne fonctionne pas encore, et rien n’a été exécuté.","The assistant on your device is not working yet, and nothing was run."],"المساعد الآلي في جهازك لا يعمل بعد، وكل فعل بموافقتك وحدو":["L’assistant sur ton appareil ne fonctionne pas encore, et chaque action demande ton accord.","The assistant on your device is not working yet, and every action needs your approval."],"المزودون المستعملون: Cloudflare Workers AI أساساً، وعند الحاجة Google Gemini أو OpenRouter أو SambaNova، والبحث عند الحاجة عبر Tavily أو SerpApi.":["Fournisseurs utilisés : Cloudflare Workers AI principalement, et au besoin Google Gemini, OpenRouter ou SambaNova ; la recherche, au besoin, via Tavily ou SerpApi.","Providers used: Cloudflare Workers AI mainly, and when needed Google Gemini, OpenRouter or SambaNova; search, when needed, via Tavily or SerpApi."],"الصورة تبقى على جهازك، نحفظو النص برك.":["L’image reste sur ton appareil, on n’enregistre que le texte.","The image stays on your device, we save only the text."],"MADINDZ في نسخة تجريبية مجانية.":["MADINDZ est en version d’essai gratuite.","MADINDZ is in a free trial version."],"مسودة أولى جاهزة، تقدر تعدلها.":["Premier brouillon prêt, tu peux le modifier.","First draft ready, you can edit it."],"لا يعمل بعد":["Pas encore actif","Not yet active"],"مثال فقط — لا شيء يعمل الآن":["Exemple seulement — rien ne fonctionne encore","Example only — nothing works yet"],"عند إطلاقه لن يمسّ كلمات السر ولا المال، ولن يحذف شيئاً، وكل فعل بموافقتك.":["À son lancement, il ne touchera ni mots de passe ni argent, ne supprimera rien, et chaque action demandera ton accord.","When it launches it will not touch passwords or money, will delete nothing, and every action needs your approval."],"بياناتك على جهازك":["Tes données sur ton appareil","Your data on your device"],"بياناتك تبقى على جهازك، وتقدر تمسحها وقت ما تحب من الإعدادات.":["Tes données restent sur ton appareil, tu peux les effacer quand tu veux dans les réglages.","Your data stays on your device, and you can delete it anytime in Settings."],"مثال: ماذا تريد أن يفعل في جهازك":["Exemple : que veux-tu qu’il fasse sur ton appareil","Example: what do you want it to do on your device"],"تفعيل":["Activer","Enable"],"صورتك مع فريقك":["Ta photo avec ton équipe","Your photo with your team"],"خلفية ملعب":["Fond de stade","Stadium background"],"جرّب المساعد":["Essaie l’assistant","Try the assistant"],"خدمات MADINDZ":["Services MADINDZ","MADINDZ services"],"اكتب ما تريد، أو الصق الكود والخطأ، وستصلك نتيجة كاملة هنا.":["Écris ce que tu veux, ou colle le code et l’erreur, et tu recevras un résultat complet ici.","Write what you want, or paste the code and the error, and you will get a complete result here."],"مثال: اصنع صفحة فيها عنوان وزر… أو الصق الكود والخطأ هنا":["Exemple : crée une page avec un titre et un bouton… ou colle le code et l’erreur ici","Example: make a page with a heading and a button… or paste the code and error here"],"لا يُنفّذ شيء على جهازك من هذه الصفحة.":["Rien ne s’exécute sur ton appareil depuis cette page.","Nothing runs on your device from this page."],"احفظ المسودة":["Enregistrer le brouillon","Save the draft"],"الكود جاهز":["Code prêt","Code ready"],"مهمة":["Tâche","Task"],"نص مثال لمعاينة التنسيق.":["Texte exemple pour prévisualiser le style.","Sample text to preview the styling."],"معاينة":["Aperçu","Preview"],"زر":["Bouton","Button"],"خطأ":["Erreur","Error"],"الدخول برمز واتساب غير متاح.":["Connexion par code WhatsApp (bientôt) — aucun code envoyé pour l’instant.","WhatsApp code login (soon) — no code sent yet."],"محتوى ذكاء اصطناعي":["Contenu IA","AI content"],"صوت جزائري (في التجربة)":["Voix algérienne (bêta)","Algerian voice (beta)"],"الصوت الجزائري":["Voix algérienne","Algerian voice"],"صوت MADINDZ الثابت":["Voix MADINDZ fixe","Fixed MADINDZ voice"],"اختيار الصوت الجزائري":["Choix de la voix algérienne","Algerian voice choice"],"صوت جزائري واجد (في التجربة)":["Voix algérienne prête (bêta)","Algerian voice ready (beta)"],"— نضغطها WebP ونرفعها مؤقتاً برك، تتحذف بعد النشر. توافق؟":["— compressée en WebP, envoi temporaire, effacée après publication. D’accord ?","— compressed to WebP, temporary upload, deleted after publishing. OK?"],"إيه، ارفع مؤقتاً":["Oui, envoyer temporairement","Yes, upload temporarily"],"⏳ نضغط ونرفع مؤقتاً…":["⏳ Compression et envoi temporaire…","⏳ Compressing and uploading temporarily…"],"ترفعت مؤقتاً":["Envoyée temporairement","Uploaded temporarily"],"— تتحذف فوراً بعد النشر.":["— effacée aussitôt après publication.","— deleted instantly after publishing."],"ما قدرناش نرفعو الصورة درك — عاود، ولا ابعثها في المحادثة.":["Image impossible à envoyer — réessaie ou joins-la au chat.","Could not upload the image — retry or attach it in chat."],"تجدولت":["Planifié","Scheduled"],"— الطلبيات:":["— commandes :","— orders:"],"واتساب":["WhatsApp","WhatsApp"],"ثواني":["secondes","seconds"],"مثال محلي":["Exemple local","Local example"],"ث":["s","s"],"عادي":["Normal","Normal"],"↩️ تراجع":["↩️ Annuler","↩️ Undo"],"تقني":["Technique","Technical"],"راك ضيف.":["Tu es invité.","You are a guest."],"ابحث في محادثاتك":["Cherche dans tes discussions","Search your chats"],"امسح الذاكرة":["Effacer la mémoire définitivement","Delete memory permanently"],"اضغط مرتين للتأكيد":["Appuie deux fois pour confirmer","Press twice to confirm"],"النشر المباشر غير متاح":["Publication directe indisponible","Direct publishing unavailable"],"فكرتك تمر معاك:":["Ton idée te suit :","Your idea travels with you:"],"فكرتك ما تمرش:":["Ton idée ne te suit pas :","Your idea does not travel:"],"التمرير موقوف من الإعدادات — فعّلو باش الفكرة تمشي معاك":["Passage arrêté dans les réglages — active-le pour que l’idée te suive","Passing is off in settings — turn it on so your idea travels"],"اكتب فكرة في المحادثة وتمر معاك هنا":["Écris une idée dans le chat, elle te suit ici","Write an idea in chat and it travels here"],"الوضع":["Mode","Mode"],"الأماكن":["Lieux","Places"],"النبرة":["Ton","Tone"],"فكرتك":["Ton idée","Your idea"],"اختيار اللغة":["Choix de la langue","Language choice"],"النبرة الافتراضية":["Ton par défaut","Default tone"],"خط كبير":["Grand texte","Large text"],"التحسين التلقائي":["Amélioration automatique","Automatic improvement"],"الفكرة تمر معاك":["Ton idée te suit","Your idea travels"],"الذاكرة الذكية":["Mémoire intelligente","Smart memory"],"موافقة قبل الحفظ":["Accord avant sauvegarde","Approval before saving"],"الإعدادات":["Réglages","Settings"],"محادثاتي":["Mes discussions","My chats"],"ثبّت ولا نحّي التثبيت":["Épingler ou désépingler","Pin or unpin"],"أرشف ولا رجّع":["Archiver ou restaurer","Archive or restore"],"امسح المحادثة":["Effacer la discussion","Delete chat"],"اختيار الصوت":["Choix de la voix","Voice choice"],"ذكرى جديدة":["Nouvelle mémoire","New memory"],"استورد ملف MADINDZ":["Importer un fichier MADINDZ","Import MADINDZ file"],"عدّل الذكرى":["Modifier la mémoire","Edit memory"],"امسح الذكرى":["Effacer la mémoire","Delete memory"],"نص الذكرى":["Texte de la mémoire","Memory text"],"احفظ":["Sauvegarder","Save"],"لا":["Non","No"],"ما عندكش ذكريات محفوظة درك.":["Aucune mémoire gardée pour l’instant.","No saved memories yet."],"من ذاكرتك المحفوظة":["Depuis ta mémoire gardée","From your saved memory"],"الخادم ما جاوبش — هذي نسخة هذا الجهاز برك":["Serveur sans réponse — copie de cet appareil seulement","Server did not answer — this device copy only"],"محادثة":["Discussion","Chat"],"لا يوجد اتصال، وفكرتك محفوظة هنا؛ أرسلها عند عودة الإنترنت.":["Pas de connexion ; ton idée est gardée ici, envoie-la au retour d’Internet.","No connection; your idea is kept here, send it when the internet returns."],"أنت دون اتصال، ولم يضع شيء.":["Tu es hors ligne, et rien n’est perdu.","You are offline, and nothing is lost."],"أنت دون اتصال؛ يمكنك الكتابة، والإرسال ينتظر عودة الإنترنت.":["Tu es hors ligne ; tu peux écrire, l’envoi attend le retour d’Internet.","You are offline; you can write, sending waits for the internet to return."],"عاد الاتصال، ويمكنك الإرسال الآن.":["Connexion revenue, tu peux envoyer maintenant.","Connection is back; you can send now."],"هذا الملف غير مقبول هنا؛ تحقق من النوع والحجم ثم حاول مجدداً.":["Ce fichier n’est pas accepté ici ; vérifie le type et la taille puis réessaie.","This file is not accepted here; check the type and size, then try again."],"انتهت الجلسة؛ سجّل الدخول مجدداً، وأعمالك محفوظة.":["Session terminée ; reconnecte-toi, tes travaux sont gardés.","Session ended; sign in again, your work is kept."],"طلبات كثيرة الآن؛ انتظر قليلاً وحاول مجدداً، ولم يضع شيء.":["Trop de demandes maintenant ; attends un peu et réessaie, rien n’est perdu.","Too many requests now; wait a little and try again, nothing is lost."],"طال الاتصال كثيراً؛ عملك محفوظ، حاول مجدداً.":["La connexion a trop duré ; ton travail est gardé, réessaie.","The connection took too long; your work is kept, try again."],"حدث خلل صغير؛ عملك باقٍ هنا، حاول مجدداً.":["Petit souci ; ton travail reste ici, réessaie.","A small glitch happened; your work stays here, try again."],"توقفت، وأُلغيت الرسائل المنتظرة.":["Arrêté, et les messages en attente sont annulés.","Stopped, and queued messages are cancelled."],"تم مسح المحادثة فقط. اضغط «مسح» مرة أخرى للتراجع خلال عشر ثوانٍ.":["Discussion effacée seulement. Appuie encore sur « Effacer » sous dix secondes pour annuler.","Chat cleared only. Press “Clear” again within ten seconds to undo."],"تعذّر مسح المحادثة الآن.":["Effacement de la discussion impossible maintenant.","Could not clear the chat just now."],"وسائط الاستوديو تبقى على جهازك ولا تُرفع، عدا طلب خلفية ملعب اختياري يرسل اسم الفريق والأسلوب فقط.":["Les médias du Studio restent sur ton appareil et ne sont pas envoyés, sauf la demande optionnelle de fond de stade qui envoie seulement le nom de l’équipe et le style.","Studio media stays on your device and is not uploaded, except an optional stadium-background request that sends only the team name and style."],"المزودون المستعملون: Cloudflare Workers AI أساساً، وعند الحاجة Groq أو OpenRouter، وGoogle Gemini أو SambaNova بموافقة صريحة فقط، والبحث عند الحاجة عبر Tavily أو SerpApi. محركات معالجة الوسائط في الاستوديو تُنزَّل من شبكات jsDelivr وunpkg وGoogle فيصلها عنوان اتصالك كما في أي تنزيل. زر خلفية الملعب الأقوى يرسل اسم الفريق والأسلوب فقط لتوليد الخلفية، وصورتك نفسها لا تُرفع.":["Fournisseurs utilisés : Cloudflare Workers AI principalement, Groq ou OpenRouter si besoin, Google Gemini ou SambaNova seulement avec accord explicite, et la recherche via Tavily ou SerpApi si besoin. Les moteurs média du Studio sont téléchargés depuis jsDelivr, unpkg et Google, qui reçoivent ton adresse de connexion comme pour tout téléchargement. Le bouton de fond de stade renforcé envoie seulement le nom de l’équipe et le style pour générer le fond ; ta photo elle-même n’est pas envoyée.","Providers used: Cloudflare Workers AI mainly, Groq or OpenRouter when needed, Google Gemini or SambaNova only with explicit consent, and search via Tavily or SerpApi when needed. Studio media engines are downloaded from jsDelivr, unpkg and Google, which receive your connection address as with any download. The stronger stadium-background button sends only the team name and style to generate the background; your photo itself is not uploaded."],"الصور والفيديوهات التي تعمل عليها في الاستوديو تبقى على جهازك ولا تُرفع.":["Les photos et vidéos que tu traites dans le Studio restent sur ton appareil et ne sont pas envoyées.","Photos and videos you work on in Studio stay on your device and are not uploaded."],"دون حساب، يمكنك استعمال المساعد والاستوديو والمنشورات للتحضير دون تسجيل.":["Sans compte, tu peux utiliser l’assistant, le Studio et les Publications pour préparer sans inscription.","Without an account, you can use the assistant, Studio and Posts to prepare without signing up."],"تحويل فيديو":["Convertir une vidéo","Convert video"],"أوقف التسجيل":["Arrêter l’enregistrement","Stop recording"],"اسمع صوتك":["Écouter ta voix","Listen to your voice"],"وصلت نتيجة ناقصة أو كود غير مغلق، فلم نفعّل الموافقة. عدّل الطلب وحاول مجدداً.":["Résultat incomplet ou code non fermé : approbation non activée. Modifiez la demande et réessayez.","Incomplete result or unclosed code, so approval stays off. Edit the request and try again."],"تم النسخ ✓":["Copié ✓","Copied ✓"],"يُرسل النص إلى واتساب، والصورة تبقى عندك لترفقها بنفسك.":["Le texte part vers WhatsApp ; l’image reste chez toi pour la joindre toi-même.","The text goes to WhatsApp; the image stays with you to attach yourself."],"المنشور جاهز على جهازك، ولم يُرفع أو يُنشر شيء.":["Publication prête sur ton appareil, rien n’a été envoyé ni publié.","Post ready on your device; nothing was uploaded or published."],"ارجع إلى المحادثة":["Retour à la discussion","Back to chat"],"طعام":["Restauration","Food"],"أوافق":["Approuver","Approve"],"أرفض":["Refuser","Reject"],"تعذّر جلب خلفية أقوى الآن، فبقيت الخلفية المرسومة، وصورتك لم تُرفع.":["Fond renforcé indisponible pour le moment ; le fond dessiné reste, et ta photo n’a pas été envoyée.","Stronger background unavailable right now; the drawn background stays, and your photo was not uploaded."],"استوديو":["Studio","Studio"],"منشورات":["Publications","Posts"],"جهازك":["Appareil","Device"],"يصنع":["Créer","Create"],"كمّل من هنا":["Continue ici","Continue here"],"اختياري":["optionnel","optional"],"فيديو من نص برك":["Vidéo depuis un texte","Video from text only"],"جملة وحدة → فيديو 9:16 بصوت مولّد، بلا رفع":["Une phrase → vidéo 9:16 avec son généré, sans envoi","One sentence → 9:16 video with generated sound, no upload"],"صوّر، صمّم، انشر":["Photo, design, publication","Photo, design, publish"],"صوّر، راجع، وافق":["Photo, révision, accord","Photo, review, approve"],"الطلبيات":["Commandes","Orders"],"الجدولة":["Planification","Scheduling"],"صفحة محلك":["Page de ta boutique","Your shop page"],"واجهة تليق بخدمتك":["Une vitrine à la hauteur de ton service","A storefront worthy of your service"],"يدعم ويدعموه":["Ils se soutiennent","They support each other"],"النتيجة جاهزة؟ ابعثها لـ Poster ←":["Résultat prêt ? Envoie-le à Poster ←","Result ready? Send it to Poster ←"],"ارجع للمحادثة — كمّل من هنا":["Retour au chat — continue ici","Back to chat — continue here"],"خاصة صورة ولا فيديو؟ رجّعها لـ Studio ←":["Besoin d’une image ou vidéo ? Retour à Studio ←","Need an image or video? Back to Studio ←"],"إعداد واحد، الكل يستفاد":["Un réglage, tout en profite","One setting, everything benefits"],"ضيف":["Invité","Guest"],"كلش خدام بلا حساب. رسالتك تروح للذكاء باش يجاوبك، والذاكرة ما تحفظ غير النص وبموافقتك.":["Tout marche sans compte. Ton message va à l’IA pour répondre; la mémoire ne garde que du texte, avec ton accord.","Everything works without an account. Your message goes to the AI to reply; memory keeps text only, with your approval."],"الحساب غير للحفظ والمزامنة بين أجهزتك — ماشي شرط للتجربة.":["Le compte sert seulement à sauvegarder et synchroniser — pas requis pour essayer.","An account is only for saving and syncing — not required to try."],"كيف يخدم:":["Fonctionnement :","How it works:"],"الفي التجربة بصراحة:":["Bêta, honnêtement :","Beta, honestly:"],"المحادثة والميك والرفع والذاكرة مربوطين بالخدمات. Studio وPoster مازالو قريباً، وحتى حاجة ما تتنشر بلا موافقتك.":["Chat, micro, envoi et mémoire sont connectés. Studio et Poster arrivent; rien sans ton accord.","Chat, mic, upload and memory are connected. Studio and Poster are coming; nothing without your approval."],"ارجع للمحادثة":["Retour au chat","Back to chat"],"تمسحت الذاكرة.":["Mémoire effacée.","Memory deleted."],"المحادثة والفكرة راحوا من هنا، والذاكرة ولات موقوفة. المظهر وحجم الخط بقاو كيما خيّرتهم.":["Chat et idée effacés ici, mémoire arrêtée. Apparence et taille de texte conservées.","Chat and idea deleted here, memory off. Appearance and text size kept."],"Studio على جهازك":["Studio sur ton appareil","Studio on your device"],"— بلا رفع، بلا حفظ.":["— sans envoi, sans conservation.","— no upload, no saving."],"Poster بموافقتك":["Poster avec ton accord","Poster with your approval"],"— حتى حاجة ما تتنشر بلا ما توافق.":["— rien sans ton accord.","— nothing without your approval."],"النص":["Texte","Text"],"واتساب الطلبيات":["WhatsApp des commandes","Orders WhatsApp"],"نوافق على النشر":["J’approuve la publication","I approve publishing"],"انشر بموافقتي":["Publier avec mon accord","Publish with my approval"],"محفوظة هنا":["Gardées ici","Saved here"],"يفهم":["comprend","understands"],"تنظّم الكل":["organise tout","organizes everything"],"ابحث في محادثاتك…":["Cherche dans tes discussions…","Search your chats…"],"بيّن المؤرشفة":["Afficher les archivées","Show archived"],"ما عندكش محادثات هنا درك — ابدأ وحدة وترجع تلقاها.":["Aucune discussion ici — commence-en une et retrouve-la.","No chats here yet — start one and find it again."],"الصوت والقراءة":["Voix et lecture","Voice and reading"],"كل رد يتقرا بصوت بعد ما يكمل":["Chaque réponse est lue à voix haute","Every reply is read aloud when done"],"سرعة القراءة":["Vitesse de lecture","Reading speed"],"طبقة الصوت":["Hauteur de la voix","Voice pitch"],"الصوت":["Voix","Voice"],"أوضح صوت عربي في جهازك يختار وحدو — بلا رفع وبلا حفظ":["La voix arabe la plus claire est choisie automatiquement","Clearest Arabic device voice, chosen automatically"],"الأوضح للدارجة (تلقائي)":["La plus claire pour la darija (auto)","Clearest for Darija (auto)"],"جرّب الصوت":["Essayer la voix","Try the voice"],"سلام، أنا MADINDZ ونفهمك بالدارجة":["Bonjour, je suis MADINDZ et je te comprends.","Hello, I am MADINDZ and I understand you."],"ذكرياتي المحفوظة":["Mes mémoires","My saved memories"],"نص برك، بموافقتك قبل الحفظ — لا صور لا فيديوهات. تقدر تعدّل ولا تمسح أي ذكرى.":["Texte uniquement, avec ton accord — aucune image ni vidéo. Modifie ou efface chaque mémoire.","Text only, with your approval — no images or videos. Edit or delete any memory."],"اضغط «جيب ذكرياتي» باش تشوف واش تحفظ.":["Appuie sur « Charger mes mémoires » pour voir ce qui est gardé.","Press “Load my memories” to see what is saved."],"جيب ذكرياتي":["Charger mes mémoires","Load my memories"],"من ذاكرتك المحفوظة إذا واجدة":["Depuis ta mémoire gardée si disponible","From your saved memory if available"],"زيد ذكرى بيدك":["Ajouter une mémoire","Add a memory"],"نص قصير برك":["Texte court uniquement","Short text only"],"مثال: محلي يبيع عسل طبيعي":["Exemple : ma boutique vend du miel naturel","Example: my shop sells natural honey"],"نوافق على حفظ هذا النص في الذاكرة":["J’approuve la sauvegarde de ce texte","I approve saving this text to memory"],"احفظ الذكرى":["Sauvegarder la mémoire","Save memory"],"بلا موافقة ما يتحفظ والو":["Rien sans ton accord","Nothing without your approval"],"حسابي والنقل بين الأجهزة":["Mon compte et transfert","My account and transfer"],"صدّر كلش للنقل":["Tout exporter pour transférer","Export all for transfer"],"محادثات + ذكريات + إعدادات، بلا صور لا فيديوهات":["Discussions + mémoires + réglages, sans images ni vidéos","Chats + memories + settings, no images or videos"],"استورد من جهاز آخر":["Importer depuis un autre appareil","Import from another device"],"ملف صدّرتو من MADINDZ":["Fichier exporté de MADINDZ","File exported from MADINDZ"],"اسمع":["Écouter","Listen"],"رسالة":["Message","messages"],"مؤرشفة":["archivée","archived"],"المحادثة":["Discussion","Chat"],"الدخول بـ Gmail":["Entrer avec Gmail","Sign in with Gmail"],"بلا كلمة سر هنا. OAuth ما هوش مربوط درك — الزر يبان ويتفعّل كي يتربط.":["Sans mot de passe ici. OAuth n’est pas encore relié — le bouton s’activera quand il le sera.","No password here. OAuth is not connected yet — the button will activate when it is."],"الاسم":["Nom","Name"],"البريد":["E-mail","Email"],"موافق على حفظ بريدي للحساب برك":["J’accepte de garder mon e-mail pour le compte uniquement","I agree to keep my email for the account only"],"إنشاء حساب بالبريد":["Créer un compte par e-mail","Create account by email"],"بلا كلمة سر: رابط تأكيد للبريد، والذاكرة نص برك وبموافقتك.":["Sans mot de passe : lien de confirmation par e-mail, mémoire texte uniquement avec ton accord.","No password: email confirmation link, memory text only with your approval."],"المحادثة والميك والرفع والذاكرة مربوطين بالخدمات. Studio على جهازك وPoster بالموافقة والجدولة، وحتى حاجة ما تتنشر بلا موافقتك.":["Chat, micro, envoi et mémoire sont connectés. Studio sur ton appareil, Poster avec ton accord et planification; rien sans ton accord.","Chat, mic, upload and memory are connected. Studio on your device, Poster with approval and scheduling; nothing without your approval."],"لوحة أعمالي":["Mes travaux","My work"],"كل واحد يشوف أعمالو برك: مهام، وسائط، ذاكرة، محادثات.":["Chacun ne voit que ses travaux : tâches, médias, mémoire, discussions.","Everyone sees only their own work: jobs, media, memory, chats."],"جيب أعمالي":["Charger mes travaux","Load my work"],"تتزامن محادثات هذا الجهاز مع حسابك ولا جهازك":["Synchronise les discussions de cet appareil avec ton compte ou appareil","Syncs this device chats with your account or device"],"— اخترها":["— choisir","— choose"],"اخترها":["choisir","choose"],"اكتب طلبك ولا ارفع ملف، راجع النتيجة، وكمّل في نفس المحادثة.":["Écris ta demande ou envoie un fichier, relis le résultat et continue dans la même discussion.","Write your request or upload a file, review the result, and continue in the same conversation."],"يبعث طلبك":["envoie ta demande","sends your request"],"يوقف الرد":["arrête la réponse","stops the reply"],"يزيد ملف ولا صورة":["ajoute un fichier ou une image","adds a file or image"],"يحوّل كلامك لنص تراجعو قبل الإرسال":["transforme ta voix en texte à relire avant envoi","turns your voice into text you review before sending"],"تبدأ محادثة جديدة":["commence une nouvelle discussion","starts a new conversation"],"تبدّل المظهر واللغة والذاكرة":["change l’apparence, la langue et la mémoire","changes appearance, language and memory"],"صور وفيديو على جهازك":["images et vidéo sur ton appareil","images and video on your device"],"يحضّر منشور وطلبيات، والنشر بموافقتك":["prépare publications et commandes, publication avec ton accord","prepares posts and orders, publishing with your approval"],"شروط الاستخدام:":["Conditions :","Terms:"],"راجع النتيجة قبل استعمالها ولا نشرها. الذاكرة نص وبموافقتك، وتقدر تصدّر بياناتك ولا تمسحها من الإعدادات.":["Relis le résultat avant de l’utiliser ou de le publier. La mémoire est en texte et avec ton accord ; tu peux exporter ou effacer tes données dans les réglages.","Review the result before using or publishing it. Memory is text with your approval, and you can export or delete your data in Settings."],"حذف البيانات":["Suppression des données","Data deletion"],"هاك نتيجة واجدة":["Résultat prêt","Result ready"],"بلا حساب":["Sans compte","No account needed"],"أعمق":["Approfondir","Deeper"],"الاستوديو":["Studio","Studio"],"رجعت ذاكرتك.":["Ta mémoire est revenue.","Your memory is back."],"اضغط للتراجع":["Appuie pour annuler","Tap to undo"],"نقرة واحدة":["Un seul appui","One tap"],"تم مسح الذاكرة — تراجع":["Mémoire effacée — annuler","Memory cleared — undo"],"تم المسح محليًا — تراجع":["Effacé localement — annuler","Cleared locally — undo"],"اكتب جملة واضغط «اصنع الفيديو».":["Écris une phrase et appuie sur « Créer la vidéo ».","Write a sentence and press “Create video”."],"الاستوديو — صورة وفيديو":["Studio — Image et vidéo","Studio — Image and video"],"صورة وفيديو على جهازك، دون رفع.":["Image et vidéo sur ton appareil, sans envoi.","Image and video on your device, no upload."],"افتح الاستوديو":["Ouvrir le Studio","Open Studio"],"أدوات الاستوديو":["Outils du Studio","Studio tools"],"اكتب جملة واحدة، والباقي علينا.":["Écris une phrase, on s’occupe du reste.","Write one sentence, we handle the rest."],"التقط صورة، اختر فريقك، والملصق يُجهَّز على جهازك دون رفع.":["Prends une photo, choisis ton équipe, l’affiche se prépare sur ton appareil sans envoi.","Take a photo, choose your team, the poster is made on your device with no upload."],"اختر فريقك":["Choisis ton équipe","Choose your team"],"تعذّر حفظ الموافقة في هذا المتصفح، الذاكرة بقيت مطفأة.":["Impossible d’enregistrer l’accord dans ce navigateur, la mémoire reste éteinte.","Could not save consent in this browser, memory stays off."],"تزادو 5 ملفات، والباقي ما تزادش — ابعت.":["5 fichiers ajoutés, le reste non — envoie.","5 files added, the rest were not — send."],"تعذّر النسخ الآن":["Copie impossible pour le moment","Copy failed for now"],"ميثاق الأمان":["Charte de sécurité","Safety charter"],"ارفع صورة السلعة أو اكتبها، والنتيجة تُجهَّز هنا.":["Joins la photo du produit ou écris-la, le résultat se prépare ici.","Attach the product photo or write it, the result is prepared here."],"اكتب طلبك، والجواب يصلك هنا.":["Écris ta demande, la réponse arrive ici.","Write your request, the answer arrives here."],"التنفيذ على جهازك غير متاح بعد، لكن نشرح لك ونرافقك خطوة بخطوة هنا. كل فعل بموافقتك.":["L’exécution sur ton appareil n’est pas encore disponible, mais on t’explique et on t’accompagne ici, étape par étape. Chaque action avec ton accord.","Running on your device is not available yet, but we explain and guide you here step by step. Every action with your approval."],"ماذا تبيع؟":["Que vends-tu ?","What do you sell?"],"صورة أو كلمة، والنتيجة جاهزة هنا.":["Une photo ou un mot, et le résultat est prêt ici.","A photo or a word, and the result is ready here."],"اكتب السلعة أو ارفع صورتها…":["Écris le produit ou joins sa photo…","Write the product or attach its photo…"],"رجوع":["Retour","Back"],"معالجة محلية على جهازك":["Traitement local sur ton appareil","Local processing on your device"],"مسودة محفوظة على جهازك · تُحذف وحدها بعد 24 ساعة":["Brouillon gardé sur ton appareil · effacé après 24 h","Draft kept on your device · deleted after 24 hours"],"المسودة في هذه الصفحة فقط · لم يُرفع شيء":["Brouillon dans cette page seulement · rien n’a été envoyé","Draft in this page only · nothing was uploaded"],"أفعال إضافية":["Plus d’actions","More actions"],"جواب أعمق":["Réponse précise","Deeper answer"],"جديدة":["Nouvelle","New"],"سجّل صوتك":["Dicter","Dictate"],"لخّص":["Résumer","Summarize"],"بالدارجة":["En darija","In Darija"],"قصّر":["Raccourcir","Shorter"],"مثال":["Exemple","Example"],"الخطوة الجاية":["Étape suivante","Next step"],"محادثة جديدة":["Nouvelle discussion","New chat"],"بضغطة وحدة":["En un tap","One tap"],"نشر فيسبوك/إنستغرام — قريباً":["Publier sur Facebook/Instagram — bientôt","Publish to Facebook/Instagram — soon"],"متقدم — للمتمرسين برك":["Avancé — pour les habitués","Advanced — for regulars"],"سجّل مجاناً":["Inscription gratuite","Register free"],"مسح":["Effacer","Clear"],"امسح المسودة":["Effacer le brouillon","Clear draft"],"وقّف":["Arrêter","Stop"],"ابعت":["Envoyer","Send"],"ارفع":["Joindre","Attach"],"أفكار أخرى":["Autres idées","More ideas"],"ابدأ":["Commencer","Start"],"عام":["Général","General"],"كمّل وين حبست.":["Reprends où tu t’es arrêté.","Pick up where you left off."],"غير مربوط":["Non connecté","Not connected"],"جهّز الخطة":["Préparer le plan","Prepare the plan"],"نوافق على هاد الفعل":["J’approuve cette action","I approve this action"],"نرفض":["Refuser","Decline"],"إيقاف":["Arrêter","Stop"],"افتح تطبيق":["Ouvrir une application","Open an app"],"افتح رابط":["Ouvrir un lien","Open a link"],"اكتب نص":["Écrire un texte","Type text"],"اضغط زر":["Appuyer sur un bouton","Press a button"],"ابعث رسالة":["Envoyer un message","Send a message"],"انشر":["Publier","Publish"],"حرّك ملف":["Déplacer un fichier","Move a file"],"الخصوصية":["Confidentialité","Privacy"],"الشروط":["Conditions","Terms"],"ثابت":["Fixe","Fixed"],"قاعدة ثابتة":["Règle fixe","Fixed rule"],"أغلق ×":["Fermer ×","Close ×"],"الطيار الآلي":["Pilote automatique","Autopilot"],"يجهّز برك — الخارجي بموافقتك":["Prépare seulement — l’externe avec ton accord","Prepares only — external actions need your approval"],"اكتب أو تحدث كما تتكلم: يفهم MADINDZ الدارجة الجزائرية والتونسية والمغربية، ويجهز إعلاناً أو نصاً أو ترجمة أو منشوراً بصورة تراجعه وتوافق عليه. جرّب دون حساب.":["Écris ou parle comme tu parles : MADINDZ te comprend en darija algérienne et te prépare une annonce, un texte, une traduction ou une publication avec image, à relire et valider. Essaie sans compte.","Type or talk just like you speak: MADINDZ understands you in Algerian Darija and prepares an ad, text, translation, or post with an image for you to review and approve. Try it without an account."],"تطبيق ويب بالدارجة الجزائرية يحوّل طلب الزائر إلى نتيجة قابلة للمراجعة داخل محادثة وحدة، مع Studio للصور والفيديو وPoster لتحضير المنشورات.":["Application web en darija algérienne qui transforme la demande du visiteur en résultat à relire dans une seule conversation, avec Studio pour les images et vidéos et Poster pour préparer les publications.","A web app in Algerian Darija that turns a visitor's request into a reviewable result in one conversation, with Studio for images and video and Poster for preparing posts."],"تابعنا — MADINDZ":["Suis-nous — MADINDZ","Follow us — MADINDZ"],"اكتب طلبك هنا…":["Écris ta demande ici…","Write your request here…"],"دارجة":["Darija","Darija"],"عينة صوت مصطفى المعتمدة، 15 ثانية بسرعة 1.25":["Échantillon vocal approuvé de Mustapha, 15 secondes à vitesse 1.25","Mustapha's approved voice sample, 15 seconds at 1.25 speed"],"اسمك":["Ton nom","Your name"],"روح لخانة الكتابة":["Aller au champ de saisie","Go to the text box"],"اشرح لي":["Explique-moi","Explain to me"],"المعاينة تبان هنا":["L'aperçu s'affichera ici","The preview will appear here"],"Poster — منشورات وطلبيات":["Poster — publications et commandes","Poster — posts and orders"],"أحسن وقت مقترح ويبان مصدره":["Meilleur moment suggéré, avec sa source affichée","Best suggested time, with its source shown"],"الذاكرة":["Mémoire","Memory"],"نهاري":["Clair","Light"],"سجّل مجاناً باش يبان المتقدم وتتزامن خدمتك — وتقدر تكمّل كضيف، النتيجة ما تتحبسش.":["Inscris-toi gratuitement pour afficher l'avancé et synchroniser ton travail — tu peux aussi continuer en invité, le résultat n'est pas bloqué.","Sign up free to unlock advanced features and sync your work — or continue as a guest; your result won't be blocked."],"المدة الأصلية 0:18، عند 1.25× حوالي 0:15":["Durée d'origine 0:18, à 1.25× environ 0:15","Original length 0:18, at 1.25× about 0:15"],"ما تريده في جهازك، بجملة واضحة":["Ce qu'il veut faire sur ton appareil, en une phrase claire","What it wants to do on your device, in one clear sentence"],"أو ترفض، وكل فعل بموافقته وحده":["ou refuse — chaque action séparément, une autorisation ne couvre pas la suivante","or decline — each action separately; one approval doesn't cover the next"],"بلا كلمة سر: يوصلك رابط دخول لبريدك، يخلص في 15 دقيقة. الذاكرة نص برك وبموافقتك.":["Sans mot de passe : un lien de connexion arrive dans ta boîte mail et expire dans 15 minutes. La mémoire n'est que du texte, avec ton accord.","No password: a sign-in link arrives in your email and expires in 15 minutes. Memory is text only, and only with your consent."],"الرمز":["Code","Code"],"سياسة الخصوصية":["Politique de confidentialité","Privacy policy"],"مازال في التجربة: مجاني وبصدق، بلا أرقام وهمية.":["Encore en test : gratuit et honnête, sans chiffres inventés.","Still in testing: free and honest, with no made-up numbers."],"تيك توك":["TikTok","TikTok"],"التحقق الأمني":["Vérification de sécurité","Security check"],"نوع الفعل":["Type d'action","Action type"],"مسودة محفوظة على جهازك برك · تتمسح وحدها بعد 24 ساعة":["Brouillon enregistré sur ton appareil uniquement · supprimé automatiquement après 24 heures","Draft saved on your device only · deleted automatically after 24 hours"],"الذاكرة موقوفة — ما يتحفظ والو.":["Mémoire désactivée — rien n'est enregistré.","Memory is off — nothing is saved."],"وهران":["Oran","Oran"],"البليدة":["Blida","Blida"],"مستغانم":["Mostaganem","Mostaganem"],"\\nالسعر:":["\\nPrix :","\\nPrice:"],"ملف منظم لـ«":["Fiche organisée pour «","Organized file for «"],"»:\\n1) الهدف في جملة وحدة.\\n2) أصغر خطوة تقدر تديرها درك.\\n3) واش تحتاج، وواش تقدر تأجلو.\\n4) مراجعة قصيرة قبل أي إرسال ولا نشر.":["»:\\n1) L'objectif en une phrase.\\n2) La plus petite étape que tu peux faire maintenant.\\n3) Ce qu'il te faut, et ce que tu peux reporter.\\n4) Une relecture rapide avant tout envoi ou publication.","»:\\n1) The goal in one sentence.\\n2) The smallest step you can take right now.\\n3) What you need, and what you can postpone.\\n4) A quick review before any sending or publishing."],"\">تجارة</span><span class=\"localBadge\">معالجة محلية على جهازك</span></div>":["\">Commerce</span><span class=\"localBadge\">Traitement local sur ton appareil</span></div>","\">Commerce</span><span class=\"localBadge\">Local processing on your device</span></div>"],"<button type=\"button\" data-adaptive-pipeline>عاود التجهيز</button></div>":["<button type=\"button\" data-adaptive-pipeline>Repréparer</button></div>","<button type=\"button\" data-adaptive-pipeline>Prepare again</button></div>"],"<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-local-copy>انسخ النتيجة</button></div>":["<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-local-copy>Copier le résultat</button></div>","<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-local-copy>Copy the result</button></div>"],"<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-tech-ask>جاوبني هنا</button></div>":["<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-tech-ask>Réponds-moi ici</button></div>","<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-tech-ask>Answer me here</button></div>"],"تمسحت المسودة والنتيجة — ما بقى حتى نص سلعة.":["Le brouillon et le résultat ont été supprimés — il ne reste aucun texte produit.","Draft and result deleted — no product text remains."],"\\n\\n[ملف مرفق]\\n":["\\n\\n[Fichier joint]\\n","\\n\\n[Attached file]\\n"],"<p class=\"proMeta\">Studio · تصميم على جهازك — ماشي صورة حقيقية.</p>":["<p class=\"proMeta\">Studio · Design sur ton appareil — ce n'est pas une vraie photo.</p>","<p class=\"proMeta\">Studio · Designed on your device — not a real photo.</p>"],"<div class=\"card\"><b>كيفاه تطلب</b><p>رسالة وحدة وتكمل في واتساب.</p></div></section>":["<div class=\"card\"><b>Comment commander</b><p>Un seul message, puis tu termines sur WhatsApp.</p></div></section>","<div class=\"card\"><b>How to order</b><p>One message and you finish on WhatsApp.</p></div></section>"],"<div class=\"siteRow\"><div class=\"siteBox\"><b>واش نقدمو</b><p>خدمة مفهومة، بلا تعقيد.</p></div>":["<div class=\"siteRow\"><div class=\"siteBox\"><b>Ce que nous proposons</b><p>Un service clair, sans complication.</p></div>","<div class=\"siteRow\"><div class=\"siteBox\"><b>What we offer</b><p>A clear service, no hassle.</p></div>"],"نزّل النموذج HTML":["Télécharger le modèle HTML","Download the HTML template"],"اكتب فكرة في سطر واحد ولا ارفع ملف، ومن بعد ابعث.":["Écris une idée en une ligne ou joins un fichier, puis envoie.","Write an idea in one line or upload a file, then send."],"[حسّن الفكرة قبل الرد، النبرة:":["[Améliore l'idée avant de répondre, ton :","[Improve the idea before replying, tone:"],"جواب موثّق ·":["Réponse vérifiée ·","Verified answer ·"],"طلبات كثيرة في وقت قصير. فكرتك محفوظة هنا، انتظر قليلاً وحاول مجدداً.":["Nous avons reçu beaucoup de demandes en peu de temps. Cette limite protège ton compte et le service gratuit — ton idée est enregistrée ici, attends un peu et réessaie.","We've received many requests in a short time. This limit protects your account and the free service — your idea is saved here; wait a bit and try again."],"محتواك المكتوب في Poster برك":["Ton contenu écrit dans Poster uniquement","Your written content in Poster only"],"الخط كبر في المحادثة.":["Le texte a grandi dans la conversation.","Text got bigger in the chat."],"الطيار الآلي خدام: يجهّز، والخارجي بموافقتك.":["Le pilote automatique est actif : il prépare, et l'externe reste soumis à ton accord.","Autopilot is on: it prepares things, and anything external needs your approval."],"الذاكرة تحتاج موافقتك أولاً — جاوب في المحادثة.":["La mémoire a d'abord besoin de ton accord — réponds dans la conversation.","Memory needs your approval first — answer in the chat."],"سلام! رجعنا للمحادثة — القلب هنا.":["Salut ! De retour dans la conversation — le cœur est ici.","Hi! Back to the chat — the heart is here."],"الكتابة بالصوت ما تخدمش في هذا المتصفح — جرّب Chrome، ولا اكتب بيدك.":["La saisie vocale ne fonctionne pas dans ce navigateur — essaie Chrome, ou écris à la main.","Voice typing doesn't work in this browser — try Chrome, or type by hand."],"ما قدرناش نشغّلو الميكروفون، عاود جرّب.":["Impossible de démarrer le microphone, réessaie.","We couldn't start the microphone; try again."],"ما كملش الدخول — كمّل كضيف.":["Connexion non terminée — continue en invité.","Sign-in didn't finish — continue as a guest."],"كمّل كضيف — كلش خدام.":["Continue en invité — tout fonctionne.","Continue as a guest — everything works."],"مسجّل":["Connecté","Signed in"],"راك بلا اتصال — ما ضاع والو.":["Tu es hors ligne — rien n'est perdu.","You're offline — nothing is lost."],"خلصت الجلسة — سجّل من جديد، أعمالك محفوظة.":["Session expirée — reconnecte-toi, ton travail est enregistré.","Session expired — sign in again; your work is saved."],"المحادثة ما بداتش في هذا المتصفح. اضغط الزر، نمسحو الكاش القديم ونعاودو التحميل — بياناتك ما تتمسش.":["La conversation n'a pas démarré dans ce navigateur. Appuie sur le bouton : nous effacerons l'ancien cache et rechargerons — tes données ne seront pas touchées.","The chat didn't start in this browser. Tap the button and we'll clear the old cache and reload — your data won't be touched."],"↩️ رجعت للقائمة.":["↩️ Retour au menu.","↩️ Back to the menu."],");\n out=out.replace(/النشر ما كملش: (.+?) — ما تنشر والو\\./,(m,x)=>\n  lang==='fr'?":[");\n out=out.replace(/La publication n'a pas abouti : (.+?) — rien n'a été publié\\./,(m,x)=>\n  lang==='fr'?",");\n out=out.replace(/Publishing didn't finish: (.+?) — nothing was published\\./,(m,x)=>\n  lang==='fr'?"],"<span class=\"tag\">MADINDZ · نتيجة مشتركة</span>":["<span class=\"tag\">MADINDZ · Résultat partagé</span>","<span class=\"tag\">MADINDZ · Shared result</span>"],"خدمة:":["Service :","Service:"],"<div class=\"proResume\"><b> نكملو من وين حبست؟</b><p>":["<div class=\"proResume\"><b> On continue là où tu t'es arrêté ?</b><p>","<div class=\"proResume\"><b> Shall we continue where you left off?</b><p>"],"#الجزائر":["#Algérie","#Algeria"],"<p>صفحة تجريبية من MADINDZ — عدّلها قبل النشر</p></body></html>":["<p>Page de test de MADINDZ — modifie-la avant de publier</p></body></html>","<p>MADINDZ test page — edit it before publishing</p></body></html>"],"وقّف مؤقتاً</button>":["Mettre en pause</button>","Pause</button>"],"تلغى الطلب قبل ما يتبعث — ما تنشر والو.":["La demande a été annulée avant l'envoi — rien n'a été publié.","The request was cancelled before sending — nothing was published."],"</p><span class=\"siteCta\">اطلب في واتساب</span></section></div>":["</p><span class=\"siteCta\">Commander sur WhatsApp</span></section></div>","</p><span class=\"siteCta\">Order on WhatsApp</span></section></div>"],"\\n\\nالنقاط:\\n- الهدف\\n- المراحل\\n- المدة والتكلفة (تعمّرها انت، بلا أرقام مخترعة)":["\\n\\nPoints :\\n- Objectif\\n- Étapes\\n- Durée et coût (à remplir par toi, sans chiffres inventés)","\\n\\nPoints:\\n- Goal\\n- Steps\\n- Time and cost (you fill these in, no made-up numbers)"],"<img class=\"proImg\" alt=\"بطاقة العرض المصممة على جهازك\" src=\"":["<img class=\"proImg\" alt=\"Carte d'offre conçue sur ton appareil\" src=\"","<img class=\"proImg\" alt=\"Offer card designed on your device\" src=\""],"<div class=\"acts\"><button type=\"button\" data-pro-retry>عاود التصميم</button></div>":["<div class=\"acts\"><button type=\"button\" data-pro-retry>Refaire le design</button></div>","<div class=\"acts\"><button type=\"button\" data-pro-retry>Redo the design</button></div>"],"شارك برابط</button><button type=\"button\" data-pro-wa>":["Partager par lien</button><button type=\"button\" data-pro-wa>","Share via link</button><button type=\"button\" data-pro-wa>"],"نجدول بموافقتك…":["Planification avec ton accord…","Scheduling with your approval…"],"ما تجدولش درك — ما تنشر والو، والنتيجة بقات عندك. عاود بعد شوية.":["Pas de planification pour le moment — rien n'a été publié et le résultat reste chez toi. Réessaie dans un instant.","Not scheduled right now — nothing was published and the result stays with you. Try again in a bit."],"تحفظت بموافقتك — المرة الجاية نكملو من هنا.":["Enregistré avec ton accord — la prochaine fois, on continue d'ici.","Saved with your approval — next time we'll continue from here."],"إيه، احفظ</button><button type=\"button\" data-pro-no-remember>لا، ما تحفظش</button></div><div class=\"proStatus\" role=\"status\"></div>":["Oui, enregistrer</button><button type=\"button\" data-pro-no-remember>Non, ne pas enregistrer</button></div><div class=\"proStatus\" role=\"status\"></div>","Yes, save</button><button type=\"button\" data-pro-no-remember>No, don't save</button></div><div class=\"proStatus\" role=\"status\"></div>"],"قصّ 9:16 وترجمة":["Recadrage 9:16 et traduction","9:16 crop and translation"],"راني نسمعك… تكلّم بالدارجة":["Je t'écoute… parle en darija","I'm listening… speak in Darija"],"وضع الصوت يحتاج Chrome — ولا اكتب بيدك.":["Le mode vocal nécessite Chrome — ou écris à la main.","Voice mode needs Chrome — or type by hand."],"MADINDZ — العودة إلى المحادثة":["MADINDZ — Retour à la conversation","MADINDZ — Back to chat"],"جاهز":["Prêt","Ready"],"اكتب، وستظهر مهمتك هنا.":["Écris, et ta tâche apparaîtra ici.","Write, and your task will appear here."],"يبقى النص عندك حتى ترسله.":["Le texte reste chez toi jusqu'à l'envoi.","The text stays with you until you send it."],"فحص":["Vérifier","Check"],"للمراجعة":["À relire","For review"],"اكتب مهمتك التقنية واحصل على نتيجة آمنة، والتنفيذ بموافقتك.":["Écris ta tâche technique et obtiens un résultat sûr, exécution avec ton accord.","Write your technical task and get a safe result; execution only with your approval."],"أصبح صوتك نصاً، راجعه ثم اضغط «ابنِ الكود».":["Ta voix est devenue du texte : relis-le puis appuie sur « Générer le code ».","Your voice is now text; review it, then tap «Build the code»."],"مهمة · برمجة":["Tâche · Programmation","Task · Coding"],"تم النسخ":["Copié","Copied"],"عاين":["Aperçu","Preview"],"نبني النتيجة…":["Génération du résultat…","Building the result…"],"أجنحة MADINDZ":["Sections MADINDZ","MADINDZ sections"],"مجانية · بلا تسجيل · بلا بطاقة · بلا ربط حساب":["Gratuit · sans inscription · sans carte · sans compte lié","Free · no sign-up · no card · no linked account"],"اصنع منشور اليوم":["Créer la publication du jour","Create today's post"],"انسخ النص":["Copier le texte","Copy text"],"النشر المباشر غير متاح — قيد الإعداد ومراجعة المنصات. نتيجتك بقات عندك: انسخها ولا نزّلها وانشرها بنفسك درك.":["La publication directe n'est pas disponible — en préparation et en cours de validation par les plateformes. Ton résultat reste chez toi : copie-le ou télécharge-le et publie-le toi-même maintenant.","Direct publishing isn't available — it's being set up and reviewed by the platforms. Your result stays with you: copy or download it and publish it yourself now."],"خيّر خدمتك بضغطة، وحضّر صورة ووصف وهاشتاغات بالدارجة الجزائرية على جهازك. مجاناً، بلا تسجيل وبلا ربط حساب؛ النشر المباشر غير متاح.":["Choisis ton service d'un toucher et prépare une image, une description et des hashtags en darija algérienne sur ton appareil. Gratuit, sans inscription ni compte lié ; publication directe non disponible.","Pick your service with one tap and prepare an image, caption, and hashtags in Algerian Darija on your device. Free, no sign-up and no linked account; direct publishing unavailable."],"محل":["Boutique","Shop"],"خدمة":["Service","Service"],"— مرحبا بيكم، ابعثولنا في واتساب ولا زورونا اليوم.":["— Bienvenue, écrivez-nous sur WhatsApp ou passez nous voir aujourd'hui.","— Welcome! Message us on WhatsApp or visit us today."],"Poster داخل MADINDZ: مسودات وطلبيات بموافقتك، والنشر الخارجي بموافقة صريحة.":["Poster dans MADINDZ : brouillons et commandes avec ton accord, publication externe avec accord explicite.","Poster inside MADINDZ: drafts and orders with your approval; external publishing only with explicit approval."],"Studio — فيديوك يبقى عندك":["Studio — ta vidéo reste chez toi","Studio — your video stays with you"],"إنفوجرافيك":["Infographie","Infographic"],"اكتب جملتك هنا… مثلا: اشرح كيفاش تربح الوقت في خدمتك":["Écris ta phrase ici… par exemple : explique comment gagner du temps dans ton travail","Write your sentence here… for example: explain how to save time in your work"],"على جهازك، بلا رفع وبلا تسجيل":["Sur ton appareil, sans envoi ni inscription","On your device, no upload, no sign-up"],"انسخ الرابط":["Copier le lien","Copy the link"],"↕️ تحويل فيديو":["↕️ Convertir une vidéo","↕️ Convert video"],"بوستر سالفي":["Affiche selfie","Selfie poster"],"وسط المدرجات":["Milieu des gradins","Middle of the stands"],"اضغط الزر، صوّر، والبوستر يجهز وحدو على جهازك.":["Appuie sur le bouton, photographie, et l’affiche se prépare seule sur ton appareil.","Tap the button, take the photo, and the poster is made automatically on your device."],"حوّل فيديو أفقي لعمودي":["Convertir une vidéo horizontale en verticale","Convert a landscape video to vertical"],"حوّل الآن":["Convertir maintenant","Convert now"],"العنوان الجذاب":["Titre accrocheur","Catchy title"],"قصة عبرة":["Histoire avec morale","Story with a lesson"],"ما عرفتش واش تكتب؟ اضغط خطاف جاهز وبدّل فيه.":["Tu ne sais pas quoi écrire ? Appuie sur un accroche prête et modifie-la.","Not sure what to write? Tap a ready hook and edit it."],"موجات وبودكاست":["Ondes et podcasts","Waves and podcasts"],"البصريات الفوق والنص التحت، اختيارية.":["Visuel en haut, texte en bas — facultatif.","Visuals on top, text below — optional."],"امسح الهوية":["Effacer l’identité","Clear identity"],"▶ اسمع صوتك":["▶ Écouter ta voix","▶ Hear your voice"],"اضغط «اصنع الفيديو» والنتيجة تجهز على جهازك.":["Appuie sur « Créer la vidéo » et le résultat se prépare sur ton appareil.","Tap “Create video” and the result is prepared on your device."],"شارك النتيجة":["Partager le résultat","Share result"],"تبديل المظهر":["Changer le thème","Switch theme"],"المنتخب الوطني":["Équipe nationale","National team"],"وفاق سطيف":["ES Sétif","ES Sétif"],"أسلوب كرتوني ناعم على البوستر، وجهك يبقى حقيقي":["Style dessin doux sur l’affiche, ton visage reste réel","Soft cartoon style on the poster, your face stays real"],"أسلوب الفيديو":["Style de la vidéo","Video style"],"تنسخ ✓ الصقو في Chrome":["Copié ✓ Colle-le dans Chrome","Copied ✓ Paste it in Chrome"],"الداخلي":["Interne","Internal"],"100% · جاهز.":["100% · Prêt.","100% · Ready."],"%… يتحمّل أول مرة ويتخزن في جهازك، خلي الصفحة مفتوحة":["%… téléchargement la première fois, puis enregistré sur ton appareil ; garde la page ouverte","%… downloading for the first time and saving to your device; keep the page open"],"المحرك جاهز، راني نعالج…":["Moteur prêt, traitement en cours…","Engine ready, processing…"],"في":["dans","in"],"ببساطة":["Simplement","Simply"],"قصة عبرة: راجل تعب سنين وما شافش نتيجة، بصح ما حبسش. نهار وصل، فهم بلي الصبر ما كانش وقت ضايع، كان هو الطريق. العبرة: كمّل، راك أقرب مما تظن":["Histoire avec morale : un homme a travaillé des années sans voir de résultat, mais il n'a pas abandonné. Le jour où il est arrivé, il a compris que la patience n'était pas du temps perdu : c'était le chemin. Morale : continue, tu es plus proche que tu ne le crois","Story with a lesson: a man worked hard for years without seeing results, but he didn't give up. When he finally made it, he understood patience wasn't wasted time — it was the path. Lesson: keep going; you're closer than you think"],"معالجة سريعة… إطارات":["Traitement rapide… images","Fast processing… frames"],"راني نرسم الإطارات في الخلفية…":["Je dessine les images en arrière-plan…","Drawing frames in the background…"],"ثوانٍ ·":["secondes ·","seconds ·"],"engine: ffmpeg-compat (وضع التوافق)":["engine: ffmpeg-compat (mode de compatibilité)","engine: ffmpeg-compat (compatibility mode)"],"ثوانٍ":["secondes","seconds"],"عاود سجّل صوتك":["Réenregistrer ta voix","Re-record your voice"],"التحويل ما يخدمش في هذا المتصفح. جرّب Chrome، وخدمة فيديو النص تبقى خدامة عادي.":["La conversion ne fonctionne pas dans ce navigateur. Essaie Chrome ; le service vidéo-texte continue de fonctionner normalement.","Conversion doesn't work in this browser. Try Chrome; the text-to-video service still works as usual."],"MB. راني نجهز التحويل…":["MB. Préparation de la conversion…","MB. Preparing conversion…"],"راني نحوّل على جهازك، القصّ يتبع الموضوع… خلي الصفحة مفتوحة.":["Conversion sur ton appareil, le recadrage suit le sujet… garde la page ouverte.","Converting on your device; the crop follows the subject… keep the page open."],"ما قدرناش نقراو هذا الفيديو في المتصفح. جرّب فيديو MP4 آخر ولا Chrome، وخدمة النص تبقى خدامة.":["Impossible de lire cette vidéo dans le navigateur. Essaie une autre vidéo MP4 ou Chrome ; le service texte continue de fonctionner.","We couldn't read this video in the browser. Try another MP4 video or Chrome; the text service still works."],"جاهز ✓ ما بانش وجه واضح فقصّينا من الوسط، بوستر":["Prêt ✓ Aucun visage net détecté, recadrage au centre, poster","Ready ✓ No clear face found, so we cropped from the center, poster"],"راني نطلب خلفية ملعب أقوى بألوان فريقك… صورتك تبقى على جهازك.":["Demande d'un fond de stade plus fort aux couleurs de ton équipe… ta photo reste sur ton appareil.","Requesting a stronger stadium background in your team colors… your photo stays on your device."],"سياسة الخصوصية — MADINDZ":["Politique de confidentialité — MADINDZ","Privacy policy — MADINDZ"],"تقدر تستعمل المساعد وStudio وPoster للتحضير بلا تسجيل. الصور والفيديوهات اللي تخدمهم في Studio يبقاو على جهازك وما يترفعوش.":["Tu peux utiliser l'assistant, Studio et Poster pour préparer sans t'inscrire. Les images et vidéos créées dans Studio restent sur ton appareil et ne sont pas envoyées.","You can use the assistant, Studio, and Poster to prepare content without signing up. Images and videos you make in Studio stay on your device and are not uploaded."],"المسودات والجدولة داخل MADINDZ. طلبيات الزبائن تروح لواتساب التاجر مباشرة؛ ما نخزنوش بيانات زبائن المحلات عندنا.":["Brouillons et planification restent dans MADINDZ. Les commandes des clients vont directement sur le WhatsApp du commerçant ; nous ne stockons pas les données des clients des boutiques.","Drafts and scheduling stay inside MADINDZ. Customer orders go straight to the merchant's WhatsApp; we don't store shop customers' data."],"حقوقك":["Tes droits","Your rights"],". ما نحتفظوش بما انتهت حاجته.":[". Nous ne conservons pas ce qui n'est plus nécessaire.",". We don't keep what is no longer needed."],"MADINDZ أداة في بيتا مجانية تساعدك تحضّر المحتوى وتدير خدمتك. المسؤولية على المنشور تبقى على اللي ينشره، وكل صاحب حساب يوافق على منشوره بنفسه.":["MADINDZ est un outil en bêta gratuite qui t'aide à préparer du contenu et gérer ton activité. La responsabilité d'une publication reste à celui qui la publie, et chaque titulaire de compte valide sa publication lui-même.","MADINDZ is a free beta tool that helps you prepare content and run your business. Responsibility for a post stays with whoever publishes it, and each account holder approves their own post."],"حتى منشور ولا رد ولا رسالة ما تخرج بلا موافقتك الصريحة على المعاينة. الجدولة مسودة حتى توافق، وزر الإيقاف يوقف الربط.":["Aucune publication, réponse ou message ne sort sans ton accord explicite sur l'aperçu. La planification reste un brouillon jusqu'à ton accord, et le bouton d'arrêt coupe la liaison.","No post, reply, or message goes out without your explicit approval of the preview. Scheduling stays a draft until you approve, and the stop button cuts the connection."],"الصورة ولا الفيديو ولا الصوت الواقعي المولّد يتوسم «محتوى ذكاء اصطناعي» في المعاينة ويرافق المنشور عند النشر الرسمي، باش ما يتستبعدش من التوصيات. صورتك الحقيقية ما تتوسمش.":["L'image, la vidéo ou la voix réaliste générée est étiquetée « contenu IA » dans l'aperçu et accompagne la publication officielle, pour ne pas être exclue des recommandations. Ta vraie photo n'est pas étiquetée.","Generated realistic images, video, or voice are labeled «AI content» in the preview and with the official post, so they aren't excluded from recommendations. Your real photo is not labeled."],"ارفع غير المحتوى اللي عندك حق استعماله؛ صور المحل والمنتجات مسؤوليتك كتاجر. إذا لقيت محتوى ينتهك حقوقك، ابعث بلاغ إلى":["N'envoie que du contenu que tu as le droit d'utiliser ; les photos de boutique et de produits relèvent de ta responsabilité de commerçant. Si tu trouves un contenu qui viole tes droits, envoie un signalement à","Only upload content you have the right to use; shop and product photos are your responsibility as a merchant. If you find content that infringes your rights, send a report to"],"بصدق:":["En toute honnêteté :","Honestly:"],"كيفاه تحذف بياناتك من MADINDZ: فصل الحسابات، مسح الذاكرة، وطلب حذف كامل.":["Comment supprimer tes données de MADINDZ : déconnecter les comptes, effacer la mémoire et demander une suppression complète.","How to delete your data from MADINDZ: disconnect accounts, clear memory, and request full deletion."],"من الإعدادات، امسح الذاكرة. الذاكرة نص برك وبموافقتك قبل الحفظ — لا صور لا فيديوهات تتحفظ.":["Dans les réglages, efface la mémoire. La mémoire n'est que du texte, avec ton accord avant l'enregistrement — aucune image ni vidéo n'est conservée.","In settings, clear the memory. Memory is text only, with your consent before saving — no images or videos are stored."],"افصل الحساب من إعدادات الربط داخل MADINDZ، وزيد احذف صلاحية التطبيق من إعدادات حسابك في المنصة نفسها.":["Déconnecte le compte dans les réglages de liaison de MADINDZ, et supprime aussi l'autorisation de l'application dans les réglages de ton compte sur la plateforme elle-même.","Disconnect the account in MADINDZ's connection settings, and also remove the app's permission in your account settings on the platform itself."],"ما نبيعوش بياناتك، وما نحتفظوش بما انتهت حاجته. المنشورات اللي نشرتها بنفسك على صفحتك تبقى تحت تحكمك في المنصة، وتقدر تحذفها من تم.":["Nous ne vendons pas tes données et ne conservons pas ce qui n'est plus nécessaire. Les publications que tu as toi-même publiées sur ta page restent sous ton contrôle sur la plateforme, et tu peux les y supprimer.","We don't sell your data and don't keep what is no longer needed. Posts you published yourself on your page remain under your control on the platform, and you can delete them there."],"الرابط هذا غير صحيح ولا تبدّل. ارجع لـ":["Ce lien est incorrect ou a changé. Retour à","This link is incorrect or has changed. Go back to"],"MADINDZ — قلها بكلامك، وخذ نتيجة جاهزة":["MADINDZ — Dis-le avec tes mots, reçois un résultat prêt","MADINDZ — Say it in your words, get a ready result"],"MADINDZ — ارجع للمحادثة":["MADINDZ — Retour au chat","MADINDZ — Back to chat"],"فيسبوك":["Facebook","Facebook"],"طلبك":["Ta demande","Your request"],"رسمي":["Officiel","Official"],"موافقة قبل الحفظ: قاعدة ثابتة مقفلة":["Approbation avant sauvegarde : règle fixe verrouillée","Approval before saving: fixed locked rule"],"رمز من 6 أرقام":["Code à 6 chiffres","6-digit code"],"نبيع سلعة":["Je vends un produit","I'm selling a product"],"واش ننشر اليوم؟":["Quoi publier aujourd'hui ?","What should I post today?"],"اكتب جملة، المعاينة تبان هنا.":["Écris une phrase, l'aperçu s'affiche ici.","Write a sentence, the preview appears here."],"يجهّز المنشور والطلب، وما يتنشر والو بلا موافقتك.":["Prépare la publication et la commande, rien n'est publié sans ton accord.","Prepares the post and the order, nothing is published without your approval."],"الطلب يروح لواتساب المحل":["La commande va sur le WhatsApp de la boutique","The order goes to the shop's WhatsApp"],"المساعد الآلي في جهازك":["L’assistant sur ton appareil","The assistant on your device"],"حجم الخط":["Taille du texte","Font size"],"المساعد":["L'assistant","The assistant"],"نص برك، بموافقتك":["Texte seulement, avec ton accord","Text only, with your approval"],"2 · تشوف":["2 · Tu regardes","2 · You review"],"جرّب الخطة برك — ما يتنفذ والو":["Essaie juste le plan — rien ne s'exécute","Just try the plan — nothing runs"],"الهاتف / واتساب":["Téléphone / WhatsApp","Phone / WhatsApp"],"ادخل بالرمز":["Entre avec le code","Sign in with the code"],"يبعث طلبك ·":["Envoie ta demande ·","Sends your request ·"],"تبدأ من الصفر ·":["Tu repars de zéro ·","You start from scratch ·"],"خصوصيتك محمية: ما نبيعوش بياناتك، والذاكرة نص بموافقتك.":["Ta vie privée est protégée : on ne vend pas tes données, et la mémoire est du texte avec ton accord.","Your privacy is protected: we don't sell your data, and memory is text with your approval."],"ارفع ملف ولا صورة":["Ajoute un fichier ou une image","Upload a file or image"],"أغلق الإعدادات":["Fermer les réglages","Close settings"],"واش حاب الجسر يدير":["Que veux-tu que le pont fasse","What do you want the bridge to do"],"المسودة في ذاكرة الصفحة برك درك · ما ترفعتش":["Le brouillon est seulement dans la mémoire de la page pour l'instant · pas envoyé","The draft is only in the page memory for now · not uploaded"],"نتيجة محلية واجدة — ما تبعث والو.\\n\\n":["Résultat local prêt — rien n'a été envoyé.\\n\\n","Local result ready — nothing was sent.\\n\\n"],"قسنطينة":["Constantine","Constantine"],"تلمسان":["Tlemcen","Tlemcen"],"— قرعة لتر":["— bouteille d'un litre","— 1-liter bottle"],"\\nراجع النص والثمن قبل النشر؛ ما خرج والو.":["\\nRelis le texte et le prix avant de publier ; rien n'est sorti.","\\nReview the text and price before publishing; nothing went out."],"خطة سفر خفيفة لـ«":["Petit plan de voyage pour «","Light travel plan for «"],"نجهّز النتيجة…":["On prépare le résultat…","Preparing the result…"],"<p class=\"adaptiveIdea\" data-pipeline-status>النتيجة واجدة هنا — ما خرج والو.</p>":["<p class=\"adaptiveIdea\" data-pipeline-status>Le résultat est prêt ici — rien n'est sorti.</p>","<p class=\"adaptiveIdea\" data-pipeline-status>The result is ready here — nothing went out.</p>"],"— النتيجة واجدة":["— le résultat est prêt","— the result is ready"],"<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-adaptive-pipeline>جهّز النتيجة</button></div>":["<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-adaptive-pipeline>Préparer le résultat</button></div>","<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-adaptive-pipeline>Prepare the result</button></div>"],"</span><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>رجوع عام</button></div>":["</span><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>Retour au mode général</button></div>","</span><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>Back to general</button></div>"],"إيه":["Oui","Yes"],"\\n[مرفق محتواه ما تقراش هنا — قل ذلك بصراحة وما تخترعش محتواه]":["\\n[Pièce jointe dont le contenu n'a pas été lu ici — dis-le franchement et n'invente pas son contenu]","\\n[Attachment whose content was not read here — say so honestly and do not invent its content]"],"\">نزّل الصورة</a></div>":["\">Télécharger l'image</a></div>","\">Download the image</a></div>"],"<section class=\"card\"><b>علاه تختارنا</b><p>رد سريع، كلام واضح، ومتابعة حتى تكمل طلبك.</p></section>":["<section class=\"card\"><b>Pourquoi nous choisir</b><p>Réponse rapide, mots clairs, et suivi jusqu'à la fin de ta demande.</p></section>","<section class=\"card\"><b>Why choose us</b><p>Fast reply, clear words, and follow-up until your request is complete.</p></section>"],"<div class=\"siteBox\"><b>كيفاه تطلب</b><p>رسالة وحدة وتكمل في واتساب.</p></div></div>":["<div class=\"siteBox\"><b>Comment commander</b><p>Un seul message et tu finis sur WhatsApp.</p></div></div>","<div class=\"siteBox\"><b>How to order</b><p>One message and you finish on WhatsApp.</p></div></div>"],"<p class=\"proMeta\">Studio · فيديو 9:16 حركة متصفح على جهازك — ماشي توليد فيديو بالذكاء.</p>":["<p class=\"proMeta\">Studio · vidéo 9:16 animation du navigateur sur ton appareil — pas de génération vidéo par IA.</p>","<p class=\"proMeta\">Studio · 9:16 video browser animation on your device — not AI video generation.</p>"],"⏳ استنى حتى يكمل الرد، ولا وقّفو بزر ⏹.":["⏳ Attends la fin de la réponse, ou arrête-la avec le bouton ⏹.","⏳ Wait for the reply to finish, or stop it with the ⏹ button."],"[النبرة:":["[Le ton :","[Tone:"],"مصدر":["Source","Source"],"MADINDZ · مثال محلي":["MADINDZ · exemple local","MADINDZ · local example"],"اكتب محتوى تجاري ولا منشور بنفسك في Poster":["Écris toi-même un contenu commercial ou une publication dans Poster","Write business content or a post yourself in Poster"],"الخط رجع عادي.":["Le texte est revenu normal.","Font is back to normal."],"ما تحفظش المفتاح درك — عاود.":["La clé n'a pas été enregistrée pour l'instant — réessaie.","The key wasn't saved right now — try again."],"النبرة ولات «":["Le ton est devenu «","The tone is now «"],"سلام! اكتب فكرتك في سطر واحد، وأنا نكمّل معاك.":["Salut ! Écris ton idée en une ligne, et je continue avec toi.","Hi! Write your idea in one line, and I'll continue with you."],"الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان في المتصفح وعاود.":["Le micro a besoin d'une autorisation : autorise-le depuis le cadenas d'adresse du navigateur et réessaie.","The microphone needs permission: allow it from the browser address lock and try again."],"أعمق: جواب أدق، ياخذ وقت أكثر شوية.":["Plus profond : réponse plus précise, prend un peu plus de temps.","Deeper: a more accurate answer, takes a bit longer."],"كمّل الدخول عند Google.":["Termine la connexion chez Google.","Finish signing in with Google."],"ما قدرناش نتحققو من تهيئة الدخول — الهاتف وGoogle معطّلين درك، كمّل كضيف.":["On n'a pas pu vérifier la configuration de connexion — le téléphone et Google sont désactivés pour l'instant, continue en invité.","We couldn't verify the sign-in setup — phone and Google are disabled for now, continue as guest."],"اخرج":["Se déconnecter","Sign out"],"راك بلا اتصال — تقدر تكتب، والإرسال يستنى رجوع النت.":["Tu es hors ligne — tu peux écrire, l'envoi attend le retour d'internet.","You're offline — you can write, sending waits for the internet to return."],"⏳ بزاف طلبات درك — استنى شوية وعاود، ما ضاع والو.":["⏳ Trop de demandes pour l'instant — attends un peu et réessaie, rien n'est perdu.","⏳ Too many requests right now — wait a bit and try again, nothing is lost."],"<span aria-hidden=\"true\">📚</span><span class=\"btnLbl\">محادثاتي</span>":["<span aria-hidden=\"true\">📚</span><span class=\"btnLbl\">Mes conversations</span>","<span aria-hidden=\"true\">📚</span><span class=\"btnLbl\">My chats</span>"],"تمسحت المحادثة من هذا الجهاز.":["La conversation a été supprimée de cet appareil.","The chat was deleted from this device."],"زيد نسخة فيديو 9:16":["Ajoute une version vidéo 9:16","Add a 9:16 video version"],"<p>الرابط هذا خلص ولا ما لقيناهش — اصنع نتيجتك هنا في ثواني.</p>":["<p>Ce lien a expiré ou on ne l'a pas trouvé — crée ton résultat ici en quelques secondes.</p>","<p>This link expired or we couldn't find it — create your result here in seconds.</p>"],"الولاية:":["Wilaya :","Province:"],"</p><div class=\"acts\"><button type=\"button\" class=\"go\" data-pro-resume>كمّل خدمتي</button><button type=\"button\" data-pro-forget>انساها</button></div></div>":["</p><div class=\"acts\"><button type=\"button\" class=\"go\" data-pro-resume>Continuer mon travail</button><button type=\"button\" data-pro-forget>Oublie-la</button></div></div>","</p><div class=\"acts\"><button type=\"button\" class=\"go\" data-pro-resume>Continue my work</button><button type=\"button\" data-pro-forget>Forget it</button></div></div>"],"#محل":["#boutique","#shop"],"تفاصيل</summary>":["Détails</summary>","Details</summary>"],"تراجع</button></div>":["Annuler</button></div>","Undo</button></div>"],"تراجعت — ما تنشر والو.":["Annulé — rien n'a été publié.","Undone — nothing was published."],"<p class=\"proMeta\">معاينة مثال هنا في الشات — ماشي صفحة منشورة.</p>":["<p class=\"proMeta\">Aperçu d'exemple ici dans le chat — pas une page publiée.</p>","<p class=\"proMeta\">Example preview here in the chat — not a published page.</p>"],"انسخ العرض</button>":["Copier l'offre</button>","Copy the offer</button>"],"<p class=\"proMeta\" data-feature-note=\"chat.image-card\">تصميم على جهازك — ماشي صورة حقيقية.</p>":["<p class=\"proMeta\" data-feature-note=\"chat.image-card\">Design sur ton appareil — pas une vraie image.</p>","<p class=\"proMeta\" data-feature-note=\"chat.image-card\">Design on your device — not a real image.</p>"],"مسودة محلية واجدة — الذكاء ما ردش درك، تقدر تعدلها ولا تعاود.":["Brouillon local prêt — l'IA n'a pas répondu pour l'instant, tu peux le modifier ou réessayer.","Local draft ready — the AI didn't reply right now, you can edit it or try again."],"واتساب</button>":["WhatsApp</button>","WhatsApp</button>"],"تحفظت المسودة على جهازك بموافقتك — ما تنشر والو برا.":["Le brouillon a été enregistré sur ton appareil avec ton accord — rien n'est publié dehors.","The draft was saved on your device with your approval — nothing is published outside."],"<p class=\"proLbl\">ذاكرة خدمتك</p><p class=\"proMeta\">النص فيه غير معلومات ما تتحفظش (هاتف/سعر/سر) — ما تحفظ والو.</p>":["<p class=\"proLbl\">Mémoire de ton travail</p><p class=\"proMeta\">Le texte ne contient que des infos qui ne se sauvegardent pas (téléphone/prix/secret) — rien n'a été enregistré.</p>","<p class=\"proLbl\">Your work memory</p><p class=\"proMeta\">The text only contains info that isn't saved (phone/price/secret) — nothing was saved.</p>"],"تحفظت على جهازك بموافقتك — الخادم ما جاوبش درك.":["Enregistré sur ton appareil avec ton accord — le serveur n'a pas répondu pour l'instant.","Saved on your device with your approval — the server didn't reply right now."],"تمام — ما تحفظ والو، وما نعاودوش نسقسيوك.":["D'accord — rien n'a été enregistré, et on ne te le redemandera pas.","Okay — nothing was saved, and we won't ask you again."],"30 ثانية بالدارجة":["30 secondes en darija","30 seconds in Darija"],"الميكروفون محبوس ولا ما سمعتكش — وقّفنا وضع الصوت.":["Le micro est bloqué ou je ne t'ai pas entendu — on a arrêté le mode vocal.","The microphone is blocked or I didn't hear you — we stopped voice mode."],"تقني MADINDZ: ورشة برمجة لأجنحة MADINDZ وPoster وStudio — كود كامل يمكن نسخه وتنزيله ومعاينته بأمان، دون تنفيذ على جهازك دون موافقتك.":["Tech MADINDZ : atelier de programmation pour les espaces MADINDZ, Poster et Studio — code complet à copier, télécharger et prévisualiser en sécurité, sans exécution sur ton appareil sans ton accord.","MADINDZ Tech: a coding workshop for the MADINDZ, Poster and Studio sections — complete code you can copy, download and preview safely, with no execution on your device without your approval."],"الجناح":["L'espace","Section"],"ماذا نبرمج؟":["Que programmer ?","What shall we code?"],"اكتب":["Écrire","Write"],"برمجة":["Programmation","Coding"],"مهمتك":["Ta mission","Your task"],"نوافق":["J'accepte","I agree"],"لوحة المهمة الحية":["Panneau de mission en direct","Live task panel"],"الميكروفون غير متاح هنا: اسمح به من قفل العنوان في المتصفح ثم حاول مجدداً، أو اكتب طلبك.":["Le micro n'est pas disponible ici : autorise-le depuis le cadenas d'adresse du navigateur puis réessaie, ou écris ta demande.","The microphone isn't available here: allow it from the browser address lock then try again, or write your request."],"مهمة ·":["Mission ·","Task ·"],"بدأ التنزيل":["Téléchargement commencé","Download started"],"الفحص المعزول:":["Le contrôle isolé :","Isolated check:"],"منشور اليوم، بكلامك — MADINDZ":["Publication du jour, avec tes mots — MADINDZ","Today's post, in your words — MADINDZ"],"واش ننشر اليوم؟ | منشور محلك بالدارجة الجزائرية — MADINDZ":["Quoi publier aujourd'hui ? | La publication de ta boutique en darija algérienne — MADINDZ","What to post today? | Your shop post in Algerian Darija — MADINDZ"],"واش تخدم؟":["Quel est ton métier ?","What's your trade?"],"الصورة تبقى على جهازك، ما تترفعش وما تتحفظش.":["L'image reste sur ton appareil, elle n'est ni envoyée ni enregistrée.","The image stays on your device, it's neither uploaded nor saved."],"نزّل الصورة":["Télécharger l’image","Download image"],"عجبتك النتيجة؟":["Le résultat te plaît ?","Do you like the result?"],"صورة ووصف وهاشتاغات يتحضّرو على جهازك، تراجعهم وتنزّلهم ولا تنسخهم.":["Image, description et hashtags se préparent sur ton appareil, tu les relis et tu les télécharges ou les copies.","Image, description and hashtags are prepared on your device; review them and download or copy them."],"حلاقة":["Coiffure","Hairdressing"],"حرفة":["Artisanat","Craft"],"#الجزائر #دارجة #":["#Algérie #darija #","#Algeria #Darija #"],"Poster داخل":["Poster dans","Poster inside"],"ميزة داخل MADINDZ للصور والفيديو: خدم على جهازك، راجع النتيجة، ونزّلها.":["Fonction dans MADINDZ pour les images et la vidéo : travaille sur ton appareil, relis le résultat et télécharge-le.","A feature inside MADINDZ for images and video: work on your device, review the result, and download it."],"التنقل":["Navigation","Navigation"],"@حسابك":["@toncompte","@youraccount"],"العربية":["العربية","العربية"],"كمّل هنا":["Continuer ici","Continue here"],"اصنع":["Créer","Create"],"صورة مع فريقك: صوّر سالفي، خيّر لون فريقك، والبوستر يجهز وحدو على جهازك بلا رفع.":["Photo avec ton équipe : prends un selfie, choisis la couleur de ton équipe, et l’affiche se prépare seule sur ton appareil, sans envoi.","Photo with your team: take a selfie, pick your team color, and the poster is made automatically on your device, no upload."],"عالم خيالي":["Monde imaginaire","Fantasy world"],"خلفية أقوى":["Fond plus fort","Stronger background"],"فيديو أفقي حتى 60 ثانية يولي عمودي 9:16 بلا رفع، الحجم وحدو ما يرفضش.":["Une vidéo horizontale jusqu’à 60 secondes devient verticale 9:16 sans envoi ; la taille seule ne la rejette pas.","A landscape video up to 60 seconds becomes vertical 9:16 with no upload; size alone does not reject it."],"النتيجة تظهر تحت في نفس بلاصة التنزيل والمشاركة.":["Le résultat apparaît en bas, au même endroit que le téléchargement et le partage.","The result appears below, in the same place as download and share."],"مشهد 1":["Scène 1","Scene 1"],"معلومة تصدمك":["Info qui surprend","Surprising fact"],"آلي":["Auto","Auto"],"المعاينة تتبدل وانت تكتب.":["L’aperçu change pendant que tu écris.","The preview updates as you type."],"يتحفظ على جهازك برك.":["Gardé sur ton appareil seulement.","Kept on your device only."],"امسح الصوت":["Effacer la voix","Delete voice"],"اصنع الفيديو":["Créer la vidéo","Create the video"],"المشاركة تفتح قائمة جهازك، وانت تختار التطبيق.":["Le partage ouvre le menu de ton appareil, tu choisis l’application.","Sharing opens your device menu; you choose the app."],"فيديو من نص":["Vidéo depuis un texte","Video from text"],"مولودية الجزائر":["MC Alger","MC Alger"],"شبيبة القبائل":["JS Kabylie","JS Kabylie"],"معاينة بوستر السالفي":["Aperçu de l’affiche selfie","Selfie poster preview"],"معاينة أول مشهد":["Aperçu de la première scène","First scene preview"],"🇩🇿 المنتخب الوطني":["🇩🇿 L'équipe nationale","🇩🇿 The national team"],"Safari ولا Chrome من قائمة المشاركة":["Safari ou Chrome depuis le menu de partage","Safari or Chrome from the share menu"],"إذا ما بانش في جهازك، اضغط «شارك النتيجة».":["Si ça ne s'affiche pas sur ton appareil, appuie sur « Partager le résultat ».","If it doesn't show on your device, tap «Share the result»."],"راني نعالج بوضع التوافق…":["Je traite en mode compatibilité…","Processing in compatibility mode…"],"صورة":["Image","Image"],"الموضوع":["Le sujet","The topic"],"وصل السيناريو ✓ العنوان والمشاهد جاهزين، اضغط «اصنع الفيديو».":["Scénario reçu ✓ Le titre et les scènes sont prêts, appuie sur « Créer la vidéo ».","Script received ✓ The title and scenes are ready, tap «Create the video»."],"معلومة تصدمك: أغلب الناس تحبس قبل خطوة وحدة من الهدف، ماشي لأنها ما تقدرش، بصح لأنها تعبت في الطريق. الخطوة الجاية تقدر تبدّل كلش، ما تحبسش درك":["Info qui te choque : la plupart des gens s'arrêtent à un pas du but, pas parce qu'ils ne peuvent pas, mais parce qu'ils sont fatigués en route. Le prochain pas peut tout changer, ne t'arrête pas maintenant","A fact that will shock you: most people stop one step before the goal, not because they can't, but because they got tired on the way. The next step can change everything, don't stop now"],"راني نولّد الموسيقى…":["Je génère la musique…","Generating the music…"],"engine: pro-webcodecs (معالجة سريعة)":["engine: pro-webcodecs (traitement rapide)","engine: pro-webcodecs (fast processing)"],"— عاود بخفيف وتزيد الموسيقى المولّدة.":["— réessaie en léger et la musique générée s'ajoutera.","— try again in light mode and the generated music will be added."],"راني نضغط الفيديو بخفيف باش يكمل في جهازك…":["Je compresse la vidéo en léger pour qu'elle finisse sur ton appareil…","Lightly compressing the video so it finishes on your device…"],"· نفس الحركة والترجمة كلمة بكلمة.":["· même mouvement et sous-titres mot à mot.","· same motion and word-by-word captions."],"صوتك واجد":["Ta voix est prête","Your voice is ready"],"وصل الفيديو ✓ راني نقرا المدة والأبعاد على جهازك…":["Vidéo reçue ✓ Je lis la durée et les dimensions sur ton appareil…","Video received ✓ Reading the duration and dimensions on your device…"],"راني نجهز التتبع الذكي على جهازك… يتحمّل أول مرة برك، والفيديو ما يترفعش.":["Je prépare le suivi intelligent sur ton appareil… il se charge la première fois seulement, et la vidéo n'est pas envoyée.","Preparing smart tracking on your device… it loads only the first time, and the video is not uploaded."],"راني نحوّل على جهازك…":["Je convertis sur ton appareil…","Converting on your device…"],"راني نركز على وجهك ونعزل الخلفية على جهازك…":["Je me concentre sur ton visage et j'isole le fond sur ton appareil…","Focusing on your face and isolating the background on your device…"],"بأسلوب":["Dans le style","In the style"],"جاهز ✓ خلفية ملعب مولّدة بألوان فريقك، وانت معزول فوقها — صورتك ما ترفعتش.":["Prêt ✓ Fond de stade généré aux couleurs de ton équipe, et toi isolé dessus — ta photo n'a pas été envoyée.","Ready ✓ Stadium background generated in your team colors, with you isolated on top — your photo was not uploaded."],"MADINDZ في بيتا مجانية. قاعدتنا: أقل بيانات ممكنة، وما نبيعوش بياناتك، وما كاش تتبع خفي ولا إعلانات مخفية.":["MADINDZ est en bêta gratuite. Notre règle : le moins de données possible, on ne vend pas tes données, et pas de suivi caché ni de pubs cachées.","MADINDZ is in free beta. Our rule: as little data as possible, we don't sell your data, and no hidden tracking or hidden ads."],"المحادثة:":["La conversation :","The chat:"],"الأمان:":["La sécurité :","Security:"],"تقدر تصدّر بياناتك ولا تمسحها من الإعدادات، وتطلب حذف كامل من":["Tu peux exporter ou effacer tes données depuis les réglages, et demander une suppression complète à","You can export or delete your data from settings, and request full deletion from"],"شروط استعمال MADINDZ: بيتا مجانية، نشر بموافقتك، احترام سياسات المنصات وحقوق النشر، بلا سبام ولا أرقام وهمية.":["Conditions d'utilisation de MADINDZ : bêta gratuite, publication avec ton accord, respect des règles des plateformes et des droits d'auteur, sans spam ni faux numéros.","MADINDZ terms of use: free beta, publishing with your approval, respect for platform policies and copyright, no spam or fake numbers."],"سياستنا مع المنصات":["Notre politique avec les plateformes","Our policy with platforms"],"ممنوع عندنا:":["Interdit chez nous :","Not allowed here:"],"حدود المعدل:":["Limites de débit :","Rate limits:"],"برابط المحتوى ودليل الحق، ونراجعو البلاغ ونحذفو المخالف بعد التحقق — بلا حذف تلقائي أعمى. ما نستعملوش شعارات المنصات الرسمية ولا ننسخو تصاميم غيرنا.":["avec le lien du contenu et la preuve du droit, on examine le signalement et on supprime le contenu en infraction après vérification — sans suppression automatique aveugle. On n'utilise pas les logos officiels des plateformes et on ne copie pas les designs des autres.","with the content link and proof of rights, we review the report and remove the infringing content after verification — no blind automatic deletion. We don't use official platform logos or copy other people's designs."],"تسجيل وكيل DMCA معيّن عند مكتب حقوق النشر الأمريكي ما زال ما تأكدش عندنا، فما ندّعيوش تسجيلاً ما صراش.":["L'enregistrement d'un agent DMCA désigné auprès du Bureau américain du droit d'auteur n'est pas encore confirmé chez nous, donc on ne prétend pas un enregistrement qui n'a pas eu lieu.","Registration of a designated DMCA agent with the U.S. Copyright Office is not yet confirmed for us, so we don't claim a registration that hasn't happened."],"حذف البيانات — MADINDZ":["Suppression des données — MADINDZ","Data deletion — MADINDZ"],"المحادثات والمسودات:":["Les conversations et les brouillons :","Chats and drafts:"],"حذف كامل للحساب والبيانات:":["Suppression complète du compte et des données :","Full deletion of the account and data:"],"الصفحة غير موجودة في MADINDZ. ارجع للمحادثة ولا Poster ولا Studio.":["La page n'existe pas dans MADINDZ. Retourne au chat, à Poster ou à Studio.","This page doesn't exist in MADINDZ. Go back to the chat, Poster or Studio."],"، ولا":[", ou",", or"],"محادثة واحدة تفهم قصدك وتوجهك إلى المهارة الصحيحة: كتابة أو شرح أو صورة أو منشور، وأنت تراجع وتوافق.":["Une seule conversation comprend votre intention et vous guide vers la bonne compétence : écriture, explication, image ou publication, et vous relisez et validez.","One chat understands what you mean and guides you to the right skill: writing, explaining, an image or a post, and you review and approve."],"امسح":["Effacer","Clear"],"إنستغرام":["Instagram","Instagram"],"فيديو 9:16 من جملة وحدة، بصوت مولّد على جهازي":["Vidéo 9:16 à partir d'une seule phrase, avec une voix générée sur mon appareil","9:16 video from a single sentence, with voice generated on my device"],"ودي":["Amical","Friendly"],"امسح الذاكرة — اضغط مرتين للتأكيد":["Effacer la mémoire — appuyez deux fois pour confirmer","Clear memory — tap twice to confirm"],"المحادثة ما بداتش: الملفات ما وصلتش ولا تعلّقت في الشبكة. اضغط الزر، نمسحو الكاش القديم ونعاودو التحميل — بياناتك ما تتمسش.":["La conversation n'a pas démarré : les fichiers ne sont pas arrivés ou sont bloqués sur le réseau. Appuyez sur le bouton, nous effacerons l'ancien cache et rechargerons — vos données ne seront pas touchées.","The chat didn't start: the files didn't arrive or got stuck on the network. Tap the button and we'll clear the old cache and reload — your data won't be touched."],"نصنع صورة ولا فيديو":["Créer une image ou une vidéo","Create an image or a video"],"Studio — فيديو من نص":["Studio — Vidéo à partir de texte","Studio — Video from text"],"معاينة حية":["Aperçu en direct","Live preview"],"معاينة المنشور":["Aperçu de la publication","Post preview"],"رجّعها لـ Studio ←":["Le renvoyer à Studio ←","Send it back to Studio ←"],"الحساب":["Compte","Account"],"اللغة":["Langue","Language"],"التمرير والدعم المتبادل":["Défilement et soutien mutuel","Scrolling and mutual support"],"صدّر بياناتي":["Exporter mes données","Export my data"],"الفعل بالضبط، قبل أي تنفيذ":["L'action exacte, avant toute exécution","The exact action, before anything runs"],"الأسرار والدراهم والمسح والتثبيت خارج الجسر. زر الإيقاف يوقف العمل مباشرة.":["Les secrets, l'argent, la suppression et l'installation sont hors du pont. Le bouton d'arrêt stoppe le travail immédiatement.","Secrets, money, deletion and installation stay outside the bridge. The stop button halts work immediately."],"موافق تبعثولي رمز دخول":["D'accord pour recevoir un code de connexion","I agree to receive a login code"],"الدخول برمز واتساب (قريباً) — ما يتبعث حتى رمز درك.":["Connexion par code WhatsApp (bientôt) — aucun code n'est envoyé pour l'instant.","WhatsApp code login (coming soon) — no code is sent for now."],"راجع النتيجة قبل استعمالها ولا نشرها، وتقدر تصدّر بياناتك ولا تمسحها من الإعدادات.":["Relisez le résultat avant de l'utiliser ou de le publier, et vous pouvez exporter ou effacer vos données depuis les réglages.","Review the result before using or publishing it, and you can export or delete your data in settings."],"رسمي برك: بلا نسخ خفي من المواقع، بلا سبام، ولا تفاعل وهمي.":["Officiel uniquement : pas de copie cachée de sites, pas de spam, pas d'interactions fictives.","Official only: no hidden copying from websites, no spam, and no fake engagement."],"يبان بلي المحتوى بالذكاء الاصطناعي، وبلاغ حقوق النشر يتراجع قبل الحذف.":["Il est indiqué que le contenu est généré par IA, et les signalements de droits d'auteur sont examinés avant suppression.","AI content is clearly labeled, and copyright reports are reviewed before removal."],"جواب أعمق وأدق":["Réponse plus profonde et précise","Deeper, more precise answer"],"أقسام الإعدادات":["Sections des réglages","Settings sections"],"التنقل الرئيسي":["Navigation principale","Main navigation"],"الذاكرة موقوفة باختيارك — بدّلها من الإعدادات إذا حبيت.":["La mémoire est désactivée par votre choix — changez-la dans les réglages si vous voulez.","Memory is off by your choice — change it in settings if you like."],"[المدينة]، في [التاريخ]\\n\\nإلى السيد/ة [الجهة أو المسؤول]\\nالموضوع:":["[Ville], le [date]\\n\\nÀ Madame/Monsieur [service ou responsable]\\nObjet :","[City], on [date]\\n\\nTo [department or official]\\nSubject:"],"سطيف":["Sétif","Setif"],"ورقلة":["Ouargla","Ouargla"],"أهلاً بيكم:":["Bienvenue :","Welcome:"],"خطة دراسة لـ«":["Plan d'étude pour «","Study plan for “"],"خطوات عملية لـ«":["Étapes pratiques pour «","Practical steps for “"],"نجهّز النتيجة على جهازك…":["Nous préparons le résultat sur votre appareil…","Preparing your result on your device…"],"<label class=\"adaptiveLocalLabel\">النتيجة المحلية<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"8\">":["<label class=\"adaptiveLocalLabel\">Résultat local<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"8\">","<label class=\"adaptiveLocalLabel\">Local result<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"8\">"],"</span><span class=\"localBadge\">معالجة محلية على جهازك</span><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>رجوع عام</button></div>":["</span><span class=\"localBadge\">Traitement local sur votre appareil</span><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>Retour général</button></div>","</span><span class=\"localBadge\">Local processing on your device</span><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>Back to general</button></div>"],"<article class=\"adaptiveCard\"><div class=\"adaptiveTop\"><b>تقني</b><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>رجوع عام</button></div>":["<article class=\"adaptiveCard\"><div class=\"adaptiveTop\"><b>Technique</b><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>Retour général</button></div>","<article class=\"adaptiveCard\"><div class=\"adaptiveTop\"><b>Tech</b><button type=\"button\" class=\"adaptiveReset\" data-adaptive-reset>Back to general</button></div>"],"<label class=\"adaptiveLocalLabel\">النتيجة المحلية<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"9\" hidden readonly></textarea></label>":["<label class=\"adaptiveLocalLabel\">Résultat local<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"9\" hidden readonly></textarea></label>","<label class=\"adaptiveLocalLabel\">Local result<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"9\" hidden readonly></textarea></label>"],"\\n[صورة مرفقة — اقرأها واشرحها دون افتراض أنها سلعة]":["\\n[Image jointe — lisez-la et décrivez-la sans supposer que c'est un produit]","\\n[Attached image — read it and describe it without assuming it is a product]"],"خدمتك":["Votre activité","Your business"],"</h1><p>مرحبا بيك — هذي واجهة أولى لخدمتك، واضحة وسريعة في الهاتف.</p>":["</h1><p>Bienvenue — voici une première interface pour votre activité, claire et rapide sur mobile.</p>","</h1><p>Welcome — this is a first interface for your business, clear and fast on mobile.</p>"],"نموذج موقع — مثال":["Modèle de site — exemple","Website template — example"],"<div class=\"siteBox\"><b>علاه تختارنا</b><p>رد سريع، كلام واضح، ومتابعة حتى تكمل طلبك.</p></div>":["<div class=\"siteBox\"><b>Pourquoi nous choisir</b><p>Réponse rapide, mots clairs et suivi jusqu'à la fin de votre demande.</p></div>","<div class=\"siteBox\"><b>Why choose us</b><p>Fast replies, clear wording, and follow-up until your request is done.</p></div>"],"\">نزّل الفيديو</a></div>":["\">Télécharger la vidéo</a></div>","\">Download the video</a></div>"],"ملف مرفق":["Fichier joint","Attached file"],"وصل الرد، راني نكتب…":["Réponse reçue, j'écris…","Got your reply, I'm writing…"],"⏹ توقف الرد بطلبك.":["⏹ Réponse arrêtée à votre demande.","⏹ Reply stopped at your request."],"في الانتظار…":["En attente…","Waiting…"],"سياق المحادثة ما يمرش هنا:":["Le contexte de la conversation ne passe pas ici :","Chat context doesn't carry over here:"],"التحسين التلقائي خدام قبل النتيجة.":["L'amélioration automatique fonctionne avant le résultat.","Automatic improvement runs before the result."],"الفكرة تمر معاك بين الأماكن.":["L'idée vous suit d'un endroit à l'autre.","Your idea follows you between places."],"» — في المحادثة وتمر مع المسودة لـ Poster.":["» — dans la conversation et suit le brouillon vers Poster.","” — in the chat and follows the draft to Poster."],"اللغة: دارجة — خدامة درك.":["Langue : darija — active maintenant.","Language: Darija — active now."],"ما سمعتكش مليح، قرّب من الميكروفون وعاود جرّب.":["Je ne vous ai pas bien entendu, rapprochez-vous du microphone et réessayez.","I didn't hear you clearly, move closer to the microphone and try again."],"بعض الإضافات ما تحملتش — الأساسي خدام، عاود التحميل.":["Certains modules ne se sont pas chargés — l'essentiel fonctionne, rechargez la page.","Some add-ons didn't load — the basics work, please reload."],"بلا كلمة سر هنا — حسابك يبقى ليك.":["Pas de mot de passe ici — votre compte reste à vous.","No password here — your account stays yours."],"نرسلو…":["Envoi…","Sending…"],"ضيف — ما تأكدش":["Invité — non confirmé","Guest — not verified"],"رجع الاتصال — تقدر تبعث درك.":["Connexion rétablie — vous pouvez envoyer maintenant.","Connection restored — you can send now."],"⏳ الاتصال طول بزاف — خدمتك محفوظة، عاود المحاولة.":["⏳ La connexion a pris trop de temps — votre travail est enregistré, réessayez.","⏳ The connection took too long — your work is saved, please try again."],"<p class=\"lead\">ما عندكش محادثات هنا درك — ابدأ وحدة وترجع تلقاها.</p>":["<p class=\"lead\">Vous n'avez aucune conversation ici pour l'instant — commencez-en une et vous la retrouverez.</p>","<p class=\"lead\">You have no chats here yet — start one and you will find it here again.</p>"],");\n out=out.replace(/اخترت «(.+?)» — الفكرة تمر معاك، وحتى حاجة ما تتنشر بلا موافقتك\\./,(m,x)=>\n  lang==='fr'?":[");\n out=out.replace(/Vous avez choisi «(.+?)» — l'idée vous suit, et rien n'est publié sans votre accord\\./,(m,x)=>\n  lang==='fr'?",");\n out=out.replace(/You chose “(.+?)” — your idea follows you, and nothing is published without your approval\\./,(m,x)=>\n  lang==='fr'?"],"نجهز المشاهد والتصميم 9:16 هنا":["Nous préparons les scènes et le design 9:16 ici","Preparing the scenes and 9:16 design here"],"<div class=\"proBanner\">نتيجة من MADINDZ — جرّب اصنع مشروعك</div>":["<div class=\"proBanner\">Résultat de MADINDZ — essayez de créer votre projet</div>","<div class=\"proBanner\">Made with MADINDZ — try creating your project</div>"],"<span class=\"tag\">MADINDZ · فريقك الذكي بالدارجة</span>":["<span class=\"tag\">MADINDZ · votre équipe intelligente en darija</span>","<span class=\"tag\">MADINDZ · your smart team in Darija</span>"],"كمّل:":["Continuer :","Continue:"],"#جديد":["#nouveau","#new"],"<label class=\"proLbl\">عدّل الفكرة<textarea data-pro-idea rows=\"2\" placeholder=\"اكتب التعديل هنا\"></textarea></label>":["<label class=\"proLbl\">Modifiez l'idée<textarea data-pro-idea rows=\"2\" placeholder=\"Écrivez la modification ici\"></textarea></label>","<label class=\"proLbl\">Edit the idea<textarea data-pro-idea rows=\"2\" placeholder=\"Write your edit here\"></textarea></label>"],"<div class=\"proStepBody\"><span class=\"proMeta\">يخدم…</span></div>":["<div class=\"proStepBody\"><span class=\"proMeta\">En cours…</span></div>","<div class=\"proStepBody\"><span class=\"proMeta\">Working…</span></div>"],"مسودة سريعة على جهازك — الذكاء يكمل في الخلفية…":["Brouillon rapide sur votre appareil — l'IA continue en arrière-plan…","Quick draft on your device — AI keeps working in the background…"],"انسخ الكود</button>":["Copier le code</button>","Copy code</button>"],"<p class=\"proMeta\">فيديو 9:16 حركة متصفح على جهازك — ماشي توليد فيديو بالذكاء.</p>":["<p class=\"proMeta\">Vidéo 9:16 animée dans le navigateur sur votre appareil — pas une vidéo générée par IA.</p>","<p class=\"proMeta\">9:16 browser-animated video on your device — not AI-generated video.</p>"],"نزّل الصورة</a>":["Télécharger l'image</a>","Download image</a>"],"وافق وانشر / جدول</button>":["Valider et publier / programmer</button>","Approve and publish / schedule</button>"],"رابط قصير — يخدم 30 يوم.":["Lien court — valable 30 jours.","Short link — works for 30 days."],"تحفظت":["Enregistré","Saved"],"<p class=\"proLbl\">ذاكرة خدمتك</p><p class=\"proMeta\">الذاكرة موقوفة باختيارك — ما يتحفظ والو.</p>":["<p class=\"proLbl\">Mémoire de votre activité</p><p class=\"proMeta\">La mémoire est désactivée par votre choix — rien n'est enregistré.</p>","<p class=\"proLbl\">Your business memory</p><p class=\"proMeta\">Memory is off by your choice — nothing is saved.</p>"],"ما قدرناش نحفظو على هذا الجهاز — ما تحفظ والو.":["Nous n'avons pas pu enregistrer sur cet appareil — rien n'a été sauvegardé.","We couldn't save on this device — nothing was saved."],"<p class=\"proLbl\">الخطوة الجاية؟</p>":["<p class=\"proLbl\">Prochaine étape ?</p>","<p class=\"proLbl\">Next step?</p>"],"إعلان · رسالة · نص":["Annonce · Message · Texte","Ad · Message · Text"],"نفكّر…":["Je réfléchis…","Thinking…"],"تقني — MADINDZ":["Technique — MADINDZ","Tech — MADINDZ"],"مثال: أضف زر نسخ في Poster… أو الصق الكود ورسالة الخطأ هنا":["Exemple : ajoutez un bouton copier dans Poster… ou collez le code et le message d'erreur ici","Example: add a copy button in Poster… or paste the code and error message here"],"اختر الجناح، واكتب المهمة أو الصق الكود والخطأ، وستصلك نتيجة كاملة هنا.":["Choisissez le pôle, écrivez la tâche ou collez le code et l'erreur, et vous recevrez un résultat complet ici.","Choose the area, write the task or paste the code and error, and you'll get a complete result here."],"الكود":["Code","Code"],"إصلاح":["Réparer","Fix"],"ابنِ الكود":["Construire le code","Build the code"],"الموافقة على النتيجة فقط، والتنفيذ على الجهاز ما زال مقفلاً.":["L'approbation porte sur le résultat uniquement, et l'exécution sur l'appareil reste verrouillée.","Approval covers the result only, and execution on the device is still locked."],"نوع المهمة":["Type de tâche","Task type"],"أستمع إليك… تحدث، واضغط مرة أخرى للإيقاف.":["Je vous écoute… parlez, puis appuyez à nouveau pour arrêter.","I'm listening… speak, then tap again to stop."],"</style></head><body><h1>معاينة</h1><p>نص مثال لمعاينة التنسيق.</p><button>زر</button></body></html>":["</style></head><body><h1>Aperçu</h1><p>Texte d'exemple pour l'aperçu de la mise en forme.</p><button>Bouton</button></body></html>","</style></head><body><h1>Preview</h1><p>Sample text to preview the formatting.</p><button>Button</button></body></html>"],"انسخ":["Copier","Copy"],"قصير":["Court","Short"],"واش ننشر اليوم؟ — MADINDZ":["Que publier aujourd'hui ? — MADINDZ","What should I post today? — MADINDZ"],"ارجع للشات":["Retour au chat","Back to chat"],"زيد كلمة على خدمتك (اختياري)":["Ajoutez un mot sur votre activité (facultatif)","Add a word about your business (optional)"],"خيّر صورة أخرى":["Choisir une autre image","Choose another image"],"بدّل الفكرة":["Changer d'idée","Change idea"],"احفظ خدمتك وكمّل معنا":["Enregistrez votre activité et continuez avec nous","Save your business and continue with us"],"خيّر مجالك":["Choisissez votre domaine","Choose your field"],"ماكلة":["Nourriture","Food"],"MADINDZ · بالدارجة الجزائرية":["MADINDZ · en darija algérienne","MADINDZ · in Algerian Darija"],"المنشور واجد على جهازك — ما ترفع والو وما تنشر والو.":["La publication est prête sur votre appareil — rien n'a été téléversé ni publié.","Your post is ready on your device — nothing was uploaded or published."],"افتح Poster":["Ouvrir Poster","Open Poster"],"شعار Studio داخل MADINDZ":["Logo Studio dans MADINDZ","Studio logo inside MADINDZ"],"اللغة · Langue · Language":["Langue · Langue · Language","Language · Langue · Language"],"Studio MADINDZ | فيديو من نص برك على جهازك بالدارجة":["Studio MADINDZ | Vidéo à partir de texte seulement, sur votre appareil, en darija","Studio MADINDZ | Video from text only, on your device, in Darija"],"رجوع للمساعد":["Retour à l’assistant","Back to assistant"],"صورة مع فريقك":["Photo avec ton équipe","Photo with your team"],"النتيجة":["Résultat","Result"],"ملحمي ناري":["Épique et enflammé","Epic and fiery"],"كرتوني":["Dessin animé","Cartoon"],"اختر فيديو أفقي":["Choisir une vidéo horizontale","Choose a landscape video"],"اكتب جملة برك":["Écris une seule phrase","Write one sentence"],"مشهد 2":["Scène 2","Scene 2"],"نصيحة للمشاريع":["Conseil pour projets","Business tip"],"مخطوطة عتيقة":["Manuscrit ancien","Ancient manuscript"],"شرح يوصل للهدف":["Une explication qui va droit au but","An explanation that gets to the point"],"اسم حسابك (اختياري)":["Nom de ton compte (facultatif)","Your account name (optional)"],"سجّل صوتك بالدارجة (اختياري)":["Enregistre ta voix en darija (facultatif)","Record your voice in Darija (optional)"],"بلا تسجيل؟ الموسيقى المولّدة تكفي.":["Sans enregistrement ? La musique générée suffit.","No recording? The generated music is enough."],"اكتب جملة واضغط اصنع من تحت.":["Écris une phrase et appuie sur Créer en bas.","Write a sentence and tap Create below."],"سجل المعالجة":["Journal de traitement","Processing log"],"خطوات العمل":["Étapes du travail","Work steps"],"اتحاد العاصمة":["USM Alger","USM Alger"],"اتحاد الحراش":["USM El Harrach","USM El Harrach"],"جملة الفيديو":["Phrase de la vidéo","Video sentence"],"تقدم المعالجة":["Progression du traitement","Processing progress"],"Studio MADINDZ — فيديو من نص برك":["Studio MADINDZ — Vidéo à partir de texte seulement","Studio MADINDZ — Video from text only"],"— ولا كمّل هنا، الأستوديو يخدم عادي.":["— ou continuez ici, le Studio fonctionne normalement.","— or continue here, Studio works as usual."],"التنزيل تعطل في هذا المتصفح. جرّب «شارك النتيجة» ولا افتح الأستوديو في Chrome.":["Le téléchargement a échoué dans ce navigateur. Essayez « Partager le résultat » ou ouvrez Studio dans Chrome.","Download failed in this browser. Try “Share the result” or open Studio in Chrome."],"المحرك السريع ما تحمّلش، نعاود بمحرك خفيف من مصدر آخر…":["Le moteur rapide ne s'est pas chargé, nous réessayons avec un moteur léger d'une autre source…","The fast engine didn't load, retrying with a lightweight engine from another source…"],"فيديو":["Vidéo","Video"],"الهدف":["Objectif","Goal"],"نقاط واضحة 01":["Points clairs 01","Clear points 01"],"نصيحة للمشاريع: ما تبيعش المنتج، بيع النتيجة لي يحس بيها الزبون. صوّر مليح، اكتب بالدارجة، ورد بسرعة. الثقة تجيب الزبون، والجودة تخليه يرجع":["Conseil pour les projets : ne vendez pas le produit, vendez le résultat que le client ressent. Photographiez bien, écrivez en darija et répondez vite. La confiance amène le client, la qualité le fait revenir","Business tip: don't sell the product, sell the result the customer feels. Take good photos, write in Darija, and reply fast. Trust brings the customer, quality brings them back"],"راني نجمع الفيديو…":["J'assemble la vidéo…","Assembling your video…"],"راني نصنع بمعالجة سريعة على جهازك…":["Je crée avec un traitement rapide sur votre appareil…","Creating with fast processing on your device…"],"راني نرسم الإطارات ونولّد الموسيقى على جهازك…":["Je dessine les images et génère la musique sur votre appareil…","Drawing the frames and generating music on your device…"],"راني نضغط الفيديو في جهازك…":["Je compresse la vidéo sur votre appareil…","Compressing the video on your device…"],"وصلتك الفكرة ✓ اضغط «اصنع الفيديو».":["Idée reçue ✓ Appuyez sur « Créer la vidéo ».","Got your idea ✓ Tap “Create video”."],"التسجيل ما يخدمش في هذا المتصفح. الفيديو يكمل بالموسيقى المولّدة، ولا جرّب Chrome.":["L'enregistrement ne fonctionne pas dans ce navigateur. La vidéo continuera avec la musique générée, ou essayez Chrome.","Recording doesn't work in this browser. The video will continue with generated music, or try Chrome."],"الفيديو أطول من 60 ثانية. قصّ منو مقطع حتى دقيقة وعاود، باش يبقى التحويل خفيف على جهازك.":["La vidéo dépasse 60 secondes. Coupez un extrait d'une minute maximum et réessayez, pour garder la conversion légère sur votre appareil.","The video is over 60 seconds. Trim it to one minute or less and try again, to keep conversion light on your device."],"tracking: mediapipe (تتبع ذكي)":["tracking: mediapipe (suivi intelligent)","tracking: mediapipe (smart tracking)"],"%، خلي الصفحة مفتوحة.":["%, garde la page ouverte.","%, keep the page open."],"جاهز ✓ عزلنا الخلفية على جهازك وركزنا على وجهك وكتفيك، بوستر":["Prêt ✓ Nous avons isolé l'arrière-plan sur votre appareil et cadré sur votre visage et vos épaules, affiche","Ready ✓ We removed the background on your device and framed your face and shoulders, poster"],"وصلت الصورة ✓ راني نصنع البوستر على جهازك…":["Image reçue ✓ Je crée l'affiche sur votre appareil…","Image received ✓ Creating your poster on your device…"],"الخلفية الأقوى قريباً — البوستر المرسوم بقى كيما هو، وصورتك ما ترفعتش.":["L'arrière-plan le plus fort arrive bientôt — l'affiche dessinée reste inchangée, et votre photo n'a pas été téléversée.","A stronger background is coming soon — the drawn poster stays as is, and your photo was not uploaded."],"واش نجمعو":["Ce que nous collectons","What we collect"],"الحساب (اختياري):":["Compte (facultatif) :","Account (optional):"],"حدود معدل الطلبات وتحقق Turnstile ضد السبام والتلاعب، بلا تخزين عنوان IP الخام في سجلات التدقيق.":["Limites de débit des demandes et vérification Turnstile contre le spam et les abus, sans stocker l'adresse IP brute dans les journaux d'audit.","Request rate limits and Turnstile verification against spam and abuse, without storing raw IP addresses in audit logs."],"صفحة حذف البيانات":["la page de suppression des données","the data deletion page"],"شروط الاستخدام — MADINDZ":["Conditions d'utilisation — MADINDZ","Terms of use — MADINDZ"],"رسمي برك:":["Officiel uniquement :","Official only:"],"السبام، التفاعل الوهمي (إعجابات/متابعين/تقييمات مزيفة)، الكشط، انتحال الحسابات بالأتمتة، الحسابات البديلة للهروب من الحظر، وشراء الروابط ولا التفاعل. أي أداة تخالف هذا تتحذف فوراً.":["Le spam, les interactions fictives (j'aime/abonnés/avis falsifiés), l'extraction de données, l'usurpation de comptes par automatisation, les comptes de remplacement pour échapper aux blocages, et l'achat de liens ou d'interactions. Tout outil qui enfreint ceci est supprimé immédiatement.","Spam, fake engagement (fake likes/followers/reviews), scraping, automated account impersonation, alternate accounts to evade bans, and buying links or engagement. Any tool that breaks this is removed immediately."],"حدود طلبات وتحقق أمني يحميو حسابك وحسابات الناس من الإساءة؛ تجاوز الحد يوقف الطلب مؤقتاً بلا عقوبة على حسابك.":["Des limites de demandes et une vérification de sécurité protègent votre compte et ceux des autres contre les abus ; dépasser la limite bloque temporairement la demande sans pénalité pour votre compte.","Request limits and a security check protect your account and other people's accounts from abuse; exceeding the limit temporarily stops the request with no penalty to your account."],"بلاغات حقوق النشر (DMCA)":["Signalements de droits d'auteur (DMCA)","Copyright reports (DMCA)"],"الصدق والبيتا":["Transparence et bêta","Honesty and beta"],"تقدر تحذف بياناتك من MADINDZ في أي وقت:":["Vous pouvez supprimer vos données de MADINDZ à tout moment :","You can delete your MADINDZ data at any time:"],"امسحها من داخل التطبيق، ولا امسح بيانات الموقع من متصفحك إذا كنت ضيفاً بلا حساب.":["Effacez-les dans l'application, ou effacez les données du site dans votre navigateur si vous étiez invité sans compte.","Delete it inside the app, or clear the site data in your browser if you were a guest without an account."],"ابعث طلب من الإيميل المرتبط بحسابك إلى":["Envoyez une demande depuis l'e-mail lié à votre compte à","Send a request from the email linked to your account to"],"MADINDZ — الصفحة غير موجودة":["MADINDZ — Page introuvable","MADINDZ — Page not found"],"،":[",",","],"شعار MADINDZ — مساعد يفهم الدارجة":["Logo MADINDZ — assistant en darija algérienne","MADINDZ logo — Algerian Darija assistant"],"فئات MADINDZ":["Catégories MADINDZ","MADINDZ categories"],"يوتيوب":["YouTube","YouTube"],"المظهر":["Thème","Theme"],"تسويقي":["Marketing","Marketing"],"مثال: افتح تطبيق الصور":["Exemple : ouvre l'application Photos","Example: open the Photos app"],"MADINDZ | مساعد ذكي يفهم الدارجة — نتيجة جاهزة دون تعقيد":["MADINDZ | Assistant intelligent en darija algérienne — un résultat prêt, sans complication","MADINDZ | Smart Algerian Darija assistant — a ready result, no hassle"],"نكتب حاجة":["Écrire quelque chose","Write something"],"جملة وحدة تولي فيديو على جهازك، بلا رفع.":["Une seule phrase devient une vidéo sur ton appareil, sans envoi.","One sentence becomes a video on your device, no upload."],"ابعثها لـ Poster ←":["Envoie-la à Poster ←","Send it to Poster ←"],"صوّر وانشر":["Photographie et publie","Take a photo and post"],"الواجهة":["Interface","Interface"],"داكن":["Sombre","Dark"],"صوت مصطفى":["Voix de Mustapha","Mustapha's voice"],"1 · تقول":["1 · Tu dis","1 · You say"],"3 · توافق":["3 · Tu valides","3 · You approve"],"ادخل برابط البريد":["Se connecter avec le lien e-mail","Sign in with the email link"],"ابعث رمز واتساب":["Envoyer le code WhatsApp","Send the WhatsApp code"],"كيف يخدم وشروط الاستخدام":["Comment ça marche et conditions d'utilisation","How it works and terms of use"],"يزيد ملف ولا صورة ·":["Ajoute un fichier ou une image ·","Adds a file or image ·"],"صور وفيديو على جهازك ·":["Photos et vidéos sur ton appareil ·","Photos and video on your device ·"],"شروط الاستخدام كاملة":["Conditions d'utilisation complètes","Full terms of use"],"موافقتك قبل كل نشر ولا رد ولا إرسال.":["Ton accord avant chaque publication, réponse ou envoi.","Your approval before every post, reply or send."],"صور وفيديو Studio يتخدمو على جهازك.":["Les photos et vidéos Studio sont créées sur ton appareil.","Studio photos and videos are made on your device."],"اكتب بصوتك بالدارجة":["Écris avec ta voix en darija","Write with your voice in Darija"],"سرعة صوت مصطفى":["Vitesse de la voix de Mustapha","Mustapha voice speed"],"$1: [محذوف]":["$1: [supprimé]","$1: [deleted]"],"الذاكرة خدامة: نص برك، وبموافقتك.":["Mémoire active : du texte seulement, avec ton accord.","Memory on: text only, with your approval."],"\\n\\nتحية طيبة وبعد،\\nأتقدم إليكم بهذا الطلب قصد":["\\n\\nCordialement,\\nJe vous adresse cette demande afin de","\\n\\nDear Sir or Madam,\\nI am writing to request"],"عنابة":["Annaba","Annaba"],"بجاية":["Béjaïa","Bejaia"],"من":["de","from"],"موجز تصميم محلي لـ«":["Résumé de design local pour «","Local design brief for «"],"نتيجة أولى لـ«":["Premier résultat pour «","First result for «"],"<div class=\"adaptiveTop\"><b>تجارة حية — النتيجة واجدة</b><span class=\"contextChip\" data-context-chip data-result-intent=\"":["<div class=\"adaptiveTop\"><b>Commerce en direct — résultat prêt</b><span class=\"contextChip\" data-context-chip data-result-intent=\"","<div class=\"adaptiveTop\"><b>Live business — result ready</b><span class=\"contextChip\" data-context-chip data-result-intent=\""],"<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-local-copy>انسخ النتيجة</button>":["<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-local-copy>Copier le résultat</button>","<div class=\"adaptiveActions\"><button type=\"button\" class=\"adaptivePrimary\" data-local-copy>Copy the result</button>"],"<label class=\"adaptiveLocalLabel\">النتيجة المحلية<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"9\">":["<label class=\"adaptiveLocalLabel\">Résultat local<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"9\">","<label class=\"adaptiveLocalLabel\">Local result<textarea class=\"adaptiveLocalResult\" data-local-result rows=\"9\">"],"<p class=\"adaptiveIdea\">التنفيذ على جهازك ما زال ما وجدش، بصح نشرحلك ونمشي معاك خطوة بخطوة هنا. كل فعل بموافقتك.</p>":["<p class=\"adaptiveIdea\">L'exécution sur ton appareil n'est pas encore prête, mais je t'explique et je t'accompagne étape par étape ici. Chaque action avec ton accord.</p>","<p class=\"adaptiveIdea\">Running on your device isn't ready yet, but I'll explain and walk you through it step by step here. Every action with your approval.</p>"],"النتيجة هنا · النشر بموافقتك":["Résultat ici · publication avec ton accord","Result here · posting with your approval"],"\\n[الصورة ما تقراتش في هذا المتصفح — قل ذلك بصراحة]":["\\n[L'image n'a pas pu être lue dans ce navigateur — dis-le honnêtement]","\\n[The image could not be read in this browser — say so honestly]"],"<img class=\"proImg\" alt=\"صورة توضيحية من Studio\" src=\"":["<img class=\"proImg\" alt=\"Image illustrative de Studio\" src=\"","<img class=\"proImg\" alt=\"Illustrative image from Studio\" src=\""],"<section class=\"row\"><div class=\"card\"><b>واش نقدمو</b><p>خدمة مفهومة، بلا تعقيد.</p></div>":["<section class=\"row\"><div class=\"card\"><b>Ce qu'on propose</b><p>Un service clair, sans complication.</p></div>","<section class=\"row\"><div class=\"card\"><b>What we offer</b><p>A clear service, no hassle.</p></div>"],"<p>مرحبا بيك — هذي واجهة أولى لخدمتك، واضحة وسريعة في الهاتف.</p>":["<p>Bienvenue — voici une première interface pour ton service, claire et rapide sur mobile.</p>","<p>Welcome — here's a first interface for your business, clear and fast on mobile.</p>"],"نموذج مثال داخل الشات — ماشي موقع منشور، بلا رابط.":["Exemple dans le chat — pas un site publié, sans lien.","Example mockup inside the chat — not a published website, no link."],"الفيديو ما كملش في هذا المتصفح — جرّب Chrome ولا اطلب صورة.":["La vidéo n'a pas pu se terminer dans ce navigateur — essaie Chrome ou demande une image.","The video couldn't finish in this browser — try Chrome or ask for an image."],"وصل طلبك…":["Ta demande est arrivée…","Your request is in…"],"هذي النتيجة هنا في الشات:":["Voici le résultat ici dans le chat :","Here's the result here in the chat:"],"عاود":["Réessayer","Try again"],"محادثة جديدة — القديمة تمسحت من هذا الجهاز.":["Nouvelle conversation — l'ancienne a été effacée de cet appareil.","New conversation — the old one was deleted from this device."],"MADINDZ | مساعد ذكي بالدارجة الجزائرية":["MADINDZ | Assistant intelligent en darija algérienne","MADINDZ | Smart Algerian Darija assistant"],"التحسين موقوف — تشوف صياغتك كما هي.":["Amélioration désactivée — tu vois ton texte tel quel.","Enhancement off — you see your wording as is."],"التمرير موقوف — كل مكان وحدو.":["Défilement désactivé — chaque lieu à part.","Scrolling off — each place separate."],"بدا تنزيل madindz-data.json — شوف تنزيلات جهازك.":["Téléchargement de madindz-data.json commencé — regarde les téléchargements de ton appareil.","madindz-data.json download started — check your device downloads."],"ما تبدلتش في هذي النسخة — نبقاو بالدارجة.":["Pas changé dans cette version — on reste en darija.","Not changed in this version — we stay in Darija."],"راني نسمعك… تكلّم بالدارجة، واضغط مرة أخرى باش توقف.":["Je t'écoute… parle en darija, et appuie encore pour arrêter.","I'm listening… speak in Darija, and tap again to stop."],"دخلت بـ Gmail.":["Connecté avec Gmail.","Signed in with Gmail."],"إرسال رابط الدخول ما هوش مهيّأ درك — ما نقولوش تبعث وهو ما تبعثش. كمّل كضيف، كلش خدام.":["L'envoi du lien de connexion n'est pas configuré pour le moment — on ne dit pas qu'il est envoyé s'il ne l'est pas. Continue en invité, tout fonctionne.","Sending the sign-in link isn't set up right now — we won't say it's sent when it isn't. Continue as a guest, everything works."],"دخلت":["Connecté","Signed in"],"ما كاش اتصال — فكرتك محفوظة هنا، ابعثها كي يرجع النت.":["Pas de connexion — ton idée est gardée ici, envoie-la quand internet revient.","No connection — your idea is saved here, send it when the internet is back."],"الملف ما يتقبلش هنا — شوف النوع والحجم وعاود.":["Fichier non accepté ici — vérifie le type et la taille, puis réessaie.","File not accepted here — check the type and size and try again."],"صرا خلل صغير — خدمتك باقية هنا، عاود المحاولة.":["Petit souci — ton travail est toujours ici, réessaie.","Small glitch — your work is still here, try again."],"تأرشفت — ترجعها من «بيّن المؤرشفة».":["Archivé — récupère-le via « Afficher les archivés ».","Archived — get it back from “Show archived”."],");\n out=out.replace(/«(.+?)» كبير بزاف هنا \\(الحد 20 ميغا\\)\\./,(m,x)=>\n  lang==='fr'?":[");\n out=out.replace(/«(.+?)» trop grand ici \\(limite 20 Mo\\)\\./,(m,x)=>\n  lang==='fr'?",");\n out=out.replace(/«(.+?)» too large here \\(limit 20 MB\\)\\./,(m,x)=>\n  lang==='fr'?"],"تنسخ":["Copié","Copied"],"<div class=\"acts\"><button type=\"button\" class=\"go\" data-pro-try> جرّب تصنع تاعك</button></div>":["<div class=\"acts\"><button type=\"button\" class=\"go\" data-pro-try> Essaie de créer le tien</button></div>","<div class=\"acts\"><button type=\"button\" class=\"go\" data-pro-try> Try making your own</button></div>"],"<p>خيّر وحدة ولا اكتب بكلامك — النتيجة تجيك هنا، بلا تسجيل:</p>":["<p>Choisis-en un ou écris avec tes mots — le résultat arrive ici, sans inscription :</p>","<p>Pick one or write in your own words — the result comes here, no sign-up:</p>"],"\\nواش رايكم؟ الطلبيات في واتساب المحل، والتوصيل حسب الولاية.":["\\nQu'en pensez-vous ? Commandes sur le WhatsApp de la boutique, livraison selon la wilaya.","\\nWhat do you think? Orders via the shop's WhatsApp, delivery depending on the wilaya."],"<span class=\"b\">اطلب في واتساب</span>":["<span class=\"b\">Commander sur WhatsApp</span>","<span class=\"b\">Order on WhatsApp</span>"],"عدّل وعاود</button>":["Modifier et réessayer</button>","Edit and try again</button>"],"كمّل":["Continuer","Continue"],"انسخ النص</button></div>":["Copier le texte</button></div>","Copy the text</button></div>"],"عرض مشروع\\n":["Présentation du projet\\n","Project presentation\\n"],"نزّل الفيديو</a>":["Télécharger la vidéo</a>","Download the video</a>"],"<p>التصميم ما كملش — النص واجد. عاود التصميم ولا كمّل بلا بيه.</p>":["<p>Le design n'a pas pu se terminer — le texte est prêt. Refais le design ou continue sans.</p>","<p>The design couldn't finish — the text is ready. Redo the design or continue without it.</p>"],"شارك النتيجة برابط</button>":["Partager le résultat par lien</button>","Share the result via link</button>"],"تنسخ رابط النتيجة — ابعثو لمن حبيت.":["Copier le lien du résultat — envoie-le à qui tu veux.","Copy the result link — send it to whoever you like."],"النشر مزال ما تربطش من جهة الموقع — ما تنشر والو، والنتيجة بقات عندك هنا. شاركها بالرابط ولا واتساب.":["La publication n'est pas encore reliée côté site — rien n'a été publié, et le résultat est resté ici chez toi. Partage-le par lien ou WhatsApp.","Posting isn't connected on the site side yet — nothing was posted, and the result stayed here with you. Share it via link or WhatsApp."],"<p class=\"proLbl\">ذاكرة خدمتك</p><div class=\"proStatus\" role=\"status\">نحفظ بموافقتك…</div>":["<p class=\"proLbl\">Mémoire de ton activité</p><div class=\"proStatus\" role=\"status\">On enregistre avec ton accord…</div>","<p class=\"proLbl\">Your business memory</p><div class=\"proStatus\" role=\"status\">Saving with your approval…</div>"],"<p class=\"proLbl\">ذاكرة خدمتك</p><p class=\"proMeta\">نحفظ نص خدمتك باش نتفكرك؟ نص برك، بلا هاتف لا سعر لا صور، وتمسحو وقت ما تحب.</p>":["<p class=\"proLbl\">Mémoire de ton activité</p><p class=\"proMeta\">On garde le texte de ton activité pour te reconnaître ? Du texte seulement, sans téléphone, prix ni photos, et tu l'effaces quand tu veux.</p>","<p class=\"proLbl\">Your business memory</p><p class=\"proMeta\">Save your business text so we remember you? Text only, no phone, prices or photos, and delete it anytime.</p>"],"راجعة في الشات — ابعثها ولا عدّلها.":["De retour dans le chat — envoie-la ou modifie-la.","Back in the chat — send it or edit it."],"نجاوبك… اضغط وقّف باش تقاطع":["Je te réponds… appuie sur Arrêter pour interrompre","Answering you… tap Stop to interrupt"],"ما قدرناش نشغّلو الميكروفون.":["Impossible d'activer le microphone.","We couldn't turn on the microphone."],"MADINDZ — تقني":["MADINDZ — Tech","MADINDZ — Tech"],"تقني · ورشة البرمجة":["Tech · atelier de programmation","Tech · coding workshop"],"مهمة حرة":["Tâche libre","Open task"],"موافقتك":["Ton accord","Your approval"],"مراجعة":["Révision","Review"],"النتيجة والكود":["Résultat et code","Result and code"],"قائمة · تقني":["Menu · Tech","Menu · Tech"],"اكتب طلبك بصوتك":["Écris ta demande avec ta voix","Write your request with your voice"],"وافقت":["Approuvé","Approved"],"}catch(e){o.textContent+=\"خطأ: \"+e.message;}<\\/script></body></html>":["}catch(e){o.textContent+=\"Erreur: \"+e.message;}<\\/script></body></html>","}catch(e){o.textContent+=\"Error: \"+e.message;}<\\/script></body></html>"],"نزّل":["Télécharger","Download"],"نبرمج…":["Programmation…","Coding…"],"مثال: عسل حر، حلاقة رجال، ملابس أطفال…":["Exemple : miel pur, coiffure hommes, vêtements enfants…","Example: pure honey, men's haircuts, kids' clothes…"],"خيّر خدمتك بضغطة، وخود منشور جاهز: صورة + وصف بالدارجة + هاشتاغات.":["Choisis ton activité en un appui, et reçois un post prêt : image + description en darija + hashtags.","Pick your business with one tap, and get a ready post: image + Darija caption + hashtags."],"زيد صورة من هاتفك (اختياري)":["Ajoute une photo de ton téléphone (facultatif)","Add a photo from your phone (optional)"],"لقينا مسودتك من قبل — راهي واجدة تحت.":["On a retrouvé ton brouillon — il est prêt ci-dessous.","We found your earlier draft — it's ready below."],"انشر الآن":["Publier maintenant","Post now"],"تقدر تسجّل بعد ما تشوف النتيجة.":["Tu pourras t'inscrire après avoir vu le résultat.","You can sign up after seeing the result."],"صورة المنشور المصممة على جهازك":["Image du post conçue sur ton appareil","Post image designed on your device"],"ملابس":["Vêtements","Clothes"],"سلام!":["Salut !","Hi!"],"اكتب جملة برك وتولي فيديو عمودي 9:16 بمشاهد مرسومة وموسيقى مولّدة، كامل على جهازك بلا رفع وبلا تسجيل.":["Écris juste une phrase et elle devient une vidéo verticale 9:16 avec des scènes dessinées et une musique générée, entièrement sur ton appareil, sans envoi ni inscription.","Just write one sentence and it becomes a vertical 9:16 video with drawn scenes and generated music, all on your device, no upload and no sign-up."],"فيديو من نص برك: جملة واحدة تولي فيديو عمودي 9:16 بمشاهد مرسومة برمجياً وموسيقى مولّدة، على جهازك بلا رفع.":["Vidéo à partir de texte seulement : une phrase devient une vidéo verticale 9:16 avec des scènes dessinées par code et une musique générée, sur ton appareil sans envoi.","Video from text only: one sentence becomes a vertical 9:16 video with code-drawn scenes and generated music, on your device with no upload."],"أدوات Studio":["Outils Studio","Studio tools"],"Studio — فيديو من نص برك":["Studio — vidéo depuis un texte","Studio — video from text only"],"افتح في Chrome":["Ouvrir dans Chrome","Open in Chrome"],"اكتب جملة برك، والباقي علينا.":["Écris une phrase, on s’occupe du reste.","Write one sentence, we handle the rest."],"أسطوري سينمائي":["Légendaire cinématographique","Legendary cinematic"],"صوّر واصنع البوستر":["Photographier et créer l’affiche","Shoot and make the poster"],"شارك الصورة":["Partager l’image","Share image"],"وقّف التحويل":["Arrêter la conversion","Stop conversion"],"جملتك تولي فيديو 9:16، موسيقى مولّدة على جهازك ترافق كل مشهد.":["Ta phrase devient une vidéo 9:16, avec une musique générée sur ton appareil pour chaque scène.","Your sentence becomes a 9:16 video, with music generated on your device for each scene."],"مشهد 3":["Scène 3","Scene 3"],"لغز سريع":["Énigme rapide","Quick riddle"],"بطاقات عصرية":["Cartes modernes","Modern cards"],"شاشة منقسمة":["Écran partagé","Split screen"],"يظهر في الفيديو":["Apparaît dans la vidéo","Appears in the video"],"⏹ وقّف التسجيل":["⏹ Arrêter l’enregistrement","⏹ Stop recording"],"اصنع ونزّل النتيجة":["Créer et télécharger le résultat","Create and download the result"],"نزّل الفيديو":["Télécharger la vidéo","Download video"],"جاهز.":["Prêt.","Ready."],"خيّر فريقك":["Choisis ton équipe","Pick your team"],"شباب بلوزداد":["CR Belouizdad","CR Belouizdad"],"خيّر الأسلوب":["Choisis le style","Pick the style"],"خطاف جاهز":["Accroche prête","Ready hook"],"نزّل النتيجة":["Télécharger le résultat","Download the result"],"اللغة: العربية":["Langue : arabe","Language: Arabic"],"Safari ما يدعمش تعدد الخيوط هنا، المعالجة تخدم عادي بصح أبطأ شوية. التوليد يخدم عادي.":["Safari ne prend pas en charge le multithreading ici, le traitement fonctionne normalement mais un peu plus lentement. La génération fonctionne normalement.","Safari doesn't support multithreading here; processing works fine but a bit slower. Generation works fine."],"%… بلا تحميل جديد":["%… sans nouveau téléchargement","%… no new download"],"متصفحك ما يدعمش تعدد الخيوط، نخدم بمحرك خفيف — أبطأ شوية بصح يكمل عادي…":["Ton navigateur ne prend pas en charge le multithreading, on utilise un moteur léger — un peu plus lent mais il termine normalement…","Your browser doesn't support multithreading, we're using a lightweight engine — a bit slower but it finishes fine…"],"تشاركت النتيجة. بالتوفيق!":["Résultat partagé. Bonne chance !","Result shared. Good luck!"],"تفهم":["Comprendre","Understand"],"الهدف 🎯\\nتوصل ببساطة":["L'objectif 🎯\\nAtteindre simplement","The goal 🎯\\nReach it simply"],"لغز سريع: عندي مدن بلا ديار، وغابات بلا شجر، وأنهار بلا ماء. شكون أنا؟ فكّر مليح قبل ما تجاوب… الجواب: الخريطة":["Énigme rapide : j'ai des villes sans maisons, des forêts sans arbres et des rivières sans eau. Qui suis-je ? Réfléchis bien avant de répondre… Réponse : la carte","Quick riddle: I have cities with no houses, forests with no trees, and rivers with no water. Who am I? Think carefully before answering… Answer: the map"],"راني نرسم الإطارات…":["Je dessine les frames…","I'm drawing the frames…"],"الفيديو جاهز ✓ بمعالجة سريعة في":["Vidéo prête ✓ avec un traitement rapide en","Video ready ✓ with fast processing in"],"راني نجهّز وضع التوافق… أول مرة يتحمّل ويتخزن في جهازك.":["Je prépare le mode de compatibilité… la première fois, il se télécharge et se stocke sur ton appareil.","Preparing compatibility mode… the first time it downloads and is stored on your device."],"الفيديو جاهز":["Vidéo prête","Video ready"],"وافقنا ✓ راني نصنع الفيديو وحدي…":["Validé ✓ je crée la vidéo tout seul…","Approved ✓ I'm making the video on my own…"],"راني نسجّل…":["J'enregistre…","Recording…"],"تقرا الفيديو ✓ المدة":["Vidéo lue ✓ durée","Video read ✓ duration"],"الفيديو عمودي أصلاً، راني نجهزو 9:16 كيما هو…":["La vidéo est déjà verticale, je la prépare en 9:16 telle quelle…","The video is already vertical, preparing it as 9:16 as is…"],"جاهز ✓ ركزنا على وجهك وكتفيك، بوستر":["Prêt ✓ on a cadré sur ton visage et tes épaules, poster","Ready ✓ we framed your face and shoulders, poster"],"ما قدرناش نقراو هذي الصورة في المتصفح. جرّب صورة JPG ولا PNG أخرى، صورتك ما ترفعتش.":["Impossible de lire cette image dans le navigateur. Essaie une autre image JPG ou PNG, ta photo n'a pas été envoyée.","We couldn't read this image in the browser. Try another JPG or PNG image; your photo was not uploaded."],"كيفاه MADINDZ يجمع ويستعمل ويحذف بياناتك: أقل بيانات، ذاكرة نص بموافقتك، بلا بيع بيانات.":["Comment MADINDZ collecte, utilise et supprime tes données : données minimales, mémoire texte avec ton accord, aucune vente de données.","How MADINDZ collects, uses and deletes your data: minimal data, text memory with your approval, no data selling."],"بلا حساب:":["Sans compte :","Without an account:"],"الدخول بـ Gmail للحفظ والمزامنة وربط الحسابات برك. ما نطلبوش كلمة سر منصات التواصل أبداً، وما نخزنوهاش.":["La connexion Gmail sert uniquement à enregistrer, synchroniser et relier les comptes. On ne demande jamais le mot de passe des réseaux sociaux, et on ne le stocke pas.","Gmail sign-in is only for saving, syncing and linking accounts. We never ask for social platform passwords, and we don't store them."],"حسابات المنصات (Facebook / Instagram وغيرها)":["Comptes des plateformes (Facebook / Instagram et autres)","Platform accounts (Facebook / Instagram and others)"],"ولا بالإيميل إلى":["ou par e-mail à","or by email to"],"شروط الاستخدام":["Conditions d'utilisation","Terms of use"],"موافقة قبل كل خروج:":["Accord avant chaque sortie :","Approval before anything goes out:"],"محتوى الذكاء الاصطناعي:":["Contenu IA :","AI content:"],"المحتوى وحقوق النشر":["Contenu et droits d'auteur","Content and copyright"],"بلاغ الإزالة يتبعث إلى":["Le signalement de retrait est envoyé à","Removal reports are sent to"],"البيتا تتقال بيتا: ما كاش أرقام وهمية ولا وعود مضمونة ولا أسعار مخفية. راجع النتيجة قبل استعمالها ولا نشرها. الشروط تقدر تتحدث مع تطور الخدمة، والتاريخ يتبدل هنا.":["La bêta s'appelle bêta : pas de chiffres fictifs, pas de promesses garanties, pas de prix cachés. Vérifie le résultat avant de l'utiliser ou de le publier. Les conditions peuvent évoluer avec le service, et la date change ici.","Beta is called beta: no fake numbers, no guaranteed promises, no hidden prices. Check the result before using or posting it. The terms may update as the service evolves, and the date changes here."],"الذاكرة الذكية:":["Mémoire intelligente :","Smart memory:"],"حسابات المنصات (Facebook / Instagram وغيرها):":["Comptes des plateformes (Facebook / Instagram et autres) :","Platform accounts (Facebook / Instagram and others):"],"بعنوان «حذف بياناتي»، ونأكدو الطلب ونحذفو بياناتك المرتبطة بالحساب (الهوية، الذاكرة، المسودات، وروابط المنصات) ونردو عليك بالتأكيد.":["avec l'objet « Supprimer mes données », on confirme la demande et on supprime tes données liées au compte (identité, mémoire, brouillons et liens des plateformes), puis on te répond avec la confirmation.","with the subject “Delete my data”, we confirm the request and delete your account-linked data (identity, memory, drafts and platform links), then reply with confirmation."],"الصفحة غير موجودة":["Page introuvable","Page not found"],"مجاني للتجربة":["Gratuit à essayer","Free to try"],"عاونّي نكتب حاجة":["Aide-moi à écrire quelque chose","Help me write something"],"منشور جاهز من صورة وحدة، بموافقتي قبل النشر":["Une publication prête à partir d'une seule photo, avec mon accord avant publication","A ready post from one photo, with my approval before publishing"],"صفحة محل تليق بخدمتي":["Une page de boutique à la hauteur de mon travail","A shop page worthy of my work"],"مرحبا بيك وين ما كنت — اكتب بكلامك، النتيجة هنا.":["Bienvenue où que tu sois — écris avec tes mots, le résultat est ici.","Welcome wherever you are — write in your own words, the result is here."],"قائمة":["Menu","Menu"],"لا يوجد نص لقراءته.":["Aucun texte à lire.","No text to read."],"الحصول على الوثيقة المذكورة أعلاه":["Obtenir le document mentionné ci-dessus","Get the document mentioned above"],"التوصيل داخل الولاية.":["Livraison dans la province.","Delivery within the province."],"اكتب السلعة أولاً، ومن بعد جهّز النتيجة.":["Écris d'abord le produit, puis prépare le résultat.","Write the product first, then prepare the result."],"اكتب طلبك، والجواب يجيك هنا.":["Écris ta demande, la réponse arrive ici.","Write your request, the answer comes here."],"نحفظ نص خدمتك باش نتفكرك؟ نص برك، وتمسحو وقت ما تحب.":["On garde le texte de ton travail pour se souvenir de toi ? Du texte seulement, et tu l'effaces quand tu veux.","Shall we save your work text to remember you? Text only, and you can delete it anytime."],"الصورة ما كملتش درك، عاود.":["L'image n'est pas terminée pour l'instant, réessaie.","The image didn't finish just now, try again."],"ما كملش التحقق. فكرتك محفوظة.":["La vérification n'est pas terminée. Ton idée est sauvegardée.","Verification didn't complete. Your idea is saved."],"اكتب حاجة ولا ارفع ملف قبل ما تبعث.":["Écris quelque chose ou envoie un fichier avant d'envoyer.","Write something or upload a file before sending."],"اشرح لي درس الكسور ببساطة":["Explique-moi simplement la leçon sur les fractions","Explain the fractions lesson to me simply"],"الطيار الآلي موقوف.":["Le pilote automatique est arrêté.","Autopilot is off."],"اضغط مرة أخرى لتأكيد مسح الذاكرة.":["Appuie encore une fois pour confirmer l'effacement de la mémoire.","Press again to confirm clearing memory."],"تم مسح الذاكرة":["Mémoire effacée","Memory cleared"],"دخول الهاتف قريباً.":["Connexion par téléphone bientôt.","Phone sign-in coming soon."],"تعذر الاتصال، عاود بعد شوية.":["Connexion impossible, réessaie dans un moment.","Couldn't connect, try again in a bit."],"الرمز غالط.":["Code incorrect.","Wrong code."],"نصمم بطاقة عرض احترافية هنا في الشات":["On crée une carte d'offre pro ici dans le chat","Let's design a professional offer card here in the chat"],"اصنع صفحة طلبية":["Crée une page de commande","Create an order page"],"نكتب سيناريو قصير بالدارجة":["On écrit un court scénario en darija","Let's write a short script in Darija"],"اصنع غلاف للريلز":["Crée une couverture pour les Reels","Create a cover for Reels"],"حاب نبني صفحة هبوط لمحلي":["Je veux créer une page d'accueil pour ma boutique","I want to build a landing page for my shop"],"نشاركها برابط ولا نكملوها":["On la partage par lien ou on la termine ?","Share it with a link or finish it?"],"اصنع نسخة فرنسية":["Crée une version française","Create a French version"],"نرتب المشروع في نقاط واضحة":["On organise le projet en points clairs","Let's organize the project into clear points"],"زيد جدول أسعار فارغ تعمرو":["Ajoute un tableau de prix vide à remplir","Add an empty price table to fill in"],"عاود النسخ":["Recopier","Copy again"],"تشاركت النتيجة.":["Résultat partagé.","Result shared."],"حسّن الصورة":["Améliore l'image","Improve the image"],"لخّص هذا الملف":["Résume ce fichier","Summarize this file"],"كمّل خدمتي":["Continue mon travail","Continue my work"],"بنفس الأسلوب":["Dans le même style","In the same style"],"رد على زبون":["Réponds à un client","Reply to a customer"],"حضّر منشور غدوة":["Prépare la publication de demain","Prepare tomorrow's post"],"منشور جاهز من صورة":["Publication prête à partir d'une photo","Ready post from a photo"],"حسّن لي هذي الصورة واكتب إعلان عليها":["Améliore cette image et écris une annonce dessus","Improve this image for me and write an ad for it"],"وقّفنا المحادثة الصوتية.":["On a arrêté la conversation vocale.","We stopped the voice conversation."],"أستمع إليك، اضغط للإيقاف":["Je t'écoute, appuie pour arrêter","I'm listening, tap to stop"],"لم تصل الموافقة الموقعة، حاول مجدداً.":["L'accord signé n'est pas arrivé, réessaie.","The signed approval didn't arrive, try again."],"معاينة آمنة للكود":["Aperçu sécurisé du code","Safe code preview"],"خطأ صياغة في الكود":["Erreur de syntaxe dans le code","Syntax error in the code"],"توقفت بطلبك":["Arrêté à ta demande","Stopped at your request"],"توقفت المهمة بطلبك. عدّل وحاول مجدداً.":["La tâche s'est arrêtée à ta demande. Modifie et réessaie.","The task stopped at your request. Edit and try again."],"حاول مجدداً بعد قليل.":["Réessaie dans un moment.","Try again in a bit."],"جديد اليوم في":["Nouveau aujourd'hui à","New today in"],"معالجة سريعة":["Traitement rapide","Fast processing"],"أوقفت المعالجة.":["Traitement arrêté.","Processing stopped."],"»:\\\\n1) الهدف في جملة وحدة.\\\\n2) أصغر خطوة تقدر تديرها درك.\\\\n3) واش تحتاج، وواش تقدر تأجلو.\\\\n4) مراجعة قصيرة قبل أي إرسال ولا نشر.":["»:\\\\n1) L'objectif en une seule phrase.\\\\n2) Le plus petit pas que tu peux faire maintenant.\\\\n3) Ce qu'il te faut, et ce que tu peux reporter.\\\\n4) Une courte relecture avant tout envoi ou publication.","»:\\\\n1) The goal in one sentence.\\\\n2) The smallest step you can take now.\\\\n3) What you need, and what you can postpone.\\\\n4) A short review before any sending or publishing."],"<div class=\\\"adaptiveActions\\\"><button type=\\\"button\\\" class=\\\"adaptivePrimary\\\" data-tech-ask>جاوبني هنا</button></div>":["<div class=\\\"adaptiveActions\\\"><button type=\\\"button\\\" class=\\\"adaptivePrimary\\\" data-tech-ask>Réponds-moi ici</button></div>","<div class=\\\"adaptiveActions\\\"><button type=\\\"button\\\" class=\\\"adaptivePrimary\\\" data-tech-ask>Answer me here</button></div>"],"<div class=\\\"card\\\"><b>كيفاه تطلب</b><p>رسالة وحدة وتكمل في واتساب.</p></div></section>":["<div class=\\\"card\\\"><b>Comment commander</b><p>Un seul message et tu termines sur WhatsApp.</p></div></section>","<div class=\\\"card\\\"><b>How to order</b><p>One message and you finish on WhatsApp.</p></div></section>"],"<span class=\\\"tag\\\">MADINDZ · نتيجة مشتركة</span>":["<span class=\\\"tag\\\">MADINDZ · Résultat partagé</span>","<span class=\\\"tag\\\">MADINDZ · Shared result</span>"],"\\\\n\\\\nالنقاط:\\\\n- الهدف\\\\n- المراحل\\\\n- المدة والتكلفة (تعمّرها انت، بلا أرقام مخترعة)":["\\\\n\\\\nPoints :\\\\n- Objectif\\\\n- Étapes\\\\n- Durée et coût (à remplir par toi, sans chiffres inventés)","\\\\n\\\\nPoints:\\\\n- Goal\\\\n- Steps\\\\n- Duration and cost (you fill it in, no made-up numbers)"],"شارك برابط</button><button type=\\\"button\\\" data-pro-wa>":["Partager par lien</button><button type=\\\"button\\\" data-pro-wa>","Share with a link</button><button type=\\\"button\\\" data-pro-wa>"],"<p class=\\\"adaptiveIdea\\\" data-pipeline-status>النتيجة واجدة هنا — ما خرج والو.</p>":["<p class=\\\"adaptiveIdea\\\" data-pipeline-status>Le résultat est prêt ici — rien n'est sorti.</p>","<p class=\\\"adaptiveIdea\\\" data-pipeline-status>The result is ready here — nothing left.</p>"],"<section class=\\\"card\\\"><b>علاه تختارنا</b><p>رد سريع، كلام واضح، ومتابعة حتى تكمل طلبك.</p></section>":["<section class=\\\"card\\\"><b>Pourquoi nous choisir</b><p>Réponse rapide, mots clairs, et suivi jusqu'à la fin de ta commande.</p></section>","<section class=\\\"card\\\"><b>Why choose us</b><p>Fast reply, clear words, and follow-up until your order is complete.</p></section>"],"<p class=\\\"proMeta\\\">معاينة مثال هنا في الشات — ماشي صفحة منشورة.</p>":["<p class=\\\"proMeta\\\">Aperçu d'exemple ici dans le chat — pas une page publiée.</p>","<p class=\\\"proMeta\\\">Example preview here in the chat — not a published page.</p>"],"</span><span class=\\\"localBadge\\\">معالجة محلية على جهازك</span><button type=\\\"button\\\" class=\\\"adaptiveReset\\\" data-adaptive-reset>رجوع عام</button></div>":["</span><span class=\\\"localBadge\\\">Traitement local sur ton appareil</span><button type=\\\"button\\\" class=\\\"adaptiveReset\\\" data-adaptive-reset>Retour général</button></div>","</span><span class=\\\"localBadge\\\">Local processing on your device</span><button type=\\\"button\\\" class=\\\"adaptiveReset\\\" data-adaptive-reset>Back to general</button></div>"],");\\n out=out.replace(/اخترت «(.+?)» — الفكرة تمر معاك، وحتى حاجة ما تتنشر بلا موافقتك\\\\./,(m,x)=>\\n  lang==='fr'?":[");\\n out=out.replace(/Tu as choisi «(.+?)» — l'idée passe avec toi, et rien ne se publie sans ton accord\\\\./,(m,x)=>\\n  lang==='fr'?",");\\n out=out.replace(/You chose «(.+?)» — the idea goes with you, and nothing is published without your approval\\\\./,(m,x)=>\\n  lang==='fr'?"],"<label class=\\\"proLbl\\\">عدّل الفكرة<textarea data-pro-idea rows=\\\"2\\\" placeholder=\\\"اكتب التعديل هنا\\\"></textarea></label>":["<label class=\\\"proLbl\\\">Modifie l'idée<textarea data-pro-idea rows=\\\"2\\\" placeholder=\\\"Écris la modification ici\\\"></textarea></label>","<label class=\\\"proLbl\\\">Edit the idea<textarea data-pro-idea rows=\\\"2\\\" placeholder=\\\"Write the edit here\\\"></textarea></label>"],"<p class=\\\"proLbl\\\">ذاكرة خدمتك</p><p class=\\\"proMeta\\\">الذاكرة موقوفة باختيارك — ما يتحفظ والو.</p>":["<p class=\\\"proLbl\\\">Mémoire de ton travail</p><p class=\\\"proMeta\\\">La mémoire est arrêtée par ton choix — rien n'est gardé.</p>","<p class=\\\"proLbl\\\">Your work memory</p><p class=\\\"proMeta\\\">Memory is off by your choice — nothing is saved.</p>"],"\\\\n\\\\nتحية طيبة وبعد،\\\\nأتقدم إليكم بهذا الطلب قصد":["\\\\n\\\\nSalutations distinguées,\\\\nJe vous adresse cette demande afin de","\\\\n\\\\nKind regards,\\\\nI am writing to you with this request to"],"<p class=\\\"adaptiveIdea\\\">التنفيذ على جهازك ما زال ما وجدش، بصح نشرحلك ونمشي معاك خطوة بخطوة هنا. كل فعل بموافقتك.</p>":["<p class=\\\"adaptiveIdea\\\">L'exécution sur ton appareil n'est pas encore prête, mais je t'explique et j'avance avec toi pas à pas ici. Chaque action avec ton accord.</p>","<p class=\\\"adaptiveIdea\\\">Running on your device isn't ready yet, but I'll explain and walk with you step by step here. Every action with your approval.</p>"],");\\n out=out.replace(/«(.+?)» كبير بزاف هنا \\\\(الحد 20 ميغا\\\\)\\\\./,(m,x)=>\\n  lang==='fr'?":[");\\n out=out.replace(/«(.+?)» est trop grand ici \\\\(limite 20 Mo\\\\)\\\\./,(m,x)=>\\n  lang==='fr'?",");\\n out=out.replace(/«(.+?)» is too large here \\\\(20 MB limit\\\\)\\\\./,(m,x)=>\\n  lang==='fr'?"],"عرض مشروع\\\\n":["Présentation du projet\\\\n","Project presentation\\\\n"],"}catch(e){o.textContent+=\\\"خطأ: \\\"+e.message;}<\\\\/script></body></html>":["}catch(e){o.textContent+=\\\"Erreur : \\\"+e.message;}<\\\\/script></body></html>","}catch(e){o.textContent+=\\\"Error: \\\"+e.message;}<\\\\/script></body></html>"],"المعالجة تقدر تثقل ولا التحميل يتعطل هنا. الأحسن تفتح الرابط في":["Le traitement peut ralentir ou le téléchargement se bloquer ici. Mieux vaut ouvrir le lien dans","Processing may slow down or the download may stall here. It's better to open the link in"],"التوليد في ذاكرة المتصفح بمحرك خفيف، والنتيجة تخرج على جهازك.":["La génération se fait dans la mémoire du navigateur avec un moteur léger, et le résultat sort sur ton appareil.","Generation happens in the browser's memory with a lightweight engine, and the result comes out on your device."],"بدأ تنزيل":["Téléchargement commencé","Download started"],"جاري تحضير المحرك":["Préparation du moteur en cours","Preparing the engine"],"جاهز لـ":["Prêt pour","Ready for"],"المشاركة ما كملتش.":["Le partage n'est pas terminé.","Sharing didn't complete."],"علاش مهمة؟":["Pourquoi c'est important ?","Why does it matter?"],"عرضك يبان هنا":["Ton offre apparaît ici","Your offer appears here"],"تمسحت الهوية من جهازك.":["L'identité a été effacée de ton appareil.","Identity deleted from your device."],"محرك الفيديو ما تحمّلش من المصدرين. شوف الاتصال وعاود، جملتك باقية.":["Le moteur vidéo ne s'est chargé depuis aucune des deux sources. Vérifie la connexion et réessaie, ta phrase est gardée.","The video engine didn't load from either source. Check your connection and try again, your sentence is saved."],"تمسح الصوت من جهازك. الفيديو يكمل بالموسيقى المولّدة برك.":["L'audio a été effacé de ton appareil. La vidéo continue avec la musique générée seulement.","Audio deleted from your device. The video continues with generated music only."],"ما عطيتش إذن الميكروفون، معليش. الفيديو يكمل بالموسيقى المولّدة برك.":["Tu n'as pas donné l'autorisation du micro, pas de souci. La vidéo continue avec la musique générée seulement.","You didn't allow the microphone, no problem. The video continues with generated music only."],"تحويل لعمودي":["Convertir en vertical","Convert to vertical"],"أوقفت التحويل. فيديوك الأصلي ما تمسّش، وخدمة النص باقية.":["Conversion arrêtée. Ta vidéo originale n'a pas été touchée, et le travail sur le texte reste.","Conversion stopped. Your original video wasn't touched, and the text work remains."],"القصّ تبع الوجه":["Recadrage qui suit le visage","Crop that follows the face"],"، والصوت الأصلي معاه.":[", avec l'audio original.",", with the original audio."],"هذي ماشي صورة. اختر صورة سالفي من جهازك.":["Ce n'est pas une image. Choisis un selfie depuis ton appareil.","This isn't an image. Choose a selfie from your device."],"عندي سلعة للبيع، عاونّي نبيعها":["J'ai un produit à vendre, aide-moi à le vendre","I have a product to sell, help me sell it"],"ارفع ملف ولا صورة في المحادثة":["Envoyez un fichier ou une image dans le chat","Upload a file or image in the chat"],"جدولة في أحسن وقت مقترح ويبان مصدره":["Programmer au meilleur moment suggéré, avec sa source affichée","Schedule at the best suggested time, with its source shown"],"عاود التحميل":["Recharger","Reload"],"زر واضح وخلاص.":["Un bouton clair, c'est tout.","A clear button, that's it."],"التحقق ما تفعّلش درك. فكرتك محفوظة.":["La vérification n'est pas encore activée. Votre idée est enregistrée.","Verification isn't enabled yet. Your idea is saved."],"[اكتب موضوع الطلب هنا]":["[Écrivez l'objet de la demande ici]","[Write the request subject here]"],"النظر في الموضوع المذكور أعلاه":["Concernant l'objet mentionné ci-dessus","Regarding the subject mentioned above"],"التوصيل حسب الاتفاق.":["Livraison selon accord.","Delivery as agreed."],"جهّز النتيجة":["Préparer le résultat","Prepare the result"],"اكتب بكلامك، النتيجة هنا.":["Écrivez avec vos mots, le résultat ici.","Write in your own words, the result here."],"تمام، الذاكرة خدامة.":["Parfait, la mémoire fonctionne.","Great, memory is working."],"النموذج ما كملش درك، عاود.":["Le modèle n'a pas terminé, réessayez.","The model didn't finish, try again."],"ما وصلناش للذكاء درك (اتصال ولا خادم). عاود، ولا جرّب مثال محلي يبان بلي مثال.":["Impossible de joindre l'IA pour le moment (connexion ou serveur). Réessayez, ou essayez un exemple local clairement indiqué.","Can't reach the AI right now (connection or server). Try again, or try a local example clearly marked as an example."],"صورة مرفقة":["Image jointe","Attached image"],"عندك فكرة مكتوبة. نبدلها بمثال":["Vous avez une idée écrite. La remplacer par un exemple","You have a written idea. Replace it with an example"],"الذاكرة موقوفة":["Mémoire désactivée","Memory off"],"الخادم رد":["Le serveur a répondu","The server replied"],"تم المسح محليًا":["Effacé localement","Cleared locally"],"تسجل طلبك.":["Votre demande est enregistrée.","Your request is recorded."],"تعذر الإرسال.":["Envoi impossible.","Couldn't send."],"عندي سلعة حاب نبيعها":["J'ai un produit que je veux vendre","I have a product I want to sell"],"نربطها بواتساب وننشر بموافقتك":["On la relie à WhatsApp et on publie avec votre accord","We'll link it to WhatsApp and publish with your approval"],"حاب نصنع فيديو / ريلز":["Je veux créer une vidéo / un Reel","I want to make a video / Reel"],"ننشر بموافقتك ولا تنزلو":["On publie avec votre accord ou vous le téléchargez","We'll publish with your approval or you download it"],"انشرها كمنشور ثاني":["Publiez-la comme deuxième publication","Publish it as a second post"],"نفهم الهدف في سطر واحد":["On comprend l'objectif en une ligne","We get the goal in one line"],"زيد زر واتساب":["Ajouter un bouton WhatsApp","Add a WhatsApp button"],"عندي مشروع / مقاولة وحاب عروض ووثائق":["J'ai un projet / une entreprise et je veux des offres et des documents","I have a project / business and want offers and documents"],"نكتب عرض جاهز هنا في الشات":["On écrit une offre prête ici dans le chat","We'll write a ready offer here in the chat"],"اصنع نسخة رسمية":["Créer une version officielle","Create an official version"],"تنسات ذاكرة خدمتك من هذا الجهاز.":["La mémoire de votre service a été oubliée sur cet appareil.","Your service memory was forgotten on this device."],"اكتب إعلان على هذي الصورة":["Écrivez une annonce pour cette image","Write an ad for this image"],"دير ريلز من هذا الفيديو":["Faites un Reel à partir de cette vidéo","Make a Reel from this video"],"أهم النقاط":["Points clés","Key points"],"من وين حبست":["Là où vous vous êtes arrêté","Where you left off"],"إعلان بيع جديد":["Nouvelle annonce de vente","New sale ad"],"مهذب وقصير":["Poli et court","Polite and short"],"جدولو بموافقتك":["Programmez-le avec votre accord","Schedule it with your approval"],"هنا في الشات":["Ici dans le chat","Here in the chat"],"محادثة صوتية متتابعة بالدارجة":["Conversation vocale continue en darija","Continuous voice chat in Darija"],"الميكروفون غير متاح هنا، اكتب طلبك.":["Micro non disponible ici, écrivez votre demande.","Microphone not available here, type your request."],"استرجعنا آخر مهمة من جهازك.":["Nous avons récupéré votre dernière tâche depuis votre appareil.","We restored your last task from your device."],"رفضت النتيجة":["Vous avez refusé le résultat","You rejected the result"],"انتهت مهلة الفحص المعزول وأغلقناه.":["Le délai du contrôle isolé a expiré et nous l'avons fermé.","The isolated check timed out and we closed it."],"اكتب مهمة البرمجة أولاً.":["Écrivez d'abord la tâche de programmation.","Write the coding task first."],"أوقفت الطلب، وبقي طلبك هنا.":["Vous avez arrêté la demande, elle reste ici.","You stopped the request, and it stays here."],"لم يصل الجواب":["Aucune réponse reçue","No answer received"],"أداة ويب تحضّر منشور محل بالدارجة الجزائرية على جهاز الزائر، بلا تسجيل وبلا رفع الصورة.":["Outil web qui prépare une publication de boutique en darija algérienne sur l'appareil du visiteur, sans inscription ni envoi d'image.","Web tool that prepares a shop post in Algerian Darija on the visitor's device, with no sign-up and no image upload."],"معالجة محلية في المتصفح":["Traitement local dans le navigateur","Local processing in the browser"],"عاود تحميل المحرك":["Recharger le moteur","Reload the engine"],"\\\">تجارة</span><span class=\\\"localBadge\\\">معالجة محلية على جهازك</span></div>":["\\\">Commerce</span><span class=\\\"localBadge\\\">Traitement local sur votre appareil</span></div>","\\\">Commerce</span><span class=\\\"localBadge\\\">Local processing on your device</span></div>"],"\\\\n\\\\n[ملف مرفق]\\\\n":["\\\\n\\\\n[Fichier joint]\\\\n","\\\\n\\\\n[Attached file]\\\\n"],"<div class=\\\"siteRow\\\"><div class=\\\"siteBox\\\"><b>واش نقدمو</b><p>خدمة مفهومة، بلا تعقيد.</p></div>":["<div class=\\\"siteRow\\\"><div class=\\\"siteBox\\\"><b>Ce que nous proposons</b><p>Un service clair, sans complication.</p></div>","<div class=\\\"siteRow\\\"><div class=\\\"siteBox\\\"><b>What we offer</b><p>A clear service, no hassle.</p></div>"],"<div class=\\\"proResume\\\"><b> نكملو من وين حبست؟</b><p>":["<div class=\\\"proResume\\\"><b> On reprend là où vous vous êtes arrêté ?</b><p>","<div class=\\\"proResume\\\"><b> Continue where you left off?</b><p>"],"<img class=\\\"proImg\\\" alt=\\\"بطاقة العرض المصممة على جهازك\\\" src=\\\"":["<img class=\\\"proImg\\\" alt=\\\"Carte d'offre conçue sur votre appareil\\\" src=\\\"","<img class=\\\"proImg\\\" alt=\\\"Offer card designed on your device\\\" src=\\\""],"إيه، احفظ</button><button type=\\\"button\\\" data-pro-no-remember>لا، ما تحفظش</button></div><div class=\\\"proStatus\\\" role=\\\"status\\\"></div>":["Oui, enregistrer</button><button type=\\\"button\\\" data-pro-no-remember>Non, ne pas enregistrer</button></div><div class=\\\"proStatus\\\" role=\\\"status\\\"></div>","Yes, save</button><button type=\\\"button\\\" data-pro-no-remember>No, don't save</button></div><div class=\\\"proStatus\\\" role=\\\"status\\\"></div>"],"<div class=\\\"adaptiveActions\\\"><button type=\\\"button\\\" class=\\\"adaptivePrimary\\\" data-adaptive-pipeline>جهّز النتيجة</button></div>":["<div class=\\\"adaptiveActions\\\"><button type=\\\"button\\\" class=\\\"adaptivePrimary\\\" data-adaptive-pipeline>Préparer le résultat</button></div>","<div class=\\\"adaptiveActions\\\"><button type=\\\"button\\\" class=\\\"adaptivePrimary\\\" data-adaptive-pipeline>Prepare the result</button></div>"],"<div class=\\\"siteBox\\\"><b>كيفاه تطلب</b><p>رسالة وحدة وتكمل في واتساب.</p></div></div>":["<div class=\\\"siteBox\\\"><b>Comment commander</b><p>Un seul message et vous terminez sur WhatsApp.</p></div></div>","<div class=\\\"siteBox\\\"><b>How to order</b><p>One message and you finish on WhatsApp.</p></div></div>"],"<p class=\\\"proMeta\\\" data-feature-note=\\\"chat.image-card\\\">تصميم على جهازك — ماشي صورة حقيقية.</p>":["<p class=\\\"proMeta\\\" data-feature-note=\\\"chat.image-card\\\">Conçu sur votre appareil — ce n'est pas une vraie photo.</p>","<p class=\\\"proMeta\\\" data-feature-note=\\\"chat.image-card\\\">Designed on your device — not a real photo.</p>"],"[المدينة]، في [التاريخ]\\\\n\\\\nإلى السيد/ة [الجهة أو المسؤول]\\\\nالموضوع:":["[Ville], le [Date]\\\\n\\\\nÀ l'attention de [Organisme ou responsable]\\\\nObjet :","[City], on [Date]\\\\n\\\\nTo [Organization or official]\\\\nSubject:"],"<label class=\\\"adaptiveLocalLabel\\\">النتيجة المحلية<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"9\\\" hidden readonly></textarea></label>":["<label class=\\\"adaptiveLocalLabel\\\">Résultat local<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"9\\\" hidden readonly></textarea></label>","<label class=\\\"adaptiveLocalLabel\\\">Local result<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"9\\\" hidden readonly></textarea></label>"],"<div class=\\\"proBanner\\\">نتيجة من MADINDZ — جرّب اصنع مشروعك</div>":["<div class=\\\"proBanner\\\">Résultat de MADINDZ — essayez de créer votre projet</div>","<div class=\\\"proBanner\\\">Result from MADINDZ — try creating your project</div>"],"<div class=\\\"proStepBody\\\"><span class=\\\"proMeta\\\">يخدم…</span></div>":["<div class=\\\"proStepBody\\\"><span class=\\\"proMeta\\\">En cours…</span></div>","<div class=\\\"proStepBody\\\"><span class=\\\"proMeta\\\">Working…</span></div>"],"<p class=\\\"proLbl\\\">الخطوة الجاية؟</p>":["<p class=\\\"proLbl\\\">Étape suivante ?</p>","<p class=\\\"proLbl\\\">Next step?</p>"],"<div class=\\\"adaptiveTop\\\"><b>تجارة حية — النتيجة واجدة</b><span class=\\\"contextChip\\\" data-context-chip data-result-intent=\\\"":["<div class=\\\"adaptiveTop\\\"><b>Commerce en direct — résultat prêt</b><span class=\\\"contextChip\\\" data-context-chip data-result-intent=\\\"","<div class=\\\"adaptiveTop\\\"><b>Live commerce — result ready</b><span class=\\\"contextChip\\\" data-context-chip data-result-intent=\\\""],"<img class=\\\"proImg\\\" alt=\\\"صورة توضيحية من Studio\\\" src=\\\"":["<img class=\\\"proImg\\\" alt=\\\"Image illustrative de Studio\\\" src=\\\"","<img class=\\\"proImg\\\" alt=\\\"Illustrative image from Studio\\\" src=\\\""],"<div class=\\\"acts\\\"><button type=\\\"button\\\" class=\\\"go\\\" data-pro-try> جرّب تصنع تاعك</button></div>":["<div class=\\\"acts\\\"><button type=\\\"button\\\" class=\\\"go\\\" data-pro-try> Essayez de créer le vôtre</button></div>","<div class=\\\"acts\\\"><button type=\\\"button\\\" class=\\\"go\\\" data-pro-try> Try making yours</button></div>"],"<p class=\\\"proLbl\\\">ذاكرة خدمتك</p><div class=\\\"proStatus\\\" role=\\\"status\\\">نحفظ بموافقتك…</div>":["<p class=\\\"proLbl\\\">Mémoire de votre service</p><div class=\\\"proStatus\\\" role=\\\"status\\\">Enregistrement avec votre accord…</div>","<p class=\\\"proLbl\\\">Your service memory</p><div class=\\\"proStatus\\\" role=\\\"status\\\">Saving with your approval…</div>"],"الهدف 🎯\\\\nتوصل ببساطة":["L'objectif 🎯\\\\nArrivez simplement","The goal 🎯\\\\nGet there simply"],"متصفحك يخدم بمحرك خفيف":["Votre navigateur utilise un moteur léger","Your browser runs a light engine"],"التنزيل ما لقاش النتيجة. عاود التنفيذ، والنتيجة تظهر هنا مع زر التنزيل.":["Le téléchargement n'a pas trouvé le résultat. Relancez, le résultat apparaîtra ici avec le bouton de téléchargement.","The download didn't find the result. Run it again, and the result will appear here with the download button."],"تحضير المحرك":["Préparation du moteur","Preparing the engine"],"تفتح قائمة مشاركة جهازك، اختر":["Le menu de partage de votre appareil s'ouvrira, choisissez","Your device's share menu will open, choose"],"المشاركة المباشرة ما تخدمش هنا. نزّل":["Le partage direct ne fonctionne pas ici. Téléchargez","Direct sharing doesn't work here. Download"],"باقي عندك، نزّلو وشاركو يدوياً.":["Il reste chez vous, téléchargez-le et partagez-le manuellement.","It stays with you, download it and share it manually."],"كيفاش تخدم؟":["Comment ça marche ?","How does it work?"],"باش تفهمها مليح قبل ما تبدا":["Pour bien comprendre avant de commencer","To understand it well before you start"],"حكمة جزائرية عن الصبر والنجاح":["Sagesse algérienne sur la patience et la réussite","Algerian wisdom about patience and success"],"نصيحة تهدّي البال":["Un conseil pour apaiser l'esprit","Advice to calm your mind"],"ما كملش الفيديو في جهازك. عاود بخفيف، غالباً يكمل.":["La vidéo ne s'est pas terminée sur votre appareil. Réessayez en mode léger, elle se terminera probablement.","The video didn't finish on your device. Try again in light mode, it will probably finish."],"ثوانٍ، تنقّى الصمت وتحسّن على جهازك. الموسيقى تنقص كي تهدر.":["Quelques secondes, les silences sont nettoyés et améliorés sur votre appareil. La musique baisse quand vous parlez.","A few seconds, silences are cleaned and enhanced on your device. Music lowers when you speak."],"ثوانٍ. صوتك يبقى في جهازك، ما يترفعش.":["Quelques secondes. Votre voix reste sur votre appareil, elle n'est pas envoyée.","A few seconds. Your voice stays on your device, it isn't uploaded."],"أوقفت التحويل قبل ما يبدا. فيديوك الأصلي ما تمسّش.":["Vous avez arrêté la conversion avant son début. Votre vidéo originale est intacte.","You stopped the conversion before it started. Your original video is untouched."],"كان عمودياً أصلاً":["Il était déjà vertical","It was already vertical"],"القصّ تبع الحركة (محرك الوجه ما وصلش ولا ما لقاش وجه واضح)":["Le recadrage a suivi le mouvement (moteur de visage non chargé ou aucun visage net détecté)","Cropping followed the motion (face engine didn't load or no clear face found)"],"، الصوت الأصلي ما قدرناش نمرروه في متصفحك.":[", impossible de transmettre l'audio original dans votre navigateur.",", we couldn't pass through the original audio in your browser."],"حاب نصنع صورة ولا فيديو":["Je veux créer une image ou une vidéo","I want to create an image or video"],"وقّف الرد":["Arrêter la réponse","Stop the reply"],"الطلب يروح لواتساب محلي":["La commande va vers un WhatsApp local","The order goes to a local WhatsApp"],"واش حاب تدير؟":["Que veux-tu faire ?","What do you want to do?"],"الدارجة / العربية خدامة درك هنا. الفرنسية والإنجليزية خدامين: الواجهة والرد يتبدلوا ويتحفظ اختيارك.":["La darija / l'arabe fonctionne ici dès maintenant. Le français et l'anglais fonctionnent : l'interface et les réponses changent et ton choix est enregistré.","Darija / Arabic works here now. French and English work: the interface and replies switch and your choice is saved."],"[رقم محذوف]":["[numéro supprimé]","[number removed]"],"[اكتب الهدف في جملة واضحة]":["[Écris l'objectif en une phrase claire]","[Write the goal in one clear sentence]"],"الجزائر العاصمة":["Alger","Algiers"],"منتجنا الجديد":["Notre nouveau produit","Our new product"],"ارمِ صورة السلعة ولا اكتبها، والنتيجة تتجهز هنا.":["Dépose une photo du produit ou décris-le, et le résultat se prépare ici.","Drop a photo of the item or describe it, and the result is prepared here."],"تمسح المسودة والنتيجة وحقل الإدخال معًا؟":["Effacer le brouillon, le résultat et le champ de saisie ensemble ?","Delete the draft, result and input field together?"],"تمام، بلا حفظ.":["D'accord, sans enregistrer.","OK, without saving."],"شوف هذا المرفق وقلّي واش فيه":["Regarde cette pièce jointe et dis-moi ce qu'elle contient","Look at this attachment and tell me what's in it"],"عاود المحاولة":["Réessayer","Try again"],"محادثة جديدة؟ القديمة تتمسح من هذا الجهاز وما ترجعش.":["Nouvelle conversation ? L'ancienne sera effacée de cet appareil et ne reviendra pas.","New conversation? The old one will be deleted from this device and won't come back."],"أغلق التنبيه":["Fermer l'alerte","Close the alert"],"اضغط مرة أخرى للتأكيد":["Appuie encore pour confirmer","Press again to confirm"],"ما وصلناش للخادم":["Nous n'avons pas pu joindre le serveur","We couldn't reach the server"],"رجعنا للجواب السريع.":["Nous sommes revenus à la réponse rapide.","We're back to the quick reply."],"تعذر التسجيل، عاود.":["Échec de l'enregistrement, réessaie.","Registration failed, try again."],"تعذر الاتصال، عاود.":["Échec de la connexion, réessaie.","Connection failed, try again."],"نكتب إعلان بالدارجة يضرب في الصميم":["Écrire une annonce en darija qui touche au cœur","Write an ad in Darija that hits home"],"بدّل النبرة لتسويقية":["Change le ton pour un ton marketing","Change the tone to marketing"],"حاب نصنع فيديو قصير لمنتجي":["Je veux créer une courte vidéo pour mon produit","I want to create a short video for my product"],"زيد ترجمة على الفيديو":["Ajoute des sous-titres à la vidéo","Add subtitles to the video"],"حاب نبني موقع / أداة / كود":["Je veux créer un site / un outil / du code","I want to build a website / tool / code"],"نبني معاينة حية هنا في الشات":["Créons un aperçu en direct ici dans le chat","Let's build a live preview here in the chat"],"بدّل الألوان":["Change les couleurs","Change the colors"],"عندي مشروع مقاولة وحاب عرض ووثائق":["J'ai un projet de construction et je veux une offre et des documents","I have a construction project and want a quote and documents"],"نشاركو برابط ولا نصدروه":["Partageons-le par lien ou exportons-le","Let's share it by link or export it"],"لخّصها في صفحة وحدة":["Résume-le en une seule page","Summarize it on one page"],"وقّف مؤقتاً":["Mettre en pause","Pause"],"من الصورة لي رفعتها":["À partir de l'image que tu as envoyée","From the image you uploaded"],"اكتب وصف الفيديو":["Écris la description de la vidéo","Write the video description"],"ترجم هذا الملف":["Traduis ce fichier","Translate this file"],"منشور جديد لخدمتي":["Nouveau post pour mon activité","New post for my business"],"سعر وتوصيل وواتساب":["Prix, livraison et WhatsApp","Price, delivery and WhatsApp"],"سيناريو ريلز":["Scénario de Reels","Reels script"],"عندي سلعة للبيع":["J'ai un produit à vendre","I have an item for sale"],"ببساطة وبمثال":["Simplement, avec un exemple","Simply, with an example"],"محادثة صوتية بالدارجة":["Conversation vocale en darija","Voice conversation in Darija"],"لم أسمعك جيداً، قرّب الميكروفون وحاول مجدداً، أو اكتب طلبك.":["Je ne t'ai pas bien entendu, rapproche le microphone et réessaie, ou écris ta demande.","I didn't hear you clearly, move the microphone closer and try again, or type your request."],"سجلنا موافقتك الموقعة على النتيجة. التنفيذ على الجهاز ما زال مقفلاً.":["Nous avons enregistré ton accord signé sur le résultat. L'exécution sur l'appareil reste verrouillée.","We recorded your signed approval of the result. Execution on the device is still locked."],"عدّل المهمة وحاول مجدداً.":["Modifie la tâche et réessaie.","Edit the task and try again."],"كتلة كود غير مغلقة":["Bloc de code non fermé","Unclosed code block"],"تحققنا من إغلاق الكود وصياغته. انسخ أو نزّل أو عاين، ثم وافق أو ارفض.":["Nous avons vérifié la fermeture et la syntaxe du code. Copie, télécharge ou prévisualise, puis approuve ou refuse.","We checked the code closure and syntax. Copy, download or preview, then approve or reject."],"أوقفت المهمة وحفظنا ما وصل على جهازك.":["J'ai arrêté la tâche et enregistré l'avancement sur ton appareil.","I stopped the task and saved the progress on your device."],"لم نستطع جلب الجواب الآن. بقي طلبك هنا، حاول مجدداً.":["Nous n'avons pas pu récupérer la réponse pour le moment. Ta demande reste ici, réessaie.","We couldn't fetch the answer right now. Your request stays here, try again."],"راجع، وافق، ومن بعد انشر بنفسك":["Relis, approuve, puis publie toi-même","Review, approve, then publish it yourself"],"موسيقى مولّدة":["Musique générée","Generated music"],"المعاينة تتبدل وانت تكتب، بنفس الحركة والترجمة كلمة بكلمة في كل محرك.":["L'aperçu change pendant que tu écris, avec la même animation et les sous-titres mot à mot dans chaque moteur.","The preview updates as you type, with the same animation and word-by-word captions in every engine."],"يتحفظ على جهازك برك، ويظهر صغيراً أسفل الفيديو.":["Enregistré uniquement sur ton appareil, affiché en petit en bas de la vidéo.","Saved only on your device, shown small at the bottom of the video."],"<button type=\\\"button\\\" data-adaptive-pipeline>عاود التجهيز</button></div>":["<button type=\\\"button\\\" data-adaptive-pipeline>Refaire la préparation</button></div>","<button type=\\\"button\\\" data-adaptive-pipeline>Redo setup</button></div>"],"<p class=\\\"proMeta\\\">Studio · تصميم على جهازك — ماشي صورة حقيقية.</p>":["<p class=\\\"proMeta\\\">Studio · Design sur ton appareil — pas une vraie image.</p>","<p class=\\\"proMeta\\\">Studio · Designed on your device — not a real image.</p>"],");\\n out=out.replace(/النشر ما كملش: (.+?) — ما تنشر والو\\\\./,(m,x)=>\\n  lang==='fr'?":[");\\n out=out.replace(/La publication n'a pas abouti : (.+?) — rien n'a été publié\\\\./,(m,x)=>\\n  lang==='fr'?",");\\n out=out.replace(/Publishing didn't finish: (.+?) — nothing was published\\\\./,(m,x)=>\\n  lang==='fr'?"],"</p><span class=\\\"siteCta\\\">اطلب في واتساب</span></section></div>":["</p><span class=\\\"siteCta\\\">Commander sur WhatsApp</span></section></div>","</p><span class=\\\"siteCta\\\">Order on WhatsApp</span></section></div>"],"<div class=\\\"acts\\\"><button type=\\\"button\\\" data-pro-retry>عاود التصميم</button></div>":["<div class=\\\"acts\\\"><button type=\\\"button\\\" data-pro-retry>Refaire le design</button></div>","<div class=\\\"acts\\\"><button type=\\\"button\\\" data-pro-retry>Redo the design</button></div>"],"نتيجة محلية واجدة — ما تبعث والو.\\\\n\\\\n":["Résultat local prêt — rien n'a été envoyé.\\\\n\\\\n","Local result ready — nothing was sent.\\\\n\\\\n"],"</span><button type=\\\"button\\\" class=\\\"adaptiveReset\\\" data-adaptive-reset>رجوع عام</button></div>":["</span><button type=\\\"button\\\" class=\\\"adaptiveReset\\\" data-adaptive-reset>Réinitialisation générale</button></div>","</span><button type=\\\"button\\\" class=\\\"adaptiveReset\\\" data-adaptive-reset>General reset</button></div>"],"<p class=\\\"proMeta\\\">Studio · فيديو 9:16 حركة متصفح على جهازك — ماشي توليد فيديو بالذكاء.</p>":["<p class=\\\"proMeta\\\">Studio · Vidéo 9:16 animée dans le navigateur sur ton appareil — pas une vidéo générée par IA.</p>","<p class=\\\"proMeta\\\">Studio · 9:16 browser-animated video on your device — not AI-generated video.</p>"],"<p class=\\\"proLbl\\\">ذاكرة خدمتك</p><p class=\\\"proMeta\\\">النص فيه غير معلومات ما تتحفظش (هاتف/سعر/سر) — ما تحفظ والو.</p>":["<p class=\\\"proLbl\\\">Mémoire de ton activité</p><p class=\\\"proMeta\\\">Le texte ne contient que des informations non enregistrables (téléphone/prix/secret) — rien n'a été enregistré.</p>","<p class=\\\"proLbl\\\">Your business memory</p><p class=\\\"proMeta\\\">The text contains only info that cannot be saved (phone/price/secret) — nothing was saved.</p>"],"<label class=\\\"adaptiveLocalLabel\\\">النتيجة المحلية<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"8\\\">":["<label class=\\\"adaptiveLocalLabel\\\">Résultat local<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"8\\\">","<label class=\\\"adaptiveLocalLabel\\\">Local result<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"8\\\">"],"<div class=\\\"siteBox\\\"><b>علاه تختارنا</b><p>رد سريع، كلام واضح، ومتابعة حتى تكمل طلبك.</p></div>":["<div class=\\\"siteBox\\\"><b>Pourquoi nous choisir</b><p>Réponse rapide, paroles claires et suivi jusqu'à la fin de ta commande.</p></div>","<div class=\\\"siteBox\\\"><b>Why choose us</b><p>Fast reply, clear words, and follow-up until your order is complete.</p></div>"],"<span class=\\\"tag\\\">MADINDZ · فريقك الذكي بالدارجة</span>":["<span class=\\\"tag\\\">MADINDZ · Ton équipe intelligente en darija</span>","<span class=\\\"tag\\\">MADINDZ · Your smart team in Darija</span>"],"<p class=\\\"proMeta\\\">فيديو 9:16 حركة متصفح على جهازك — ماشي توليد فيديو بالذكاء.</p>":["<p class=\\\"proMeta\\\">Vidéo 9:16 animée dans le navigateur sur ton appareil — pas une vidéo générée par IA.</p>","<p class=\\\"proMeta\\\">9:16 browser-animated video on your device — not AI-generated video.</p>"],"<label class=\\\"adaptiveLocalLabel\\\">النتيجة المحلية<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"9\\\">":["<label class=\\\"adaptiveLocalLabel\\\">Résultat local<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"9\\\">","<label class=\\\"adaptiveLocalLabel\\\">Local result<textarea class=\\\"adaptiveLocalResult\\\" data-local-result rows=\\\"9\\\">"],"<section class=\\\"row\\\"><div class=\\\"card\\\"><b>واش نقدمو</b><p>خدمة مفهومة، بلا تعقيد.</p></div>":["<section class=\\\"row\\\"><div class=\\\"card\\\"><b>Ce que nous proposons</b><p>Un service clair, sans complication.</p></div>","<section class=\\\"row\\\"><div class=\\\"card\\\"><b>What we offer</b><p>A clear service, no hassle.</p></div>"],"<span class=\\\"b\\\">اطلب في واتساب</span>":["<span class=\\\"b\\\">Commander sur WhatsApp</span>","<span class=\\\"b\\\">Order on WhatsApp</span>"],"<p class=\\\"proLbl\\\">ذاكرة خدمتك</p><p class=\\\"proMeta\\\">نحفظ نص خدمتك باش نتفكرك؟ نص برك، بلا هاتف لا سعر لا صور، وتمسحو وقت ما تحب.</p>":["<p class=\\\"proLbl\\\">Mémoire de ton activité</p><p class=\\\"proMeta\\\">Enregistrer le texte de ton activité pour nous souvenir de toi ? Texte seulement, sans téléphone, prix ni images, et tu l'effaces quand tu veux.</p>","<p class=\\\"proLbl\\\">Your business memory</p><p class=\\\"proMeta\\\">Save your business text so we remember you? Text only, no phone, price or images, and you can delete it anytime.</p>"],"راك داخل متصفح":["Tu es dans un navigateur","You're in a browser"],"جهازك خفيف، نعاونوك":["Ton appareil est peu puissant, on t'aide","Your device is low-powered, we'll help"],"عاود التنفيذ":["Réexécuter","Run again"],"جاري تحضير المحرك من ذاكرة جهازك":["Préparation du moteur depuis la mémoire de ton appareil","Preparing the engine from your device memory"],"من تما.":["De là.","From there."],"وشاركو من جهازك":["Et partage-le depuis ton appareil","And share it from your device"],"واش هي؟":["Qu'est-ce que c'est ?","What is it?"],"نقسموها خطوة بخطوة، بلا تعقيد":["Découpons-la étape par étape, sans complication","Let's break it down step by step, no hassle"],"حكمة عن الصبر":["Sagesse sur la patience","Wisdom about patience"],"جملتك هنا":["Ta phrase ici","Your sentence here"],"أوقفت. جملتك باقية، اضغط اصنع وقت ما تحب.":["Arrêté. Ta phrase est conservée, appuie sur Créer quand tu veux.","Stopped. Your sentence is kept, press Create whenever you want."],"عاود بخفيف":["Réessayer en mode léger","Try again in light mode"],"ما تسمعش صوت واضح، عاود قرّب من الميكرو. الفيديو يكمل بالموسيقى المولّدة.":["On n'entend pas de voix claire, rapproche-toi du micro. La vidéo continue avec la musique générée.","No clear voice heard, move closer to the mic. The video continues with generated music."],"ملف كبير، بصح الحجم وحدو ما يرفضش؛ المدة هي الحد.":["Fichier volumineux, mais la taille seule ne le rejette pas ; c'est la durée qui compte.","Large file, but size alone doesn't reject it; duration is the limit."],"ثانية، الحجم":["secondes, taille","seconds, size"],"القصّ تبع الوجه بالتتبع الذكي على جهازك":["Le recadrage suit le visage avec suivi intelligent sur ton appareil","The crop follows the face with smart tracking on your device"],"ما بانش موضوع واضح، فقصّينا من الوسط":["Aucun sujet clair détecté, nous avons donc recadré depuis le centre","No clear subject detected, so we cropped from the center"],"اسم حسابك المحفوظ يتحط وحدو صغير لتحت، وبلا اسم اللوجو الصغير برك الفوق.":["Le nom de ton compte enregistré s'ajoute automatiquement en petit en bas, et sans nom, seul le petit logo en haut.","Your saved account name is added automatically small at the bottom, and with no name, just the small logo at the top."],"رجعنا للواقعي.":["Retour au réaliste.","Back to realistic."],"— نضغطها WebP وتبقى على جهازك، الرفع للخادم غير مربوط. توافق؟":["— compressée en WebP et elle reste sur ton appareil ; l’envoi au serveur n’est pas connecté. D’accord ?","— compressed to WebP and it stays on your device; server upload is not connected. OK?"],"إيه، جهّزها على جهازي":["Oui, prépare-la sur mon appareil","Yes, prepare it on my device"],"تجارة حية":["Commerce en direct","Live commerce"],"دراسة":["Études","Study"],"كتابة":["Écriture","Writing"],"إبداع":["Création","Creativity"],"إدارة ووثائق":["Gestion et documents","Admin and documents"],"دعم تقني":["Assistance technique","Technical support"],"صحة":["Santé","Health"],"قانون وإدارة":["Droit et administration","Law and admin"],"تنظيم":["Organisation","Organizing"],"بيت وعائلة":["Maison et famille","Home and family"],"سفر وخرائط":["Voyage et cartes","Travel and maps"],"فلاحة وحرف":["Agriculture et artisanat","Farming and crafts"],"تجربة":["Bêta","Beta"],"قريباً":["Bientôt","Soon"],"البوستر يبان هنا":["L’affiche apparaît ici","The poster appears here"],"اكتب فكرة في المحادثة — النتيجة تتجهز هنا بلا سياق قديم.":["Écris une idée dans la discussion — le résultat se prépare ici, sans ancien contexte.","Write an idea in the chat — the result is prepared here, with no old context."],"— جملة وحدة، فيديو 9:16 بصوت مولّد، بلا رفع ولا حفظ.":["— une seule phrase, vidéo 9:16 avec son généré, sans envoi ni enregistrement.","— one sentence, 9:16 video with generated sound, no upload, no saving."],"حضّر السيناريو":["Préparer le scénario","Prepare the script"],"Poster للتجارة والمحتوى":["Poster pour le commerce et le contenu","Poster for business and content"],"سياقك الحالي يبقى في المحادثة وما يتحولش لبطاقة مشاركة. اكتب محتوى تجاري ولا منشور بنفسك في Poster.":["Ton contexte actuel reste dans la discussion et ne devient pas une carte de partage. Écris toi-même un contenu commercial ou une publication dans Poster.","Your current context stays in the chat and does not become a share card. Write business content or a post yourself in Poster."],"Poster داخل MADINDZ":["Poster dans MADINDZ","Poster inside MADINDZ"],"— المسودة والجدولة والطلبيات وصفحة المحل يتحفظو هنا بعد الدخول.":["— le brouillon, la planification, les commandes et la page boutique se gardent ici après connexion.","— drafts, scheduling, orders and the shop page are kept here after sign-in."],"— النشر الخارجي ما هوش مربوط درك، وحتى حاجة ما تتنشر برا بلا موافقتك.":["— la publication externe n’est pas connectée pour l’instant, et rien ne se publie dehors sans ton accord.","— external publishing is not connected yet, and nothing is published outside without your approval."],"رقم واتساب يتحفظ على جهازك برك باش ما تعاودش تكتبو، وما يتبعث غير مع طلب النشر بموافقتك.":["Le numéro WhatsApp reste sur ton appareil pour ne pas le retaper, et ne part qu’avec la demande de publication, avec ton accord.","The WhatsApp number stays on your device so you don’t retype it, and is sent only with the publish request, with your approval."],"امسح الرقم من الجهاز":["Effacer le numéro de l’appareil","Delete the number from this device"],"Poster للتجارة والمحتوى برك — سياقك الحالي ما يتحولش لمنشور ولا نص مشاركة. اكتب فكرة منشور جديدة في المحادثة، ولا اكتب نص محتوى هنا بنفسك.":["Poster est pour le commerce et le contenu seulement — ton contexte actuel ne devient ni publication ni texte de partage. Écris une nouvelle idée de publication dans la discussion, ou écris ton texte ici toi-même.","Poster is for business and content only — your current context becomes neither a post nor share text. Write a new post idea in the chat, or write your content here yourself."],"الجدولة (اختيارية — خليها فارغة للنشر درك)":["Planification (facultative — laisse vide pour publier maintenant)","Scheduling (optional — leave empty to publish now)"],"وقت مقترح: الأربعاء 07:00 م — ما تعبّاش في الحقل حتى تختارو.":["Heure proposée : mercredi 19:00 — elle ne remplit le champ que si tu la choisis.","Suggested time: Wednesday 7:00 PM — it fills the field only if you choose it."],"استعمل الوقت المقترح":["Utiliser l’heure proposée","Use the suggested time"],"المسودة تتحفظ على جهازك، والنشر الخارجي غير مربوط.":["Le brouillon reste sur ton appareil ; la publication externe n’est pas connectée.","The draft stays on your device; external publishing is not connected."],"نوافق على حفظ المسودة داخل MADINDZ":["J’accepte d’enregistrer le brouillon dans MADINDZ","I agree to save the draft inside MADINDZ"],"للمسودة: اكتب نص المنشور، وافق على حفظ المسودة.":["Pour le brouillon : écris le texte de la publication, puis accepte son enregistrement.","For the draft: write the post text, then agree to save the draft."],"حضّر مسودة داخل MADINDZ":["Préparer un brouillon dans MADINDZ","Prepare a draft inside MADINDZ"],"بضغطة وحدة — في التجربة":["En un appui — en bêta","One tap — in beta"],"الميك — حسب المتصفح":["Micro — selon le navigateur","Mic — depends on the browser"],"فيديو من نص على جهازك":["Vidéo depuis un texte, sur ton appareil","Video from text on your device"],"اكتب جملة وحدة…":["Écris une seule phrase…","Write one sentence…"],"النشر الخارجي قريباً — المسودة تتحضر داخل MADINDZ وما يتنشر والو برا":["Publication externe bientôt — le brouillon se prépare dans MADINDZ, rien ne se publie dehors","External publishing soon — the draft is prepared inside MADINDZ, nothing is published outside"],"جدولة مسودة Poster بعد الدخول":["Planification des brouillons Poster après connexion","Poster draft scheduling after sign-in"],"طلبيات Poster بعد الدخول":["Commandes Poster après connexion","Poster orders after sign-in"],"صفحة محل Poster بعد الدخول":["Page boutique Poster après connexion","Poster shop page after sign-in"],"ذاكرة نص — بموافقتك":["Mémoire texte — avec ton accord","Text memory — with your consent"],"دخول Gmail خدام — بلا كلمة سر هنا، والمزامنة للمسجلين":["Connexion Gmail active — sans mot de passe ici, synchronisation pour les inscrits","Gmail sign-in works — no password here, sync for signed-in users"],"الدخول بالبريد غير متاح":["Connexion par e-mail non disponible","Email sign-in unavailable"],"الدخول برمز واتساب غير متاح":["Connexion par code WhatsApp non disponible","WhatsApp code sign-in unavailable"],"رسالتك تروح لواحد من مزودي الذكاء اللي نستعملوهم باش يجاوبك: Cloudflare Workers AI أساساً، وعند الحاجة Google Gemini ولا OpenRouter ولا SambaNova، والبحث عند الحاجة عبر Tavily ولا SerpApi. ما نبيعوش بياناتك ليهم. الذاكرة الذكية نص برك وبموافقتك قبل الحفظ — لا صور لا فيديوهات تتحفظ في الذاكرة، وتقدر توقفها ولا تمسحها من الإعدادات.":["Ton message va à l’un des fournisseurs d’IA que nous utilisons pour te répondre : Cloudflare Workers AI principalement, et au besoin Google Gemini, OpenRouter ou SambaNova ; la recherche, au besoin, via Tavily ou SerpApi. Nous ne leur vendons pas tes données. La mémoire intelligente n’est que du texte, avec ton accord avant l’enregistrement — aucune image ni vidéo n’est gardée en mémoire, et tu peux l’arrêter ou l’effacer depuis les réglages.","Your message goes to one of the AI providers we use to answer you: Cloudflare Workers AI mainly, and when needed Google Gemini, OpenRouter or SambaNova; search, when needed, via Tavily or SerpApi. We do not sell your data to them. Smart memory is text only, with your consent before saving — no images or videos are kept in memory, and you can stop or delete it from settings."],"الربط يكون غير بالطرق الرسمية تاع المنصة (تسجيل دخول رسمي وصلاحيات توافق عليها بنفسك)، وما نستعملوش كشط (scraping) ولا أتمتة تنتحل حسابك ولا حسابات بديلة للهروب من الحظر. النشر والرد دائماً بموافقتك الصريحة قبل ما يخرج أي حاجة، وتقدر تفصل الحساب في أي وقت من إعدادات الربط ومن إعدادات المنصة نفسها.":["La connexion se fait uniquement par les voies officielles de la plateforme (connexion officielle et autorisations que tu approuves toi-même) ; nous n’utilisons ni scraping, ni automatisation qui usurpe ton compte, ni comptes de remplacement pour échapper à un blocage. La publication et les réponses se font toujours avec ton accord explicite avant que quoi que ce soit ne sorte, et tu peux déconnecter le compte à tout moment depuis les réglages de connexion et depuis ceux de la plateforme.","Connection happens only through the platform’s official routes (official sign-in and permissions you approve yourself); we use no scraping, no automation impersonating your account, and no replacement accounts to evade bans. Publishing and replies always happen with your explicit approval before anything goes out, and you can disconnect the account at any time from connection settings and from the platform’s own settings."],"الربط والنشر على Facebook وInstagram وTikTok وYouTube وTelegram وغيرها يكون غير بالواجهات والصلاحيات الرسمية بعد قبول المنصة، وقبل ذلك النشر الخارجي مقفل بصراحة («قريباً — قيد الإعداد») وما ندّعيوش نشر ما صراش. المشاركة اليدوية من جهازك (Web Share / واتساب) تبقى بيدك في التطبيق الأصلي.":["La connexion et la publication sur Facebook, Instagram, TikTok, YouTube, Telegram et autres se font uniquement via les interfaces et autorisations officielles après acceptation par la plateforme ; avant cela, la publication externe est honnêtement fermée (« bientôt — en préparation ») et nous ne prétendons pas une publication qui n’a pas eu lieu. Le partage manuel depuis ton appareil (Web Share / WhatsApp) reste entre tes mains dans l’application d’origine.","Connection and publishing on Facebook, Instagram, TikTok, YouTube, Telegram and others happen only through official interfaces and permissions after platform approval; before that, external publishing is honestly closed (“soon — in preparation”) and we do not claim a publication that did not happen. Manual sharing from your device (Web Share / WhatsApp) stays in your hands in the original app."],"ويشمل: رابط المحتوى، تحديد العمل المحمي، بيانات التواصل، تصريح بحسن النية، وتصريح تحت طائلة الحنث باليمين بأنك صاحب الحق ولا وكيله، والتوقيع. نراجعو البلاغ ونزيلو ولا نعطلو الوصول للمخالف بعد التحقق، ونعلمو صاحب المحتوى. الاعتراض المضاد (counter-notice) يتبعث لنفس البريد ويشمل رابط المحتوى المحذوف وبيانات التواصل وتصريحاً بحسن النية والموافقة على اختصاص المحكمة المختصة والتوقيع؛ نراجعوه قبل أي إعادة. الحسابات اللي تكرر الانتهاك تتوقف.":["Il comprend : le lien du contenu, l’identification de l’œuvre protégée, les coordonnées, une déclaration de bonne foi, une déclaration sous peine de parjure que tu es le titulaire du droit ou son agent, et la signature. Nous examinons le signalement, retirons ou désactivons l’accès au contenu fautif après vérification, et informons son auteur. La contre-notification (counter-notice) s’envoie au même e-mail et comprend le lien du contenu retiré, les coordonnées, une déclaration de bonne foi, l’acceptation de la compétence du tribunal compétent et la signature ; nous l’examinons avant toute restauration. Les comptes qui répètent les violations sont suspendus.","It includes: the content link, identification of the protected work, contact details, a good-faith statement, a statement under penalty of perjury that you are the rights holder or their agent, and the signature. We review the notice, remove or disable access to the infringing content after verification, and notify its owner. The counter-notice is sent to the same email and includes the removed content link, contact details, a good-faith statement, consent to the competent court’s jurisdiction, and the signature; we review it before any restoration. Accounts that repeat violations are suspended."],"الجسر التقني قريباً — آخر مرحلة، ما هوش مربوط بجهاز درك، وكل فعل بموافقتك وحدو":["Pont technique bientôt — dernière étape, pas encore connecté à un appareil, chaque action avec ton accord seulement","Technical bridge soon — last stage, not connected to a device yet, every action with your approval only"],"مقفل":["Verrouillé","Locked"],"الجسر مقفل":["Pont verrouillé","Bridge locked"],"الجسر مقفل حالياً، ولم ينفذ شيء.":["Le pont est verrouillé pour l’instant, rien n’a été exécuté.","The bridge is locked for now; nothing was executed."],"تُحسَّن صياغة طلبك قبل النتيجة":["La formulation de ta demande est améliorée avant le résultat","Your request wording is improved before the result"],"يُجهِّز فقط، وكل إجراء خارجي بموافقتك":["Prépare seulement, et toute action externe avec ton accord","Prepares only, and every external action needs your approval"],"تنتقل فكرتك معك بين المحادثة والأدوات":["Ton idée te suit entre la discussion et les outils","Your idea follows you between chat and tools"],"لا يُحفظ شيء دون موافقتك":["Rien n'est enregistré sans ton accord","Nothing is saved without your approval"],"خيارات إضافية":["Options supplémentaires","More options"],"النتيجة تجهز هنا على جهازك.":["Le résultat se prépare ici, sur ton appareil.","The result is prepared here, on your device."],"المنشورات":["Publications","Posts"],"المنشورات والطلبيات":["Publications et commandes","Posts and orders"],"أنت في المنشورات داخل MADINDZ: تُجهَّز المنشورات والطلبيات هنا، ولا يُنشر شيء دون موافقتك.":["Tu es dans Publications, au sein de MADINDZ : les publications et les commandes se préparent ici, et rien n’est publié sans ton accord.","You are in Posts inside MADINDZ: posts and orders are prepared here, and nothing is published without your approval."],"ابعثها إلى المنشورات ←":["Envoie-la aux Publications ←","Send it to Posts ←"],"تحضّر منشوراً وطلبيات، والنشر بموافقتك":["prépare une publication et des commandes, publication avec ton accord","prepares a post and orders, publishing with your approval"],"محتواك المكتوب في المنشورات فقط":["Ton contenu écrit dans Publications seulement","Your content written in Posts only"],"اكتب محتوى تجارياً أو منشوراً بنفسك في المنشورات":["Écris toi-même un contenu commercial ou une publication dans Publications","Write commercial content or a post yourself in Posts"],"» — في المحادثة وتمر مع المسودة إلى المنشورات.":["» — dans la conversation, et passe avec le brouillon vers Publications.","» — in the chat, and goes with the draft to Posts."],"تقدر تستعمل المساعد وStudio والمنشورات للتحضير بلا تسجيل. الصور والفيديوهات اللي تخدمهم في Studio يبقاو على جهازك وما يترفعوش.":["Tu peux utiliser l’assistant, Studio et Publications pour préparer sans t’inscrire. Les images et vidéos créées dans Studio restent sur ton appareil et ne sont pas téléversées.","You can use the assistant, Studio and Posts to prepare without signing up. Images and videos you make in Studio stay on your device and are not uploaded."],"تطبيق ويب بالدارجة الجزائرية يحوّل طلب الزائر إلى نتيجة قابلة للمراجعة داخل محادثة وحدة، مع Studio للصور والفيديو والمنشورات لتحضير منشوراتك.":["Application web en darija algérienne qui transforme ta demande en résultat à relire dans une seule conversation, avec Studio pour les images et la vidéo et Publications pour préparer tes publications.","A web app in Algerian Darija that turns your request into a reviewable result in one chat, with Studio for images and video and Posts to prepare your posts."],"المنشورات — MADINDZ":["Publications — MADINDZ","Posts — MADINDZ"],"المنشورات تعمل داخل محادثة MADINDZ، ولذلك ستفتح المحادثة ومعها المنشورات.":["Publications fonctionne dans la conversation MADINDZ, c’est pourquoi la conversation s’ouvrira avec Publications.","Posts works inside the MADINDZ chat, so the chat will open together with Posts."],"افتح المنشورات":["Ouvre Publications","Open Posts"],"المنشورات داخل MADINDZ: مسودات وطلبيات بموافقتك، والنشر الخارجي بموافقة صريحة.":["Publications dans MADINDZ : brouillons et commandes avec ton accord, publication externe uniquement avec ton accord explicite.","Posts inside MADINDZ: drafts and orders with your approval, external publishing only with explicit approval."],"معاينة صورتك المختارة":["Aperçu de ta photo choisie","Preview of your chosen photo"],"احذف الصورة":["Supprimer la photo","Delete the photo"],"نص المنشور (يمكنك تعديله)":["Texte de la publication (modifiable)","Post text (you can edit it)"],"الوسوم (يمكنك تعديلها)":["Hashtags (modifiables)","Hashtags (you can edit them)"],"هذا الملف ليس صورة. اختر صورة من هاتفك.":["Ce fichier n’est pas une image. Choisis une image sur ton téléphone.","This file is not an image. Choose an image from your phone."],"اختر صورة أخرى":["Choisir une autre image","Choose another image"],"تعذّرت قراءة هذه الصورة. اختر صورة أخرى.":["Impossible de lire cette image. Choisis-en une autre.","This image could not be read. Choose another one."],"اختر مجالك أو اكتب كلمة عن خدمتك أولاً.":["Choisis d’abord ton domaine ou écris un mot sur ton service.","First choose your field or write a word about your service."],"— مرحباً بكم، زورونا اليوم.":["— Bienvenue, passez nous voir aujourd’hui.","— Welcome, visit us today."],"تعذّر تجهيز الصورة. حاول مرة أخرى.":["Impossible de préparer l’image. Réessaie.","The image could not be prepared. Try again."],"تعذّرت قراءة صورتك، فصُنع المنشور دونها. اختر صورة أخرى إن أردت.":["Ta photo n’a pas pu être lue, la publication a donc été créée sans elle. Choisis une autre image si tu veux.","Your photo could not be read, so the post was made without it. Choose another image if you like."],"شروط استعمال MADINDZ: مرحلة تجريبية مجانية، ونشر بموافقتك، واحترام سياسات المنصات وحقوق النشر، دون رسائل مزعجة أو أرقام وهمية.":["Conditions d’utilisation de MADINDZ : phase d’essai gratuite, publication avec ton accord, respect des règles des plateformes et des droits d’auteur, sans messages indésirables ni faux chiffres.","MADINDZ terms of use: free trial phase, publishing with your approval, respect for platform policies and copyright, with no spam or fake numbers."],"كيف يجمع MADINDZ بياناتك ويستعملها ويحذفها: أقل بيانات ممكنة، وذاكرة نصية بموافقتك، ولا بيع للبيانات.":["Comment MADINDZ collecte, utilise et supprime tes données : le minimum de données, une mémoire texte avec ton accord, et aucune vente de données.","How MADINDZ collects, uses and deletes your data: the least data possible, text memory with your approval, and no sale of data."],"كيف تحذف بياناتك من MADINDZ: فصل الحسابات، وحذف الذاكرة، وطلب حذف كامل.":["Comment supprimer tes données de MADINDZ : déconnecter les comptes, effacer la mémoire et demander une suppression complète.","How to delete your data from MADINDZ: disconnect accounts, delete memory, and request full deletion."],"MADINDZ أداة مجانية في مرحلة تجريبية تساعدك على تحضير المحتوى وإدارة عملك.":["MADINDZ est un outil gratuit en phase d’essai qui t’aide à préparer du contenu et à gérer ton activité.","MADINDZ is a free tool in a trial phase that helps you prepare content and manage your work."],"أنت مسؤول عما تنشره، وتوافق بنفسك على كل منشور قبل خروجه.":["Tu es responsable de ce que tu publies et tu valides toi-même chaque publication avant sa sortie.","You are responsible for what you publish, and you approve each post yourself before it goes out."],"باختصار":["En résumé","In short"],"لا يُنشر شيء ولا يُرسل دون موافقتك الصريحة.":["Rien n’est publié ni envoyé sans ton accord explicite.","Nothing is published or sent without your explicit approval."],"الربط بالمنصات يكون بالطرق الرسمية فقط.":["La connexion aux plateformes se fait uniquement par les voies officielles.","Platform connection happens only through official routes."],"الرسائل المزعجة والتفاعل الوهمي ممنوعان.":["Les messages indésirables et l’engagement fictif sont interdits.","Spam and fake engagement are prohibited."],"المحتوى الواقعي المولّد بالذكاء الاصطناعي يحمل علامة واضحة.":["Le contenu réaliste généré par intelligence artificielle porte une mention claire.","Realistic AI-generated content carries a clear label."],"التفاصيل الكاملة":["Tous les détails","Full details"],"المنصات والنشر":["Plateformes et publication","Platforms and publishing"],"يكون الربط والنشر على Facebook وInstagram وTikTok وYouTube وTelegram وغيرها عبر الواجهات والصلاحيات الرسمية فقط، وبعد قبول المنصة.":["La connexion et la publication sur Facebook, Instagram, TikTok, YouTube, Telegram et autres passent uniquement par les interfaces et autorisations officielles, après l’accord de la plateforme.","Connection and publishing on Facebook, Instagram, TikTok, YouTube, Telegram and others use official interfaces and permissions only, after platform approval."],"قبل قبول المنصة يبقى النشر الخارجي مغلقاً، ولا ندّعي نشراً لم يحدث.":["Avant l’accord de la plateforme, la publication externe reste fermée et nous ne prétendons pas une publication qui n’a pas eu lieu.","Before platform approval, external publishing stays locked and we never claim a publication that did not happen."],"المشاركة اليدوية من جهازك، عبر واتساب أو مشاركة النظام، تبقى بيدك داخل التطبيق الأصلي.":["Le partage manuel depuis ton appareil, via WhatsApp ou le partage du système, reste entre tes mains dans l’application d’origine.","Manual sharing from your device, via WhatsApp or system share, stays in your hands inside the original app."],"لا يخرج منشور أو رد أو رسالة دون موافقتك الصريحة على المعاينة.":["Aucune publication, réponse ou message ne sort sans ton accord explicite sur l’aperçu.","No post, reply or message goes out without your explicit approval of the preview."],"الجدولة مسودة حتى توافق عليها، وإيقاف الربط يوقف أي خروج لاحق.":["La planification reste un brouillon jusqu’à ton accord, et arrêter la connexion bloque toute sortie ultérieure.","Scheduling stays a draft until you approve it, and stopping the connection blocks any later output."],"الممنوعات":["Interdictions","Prohibited conduct"],"يُمنع إرسال الرسائل المزعجة، وصنع تفاعل وهمي كالإعجابات والمتابعين والتقييمات المزيفة.":["Il est interdit d’envoyer des messages indésirables et de créer un engagement fictif comme de faux j’aime, abonnés et avis.","Sending spam and creating fake engagement such as fake likes, followers and reviews are prohibited."],"يُمنع كشط البيانات، وانتحال الحسابات بالأتمتة، وإنشاء حسابات بديلة للهروب من الحظر، وشراء الروابط أو التفاعل.":["Sont interdits l’extraction de données, l’usurpation de comptes par automatisation, les comptes de remplacement pour échapper à un blocage, et l’achat de liens ou d’engagement.","Data scraping, automation impersonation of accounts, replacement accounts to evade bans, and buying links or engagement are prohibited."],"أي أداة تخالف هذه الشروط تُحذف فوراً.":["Tout outil qui enfreint ces conditions est supprimé immédiatement.","Any tool that violates these terms is removed immediately."],"محتوى الذكاء الاصطناعي والحدود":["Contenu d’intelligence artificielle et limites","AI content and limits"],"يُوسم الصوت والصورة والفيديو الواقعي المولّد بالذكاء الاصطناعي بعبارة «محتوى ذكاء اصطناعي» في المعاينة وعند النشر الرسمي.":["La voix, l’image et la vidéo réalistes générées par intelligence artificielle portent la mention « contenu d’intelligence artificielle » dans l’aperçu et lors de la publication officielle.","Realistic voice, image and video generated by AI are labelled “AI content” in the preview and on official publishing."],"لا تُوسم صورتك الحقيقية بهذه العلامة.":["Ta vraie photo ne porte pas cette mention.","Your real photo does not carry this label."],"توجد حدود للطلبات وتحقق أمني لحماية حسابك وحسابات الآخرين من الإساءة.":["Des limites de demandes et une vérification de sécurité protègent ton compte et ceux des autres contre les abus.","Request limits and a security check protect your account and others’ accounts from abuse."],"تجاوز الحد يوقف الطلب مؤقتاً دون عقوبة على حسابك.":["Dépasser la limite suspend temporairement la demande, sans pénalité pour ton compte.","Exceeding the limit pauses the request temporarily, with no penalty on your account."],"ارفع فقط المحتوى الذي تملك حق استعماله، وصور متجرك ومنتجاتك مسؤوليتك.":["Envoie uniquement le contenu que tu as le droit d’utiliser ; les photos de ta boutique et de tes produits relèvent de ta responsabilité.","Upload only content you have the right to use; photos of your shop and products are your responsibility."],"إذا وجدت محتوى ينتهك حقوقك، أرسل بلاغاً إلى":["Si tu trouves un contenu qui enfreint tes droits, envoie un signalement à","If you find content that infringes your rights, send a report to"],"مع رابط المحتوى ودليل الحق.":["avec le lien du contenu et la preuve du droit.","with the content link and proof of the right."],"نراجع البلاغ ونحذف المحتوى المخالف بعد التحقق، دون حذف تلقائي أعمى.":["Nous examinons le signalement et supprimons le contenu en infraction après vérification, sans suppression automatique aveugle.","We review the report and remove infringing content after verification, with no blind automatic removal."],"لا نستعمل شعارات المنصات الرسمية ولا ننسخ تصاميم غيرنا.":["Nous n’utilisons pas les logos officiels des plateformes et ne copions pas les designs d’autrui.","We do not use official platform logos or copy other people’s designs."],"أرسل بلاغ الإزالة إلى":["Envoie la demande de retrait à","Send the takedown notice to"],"متضمناً رابط المحتوى وتحديد العمل المحمي وبيانات التواصل.":["avec le lien du contenu, l’identification de l’œuvre protégée et tes coordonnées.","including the content link, identification of the protected work, and contact details."],"أضف تصريحاً بحسن النية، وتصريحاً تحت طائلة الحنث باليمين بأنك صاحب الحق أو وكيله، وتوقيعك.":["Ajoute une déclaration de bonne foi, une déclaration sous peine de parjure que tu es le titulaire du droit ou son représentant, et ta signature.","Add a good-faith statement, a statement under penalty of perjury that you are the rights holder or their agent, and your signature."],"نراجع البلاغ، ونزيل المحتوى المخالف أو نعطّل الوصول إليه بعد التحقق، ونُعلم صاحب المحتوى.":["Nous examinons le signalement, retirons le contenu en infraction ou en désactivons l’accès après vérification, et informons son auteur.","We review the notice, remove the infringing content or disable access to it after verification, and notify its owner."],"أرسل الاعتراض المضاد إلى البريد نفسه متضمناً رابط المحتوى المحذوف وبيانات التواصل وتوقيعك.":["Envoie la contre-notification à la même adresse avec le lien du contenu supprimé, tes coordonnées et ta signature.","Send the counter-notice to the same email including the removed content link, contact details and your signature."],"أضف تصريحاً بحسن النية والموافقة على اختصاص المحكمة المختصة، ونراجع الاعتراض قبل أي إعادة.":["Ajoute une déclaration de bonne foi et l’acceptation de la compétence du tribunal compétent ; nous examinons l’objection avant tout rétablissement.","Add a good-faith statement and consent to the jurisdiction of the competent court; we review the objection before any restoration."],"تُوقف الحسابات التي تكرر انتهاك حقوق النشر.":["Les comptes qui enfreignent les droits d’auteur de façon répétée sont suspendus.","Accounts that repeatedly infringe copyright are suspended."],"لم يتأكد لدينا بعد تسجيل وكيل معيّن لبلاغات DMCA لدى مكتب حقوق النشر الأمريكي، ولا ندّعي تسجيلاً لم يحدث.":["L’enregistrement d’un agent désigné pour les signalements DMCA auprès du Bureau américain du droit d’auteur n’est pas encore confirmé chez nous, et nous ne prétendons pas un enregistrement qui n’a pas eu lieu.","Registration of a designated DMCA agent with the U.S. Copyright Office is not yet confirmed for us, and we do not claim a registration that has not happened."],"الصدق والمرحلة التجريبية":["Honnêteté et phase d’essai","Honesty and the trial phase"],"لا أرقام وهمية ولا وعود مضمونة ولا أسعار مخفية.":["Aucun faux chiffre, aucune promesse garantie, aucun prix caché.","No fake numbers, no guaranteed promises, and no hidden prices."],"راجع النتيجة قبل استعمالها أو نشرها.":["Vérifie le résultat avant de l’utiliser ou de le publier.","Review the result before using or publishing it."],"قد تتحدث هذه الشروط مع تطور الخدمة، ويُحدّث تاريخها هنا عند التغيير.":["Ces conditions peuvent évoluer avec le service, et leur date est mise à jour ici en cas de changement.","These terms may change as the service develops, and their date is updated here when they change."],"آخر تحديث: 29 ديسمبر 2026.":["Dernière mise à jour : 29 décembre 2026.","Last updated: 29 December 2026."],"MADINDZ في مرحلة تجريبية مجانية، ويجمع أقل قدر ممكن من البيانات.":["MADINDZ est en phase d’essai gratuite et collecte le moins de données possible.","MADINDZ is in a free trial phase and collects as little data as possible."],"لا نبيع بياناتك، ولا يوجد تتبع خفي أو إعلانات مخفية.":["Nous ne vendons pas tes données, et il n’y a ni suivi caché ni publicité cachée.","We do not sell your data, and there is no hidden tracking or hidden advertising."],"يمكنك الاستعمال دون حساب.":["Tu peux l’utiliser sans compte.","You can use it without an account."],"وسائط Studio تبقى على جهازك ولا تُرفع.":["Les médias de Studio restent sur ton appareil et ne sont pas envoyés.","Studio media stays on your device and is not uploaded."],"الذاكرة نصية فقط وبموافقتك قبل الحفظ.":["La mémoire est du texte uniquement, avec ton accord avant l’enregistrement.","Memory is text only, with your approval before saving."],"يمكنك تصدير بياناتك أو حذفها.":["Tu peux exporter ou supprimer tes données.","You can export or delete your data."],"ما الذي نجمعه؟":["Que collectons-nous ?","What do we collect?"],"دون حساب، يمكنك استعمال المساعد وStudio وPoster للتحضير دون تسجيل.":["Sans compte, tu peux utiliser l’assistant, Studio et Poster pour préparer, sans inscription.","Without an account, you can use the assistant, Studio and Poster for preparation, with no sign-up."],"الصور والفيديوهات التي تعمل عليها في Studio تبقى على جهازك ولا تُرفع.":["Les photos et vidéos sur lesquelles tu travailles dans Studio restent sur ton appareil et ne sont pas envoyées.","Photos and videos you work on in Studio stay on your device and are not uploaded."],"الذاكرة الذكية نصية فقط وبموافقتك قبل الحفظ، ولا تُحفظ فيها صور أو فيديوهات.":["La mémoire intelligente est du texte uniquement, avec ton accord avant l’enregistrement, et aucune photo ni vidéo n’y est gardée.","Smart memory is text only, with your approval before saving, and no photos or videos are stored in it."],"يمكنك إيقاف الذاكرة أو حذفها من الإعدادات.":["Tu peux arrêter la mémoire ou la supprimer depuis les réglages.","You can pause memory or delete it from Settings."],"الدخول بـ Gmail اختياري، وهو للحفظ والمزامنة وربط الحسابات فقط.":["La connexion avec Gmail est facultative, uniquement pour la sauvegarde, la synchronisation et la liaison de comptes.","Signing in with Gmail is optional, only for saving, syncing and linking accounts."],"لا نطلب كلمة سر منصات التواصل أبداً ولا نخزنها.":["Nous ne demandons jamais le mot de passe des plateformes sociales et ne le stockons pas.","We never ask for your social platform password and never store it."],"مسودات Poster وجدولتها داخل MADINDZ، وطلبات الزبائن تصل إلى واتساب التاجر مباشرة.":["Les brouillons et la planification de Poster sont dans MADINDZ, et les commandes des clients arrivent directement sur le WhatsApp du commerçant.","Poster drafts and scheduling are inside MADINDZ, and customer orders go directly to the merchant’s WhatsApp."],"لا نخزن بيانات زبائن المتاجر لدينا.":["Nous ne stockons pas chez nous les données des clients des boutiques.","We do not store shop customer data with us."],"توجد حماية من الإساءة والرسائل المزعجة دون حفظ عنوانك.":["Une protection contre les abus et les messages indésirables existe sans conserver ton adresse.","Protection against abuse and spam exists without storing your address."],"حسابات المنصات":["Comptes des plateformes","Platform accounts"],"يكون الربط بالطرق الرسمية للمنصة فقط، بتسجيل دخول رسمي وصلاحيات توافق عليها بنفسك.":["La liaison se fait uniquement par les voies officielles de la plateforme, avec une connexion officielle et des autorisations que tu valides toi-même.","Linking happens only through the platform’s official routes, with official sign-in and permissions you approve yourself."],"لا نستعمل كشط البيانات ولا أتمتة تنتحل حسابك ولا حسابات بديلة للهروب من الحظر.":["Nous n’utilisons ni extraction de données, ni automatisation usurpant ton compte, ni comptes de remplacement pour échapper à un blocage.","We use no data scraping, no automation impersonating your account, and no replacement accounts to evade bans."],"النشر والرد بموافقتك الصريحة دائماً قبل خروج أي محتوى.":["La publication et la réponse se font toujours avec ton accord explicite avant la sortie de tout contenu.","Publishing and replying always require your explicit approval before any content goes out."],"يمكنك فصل الحساب في أي وقت من إعدادات الربط ومن إعدادات المنصة نفسها.":["Tu peux déconnecter le compte à tout moment depuis les réglages de liaison et depuis les réglages de la plateforme elle-même.","You can disconnect the account at any time from the linking settings and from the platform’s own settings."],"يمكنك تصدير بياناتك أو حذفها من الإعدادات.":["Tu peux exporter ou supprimer tes données depuis les réglages.","You can export or delete your data from Settings."],"يمكنك طلب حذف كامل من":["Tu peux demander une suppression complète depuis","You can request full deletion from"],"أو بالبريد إلى":["ou par e-mail à","or by email to"],"لا نحتفظ بما انتهت الحاجة إليه.":["Nous ne conservons pas ce dont le besoin a pris fin.","We do not keep anything that is no longer needed."],"يمكنك حذف بياناتك من MADINDZ في أي وقت.":["Tu peux supprimer tes données de MADINDZ à tout moment.","You can delete your data from MADINDZ at any time."],"من الإعدادات، احذف الذاكرة الذكية؛ فهي نصية فقط وبموافقتك قبل الحفظ، ولا تُحفظ فيها صور أو فيديوهات.":["Depuis les réglages, supprime la mémoire intelligente ; elle est du texte uniquement, avec ton accord avant l’enregistrement, et aucune photo ni vidéo n’y est gardée.","From Settings, delete smart memory; it is text only, with your approval before saving, and no photos or videos are stored in it."],"احذف المحادثات والمسودات من داخل التطبيق، أو احذف بيانات الموقع من متصفحك إن كنت ضيفاً دون حساب.":["Supprime les discussions et les brouillons dans l’application, ou supprime les données du site depuis ton navigateur si tu es invité sans compte.","Delete chats and drafts inside the app, or delete site data from your browser if you are a guest without an account."],"افصل حسابات المنصات من إعدادات الربط داخل MADINDZ، واحذف صلاحية التطبيق من إعدادات حسابك في المنصة نفسها.":["Déconnecte les comptes des plateformes depuis les réglages de liaison dans MADINDZ, et retire l’autorisation de l’application depuis les réglages de ton compte sur la plateforme elle-même.","Disconnect platform accounts from the linking settings inside MADINDZ, and remove the app permission from your account settings on the platform itself."],"للحذف الكامل، أرسل طلباً من البريد المرتبط بحسابك إلى":["Pour une suppression complète, envoie une demande depuis l’e-mail lié à ton compte à","For full deletion, send a request from the email linked to your account to"],"بعنوان «حذف بياناتي».":["avec l’objet « Supprimer mes données ».","with the subject “Delete my data”."],"نؤكد الطلب ونحذف بياناتك المرتبطة بالحساب، وتشمل الهوية والذاكرة والمسودات وروابط المنصات، ثم نرد عليك بالتأكيد.":["Nous confirmons la demande et supprimons tes données liées au compte, dont l’identité, la mémoire, les brouillons et les liaisons aux plateformes, puis nous te répondons avec la confirmation.","We confirm the request and delete your account-linked data, including identity, memory, drafts and platform links, then reply with confirmation."],"لا نبيع بياناتك ولا نحتفظ بما انتهت الحاجة إليه.":["Nous ne vendons pas tes données et ne conservons pas ce dont le besoin a pris fin.","We do not sell your data and do not keep anything that is no longer needed."],"المنشورات التي نشرتها بنفسك على صفحتك تبقى تحت تحكمك في المنصة، ويمكنك حذفها من هناك.":["Les publications que tu as publiées toi-même sur ta page restent sous ton contrôle sur la plateforme, et tu peux les supprimer depuis là.","Posts you published yourself on your page remain under your control on the platform, and you can delete them from there."],"النتيجة جاهزة؟ ابعثها لـ المنشورات ←":["Résultat prêt ? Envoie-le à Publications ←","Result ready? Send it to Posts ←"],"المحادثة والميك والرفع والذاكرة مربوطين بالخدمات. Studio والمنشورات مازالو قريباً، وحتى حاجة ما تتنشر بلا موافقتك.":["Chat, micro, envoi et mémoire sont connectés. Studio et Publications arrivent; rien sans ton accord.","Chat, mic, upload and memory are connected. Studio and Posts are coming; nothing without your approval."],"المنشورات بموافقتك":["Publications avec ton accord","Posts with your approval"],"المحادثة والميك والرفع والذاكرة مربوطين بالخدمات. Studio على جهازك والمنشورات بالموافقة والجدولة، وحتى حاجة ما تتنشر بلا موافقتك.":["Chat, micro, envoi et mémoire sont connectés. Studio sur ton appareil, Publications avec ton accord et planification; rien sans ton accord.","Chat, mic, upload and memory are connected. Studio on your device, Posts with approval and scheduling; nothing without your approval."],"تطبيق ويب بالدارجة الجزائرية يحوّل طلب الزائر إلى نتيجة قابلة للمراجعة داخل محادثة وحدة، مع Studio للصور والفيديو والمنشورات لتحضير المنشورات.":["Application web en darija algérienne qui transforme la demande du visiteur en résultat à relire dans une seule conversation, avec Studio pour les images et vidéos et Publications pour préparer les publications.","A web app in Algerian Darija that turns a visitor's request into a reviewable result in one conversation, with Studio for images and video and Posts for preparing posts."],"المنشورات — منشورات وطلبيات":["Publications — publications et commandes","Posts — posts and orders"],"محتواك المكتوب في المنشورات برك":["Ton contenu écrit dans Publications uniquement","Your written content in Posts only"],"اكتب محتوى تجاري ولا منشور بنفسك في المنشورات":["Écris toi-même un contenu commercial ou une publication dans Publications","Write business content or a post yourself in Posts"],"تقني MADINDZ: ورشة برمجة لأجنحة MADINDZ والمنشورات وStudio — كود كامل يمكن نسخه وتنزيله ومعاينته بأمان، دون تنفيذ على جهازك دون موافقتك.":["Tech MADINDZ : atelier de programmation pour les espaces MADINDZ, Publications et Studio — code complet à copier, télécharger et prévisualiser en sécurité, sans exécution sur ton appareil sans ton accord.","MADINDZ Tech: a coding workshop for the MADINDZ, Posts and Studio sections — complete code you can copy, download and preview safely, with no execution on your device without your approval."],"المنشورات داخل":["Publications dans","Posts inside"],"الصفحة غير موجودة في MADINDZ. ارجع للمحادثة ولا المنشورات ولا Studio.":["La page n'existe pas dans MADINDZ. Retourne au chat, à Publications ou à Studio.","This page doesn't exist in MADINDZ. Go back to the chat, Posts or Studio."],"» — في المحادثة وتمر مع المسودة لـ المنشورات.":["» — dans la conversation et suit le brouillon vers Publications.","” — in the chat and follows the draft to Posts."],"مثال: أضف زر نسخ في المنشورات… أو الصق الكود ورسالة الخطأ هنا":["Exemple : ajoutez un bouton copier dans Publications… ou collez le code et le message d'erreur ici","Example: add a copy button in Posts… or paste the code and error message here"],"ابعثها لـ المنشورات ←":["Envoie-la à Publications ←","Send it to Posts ←"],"المنشورات للتجارة والمحتوى":["Publications pour le commerce et le contenu","Posts for business and content"],"سياقك الحالي يبقى في المحادثة وما يتحولش لبطاقة مشاركة. اكتب محتوى تجاري ولا منشور بنفسك في المنشورات.":["Ton contexte actuel reste dans la discussion et ne devient pas une carte de partage. Écris toi-même un contenu commercial ou une publication dans Publications.","Your current context stays in the chat and does not become a share card. Write business content or a post yourself in Posts."],"المنشورات داخل MADINDZ":["Publications dans MADINDZ","Posts inside MADINDZ"],"المنشورات للتجارة والمحتوى برك — سياقك الحالي ما يتحولش لمنشور ولا نص مشاركة. اكتب فكرة منشور جديدة في المحادثة، ولا اكتب نص محتوى هنا بنفسك.":["Publications est pour le commerce et le contenu seulement — ton contexte actuel ne devient ni publication ni texte de partage. Écris une nouvelle idée de publication dans la discussion, ou écris ton texte ici toi-même.","Posts is for business and content only — your current context becomes neither a post nor share text. Write a new post idea in the chat, or write your content here yourself."],"جدولة مسودة المنشورات بعد الدخول":["Planification des brouillons Publications après connexion","Posts draft scheduling after sign-in"],"طلبيات المنشورات بعد الدخول":["Commandes Publications après connexion","Posts orders after sign-in"],"صفحة محل المنشورات بعد الدخول":["Page boutique Publications après connexion","Posts shop page after sign-in"],"دون حساب، يمكنك استعمال المساعد وStudio والمنشورات للتحضير دون تسجيل.":["Sans compte, tu peux utiliser l’assistant, Studio et Publications pour préparer, sans inscription.","Without an account, you can use the assistant, Studio and Posts for preparation, with no sign-up."],"مسودات المنشورات وجدولتها داخل MADINDZ، وطلبات الزبائن تصل إلى واتساب التاجر مباشرة.":["Les brouillons et la planification de Publications sont dans MADINDZ, et les commandes des clients arrivent directement sur le WhatsApp du commerçant.","Posts drafts and scheduling are inside MADINDZ, and customer orders go directly to the merchant’s WhatsApp."],"ابعثها للمنشورات ←":["Envoie-la aux publications ←","Send it to Posts ←"],"أنت في المنشورات داخل MADINDZ. يجهّز المنشور والطلب، وما يتنشر والو بلا موافقتك.":["Tu es dans Publications, dans MADINDZ. Prépare la publication et la commande, rien n'est publié sans ton accord.","You are in Posts, inside MADINDZ. Prepares the post and the order, nothing is published without your approval."],"شرح صورة":["Expliquer une image","Explain an image"],"اشرح صورة":["Explique une image","Explain an image"],"اختر صورة":["Choisir une image","Choose an image"],"افهم الأجزاء":["Comprendre les parties","Understand the parts"],"أضف جزءاً":["Ajouter une partie","Add a part"],"معاينة الصورة وأجزائها":["Aperçu de l’image et de ses parties","Preview of the image and its parts"],"اختر صورة، راجع أجزاءها وصححها، ثم اصنع فيديو بترجمة مكتوبة.":["Choisis une image, vérifie et corrige ses parties, puis crée une vidéo avec sous-titres écrits.","Choose an image, review and correct its parts, then make a video with written captions."],"نسخة صغيرة تُرسل إلى MADINDZ للتحليل، والفيديو والموسيقى بلا حقوق على جهازك.":["Une petite copie est envoyée à MADINDZ pour analyse ; la vidéo et la musique sans droits sont créées sur ton appareil.","A small copy is sent to MADINDZ for analysis; the video and rights-free music are made on your device."],"شاركه مع من يحتاج إليه":["Partage-le avec qui en a besoin","Share it with whoever needs it"],"خطوة بخطوة دون تعقيد":["Pas à pas, sans complication","Step by step, no hassle"],"تفهمه وتطبقه ببساطة":["Tu le comprends et l’appliques simplement","You understand it and apply it simply"],"، صُنع على جهازك دون رفع. نزّله أو شاركه.":[", créé sur ton appareil sans envoi. Télécharge-le ou partage-le.",", made on your device with no upload. Download or share it."],"امسح مهام تقني من هذا الجهاز":["Effacer les tâches Tech de cet appareil", "Delete Tech tasks from this device"],"امسح هذه الذكرى من الخادم":["Effacer ce souvenir du serveur", "Delete this memory from the server"],"على الخادم":["Sur le serveur", "On the server"],"تمسحت الذكرى من الخادم.":["Souvenir effacé du serveur.", "Memory deleted from the server."],"ما تمسحتش الذكرى من الخادم. عاود بعد قليل.":["Le souvenir n'a pas été effacé du serveur. Réessayez dans un instant.", "The memory was not deleted from the server. Try again in a moment."],"ذكريات هذا الجهاز والخادم — كل واحدة تُمسح وحدها":["Souvenirs de cet appareil et du serveur — chacun s'efface seul", "Memories on this device and the server — each deletes on its own"],"نتيجة تقني المعتمدة":["Résultat Tech approuvé", "Approved Tech result"],"انسخ النتيجة":["Copier le résultat", "Copy the result"],"إليك نتيجة جاهزة":["Voici ton résultat, prêt", "Here's your result, ready"]});
Object.assign(MDZ_UI_TEXT,{"،":[",",","]});Object.assign(MDZ_UI_TEXT,{"، ولا":[", ou",", or"]});let mdzKeys=null;
function mdzTranslateValue(v) {
  if (MDZ_LANG === "ar") return v;
  const key = String(v || "").trim(), hit = MDZ_UI_TEXT[key];
  const pick = h => h[MDZ_LANG === "fr" ? 0 : 1];
  if (hit) return String(v).replace(key, pick(hit));
  if (!/[\u0600-\u06FF]/.test(key)) return v;
  if (!mdzKeys) mdzKeys = Object.keys(MDZ_UI_TEXT).sort((a,b)=>b.length-a.length);
  let out = String(v);
  for (const k of mdzKeys) {
    if ((k.length < 3 && k !== "،") || !out.includes(k)) continue;
    let res = '', idx = 0;
    while (true) {
      const at = out.indexOf(k, idx);
      if (at < 0) { res += out.slice(idx); break; }
      const before = at > 0 ? out[at-1] : '', after = out[at+k.length] || '';
      if (/[\u0600-\u06FF]/.test(before) || /[\u0600-\u06FF]/.test(after)) { res += out.slice(idx, at+k.length); idx = at+k.length; continue; }
      res += out.slice(idx, at) + pick(MDZ_UI_TEXT[k]); idx = at+k.length;
    }
    out = res;
  }
  return out;
}
const mdzOrigText=new WeakMap(),mdzOrigAttr=new WeakMap();
function mdzTranslateTree(root) {
  root = root || document.body; if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent = node.parentElement; if (!parent) continue;
    if (parent.closest("script,style,textarea,#log,#langSelect")) continue;
    if (!mdzOrigText.has(node)) mdzOrigText.set(node, node.nodeValue);
    const original = mdzOrigText.get(node);
    node.nodeValue = MDZ_LANG !== "ar" ? mdzTranslateValue(original) : original;
  }
  const els = root.querySelectorAll ? root.querySelectorAll("[placeholder],[aria-label],[title]") : [];
  els.forEach(el => {
    if (el.id === "langSelect") return;
    let saved = mdzOrigAttr.get(el);
    if (!saved) { saved = {}; mdzOrigAttr.set(el, saved); }
    for (const attr of ["placeholder", "aria-label", "title"]) {
      if (!el.hasAttribute(attr)) continue;
      if (!(attr in saved)) saved[attr] = el.getAttribute(attr);
      el.setAttribute(attr, mdzTranslateValue(saved[attr]));
    }
  });
}
function mdzApplyLanguage(next, announce) {
  if (MDZ_LANGS.includes(next)) MDZ_LANG = next;
  try { localStorage.setItem("madindz-lang", MDZ_LANG); } catch {}
  document.documentElement.lang = MDZ_LANG;
  document.documentElement.dir = MDZ_LANG === "ar" ? "rtl" : "ltr";
  document.title = mdzPick("Studio MADINDZ — فيديو من نص برك", "Studio MADINDZ — vidéo depuis un texte", "Studio MADINDZ — video from text only");
  const sel = $("langSelect"); if (sel) sel.value = MDZ_LANG;
  const log0=document.getElementById('log');if(log0&&/^جاهز\.|^Prêt\.|^Ready\./.test(log0.textContent.trim()))log0.textContent=log0.textContent.replace(/^جاهز\.|^Prêt\.|^Ready\./,mdzPick('جاهز.','Prêt.','Ready.'));
  mdzTranslateTree(document.body);
  if (typeof applyTheme === "function") applyTheme(document.documentElement.dataset.theme);
  if (typeof textPreviewDraw === "function") textPreviewDraw();
  if (announce && typeof status === "function")
    status(mdzPick("اللغة: العربية", "Langue : français", "Language: English"));
}
const logEl = $("log"), statusEl = $("status"), bar = $("bar"), prog = $("prog");
let ffmpeg = null, loading = null, running = false, cancelled = false;
let outUrl = null;
/*env-start*/
/* Pure environment logic (unit-tested): in-app browser detection, Safari/iOS,
   and a device-capability tier from deviceMemory + hardwareConcurrency.
   Goal: guide, never block — normal Chrome path is unchanged. */
function detectInApp(ua){
  ua = String(ua || "");
  if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(ua)) return "Facebook";
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/musical_ly|TikTok|BytedanceWebview/i.test(ua)) return "TikTok";
  if (/Telegram/i.test(ua)) return "Telegram";
  if (/WhatsApp/i.test(ua)) return "WhatsApp";
  return "";
}
function detectIOS(ua){
  return /iPhone|iPad|iPod/i.test(ua || "") ||
    (/Macintosh/i.test(ua || "") && typeof navigator !== "undefined" && navigator.maxTouchPoints > 1);
}
function deviceTier(o){
  const mem = o.deviceMemory || 0;          /* GB, Chrome-only, capped at 8 */
  const cores = o.cores || 0;
  if (o.mobile) {
    if ((mem && mem <= 2) || (cores && cores <= 4)) return {name:"low", softMB:60, hardMB:150};
    if ((mem && mem <= 4) || !mem) return {name:"mid", softMB:150, hardMB:200};
    return {name:"high", softMB:150, hardMB:300};
  }
  if (mem && mem <= 4) return {name:"desktop-low", softMB:200, hardMB:300};
  return {name:"desktop", softMB:300, hardMB:500};
}
/*env-end*/
const UA = navigator.userAgent || "";
const IN_APP = detectInApp(UA);
const IS_IOS = detectIOS(UA);
const IS_MOBILE = (navigator.userAgentData && navigator.userAgentData.mobile) || /Android|iPhone|iPad|Mobile/i.test(UA);
const TIER = deviceTier({mobile: IS_MOBILE, deviceMemory: navigator.deviceMemory || 0,
                         cores: navigator.hardwareConcurrency || 0});
function applyTheme(t){
  const theme = t === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("madindz-theme", theme); } catch (e) {}
  $("backBtn").href = "https://madindz.eu.org/?lang=" + MDZ_LANG + "&theme=" + theme;
  $("themeBtn").textContent = mdzPick("المظهر","Thème","Theme");
  $("themeColor").content = theme === "light" ? "#e9f0fb" : "#081426";
}
applyTheme(document.documentElement.dataset.theme);
/* In-app browsers (Facebook/TikTok/…) limit downloads, workers and RAM.
   Gentle Darija guidance + copy link + Android Chrome intent; the studio
   stays fully usable here — never a hard block. iOS single-thread note too. */
(function envGuide(){
  const isolated = window.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined";
  const show = (title, sub, chrome) => {
    $("envBannerTitle").textContent = title;
    $("envBannerSub").textContent = sub;
    $("envOpenChrome").hidden = !chrome;
    $("envBanner").hidden = false;
  };
  if (IN_APP) {
    const android = /Android/i.test(UA);
    if (android) {
      const bare = location.href.replace(/^https?:\/\//, "");
      $("envOpenChrome").href = "intent://" + bare +
        "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" +
        encodeURIComponent(location.href) + ";end";
    }
    show(mdzPick("راك داخل متصفح " + IN_APP + " الداخلي",
        "Tu es dans le navigateur intégré " + IN_APP,
        "You are in the " + IN_APP + " in-app browser"),
      mdzPick("المعالجة تقدر تثقل ولا التحميل يتعطل هنا. الأحسن تفتح الرابط في " +
        (IS_IOS ? "Safari ولا Chrome من قائمة المشاركة" : "Chrome") +
        " — ولا كمّل هنا، الأستوديو يخدم عادي.",
        "Le traitement peut ralentir ou le téléchargement échouer ici. Ouvre plutôt le lien dans " +
        (IS_IOS ? "Safari ou Chrome depuis le menu Partager" : "Chrome") +
        " — ou continue ici, le Studio fonctionne.",
        "Processing may slow down or downloads may fail here. Better open the link in " +
        (IS_IOS ? "Safari or Chrome from the Share menu" : "Chrome") +
        " — or continue here, Studio still works."),
      android);
  } else if (IS_IOS && !isolated) {
    show(mdzPick("متصفحك يخدم بمحرك خفيف","Ton navigateur utilise le moteur léger","Your browser uses the light engine"),
      mdzPick("Safari ما يدعمش تعدد الخيوط هنا، المعالجة تخدم عادي بصح أبطأ شوية. التوليد يخدم عادي.",
        "Safari ne prend pas en charge le multithread ici; ça fonctionne, un peu plus lentement. La génération fonctionne.",
        "Safari does not support multithreading here; it works, a bit slower. Generation still works."),
      false);
  } else if (TIER.name === "low") {
    show(mdzPick("جهازك خفيف، نعاونوك","Appareil léger, on t’aide","Light device, we will help"),
      mdzPick("التوليد في ذاكرة المتصفح بمحرك خفيف، والنتيجة تخرج على جهازك.",
        "Génération légère dans le navigateur, résultat sur ton appareil.",
        "Light generation in the browser, result on your device."),
      false);
  }
  $("envDismiss").onclick = () => { $("envBanner").hidden = true; };
  $("envCopyLink").onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); }
    catch (e) {
      const t = document.createElement("textarea");
      t.value = location.href; document.body.appendChild(t);
      t.select(); try { document.execCommand("copy"); } catch (e2) {}
      t.remove();
    }
    $("envCopyLink").textContent = mdzTranslateValue("تنسخ ✓ الصقو في Chrome");
  };
  log("env: inApp=" + (IN_APP || "no") + " ios=" + IS_IOS + " mobile=" + !!IS_MOBILE +
      " tier=" + TIER.name + " soft=" + TIER.softMB + "MB hard=" + TIER.hardMB + "MB" +
      " isolated=" + !!isolated);
})();
$("themeBtn").onclick = () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
const preParams = new URLSearchParams(location.search);
function log(m){
  logEl.textContent += "\n" + m;
  if (logEl.textContent.length > 20000) logEl.textContent = logEl.textContent.slice(-12000);
  logEl.scrollTop = logEl.scrollHeight;
}
function mdzStatusText(m){ return mdzTranslateValue(String(m || "")); }
function status(m){ statusEl.innerHTML = "<small></small>"; statusEl.firstChild.textContent = mdzStatusText(m); }
function setBar(p){
  const v = Math.max(0, Math.min(100, Math.round(p || 0)));
  bar.style.width = v + "%"; prog.setAttribute("aria-valuenow", String(v));
  /* Processing log mirrors the same real percentage with its own clear
     bar, so the page never looks frozen; 100% ends on «جاهز.» */
  const lb = $("logBar"), lp = $("logPct");
  if (lb) lb.style.width = v + "%";
  if (lp) lp.textContent = v >= 100 ? "100% · جاهز." : v + "%";
}
let lastLogPhase = "", lastLogPct = -10;
function logProgress(phase, pct){
  const v = Math.max(0, Math.min(100, Math.round(pct || 0)));
  setBar(v);
  if (phase !== lastLogPhase || v >= lastLogPct + 10 || v === 100) {
    lastLogPhase = phase; lastLogPct = v;
    log(phase + " " + v + "%");
  }
  if (running) status(phase + " " + v + "%");
}
const resultState = { blob:null, name:"madindz-text-video.mp4", mime:"video/mp4" };
/* One result per tool: switching tools never loses or mixes results. */
const resultByTool = {};
const toolOfHost = h => h === "reframeCard" ? "reframe"
  : h === "selfieCard" ? "selfie" : h === "explainCard" ? "explain" : "video";
const hostOfTool = t => t === "reframe" ? "reframeCard"
  : t === "selfie" ? "selfieCard" : t === "explain" ? "explainCard" : "step3";
function publishResult(blob, name, mime, url, hostId){
  resultState.blob = blob; resultState.name = name; resultState.mime = mime;
  resultByTool[toolOfHost(hostId)] = { blob, name, mime, url };
  /* The shared result card lives inside the active tool tab, so a
     reframe/selfie result never hides in the video panel. */
  const host = $(hostId || "step3"), oc = $("outCard");
  if (host && oc && oc.parentElement !== host) host.appendChild(oc);
  const dl = $("download");
  dl.href = url; dl.download = name;
  dl.textContent = mime.startsWith("video/") ? mdzTranslateValue("نزّل الفيديو")
    : mime.startsWith("image/") ? mdzTranslateValue("نزّل الصورة")
    : mdzTranslateValue("نزّل النتيجة");
  $("resultName").textContent = "";
  $("shareBtn").hidden = false;
  $("outCard").hidden = false;
}
function downloadResult(){
  if (!resultState.blob || !resultState.blob.size) {
    status("التنزيل ما لقاش النتيجة. عاود التنفيذ، والنتيجة تظهر هنا مع زر التنزيل.");
    showFix("عاود التنفيذ", () => $("runCmd").click());
    return false;
  }
  try {
    const url = URL.createObjectURL(resultState.blob);
    const a = document.createElement("a");
    a.href = url; a.download = resultState.name; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status(mdzPick("بدأ التنزيل. إن لم يظهر في جهازك فاضغط «شارك النتيجة».","Téléchargement commencé. S’il n’apparaît pas, touche « Partager le résultat ».","Download started. If it does not appear, tap “Share result”."));
    return true;
  } catch (e) {
    status("التنزيل تعطل في هذا المتصفح. جرّب «شارك النتيجة» ولا افتح الأستوديو في Chrome.");
    showFix(mdzTranslateValue("شارك النتيجة"), () => $("shareBtn").click());
    return false;
  }
}
function setFlowStep(n){
  [1,2,3].forEach(i => {
    const el = $("flowStep"+i); if (!el) return;
    el.classList.toggle("active", i === n);
    el.classList.toggle("done", i < n || n > 3);
    el.querySelector("b").textContent = (i < n || n > 3) ? "" : String(i);
  });
}
function showFix(label, fn){
  const b = $("fixBtn"); if (!b) return;
  if (!label) { b.hidden = true; b.onclick = null; return; }
  b.textContent = mdzStatusText(label); b.hidden = false;
  b.onclick = () => { showFix(null); if (fn) fn(); };
}
function hideResult(){
  /* Step 3 preview stays completely hidden (display:none via [hidden])
     until processing actually finishes — no empty/broken media icons,
     and no stale result from a previous run shown as the new one. */
  $("outCard").hidden = true;
  ["outVideo"].forEach(id => {
    const el = $(id); el.hidden = true; el.removeAttribute("src");
  });
  $("download").removeAttribute("href");
  resultState.blob = null; $("resultName").textContent = "";
  const sc = $("selfieCanvas"); if (sc) sc.hidden = true;
  const sa = $("selfieActions"); if (sa) sa.hidden = true;
  const sh = $("shareBtn"); if (sh) sh.hidden = true;
}

/* Tool tabs: one heavy tool visible at a time (owner UI list 28 Dec
   2026). Deep link by #selfie/#video/#reframe or ?tool=, existing
   links keep working; assistant handoff/autostart opens video. */
const TOOL_TABS = ["selfie", "video", "explain", "reframe"];
let activeTool = "selfie";
function activateTool(name){
  if (!TOOL_TABS.includes(name)) name = "selfie";
  activeTool = name;
  document.querySelectorAll("[data-tool-panel]").forEach(el => {
    el.hidden = el.dataset.toolPanel !== name;
  });
  document.querySelectorAll("[data-tool-tab]").forEach(b => {
    const on = b.dataset.toolTab === name;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-selected", String(on));
  });
  try {
    if (location.hash !== "#" + name)
      history.replaceState(null, "", location.pathname + location.search + "#" + name);
  } catch (e) {}
  /* Show this tool's own result, or none — never another tool's. */
  const own = resultByTool[name];
  if (own && own.blob) {
    publishResult(own.blob, own.name, own.mime, own.url, hostOfTool(name));
    const v = $("outVideo");
    if (v && own.mime.startsWith("video/")) { v.src = own.url; v.hidden = false; }
  } else if (resultState.blob) {
    $("outCard").hidden = true;
  }
}
document.querySelectorAll("[data-tool-tab]").forEach(b => {
  b.onclick = () => activateTool(b.dataset.toolTab);
});
window.addEventListener("hashchange", () => {
  const h = location.hash.replace("#", "");
  if (TOOL_TABS.includes(h) && h !== activeTool) activateTool(h);
});
/* Approved Tech result arrives once via handoff token: goal fills the
   sentence, result shows for review. Nothing publishes itself. */
(async () => {
  const token = new URLSearchParams(location.search).get("handoff") || "";
  if (!/^[a-f0-9]{32}$/.test(token)) return;
  try {
    const r = await fetch("https://madindz.eu.org/api/tech/handoff?token=" + token);
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error("handoff");
    activateTool("video");
    if (d.goal) $("textPrompt").value = d.goal.slice(0, 300);
    const hc = $("hookCard"), ht = $("hookText");
    if (hc && ht && d.result) { ht.textContent = d.result.slice(0, 2000); hc.hidden = false; }
    status(mdzPick("وصلت نتيجة تقني المعتمدة. راجعها ثم اصنع الفيديو.",
      "Résultat Tech approuvé reçu. Relisez-le puis créez la vidéo.",
      "Approved Tech result received. Review it, then create the video."));
    history.replaceState(null, "", location.pathname + "#video");
  } catch (e) {
    status(mdzPick("لم تصل نتيجة تقني. ارجع إلى تقني ووافق مجدداً.",
      "Le résultat Tech n'est pas arrivé. Retournez à Tech et approuvez à nouveau.",
      "The Tech result did not arrive. Go back to Tech and approve again."));
  }
})();
activateTool((location.hash || "").replace("#", "") ||
  new URLSearchParams(location.search).get("tool") || "selfie");
/* Probe before edit: duration/dimensions measured from the media itself,
   never guessed from the file name. */
function probeBlob(blob){
  return new Promise(resolve => {
    const url = URL.createObjectURL(blob);
    const v = document.createElement("video");
    const done = r => { URL.revokeObjectURL(url); resolve(r); };
    const timer = setTimeout(() => done({duration:0, width:0, height:0}), 4000);
    v.preload = "metadata"; v.muted = true;
    v.onloadedmetadata = () => { clearTimeout(timer);
      done({duration: isFinite(v.duration) ? v.duration : 0,
            width: v.videoWidth || 0, height: v.videoHeight || 0}); };
    v.onerror = () => { clearTimeout(timer); done({duration:0, width:0, height:0}); };
    v.src = url;
  });
}

/* Smart video: upload -> automatic analysis -> one-click result.
   Local facts first (duration/resolution/orientation), then 3 small
   frames for vision scenes/title. Failure keeps local suggestions. */
/* FFmpeg engine sources: same pinned npm packages from two trusted CDNs.
   jsDelivr first, unpkg only if the first source/import fails. Core is
   aligned with @ffmpeg/ffmpeg 0.12.10 (official usage docs), replacing the
   older 0.12.6 core that could surface as "failed to import ffmpeg-core.js".
   Scripts keep SRI; fetched worker/core/wasm bytes pass pinned SHA-384 before
   Cache API storage or blob execution, so a truncated/HTML cache entry can
   never poison every later attempt. */
const ENGINE_SOURCES = (() => {
  const hash = (globalThis.document?.querySelector('meta[name="mdz-r2-assets"]')?.content || "").trim();
  return [
    ...(/^[a-f0-9]{64}$/.test(hash)
      ? [{name:"MADINDZ R2", base:"/engine/" + hash + "/"}]
      : []),
    {name:"jsDelivr", base:"https://cdn.jsdelivr.net/npm/"},
    {name:"unpkg", base:"https://unpkg.com/"},
  ];
})();
const ENGINE_CACHE = "mdz-ffmpeg-core-0.12.10-v3";
const ENGINE_HASHES = {
  "@ffmpeg/ffmpeg@0.12.10/dist/umd/814.ffmpeg.js":
    "FbQ8Kru8R64sYInfholnDBqLYOCaBYZ4dig9JygFkoVZfRBndt7WQJo6CSCeono9",
  "@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js":
    "sKfkiFtvUk+vexk+0EUhEh366190/4WpgUAsUvaxEfyg7+E1Zt5Y5hrsU808g8Q9",
  "@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm":
    "U1VDhkPYrM3wTCT4/vjSpSsKqG/UjljYrYCI4hBSJ02svbCkxuCi6U6u/peg5vpW",
  "@ffmpeg/core-mt@0.12.10/dist/umd/ffmpeg-core.js":
    "91GpZ3Ow5AIa5wmICIKrQaOAmJPc0sPFNaeuZKtD1Dx7Xr/F8kfGZHM++VOj308v",
  "@ffmpeg/core-mt@0.12.10/dist/umd/ffmpeg-core.wasm":
    "IXnr5PE2UFcQ5DvI5LyubPqmMF46EkyIMlbdn4CNQR1iQ8/2irEkyhDFnVDxv4f/",
  "@ffmpeg/core-mt@0.12.10/dist/umd/ffmpeg-core.worker.js":
    "h19AXK35916sCbdJrzAeYw2kl/zEt4B6PTy94TTPup7kgO7r/7mwb43Orcu+xTW1",
};
async function verifyEngineHash(path, bytes){
  const expected = ENGINE_HASHES[path];
  if (!expected || !globalThis.crypto?.subtle) return false;
  const digest = await crypto.subtle.digest("SHA-384", bytes);
  let bin = "";
  for (const b of new Uint8Array(digest)) bin += String.fromCharCode(b);
  return btoa(bin) === expected;
}
function engineURL(source, path){ return source.base + path; }
function loadScript(src, integrity){
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    /* CORS mode satisfies COEP require-corp; SRI pins exact package bytes. */
    el.crossOrigin = "anonymous";
    el.referrerPolicy = "no-referrer";
    if (integrity) el.integrity = integrity;
    el.onload = resolve;
    el.onerror = () => { el.remove(); reject(new Error("load " + src)); };
    document.head.appendChild(el);
  });
}
async function loadEngineScript(path, integrity){
  let lastErr = null;
  for (const source of ENGINE_SOURCES) {
    try {
      await loadScript(engineURL(source, path), integrity);
      log("engine script ready: " + path.split("/").pop() + " via " + source.name);
      return;
    } catch (e) {
      lastErr = e;
      log("engine script failed via " + source.name + ": " + path);
    }
  }
  throw new Error("ffmpeg-engine-load:script:" + path + ":" + (lastErr && lastErr.message || lastErr));
}
let engineCachedParts = 0, engineTotalParts = 0;
function engineProgress(pct){
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  setBar(v);
  if ("تحضير المحرك" !== lastLogPhase || v >= lastLogPct + 10 || v === 100) {
    lastLogPhase = "تحضير المحرك"; lastLogPct = v;
    log("تحضير المحرك " + v + "%");
  }
  status(engineCachedParts > 0
    ? "جاري تحضير المحرك من ذاكرة جهازك " + v + "%… بلا تحميل جديد"
    : "جاري تحضير المحرك " + v + "%… يتحمّل أول مرة ويتخزن في جهازك، خلي الصفحة مفتوحة");
}
async function engineCache(){
  if (!("caches" in window)) return null;
  try {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("mdz-ffmpeg-") && k !== ENGINE_CACHE)
                          .map(k => caches.delete(k)));
    return await caches.open(ENGINE_CACHE);
  } catch (e) { return null; }
}
function validateEnginePart(kind, bytes){
  if (!bytes || !bytes.length) return false;
  if (kind === "wasm") {
    return bytes.length > 1000000 &&
      bytes[0] === 0x00 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d;
  }
  const head = new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 262144))).trimStart();
  if (!head || head[0] === "<") return false;
  if (kind === "core") return bytes.length > 50000 && head.includes("createFFmpegCore");
  return bytes.length > 1000;
}
async function readEngineResponse(res, onBytes){
  const total = Number(res.headers.get("content-length")) || 0;
  if (!res.body || !res.body.getReader) {
    const buf = new Uint8Array(await res.arrayBuffer());
    if (onBytes) onBytes(buf.byteLength, total || buf.byteLength);
    return buf;
  }
  const reader = res.body.getReader(), chunks = [];
  let got = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    if (onBytes) onBytes(got, total);
  }
  const bytes = new Uint8Array(got);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return bytes;
}
async function fetchBlobURL(path, mime, kind, onBytes){
  engineTotalParts++;
  const cacheKey = engineURL(ENGINE_SOURCES[0], path);
  const cache = await engineCache();
  if (cache) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const bytes = await readEngineResponse(cached, onBytes);
        if (validateEnginePart(kind, bytes) &&
            await verifyEngineHash(path, bytes)) {
          engineCachedParts++;
          log("engine cache hit: " + path.split("/").pop());
          return URL.createObjectURL(new Blob([bytes], {type:mime}));
        }
        await cache.delete(cacheKey);
        log("engine cache invalid, refetching: " + path.split("/").pop());
      }
    } catch (e) { log("engine cache read failed: " + (e && e.message)); }
  }
  let lastErr = null;
  for (const source of ENGINE_SOURCES) {
    const url = engineURL(source, path);
    try {
      const res = await fetch(url, {mode:"cors", credentials:"omit", cache:"reload", referrerPolicy:"no-referrer", integrity:"sha384-" + ENGINE_HASHES[path]});
      if (!res.ok) throw new Error("HTTP " + res.status);
      const bytes = await readEngineResponse(res, onBytes);
      if (!validateEnginePart(kind, bytes) ||
          !(await verifyEngineHash(path, bytes)))
        throw new Error("invalid " + kind + " bytes " + bytes.length);
      if (cache) {
        try {
          await cache.put(cacheKey, new Response(bytes, {headers:{"content-type":mime}}));
          log("engine cached: " + path.split("/").pop());
        } catch (e) { log("engine cache put failed (quota?): " + (e && e.message)); }
      }
      log("engine part ready: " + path.split("/").pop() + " via " + source.name);
      return URL.createObjectURL(new Blob([bytes], {type:mime}));
    } catch (e) {
      lastErr = e;
      log("engine part failed via " + source.name + ": " + path + " " + (e && e.message || e));
    }
  }
  throw new Error("ffmpeg-engine-load:" + kind + ":" + path + ":" + (lastErr && lastErr.message || lastErr));
}
async function loadFFmpeg(){
  if (ffmpeg) return ffmpeg;
  if (loading) return loading;
  loading = (async () => {
    engineCachedParts = 0; engineTotalParts = 0;
    engineProgress(2);
    await Promise.all([
      loadEngineScript("@ffmpeg/ffmpeg@0.12.10/dist/umd/ffmpeg.js",
        "sha384-HJcOheArWWImG8iIDY0pbuK4nyRXZYGkzfaCq+ghw2CcjBlDShKWGpC9sTL42Lcu"),
      loadEngineScript("@ffmpeg/util@0.12.1/dist/umd/index.js",
        "sha384-77TSno5UBOIFbP0dHjJN2umKfrf22jDQ8tKw2BfJqKvoJfUsWnmtW6a5LlkDVdNu"),
    ]);
    engineProgress(12);
    if (!window.FFmpegWASM || !window.FFmpegUtil) throw new Error("ffmpeg-engine-load:globals missing");
    const { FFmpeg } = window.FFmpegWASM;
    /* Multi-thread core when cross-origin isolated (COOP+COEP), otherwise
       single-thread. Class/core/wasm/pthread all run from validated blob:
       URLs because Workers must be same-origin. */
    const isolated = window.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined";
    const tryCore = async mt => {
      const corePath = "@ffmpeg/" + (mt ? "core-mt" : "core") + "@0.12.10/dist/umd";
      const parts = {};
      const onPart = name => (got, total) => {
        parts[name] = [got, total];
        let g = 0, t = 0;
        for (const k in parts) { g += parts[k][0]; t += parts[k][1]; }
        if (t > 0) engineProgress(12 + 80 * Math.min(1, g / t));
      };
      const jobs = [
        fetchBlobURL("@ffmpeg/ffmpeg@0.12.10/dist/umd/814.ffmpeg.js", "text/javascript", "worker", onPart("worker")),
        fetchBlobURL(corePath + "/ffmpeg-core.js", "text/javascript", "core", onPart("core")),
        fetchBlobURL(corePath + "/ffmpeg-core.wasm", "application/wasm", "wasm", onPart("wasm")),
      ];
      if (mt) jobs.push(fetchBlobURL(corePath + "/ffmpeg-core.worker.js", "text/javascript", "pthread", onPart("pthread")));
      const [classWorkerURL, coreURL, wasmURL, workerURL] = await Promise.all(jobs);
      engineProgress(94);
      const ff = new FFmpeg();
      ff.on("log", ({message}) => { logBuffer.push(message); log(message); });
      ff.on("progress", ({progress}) => {
        const v = Math.max(0, Math.min(100, Math.round(progress * 100)));
        if (running) logProgress("راني نعالج بوضع التوافق…", v);
        else setBar(v);
      });
      let timer = null;
      try {
        await Promise.race([
          ff.load(mt ? { classWorkerURL, coreURL, wasmURL, workerURL }
                     : { classWorkerURL, coreURL, wasmURL }),
          new Promise((_, reject) => { timer = setTimeout(
            () => reject(new Error("ffmpeg-engine-load:import timeout")), 60000); }),
        ]);
      } catch (e) {
        try { ff.terminate(); } catch (_) {}
        throw e;
      } finally { if (timer) clearTimeout(timer); }
      return ff;
    };
    let ff, mode;
    if (isolated) {
      try { ff = await tryCore(true); mode = "multi-thread"; }
      catch (e) {
        log("multi-thread core failed, falling back: " + (e && e.message));
        status("المحرك السريع ما تحمّلش، نعاود بمحرك خفيف من مصدر آخر…");
        ff = await tryCore(false); mode = "single-thread (fallback)";
      }
    } else {
      log("no SharedArrayBuffer/crossOriginIsolated: single-thread engine");
      status("متصفحك ما يدعمش تعدد الخيوط، نخدم بمحرك خفيف — أبطأ شوية بصح يكمل عادي…");
      ff = await tryCore(false); mode = "single-thread (not isolated)";
    }
    ffmpeg = ff;
    engineProgress(100);
    log("ffmpeg ready: " + mode + ", crossOriginIsolated=" + !!window.crossOriginIsolated +
        ", cores=" + (navigator.hardwareConcurrency || "?"));
    status("المحرك جاهز، راني نعالج…");
    return ffmpeg;
  })().catch(e => { loading = null; ffmpeg = null; throw e; });
  return loading;
}
/*parse-start*/
function setRunning(on){
  running = on;
  $("runCmd").disabled = on;
  $("cancelBtn").hidden = !on;
  document.querySelectorAll("#textCard textarea, #textCard button, #textCard input")
    .forEach(b => b.disabled = on);
  if (on) { const lb = $("logBox"); if (lb) lb.open = false;
    lastLogPhase = ""; lastLogPct = -10; }
}
$("cancelBtn").onclick = () => {
  if (!running) return;
  cancelled = true;
  if (ffmpeg) { try { ffmpeg.terminate(); } catch (e) {} }
  ffmpeg = null; loading = null;
  status("أوقفت المعالجة. يمكنك البدء من جديد.");
  setRunning(false);
};

$("download").addEventListener("click", e => {
  e.preventDefault();
  downloadResult();
});
/* Platform buttons open the device share sheet with the ready file;
   the user picks TikTok/Reels/WhatsApp there — honest, no fake direct
   posting. Download is the clear fallback when sharing is unavailable. */
async function shareResult(platform){
  if (!resultState.blob) return;
  const f = new File([resultState.blob], resultState.name, {type:resultState.mime});
  const kind = resultState.mime.startsWith("image/") ? "صورة" : "فيديو";
  try {
    if (navigator.canShare && navigator.canShare({files:[f]})) {
      if (platform)
        status(mdzPick("تفتح قائمة مشاركة جهازك، اختر منها.","La liste de partage de ton appareil s’ouvre, choisis-y.","Your device share list opens; choose from it."));
      await navigator.share({files:[f], title:kind + " MADINDZ",
        text: platform ? kind + " جاهز لـ " + platform : kind + " جاهز"});
      status(mdzPick("تمت مشاركة النتيجة.","Résultat partagé.","Result shared."));
    } else {
      status(mdzPick("المشاركة المباشرة لا تعمل هنا. نزّل النتيجة وشاركها من جهازك.",
        "Le partage direct ne fonctionne pas ici. Télécharge le résultat et partage-le depuis ton appareil.",
        "Direct sharing does not work here. Download the result and share it from your device."));
      downloadResult();
    }
  } catch (e) {
    if (e && e.name !== "AbortError")
      status(mdzPick("لم تكتمل المشاركة. النتيجة باقية عندك، نزّلها وشاركها بنفسك.","Le partage n’a pas abouti. Le résultat reste chez toi, télécharge-le et partage-le toi-même.","Sharing did not finish. The result stays with you; download and share it yourself."));
  }
}
$("shareBtn").onclick = () => shareResult("");
/* ===== Text-only video: one sentence -> 3 drawn scenes + generated
   music, rendered by the same FFmpeg plan compiler. No upload, no
   server, no stock media: Canvas draws, WebAudio composes. ===== */
/*textgen-start*/
function textStyleFromPrompt(prompt){
  const t = String(prompt || "");
  if (/اشرح|شرح|كيفاش|علاش|واش هي|واش هو|فهمّني|فهمني|explain/i.test(t)) return "explain";
  if (/نقاط|خطوات|أسباب|فوائد|معلوم|درس|تعلّم|تعلم|إنفوجرافيك/.test(t)) return "info";
  if (/بودكاست|اقتباس|نصيحة|قال|صوت|موجات/.test(t)) return "wave";
  if (/حكمة|قصة|تاريخ|صبر|دعاء|شعر|عتيق|مخطوط|نجاح/.test(t)) return "manuscript";
  return "cards";
}
function textScenes(prompt){
  const clean = String(prompt || "").replace(/\s+/g, " ").trim().slice(0, 300);
  const parts = clean.split(/[.!؟?،,؛;\n]+/).map(s => s.trim()).filter(Boolean);
  if (parts.length >= 3)
    return [parts[0], parts.slice(1, -1).join("، "), parts[parts.length - 1]];
  if (parts.length === 2) {
    const w = parts[1].split(" ");
    if (w.length >= 4) {
      const h = Math.ceil(w.length / 2);
      return [parts[0], w.slice(0, h).join(" "), w.slice(h).join(" ")];
    }
    return [parts[0], parts[1], parts[0]];
  }
  const words = clean.split(" ").filter(Boolean);
  if (words.length >= 3) {
    const a = Math.ceil(words.length / 3), b = Math.ceil((words.length - a) / 2);
    return [words.slice(0, a).join(" "), words.slice(a, a + b).join(" "),
      words.slice(a + b).join(" ") || words[words.length - 1]];
  }
  return [clean, clean, clean];
}
/* Explainer for the public: any topic, one journey to the goal.
   Studio structures the user's/assistant's own words only — it never
   invents facts. A bare topic gets honest framing, not fake content. */
function textExplainScenes(prompt){
  const clean = String(prompt || "").replace(/\s+/g, " ").trim().slice(0, 300)
    .replace(/^(اشرح|شرح)( لي|لي)?[:\s]*/i, "").trim();
  const topic = clean || "الموضوع";
  const parts = clean.split(/[.!؟?،,؛;:\n]+|\s+ثم\s+|\s+وبعدها\s+/)
    .map(x => x.trim()).filter(Boolean);
  const labels = ["ما هذا؟", "لماذا يهم؟", "كيف يعمل؟", "الهدف"];
  let bodies;
  if (parts.length >= 4)
    bodies = [parts[0], parts[1], parts.slice(2, -1).join("، "), parts[parts.length - 1]];
  else if (parts.length === 3)
    bodies = [parts[0], parts[1], parts[2], "تفهمه وتطبقه ببساطة"];
  else if (parts.length === 2)
    bodies = [parts[0], parts[1], "خطوة بخطوة دون تعقيد", "تفهمه وتطبقه ببساطة"];
  else
    bodies = [topic, "لتفهمه جيداً قبل أن تبدأ",
      "نقسمه خطوة بخطوة دون تعقيد", "تفهم " + topic + " ببساطة"];
  return labels.map((label, i) => label + "\n" + bodies[i]);
}
function textKeyword(scene){
  const words = String(scene || "").split(/\s+/).filter(Boolean);
  const num = words.find(w => /[0-9٠-٩%]/.test(w));
  if (num) return num;
  return words.filter(w => w.length >= 4).sort((x, y) => y.length - x.length)[0] || "";
}
/* Structured handoff (assistant -> Studio): hook + 3 scenes, built
   deterministically from the user's own words — nothing invented.
   Stored once on the same origin, read once, then erased. */
const HANDOFF_KEY = "madindz-studio-handoff";
const HANDOFF_STYLES = ["manuscript", "cards", "wave", "info", "explain"];
function buildStudioHandoff(prompt){
  const clean = String(prompt || "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (!clean) return null;
  const style = /دين|قرآن|حديث|إيمان|تاريخ|حضارة/.test(clean) ? "manuscript"
    : textStyleFromPrompt(clean);
  const ex = style === "explain" ? textExplainScenes(clean) : null;
  const scenes = ex ? [ex[0], ex[1], ex[3]] : textScenes(clean);
  const first = clean.split(/[.!؟?،,؛;:\n]+/).map(x => x.trim()).filter(Boolean)[0] || clean;
  return { hook: first.slice(0, 90), scenes, style,
    cta: "شاركه مع من يحتاج إليه", autostart: false };
}
function cleanStudioHandoff(d){
  if (!d || typeof d !== "object" || !Array.isArray(d.scenes)) return null;
  const scenes = d.scenes.slice(0, 3)
    .map(x => String(x || "").replace(/\s+/g, " ").trim().slice(0, 160));
  if (scenes.length !== 3 || scenes.some(x => !x)) return null;
  const hook = String(d.hook || scenes[0]).replace(/\s+/g, " ").trim().slice(0, 90);
  return { hook, scenes,
    style: HANDOFF_STYLES.includes(d.style) ? d.style : "",
    cta: String(d.cta || "").replace(/\s+/g, " ").trim().slice(0, 60),
    autostart: d.autostart === true };
}
/* Saved visual identity: account name only, on this device only.
   Sanitised hard (length, symbols, bidi controls) — it is drawn on
   canvas as text, never injected as HTML. Our lens logo stays. */
const BRAND_KEY = "madindz-studio-brand";
const brandIdentity = { name: "", show: true };
function cleanBrandName(v){
  return String(v || "")
    .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069<>"'`\\]/g, "")
    .replace(/[^\p{L}\p{N} _.\-@]/gu, "")
    .replace(/\s+/g, " ").trim().slice(0, 24).replace(/^@+$/, "");
}
function loadBrandIdentity(storage){
  try {
    const d = JSON.parse(storage.getItem(BRAND_KEY) || "null");
    if (!d || typeof d !== "object") return { name: "", show: true };
    return { name: cleanBrandName(d.name), show: d.show !== false };
  } catch (e) { return { name: "", show: true }; }
}
function saveBrandIdentity(storage, name, show){
  const clean = { name: cleanBrandName(name), show: show !== false };
  try { storage.setItem(BRAND_KEY, JSON.stringify(clean)); } catch (e) {}
  return clean;
}
function clearBrandIdentity(storage){
  try { storage.removeItem(BRAND_KEY); } catch (e) {}
  return { name: "", show: true };
}
function progressPct(done, total){
  if (!(total > 0)) return 0;
  return Math.max(0, Math.min(100, Math.round(done / total * 100)));
}

/* Natural motion: easing, keyword->visual units (1.5-2.5s each). */
function easeOutCubic(t){ t=Math.max(0,Math.min(1,t)); return 1-Math.pow(1-t,3); }
function easeOutBack(t){ t=Math.max(0,Math.min(1,t));
  const c=1.70158; return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2); }
const KEYWORD_VISUALS=[
  ["clock",/وقت|ساعة|دقيقة|يوم|صباح|ليل/],
  ["speed",/سرعة|سريع|بسرعة|مندفع/],
  ["coin",/مال|دراهم|فلوس|سعر|دينار|دج/],
  ["question",/سؤال|علاش|كيفاش|واش|؟|\?/],
  ["check",/نجاح|صح|تمام|كمل|هدف|وصل/],
  ["list",/خدمة|خدمتك|مهام|قائمة|تنظيم|خطوات/],
  ["chart",/صعود|يصعد|نمو|زيادة|تطور|تقدم/],
  ["phone",/هاتف|تيليفون|واتساب|اتصال/],
  ["tag",/بيع|تخفيض|عرض|سلعة|متجر|محل/],
  ["book",/تعلم|درس|قراءة|كتاب|علم|دراسة/],
  ["heart",/حب|قلب|صحة|راحة|هدوء|صبر/],
  ["sun",/شمس|طاقة|ضوء|نهار/]];
function keywordVisuals(text){
  const t=String(text||""); const found=[];
  for(const [kind,re] of KEYWORD_VISUALS){
    const m=t.match(re); if(m) found.push({kind,at:m.index});
  }
  found.sort((a,b)=>a.at-b.at);
  let kinds=found.map(f=>f.kind).filter((k,i,a)=>a.indexOf(k)===i);
  /* Owner example order: clock -> task list -> rising chart. */
  if(kinds.includes("clock")&&kinds.includes("list"))
    kinds=["clock","list","chart"]; /* ربح الوقت في خدمتك -> chart rises */
  return kinds.slice(0,3);
}
function visualAt(text,at){
  const kinds=keywordVisuals(text);
  if(!kinds.length) return "";
  const seg=Math.min(kinds.length-1,
    Math.floor(Math.max(0,Math.min(.999,at))*kinds.length));
  return kinds[seg];
}
function drawKeywordVisual(x,kind,at,style,grad,cx,cy,pulse){
  if(!kind) return;
  const segT=(at*3)%1, pop=easeOutBack(Math.min(1,segT*3+.25))*pulseScale(pulse);
  const ink=style==="manuscript"?"#8a5a2b":"#ffffff";
  x.save(); x.translate(cx,cy); x.scale(pop,pop);
  x.globalAlpha=.92; x.lineCap="round"; x.lineJoin="round";
  x.strokeStyle=ink; x.fillStyle=grad; x.lineWidth=13;
  const circ=r=>{x.beginPath();x.arc(0,0,r,0,6.29);x.stroke();};
  if(kind==="clock"){ circ(86);
    const a=at*12.56;
    x.beginPath();x.moveTo(0,0);x.lineTo(Math.sin(a)*58,-Math.cos(a)*58);x.stroke();
    x.beginPath();x.moveTo(0,0);x.lineTo(Math.sin(a/12)*40,-Math.cos(a/12)*40);x.stroke();
  }else if(kind==="speed"){
    x.beginPath();x.moveTo(-110,0);x.lineTo(70,0);x.stroke();
    x.beginPath();x.moveTo(30,-52);x.lineTo(112,0);x.lineTo(30,52);x.stroke();
    x.lineWidth=8;
    for(const dy of[-64,64]){x.beginPath();x.moveTo(-130,dy);x.lineTo(-30,dy);x.stroke();}
  }else if(kind==="coin"){ circ(84); circ(62);
    x.fillStyle=ink;x.font="800 84px system-ui,Arial";x.textAlign="center";x.textBaseline="middle";x.fillText("د",0,4);
  }else if(kind==="question"){
    x.fillStyle=ink;x.font="800 190px system-ui,Arial";x.textAlign="center";x.textBaseline="middle";
    x.fillText("؟",0,Math.sin(at*6.28)*10);
  }else if(kind==="check"){ circ(86);
    x.beginPath();x.moveTo(-48,2);x.lineTo(-14,38);x.lineTo(56,-42);x.stroke();
  }else if(kind==="list"){
    if(x.roundRect){x.beginPath();x.roundRect(-84,-104,168,208,22);x.stroke();}
    else x.strokeRect(-84,-104,168,208);
    for(let i=0;i<3;i++){const y=-56+i*56;
      x.beginPath();x.moveTo(-58,y);x.lineTo(-42,y+14);x.lineTo(-14,y-18);x.stroke();
      x.beginPath();x.moveTo(6,y);x.lineTo(58,y);x.stroke();}
  }else if(kind==="chart"){
    x.beginPath();x.moveTo(-104,84);x.lineTo(-104,-84);x.moveTo(-104,84);x.lineTo(104,84);x.stroke();
    const g=easeOutCubic(Math.min(1,segT*1.6+.2));
    x.strokeStyle=grad;x.lineWidth=17;x.beginPath();
    x.moveTo(-84,58);x.lineTo(-30,58-52*g);x.lineTo(18,58-30*g);x.lineTo(82,58-118*g);x.stroke();
    x.fillStyle=grad;x.beginPath();x.arc(82,58-118*g,15,0,6.29);x.fill();
  }else if(kind==="phone"){
    if(x.roundRect){x.beginPath();x.roundRect(-52,-104,104,208,26);x.stroke();}
    else x.strokeRect(-52,-104,104,208);
    x.beginPath();x.moveTo(-24,72);x.lineTo(24,72);x.stroke();
  }else if(kind==="tag"){
    x.beginPath();x.moveTo(-88,-40);x.lineTo(20,-88);x.lineTo(96,-12);x.lineTo(-12,96);x.lineTo(-88,20);x.closePath();x.stroke();
    circ(0); x.beginPath();x.arc(38,-38,15,0,6.29);x.stroke();
  }else if(kind==="book"){
    x.beginPath();x.moveTo(0,-84);x.quadraticCurveTo(-70,-112,-104,-84);
    x.lineTo(-104,84);x.quadraticCurveTo(-52,58,0,84);
    x.quadraticCurveTo(52,58,104,84);x.lineTo(104,-84);
    x.quadraticCurveTo(70,-112,0,-84);x.stroke();
    x.beginPath();x.moveTo(0,-84);x.lineTo(0,84);x.stroke();
  }else if(kind==="heart"){
    x.beginPath();x.moveTo(0,86);
    x.bezierCurveTo(-128,8,-84,-96,-28,-96);
    x.bezierCurveTo(-6,-96,0,-78,0,-62);
    x.bezierCurveTo(0,-78,6,-96,28,-96);
    x.bezierCurveTo(84,-96,128,8,0,86);x.stroke();
  }else if(kind==="sun"){ circ(54);
    for(let i=0;i<8;i++){const a=i*Math.PI/4+at*.6;
      x.beginPath();x.moveTo(Math.cos(a)*72,Math.sin(a)*72);
      x.lineTo(Math.cos(a)*104,Math.sin(a)*104);x.stroke();}
  }
  x.restore();
}

/* Optional voice layer (28 Dec 2026): pure PCM helpers, on-device only.
   Silence trim + light enhance + ducking mix into the SAME unified PCM
   that feeds Pro (AAC) and FFmpeg (WAV). No voice = music only. */
const VOICE_MAX_SEC = 30;
function capVoicePCM(ch, sr, maxSec){
  const max = Math.floor((maxSec || VOICE_MAX_SEC) * sr);
  return ch.length > max ? ch.slice(0, max) : ch;
}
function trimSilencePCM(ch, sr){
  if (!ch || !ch.length) return new Float32Array(0);
  const win = Math.max(1, Math.floor(sr * .02));
  let peak = 0;
  for (let i = 0; i < ch.length; i++) peak = Math.max(peak, Math.abs(ch[i]));
  if (!peak) return new Float32Array(0);
  const thr = Math.max(.008, peak * .07);
  const active = [];
  for (let s = 0; s < ch.length; s += win) {
    let sum = 0; const e = Math.min(ch.length, s + win);
    for (let i = s; i < e; i++) sum += ch[i] * ch[i];
    active.push(Math.sqrt(sum / Math.max(1, e - s)) > thr);
  }
  let first = active.indexOf(true), last = active.lastIndexOf(true);
  if (first < 0) return new Float32Array(0);
  const pad = Math.floor(sr * .12);
  const start = Math.max(0, first * win - pad);
  const end = Math.min(ch.length, (last + 1) * win + pad);
  /* compress long internal pauses (>0.9s) down to ~0.35s, light touch */
  const keepGap = Math.floor(sr * .35), maxGap = Math.floor(sr * .9);
  const out = []; let gapStart = -1;
  for (let i = start; i < end; i++) {
    const a = active[Math.floor(i / win)];
    if (!a && gapStart < 0) gapStart = i;
    if (a && gapStart >= 0) {
      const gap = i - gapStart;
      const from = gap > maxGap ? i - keepGap : gapStart;
      for (let j = from; j < i; j++) out.push(ch[j]);
      gapStart = -1;
    }
    if (a) out.push(ch[i]);
  }
  if (gapStart >= 0) for (let j = gapStart; j < end; j++) out.push(ch[j]);
  return Float32Array.from(out);
}
function enhanceVoicePCM(ch, sr){
  if (!ch || !ch.length) return new Float32Array(0);
  const out = new Float32Array(ch.length);
  const rc = 1 / (2 * Math.PI * 80), dt = 1 / sr, alpha = rc / (rc + dt);
  let y = 0, prev = 0, peak = 0, sum = 0;
  for (let i = 0; i < ch.length; i++) {
    y = alpha * (y + ch[i] - prev); prev = ch[i]; /* gentle highpass */
    let v = y;
    const a = Math.abs(v); /* soft compressor above -18dB-ish */
    if (a > .12) v = Math.sign(v) * (.12 + (a - .12) * .45);
    out[i] = v; peak = Math.max(peak, Math.abs(v)); sum += v * v;
  }
  const rms = Math.sqrt(sum / out.length) || 1;
  const gain = Math.min(.89 / Math.max(peak, 1e-6), .18 / rms, 16);
  for (let i = 0; i < out.length; i++)
    out[i] = Math.max(-.95, Math.min(.95, out[i] * gain));
  return out;
}
function mixVoiceMusicPCM(music, voice, sr, totalSec){
  const n = Math.floor(totalSec * sr);
  const out = new Float32Array(n);
  if (!voice || !voice.length) {
    for (let i = 0; i < n; i++) out[i] = music && music[i] || 0;
    return out;
  }
  const win = Math.max(1, Math.floor(sr * .03));
  let duck = 1;
  for (let i = 0; i < n; i++) {
    if (i % win === 0) {
      let sum = 0; const e = Math.min(voice.length, i + win);
      for (let j = i; j < e; j++) sum += voice[j] * voice[j];
      const rms = e > i ? Math.sqrt(sum / (e - i)) : 0;
      const target = rms > .02 ? .22 : 1; /* music dips while speaking */
      duck += (target - duck) * .55; /* smoothed, no pumping clicks */
    }
    const v = (music && music[i] || 0) * duck + (voice[i] || 0);
    out[i] = Math.max(-.98, Math.min(.98, v));
  }
  return out;
}
/* Split screen + audio-reactive zoom (28 Dec 2026): pure helpers.
   The pulse envelope is precomputed ONCE from the same unified PCM
   that feeds Pro (AAC) and FFmpeg (WAV), so preview and both engines
   breathe identically. Small cap, smoothed attack/release: no jitter,
   no shaking. Split is one optional toggle; off = exactly as before. */
function splitLayout(){
  return { splitY: 960, visualCy: 560, textY: 1420 };
}
function audioPulseEnvelope(ch, sr, hopSec){
  const hop = hopSec || .05;
  if (!ch || !ch.length || !(sr > 0)) return { hop, values: new Float32Array(0) };
  const win = Math.max(1, Math.floor(sr * hop));
  const n = Math.ceil(ch.length / win), rms = new Float32Array(n);
  for (let b = 0; b < n; b++) {
    let sum = 0; const e = Math.min(ch.length, (b + 1) * win);
    for (let i = b * win; i < e; i++) sum += ch[i] * ch[i];
    rms[b] = Math.sqrt(sum / Math.max(1, e - b * win));
  }
  const sorted = Float32Array.from(rms).sort();
  const ref = Math.max(sorted[Math.floor(sorted.length * .9)] || 0, 1e-6);
  const values = new Float32Array(n); let cur = 0;
  for (let b = 0; b < n; b++) {
    const target = Math.max(0, Math.min(1, rms[b] / ref));
    cur += (target - cur) * (target > cur ? .55 : .18); /* smooth, no jitter */
    values[b] = cur;
  }
  return { hop, values };
}
function pulseAt(env, t){
  if (!env || !env.values || !env.values.length || !(env.hop > 0)) return 0;
  const pos = Math.max(0, t) / env.hop;
  const i = Math.min(env.values.length - 1, Math.floor(pos));
  const j = Math.min(env.values.length - 1, i + 1);
  const f = Math.max(0, Math.min(1, pos - i));
  return Math.max(0, Math.min(1, env.values[i] * (1 - f) + env.values[j] * f));
}
function pulseScale(p){
  return 1 + .035 * Math.max(0, Math.min(1, p || 0)); /* cap +3.5% */
}
/*textgen-end*/
const textState = { style: "auto", split: false };
const voiceState = { pcm: null, sr: 44100, url: "", recording: false,
  stream: null, recorder: null, chunks: [], timer: null, started: 0 };
function textSeedRand(seed){
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function textWrap(x, text, maxW){
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = []; let line = [];
  for (const w of words) {
    const trial = line.concat(w).join(" ");
    if (line.length && x.measureText(trial).width > maxW) { lines.push(line); line = [w]; }
    else line.push(w);
  }
  if (line.length) lines.push(line);
  return lines.length ? lines : [[String(text || "")]];
}
function textDrawWords(x, lines, cx, cy, lh, base, hi, keyword, t, act){
  const space = x.measureText(" ").width;
  const total = lines.reduce((n, l) => n + l.length, 0) || 1;
  /* Interactive captions: the active word follows scene time word by
     word (RTL order = reading order here), coloured + slightly bigger.
     Static renders (t null: preview, thumbs, FFmpeg still) keep only
     the keyword highlight — no fake motion claimed there. */
  const activeIdx = t == null ? -1
    : Math.min(total - 1, Math.floor(Math.max(0, Math.min(1, t)) * total));
  let seen = 0;
  let y = cy - (lines.length - 1) * lh / 2;
  x.textAlign = "right"; x.textBaseline = "middle";
  for (const line of lines) {
    const widths = line.map(w => x.measureText(w).width);
    let px = cx + (widths.reduce((s, w) => s + w, 0) + space * (line.length - 1)) / 2;
    line.forEach((w, i) => {
      /* Kinetic typography: words land one by one in the first 45% of
         the scene with a soft pop; t>=1 is exactly the static look. */
      const at = total > 1 ? seen / total : 0;
      const isActive = seen === activeIdx;
      const local = t == null ? 1
        : Math.max(0, Math.min(1, (t - at * .45) / .18));
      seen++;
      if (local > 0) {
        const pop = easeOutBack(local) * (isActive ? 1.14 : 1);
        x.save();
        x.globalAlpha *= local;
        x.translate(px - widths[i] / 2, y + (1 - local) * 26);
        x.scale(pop, pop);
        x.fillStyle = isActive ? (act || hi)
          : keyword && w === keyword ? hi : base;
        x.fillText(w, widths[i] / 2, 0);
        if (isActive) { /* small underline, same active colour */
          x.globalAlpha *= .9;
          x.fillRect(-widths[i] / 2, lh * .34, widths[i], 6);
        }
        x.restore();
      }
      px -= widths[i] + space;
    });
    y += lh;
  }
}
/* Small lens/cloud brand mark at the top of every frame (owner order:
   logo only, no MADINDZ word, small, never distracting). ~64px on the
   1216x2160 canvas = 57 units here; centred under the progress bar
   (y=44) and above the explainer label pill (y=150). */
function drawBrandMark(x){
  const cx = 540, cy = 112;
  x.save(); x.globalAlpha = .88;
  const g = x.createLinearGradient(cx - 32, cy - 24, cx + 32, cy + 24);
  g.addColorStop(0, "#0b5ed7"); g.addColorStop(.55, "#7b4ddb");
  g.addColorStop(1, "#e2497f");
  x.fillStyle = g;
  x.beginPath(); x.arc(cx - 17, cy + 7, 15, 0, 6.29); x.fill();
  x.beginPath(); x.arc(cx, cy - 5, 20, 0, 6.29); x.fill();
  x.beginPath(); x.arc(cx + 18, cy + 8, 14, 0, 6.29); x.fill();
  x.beginPath();
  if (x.roundRect) x.roundRect(cx - 31, cy + 2, 62, 20, 10);
  else x.rect(cx - 31, cy + 2, 62, 20);
  x.fill();
  x.strokeStyle = "#ffffff"; x.lineWidth = 4;
  x.beginPath(); x.arc(cx, cy + 3, 11, 0, 6.29); x.stroke();
  x.fillStyle = "#ffffff";
  x.beginPath(); x.arc(cx, cy + 3, 4, 0, 6.29); x.fill();
  x.restore();
}
function drawBrandName(x, style){
  const name = brandIdentity.show ? cleanBrandName(brandIdentity.name) : "";
  if (!name) return;
  x.save();
  x.font = "700 34px system-ui,Arial,sans-serif";
  x.textAlign = "center"; x.textBaseline = "middle";
  const w = Math.min(760, x.measureText(name).width + 56);
  x.globalAlpha = .82;
  x.fillStyle = style === "manuscript"
    ? "rgba(90,58,20,.55)" : "rgba(8,16,38,.55)";
  x.beginPath();
  if (x.roundRect) x.roundRect(540 - w / 2, 1786, w, 58, 29);
  else x.rect(540 - w / 2, 1786, w, 58);
  x.fill();
  x.fillStyle = style === "manuscript" ? "#f7e8c8" : "#ffffff";
  x.fillText(name, 540, 1816);
  x.restore();
}
/* Poster eye-catch (owner order 28 Dec 2026): backlight halo, glowing
   smoke, light rays and rich trico-inspired layers (emerald / white /
   red) blended with the locked identity gradient — no club logos, no
   copied posters. One drawPosterFX inside drawTextScene, so preview,
   Pro and FFmpeg frames match exactly. Weak-phone budget: capped
   particles/smoke, radial gradients only, NO per-frame blur filter. */
/*poster-start*/
const POSTER_PARTICLE_CAP = 28, POSTER_SMOKE_CAP = 10;
function posterHook(sec, idx){
  if (idx !== 0) return .35;
  if (sec == null) return .8; /* static thumb/poster still catches eye */
  return Math.max(.3, Math.min(1, 1.25 - Math.max(0, sec) * .75));
}
function posterSmokePuffs(sec){
  const t = sec == null ? .35 : Math.max(0, sec), out = [];
  for (let i = 0; i < POSTER_SMOKE_CAP; i++) {
    const u = (i / POSTER_SMOKE_CAP + t * (.03 + (i % 4) * .008)) % 1;
    out.push({ x: 120 + ((i * 173) % 840) + Math.sin(t * .7 + i * 1.7) * 46,
      y: 1840 - u * 1560, r: 150 + (i % 5) * 52,
      a: .05 + .07 * Math.sin(u * Math.PI), c: i % 3 });
  }
  return out;
}
function drawPosterFX(x, style, idx, at, sec, split, word, fontFam, textY){
  const W = 1080, H = 1920, hook = posterHook(sec, idx);
  const light = style === "manuscript";
  const cy = split ? 540 : style === "explain" ? 760 : 800;
  x.save();
  if (!light) x.globalCompositeOperation = "lighter";
  /* Backlight: identity halo centre, emerald left, red right (trico
     layers), strongest in the first second, then a calm glow. */
  const halos = [[W / 2, cy, 640, "123,77,219", .20],
    [90, 420, 560, "10,150,90", .16], [990, 460, 560, "200,16,46", .15],
    [W / 2, 1760, 620, "11,94,215", .13]];
  for (const [hx, hy, hr, rgb, ha] of halos) {
    const g = x.createRadialGradient(hx, hy, 0, hx, hy, hr);
    const a = (light ? ha * .45 : ha) * (.55 + hook);
    g.addColorStop(0, "rgba(" + rgb + "," + a.toFixed(3) + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  /* Light rays fanning slowly from the halo, capped and cheap. */
  x.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + at * .22 + (sec || 0) * .05;
    x.strokeStyle = i % 3 === 0 ? "rgba(16,185,129,.55)"
      : i % 3 === 1 ? "rgba(255,255,255,.5)" : "rgba(226,73,127,.55)";
    x.globalAlpha = (light ? .035 : .05) + .075 * hook;
    x.lineWidth = 20;
    x.beginPath(); x.moveTo(W / 2, cy);
    x.lineTo(W / 2 + Math.cos(a) * 980, cy + Math.sin(a) * 980);
    x.stroke();
  }
  x.globalAlpha = 1;
  /* Glowing smoke: capped puffs drifting up, tinted trico/identity. */
  const tints = light ? ["176,122,46", "90,120,70", "154,52,18"]
    : ["16,185,129", "255,255,255", "226,73,127"];
  for (const p of posterSmokePuffs(sec)) {
    const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    const a = p.a * (light ? .6 : 1) * (.6 + hook * .8);
    g.addColorStop(0, "rgba(" + tints[p.c] + "," + a.toFixed(3) + ")");
    g.addColorStop(1, "rgba(" + tints[p.c] + ",0)");
    x.fillStyle = g;
    x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.29); x.fill();
  }
  x.restore();
  /* Readability plate behind captions: glow never eats the words. */
  x.save();
  const plate = x.createRadialGradient(W / 2, textY, 0, W / 2, textY, 560);
  plate.addColorStop(0, light ? "rgba(247,232,200,.34)"
    : "rgba(4,10,28,.42)");
  plate.addColorStop(1, "rgba(4,10,28,0)");
  x.fillStyle = plate; x.fillRect(0, textY - 560, W, 1120);
  x.restore();
  /* First-second hook word: huge, easeOutBack pop, then fades back so
     word-by-word captions stay the readable hero. */
  if (word && hook > .3) {
    const pop = easeOutBack(sec == null ? 1 : Math.min(1, sec * 2.4 + .15));
    x.save();
    x.translate(W / 2, split ? 500 : style === "explain" ? 700 : 420);
    x.scale(pop, pop);
    x.font = "900 158px " + fontFam;
    x.textAlign = "center"; x.textBaseline = "middle";
    x.globalAlpha = .10 + .5 * Math.max(0, hook - .3) / .7;
    x.strokeStyle = light ? "rgba(138,90,43,.8)" : "rgba(255,255,255,.85)";
    x.lineWidth = 3; if (x.strokeText) x.strokeText(word, 0, 0);
    x.fillStyle = light ? "rgba(58,36,16,.55)" : "rgba(255,255,255,.6)";
    x.fillText(word, 0, 0);
    x.restore();
  }
}
/*poster-end*/
function drawTextScene(canvas, scene, style, idx, anim, opts){
  const x = canvas.getContext("2d");
  const k = canvas.width / 1080;
  const at = anim ? Math.max(0, Math.min(1, anim.t)) : 1;
  x.save(); x.scale(k, k);
  if (anim) { /* slow continuous zoom, centred, no layout jump */
    const z = 1 + .12 * easeOutCubic(at); /* Ken Burns 1.0 -> 1.12 */
    x.translate(540 + (at - .5) * 26, 960); x.scale(z, z);
    x.translate(-540, -960);
  }
  const W = 1080, H = 1920, rnd = textSeedRand(1234 + idx * 777);
  const grad = x.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#0b5ed7"); grad.addColorStop(.55, "#7b4ddb");
  grad.addColorStop(1, "#e2497f");
  let base = "#ffffff", hi = "#ff7aa8", fontFam = "system-ui,'Segoe UI',Arial,sans-serif";
  let textY = 960, maxW = 880, sceneText = scene;
  const split = !!(opts && opts.split), lay = splitLayout();
  const pulse = anim && anim.pulse || 0;
  if (style === "manuscript") {
    const bg = x.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#f4e3bc"); bg.addColorStop(1, "#dfc088");
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(122,82,32,.16)";
    for (let i = 0; i < 900; i++) x.fillRect(rnd() * W, rnd() * H, 2.4, 2.4);
    x.strokeStyle = "#8a5a2b"; x.lineWidth = 6; x.strokeRect(56, 56, W - 112, H - 112);
    x.lineWidth = 2; x.strokeRect(84, 84, W - 168, H - 168);
    x.fillStyle = "#8a5a2b";
    for (const [cx, cy] of [[56,56],[W-56,56],[56,H-56],[W-56,H-56]]) {
      x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4);
      x.fillRect(-17, -17, 34, 34); x.restore();
    }
    base = "#3a2410"; hi = "#9a3412";
    fontFam = "Georgia,'Times New Roman',serif"; maxW = 800;
  } else if (style === "wave") {
    x.fillStyle = "#070d24"; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 56; i++) {
      const bx = 70 + i * (W - 140) / 55;
      const bh = (90 + Math.abs(Math.sin(i * .55 + idx + at * 9)) * 330 +
        Math.abs(Math.sin(i * .13 + at * 4)) * 120) * (1 + .18 * pulse);
      x.fillStyle = grad; x.globalAlpha = .5 + .5 * Math.abs(Math.sin(i * .4));
      const bw = 9;
      x.beginPath();
      const wcy = split ? 620 : 1280;
      if (x.roundRect) x.roundRect(bx - bw / 2, wcy - bh / 2, bw, bh, 5);
      else x.rect(bx - bw / 2, wcy - bh / 2, bw, bh);
      x.fill();
    }
    x.globalAlpha = 1; textY = 700;
  } else if (style === "info") {
    x.fillStyle = "#0a1128"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(255,255,255,.07)"; x.lineWidth = 1;
    for (let gx = 90; gx < W; gx += 90) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
    for (let gy = 90; gy < H; gy += 90) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    x.fillStyle = grad; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "800 " + (split ? 240 : 330) + "px " + fontFam;
    x.fillText("0" + (idx + 1), W / 2, split ? 380 : 520);
    textY = 1180;
  } else if (style === "explain") {
    /* ONE background for the whole video: same sky, same winding path.
       It scrolls (parallax hills/stars) and the traveller dot walks the
       path to the goal flag as global progress advances — scene changes
       never restart the world. Static renders use idx, Pro uses anim.g. */
    const prog = Math.max(0, Math.min(1,
      anim && anim.g != null ? anim.g : idx / 3));
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#081426"); sky.addColorStop(.6, "#141038");
    sky.addColorStop(1, "#2a0f2e");
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const srnd = textSeedRand(4242);
    for (let i = 0; i < 90; i++) {
      const sx = srnd() * W;
      const sy = (srnd() * H + prog * 260 * (0.4 + srnd())) % H;
      x.globalAlpha = .25 + srnd() * .55; x.fillStyle = "#ffffff";
      x.beginPath(); x.arc(sx, sy, 1.6 + srnd() * 2.6, 0, 6.29); x.fill();
    }
    x.globalAlpha = 1;
    for (const [baseY, amp, col, par] of
        [[1560, 90, "rgba(11,94,215,.20)", 140],
         [1720, 70, "rgba(123,77,219,.24)", 260]]) {
      x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
      for (let hx = 0; hx <= W; hx += 60)
        x.lineTo(hx, baseY + Math.sin((hx + prog * par) / 190) * amp);
      x.lineTo(W, H); x.closePath(); x.fill();
    }
    const P = [[300, 1820], [920, 1420], [170, 920], [700, 330]];
    const pathPt = u => {
      const v = 1 - u;
      return [v*v*v*P[0][0] + 3*v*v*u*P[1][0] + 3*v*u*u*P[2][0] + u*u*u*P[3][0],
              v*v*v*P[0][1] + 3*v*v*u*P[1][1] + 3*v*u*u*P[2][1] + u*u*u*P[3][1]];
    };
    x.lineCap = "round";
    for (const [wdt, col, dash] of [[26, "rgba(255,255,255,.14)", []],
                                    [7, grad, [2, 26]]]) {
      x.strokeStyle = col; x.lineWidth = wdt; x.setLineDash(dash);
      x.beginPath(); x.moveTo(P[0][0], P[0][1]);
      x.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]);
      x.stroke();
    }
    x.setLineDash([]);
    /* travelled part glows solid */
    x.strokeStyle = grad; x.lineWidth = 9; x.beginPath();
    for (let u = 0; u <= prog; u += .02) {
      const [px3, py3] = pathPt(u);
      if (u === 0) x.moveTo(px3, py3); else x.lineTo(px3, py3);
    }
    x.stroke();
    for (let m = 0; m < 4; m++) {
      const [mx, my] = pathPt(m / 3), done = prog >= m / 3 - .001;
      x.beginPath(); x.arc(mx, my, m === idx ? 46 : 36, 0, 6.29);
      x.fillStyle = done ? grad : "rgba(255,255,255,.14)"; x.fill();
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 3; x.stroke();
      x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = "800 38px " + fontFam; x.fillText(String(m + 1), mx, my + 2);
    }
    /* goal flag at the end of the same path */
    const [gx, gy] = pathPt(1);
    x.strokeStyle = "#ffffff"; x.lineWidth = 7;
    x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx, gy - 150); x.stroke();
    x.fillStyle = grad; x.beginPath();
    x.moveTo(gx, gy - 150); x.lineTo(gx - 118, gy - 112);
    x.lineTo(gx, gy - 74); x.closePath(); x.fill();
    const [tx, ty] = pathPt(prog);
    const pulse = 20 + 6 * Math.sin(at * 6.28);
    const glow = x.createRadialGradient(tx, ty, 0, tx, ty, 90);
    glow.addColorStop(0, "rgba(255,255,255,.95)");
    glow.addColorStop(.35, "rgba(226,73,127,.65)");
    glow.addColorStop(1, "rgba(226,73,127,0)");
    x.fillStyle = glow; x.beginPath(); x.arc(tx, ty, 90, 0, 6.29); x.fill();
    x.fillStyle = "#ffffff"; x.beginPath();
    x.arc(tx, ty, Math.max(12, pulse), 0, 6.29); x.fill();
    const nl = String(scene || "").indexOf("\n");
    const label = nl > 0 ? String(scene).slice(0, nl) : "";
    sceneText = nl > 0 ? String(scene).slice(nl + 1) : scene;
    if (label) {
      x.font = "800 52px " + fontFam;
      const lw = x.measureText(label).width + 84;
      x.fillStyle = grad; x.beginPath();
      if (x.roundRect) x.roundRect((W - lw) / 2, 150, lw, 96, 48);
      else x.rect((W - lw) / 2, 150, lw, 96);
      x.fill();
      x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText(label, W / 2, 200);
    }
    x.fillStyle = "rgba(8,16,38,.62)";
    x.strokeStyle = "rgba(255,255,255,.30)"; x.lineWidth = 2;
    x.beginPath();
    if (x.roundRect) x.roundRect(80, 1150, W - 160, 470, 44);
    else x.rect(80, 1150, W - 160, 470);
    x.fill(); x.stroke();
    textY = 1385; maxW = 800;
  } else { /* cards */
    x.fillStyle = "#0b1226"; x.fillRect(0, 0, W, H);
    const blobs = [[180, 320, "#0b5ed7"], [920, 620, "#7b4ddb"], [240, 1560, "#e2497f"]];
    blobs.forEach(([bx0, by, col], bi) => {
      const bx = bx0 + (at - .5) * (40 + bi * 46); /* parallax layers */
      const rg = x.createRadialGradient(bx, by, 0, bx, by, 520);
      rg.addColorStop(0, col + "aa"); rg.addColorStop(1, col + "00");
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
    });
    x.fillStyle = "rgba(255,255,255,.09)";
    x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 2;
    const cardY = split ? 1040 : 560, cardH = split ? 760 : 800;
    x.beginPath();
    if (x.roundRect) x.roundRect(90, cardY, W - 180, cardH, 48);
    else x.rect(90, cardY, W - 180, cardH);
    x.fill(); x.stroke();
    x.fillStyle = grad; x.fillRect(90, cardY, W - 180, 10);
    maxW = 780;
  }
  drawPosterFX(x, style, idx, at, anim ? anim.sec : null, split,
    String(sceneText || "").trim().split(/\s+/)[0] || "", fontFam,
    split ? lay.textY : textY);
  if (split) {
    /* Elegant divider: gradient line + small diamond, no clutter.
       Upper half = animated visuals, lower = text/captions. */
    textY = lay.textY;
    x.save();
    x.fillStyle = grad; x.globalAlpha = .9;
    x.beginPath();
    if (x.roundRect) x.roundRect(90, lay.splitY - 3, W - 180, 6, 3);
    else x.rect(90, lay.splitY - 3, W - 180, 6);
    x.fill();
    x.translate(W / 2, lay.splitY); x.rotate(Math.PI / 4);
    x.fillRect(-13, -13, 26, 26);
    x.restore();
  }
  let px = 88, lines = [];
  while (px > 40) {
    x.font = "800 " + px + "px " + fontFam;
    lines = textWrap(x, sceneText, maxW);
    if (lines.length <= 5) break;
    px -= 8;
  }
  textDrawWords(x, lines, W / 2, textY, px * 1.45, base, hi,
    textKeyword(sceneText), anim ? at : null,
    style === "manuscript" ? "#b91c1c" : "#ffd166");
  drawKeywordVisual(x, visualAt(sceneText, anim ? at : .5), anim ? at : .5,
    style, grad, W / 2, split ? lay.visualCy : style === "explain" ? 985 : 330,
    pulse);
  if (anim && idx === (anim.n || 3) - 1 && at > .62) {
    /* Ending: clear CTA + identity, fades in with easing. */
    const cta = (opts && opts.cta) || "شاركه مع من يحتاج إليه";
    x.save(); x.globalAlpha = easeOutCubic((at - .62) / .3);
    x.font = "800 46px " + fontFam; x.textAlign = "center";
    x.textBaseline = "middle";
    const cw = Math.min(840, x.measureText(cta).width + 90);
    x.fillStyle = grad; x.beginPath();
    if (x.roundRect) x.roundRect(W / 2 - cw / 2, 1648, cw, 92, 46);
    else x.rect(W / 2 - cw / 2, 1648, cw, 92);
    x.fill(); x.fillStyle = "#ffffff"; x.fillText(cta, W / 2, 1696);
    x.restore();
  }
  drawBrandMark(x);
  if (!opts || !opts.noBrand) drawBrandName(x, style);
  if (anim) {
    /* Light particles drifting up + smart top progress (scene ticks). */
    const prnd = textSeedRand(9871 + idx * 131);
    for (let i = 0; i < POSTER_PARTICLE_CAP; i++) {
      const px2 = prnd() * W, speed = .25 + prnd() * .75;
      const py2 = (prnd() * H - at * H * speed) % H;
      const r = 2 + prnd() * 5;
      x.globalAlpha = .12 + .3 * Math.abs(Math.sin(at * 6.28 + i));
      x.fillStyle = style === "manuscript" ? "#b07a2e" : "#ffffff";
      x.beginPath(); x.arc(px2, py2 < 0 ? py2 + H : py2, r, 0, 6.29); x.fill();
    }
    x.globalAlpha = 1;
    const g = Math.max(0, Math.min(1, anim.g == null ? at : anim.g));
    x.fillStyle = style === "manuscript"
      ? "rgba(122,82,32,.25)" : "rgba(255,255,255,.22)";
    x.fillRect(64, 44, W - 128, 9);
    x.fillStyle = grad;
    x.fillRect(64, 44, (W - 128) * g, 9);
    for (let i = 1; i < (anim.n || 3); i++) {
      x.fillStyle = style === "manuscript" ? "#f4e3bc" : "#0b1226";
      x.fillRect(64 + (W - 128) * i / (anim.n || 3) - 2, 42, 4, 13);
    }
  }
  x.restore();
}
/* Unified renderer: ONE drawFrame(t) for preview, Pro and FFmpeg.
   Only compression differs — same frames, same motion, same captions. */
function drawFrame(canvas, blend, scenes, style, t, totalDur, dur, td, opts){
  const start = i => i * (dur - td);
  let idx = 0;
  while (idx < scenes.length - 1 && t >= start(idx + 1)) idx++;
  const local = Math.max(0, Math.min(1, (t - start(idx)) / dur));
  const pulse = pulseAt(opts && opts.pulse, t);
  drawTextScene(canvas, scenes[idx], style, idx,
    { t: local, sec: t, g: totalDur ? t / totalDur : 0, n: scenes.length, pulse }, opts);
  const nextAt = idx < scenes.length - 1 ? start(idx + 1) : Infinity;
  if (blend && style !== "explain" && idx < scenes.length - 1 &&
      t >= nextAt - td) { /* 0.3s crossfade into next scene */
    const a = easeOutCubic((t - (nextAt - td)) / td);
    drawTextScene(blend, scenes[idx + 1], style, idx + 1,
      { t: 0, sec: t, g: totalDur ? t / totalDur : 0, n: scenes.length, pulse }, opts);
    const bx = canvas.getContext("2d");
    bx.save(); bx.globalAlpha = a; bx.drawImage(blend, 0, 0); bx.restore();
  }
  return idx;
}
async function textSceneJPEG(scene, style, idx){
  const c = document.createElement("canvas"); c.width = 1216; c.height = 2160;
  drawTextScene(c, scene, style, idx);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.9));
  if (!blob) throw new Error("canvas jpeg");
  return new Uint8Array(await blob.arrayBuffer());
}
/* Music composed mathematically: soft chord pad + pentatonic plucks +
   a filtered-noise whoosh at each scene change. No audio files. */
async function textMusicRender(style, totalDur, sceneDur){
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OC) return null;
  const sr = 44100, ctx = new OC(1, Math.ceil(sr * totalDur), sr);
  const master = ctx.createGain(); master.gain.value = .8;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
  lp.frequency.value = 800; lp.Q.value = .4; /* warm, no harshness */
  const comp = ctx.createDynamicsCompressor();
  master.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
  const roots = { manuscript: 196, cards: 220, wave: 174.61, info: 261.63, explain: 233.08 };
  const root = roots[style] || 220;
  const chords = [[1, 1.189, 1.498], [0.891, 1.122, 1.335],
    [1.122, 1.335, 1.682], [0.749, 0.944, 1.122]];
  for (let s = 0; s * sceneDur < totalDur; s++) {
    const t0 = s * sceneDur, chord = chords[s % chords.length];
    for (const ratio of chord) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = root * ratio / 2; /* warm low */
      /* ADSR envelope: soft attack/decay, no clicks */
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(.055, t0 + .45);
      g.gain.exponentialRampToValueAtTime(.038, t0 + 1.1);
      g.gain.setValueAtTime(.038, Math.max(t0 + 1.1, t0 + sceneDur - .55));
      g.gain.linearRampToValueAtTime(0, t0 + sceneDur);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t0 + sceneDur + .05);
    }
    if (s > 0) { /* whoosh */
      const len = Math.floor(sr * .35), buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(400, t0 - .15);
      bp.frequency.exponentialRampToValueAtTime(2400, t0 + .2);
      const g = ctx.createGain(); g.gain.value = .07;
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(t0 - .15);
    }
  }
  const scale = [1, 1.122, 1.26, 1.498, 1.682, 2];
  for (let t = .25, i = 0; t < totalDur - .3; t += .5, i++) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = root * scale[(i * 2 + (i % 3)) % scale.length];
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.045, t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + .45);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + .5);
  }
  for (let s = 1; s * sceneDur < totalDur; s++) { /* soft check click */
    const t0 = s * sceneDur, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(880, t0);
    o.frequency.exponentialRampToValueAtTime(660, t0 + .09);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(.035, t0 + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + .12);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + .14);
  }
  const rendered = await ctx.startRendering();
  return { sr, ch: rendered.getChannelData(0) };
}
/* ONE unified PCM for both engines: generated music, ducked under the
   optional recorded voice when present. No voice = music only. */
async function textAudioPCM(style, totalDur, sceneDur){
  const music = await textMusicRender(style, totalDur, sceneDur);
  if (!music) return null;
  const voice = voiceState.pcm && voiceState.pcm.length
    ? voiceState.pcm : null;
  if (!voice) return { sr: music.sr, ch: music.ch, voice: false };
  return { sr: music.sr, voice: true,
    ch: mixVoiceMusicPCM(music.ch, voice, music.sr, totalDur) };
}
function pcmToWAV(sr, ch){
  const n = ch.length;
  const wav = new DataView(new ArrayBuffer(44 + n * 2));
  const wstr = (off, s) => { for (let i = 0; i < s.length; i++) wav.setUint8(off + i, s.charCodeAt(i)); };
  wstr(0, "RIFF"); wav.setUint32(4, 36 + n * 2, true); wstr(8, "WAVEfmt ");
  wav.setUint32(16, 16, true); wav.setUint16(20, 1, true);
  wav.setUint16(22, 1, true); wav.setUint32(24, sr, true);
  wav.setUint32(28, sr * 2, true); wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true); wstr(36, "data");
  wav.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, ch[i]));
    wav.setInt16(44 + i * 2, v * 32767, true);
  }
  return new Uint8Array(wav.buffer);
}
async function textMusicWAV(style, totalDur, sceneDur){
  const audio = await textAudioPCM(style, totalDur, sceneDur);
  return audio ? pcmToWAV(audio.sr, audio.ch) : null;
}
/* Handoff scenes, once applied, are the source of truth for preview
   and export (lightly editable in 3 short fields). Editing the main
   sentence by hand clears them — the newest words win, no stale mix. */
const handoffState = { hook: "", scenes: null, cta: "", autostart: false };
function currentScenes(prompt, style){
  if (handoffState.scenes) {
    const edited = [1, 2, 3].map(i => $("scene" + i).value.trim());
    if (edited.every(Boolean)) return edited;
  }
  return style === "explain" ? textExplainScenes(prompt) : textScenes(prompt);
}
function applyHandoff(d){
  const clean = cleanStudioHandoff(d);
  if (!clean) return false;
  handoffState.hook = clean.hook;
  handoffState.scenes = clean.scenes;
  handoffState.cta = clean.cta || "";
  handoffState.autostart = clean.autostart === true;
  $("hookText").textContent = clean.hook;
  $("hookCard").hidden = false;
  clean.scenes.forEach((sc, i) => { $("scene" + (i + 1)).value = sc; });
  $("sceneFields").hidden = false;
  $("textPrompt").value = clean.scenes
    .map(sc => sc.includes("\n") ? sc.split("\n").slice(1).join(" ") : sc)
    .join("، ").slice(0, 300);
  if (clean.style) {
    textState.style = clean.style;
    document.querySelectorAll("[data-text-style]").forEach(o => {
      const on = o.dataset.textStyle === clean.style;
      o.classList.toggle("selected", on);
      o.setAttribute("aria-pressed", String(on));
    });
  }
  textPreviewDraw();
  status(mdzPick("وصل السيناريو ✓ العنوان والمشاهد جاهزين، اضغط «اصنع الفيديو».",
    "Scénario reçu ✓ titre et scènes prêts, touche « Créer la vidéo ».",
    "Scenario received ✓ hook and scenes ready, tap “Create video”."));
  return true;
}
function frameOpts(pulseEnv){
  return { cta: handoffState.cta || "", split: textState.split,
    pulse: pulseEnv || null };
}
/* Preview pulse: same unified PCM, computed once per style/duration/
   voice (debounced while typing), then the preview breathes exactly
   like the export. Until it lands the pulse is honestly 0. */
let previewPulse = { key: "", env: null, timer: 0 };
function schedulePreviewPulse(style, totalDur, dur){
  const key = style + "|" + totalDur.toFixed(2) + "|" +
    (voiceState.pcm ? voiceState.pcm.length : 0);
  if (previewPulse.key === key) return;
  previewPulse.key = key;
  clearTimeout(previewPulse.timer);
  previewPulse.timer = setTimeout(async () => {
    try {
      const a = await textAudioPCM(style, totalDur + .5, dur);
      if (previewPulse.key !== key) return;
      previewPulse.env = a ? audioPulseEnvelope(a.ch, a.sr) : null;
      textPreviewDraw();
    } catch (e) { /* pulse stays 0, preview unchanged */ }
  }, 500);
}
let previewBlend = null, previewRaf = 0, previewT0 = 0;
function textPreviewDraw(){
  const cv = $("textPreview"); if (!cv) return;
  const prompt = $("textPrompt").value.trim() ||
    "حكمة جزائرية عن الصبر والنجاح";
  const style = textState.style === "auto"
    ? textStyleFromPrompt(prompt) : textState.style;
  const scenes = currentScenes(prompt, style);
  const dur = 3.5, td = 0.3;
  const totalDur = dur * scenes.length - td * (scenes.length - 1);
  schedulePreviewPulse(style, totalDur, dur);
  if (!previewBlend) { previewBlend = document.createElement("canvas");
    previewBlend.width = cv.width; previewBlend.height = cv.height; }
  /* Live preview = same unified drawFrame, looping, paused when the
     page is hidden or a render is running (battery honesty). */
  cancelAnimationFrame(previewRaf); previewT0 = performance.now();
  const tick = now => {
    if (document.hidden || running) { previewRaf = 0; return; }
    const t = ((now - previewT0) / 1000) % (totalDur + .6);
    drawFrame(cv, previewBlend, scenes, style,
      Math.min(t, totalDur - .01), totalDur, dur, td,
      frameOpts(previewPulse.env));
    previewRaf = requestAnimationFrame(tick);
  };
  drawFrame(cv, previewBlend, scenes, style, .4, totalDur, dur, td,
    frameOpts(previewPulse.env));
  previewRaf = requestAnimationFrame(tick);
}
/* Style thumbnails: tiny canvases drawn by the same drawTextScene —
   a real miniature of the result, no external images, drawn once. */
function drawStyleThumbs(){
  const sample = { manuscript: "حكمة عن الصبر", cards: "عرضك يبان هنا",
    wave: "نصيحة تهدّي البال", info: "نقاط واضحة 01",
    explain: "الهدف \nتوصل ببساطة" };
  document.querySelectorAll("[data-thumb]").forEach(cv => {
    try { drawTextScene(cv, sample[cv.dataset.thumb] || "جملتك هنا",
      cv.dataset.thumb, 0, null, { noBrand: true }); } catch (e) {}
  });
}
document.querySelectorAll("[data-text-style]").forEach(b => b.onclick = () => {
  textState.style = b.dataset.textStyle;
  document.querySelectorAll("[data-text-style]").forEach(o => {
    const on = o === b;
    o.classList.toggle("selected", on);
    o.setAttribute("aria-pressed", String(on));
  });
  textPreviewDraw();
});
if ($("splitBtn")) $("splitBtn").onclick = () => {
  textState.split = !textState.split;
  $("splitBtn").classList.toggle("selected", textState.split);
  $("splitBtn").setAttribute("aria-pressed", String(textState.split));
  textPreviewDraw();
};
if ($("textPrompt")) $("textPrompt").addEventListener("input", () => {
  if (handoffState.scenes) {
    handoffState.scenes = null; handoffState.hook = "";
    $("hookCard").hidden = true; $("sceneFields").hidden = true;
  }
  textPreviewDraw();
});
[1, 2, 3].forEach(i => {
  const el = $("scene" + i);
  if (el) el.addEventListener("input", textPreviewDraw);
});
/* Ready hooks (Viral Hooks بالدارجة): one tap fills a strong Darija
   sentence and the live preview starts at once. Moral/advice/riddle
   only — no invented facts, no fake numbers. User edits freely. */
/*hooks-start*/
const HOOK_TEXTS = {
  story: "قصة عبرة: راجل تعب سنين وما شافش نتيجة، بصح ما حبسش. نهار وصل، فهم بلي الصبر ما كانش وقت ضايع، كان هو الطريق. العبرة: كمّل، راك أقرب مما تظن",
  wow: "معلومة تصدمك: أغلب الناس تحبس قبل خطوة وحدة من الهدف، ماشي لأنها ما تقدرش، بصح لأنها تعبت في الطريق. الخطوة الجاية تقدر تبدّل كلش، ما تحبسش درك",
  biz: "نصيحة للمشاريع: ما تبيعش المنتج، بيع النتيجة لي يحس بيها الزبون. صوّر مليح، اكتب بالدارجة، ورد بسرعة. الثقة تجيب الزبون، والجودة تخليه يرجع",
  riddle: "لغز سريع: عندي مدن بلا ديار، وغابات بلا شجر، وأنهار بلا ماء. شكون أنا؟ فكّر مليح قبل ما تجاوب… الجواب: الخريطة",
};
function hookText(key){
  return Object.prototype.hasOwnProperty.call(HOOK_TEXTS, key)
    ? HOOK_TEXTS[key] : "";
}
/*hooks-end*/
document.querySelectorAll("[data-hook]").forEach(b => b.onclick = () => {
  const text = hookText(b.dataset.hook);
  if (!text) return;
  const promptEl = $("textPrompt");
  promptEl.value = text;
  document.querySelectorAll("[data-hook]").forEach(o => {
    const on = o === b;
    o.classList.toggle("selected", on);
    o.setAttribute("aria-pressed", String(on));
  });
  /* Same path as typing by hand: clears any stale handoff scenes and
     restarts the live preview immediately. */
  promptEl.dispatchEvent(new Event("input", { bubbles: true }));
  promptEl.scrollIntoView({ block: "center", behavior: "smooth" });
});
/* Saved identity wiring: device-only, sanitised on every keystroke. */
{
  const saved = loadBrandIdentity(localStorage);
  brandIdentity.name = saved.name; brandIdentity.show = saved.show;
  const nameEl = $("brandName"), showEl = $("brandShow");
  if (nameEl) nameEl.value = saved.name;
  if (showEl) showEl.checked = saved.show;
  const syncBrand = () => {
    const clean = saveBrandIdentity(localStorage,
      nameEl ? nameEl.value : "", showEl ? showEl.checked : true);
    brandIdentity.name = clean.name; brandIdentity.show = clean.show;
    textPreviewDraw();
  };
  if (nameEl) nameEl.addEventListener("input", syncBrand);
  if (showEl) showEl.addEventListener("change", syncBrand);
  const clearEl = $("brandClear");
  if (clearEl) clearEl.onclick = () => {
    const clean = clearBrandIdentity(localStorage);
    brandIdentity.name = clean.name; brandIdentity.show = clean.show;
    if (nameEl) nameEl.value = "";
    if (showEl) showEl.checked = true;
    textPreviewDraw();
    status(mdzPick("تمسحت الهوية من جهازك.",
      "Identité effacée de ton appareil.", "Identity cleared from your device."));
  };
}
/* ===== Pro engine: WebCodecs hardware encode + own MP4 muxer =====
   Frames are drawn and encoded faster than real time (no MediaRecorder,
   no waiting the video duration). No external muxer library: the boxes
   below are ours, pure and unit-tested. Any failure anywhere in this
   path falls back to the FFmpeg plan compiler — never a dead end. */
/*promux-start*/
function mp4Box(type, ...parts){
  let size = 8;
  for (const p of parts) size += p.length;
  const out = new Uint8Array(size), dv = new DataView(out.buffer);
  dv.setUint32(0, size);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  let off = 8;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}
function mp4U8(...vals){ return new Uint8Array(vals); }
function mp4U16(v){ const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, v); return b; }
function mp4U32(v){ const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, v >>> 0); return b; }
function mp4FullBox(type, version, flags, ...parts){
  return mp4Box(type, mp4U8(version, (flags >> 16) & 255,
    (flags >> 8) & 255, flags & 255), ...parts);
}
function mp4Stts(samples){
  const runs = [];
  for (const s of samples) {
    const last = runs[runs.length - 1];
    if (last && last[1] === s.duration) last[0]++;
    else runs.push([1, s.duration]);
  }
  const parts = [mp4U32(runs.length)];
  for (const [count, delta] of runs) parts.push(mp4U32(count), mp4U32(delta));
  return mp4FullBox("stts", 0, 0, ...parts);
}
function mp4Track(track, chunkOffset){
  const dur = track.samples.reduce((n, s) => n + s.duration, 0);
  const movieDur = Math.round(dur * 1000 / track.timescale);
  const isVideo = track.kind === "video";
  const tkhd = mp4FullBox("tkhd", 0, 3,
    mp4U32(0), mp4U32(0), mp4U32(track.id), mp4U32(0), mp4U32(movieDur),
    mp4U32(0), mp4U32(0), mp4U16(0), mp4U16(0),
    mp4U16(isVideo ? 0 : 0x0100), mp4U16(0),
    mp4U32(0x00010000), mp4U32(0), mp4U32(0),
    mp4U32(0), mp4U32(0x00010000), mp4U32(0),
    mp4U32(0), mp4U32(0), mp4U32(0x40000000),
    mp4U32(isVideo ? track.width << 16 : 0),
    mp4U32(isVideo ? track.height << 16 : 0));
  const mdhd = mp4FullBox("mdhd", 0, 0,
    mp4U32(0), mp4U32(0), mp4U32(track.timescale), mp4U32(dur),
    mp4U16(0x55c4), mp4U16(0));
  const hdlr = mp4FullBox("hdlr", 0, 0, mp4U32(0),
    mp4U8(...[...(isVideo ? "vide" : "soun")].map(c => c.charCodeAt(0))),
    mp4U32(0), mp4U32(0), mp4U32(0),
    mp4U8(...[...(isVideo ? "VideoHandler" : "SoundHandler")]
      .map(c => c.charCodeAt(0)), 0));
  const mediaHeader = isVideo
    ? mp4FullBox("vmhd", 0, 1, mp4U16(0), mp4U16(0), mp4U16(0), mp4U16(0))
    : mp4FullBox("smhd", 0, 0, mp4U16(0), mp4U16(0));
  const dinf = mp4Box("dinf", mp4Box("dref",
    mp4U8(0, 0, 0, 0), mp4U32(1), mp4FullBox("url ", 0, 1)));
  let entry;
  if (isVideo) {
    entry = mp4Box("avc1",
      mp4U8(0,0,0,0,0,0, 0,1), mp4U16(0), mp4U16(0),
      mp4U32(0), mp4U32(0), mp4U32(0),
      mp4U16(track.width), mp4U16(track.height),
      mp4U32(0x00480000), mp4U32(0x00480000), mp4U32(0), mp4U16(1),
      mp4U8(0, ...new Array(31).fill(0)),
      mp4U16(0x18), mp4U16(0xffff),
      mp4Box("avcC", track.description));
  } else {
    entry = mp4Box("mp4a",
      mp4U8(0,0,0,0,0,0, 0,1), mp4U32(0), mp4U32(0),
      mp4U16(track.channels), mp4U16(16), mp4U16(0), mp4U16(0),
      mp4U32(track.sampleRate << 16),
      mp4Box("esds", track.description));
  }
  const stblParts = [
    mp4FullBox("stsd", 0, 0, mp4U32(1), entry),
    mp4Stts(track.samples),
  ];
  const keys = track.samples
    .map((s, i) => s.key ? i + 1 : 0).filter(Boolean);
  if (isVideo && keys.length && keys.length < track.samples.length)
    stblParts.push(mp4FullBox("stss", 0, 0, mp4U32(keys.length),
      ...keys.map(mp4U32)));
  stblParts.push(
    mp4FullBox("stsc", 0, 0, mp4U32(1), mp4U32(1),
      mp4U32(track.samples.length), mp4U32(1)),
    mp4FullBox("stsz", 0, 0, mp4U32(0), mp4U32(track.samples.length),
      ...track.samples.map(s => mp4U32(s.data.length))),
    mp4FullBox("stco", 0, 0, mp4U32(1), mp4U32(chunkOffset)));
  const minf = mp4Box("minf", mediaHeader, dinf, mp4Box("stbl", ...stblParts));
  return mp4Box("trak", tkhd, mp4Box("mdia", mdhd, hdlr, minf));
}
function mp4Esds(asc){
  /* esds wrapping the AudioSpecificConfig from the encoder (or ours). */
  const decSpecific = mp4U8(0x05, asc.length, ...asc);
  const decConfig = mp4U8(0x04, 13 + decSpecific.length,
    0x40, 0x15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...decSpecific);
  const slConfig = mp4U8(0x06, 1, 0x02);
  const es = mp4U8(0x03, 3 + decConfig.length + slConfig.length,
    0, 2, 0, ...decConfig, ...slConfig);
  return mp4U8(0, 0, 0, 0, ...es);
}
function muxMP4(video, audio){
  const ftyp = mp4Box("ftyp",
    mp4U8(...[..."isom"].map(c => c.charCodeAt(0))), mp4U32(512),
    mp4U8(...[..."isomiso2avc1mp41"].map(c => c.charCodeAt(0))));
  const tracks = audio && audio.samples.length ? [video, audio] : [video];
  const movieDur = Math.max(...tracks.map(t =>
    t.samples.reduce((n, s) => n + s.duration, 0) * 1000 / t.timescale));
  const mvhd = mp4FullBox("mvhd", 0, 0,
    mp4U32(0), mp4U32(0), mp4U32(1000), mp4U32(Math.round(movieDur)),
    mp4U32(0x00010000), mp4U16(0x0100), mp4U16(0),
    mp4U32(0), mp4U32(0),
    mp4U32(0x00010000), mp4U32(0), mp4U32(0),
    mp4U32(0), mp4U32(0x00010000), mp4U32(0),
    mp4U32(0), mp4U32(0), mp4U32(0x40000000),
    mp4U32(0), mp4U32(0), mp4U32(0), mp4U32(0), mp4U32(0), mp4U32(0),
    mp4U32(tracks.length + 1));
  /* Two passes: moov size is offset-independent (32-bit stco), so measure
     once, then rebuild with real chunk offsets. moov before mdat =
     faststart, plays while downloading. */
  const build = offsets => mp4Box("moov", mvhd,
    ...tracks.map((t, i) => mp4Track(t, offsets[i])));
  const moovSize = build(tracks.map(() => 0)).length;
  const offsets = [];
  let cursor = ftyp.length + moovSize + 8;
  for (const t of tracks) {
    offsets.push(cursor);
    cursor += t.samples.reduce((n, s) => n + s.data.length, 0);
  }
  const moov = build(offsets);
  const mdatSize = cursor - (ftyp.length + moov.length);
  const out = new Uint8Array(ftyp.length + moov.length + mdatSize);
  out.set(ftyp, 0); out.set(moov, ftyp.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(ftyp.length + moov.length, mdatSize);
  out.set(mp4U8(..."mdat".split("").map(c => c.charCodeAt(0))),
    ftyp.length + moov.length + 4);
  tracks.forEach((t, i) => {
    let off = offsets[i];
    for (const s of t.samples) { out.set(s.data, off); off += s.data.length; }
  });
  return out;
}
/*promux-end*/
async function proEncodeTextVideo(scenes, style, dur, td, totalDur, lite){
  if (!window.VideoEncoder || !window.VideoFrame)
    throw new Error("webcodecs-missing");
  const W = lite ? 720 : 1080, H = lite ? 1280 : 1920, FPS = 30;
  const codecs = lite
    ? ["avc1.64001f", "avc1.4d401f", "avc1.42001f"]
    : ["avc1.640028", "avc1.4d4028", "avc1.64001f"];
  let vcfg = null;
  for (const codec of codecs) {
    const cfg = { codec, width: W, height: H, bitrate: lite ? 3500000 : 7000000,
      framerate: FPS, latencyMode: "quality",
      avc: { format: "avc" },
      colorSpace: { primaries: "bt709", transfer: "bt709",
        matrix: "bt709", fullRange: false } };
    try {
      const sup = await VideoEncoder.isConfigSupported(cfg);
      if (sup && sup.supported) { vcfg = sup.config; break; }
    } catch (e) { /* try next codec */ }
  }
  if (!vcfg) throw new Error("webcodecs-avc-unsupported");
  const vSamples = [];
  let vDesc = null, vError = null;
  const venc = new VideoEncoder({
    output: (chunk, meta) => {
      if (meta && meta.decoderConfig && meta.decoderConfig.description)
        vDesc = new Uint8Array(meta.decoderConfig.description);
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      vSamples.push({ data, key: chunk.type === "key",
        duration: Math.round(90000 / FPS) });
    },
    error: e => { vError = e; },
  });
  venc.configure(vcfg);
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const blend = document.createElement("canvas");
  blend.width = W; blend.height = H;
  /* Unified PCM first: its pulse envelope drives the frames, then the
     same PCM is AAC-encoded — preview/Pro/FFmpeg breathe identically. */
  let music = null, musicVoice = false;
  try {
    music = await textAudioPCM(style, totalDur + .5, dur);
    musicVoice = !!(music && music.voice);
  } catch (e) { log("pro music render skipped: " + (e && e.message || e)); }
  const pulseEnv = music ? audioPulseEnvelope(music.ch, music.sr) : null;
  const frames = Math.round(totalDur * FPS);
  const sceneStart = i => i * (dur - td);
  for (let f = 0; f < frames; f++) {
    if (cancelled) { try { venc.close(); } catch (e) {} throw new Error("cancelled"); }
    if (vError) throw vError;
    const t = f / FPS;
    drawFrame(canvas, blend, scenes, style, t, totalDur, dur, td,
      frameOpts(pulseEnv));
    const frame = new VideoFrame(canvas, {
      timestamp: Math.round(f * 1000000 / FPS),
      duration: Math.round(1000000 / FPS),
      colorSpace: { primaries: "bt709", transfer: "bt709",
        matrix: "bt709", fullRange: false } });
    venc.encode(frame, { keyFrame: f % 90 === 0 });
    frame.close();
    if (f % 15 === 0) {
      logProgress(mdzPick("معالجة سريعة… إطارات",
        "Traitement rapide… images", "Fast processing… frames"),
        Math.round(progressPct(f, frames) * .85));
      while (venc.encodeQueueSize > 8 && !vError)
        await new Promise(r => setTimeout(r, 4));
    }
  }
  await venc.flush();
  venc.close();
  if (vError) throw vError;
  if (!vSamples.length || !vDesc) throw new Error("webcodecs-empty");
  /* Generated music through WebAudio -> AAC when supported; silent MP4
     is still a win, FFmpeg remains the fallback for everything else. */
  let audio = null;
  try {
    if (!window.AudioEncoder || !window.AudioData)
      throw new Error("webcodecs-audio-missing");
    if (!music) throw new Error("music-null");
    const acfg = { codec: "mp4a.40.2", sampleRate: music.sr,
      numberOfChannels: 2, bitrate: 128000 };
    const sup = await AudioEncoder.isConfigSupported(acfg);
    if (!sup || !sup.supported) throw new Error("aac-unsupported");
    const aSamples = [];
    let aDesc = null, aError = null;
    const aenc = new AudioEncoder({
      output: (chunk, meta) => {
        if (meta && meta.decoderConfig && meta.decoderConfig.description)
          aDesc = new Uint8Array(meta.decoderConfig.description);
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        aSamples.push({ data, key: true,
          duration: Math.max(1, Math.round(
            (chunk.duration || 1024 * 1000000 / music.sr) *
            music.sr / 1000000)) });
      },
      error: e => { aError = e; },
    });
    aenc.configure(sup.config);
    const total = Math.floor(totalDur * music.sr);
    for (let off = 0; off < total; off += 1024) {
      const n = Math.min(1024, total - off);
      const planar = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        planar[i] = music.ch[off + i] || 0;
        planar[n + i] = music.ch[off + i] || 0;
      }
      const ad = new AudioData({ format: "f32-planar",
        sampleRate: music.sr, numberOfFrames: n, numberOfChannels: 2,
        timestamp: Math.round(off * 1000000 / music.sr), data: planar });
      aenc.encode(ad);
      ad.close();
      if (off % (1024 * 24) === 0)
        logProgress(mdzPick("راني نولّد الموسيقى…",
          "Musique générée…", "Generating music…"),
          85 + Math.round(progressPct(off, total) * .1));
      if (aenc.encodeQueueSize > 16)
        await new Promise(r => setTimeout(r, 2));
    }
    await aenc.flush();
    aenc.close();
    if (aError) throw aError;
    if (aSamples.length)
      audio = { kind: "audio", id: 2, timescale: music.sr,
        sampleRate: music.sr, channels: 2, samples: aSamples,
        description: mp4Esds(aDesc && aDesc.length ? aDesc
          : new Uint8Array([0x12, 0x10])) };
  } catch (e) {
    log("pro audio skipped: " + (e && e.message || e));
    audio = null;
  }
  logProgress(mdzPick("راني نجمع الفيديو…",
    "Assemblage de la vidéo…", "Assembling the video…"), 97);
  const bytes = muxMP4(
    { kind: "video", id: 1, timescale: 90000, width: W, height: H,
      samples: vSamples, description: vDesc }, audio);
  return { bytes, width: W, height: H, music: !!audio,
    voice: !!(audio && musicVoice) };
}

/* FFmpeg path: same unified frames, only compression differs.
   Frames render in a Web Worker + OffscreenCanvas when supported;
   any failure falls back to the main thread honestly (log says so). */
async function renderFramesMain(scenes, style, dur, td, totalDur, W, H, fps, pulseEnv){
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const blend = document.createElement("canvas");
  blend.width = W; blend.height = H;
  const total = Math.round(totalDur * fps), out = [];
  for (let f = 0; f < total; f++) {
    if (cancelled) throw new Error("cancelled");
    drawFrame(canvas, blend, scenes, style, f / fps, totalDur, dur, td,
      frameOpts(pulseEnv));
    const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", .82));
    if (!blob) throw new Error("frame-blob");
    out.push(new Uint8Array(await blob.arrayBuffer()));
    if (f % 10 === 0) {
      logProgress(mdzPick("راني نرسم الإطارات…", "Je dessine les images…",
        "Drawing frames…"), Math.round(progressPct(f, total) * .35));
      await new Promise(r => setTimeout(r, 0));
    }
  }
  return out;
}
async function renderFramesWorker(scenes, style, dur, td, totalDur, W, H, fps, pulseEnv){
  if (!window.Worker || !window.OffscreenCanvas)
    throw new Error("worker-unsupported");
  const fns = [easeOutCubic, easeOutBack, posterHook, posterSmokePuffs,
    drawPosterFX, keywordVisuals, visualAt,
    drawKeywordVisual, textSeedRand, textWrap, textDrawWords,
    drawBrandMark, drawBrandName, textKeyword, splitLayout, pulseAt,
    pulseScale, drawTextScene, drawFrame];
  const src = "let brandIdentity=" + JSON.stringify(brandIdentity) + ";\n" +
    "const POSTER_PARTICLE_CAP=" + POSTER_PARTICLE_CAP +
    ",POSTER_SMOKE_CAP=" + POSTER_SMOKE_CAP + ";\n" +
    "const KEYWORD_VISUALS=" + JSON.stringify(KEYWORD_VISUALS.map(
      ([k, re]) => [k, re.source])) + ".map(([k,s])=>[k,new RegExp(s)]);\n" +
    fns.map(f => f.toString()).join("\n") + "\n" +
    "onmessage=async e=>{try{const d=e.data;" +
    "const c=new OffscreenCanvas(d.W,d.H),b=new OffscreenCanvas(d.W,d.H);" +
    "const total=Math.round(d.totalDur*d.fps),bufs=[];" +
    "for(let f=0;f<total;f++){" +
    "drawFrame(c,b,d.scenes,d.style,f/d.fps,d.totalDur,d.dur,d.td,{cta:d.cta,split:d.split,pulse:d.pulse});" +
    "const blob=await c.convertToBlob({type:'image/jpeg',quality:.82});" +
    "bufs.push(await blob.arrayBuffer());" +
    "if(f%15===0)postMessage({type:'progress',done:f,total});}" +
    "postMessage({type:'done',bufs},bufs);" +
    "}catch(err){postMessage({type:'error',message:String(err&&err.message||err)});}};";
  const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  try {
    return await new Promise((resolve, reject) => {
      const wk = new Worker(url);
      const timer = setTimeout(() => { wk.terminate();
        reject(new Error("worker-timeout")); }, 120000);
      const poll = setInterval(() => {
        if (cancelled) { clearInterval(poll); clearTimeout(timer);
          wk.terminate(); reject(new Error("cancelled")); }
      }, 300);
      wk.onmessage = e => {
        const d = e.data || {};
        if (d.type === "progress")
          logProgress(mdzPick("راني نرسم الإطارات في الخلفية…",
            "Images en arrière-plan…", "Drawing frames in background…"),
            Math.round(progressPct(d.done, d.total) * .35));
        else if (d.type === "done") { clearInterval(poll);
          clearTimeout(timer); wk.terminate();
          resolve(d.bufs.map(b => new Uint8Array(b))); }
        else if (d.type === "error") { clearInterval(poll);
          clearTimeout(timer); wk.terminate();
          reject(new Error("worker:" + d.message)); }
      };
      wk.onerror = e => { clearInterval(poll); clearTimeout(timer);
        wk.terminate(); reject(new Error("worker-error")); };
      wk.postMessage({ scenes, style, dur, td, totalDur, W, H, fps,
        cta: handoffState.cta || "", split: textState.split,
        pulse: pulseEnv ? { hop: pulseEnv.hop,
          values: Array.from(pulseEnv.values) } : null });
    });
  } finally { URL.revokeObjectURL(url); }
}
async function renderFrames(scenes, style, dur, td, totalDur, W, H, fps, pulseEnv){
  try {
    const frames = await renderFramesWorker(scenes, style, dur, td,
      totalDur, W, H, fps, pulseEnv);
    log("frames rendered in worker (OffscreenCanvas): " + frames.length);
    return frames;
  } catch (e) {
    if (cancelled) throw e;
    log("worker frames unavailable (" + (e && e.message || e) +
      "), main thread frames");
    return renderFramesMain(scenes, style, dur, td, totalDur, W, H, fps, pulseEnv);
  }
}
function compileFramesPlan(plan){
  const fail = m => { throw new Error("plan:" + m); };
  if (!plan || plan.version !== 2) fail("version");
  const lite = plan.quality === "lite";
  const W = lite ? 720 : 1080, H = lite ? 1280 : 1920;
  const fps = Number(plan.fps);
  if (![12, 15, 18, 20, 24].includes(fps)) fail("fps");
  const totalDur = Number(plan.totalDur);
  if (!(totalDur >= 2 && totalDur <= 30)) fail("duration");
  const audio = plan.audio || {}, args = ["-framerate", String(fps), "-start_number", "0",
    "-i", "f%04d.jpg"];
  if (audio.kind === "generated") {
    if (!/^textvoice\.[a-z0-9]{2,5}$/.test(audio.input || "")) fail("voice");
    args.push("-i", audio.input);
  } else if (audio.kind === "silence") {
    args.push("-f", "lavfi", "-t", "60", "-i",
      "anullsrc=channel_layout=stereo:sample_rate=48000");
  } else fail("audio");
  args.push("-map", "0:v", "-map", "1:a", "-t", totalDur.toFixed(2),
    "-r", String(fps), "-c:v", "libx264",
    "-preset", lite ? "ultrafast" : "superfast",
    "-crf", lite ? "24" : "21", "-pix_fmt", "yuv420p",
    "-vf", "scale=" + W + ":" + H,
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "out.mp4");
  return { args, totalDur };
}
async function runTextVideo(forceLite, skipPro){
  if (running) return;
  if (voiceState.recording) stopVoice();
  const prompt = $("textPrompt").value.trim().slice(0, 300);
  if (!prompt) {
    status(mdzPick("اكتب جملة برك، والباقي علينا.",
      "Écris une phrase, on s’occupe du reste.",
      "Write one sentence, we do the rest."));
    $("textPrompt").focus();
    $("textCard").scrollIntoView({behavior:"smooth"});
    return;
  }
  const style = textState.style === "auto"
    ? textStyleFromPrompt(prompt) : textState.style;
  const scenes = currentScenes(prompt, style);
  const dur = 3.5, td = 0.3; /* 0.3s crossfade */
  const totalDur = dur * scenes.length - td * (scenes.length - 1);
  cancelled = false; hideResult(); showFix(null);
  setFlowStep(3); setRunning(true); setBar(0); $("step3").scrollIntoView({behavior:"smooth",block:"start"});
  const written = [];
  let ff = null;
  try {
    if (!skipPro) {
      try {
        log("engine: pro-webcodecs (معالجة سريعة)");
        status(mdzPick("راني نصنع بمعالجة سريعة على جهازك…",
          "Création rapide sur ton appareil…",
          "Creating with fast processing on your device…"));
        const t0 = performance.now();
        const lowTier = TIER.name === "low" || IN_APP || IS_MOBILE;
        const pro = await proEncodeTextVideo(scenes, style, dur, td,
          totalDur, forceLite || lowTier);
        if (cancelled) throw new Error("cancelled");
        const blob = new Blob([pro.bytes], {type:"video/mp4"});
        const check = await probeBlob(blob);
        if (!check.width || !(check.duration > 2))
          throw new Error("pro-verify-failed");
        const secs = Math.max(1, Math.round((performance.now() - t0) / 1000));
        log("verify pro: " + (pro.bytes.length/1048576).toFixed(2) +
          "MB, " + check.width + "x" + check.height + ", " +
          check.duration.toFixed(1) + "s, made in " + secs + "s, " + style);
        if (outUrl) URL.revokeObjectURL(outUrl);
        outUrl = URL.createObjectURL(blob);
        $("outCard").hidden = false;
        $("outVideo").hidden = false;
        $("outVideo").src = outUrl;
        publishResult(blob, "madindz-text-video.mp4", "video/mp4", outUrl);
        setBar(100); setFlowStep(4);
        status(mdzPick("الفيديو جاهز. نزّله أو شاركه.","La vidéo est prête. Télécharge-la ou partage-la.","Your video is ready. Download or share it."));
        $("resultActions").scrollIntoView({behavior:"smooth", block:"center"});
        setTimeout(() => $("download").focus({preventScroll:true}), 350);
        setRunning(false);
        return;
      } catch (e) {
        if (cancelled) throw e;
        log("pro engine fallback to ffmpeg: " + (e && e.message || e));
        setBar(0);
      }
    }
    status(mdzPick("راني نرسم الإطارات ونولّد الموسيقى على جهازك…",
      "Je dessine les images et compose la musique sur ton appareil…",
      "Drawing frames and composing music on your device…"));
    const audioPCM = await textAudioPCM(style, totalDur + .5, dur).catch(() => null);
    const music = audioPCM ? pcmToWAV(audioPCM.sr, audioPCM.ch) : null;
    const pulseEnv = audioPCM ? audioPulseEnvelope(audioPCM.ch, audioPCM.sr) : null;
    if (cancelled) throw new Error("cancelled");
    status("راني نجهّز وضع التوافق… أول مرة يتحمّل ويتخزن في جهازك.");
    log("engine: ffmpeg-compat (وضع التوافق)");
    ff = await loadFFmpeg();
    if (cancelled) throw new Error("cancelled");
    let voiceName = null;
    if (music) {
      voiceName = "textvoice.wav";
      await ff.writeFile(voiceName, music); written.push(voiceName);
    }
    const lowTier = TIER.name === "low" || IN_APP || IS_MOBILE;
    const attempts = forceLite || lowTier
      ? [["lite", true]] : [["std", true], ["lite", true]];
    if (voiceName) attempts.push(["lite", false]);
    let data = null, usedQuality = "", usedMusic = true, lastErr = null;
    for (const [quality, withMusic] of attempts) {
      if (cancelled) throw new Error("cancelled");
      const lite = quality === "lite";
      const W = lite ? 720 : 1080, H = lite ? 1280 : 1920;
      const fps = lite ? 15 : 20;
      let frameNames = [];
      try {
        const frames = await renderFrames(scenes, style, dur, td,
          totalDur, W, H, fps, pulseEnv);
        for (let i = 0; i < frames.length; i++) {
          const name = "f" + String(i).padStart(4, "0") + ".jpg";
          await ff.writeFile(name, frames[i]);
          written.push(name); frameNames.push(name);
        }
        const compiled = compileFramesPlan({ version: 2, quality, fps,
          totalDur, audio: (withMusic && voiceName)
            ? { kind: "generated", input: voiceName }
            : { kind: "silence" } });
        try { await ff.deleteFile("out.mp4"); } catch (e) {}
        log("text frames attempt " + quality + " fps=" + fps +
          " frames=" + frames.length + " style=" + style +
          " music=" + (withMusic && voiceName ? "generated" : "none"));
        setBar(35);
        status(quality === "lite"
          ? "راني نضغط الفيديو بخفيف باش يكمل في جهازك…"
          : "راني نضغط الفيديو في جهازك…");
        const ret = await ff.exec(compiled.args);
        if (ret !== 0) throw new Error("ffmpeg exit " + ret);
        data = await ff.readFile("out.mp4");
        if (!data || !data.length) throw new Error("empty output");
        usedQuality = quality; usedMusic = withMusic;
        break;
      } catch (e) {
        lastErr = e; data = null;
        log("ERROR text attempt " + quality + " " + String(e && e.message || e));
        if (cancelled) throw e;
      } finally {
        for (const name of frameNames) {
          try { await ff.deleteFile(name); } catch (e) {}
        }
      }
    }
    if (!data) throw lastErr || new Error("text failed");
    const blob = new Blob([data], {type:"video/mp4"});
    const check = await probeBlob(blob);
    log("verify text: " + (data.length/1048576).toFixed(2) + "MB, " +
      check.width + "x" + check.height + ", " +
      check.duration.toFixed(1) + "s, " + usedQuality + ", " + style);
    if (outUrl) URL.revokeObjectURL(outUrl);
    outUrl = URL.createObjectURL(blob);
    $("outCard").hidden = false;
    $("outVideo").hidden = false;
    $("outVideo").src = outUrl;
    publishResult(blob, "madindz-text-video.mp4", "video/mp4", outUrl);
    setBar(100); setFlowStep(4);
    status(mdzPick("الفيديو جاهز. نزّله أو شاركه.","La vidéo est prête. Télécharge-la ou partage-la.","Your video is ready. Download or share it."));
    $("resultActions").scrollIntoView({behavior:"smooth", block:"center"});
    setTimeout(() => $("download").focus({preventScroll:true}), 350);
  } catch (e) {
    const msg = String(e && e.message || e);
    log("ERROR text " + msg);
    if (cancelled) {
      status("أوقفت. جملتك باقية، اضغط اصنع وقت ما تحب.");
    } else if (/ffmpeg-engine-load|failed to import/i.test(msg)) {
      status("محرك الفيديو ما تحمّلش من المصدرين. شوف الاتصال وعاود، جملتك باقية.");
      showFix("عاود تحميل المحرك", () => runTextVideo(false));
    } else {
      status("ما كملش الفيديو في جهازك. عاود بخفيف، غالباً يكمل.");
      showFix("عاود بخفيف", () => runTextVideo(true));
    }
    setBar(0);
  } finally {
    if (ff) for (const name of written.concat(["out.mp4"])) {
      try { await ff.deleteFile(name); } catch (e) {}
    }
    setRunning(false);
  }
}

/* JSON-to-FFmpeg compiler: the director emits a scene JSON plan; only this
   allowlist compiler turns it into FFmpeg args. No free text, shell, filter
   strings, URLs or paths from the plan are ever executed. */
function compileTextPlan(plan){
  const fail = m => { throw new Error("plan:" + m); };
  if (!plan || plan.version !== 1) fail("version");
  const lite = plan.quality === "lite";
  const W = lite ? 720 : 1080, H = lite ? 1280 : 1920, FPS = lite ? 24 : 30;
  const SW = lite ? 810 : 1216, SH = lite ? 1440 : 2160;
  if (!Array.isArray(plan.scenes) || plan.scenes.length < 3 || plan.scenes.length > 5) fail("scenes");
  const MOTION = {
    "zoom-in": f => "zoompan=z='min(zoom+0.0012,1.14)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=" + f,
    "zoom-out": f => "zoompan=z='if(eq(on,1),1.14,max(zoom-0.0012,1.0))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=" + f,
    "pan": f => "zoompan=z='1.08':x='(iw-iw/zoom)*on/" + Math.max(1, f - 1) + "':y='ih/2-(ih/zoom/2)':d=" + f,
    "none": f => "zoompan=z='1':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=" + f,
  };
  const TRANS = ["fade","slideleft","slideright","wipeleft","circleopen"];
  const args = [], parts = [];
  let total = 0;
  plan.scenes.forEach((sc, i) => {
    if (!new RegExp("^scene" + i + "\\.(jpg|jpeg|png|webp|gif|bmp|avif)$").test(sc.input || "")) fail("input" + i);
    if (sc.overlay !== "scenecap" + i + ".png") fail("overlay" + i);
    if (!MOTION[sc.motion]) fail("motion" + i);
    const dur = Number(sc.duration);
    if (!(dur >= 1 && dur <= 10)) fail("duration" + i);
    total += dur;
    /* Single still frame: zoompan d=frames expands it. Looping the input
       made zoompan generate frames-per-input-frame x looped frames
       (~87x105) then trim — the main slowness/OOM cause in WASM. */
    args.push("-i",sc.input);
  });
  plan.scenes.forEach(sc => args.push("-i", sc.overlay));
  let audioIdx = plan.scenes.length * 2;
  const audio = plan.audio || {};
  if (audio.kind === "generated") {
    if (!/^textvoice\.[a-z0-9]{2,5}$/.test(audio.input || "")) fail("voice");
    args.push("-i", audio.input);
  } else if (audio.kind === "silence") {
    args.push("-f","lavfi","-t","60","-i","anullsrc=channel_layout=stereo:sample_rate=48000");
  } else fail("audio");
  const trans = Array.isArray(plan.transitions) ? plan.transitions : [];
  if (trans.length !== plan.scenes.length - 1) fail("transitions");
  let transTotal = 0;
  trans.forEach((t, i) => {
    if (!TRANS.includes(t.type)) fail("transition" + i);
    const d = Number(t.duration);
    if (!(d >= 0.1 && d <= 2)) fail("transition_duration" + i);
    transTotal += d;
  });
  const totalDur = total - transTotal;
  plan.scenes.forEach((sc, i) => {
    const frames = Math.round(Number(sc.duration) * FPS);
    parts.push("[" + i + ":v]scale=" + SW + ":" + SH + ":force_original_aspect_ratio=increase," +
      "crop=" + SW + ":" + SH + "," + MOTION[sc.motion](frames) +
      ":s=" + W + "x" + H + ":fps=" + FPS + ",trim=duration=" + Number(sc.duration) +
      ",setpts=PTS-STARTPTS,format=yuv420p[v" + i + "]");
    parts.push("[v" + i + "][" + (i + plan.scenes.length) + ":v]overlay=(W-w)/2:H-h-120[s" + i + "]");
  });
  let acc = Number(plan.scenes[0].duration), prev = "[s0]";
  trans.forEach((t, i) => {
    const out = i === trans.length - 1 ? "[vx]" : "[x" + (i + 1) + "]";
    parts.push(prev + "[s" + (i + 1) + "]xfade=transition=" + t.type +
      ":duration=" + Number(t.duration) + ":offset=" +
      (acc - Number(t.duration)).toFixed(2) + out);
    acc += Number(plan.scenes[i + 1].duration) - Number(t.duration);
    prev = out;
  });
  const vlabel = "[vx]";
  parts.push("[" + audioIdx + ":a]aresample=48000,apad,atrim=0:" + totalDur.toFixed(2) +
    (audio.kind === "generated" && !lite ? ",loudnorm=I=-14:TP=-1.5:LRA=11" : "") + "[aout]");
  args.push("-filter_complex", parts.join(";"), "-map", vlabel, "-map", "[aout]",
    "-t", totalDur.toFixed(2), "-c:v","libx264","-preset", lite ? "ultrafast" : "superfast","-crf", lite ? "24" : "21",
    "-pix_fmt","yuv420p","-c:a","aac","-b:a","128k",
    "-movflags","+faststart","out.mp4");
  return { args, totalDur };
}


$("runCmd").onclick = () => runTextVideo(false);
{ const sel = $("langSelect");
  if (sel) sel.onchange = () => mdzApplyLanguage(sel.value, true);
  mdzApplyLanguage(MDZ_LANG, false); }
/* Assistant handoff: the idea/text arrives, Studio renders it. Private
   text by postMessage from the exact assistant origin, never in a URL;
   ?text= is scrubbed at once. Legacy params are dropped, not honoured. */
{
  const clean = new URLSearchParams(location.search);
  let changed = false;
  for (const k of ["story","cmd","captions","caption","subtitle","subtitles","subs","segments","segment","segs","timed","srt","wf","text","handoff","autostart","goal"])
    if (clean.has(k)) { clean.delete(k); changed = true; }
  const keepHash = ["#selfie", "#video", "#reframe"].includes(location.hash)
    ? location.hash : "";
  if (changed || (location.hash && !keepHash))
    history.replaceState(null, "", location.pathname +
      (clean.toString() ? "?" + clean.toString() : "") + keepHash);
  const applyText = t => {
    if (typeof t !== "string" || !t.trim()) return;
    $("textPrompt").value = t.trim().slice(0, 300);
    textPreviewDraw();
    status(mdzPick("وصلتك الفكرة ✓ اضغط «اصنع الفيديو».",
      "Idée reçue ✓ touche « Créer la vidéo ».",
      "Idea received ✓ tap “Create video”."));
  };
  /* Structured handoff stored once by the assistant (same origin):
     read it, erase it at once, then apply hook + scenes. */
  let handed = false;
  try {
    const raw = localStorage.getItem(HANDOFF_KEY);
    if (raw) {
      localStorage.removeItem(HANDOFF_KEY);
      handed = applyHandoff(JSON.parse(raw));
    }
  } catch (e) { try { localStorage.removeItem(HANDOFF_KEY); } catch (e2) {} }
  if (handed || (preParams.get("text") || "").trim() || (preParams.get("goal") || "").trim() ||
      preParams.get("autostart") === "1") activateTool("video");
  if (!handed) applyText(preParams.get("text") || preParams.get("goal") || "");
  if ((handed && handoffState.autostart) ||
      preParams.get("autostart") === "1") {
    status(mdzPick("وافقنا ✓ راني نصنع الفيديو وحدي…",
      "Approuvé ✓ je crée la vidéo…", "Approved ✓ creating your video…"));
    setTimeout(() => runTextVideo(false), 400);
  }
  const nonce = preParams.get("handoff") || "";
  if (nonce && window.opener) {
    const onText = e => {
      if (e.origin !== "https://madindz.eu.org" || e.source !== window.opener) return;
      const d = e.data;
      if (!d || typeof d !== "object" || d.nonce !== nonce) return;
      if (d.type === "mdz-handoff" && d.payload) {
        window.removeEventListener("message", onText);
        activateTool("video"); applyHandoff(d.payload);
      } else if ((d.type === "mdz-text" || d.type === "mdz-story") &&
          typeof (d.text || d.story) === "string") {
        window.removeEventListener("message", onText);
        activateTool("video"); applyText(d.text || d.story);
      }
    };
    window.addEventListener("message", onText);
    setTimeout(() => window.removeEventListener("message", onText), 20000);
    window.opener.postMessage({ type: "mdz-studio-ready", nonce },
      "https://madindz.eu.org");
  }
}
drawStyleThumbs();
textPreviewDraw();
if (!handoffState.scenes) status(mdzPick("اكتب جملة واضغط «اصنع الفيديو».",
  "Écris une phrase, puis crée ci-dessous.",
  "Write a sentence, then create below."));


/* Optional voice recording: permission only when the button is tapped,
   voice stays on this device, never uploaded. Failure = honest Darija
   message and the video continues with generated music only. */
function voiceStatus(msg){ const el = $("voiceStatus"); if (el) el.textContent = msg; }
function voiceUi(){
  const has = !!(voiceState.pcm && voiceState.pcm.length);
  $("voiceBtn").hidden = voiceState.recording;
  $("voiceStop").hidden = !voiceState.recording;
  $("voicePlay").hidden = !has || voiceState.recording;
  $("voiceClear").hidden = !has || voiceState.recording;
  $("voiceBtn").textContent = has
    ? mdzPick("عاود سجّل صوتك", "Réenregistrer", "Re-record voice")
    : mdzPick("سجّل صوتك بالدارجة (اختياري)",
        "Enregistre ta voix (optionnel)",
        "Record your voice (optional)");
}
function clearVoice(silent){
  voiceState.pcm = null;
  if (voiceState.url) URL.revokeObjectURL(voiceState.url);
  voiceState.url = "";
  const a = $("voiceAudio"); if (a) { a.pause(); a.removeAttribute("src"); }
  voiceUi();
  if (!silent) voiceStatus(mdzPick(
    "تمسح الصوت من جهازك. الفيديو يكمل بالموسيقى المولّدة برك.",
    "Voix effacée de l’appareil. Musique générée seulement.",
    "Voice erased from this device. Generated music only."));
}
async function decodeVoiceBlob(blob){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) throw new Error("audio-context-missing");
  const ctx = new AC({ sampleRate: 44100 });
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const sr = buf.sampleRate, n = buf.length;
    const mono = new Float32Array(n);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < n; i++) mono[i] += d[i] / buf.numberOfChannels;
    }
    if (sr === 44100) return { sr, ch: mono };
    const out = new Float32Array(Math.floor(n * 44100 / sr));
    for (let i = 0; i < out.length; i++) {
      const x = i * sr / 44100, j = Math.floor(x), f = x - j;
      out[i] = (mono[j] || 0) * (1 - f) + (mono[j + 1] || 0) * f;
    }
    return { sr: 44100, ch: out };
  } finally { try { ctx.close(); } catch (e) {} }
}
async function finishVoice(){
  const blob = new Blob(voiceState.chunks,
    { type: voiceState.recorder && voiceState.recorder.mimeType || "audio/webm" });
  voiceState.chunks = [];
  try {
    const dec = await decodeVoiceBlob(blob);
    const capped = capVoicePCM(dec.ch, dec.sr, VOICE_MAX_SEC);
    const trimmed = trimSilencePCM(capped, dec.sr);
    if (trimmed.length < dec.sr * .3) throw new Error("voice-too-quiet");
    voiceState.pcm = enhanceVoicePCM(trimmed, dec.sr);
    voiceState.sr = dec.sr;
    if (voiceState.url) URL.revokeObjectURL(voiceState.url);
    voiceState.url = URL.createObjectURL(new Blob(
      [pcmToWAV(dec.sr, voiceState.pcm)], { type: "audio/wav" }));
    const secs = Math.max(1, Math.round(voiceState.pcm.length / dec.sr));
    voiceStatus(mdzPick(
      "صوتك واجد ✓ " + secs + " ثوانٍ، تنقّى الصمت وتحسّن على جهازك. الموسيقى تنقص كي تهدر.",
      "Voix prête ✓ " + secs + " s, nettoyée sur ton appareil.",
      "Voice ready ✓ " + secs + "s, cleaned on your device."));
  } catch (e) {
    voiceState.pcm = null;
    voiceStatus(mdzPick(
      "ما تسمعش صوت واضح، عاود قرّب من الميكرو. الفيديو يكمل بالموسيقى المولّدة.",
      "Voix pas claire, réessaie près du micro. Musique générée quand même.",
      "Voice not clear, retry near the mic. Music still works."));
  }
  voiceUi();
}
async function startVoice(){
  if (voiceState.recording) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia ||
      !window.MediaRecorder) {
    voiceStatus(mdzPick(
      "التسجيل ما يخدمش في هذا المتصفح. الفيديو يكمل بالموسيقى المولّدة، ولا جرّب Chrome.",
      "Enregistrement indisponible ici. Musique générée quand même.",
      "Recording unavailable here. Generated music still works."));
    return;
  }
  try {
    voiceState.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true,
        autoGainControl: true } });
  } catch (e) {
    voiceStatus(mdzPick(
      "ما عطيتش إذن الميكروفون، معليش. الفيديو يكمل بالموسيقى المولّدة برك.",
      "Micro refusé, pas grave. Musique générée seulement.",
      "Mic permission denied, no problem. Generated music only."));
    return;
  }
  voiceState.chunks = [];
  voiceState.recorder = new MediaRecorder(voiceState.stream);
  voiceState.recorder.ondataavailable = e => {
    if (e.data && e.data.size) voiceState.chunks.push(e.data);
  };
  voiceState.recorder.onstop = () => {
    voiceState.recording = false;
    clearInterval(voiceState.timer);
    if (voiceState.stream)
      voiceState.stream.getTracks().forEach(t => t.stop());
    voiceState.stream = null;
    finishVoice();
  };
  voiceState.recording = true;
  voiceState.started = Date.now();
  voiceState.recorder.start(250);
  voiceUi();
  const tick = () => {
    const s = Math.floor((Date.now() - voiceState.started) / 1000);
    voiceStatus(mdzPick("راني نسجّل… " + s + " / " + VOICE_MAX_SEC +
      " ثوانٍ. صوتك يبقى في جهازك، ما يترفعش.",
      "Enregistrement… " + s + " / " + VOICE_MAX_SEC + " s.",
      "Recording… " + s + " / " + VOICE_MAX_SEC + "s."));
    if (s >= VOICE_MAX_SEC) stopVoice();
  };
  tick();
  voiceState.timer = setInterval(tick, 500);
}
function stopVoice(){
  if (voiceState.recorder && voiceState.recording)
    try { voiceState.recorder.stop(); } catch (e) {}
}
$("voiceBtn").onclick = startVoice;
$("voiceStop").onclick = stopVoice;
$("voiceClear").onclick = () => clearVoice(false);
$("voicePlay").onclick = () => {
  const a = $("voiceAudio");
  if (!a || !voiceState.url) return;
  a.src = voiceState.url; a.hidden = false; a.play().catch(() => {});
};
voiceUi();


/* ===== Smart reframe 16:9 -> 9:16, on device only. MediaPipe
   Tasks Vision FaceDetector (Apache-2.0, Copyright The MediaPipe
   Authors; notice kept here) lazy-loads ONLY when a video is chosen
   for conversion, pinned + SHA-384 verified like the FFmpeg engine;
   native FaceDetector next, then motion centre, then an honest
   centre crop, said plainly. The video never uploads; only the
   tracking engine/model download once. ===== */
const MP_VERSION = "0.10.14";
const MP_BUNDLE = "@mediapipe/tasks-vision@" + MP_VERSION + "/vision_bundle.mjs";
const MP_WASM = "@mediapipe/tasks-vision@" + MP_VERSION + "/wasm";
const MP_BUNDLE_SHA384 = "pv/a53slpd9r+c7gv5R/Yx+690OjBKfh44t0YEEQi74uhGupAjv0NpiHrzlmhiVn";
const MP_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
const MP_MODEL_SHA384 = "DK7LKyczaWlQp0NJO4TTv5wARoWlAWz57/exd62cy3KJJNpayeiX3cT7q3iANQSy";
const MP_SEG_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite";
const MP_SEG_MODEL_SHA384 = "A2bQ8+iZyQM3KIGVBUf0FyetqxuynyKpjsjCE8uzoJEnj1ghCu6ge2daiRffAiS5";
const MP_LOAD_TIMEOUT_MS = 20000;
let mpFacePromise = null, mpSegPromise = null, mpModulePromise = null;
async function mpFetchVerified(url, sha384){
  const res = await fetch(url, { mode: "cors", credentials: "omit",
    referrerPolicy: "no-referrer" });
  if (!res.ok) throw new Error("mp fetch " + res.status);
  const bytes = new Uint8Array(await res.arrayBuffer());
  const digest = await crypto.subtle.digest("SHA-384", bytes);
  let bin = "";
  for (const b of new Uint8Array(digest)) bin += String.fromCharCode(b);
  if (btoa(bin) !== sha384) throw new Error("mp hash mismatch");
  return bytes;
}
async function loadMediaPipeModule(){
  /* One verified bundle + WASM for every MediaPipe task (face +
     selfie segmentation): no second runtime download. Chosen over
     MODNet/RMBG/u2netp after comparison 28 Dec 2026: 249,537-byte
     Apache-2.0 portrait model vs 13-26MB MODNet + ONNX runtime,
     non-commercial RMBG, saliency u2netp with hole defects. */
  if (mpModulePromise) return mpModulePromise;
  mpModulePromise = (async () => {
    let lastErr = null;
    for (const source of ENGINE_SOURCES) {
      if (!source.base.startsWith("https://")) continue;
      try {
        const bundle = await mpFetchVerified(engineURL(source, MP_BUNDLE),
          MP_BUNDLE_SHA384);
        const blobUrl = URL.createObjectURL(
          new Blob([bundle], { type: "text/javascript" }));
        let mod;
        try { mod = await import(blobUrl); }
        finally { URL.revokeObjectURL(blobUrl); }
        const vision = await mod.FilesetResolver.forVisionTasks(
          engineURL(source, MP_WASM));
        return { mod, vision };
      } catch (e) { lastErr = e; log("mediapipe via " + source.name +
        " failed: " + (e && e.message || e)); }
    }
    throw lastErr || new Error("mediapipe load failed");
  })();
  try { return await mpModulePromise; }
  catch (e) { mpModulePromise = null; throw e; }
}
async function loadMediaPipeFace(){
  if (mpFacePromise) return mpFacePromise;
  mpFacePromise = (async () => {
    const { mod, vision } = await loadMediaPipeModule();
    const model = await mpFetchVerified(MP_MODEL_URL, MP_MODEL_SHA384);
    let lastErr = null;
    for (const delegate of ["GPU", "CPU"]) {
      try {
        return await mod.FaceDetector.createFromOptions(vision, {
          baseOptions: { modelAssetBuffer: model, delegate },
          runningMode: "VIDEO", minDetectionConfidence: .5 });
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("mp face create failed");
  })();
  try { return await mpFacePromise; }
  catch (e) { mpFacePromise = null; throw e; }
}
async function loadMediaPipeSegmenter(){
  /* Lazy person cutout for the selfie poster only: same verified
     bundle/WASM as face tracking, plus the 249,537-byte Apache-2.0
     selfie segmenter model, SHA-384 checked before use. */
  if (mpSegPromise) return mpSegPromise;
  mpSegPromise = (async () => {
    const { mod, vision } = await loadMediaPipeModule();
    const model = await mpFetchVerified(MP_SEG_MODEL_URL,
      MP_SEG_MODEL_SHA384);
    let lastErr = null;
    for (const delegate of ["GPU", "CPU"]) {
      try {
        return await mod.ImageSegmenter.createFromOptions(vision, {
          baseOptions: { modelAssetBuffer: model, delegate },
          runningMode: "IMAGE", outputCategoryMask: false,
          outputConfidenceMasks: true });
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("mp segmenter create failed");
  })();
  try { return await mpSegPromise; }
  catch (e) { mpSegPromise = null; throw e; }
}
function mpFaceCenter(detector, video, vw){
  const out = detector.detectForVideo(video, performance.now());
  const dets = (out && out.detections) || [];
  if (!dets.length) return null;
  const b = dets.map(d => d.boundingBox).filter(Boolean)
    .sort((a, b2) => b2.width * b2.height - a.width * a.height)[0];
  if (!b) return null;
  return Math.max(0, Math.min(1, (b.originX + b.width / 2) / vw));
}
/*reframe-start*/
const REFRAME_MAX_SEC = 60; /* duration governs; size alone never rejects (owner defect 28 Dec) */
function reframeCrop(vw, vh, cx){
  /* Largest 9:16 window inside the frame, centred on cx (0..1),
     clamped so it never leaves the picture. */
  vw = Math.max(2, vw | 0); vh = Math.max(2, vh | 0);
  let w = Math.min(vw, Math.round(vh * 9 / 16)), h = Math.round(w * 16 / 9);
  if (h > vh) { h = vh; w = Math.round(h * 9 / 16); }
  const c = Math.max(0, Math.min(1, (cx == null || isNaN(cx)) ? .5 : cx));
  const x = Math.max(0, Math.min(vw - w, Math.round(c * vw - w / 2)));
  const y = Math.max(0, Math.min(vh - h, Math.round((vh - h) / 2)));
  return { x, y, w, h };
}
function smoothCropX(prev, target, dt){
  /* Exponential smoothing with a speed cap: follows the subject
     without jumps, ~0.35s time constant. */
  if (prev == null || isNaN(prev)) return target;
  const k = 1 - Math.exp(-Math.max(0, dt || 0) / .35);
  let next = prev + (target - prev) * k;
  const cap = .45 * Math.max(0, dt || 0); /* max 45% of width / second */
  if (next - prev > cap) next = prev + cap;
  if (prev - next > cap) next = prev - cap;
  return Math.max(0, Math.min(1, next));
}
function motionCenter(prev, cur, w, h){
  /* Centre of change between two small grayscale frames. Returns
     null when nothing moved enough: caller falls back honestly. */
  if (!prev || !cur || prev.length !== cur.length || !w || !h) return null;
  let sx = 0, sw = 0;
  for (let i = 0; i < cur.length; i++) {
    const d = Math.abs(cur[i] - prev[i]);
    if (d > 18) { sx += (i % w) * d; sw += d; }
  }
  if (sw < w * h * 2) return null;
  return Math.max(0, Math.min(1, (sx / sw) / Math.max(1, w - 1)));
}
function reframeReject(size, dur){
  /* Streamed via object URL, never read whole into memory, so a
     big-but-short clip converts; only duration is the limit. */
  if (dur > REFRAME_MAX_SEC + .5) return "duration";
  return "";
}
/*reframe-end*/
const reframeState = { busy: false, stop: false, lastFile: null, pct: -1 };
function reframeStatus(m){
  const el = $("reframeStatus"); if (el) el.textContent = mdzStatusText(m);
  status(m);
}
async function runReframe(file){
  if (reframeState.busy || running) return;
  if (!file) return;
  reframeState.lastFile = file; reframeState.pct = -1;
  const goBtn = $("reframeGo"); if (goBtn) goBtn.hidden = true;
  const card = $("reframeCard");
  if (card) card.scrollIntoView({ block: "center", behavior: "smooth" });
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    reframeStatus("التحويل ما يخدمش في هذا المتصفح. جرّب Chrome، وخدمة فيديو النص تبقى خدامة عادي.");
    return;
  }
  reframeState.busy = true; reframeState.stop = false;
  reframeStatus("وصل الفيديو ✓ راني نقرا المدة والأبعاد على جهازك…"
    + (file.size > 100 * 1024 * 1024
      ? " ملف كبير، بصح الحجم وحدو ما يرفضش؛ المدة هي الحد." : ""));
  setBar(2); logProgress("تحويل لعمودي", 2);
  $("reframeCancel").hidden = false; $("runCmd").disabled = true;
  hideResult(); setFlowStep(2);
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  v.src = url; v.muted = true; v.playsInline = true; v.preload = "auto";
  let audioCtx = null;
  try {
    await new Promise((res, rej) => {
      v.onloadedmetadata = res;
      v.onerror = () => rej(new Error("badfile"));
      setTimeout(() => rej(new Error("badfile")), 15000);
    });
    if (reframeState.stop) {
      reframeStatus("أوقفت التحويل قبل ما يبدا. فيديوك الأصلي ما تمسّش.");
      setBar(0); return;
    }
    const dur = v.duration, vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh || !isFinite(dur) || dur <= 0) throw new Error("badfile");
    if (reframeReject(file.size, dur) === "duration") {
      reframeStatus("الفيديو أطول من 60 ثانية. قصّ منو مقطع حتى دقيقة وعاود، باش يبقى التحويل خفيف على جهازك.");
      if (goBtn) goBtn.hidden = false;
      return;
    }
    reframeStatus("تقرا الفيديو ✓ المدة " + Math.round(dur) + " ثانية، الحجم "
      + Math.max(1, Math.round(file.size / 1048576)) + "MB. راني نجهز التحويل…");
    const already = vw / vh <= 9 / 16 + .02;
    const outH = Math.min(1920, Math.max(640, vh - vh % 2));
    const outW = Math.round(outH * 9 / 16 / 2) * 2;
    const canvas = document.createElement("canvas");
    canvas.width = outW; canvas.height = outH;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(30);
    /* Original sound when the browser allows routing it; video-only
       is stated, never silent pretence. */
    let withAudio = false;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && v.captureStream) {
        audioCtx = new AC();
        const src = audioCtx.createMediaStreamSource(v.captureStream());
        const dest = audioCtx.createMediaStreamDestination();
        src.connect(dest);
        dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
        withAudio = dest.stream.getAudioTracks().length > 0;
      }
    } catch (e) { withAudio = false; }
    const mime = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4",
      "video/webm;codecs=vp9,opus", "video/webm"]
      .find(m => { try { return MediaRecorder.isTypeSupported(m); }
        catch (e) { return false; } }) || "";
    const rec = new MediaRecorder(stream,
      mime ? { mimeType: mime, videoBitsPerSecond: 6000000 } : undefined);
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(res => { rec.onstop = res; });
    /* Subject tracking: MediaPipe face first (lazy, timed, honest
       fallback), native face second, motion third, centre last. */
    let mpDetector = null;
    if (!already) {
      reframeStatus("راني نجهز التتبع الذكي على جهازك… يتحمّل أول مرة برك، والفيديو ما يترفعش.");
      log("tracking: mediapipe (تتبع ذكي)");
      try {
        mpDetector = await Promise.race([loadMediaPipeFace(),
          new Promise((_, rej) => setTimeout(
            () => rej(new Error("mp timeout")), MP_LOAD_TIMEOUT_MS))]);
      } catch (e) {
        mpDetector = null;
        log("mediapipe unavailable, honest fallback: " + (e && e.message || e));
      }
      if (reframeState.stop) {
        reframeStatus("أوقفت التحويل قبل ما يبدا. فيديوك الأصلي ما تمسّش.");
        setBar(0); return;
      }
    }
    let detector = null;
    try {
      if ("FaceDetector" in window)
        detector = new FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
    } catch (e) { detector = null; }
    const probe = document.createElement("canvas");
    probe.width = 96; probe.height = Math.max(16, Math.round(96 * vh / vw));
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    let prevGray = null, cx = .5, mode = "centre", lastT = 0, lastProbe = -1;
    reframeStatus(already
      ? "الفيديو عمودي أصلاً، راني نجهزو 9:16 كيما هو…"
      : "راني نحوّل على جهازك، القصّ يتبع الموضوع… خلي الصفحة مفتوحة.");
    rec.start(250);
    v.currentTime = 0;
    await v.play();
    await new Promise(resolve => {
      const step = async () => {
        if (reframeState.stop || v.ended || v.currentTime >= dur - .03) {
          resolve(); return;
        }
        const t = v.currentTime, dt = Math.max(0, t - lastT); lastT = t;
        if (!already && t - lastProbe >= .25) {
          lastProbe = t;
          let target = null;
          if (mpDetector) {
            try {
              target = mpFaceCenter(mpDetector, v, vw);
              if (target != null) mode = "mediapipe";
            } catch (e) { mpDetector = null; }
          }
          if (target == null && detector) {
            try {
              const faces = await detector.detect(v);
              if (faces && faces.length) {
                const b = faces.map(f => f.boundingBox)
                  .sort((a, b2) => b2.width * b2.height - a.width * a.height)[0];
                target = (b.x + b.width / 2) / vw; mode = "face";
              }
            } catch (e) { detector = null; }
          }
          if (target == null) {
            try {
              pctx.drawImage(v, 0, 0, probe.width, probe.height);
              const px = pctx.getImageData(0, 0, probe.width, probe.height).data;
              const gray = new Uint8Array(probe.width * probe.height);
              for (let i = 0; i < gray.length; i++)
                gray[i] = (px[i * 4] * 3 + px[i * 4 + 1] * 5 + px[i * 4 + 2] * 2) / 10;
              target = motionCenter(prevGray, gray, probe.width, probe.height);
              prevGray = gray;
              if (target != null && mode !== "face" && mode !== "mediapipe") mode = "motion";
            } catch (e) { target = null; }
          }
          if (target != null) cx = smoothCropX(cx, target, .25);
        }
        const c = reframeCrop(vw, vh, cx);
        ctx.drawImage(v, c.x, c.y, c.w, c.h, 0, 0, outW, outH);
        /* Identity integration: the saved account name lands on the
           cropped video by itself (small capsule, same renderer
           coordinates as text videos); with no name, only the small
           lens logo stays at the top — no MADINDZ word in frames. */
        ctx.save();
        ctx.scale(outW / 1080, outH / 1920);
        drawBrandMark(ctx);
        drawBrandName(ctx, "cards");
        ctx.restore();
        const pct = Math.round(t / dur * 100);
        logProgress("تحويل لعمودي", pct);
        if (pct !== reframeState.pct && pct % 10 === 0) {
          reframeState.pct = pct;
          reframeStatus("راني نحوّل على جهازك… " + pct + "%، خلي الصفحة مفتوحة.");
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    v.pause();
    if (reframeState.stop) {
      try { rec.stop(); } catch (e) {}
      await done;
      reframeStatus("أوقفت التحويل. فيديوك الأصلي ما تمسّش، وخدمة النص باقية.");
      if (goBtn) goBtn.hidden = false;
      setBar(0); return;
    }
    try { rec.stop(); } catch (e) {}
    await done;
    const type = (rec.mimeType || mime || "video/webm").split(";")[0];
    const blob = new Blob(chunks, { type });
    if (!blob.size) throw new Error("empty");
    const ext = type.includes("mp4") ? "mp4" : "webm";
    const name = "madindz-vertical." + ext;
    const outUrl = URL.createObjectURL(blob);
    publishResult(blob, name, type, outUrl, "reframeCard");
    const ov = $("outVideo"); ov.src = outUrl; ov.hidden = false;
    setFlowStep(4); logProgress("تحويل لعمودي", 100);
    const how = already ? "كان عمودياً أصلاً"
      : mode === "mediapipe" ? "القصّ تبع الوجه بالتتبع الذكي على جهازك"
      : mode === "face" ? "القصّ تبع الوجه"
      : mode === "motion" ? "القصّ تبع الحركة (محرك الوجه ما وصلش ولا ما لقاش وجه واضح)"
      : "ما بانش موضوع واضح، فقصّينا من الوسط";
    reframeStatus("جاهز ✓ " + how + (withAudio
      ? "، والصوت الأصلي معاه." : "، الصوت الأصلي ما قدرناش نمرروه في متصفحك.") +
      " اسم حسابك المحفوظ يتحط وحدو صغير لتحت، وبلا اسم اللوجو الصغير برك الفوق.");
    const oc = $("outCard");
    if (oc) oc.scrollIntoView({ block: "center", behavior: "smooth" });
    log("reframe " + vw + "x" + vh + " -> " + outW + "x" + outH +
      " mode=" + mode + " audio=" + withAudio);
  } catch (e) {
    reframeStatus("ما قدرناش نقراو هذا الفيديو في المتصفح. جرّب فيديو MP4 آخر ولا Chrome، وخدمة النص تبقى خدامة.");
    if (goBtn) goBtn.hidden = false;
    setBar(0);
  } finally {
    reframeState.busy = false;
    $("reframeCancel").hidden = true; $("runCmd").disabled = false;
    $("reframeFile").value = "";
    try { v.pause(); v.removeAttribute("src"); } catch (e) {}
    if (audioCtx) audioCtx.close().catch(() => {});
    URL.revokeObjectURL(url);
  }
}
$("reframeFile").addEventListener("change", e => {
  const f = e.target.files && e.target.files[0];
  if (f) runReframe(f);
});
$("reframeCancel").onclick = () => { reframeState.stop = true; };
$("reframeGo").onclick = () => {
  if (reframeState.lastFile) runReframe(reframeState.lastFile);
  else $("reframeFile").click();
};

/* ===== Selfie poster: one button, team colours, quick styles =====
   Owner order 28 Dec 2026. Honest on-device Canvas composition (no
   generative AI claim, no upload, no official club logos): the user's
   real face stays untouched inside a drawn night-stadium poster with
   backlight, glowing smoke and sparks in the chosen team's colours,
   a striped trico drawn below the photo, saved identity capsule and
   the small logo only. Internal strong template for any team:
   2027 sports-ad vertical portrait, packed night stadium, clean
   neon team-colour backlight, modern volumetric haze + sparks,
   striped/solid trico in team colours with no official crest,
   real face unchanged, 2027 ad sharpness, small logo. */
/*selfie-start*/
const SELFIE_TEAMS = {
  /* Real-kit patterns as code data (researched 28 Dec 2026 from
     public kit references; colours/pattern/collar/sleeves only —
     no emblems, no copied images). Each team reads differently:
     national white solid green trim, Mouloudia green/red stripes,
     USMA red/black stripes, CRB solid red white shoulders, ESS
     thin black/white stripes, JSK yellow green sleeves+hoop,
     Harrach wide yellow/black stripes. */
  national:  { label: "المنتخب الوطني", c1: "#006233", c2: "#ffffff", glow: "16,185,129", accent: "#d21034",
    kit: { base: "#f6f8f4", pattern: "solid", stripe: "#006233", sleeves: "#f6f8f4", collar: "crew", trim: "#006233", smoke: "16,185,129" } },
  mouloudia: { label: "مولودية الجزائر", c1: "#0a7a44", c2: "#d21034", glow: "16,185,129", accent: "#d21034",
    kit: { base: "#0a7a44", pattern: "stripes", stripe: "#d21034", stripeW: .16, sleeves: "#0a7a44", collar: "v", trim: "#d21034", smoke: "16,185,129" } },
  usma:      { label: "اتحاد العاصمة", c1: "#d21034", c2: "#141414", glow: "226,73,127", accent: "#141414",
    kit: { base: "#c8102e", pattern: "stripes", stripe: "#141414", stripeW: .20, sleeves: "#141414", collar: "crew", trim: "#141414", smoke: "226,40,60" } },
  crb:       { label: "شباب بلوزداد", c1: "#d21034", c2: "#ffffff", glow: "226,73,127", accent: "#ffffff",
    kit: { base: "#cf102d", pattern: "solid", stripe: "#ffffff", sleeves: "#ffffff", collar: "v", trim: "#ffffff", smoke: "226,40,60" } },
  ess:       { label: "وفاق سطيف", c1: "#141414", c2: "#ffffff", glow: "255,255,255", accent: "#ffffff",
    kit: { base: "#f2f2f2", pattern: "stripes", stripe: "#141414", stripeW: .11, sleeves: "#141414", collar: "v", trim: "#141414", smoke: "200,210,230" } },
  jsk:       { label: "شبيبة القبائل", c1: "#f5c518", c2: "#0a7a44", glow: "245,197,24", accent: "#0a7a44",
    kit: { base: "#f7c500", pattern: "hoop", stripe: "#0a7a44", sleeves: "#0a7a44", collar: "crew", trim: "#0a7a44", smoke: "245,197,24" } },
  harrach:   { label: "اتحاد الحراش", c1: "#f5c518", c2: "#141414", glow: "245,197,24", accent: "#141414",
    kit: { base: "#f7c500", pattern: "stripes", stripe: "#141414", stripeW: .24, sleeves: "#141414", collar: "v", trim: "#141414", smoke: "245,180,24" } },
};
const SELFIE_STYLES = {
  fire:      { label: "ملحمي ناري", smoke: "255,110,40", sparks: 110, rays: .5 },
  cinematic: { label: "أسطوري سينمائي", smoke: "123,77,219", sparks: 55, rays: 1 },
  stands:    { label: "وسط المدرجات", smoke: "255,255,255", sparks: 40, rays: .35 },
  galaxy:    { label: "عالم خيالي", smoke: "168,85,247", sparks: 90, rays: .6 },
};
function selfieTeam(key){
  return Object.prototype.hasOwnProperty.call(SELFIE_TEAMS, key)
    ? SELFIE_TEAMS[key] : SELFIE_TEAMS.national;
}
function selfieStyle(key){
  return Object.prototype.hasOwnProperty.call(SELFIE_STYLES, key)
    ? SELFIE_STYLES[key] : SELFIE_STYLES.fire;
}
function selfiePrompt(teamKey, styleKey){
  /* Internal prompt (owner rule): English, ordered main subject >
     environment > camera angle and lighting > art style, no filler
     words. UI stays Darija; this text is never shown as copy. */
  const t = selfieTeam(teamKey), st = selfieStyle(styleKey);
  const mood = { fire: "glowing embers and warm smoke",
    cinematic: "clean neon rays and volumetric haze",
    stands: "packed stands and plain colour flags",
    galaxy: "starfield sky and purple nebula haze" }[styleKey] || "volumetric haze";
  return "one football supporter in a striped " + t.c1 + " and " + t.c2 +
    " jersey with no crest, real face unchanged, head and shoulders; " +
    "packed night stadium, " + mood + "; vertical 9:16 poster framing, " +
    "low angle, strong backlight halo in team colours, clean neon " +
    "lighting; modern 2027 sports advertising style, small logo at top";
}
function selfieCoverCrop(iw, ih, tw, th, focusY){
  iw = Math.max(1, iw || 1); ih = Math.max(1, ih || 1);
  const scale = Math.max(tw / iw, th / ih);
  const w = tw / scale, h = th / scale;
  const x = Math.max(0, Math.min(iw - w, (iw - w) / 2));
  const fy = focusY == null ? .3 : Math.max(0, Math.min(1, focusY));
  const y = Math.max(0, Math.min(ih - h, ih * fy - h / 2));
  return { x, y, w, h };
}
function selfieFaceCrop(iw, ih, tw, th, box){
  /* Head-and-shoulders crop around a detected face (normalized box).
     No box -> honest centre cover crop. Face centre sits ~32% from
     the top so head + shoulders fill the frame, never the whole photo. */
  if (!box || !(box.w > 0) || !(box.h > 0))
    return selfieCoverCrop(iw, ih, tw, th, .30);
  iw = Math.max(1, iw || 1); ih = Math.max(1, ih || 1);
  const aspect = tw / th;
  let w = Math.min(iw, Math.max(box.w * iw * 2.7, iw * .34));
  let h = w / aspect;
  if (h > ih) { h = ih; w = h * aspect; }
  const cx = (box.x + box.w / 2) * iw, cy = (box.y + box.h / 2) * ih;
  const x = Math.max(0, Math.min(iw - w, cx - w / 2));
  const y = Math.max(0, Math.min(ih - h, cy - h * .32));
  return { x, y, w, h, face: true };
}
function selfieBodyLayout(faceBox, crop, iw, ih, px, py, pw, ph){
  /* Integrated lower body geometry from the real face: neck line,
     shoulder width and collar follow the person, so the trico is a
     torso (not a flat sticker over the jacket). No face -> honest
     head-and-shoulders estimate. All values in poster pixels. */
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  let neckY=py+ph*.66, shoulderW=860, collarHalf=150, cx=540;
  if(faceBox&&faceBox.w>0&&faceBox.h>0&&crop&&crop.w>0){
    const fw=faceBox.w*iw/crop.w*pw, fh=faceBox.h*ih/crop.h*ph;
    cx=px+((faceBox.x+faceBox.w/2)*iw-crop.x)/crop.w*pw;
    const chin=py+((faceBox.y+faceBox.h)*ih-crop.y)/crop.h*ph;
    neckY=clamp(chin+fh*.30,py+ph*.42,py+ph*.78);
    shoulderW=clamp(fw*3.15,620,950);
    collarHalf=clamp(fw*.58,105,195);
    cx=clamp(cx,430,650);
  }
  return { cx, neckY, shoulderY:neckY+96, shoulderW,
    torsoW:shoulderW*.90, collarHalf, vDepth:158, bottom:1812 };
}
function selfiePersonLayer(src,crop,pw,ph,filter,body,px,py){
  /* Person mask layer with the jacket cut below the neckline: the
     trico torso replaces it, collar meets the neck with no gap.
     Returns null without a document (tests) -> direct-draw fallback. */
  try{
    if(typeof document==="undefined")return null;
    const c=document.createElement("canvas");
    c.width=Math.round(pw);c.height=Math.round(ph);
    const g=c.getContext("2d");
    try{g.filter=filter;}catch(e){}
    g.drawImage(src,crop.x,crop.y,crop.w,crop.h,0,0,pw,ph);
    try{g.filter="none";}catch(e){}
    /* Side stadium light on the face: cool scene light from one
       side, warm fill from the other, centre untouched/sharp. */
    g.globalCompositeOperation="source-atop";
    const side=g.createLinearGradient(0,0,pw,0);
    side.addColorStop(0,"rgba(190,220,255,.20)");
    side.addColorStop(.38,"rgba(255,255,255,0)");
    side.addColorStop(.68,"rgba(255,255,255,0)");
    side.addColorStop(1,"rgba(255,176,102,.16)");
    g.fillStyle=side;g.fillRect(0,0,pw,ph);
    const top=g.createLinearGradient(0,0,0,ph*.55);
    top.addColorStop(0,"rgba(255,255,255,.10)");
    top.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=top;g.fillRect(0,0,pw,ph*.55);
    g.globalCompositeOperation="source-over";
    const lx=body.cx-body.shoulderW/2-px, rx=body.cx+body.shoulderW/2-px;
    const sy=body.shoulderY-py, ny=body.neckY-py;
    g.globalCompositeOperation="destination-out";
    g.beginPath();
    g.moveTo(lx-30,sy+26);
    g.quadraticCurveTo(body.cx-px-body.collarHalf,ny+34,body.cx-px,ny+58);
    g.quadraticCurveTo(body.cx-px+body.collarHalf,ny+34,rx+30,sy+26);
    g.lineTo(rx+30,ph);g.lineTo(lx-30,ph);g.closePath();g.fill();
    return c;
  }catch(e){return null;}
}
function selfieMaskAlpha(conf){
  /* Confidence -> soft alpha: smoothstep feather between .35 and
     .65 hides mask stair-steps on hair/shoulders (smart layer). */
  const out = new Uint8ClampedArray(conf ? conf.length : 0);
  for (let i = 0; i < out.length; i++) {
    let t = ((conf[i] || 0) - .35) / .30;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    out[i] = Math.round(t * t * (3 - 2 * t) * 255);
  }
  return out;
}
function selfieMaskCoverage(alpha){
  if (!alpha || !alpha.length) return 0;
  let n = 0;
  for (let i = 0; i < alpha.length; i++) if (alpha[i] > 128) n++;
  return n / alpha.length;
}
function selfieRand(seed){
  let a = seed >>> 0;
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
}
function selfieRGB(v){
  if (Array.isArray(v) && v.length >= 3)
    return v.slice(0, 3).map(n => Math.max(0, Math.min(255, +n || 0)));
  const m = String(v || "").match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (m) return [+m[1], +m[2], +m[3]];
  const h = String(v || "").replace("#", "");
  if (/^[0-9a-f]{6}$/i.test(h))
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  return [120, 140, 200];
}
function selfieSceneLight(teamKey, styleKey, bgStats){
  /* Measure the scene light on-device: team glow + style smoke for
     the drawn stadium, blended with sampled pixels when a generated
     background exists. No image ever leaves the device. */
  const t = selfieTeam(teamKey), st = selfieStyle(styleKey);
  const a = selfieRGB(t.glow), b = selfieRGB(st.smoke);
  let rgb = a.map((v, i) => v * .62 + b[i] * .38);
  if (bgStats && isFinite(bgStats.r))
    rgb = rgb.map((v, i) => v * .45 + [bgStats.r, bgStats.g, bgStats.b][i] * .55);
  const lum = (.2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2]) / 255;
  return { r: rgb[0], g: rgb[1], b: rgb[2],
    rgb: rgb.map(v => Math.round(v)).join(","),
    lum, warmth: (rgb[0] - rgb[2]) / 255 };
}
function selfieHarmonize(scene, person){
  /* Gentle colour match only: bounded brightness/contrast/saturation
     and a whisper of warmth. Geometry and facial features untouched. */
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const target = clamp(scene ? scene.lum : .42, .30, .58);
  const personLum = person && isFinite(person.lum) ? person.lum : .45;
  const brightness = clamp(1.03 + (target - personLum) * .20, .94, 1.10);
  const contrast = clamp(1.07 + Math.abs(target - personLum) * .05, 1.05, 1.12);
  const saturate = clamp(1.10 + Math.abs(scene ? scene.warmth : 0) * .10, 1.06, 1.16);
  const sepia = clamp(Math.max(0, scene ? scene.warmth : 0) * .16, 0, .10);
  const hue = clamp(Math.min(0, scene ? scene.warmth : 0) * 10, -6, 0);
  const f = n => n.toFixed(3);
  return { brightness, contrast, saturate, sepia, hue,
    filter: "brightness(" + f(brightness) + ") contrast(" + f(contrast) +
      ") saturate(" + f(saturate) + ") sepia(" + f(sepia) +
      ") hue-rotate(" + f(hue) + "deg)" };
}
function selfieSampleStats(src, crop){
  /* Tiny 24x24 on-device sample for light measurement only. */
  try {
    if (typeof document === "undefined" || !src) return null;
    const c = document.createElement("canvas"); c.width = 24; c.height = 24;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (crop) g.drawImage(src, crop.x, crop.y, crop.w, crop.h, 0, 0, 24, 24);
    else g.drawImage(src, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data;
    let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 32) continue;
      r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++;
    }
    if (!n) return null;
    r /= n; gg /= n; b /= n;
    return { r, g: gg, b,
      lum: (.2126 * r + .7152 * gg + .0722 * b) / 255 };
  } catch (e) { return null; }
}
function selfieTintedSilhouette(src, crop, pw, ph, rgb){
  /* Light wrap: the person's own alpha, tinted with scene light and
     blurred behind them, so edges belong to the stadium. */
  try {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(pw / 2));
    c.height = Math.max(2, Math.round(ph / 2));
    const g = c.getContext("2d");
    g.drawImage(src, crop.x, crop.y, crop.w, crop.h, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "rgba(" + rgb + ",1)"; g.fillRect(0, 0, c.width, c.height);
    return c;
  } catch (e) { return null; }
}
function drawSelfieDepth(x, W, H, scene){
  /* Soft background depth: darker edges + scene-colour haze low. */
  const v = x.createRadialGradient(540, 900, 320, 540, 960, 1180);
  v.addColorStop(0, "rgba(2,6,20,0)"); v.addColorStop(1, "rgba(2,6,20,.42)");
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  const haze = x.createLinearGradient(0, 1180, 0, H);
  haze.addColorStop(0, "rgba(" + scene.rgb + ",0)");
  haze.addColorStop(1, "rgba(" + scene.rgb + ",.16)");
  x.fillStyle = haze; x.fillRect(0, 1180, W, H - 1180);
}
function drawSelfieGrade(x, W, H, scene, rnd, look){
  /* One 2027 grade over person + background together: split tone,
     identity wash, vignette and unified fine grain. This is what
     makes two layers read as one photograph. */
  x.save();
  try { x.globalCompositeOperation = "soft-light"; } catch (e) {}
  const split = x.createLinearGradient(0, 0, 0, H);
  split.addColorStop(0, look === "cartoon" ? "rgba(255,190,120,.75)" : "rgba(255,176,102,.55)");
  split.addColorStop(.52, "rgba(" + scene.rgb + ",.35)");
  split.addColorStop(1, "rgba(10,80,120,.55)");
  x.fillStyle = split; x.fillRect(0, 0, W, H);
  const wash = x.createLinearGradient(0, 0, W, H);
  wash.addColorStop(0, "rgba(11,94,215,.30)");
  wash.addColorStop(.55, "rgba(123,77,219,.22)");
  wash.addColorStop(1, "rgba(226,73,127,.30)");
  x.fillStyle = wash; x.fillRect(0, 0, W, H);
  x.restore();
  const v = x.createRadialGradient(540, 880, 360, 540, 960, 1220);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.30)");
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  x.save();
  for (let i = 0; i < (look === "cartoon" ? 350 : 1100); i++) {
    x.globalAlpha = .018 + rnd() * .030;
    x.fillStyle = i % 2 ? "#ffffff" : "#000000";
    x.fillRect(rnd() * W, rnd() * H, 1.6, 1.6);
  }
  x.globalAlpha = 1; x.restore();
}
function drawSelfieGeneratedBg(x, bgImg, W, H){
  /* Generated stadium with real depth: blurred/dimmed base, sharp
     centre feathered over it. Falls back to a plain cover draw. */
  const bc = selfieCoverCrop(bgImg.naturalWidth || bgImg.width,
    bgImg.naturalHeight || bgImg.height, W, H, .42);
  try {
    if (typeof document === "undefined") throw new Error("no document");
    x.save();
    try { x.filter = "blur(18px) brightness(.76) saturate(1.12)"; } catch (e) {}
    x.drawImage(bgImg, bc.x, bc.y, bc.w, bc.h, -30, -30, W + 60, H + 60);
    try { x.filter = "none"; } catch (e) {}
    x.restore();
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.drawImage(bgImg, bc.x, bc.y, bc.w, bc.h, 0, 0, W, H);
    g.globalCompositeOperation = "destination-in";
    const mask = g.createRadialGradient(540, 880, 180, 540, 920, 980);
    mask.addColorStop(0, "rgba(0,0,0,1)");
    mask.addColorStop(.72, "rgba(0,0,0,.92)");
    mask.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = mask; g.fillRect(0, 0, W, H);
    x.drawImage(c, 0, 0, W, H);
    return true;
  } catch (e) {
    x.drawImage(bgImg, bc.x, bc.y, bc.w, bc.h, 0, 0, W, H);
    return false;
  }
}
function drawSelfiePoster(canvas, img, teamKey, styleKey, faceBox, cutout, bgImg, look){
  const x = canvas.getContext("2d");
  const W = 1080, H = 1920, t = selfieTeam(teamKey), st = selfieStyle(styleKey);
  const rnd = selfieRand(20261228);
  x.save(); x.scale(canvas.width / W, canvas.height / H);
  const scene = selfieSceneLight(teamKey, styleKey,
    bgImg ? selfieSampleStats(bgImg, null) : null);
  if (bgImg) {
    /* Optional generated stadium background (server prompt from team/
       style enums only; user photo never uploaded). Blurred depth
       base + sharp centre, shade so the person stays the hero. */
    drawSelfieGeneratedBg(x, bgImg, W, H);
    const shade = x.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(4,8,24,.25)");
    shade.addColorStop(.55, "rgba(4,8,24,0)");
    shade.addColorStop(1, "rgba(4,8,24,.55)");
    x.fillStyle = shade; x.fillRect(0, 0, W, H);
  } else {
  /* Night sky + team-tinted depth */
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#040818"); sky.addColorStop(.45, "#0a1430");
  sky.addColorStop(1, "#05070f");
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  if (styleKey === "galaxy") {
    for (let i = 0; i < 170; i++) {
      x.globalAlpha = .25 + rnd() * .75; x.fillStyle = "#ffffff";
      x.beginPath(); x.arc(rnd() * W, rnd() * 1150, .8 + rnd() * 2.2, 0, 6.29); x.fill();
    }
    x.globalAlpha = 1;
    x.save(); x.translate(880, 300); x.rotate(-.35);
    x.strokeStyle = "rgba(168,85,247,.75)"; x.lineWidth = 10;
    x.beginPath(); x.ellipse(0, 0, 150, 42, 0, 0, 6.29); x.stroke();
    x.fillStyle = "#7b4ddb";
    x.beginPath(); x.arc(0, 0, 62, 0, 6.29); x.fill(); x.restore();
  }
  /* Stadium depth, no cartoon arcs: layered perspective tiers,
     blurred crowd texture, LED ribbon (colours only), roof shadow,
     realistic floodlight arrays with soft volumetric beams, glowing
     haze and a mown pitch. Deterministic and capped for weak phones. */
  const roof=x.createLinearGradient(0,120,0,430);
  roof.addColorStop(0,"rgba(2,5,16,.92)");roof.addColorStop(1,"rgba(2,5,16,0)");
  x.fillStyle=roof;x.fillRect(0,110,W,330);
  for(let tier=0;tier<4;tier++){
    const ty=300+tier*118,th=118;
    const tg=x.createLinearGradient(0,ty,0,ty+th);
    tg.addColorStop(0,"rgba("+(tier%2?"22,34,72":"16,26,58")+","+(.92-tier*.10)+")");
    tg.addColorStop(1,"rgba(5,9,24,.96)");
    x.fillStyle=tg;
    x.beginPath();
    x.moveTo(-40-tier*18,ty+th);x.lineTo(70+tier*26,ty);
    x.lineTo(W-70-tier*26,ty);x.lineTo(W+40+tier*18,ty+th);
    x.closePath();x.fill();
    x.fillStyle="rgba(0,0,0,.42)";x.fillRect(0,ty+th-10,W,10);
    x.fillStyle="rgba(190,214,255,.10)";x.fillRect(0,ty,W,3);
  }
  const crowdN=styleKey==="stands"?2600:1900;
  for(let i=0;i<crowdN;i++){
    const cy=318+Math.pow(rnd(),.82)*438;
    const spread=(cy-300)/470, cx2=540+(rnd()-.5)*(760+spread*430);
    if(cx2<8||cx2>W-8)continue;
    const sz=1.6+rnd()*3.4*(0.55+spread);
    x.globalAlpha=.10+rnd()*.42;
    x.fillStyle=i%17===0?t.c1:i%23===0?t.c2:
      ["#aebadd","#7787b8","#d7deef","#5d6d9e"][i%4];
    x.fillRect(cx2,cy,sz,sz*1.25);
  }
  x.globalAlpha=1;
  const crowdHaze=x.createLinearGradient(0,300,0,790);
  crowdHaze.addColorStop(0,"rgba(10,18,44,.08)");
  crowdHaze.addColorStop(.72,"rgba(10,18,44,.30)");
  crowdHaze.addColorStop(1,"rgba(4,8,22,.78)");
  x.fillStyle=crowdHaze;x.fillRect(0,300,W,500);
  if(styleKey==="stands"){ /* plain colour flags in the crowd, no crests */
    for(const [fx,fy,fc] of [[118,452,t.c1],[178,492,t.c2],[884,452,t.c2],[828,494,t.c1]]){
      x.save();x.globalAlpha=.88;x.fillStyle=fc;
      x.beginPath();x.moveTo(fx,fy);x.quadraticCurveTo(fx+48,fy-14,fx+94,fy+6);
      x.quadraticCurveTo(fx+48,fy+30,fx,fy+52);x.closePath();x.fill();
      x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=3;
      x.beginPath();x.moveTo(fx,fy);x.lineTo(fx,fy+112);x.stroke();x.restore();
    }
  }
  /* LED ribbon: team gradient only, no words or logos */
  const led=x.createLinearGradient(0,0,W,0);
  led.addColorStop(0,t.c1);led.addColorStop(.5,"rgba("+t.glow+",.95)");
  led.addColorStop(1,t.accent);
  x.save();x.globalAlpha=.82;x.fillStyle=led;x.fillRect(0,786,W,26);
  x.globalAlpha=.28;x.fillStyle="#ffffff";x.fillRect(0,786,W,4);x.restore();
  /* Floodlight arrays: housing + lamp grid + soft beams */
  for(const fx of [118,386,694,962]){
    const beam=x.createLinearGradient(fx,238,540,1040);
    beam.addColorStop(0,"rgba(235,244,255,.20)");
    beam.addColorStop(1,"rgba(235,244,255,0)");
    x.fillStyle=beam;x.beginPath();
    x.moveTo(fx-44,244);x.lineTo(fx+44,244);
    x.lineTo(540+(fx-540)*.30+250,1120);
    x.lineTo(540+(fx-540)*.30-250,1120);x.closePath();x.fill();
    const lamp=x.createRadialGradient(fx,218,0,fx,218,118);
    lamp.addColorStop(0,"rgba(255,255,255,.72)");
    lamp.addColorStop(.35,"rgba(210,228,255,.24)");
    lamp.addColorStop(1,"rgba(210,228,255,0)");
    x.fillStyle=lamp;x.beginPath();x.arc(fx,218,118,0,6.29);x.fill();
    x.fillStyle="rgba(8,13,30,.92)";x.fillRect(fx-52,188,104,58);
    x.strokeStyle="rgba(200,218,255,.45)";x.lineWidth=2;
    x.strokeRect(fx-52,188,104,58);
    for(let r=0;r<3;r++)for(let c=0;c<5;c++){
      x.fillStyle=r===1?"#ffffff":"#dbe9ff";
      x.beginPath();x.arc(fx-36+c*18,202+r*16,5.2,0,6.29);x.fill();
    }
  }
  /* Pitch with mowing stripes in perspective */
  const pitch=x.createLinearGradient(0,1490,0,H);
  pitch.addColorStop(0,"#11663a");pitch.addColorStop(1,"#042b18");
  x.fillStyle=pitch;x.fillRect(0,1490,W,H-1490);
  for(let i=0;i<8;i++){
    x.fillStyle=i%2?"rgba(255,255,255,.055)":"rgba(0,0,0,.10)";
    x.beginPath();
    x.moveTo(540+(i-4)*92,1490);x.lineTo(540+(i-3)*92,1490);
    x.lineTo(540+(i-3)*190,H);x.lineTo(540+(i-4)*190,H);
    x.closePath();x.fill();
  }
  x.strokeStyle="rgba(255,255,255,.38)";x.lineWidth=5;
  x.beginPath();x.moveTo(0,1588);x.lineTo(W,1588);x.stroke();
  x.beginPath();x.ellipse(540,1995,560,225,0,Math.PI,6.29);x.stroke();
  } /* end drawn stadium */
  /* Backlight halo in team colours + identity, rays */
  x.save(); x.globalCompositeOperation = "lighter";
  for (const [hx, hy, hr, rgb, ha] of [[540, 900, 700, t.glow, .17],
      [120, 620, 520, "11,94,215", .08], [960, 620, 520, "226,73,127", .08],
      [540, 1780, 620, st.smoke, .11]]) {
    const g = x.createRadialGradient(hx, hy, 0, hx, hy, hr);
    g.addColorStop(0, "rgba(" + rgb + "," + ha + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  x.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + .3;
    x.strokeStyle = i % 2 ? "rgba(255,255,255,.6)" : "rgba(" + t.glow + ",.7)";
    x.globalAlpha = .05 * st.rays + .02; x.lineWidth = 15;
    x.beginPath(); x.moveTo(540, 900);
    x.lineTo(540 + Math.cos(a) * 1020, 900 + Math.sin(a) * 1020); x.stroke();
  }
  x.globalAlpha = 1;
  /* Glowing smoke columns at the sides + low haze + spark streaks:
     closest honest on-device approach to a photo stadium, drawn
     depth only — no photorealism claim. */
  for(let i=0;i<20;i++){
    const sideCol=i%2?1:-1;
    const px2=540+sideCol*(330+rnd()*190), py2=620+rnd()*980;
    const pr=120+rnd()*240;
    const g=x.createRadialGradient(px2,py2,0,px2,py2,pr);
    const rgb=i%3?st.smoke:((t.kit&&t.kit.smoke)||t.glow);
    g.addColorStop(0,"rgba("+rgb+","+(.10+rnd()*.08)+")");
    g.addColorStop(.6,"rgba("+rgb+",.05)");
    g.addColorStop(1,"rgba("+rgb+",0)");
    x.fillStyle=g;x.beginPath();x.arc(px2,py2,pr,0,6.29);x.fill();
  }
  for(let i=0;i<10;i++){
    const px2=60+rnd()*960,py2=1250+rnd()*560,pr=170+rnd()*260;
    const g=x.createRadialGradient(px2,py2,0,px2,py2,pr);
    const rgb=i%2?st.smoke:t.glow;
    g.addColorStop(0,"rgba("+rgb+",.12)");g.addColorStop(1,"rgba("+rgb+",0)");
    x.fillStyle=g;x.beginPath();x.arc(px2,py2,pr,0,6.29);x.fill();
  }
  x.lineCap="round";
  for(let i=0;i<st.sparks;i++){
    const sx2=rnd()*W,sy2=460+rnd()*1400,len=4+rnd()*16;
    x.globalAlpha=.30+rnd()*.70;
    x.strokeStyle=i%3?"#ffb35c":"#ffffff";x.lineWidth=1.2+rnd()*2.2;
    x.beginPath();x.moveTo(sx2,sy2);
    x.lineTo(sx2+(rnd()-.5)*10,sy2-len);x.stroke();
    if(i%4===0){x.fillStyle="#ffd9a0";
      x.beginPath();x.arc(sx2,sy2,1.6+rnd()*2.6,0,6.29);x.fill();}
  }
  x.globalAlpha = 1; x.restore();
  /* Foreground blurred crowd heads at the corners: photo depth */
  x.save();
  for(const [bx,by,br] of [[40,1760,150],[190,1860,190],[1040,1760,150],
      [890,1870,200],[-30,1560,110],[1110,1560,110]]){
    const bg2=x.createRadialGradient(bx,by,0,bx,by,br);
    bg2.addColorStop(0,"rgba(6,10,26,.62)");
    bg2.addColorStop(.72,"rgba(6,10,26,.34)");
    bg2.addColorStop(1,"rgba(6,10,26,0)");
    x.fillStyle=bg2;x.beginPath();x.arc(bx,by,br,0,6.29);x.fill();
  }
  x.restore();
  drawSelfieDepth(x, W, H, scene);
  if (styleKey === "stands") { /* confetti */
    for (let i = 0; i < 130; i++) {
      x.save(); x.translate(rnd() * W, rnd() * 1300); x.rotate(rnd() * 3.14);
      x.globalAlpha = .5 + rnd() * .5;
      x.fillStyle = [t.c1, t.c2, "#ffffff", "#e2497f"][i % 4];
      x.fillRect(-7, -3, 14, 6); x.restore();
    }
    x.globalAlpha = 1;
  }
  /* Team name (words only, no official crest) under the small logo */
  x.save();
  x.font = "900 96px system-ui,'Segoe UI',Arial,sans-serif";
  x.textAlign = "center"; x.textBaseline = "middle";
  x.lineWidth = 14; x.strokeStyle = "rgba(3,8,24,.85)";
  if (x.strokeText) x.strokeText(t.label, 540, 300);
  const nameGrad = x.createLinearGradient(240, 0, 840, 0);
  nameGrad.addColorStop(0, "#ffffff"); nameGrad.addColorStop(.55, t.c2 === "#ffffff" ? "#e8f5ee" : t.c2);
  nameGrad.addColorStop(1, "#ffffff");
  x.fillStyle = nameGrad; x.fillText(t.label, 540, 300);
  x.fillStyle = t.accent; x.fillRect(390, 368, 300, 12);
  x.restore();
  /* Person on the stadium: segmented cutout directly over the
     poster (no full-photo frame, curtain gone), team-colour rim
     light hides mask edges; honest arch-frame fallback when the
     cutout is unavailable. Face untouched either way. */
  const px = cutout ? 30 : 86, py = cutout ? 352 : 408;
  const pw = cutout ? 1020 : 908, ph = cutout ? 1256 : 1164;
  const arch = () => {
    x.beginPath();
    x.moveTo(px, py + ph - 48);
    x.lineTo(px, py + pw / 2);
    x.arc(540, py + pw / 2, pw / 2, Math.PI, 0);
    x.lineTo(px + pw, py + ph - 48);
    x.quadraticCurveTo(px + pw, py + ph, px + pw - 48, py + ph);
    x.lineTo(px + 48, py + ph);
    x.quadraticCurveTo(px, py + ph, px, py + ph - 48);
    x.closePath();
  };
  const src = cutout || img;
  const iw = src.naturalWidth || src.width || pw,
        ih = src.naturalHeight || src.height || ph;
  const crop = selfieFaceCrop(iw, ih, pw, ph, faceBox);
  const harmonize = selfieHarmonize(scene, selfieSampleStats(src, crop));
  /* Optional soft cartoon look (Pixar-like mood, honest): warmer,
     softer colours and edges on the poster grade only — the real
     face is never claimed to become a cartoon character. */
  if (look === "cartoon")
    harmonize.filter = "brightness(1.07) contrast(.94) saturate(1.24) sepia(.12)";
  const body = selfieBodyLayout(faceBox, crop, iw, ih, px, py, pw, ph);
  /* Ground shadow anchors the person in the stadium depth. */
  x.save();
  const ground = x.createRadialGradient(540, 1665, 0, 540, 1665, 470);
  ground.addColorStop(0, "rgba(0,0,0,.46)");
  ground.addColorStop(.62, "rgba(0,0,0,.24)");
  ground.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = ground;
  x.beginPath(); x.ellipse(540, 1665, 470, 100, 0, 0, 6.29); x.fill();
  x.restore();
  if (cutout) {
    /* Thin rim only (halo halved after owner photo): one soft wrap
       at half alpha/blur + one rim pass, never a green aura. */
    const layer = selfiePersonLayer(src, crop, pw, ph,
      harmonize.filter, body, px, py);
    const person = layer || src;
    const drawPerson = () => layer
      ? x.drawImage(person, px, py, pw, ph)
      : x.drawImage(person, crop.x, crop.y, crop.w, crop.h, px, py, pw, ph);
    const wrap = selfieTintedSilhouette(src, crop, pw, ph, scene.rgb);
    if (wrap) {
      x.save(); x.globalAlpha = look === "cartoon" ? .22 : .29;
      try { x.filter = look === "cartoon" ? "blur(14px)" : "blur(8px)"; } catch (e) {}
      x.drawImage(wrap, px - 10, py - 7, pw + 20, ph + 14);
      try { x.filter = "none"; } catch (e) {}
      x.restore();
    }
    x.save();
    x.shadowColor = "rgba(" + t.glow + ",.48)"; x.shadowBlur = 32;
    drawPerson();
    x.shadowColor = "rgba(" + st.smoke + ",.40)"; x.shadowBlur = 17;
    drawPerson();
    x.restore();
    if (!layer) {
      x.save();
      try { x.filter = harmonize.filter; } catch (e) {}
      drawPerson();
      try { x.filter = "none"; } catch (e) {}
      x.restore();
    }
  } else {
    x.save();
    x.shadowColor = "rgba(" + t.glow + ",.43)"; x.shadowBlur = 35;
    arch(); x.fillStyle = "#0a1430"; x.fill();
    x.restore();
    x.save(); arch(); x.clip();
    try { x.filter = harmonize.filter; } catch (e) {}
    x.drawImage(img, crop.x, crop.y, crop.w, crop.h, px, py, pw, ph);
    try { x.filter = "none"; } catch (e) {}
    const glass = x.createLinearGradient(px, py, px + pw, py + ph);
    glass.addColorStop(0, "rgba(255,255,255,.14)");
    glass.addColorStop(.38, "rgba(255,255,255,0)");
    glass.addColorStop(1, "rgba(" + t.glow + ",.08)");
    x.fillStyle = glass; x.fillRect(px, py, pw, ph);
    const faceSide = x.createLinearGradient(px, 0, px + pw, 0);
    faceSide.addColorStop(0, "rgba(190,220,255,.18)");
    faceSide.addColorStop(.4, "rgba(255,255,255,0)");
    faceSide.addColorStop(1, "rgba(255,176,102,.14)");
    x.fillStyle = faceSide; x.fillRect(px, py, pw, ph);
    const shade = x.createLinearGradient(0, py + ph - 520, 0, py + ph);
    shade.addColorStop(0, "rgba(3,8,24,0)"); shade.addColorStop(1, "rgba(3,8,24,.45)");
    x.fillStyle = shade; x.fillRect(px, py, pw, ph);
    x.restore();
    x.save(); arch();
    const frame = x.createLinearGradient(px, py, px + pw, py + ph);
    frame.addColorStop(0, t.c1); frame.addColorStop(.5, "#ffffff"); frame.addColorStop(1, t.accent);
    x.strokeStyle = frame; x.lineWidth = 10; x.stroke();
    x.globalAlpha = .45; x.lineWidth = 3;
    x.strokeStyle = "rgba(255,255,255,.9)"; x.stroke();
    x.globalAlpha = 1; x.restore();
  }
  /* Integrated trico torso: real shoulder width, collar touching
     the neck, sleeves replacing the jacket, scene-lit folds. The
     person mask was cut below the neckline, so no red jacket shows
     under or beside it. No official crest. */
  const jx = body.cx, jy = body.neckY - 14;
  const sh = body.shoulderW / 2, tw2 = body.torsoW / 2;
  const sy = body.shoulderY, by = body.bottom;
  const jersey = () => {
    x.beginPath();
    x.moveTo(jx - body.collarHalf, jy + 18);
    x.quadraticCurveTo(jx - sh * .72, jy + 34, jx - sh, sy);
    x.lineTo(jx - sh - 96, sy + 238);          /* sleeve out */
    x.quadraticCurveTo(jx - sh - 104, sy + 292, jx - tw2 - 34, sy + 322);
    x.lineTo(jx - tw2, by);
    x.quadraticCurveTo(jx, by + 26, jx + tw2, by);
    x.lineTo(jx + tw2 + 34, sy + 322);
    x.quadraticCurveTo(jx + sh + 104, sy + 292, jx + sh + 96, sy + 238);
    x.lineTo(jx + sh, sy);
    x.quadraticCurveTo(jx + sh * .72, jy + 34, jx + body.collarHalf, jy + 18);
    x.lineTo(jx, jy + body.vDepth);            /* V neck to the skin */
    x.closePath();
  };
  x.save();
  x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 34; x.shadowOffsetY = 14;
  jersey(); x.fillStyle = t.c1; x.fill();
  x.restore();
  x.save(); jersey(); x.clip();
  const kit = t.kit || { base: t.c1, pattern: "stripes", stripe: t.c2,
    sleeves: t.c1, collar: "v", trim: t.accent };
  x.fillStyle = kit.base;
  x.fillRect(jx - sh - 140, jy - 10, body.shoulderW + 280, by - jy + 60);
  if (kit.pattern === "stripes") {
    const stripeW = Math.max(52, body.torsoW * (kit.stripeW || .16));
    for (let sx = jx - stripeW / 2 - stripeW * 6; sx < jx + tw2 + 160; sx += stripeW * 2) {
      x.fillStyle = kit.stripe;
      x.fillRect(sx, jy - 10, stripeW, by - jy + 60);
    }
  } else if (kit.pattern === "hoop") {
    x.fillStyle = kit.stripe;
    x.fillRect(jx - sh - 140, jy + 300, body.shoulderW + 280, 92);
    x.fillStyle = "rgba(255,255,255,.85)";
    x.fillRect(jx - sh - 140, jy + 292, body.shoulderW + 280, 8);
    x.fillRect(jx - sh - 140, jy + 392, body.shoulderW + 280, 8);
  } else { /* solid: side panels + shoulder trim in team trim colour */
    x.fillStyle = kit.trim;
    x.fillRect(jx - tw2 - 6, jy + 120, 26, by - jy);
    x.fillRect(jx + tw2 - 20, jy + 120, 26, by - jy);
    x.save(); x.globalAlpha = .9;
    x.fillRect(jx - sh - 110, sy - 6, 190, 22);
    x.fillRect(jx + sh - 80, sy - 6, 190, 22);
    x.restore();
  }
  /* Sleeves in their real colour, distinct per team */
  x.fillStyle = kit.sleeves;
  x.beginPath();
  x.moveTo(jx - sh, sy); x.lineTo(jx - sh - 96, sy + 238);
  x.quadraticCurveTo(jx - sh - 104, sy + 292, jx - tw2 - 34, sy + 322);
  x.lineTo(jx - tw2 + 58, sy + 250); x.lineTo(jx - sh + 74, sy + 58);
  x.closePath(); x.fill();
  x.beginPath();
  x.moveTo(jx + sh, sy); x.lineTo(jx + sh + 96, sy + 238);
  x.quadraticCurveTo(jx + sh + 104, sy + 292, jx + tw2 + 34, sy + 322);
  x.lineTo(jx + tw2 - 58, sy + 250); x.lineTo(jx + sh - 74, sy + 58);
  x.closePath(); x.fill();
  /* Scene light on fabric: side falloff + chest light in scene rgb */
  const fabric = x.createLinearGradient(jx - sh - 110, 0, jx + sh + 110, 0);
  fabric.addColorStop(0, "rgba(0,0,0,.46)"); fabric.addColorStop(.30, "rgba(255,255,255,.13)");
  fabric.addColorStop(.55, "rgba(0,0,0,.08)"); fabric.addColorStop(1, "rgba(0,0,0,.48)");
  x.fillStyle = fabric; x.fillRect(jx - sh - 140, jy - 10, body.shoulderW + 280, by - jy + 60);
  const sceneWash = x.createRadialGradient(jx, jy + 260, 0, jx, jy + 260, 430);
  sceneWash.addColorStop(0, "rgba(" + scene.rgb + ",.20)");
  sceneWash.addColorStop(1, "rgba(" + scene.rgb + ",0)");
  x.fillStyle = sceneWash; x.fillRect(jx - sh - 140, jy - 10, body.shoulderW + 280, by - jy + 60);
  /* Fabric folds following the torso, not flat stripes */
  x.lineCap = "round";
  for (const [fx, fw, fa] of [[-.52, 30, .20], [-.24, 22, .13],
      [.18, 26, .16], [.48, 32, .22]]) {
    const fxx = jx + fx * body.torsoW;
    x.strokeStyle = "rgba(0,0,0," + fa + ")"; x.lineWidth = fw;
    x.beginPath(); x.moveTo(fxx, jy + 190);
    x.quadraticCurveTo(fxx * 1.02, (jy + by) / 2, jx + fx * body.torsoW * .92, by);
    x.stroke();
    x.strokeStyle = "rgba(255,255,255,.10)"; x.lineWidth = 10;
    x.beginPath(); x.moveTo(fxx + 26, jy + 200);
    x.quadraticCurveTo(fxx * 1.02 + 26, (jy + by) / 2, jx + fx * body.torsoW * .92 + 26, by);
    x.stroke();
  }
  /* Fabric weave: fine thread lines + side rim light on the cloth */
  x.save(); x.globalAlpha = .055; x.strokeStyle = "#000000"; x.lineWidth = 2;
  for (let wy = jy + 60; wy < by; wy += 9) {
    x.beginPath(); x.moveTo(jx - sh - 120, wy);
    x.quadraticCurveTo(jx, wy + 14, jx + sh + 120, wy); x.stroke();
  }
  x.globalAlpha = .04; x.strokeStyle = "#ffffff";
  for (let wx = jx - sh - 100; wx < jx + sh + 100; wx += 9) {
    x.beginPath(); x.moveTo(wx, jy); x.lineTo(wx + (wx - jx) * .06, by); x.stroke();
  }
  x.restore();
  const clothSide = x.createLinearGradient(jx - sh - 110, 0, jx + sh + 110, 0);
  clothSide.addColorStop(0, "rgba(210,232,255,.20)");
  clothSide.addColorStop(.22, "rgba(255,255,255,0)");
  clothSide.addColorStop(.78, "rgba(0,0,0,0)");
  clothSide.addColorStop(1, "rgba(255,176,102,.14)");
  x.fillStyle = clothSide;
  x.fillRect(jx - sh - 140, jy - 10, body.shoulderW + 280, by - jy + 60);
  const hem = x.createLinearGradient(0, by - 150, 0, by + 30);
  hem.addColorStop(0, "rgba(0,0,0,0)"); hem.addColorStop(1, "rgba(0,0,0,.40)");
  x.fillStyle = hem; x.fillRect(jx - sh - 140, by - 150, body.shoulderW + 280, 190);
  x.fillStyle = "rgba(0,0,0,.5)";             /* sleeve cuffs */
  x.save(); x.translate(jx - sh - 58, sy + 282); x.rotate(.42);
  x.fillRect(-86, -20, 172, 40); x.restore();
  x.save(); x.translate(jx + sh + 58, sy + 282); x.rotate(-.42);
  x.fillRect(-86, -20, 172, 40); x.restore();
  x.restore();
  x.save(); jersey();
  x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 4; x.stroke();
  const kitC = (t.kit && t.kit.collar) || "v";
  x.beginPath();                               /* collar trim on the neck */
  if (kitC === "crew") {
    x.moveTo(jx - body.collarHalf, jy + 14);
    x.quadraticCurveTo(jx, jy + 96, jx + body.collarHalf, jy + 14);
  } else {
    x.moveTo(jx - body.collarHalf, jy + 18);
    x.lineTo(jx, jy + body.vDepth);
    x.lineTo(jx + body.collarHalf, jy + 18);
  }
  x.strokeStyle = (t.kit && t.kit.trim) || "rgba(10,10,16,.92)";
  x.lineWidth = 24; x.stroke();
  x.strokeStyle = t.accent; x.lineWidth = 6; x.stroke();
  x.restore();
  drawSelfieGrade(x, W, H, scene, rnd, look);
  /* Identity: small logo top, saved account capsule bottom */
  drawBrandMark(x);
  drawBrandName(x, "cards");
  /* Poster frame in identity gradient */
  const edge = x.createLinearGradient(0, 0, W, H);
  edge.addColorStop(0, "#0b5ed7"); edge.addColorStop(.55, "#7b4ddb"); edge.addColorStop(1, "#e2497f");
  x.strokeStyle = edge; x.lineWidth = 10; x.strokeRect(14, 14, W - 28, H - 28);
  x.restore();
}
/*selfie-end*/
const selfieState = { team: "national", style: "fire", look: "real", img: null, face: undefined, cutout: undefined, bg: null, bgKey: "" };
function selfieStatus(m){
  const el = $("selfieStatus"); if (el) el.textContent = mdzStatusText(m);
}
async function selfiePublish(){
  const canvas = $("selfieCanvas");
  const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", .92));
  if (!blob || !blob.size) throw new Error("empty poster");
  if (outUrl) URL.revokeObjectURL(outUrl);
  outUrl = URL.createObjectURL(blob);
  const ov = $("outVideo"); ov.hidden = true; ov.removeAttribute("src");
  publishResult(blob, "madindz-selfie-poster.jpg", "image/jpeg", outUrl, "selfieCard");
  canvas.hidden = false;
  $("selfieActions").hidden = false;
}
async function selfieDetectFace(img){
  /* Lazy on-device face box: native FaceDetector, else the same
     verified MediaPipe engine as reframe. Null = honest centre crop. */
  const iw = img.naturalWidth || img.width || 0;
  const ih = img.naturalHeight || img.height || 0;
  if (!iw || !ih) return null;
  const norm = b => b && b.width > 0 ? {
    x: (b.x != null ? b.x : b.originX || 0) / iw,
    y: (b.y != null ? b.y : b.originY || 0) / ih,
    w: b.width / iw, h: b.height / ih } : null;
  try {
    if ("FaceDetector" in window) {
      const det = new FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
      const faces = await det.detect(img);
      const best = (faces || []).map(f => f.boundingBox).filter(Boolean)
        .sort((a, b) => b.width * b.height - a.width * a.height)[0];
      if (best) return norm(best);
    }
  } catch (e) { /* fall through to MediaPipe */ }
  try {
    const detector = await Promise.race([loadMediaPipeFace(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("mp-timeout")), 15000))]);
    const out = detector.detectForVideo(img, performance.now());
    const best = ((out && out.detections) || []).map(d => d.boundingBox)
      .filter(Boolean).sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (best) return norm(best);
  } catch (e) { log("selfie face detect fallback: " + (e && e.message || e)); }
  return null;
}
async function selfieSegmentPerson(img){
  /* On-device person cutout, lazy: MediaPipe selfie segmenter
     (249,537 bytes, Apache-2.0, SHA-384 pinned) on a downscaled
     copy; soft-feathered alpha; null = honest frame fallback.
     The photo never uploads; only the engine/model download once. */
  try {
    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    if (!iw || !ih) return null;
    const scale = Math.min(1, 768 / Math.max(iw, ih));
    const w = Math.max(2, Math.round(iw * scale));
    const h = Math.max(2, Math.round(ih * scale));
    const work = document.createElement("canvas");
    work.width = w; work.height = h;
    work.getContext("2d").drawImage(img, 0, 0, w, h);
    const segmenter = await Promise.race([loadMediaPipeSegmenter(),
      new Promise((_, rej) => setTimeout(
        () => rej(new Error("seg-timeout")), 20000))]);
    const result = segmenter.segment(work);
    const masks = (result && result.confidenceMasks) || [];
    const mask = masks.length >= 2 ? masks[1] : masks[0];
    if (!mask) return null;
    const conf = mask.getAsFloat32Array();
    const mw = mask.width || w, mh = mask.height || h;
    const alpha = selfieMaskAlpha(conf);
    const coverage = selfieMaskCoverage(alpha);
    for (const m of masks) if (m.close) m.close();
    if (coverage < .03 || coverage > .92) return null;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = mw; maskCanvas.height = mh;
    const mctx = maskCanvas.getContext("2d");
    const data = mctx.createImageData(mw, mh);
    for (let i = 0; i < alpha.length; i++) {
      data.data[i * 4 + 3] = alpha[i];
      data.data[i * 4] = data.data[i * 4 + 1] = data.data[i * 4 + 2] = 255;
    }
    mctx.putImageData(data, 0, 0);
    const out = document.createElement("canvas");
    out.width = w; out.height = h;
    const octx = out.getContext("2d");
    octx.drawImage(work, 0, 0);
    octx.globalCompositeOperation = "destination-in";
    octx.imageSmoothingEnabled = true;
    try { octx.filter = "blur(1.5px)"; } catch (e) {}
    octx.drawImage(maskCanvas, 0, 0, mw, mh, 0, 0, w, h);
    try { octx.filter = "none"; } catch (e) {}
    return out;
  } catch (e) {
    log("selfie segment fallback: " + (e && e.message || e));
    return null;
  }
}
async function selfieRender(){
  if (!selfieState.img) return;
  if (selfieState.face === undefined) {
    selfieStatus("راني نركز على وجهك ونعزل الخلفية على جهازك…");
    selfieState.face = await selfieDetectFace(selfieState.img);
  }
  if (selfieState.cutout === undefined)
    selfieState.cutout = await selfieSegmentPerson(selfieState.img);
  const bg = selfieState.bgKey === selfieState.team + "/" + selfieState.style
    ? selfieState.bg : null;
  drawSelfiePoster($("selfieCanvas"), selfieState.img,
    selfieState.team, selfieState.style, selfieState.face,
    selfieState.cutout, bg, selfieState.look);
  await selfiePublish();
  selfieStatus((selfieState.cutout
    ? "جاهز ✓ عزلنا الخلفية على جهازك وركزنا على وجهك وكتفيك، بوستر "
    : selfieState.face
    ? "جاهز ✓ ركزنا على وجهك وكتفيك، بوستر "
    : "جاهز ✓ ما بانش وجه واضح فقصّينا من الوسط، بوستر ") +
    selfieTeam(selfieState.team).label +
    " بأسلوب " + selfieStyle(selfieState.style).label +
    "، صُنع على جهازك دون رفع. نزّله أو شاركه.");
  log("selfie poster " + selfieState.team + "/" + selfieState.style +
    " prompt: " + selfiePrompt(selfieState.team, selfieState.style));
}
function selfiePick(attr, key){
  document.querySelectorAll("[data-selfie-" + attr + "]").forEach(b => {
    const on = b.dataset["selfie" + attr[0].toUpperCase() + attr.slice(1)] === key;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-pressed", String(on));
  });
}
document.querySelectorAll("[data-selfie-team]").forEach(b => b.onclick = () => {
  selfieState.team = b.dataset.selfieTeam; selfiePick("team", selfieState.team);
  if (selfieState.img) selfieRender().catch(() => {});
});
$("selfieLook").onclick = () => {
  selfieState.look = selfieState.look === "cartoon" ? "real" : "cartoon";
  const on = selfieState.look === "cartoon";
  $("selfieLook").setAttribute("aria-pressed", String(on));
  $("selfieLook").classList.toggle("selected", on);
  selfieStatus(on
    ? "أسلوب كرتوني ناعم على البوستر، وجهك يبقى حقيقي."
    : "رجعنا للواقعي.");
  if (selfieState.img) selfieRender().catch(() => {});
};
document.querySelectorAll("[data-selfie-style]").forEach(b => b.onclick = () => {
  selfieState.style = b.dataset.selfieStyle; selfiePick("style", selfieState.style);
  if (selfieState.img) selfieRender().catch(() => {});
});
$("selfieFile").addEventListener("change", async e => {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (!/^image\//.test(file.type || "")) {
    selfieStatus("هذي ماشي صورة. اختر صورة سالفي من جهازك.");
    return;
  }
  selfieStatus("وصلت الصورة ✓ راني نصنع البوستر على جهازك…");
  try {
    let img = null;
    if (window.createImageBitmap) {
      try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); }
      catch (err) { img = await createImageBitmap(file); }
    } else {
      img = await new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file), im = new Image();
        im.onload = () => { URL.revokeObjectURL(url); resolve(im); };
        im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode")); };
        im.src = url;
      });
    }
    if (selfieState.img && selfieState.img.close) selfieState.img.close();
    selfieState.img = img; selfieState.face = undefined;
    selfieState.cutout = undefined;
    await selfieRender();
    $("selfieCanvas").scrollIntoView({ block: "center", behavior: "smooth" });
  } catch (err) {
    selfieStatus("ما قدرناش نقراو هذي الصورة في المتصفح. جرّب صورة JPG ولا PNG أخرى، صورتك ما ترفعتش.");
  }
});
$("selfieBg").onclick = async () => {
  /* Optional stronger background: sends ONLY team/style enums to
     /api/studio-bg — the selfie itself never leaves this device.
     Any failure keeps the drawn poster and says so honestly. */
  if (!selfieState.img) return;
  const btn = $("selfieBg"); btn.disabled = true;
  selfieStatus("راني نطلب خلفية ملعب أقوى بألوان فريقك… صورتك تبقى على جهازك.");
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 50000);
    const r = await fetch("https://madindz.eu.org/api/studio-bg", { method: "POST",
      signal: ctl.signal, headers: { "content-type": "application/json" },
      body: JSON.stringify({ team: selfieState.team,
        style: selfieState.style }) });
    clearTimeout(timer);
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok || !d.image) throw new Error(d.reply || "bg");
    const bytes = Uint8Array.from(atob(d.image), c => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: d.mime || "image/jpeg" });
    selfieState.bg = window.createImageBitmap
      ? await createImageBitmap(blob)
      : await new Promise((resolve, reject) => {
          const url = URL.createObjectURL(blob), im = new Image();
          im.onload = () => { URL.revokeObjectURL(url); resolve(im); };
          im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bg-decode")); };
          im.src = url;
        });
    selfieState.bgKey = selfieState.team + "/" + selfieState.style;
    await selfieRender();
    selfieStatus("جاهز ✓ خلفية ملعب مولّدة بألوان فريقك، وانت معزول فوقها — صورتك ما ترفعتش.");
  } catch (e) {
    selfieStatus(e && e.message && e.message !== "bg"
      ? e.message
      : "تعذّر جلب خلفية أقوى الآن، فبقيت الخلفية المرسومة، وصورتك لم تُرفع.");
  } finally { btn.disabled = false; }
};
$("selfieDownload").onclick = () => downloadResult();
$("selfieShare").onclick = () => shareResult("");

/* Keyboard lift: sentence/scene fields scroll clear of the phone
   keyboard and the sticky topbar when focused (owner defect 28 Dec). */
{const kbFields=["textPrompt","scene1","scene2","scene3","brandName"];
 const liftField=el=>{setTimeout(()=>{try{el.scrollIntoView({block:"center",behavior:"smooth"})}catch(e){el.scrollIntoView()}},280)};
 document.addEventListener("focusin",e=>{if(kbFields.includes(e.target.id))liftField(e.target)});
 if(window.visualViewport){let kbT;visualViewport.addEventListener("resize",()=>{const a=document.activeElement;if(a&&kbFields.includes(a.id)){clearTimeout(kbT);kbT=setTimeout(()=>liftField(a),120)}})}}

/* PWA: installable Studio, offline after the first visit. Registered
   late and guarded — failure (in-app browser, old engine) changes
   nothing, the studio keeps working exactly as before. */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then(reg => {
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") reg.update().catch(() => {});
        });
      }).catch(() => {});
  });
}

/* ===== Explain one image: honest 2.5D, no heavy depth model.
   A depth model is 18-27MB quantized (99MB fp32) before
   its runtime itself; on a phone that download and WebGPU/WASM
   variance costs more than it gives a scientific diagram, and depth
   warping can distort labels. Lighter truth: the original image is
   never redrawn; a blurred enlarged copy gives parallax behind, the
   sharp original stays in front, and the camera eases toward each
   reviewed part with a ring, arrow and written caption. Analysis is
   server-side on a small copy and the page says so before sending;
   the video and its generated rights-free music are made here. */
const explainState = { img: null, title: "", summary: "", parts: [],
  focus: 0, busy: false };
function explainStatus(m) { const el = $("explainStatus"); if (el) el.textContent = m; }
function explainCleanParts(list) {
  return (Array.isArray(list) ? list : []).slice(0, 6).map(p => ({
    name: String(p && p.name || "").replace(/\s+/g, " ").trim().slice(0, 60),
    x: Math.max(.03, Math.min(.97, Number(p && p.x) || .5)),
    y: Math.max(.03, Math.min(.97, Number(p && p.y) || .5)),
    note: String(p && p.note || "").replace(/\s+/g, " ").trim().slice(0, 160),
  })).filter(p => p.name || p.note);
}
function explainDrawPreview() {
  const c = $("explainPreview"); if (!c || !explainState.img) return;
  const x = c.getContext("2d"), img = explainState.img;
  x.fillStyle = "#0b1226"; x.fillRect(0, 0, c.width, c.height);
  const sc = Math.min(c.width / img.width, c.height / img.height);
  const w = img.width * sc, h = img.height * sc;
  const ox = (c.width - w) / 2, oy = (c.height - h) / 2;
  explainState.box = { ox, oy, w, h };
  x.drawImage(img, ox, oy, w, h);
  explainState.parts.forEach((p, i) => {
    const px = ox + p.x * w, py = oy + p.y * h;
    x.beginPath(); x.arc(px, py, i === explainState.focus ? 26 : 20, 0, 6.29);
    x.fillStyle = i === explainState.focus ? "#e2497f" : "#2563eb"; x.fill();
    x.lineWidth = 4; x.strokeStyle = "#ffffff"; x.stroke();
    x.fillStyle = "#ffffff"; x.font = "800 24px system-ui, sans-serif";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(String(i + 1), px, py + 1);
  });
}
function explainRenderParts() {
  const host = $("explainParts"); if (!host) return;
  host.textContent = "";
  const title = document.createElement("input");
  title.type = "text"; title.maxLength = 80; title.value = explainState.title;
  title.setAttribute("aria-label", mdzPick("عنوان الشرح", "Titre de l’explication", "Explanation title"));
  title.placeholder = mdzPick("عنوان الشرح", "Titre de l’explication", "Explanation title");
  title.oninput = () => { explainState.title = title.value; };
  host.appendChild(title);
  explainState.parts.forEach((p, i) => {
    const row = document.createElement("div"); row.className = "explainPart";
    const name = document.createElement("input");
    name.type = "text"; name.maxLength = 60; name.value = p.name;
    name.placeholder = mdzPick("اسم الجزء", "Nom de la partie", "Part name");
    name.setAttribute("aria-label", name.placeholder + " " + (i + 1));
    name.onfocus = () => { explainState.focus = i; explainDrawPreview(); };
    name.oninput = () => { p.name = name.value; };
    const note = document.createElement("input");
    note.type = "text"; note.maxLength = 160; note.value = p.note;
    note.placeholder = mdzPick("شرح قصير يظهر في الفيديو", "Courte explication affichée", "Short caption shown in the video");
    note.setAttribute("aria-label", note.placeholder + " " + (i + 1));
    note.onfocus = () => { explainState.focus = i; explainDrawPreview(); };
    note.oninput = () => { p.note = note.value; };
    const del = document.createElement("button");
    del.type = "button"; del.textContent = mdzPick("احذف", "Supprimer", "Delete");
    del.onclick = () => { explainState.parts.splice(i, 1);
      explainState.focus = 0; explainRenderParts(); explainDrawPreview(); };
    row.append(name, note, del); host.appendChild(row);
  });
  const sum = document.createElement("input");
  sum.type = "text"; sum.maxLength = 200; sum.value = explainState.summary;
  sum.placeholder = mdzPick("خلاصة أخيرة", "Conclusion", "Final summary");
  sum.setAttribute("aria-label", sum.placeholder);
  sum.oninput = () => { explainState.summary = sum.value; };
  host.appendChild(sum);
  $("explainAdd").hidden = explainState.parts.length >= 6;
  $("explainMake").hidden = !explainState.parts.length;
}
async function explainTurnstileToken() {
  if (!window.turnstile) {
    await new Promise(resolve => {
      const sc = document.createElement("script");
      sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      sc.async = true; sc.onload = resolve; sc.onerror = resolve;
      document.head.appendChild(sc); setTimeout(resolve, 6000);
    });
  }
  if (!window.turnstile) return "";
  return new Promise(resolve => {
    let done = false; const finish = t => { if (!done) { done = true; resolve(t || ""); } };
    try {
      const id = turnstile.render("#explainTs", {
        sitekey: "0x4AAAAAAGzCIG4gfYKCul8Q", size: "flexible",
        language: MDZ_LANG, action: "madindz", execution: "execute",
        appearance: "interaction-only", retry: "never",
        callback: finish, "error-callback": () => finish(""),
        "expired-callback": () => finish(""), "timeout-callback": () => finish(""),
      });
      turnstile.execute(id); setTimeout(() => finish(""), 90000);
    } catch (e) { finish(""); }
  });
}
async function explainAnalyze() {
  if (!explainState.img || explainState.busy) return;
  explainState.busy = true;
  explainStatus(mdzPick("نفهم أجزاء الصورة…", "Analyse des parties…", "Understanding the parts…"));
  try {
    const img = explainState.img, sc = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(img.width * sc));
    c.height = Math.max(2, Math.round(img.height * sc));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const token = await explainTurnstileToken();
    const r = await fetch("https://madindz.eu.org/api/story-vision", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "explain", lang: MDZ_LANG,
        image: c.toDataURL("image/jpeg", .85), turnstile: token }),
    });
    const d = await r.json().catch(() => null);
    if (!r.ok || !d || !d.ok) throw new Error("vision");
    explainState.title = String(d.title || "").slice(0, 80);
    explainState.summary = String(d.summary || "").slice(0, 200);
    explainState.parts = explainCleanParts(d.parts);
    if (!explainState.parts.length) explainState.parts = explainCleanParts([{name:mdzPick("جزء 1","Partie 1","Part 1"),x:.3,y:.35,note:""},{name:mdzPick("جزء 2","Partie 2","Part 2"),x:.7,y:.55,note:""},{name:mdzPick("جزء 3","Partie 3","Part 3"),x:.5,y:.8,note:""}]);
    explainState.focus = 0;
    explainRenderParts(); explainDrawPreview();
    explainStatus(mdzPick("راجع الأجزاء وصححها، واضغط الصورة لنقل العلامة المختارة.",
      "Vérifie et corrige les parties ; touche l’image pour déplacer le repère choisi.",
      "Review and correct the parts; tap the image to move the selected marker."));
  } catch (e) {
    if (!explainState.parts.length)
      explainState.parts = explainCleanParts([
        { name: mdzPick("جزء 1","Partie 1","Part 1"), x: .3, y: .35, note: "" },
        { name: mdzPick("جزء 2","Partie 2","Part 2"), x: .7, y: .55, note: "" },
        { name: mdzPick("جزء 3","Partie 3","Part 3"), x: .5, y: .8, note: "" }]);
    explainRenderParts(); explainDrawPreview();
    explainStatus(mdzPick("لم يكتمل الفهم الآلي. اكتب الأجزاء بنفسك واضغط الصورة لوضع العلامات، والفيديو يُصنع على جهازك.",
      "L’analyse automatique n’a pas abouti. Écris les parties et touche l’image pour placer les repères ; la vidéo est créée sur ton appareil.",
      "Automatic understanding did not finish. Write the parts yourself and tap the image to place markers; the video is made on your device."));
  } finally { explainState.busy = false; }
}
function explainWrap(x, text, maxW) {
  const words = String(text || "").split(/\s+/).filter(Boolean), lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; }
    else line = t;
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}
function explainDrawFrame(x, W, H, t, scenes) {
  const img = explainState.img;
  const idx = Math.min(scenes.length - 1, Math.floor(t / scenes[0].dur));
  const sc = scenes[idx], local = Math.max(0, Math.min(1, (t - idx * sc.dur) / sc.dur));
  const ease = local * local * (3 - 2 * local);
  x.fillStyle = "#0b1226"; x.fillRect(0, 0, W, H);
  /* Parallax depth: blurred enlarged copy drifts behind, sharp original
     in front — the scientific drawing itself is never warped. */
  x.save();
  try { x.filter = "blur(28px) brightness(.55)"; } catch (e) {}
  const bs = Math.max(W / img.width, H / img.height) * 1.25;
  x.drawImage(img, (W - img.width * bs) / 2 + (ease - .5) * -26,
    (H - img.height * bs) / 2, img.width * bs, img.height * bs);
  x.restore();
  const area = { x: 44, y: 150, w: W - 88, h: 760 };
  x.save();
  x.beginPath();
  if (x.roundRect) x.roundRect(area.x, area.y, area.w, area.h, 36);
  else x.rect(area.x, area.y, area.w, area.h);
  x.clip(); x.fillStyle = "#ffffff"; x.fillRect(area.x, area.y, area.w, area.h);
  const fit = Math.min(area.w / img.width, area.h / img.height);
  const zoom = sc.part ? 1 + .55 * ease : 1 + .06 * ease;
  const dw = img.width * fit * zoom, dh = img.height * fit * zoom;
  const cx = sc.part ? sc.part.x : .5, cy = sc.part ? sc.part.y : .5;
  let dx = area.x + area.w / 2 - cx * dw, dy = area.y + area.h / 2 - cy * dh;
  dx = Math.min(area.x, Math.max(area.x + area.w - dw, dx));
  dy = Math.min(area.y, Math.max(area.y + area.h - dh, dy));
  if (dw <= area.w) dx = area.x + (area.w - dw) / 2;
  if (dh <= area.h) dy = area.y + (area.h - dh) / 2;
  x.drawImage(img, dx, dy, dw, dh);
  if (sc.part) {
    const px = dx + sc.part.x * dw, py = dy + sc.part.y * dh;
    const r = 34 + 10 * Math.sin(local * 6.28);
    x.beginPath(); x.arc(px, py, r, 0, 6.29);
    x.lineWidth = 7; x.strokeStyle = "#e2497f"; x.stroke();
    x.beginPath(); x.arc(px, py, 9, 0, 6.29);
    x.fillStyle = "#e2497f"; x.fill();
    const ay = Math.min(area.y + area.h - 30, py + r + 64);
    x.beginPath(); x.moveTo(px, ay); x.lineTo(px, py + r + 8);
    x.lineWidth = 6; x.strokeStyle = "#2563eb"; x.stroke();
    x.beginPath(); x.moveTo(px - 13, py + r + 24); x.lineTo(px + 13, py + r + 24);
    x.lineTo(px, py + r + 4); x.closePath(); x.fillStyle = "#2563eb"; x.fill();
  }
  x.restore();
  const grad = x.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "#2563eb"); grad.addColorStop(.55, "#7b4ddb");
  grad.addColorStop(1, "#e2497f");
  x.fillStyle = grad; x.fillRect(0, 0, W, 10);
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = "#ffffff";
  x.font = "800 44px system-ui, sans-serif";
  explainWrap(x, explainState.title || sc.head, W - 120)
    .forEach((ln, i) => x.fillText(ln, W / 2, 78 + i * 52));
  x.font = "800 52px system-ui, sans-serif";
  explainWrap(x, sc.head, W - 110)
    .forEach((ln, i) => x.fillText(ln, W / 2, 985 + i * 62));
  x.font = "600 38px system-ui, sans-serif"; x.fillStyle = "#dbeafe";
  explainWrap(x, sc.note, W - 120)
    .forEach((ln, i) => x.fillText(ln, W / 2, 1125 + i * 50));
  x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(64, H - 44, W - 128, 8);
  x.fillStyle = grad;
  x.fillRect(64, H - 44, (W - 128) * Math.min(1, t / (scenes.length * sc.dur)), 8);
}
async function explainMakeVideo() {
  const parts = explainCleanParts(explainState.parts).filter(p => p.name);
  if (!explainState.img || !parts.length || explainState.busy) {
    explainStatus(mdzPick("اكتب اسم جزء واحد على الأقل أولاً.",
      "Écris d’abord le nom d’au moins une partie.",
      "Write at least one part name first."));
    return;
  }
  explainState.busy = true;
  explainStatus(mdzPick("نصنع الفيديو على جهازك…", "Création de la vidéo sur ton appareil…", "Making the video on your device…"));
  try {
    const dur = 2.6;
    const scenes = [{ head: explainState.title || parts[0].name, note: "", dur },
      ...parts.map(p => ({ head: p.name, note: p.note, part: p, dur })),
      { head: mdzPick("الخلاصة", "Conclusion", "Summary"),
        note: explainState.summary || parts.map(p => p.name).join(" · "), dur }];
    const total = scenes.length * dur, W = 720, H = 1280;
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const x = canvas.getContext("2d");
    explainDrawFrame(x, W, H, 0, scenes);
    const stream = canvas.captureStream(30);
    /* Generated rights-free music: soft pad chords, no audio files. */
    let audioCtx = null;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const dest = audioCtx.createMediaStreamDestination();
      const master = audioCtx.createGain(); master.gain.value = .16;
      master.connect(dest);
      const roots = [220, 196, 261.63, 233.08];
      scenes.forEach((sc, i) => {
        const t0 = audioCtx.currentTime + i * dur;
        [1, 1.189, 1.498].forEach(ratio => {
          const o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = "sine"; o.frequency.value = roots[i % roots.length] * ratio / 2;
          g.gain.setValueAtTime(0, t0);
          g.gain.linearRampToValueAtTime(.5, t0 + .5);
          g.gain.linearRampToValueAtTime(0, t0 + dur);
          o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur);
        });
      });
      dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
    } catch (e) { audioCtx = null; }
    const mime = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4",
      "video/webm;codecs=vp9,opus", "video/webm"]
      .find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
    if (!mime) throw new Error("recorder");
    const rec = new MediaRecorder(stream, { mimeType: mime,
      videoBitsPerSecond: 3500000, audioBitsPerSecond: 96000 });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(resolve => { rec.onstop = resolve; });
    rec.start(250);
    const t0 = performance.now();
    await new Promise(resolve => {
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        if (t >= total) { explainDrawFrame(x, W, H, total - .01, scenes); resolve(); return; }
        explainDrawFrame(x, W, H, t, scenes);
        requestAnimationFrame(tick);
      };
      tick();
    });
    rec.stop(); await done;
    if (audioCtx) audioCtx.close().catch(() => {});
    const type = mime.split(";")[0];
    const blob = new Blob(chunks, { type });
    if (!blob.size) throw new Error("empty");
    const url = URL.createObjectURL(blob);
    const name = "madindz-explain." + (type.includes("mp4") ? "mp4" : "webm");
    $("outVideo").hidden = false; $("outVideo").src = url;
    publishResult(blob, name, type, url, "explainCard");
    explainStatus(mdzPick("الفيديو جاهز. نزّله أو شاركه.",
      "La vidéo est prête. Télécharge-la ou partage-la.",
      "Your video is ready. Download or share it."));
    $("resultActions").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (e) {
    explainStatus(mdzPick("لم يكتمل الفيديو في هذا المتصفح. جرّب متصفحاً أحدث، وصورتك وأجزاؤك باقية هنا.",
      "La vidéo n’a pas pu être créée dans ce navigateur. Essaie un navigateur plus récent ; ton image et tes parties restent ici.",
      "The video could not be made in this browser. Try a newer browser; your image and parts stay here."));
  } finally { explainState.busy = false; }
}
{ const f = $("explainFile");
  if (f) f.addEventListener("change", async () => {
    const file = f.files && f.files[0]; f.value = "";
    if (!file) return;
    try {
      explainState.img = await createImageBitmap(file);
    } catch (e) {
      explainState.img = await new Promise((resolve, reject) => {
        const im = new Image(), u = URL.createObjectURL(file);
        im.onload = () => resolve(im); im.onerror = reject; im.src = u;
      });
    }
    explainState.parts = []; explainState.title = ""; explainState.summary = "";
    $("explainPreview").hidden = false;
    $("explainAnalyze").hidden = false;
    explainRenderParts(); explainDrawPreview();
    explainStatus(mdzPick("اضغط «افهم الأجزاء» أو أضفها بنفسك.",
      "Touche « Comprendre les parties » ou ajoute-les toi-même.",
      "Tap “Understand the parts” or add them yourself."));
  });
  const prev = $("explainPreview");
  if (prev) prev.addEventListener("click", e => {
    const p = explainState.parts[explainState.focus], b = explainState.box;
    if (!p || !b) return;
    const r = prev.getBoundingClientRect();
    const px = (e.clientX - r.left) * prev.width / r.width;
    const py = (e.clientY - r.top) * prev.height / r.height;
    p.x = Math.max(.03, Math.min(.97, (px - b.ox) / b.w));
    p.y = Math.max(.03, Math.min(.97, (py - b.oy) / b.h));
    explainDrawPreview();
  });
  const an = $("explainAnalyze"); if (an) an.onclick = explainAnalyze;
  const mk = $("explainMake"); if (mk) mk.onclick = explainMakeVideo;
  const add = $("explainAdd");
  if (add) add.onclick = () => {
    if (explainState.parts.length >= 6) return;
    explainState.parts.push({ name: "", x: .5, y: .5, note: "" });
    explainState.focus = explainState.parts.length - 1;
    explainRenderParts(); explainDrawPreview();
  };
}
