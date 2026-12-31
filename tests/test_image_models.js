/* Image model chain: klein quality default, schnell fast fallback, SDXL last, dev excluded. */
const fs = require("fs");
const assert = require("assert");
const worker = fs.readFileSync(__dirname + "/../_worker.js", "utf8");

// Extract normalizeText + imagePlan and run them for real.
const norm = worker.match(/function normalizeText[\s\S]*?\n}\n/)[0];
const plan = worker.match(/function imagePlan[\s\S]*?\n}\n/)[0];
eval(norm + plan);

assert.deepStrictEqual(imagePlan("ارسم قطة", "fast").chain,
  ["quality", "fast", "sdxl"], "default klein first");
assert.deepStrictEqual(imagePlan("ارسم قطة بجودة عالية", "fast").chain,
  ["quality", "fast", "sdxl"], "quality words -> klein first");
assert.deepStrictEqual(imagePlan("صورة عريضة للبحر", "fast").chain,
  ["quality", "fast", "sdxl"], "wide -> klein aspect first");
assert.deepStrictEqual(imagePlan("ارسم قطة", "quality").chain[0], "quality");
assert.strictEqual(imagePlan("صورة طويلة ريلز", "fast").size.height, 1344);

// Exact official model ids; dev / klein-9b never in the free chain.
for (const id of ["@cf/black-forest-labs/flux-1-schnell",
  "@cf/black-forest-labs/flux-2-klein-4b",
  "@cf/bytedance/stable-diffusion-xl-lightning"])
  assert(worker.includes(id), id);
assert(!/IMAGE_MODELS = \{[^}]*flux-2-dev/.test(worker), "dev excluded");
assert(!/IMAGE_MODELS = \{[^}]*klein-9b/.test(worker), "klein-9b excluded");
assert(worker.includes('"/api/image-gen": handleImageGen'));
assert(worker.includes("verifyTurnstile(request, env, body.turnstile)"));
assert(worker.includes("multipart"), "klein multipart input");

console.log("image-models OK");
