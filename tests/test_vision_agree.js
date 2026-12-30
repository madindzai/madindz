/* Vision root cause: Llama 3.2 Vision 403/5016 until Meta license
   "agree" submitted once; fallbacks must cover scout/Groq. */
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const w=fs.readFileSync('_worker.js','utf8');
const seg=w.split('MDZ_VISION_PURE_START')[1].split('MDZ_VISION_PURE_END')[0];
const cat=w.match(/function aiErrorCategory[\s\S]*?\n}/)[0];
let calls=[];
async function aiRun(env,model,inputs){
  calls.push({model,inputs});
  if(inputs.prompt==='agree')return{response:'agreed'};
  if(model.includes('llama-3.2')&&!calls.some(c=>c.inputs.prompt==='agree'))
    throw new Error('AiError: Model Agreement 5016 submit the prompt agree');
  if(model.includes('llama-3.2'))return{response:'هاتف Galaxy A15 5G أبيض'};
  return{choices:[{message:{content:'scout reply'}}]};
}
eval('const VISION_MODEL="@cf/meta/llama-3.2-11b-vision-instruct",VISION_MODEL2="@cf/meta/llama-4-scout-17b-16e-instruct";'+cat+seg);
(async()=>{
  const bytes=new Uint8Array([255,216,255,224,1,2,3]); // real JPEG magic
  const out=await workersVision({},'صِف الصورة',bytes,'data:image/jpeg;base64,/9j/4A==',{max_tokens:600,temperature:.2});
  ok(out.reply.includes('Galaxy'),'agree then retry answers');
  ok(calls[1].inputs.prompt==='agree','agree submitted once');
  ok(Array.isArray(calls[0].inputs.image)&&calls[0].inputs.image[0]===255,'image bytes payload');
  // scout fallback when 3.2 empty/fails after agree
  calls=[];let first=true;
  aiRun=async(env,model,inputs)=>{calls.push({model,inputs});
    if(model.includes('llama-3.2'))throw new Error('quota 429');
    return{choices:[{message:{content:'وصف من Scout'}}]};};
  const out2=await workersVision({},'p',bytes,'data:image/jpeg;base64,/9j/4A==',{max_tokens:10,temperature:.2});
  ok(out2.provider==='workers-ai-scout'&&out2.reply.includes('Scout'),'scout fallback');
  const scout=calls.find(c=>c.model.includes('scout'));
  ok(scout.inputs.messages[0].content[1].image_url.url.startsWith('data:image/jpeg'),'scout image_url data uri');
  ok(w.includes('env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b"'),'groq vision fallback is catalog model');
  ok(w.indexOf('groq-vision-fallback')<w.indexOf('openrouter-vision-fallback'),'groq before openrouter');
  ok(w.includes('الصورة أمامك الآن'),'compact vision prompt, no full system');
  ok(!/return system\+"\\n"\+SKILLS\.image/.test(w),'vision prompt not full system');
  ok(w.includes('analytics(env, "vision_fail", aiErrorCategory(e), 0)'),'failure category logged');
  console.log(`vision_agree ${n-f}/${n}`);process.exit(f?1:0);
})();
