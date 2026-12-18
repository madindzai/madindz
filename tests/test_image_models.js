/* Image model chain: schnell default, klein quality, SDXL last, dev excluded. */
const fs = require("fs");
const assert = require("assert");
const worker = fs.readFileSync(__dirname + "/../_worker.js", "utf8");
const app = fs.readFileSync(__dirname + "/../app.js", "utf8");

// Extract normalizeText + imagePlan and run them for real.
const norm = worker.match(/function normalizeText[\s\S]*?\n}\n/)[0];
const plan = worker.match(/function imagePlan[\s\S]*?\n}\n/)[0];
eval(norm + plan);

assert.deepStrictEqual(imagePlan("ارسم قطة", "fast").chain,
  ["fast", "quality", "sdxl"], "default schnell first");
assert.deepStrictEqual(imagePlan("ارسم قطة بجودة عالية", "fast").chain,
  ["quality", "fast", "sdxl"], "quality words -> klein first");
assert.deepStrictEqual(imagePlan("صورة عريضة للبحر", "fast").chain,
  ["sdxl", "quality", "fast"], "wide -> SDXL aspect first");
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

// Client intent: generation yes, screenshot/describe no.
const intent = app.match(/function imageGenIntent[\s\S]*?\n}\n/)[0];
eval(intent);
assert.strictEqual(imageGenIntent("ارسم لي قطة في الجزائر"), true);
assert.strictEqual(imageGenIntent("ولّد صورة بجودة عالية"), true);
assert.strictEqual(imageGenIntent("لقطة شاشة"), false);
assert.strictEqual(imageGenIntent("صف الصورة"), false);
assert.strictEqual(imageGenIntent("سلام واش راك"), false);

console.log("image-models OK");
