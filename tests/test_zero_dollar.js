/* Zero-dollar guard: $0/month, no card, no paid model ever. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const w=fs.readFileSync(path.join(__dirname,'..','_worker.js'),'utf8');
function ex(a,b){const i=w.indexOf(a),j=w.indexOf(b,i);assert(i>=0&&j>i,a);return w.slice(i,j);}
let n=0;const fails=[];const ok=(c,l)=>{n++;if(!c)fails.push(l);};

// Extract guard + providerModel + coolProvider and run them for real.
const code=ex('const FREE_MODEL_ALLOWLIST','const providerCooldown');
const api=new Function(code+';return {FREE_MODEL_ALLOWLIST,zeroDollarModel,providerModel,coolProvider,providerCooldown:typeof providerCooldown!=="undefined"?providerCooldown:null};')();

// Paid/unknown overrides fall back to free defaults, every provider.
ok(api.zeroDollarModel('groq','openai/gpt-5-paid','openai/gpt-oss-20b')==='openai/gpt-oss-20b','groq paid blocked');
ok(api.zeroDollarModel('gemini','gemini-3-pro','gemini-3.5-flash-lite')==='gemini-3.5-flash-lite','gemini pro blocked');
ok(api.zeroDollarModel('sambanova','Meta-Llama-405B','gpt-oss-120b')==='gpt-oss-120b','sambanova paid blocked');
ok(api.zeroDollarModel('nvidia','paid/model','openai/gpt-oss-20b')==='openai/gpt-oss-20b','nvidia paid blocked');
ok(api.zeroDollarModel('openrouter','openai/gpt-5','openrouter/free')==='openrouter/free','openrouter paid blocked');
ok(api.zeroDollarModel('openrouter','z-ai/glm-5.3:free','openrouter/free')==='z-ai/glm-5.3:free','openrouter free kept');
ok(api.zeroDollarModel('groq','qwen/qwen3.8-27b','x')==='qwen/qwen3.8-27b','groq free kept');
ok(api.zeroDollarModel('groq','', 'openai/gpt-oss-20b')==='openai/gpt-oss-20b','empty override fallback');
ok(api.zeroDollarModel('unknown','anything','fb')==='fb','unknown provider blocked');

// providerModel: env override cannot spend.
const pr={id:'groq',modelEnv:'GROQ_MODEL',models:{fast:'openai/gpt-oss-20b',complex:'openai/gpt-oss-120b'}};
ok(api.providerModel({GROQ_MODEL:'paid-model'},pr,{tier:'fast'})==='openai/gpt-oss-20b','providerModel paid env blocked');
ok(api.providerModel({GROQ_MODEL:'openai/gpt-oss-120b'},pr,{tier:'fast'})==='openai/gpt-oss-120b','providerModel free env kept');
ok(api.providerModel({},pr,{tier:'complex'})==='openai/gpt-oss-120b','providerModel default');

// Every default model in FREE_PROVIDERS is allowlisted.
const prov=ex('const FREE_PROVIDERS','function providerModel');
for(const m of prov.matchAll(/"(openai\/gpt-oss-[^"]+|qwen\/[^"]+|gemini-[^"]+|gpt-oss-120b)"/g)){
  const id=m[1];
  const all=Object.values(api.FREE_MODEL_ALLOWLIST).flat();
  ok(all.includes(id),'default allowlisted '+id);
}

// OpenRouter: :free rule + max_price zero on the wire.
ok(w.includes('max_price: { prompt: 0, completion: 0 }'),'openrouter max_price 0');
ok(/v === "openrouter\/free" \|\| v\.endsWith\(":free"\)/.test(w),'openrouter free rule');

// Workers AI: only @cf ids reach env.AI.run.
ok(w.includes('startsWith("@cf/")')&&w.includes('zero_dollar_blocked'),'workers ai guard');
const aiModels=[...w.matchAll(/"(?:@cf\/[^"]+)"/g)].map(m=>m[0]);
ok(aiModels.length>5,'workers models present '+aiModels.length);

// 402 cools long (free credit exhausted -> silent free fallback).
ok(/status === 402[\s\S]{0,80}6 \* 3600/.test(w),'402 long cooldown');

// Groq modality overrides guarded (vision/whisper/tts).
for(const k of ['GROQ_VISION_MODEL','GROQ_WHISPER_MODEL','GROQ_TTS_MODEL'])
  ok(new RegExp('zeroDollarModel\\("groq",\\s*\\n?\\s*env\\.'+k).test(w),k+' guarded');
// Gemini fallback chain allowlist-filtered.
ok(w.includes('.filter(m => FREE_MODEL_ALLOWLIST.gemini.includes(m))'),'gemini chain filtered');

// Health declares it; bridge stays honestly locked.
ok(w.includes('zero_dollar: true'),'health zero_dollar');
ok(w.includes('remote_bridge: false'),'bridge locked');

// No paid-plan hooks in code: no billing/checkout/upgrade endpoints.
ok(!/checkout|billing\/|upgrade-plan|payment_method/i.test(w),'no payment paths');

if(fails.length){console.error('FAIL '+fails.length+'/'+n);fails.forEach(f=>console.error(' - '+f));process.exit(1);}
console.log('test_zero_dollar '+n+'/'+n);
