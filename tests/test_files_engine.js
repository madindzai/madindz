global.window = global;
require('../files.js');
const assert = require('assert');
const fs = require('fs');
(async () => {
  const text = '# اختبار الرياضيات\n## السؤال الأول\nاحسب 2+2\n' +
    '| الاسم | النقطة |\n|---|---|\n| أمين | 18 |\n| سارة | 19 |';
  for (const fmt of ['docx', 'xlsx', 'pptx', 'csv', 'html', 'md', 'txt']) {
    const made = await MADINDZFiles.create(text, fmt);
    assert(made.blob.size > 40, fmt + ' created');
    assert(made.filename.endsWith('.' + fmt), fmt + ' filename');
    if (['docx', 'xlsx', 'pptx'].includes(fmt)) {
      const got = await MADINDZFiles.extract(new File([made.blob], 'x.' + fmt));
      assert(got.text.includes('أمين'), fmt + ' Arabic roundtrip');
    }
  }
  const index = fs.readFileSync('index.html', 'utf8');
  const main = fs.readFileSync('madindz.js', 'utf8');
  assert(index.includes('.pdf,.docx,.xlsx,.pptx'));
  assert(main.includes('loadFilesEngine'));
  assert(main.includes("['pdf','PDF']"));
  assert(!main.includes("a.download='madindz-result.txt'"));
  console.log('files engine ok');
})().catch(e => { console.error(e); process.exit(1); });
