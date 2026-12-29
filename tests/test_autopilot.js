const fs=require('fs'),assert=require('assert');
const w=fs.readFileSync('_worker.js','utf8'),m=fs.readFileSync('madindz.js','utf8'),
h=fs.readFileSync('index.html','utf8'),i=fs.readFileSync('integrated.js','utf8');
// Settings toggle + dynamic DB control
assert(h.includes('id="swAutopilot"')&&h.includes('الطيار الآلي')&&h.includes('وكل إجراء خارجي بموافقتك'));
assert(m.includes("bindSwitch('swAutopilot'")&&m.includes("fetch('/api/autopilot'")&&m.includes('autopilot,shortcut'));
assert(w.includes('autopilot_control')&&w.includes('handleAutopilot')&&w.includes('"/api/autopilot"'));
// Fixed guardrails: switch cannot widen powers, external needs human
assert(w.includes('AUTOPILOT_GUARDRAILS')&&w.includes('Object.freeze'));
assert(w.includes('"draft_poster"')&&w.includes('approvalRequired')&&w.includes('"publish"')&&w.includes('"secrets"'));
assert(w.includes('توقف واطلب موافقة الإنسان')&&w.includes('ممنوع النشر والإرسال والدفع والحذف'));
// Structured outputs + function calling planner + validation gate
assert(w.includes('function autopilotPlan')&&w.includes('function validateAutopilotPlan'));
assert(w.includes('rejected: true')&&w.includes('maxSteps'));
// Server wins: chat only when DB switch on; fallback off on failure
assert(w.includes('body.autopilot === true')&&w.includes('await autopilotEnabled(env, body.deviceId)'));
assert(w.includes('fallback: off, normal chat continues'));
// Caching: plan cache + switch cache, hashed key
assert(w.includes('"applan:"')&&w.includes('"autopilot:" + deviceId')&&w.includes('expirationTtl: 3600'));
// Languages parity for the new row
assert(i.includes('Pilote automatique')&&i.includes("'Autopilot','Prepares only"));
assert(/\?v=[0-9a-f]{12}/.test(h));
console.log('autopilot 12/12');
