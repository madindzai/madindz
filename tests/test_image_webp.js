const fs=require('fs'),assert=require('assert');const m=fs.readFileSync('madindz.js','utf8');
assert(m.includes("webp|bmp|avif"),'webp by extension');
assert(m.includes('new Image()'),'decode fallback');
assert(!m.includes("(q||'صورة سلعة')"),'no product label');
assert(!m.includes("return'merchant';return'general'"),'image alone not merchant');
assert(m.includes('دون افتراض أنها سلعة'),'no product assumption prompt');
assert((m.match(/msgImg/g)||[]).length>=2,'thumbnail both paths');
console.log('image_webp 6/6');
