/* Guards: nothing left behind — tech approval handoff to wing,
   per-tool studio results, server memory list/delete-one,
   wipe includes tech tasks. */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; if (!cond) console.log("FAIL", name); };

const worker = read("_worker.js");
ok("memory list action", worker.includes('body.action === "list"'));
ok("memory delete_one", worker.includes('body.action === "delete_one"'));
ok("delete_one scoped to device", /DELETE FROM memories WHERE id=\? AND device_id=\?/.test(worker));
ok("delete_one removes vector first", worker.indexOf("deleteVectors(env, [id])") > 0 &&
  worker.indexOf("deleteVectors(env, [id])") < worker.indexOf("memory_deleted_one"));
ok("no tech handoff", !worker.includes("/api/tech"));

const studio = read("studio/studio.js");
ok("studio per-tool results", studio.includes("resultByTool"));
ok("studio restores own result", studio.includes("resultByTool[name]"));
ok("studio no handoff", !studio.includes("/api/tech"));

const poster = read("poster/index.html");
ok("poster no handoff", !poster.includes("techHandoff"));

const extras = read("extras.js");
ok("extras lists server memories", extras.includes("action:'list'"));
ok("extras deletes one server memory", extras.includes("action:'delete_one'"));

const main = read("madindz.js");
ok("wipe deletes tech db", main.includes("await techDbDelete()") && main.includes("deleteDatabase('madindz-tech')"));
ok("legacy tech storage erased silently", main.includes("madindz-tech-draft"));

ok("hijri date answer calculated", worker.includes("hijriEventAnswer") && worker.includes("islamic-umalqura"));
ok("moon sighting certainty", worker.includes("رؤية الهلال"));
ok("title fusha", !read("integrated.js").includes("هاك نتيجة"));
ok("chips once", read("madindz.js").includes("querySelectorAll('.acts')"));
ok("prompt identity+goal", worker.includes("الهوية: أنا MADINDZ") && worker.includes("النتيجة المطلوبة أولاً"));
ok("prompt franco understanding", worker.includes("3=ع، 7=ح، 9=ق، 5=خ"));
ok("prompt maghrebi+fr+en", worker.includes("الجزائرية والتونسية والمغربية") && worker.includes("والفرنسية والإنجليزية"));
ok("prompt no hallucination dates", worker.includes("لا تُخمَّن أبداً"));
ok("prompt follow-up context", worker.includes("تُكمل ما قبلها"));
console.log(`test_nothing_left ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
