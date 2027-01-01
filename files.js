/* MADINDZ Files: lazy, on-device read/create. No upload, no CDN. */
(function () {
  'use strict';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clean = s => String(s || '').replace(/\r/g, '').trim();
  function parseDoc(text) {
    const lines = clean(text).split('\n');
    const title = (lines.find(x => x.trim()) || 'MADINDZ')
      .replace(/^#+\s*/, '').replace(/\*\*/g, '').slice(0, 120);
    const blocks = [], tables = [];
    let table = [];
    const flush = () => {
      if (table.length) { blocks.push({ type: 'table', rows: table }); tables.push(table); table = []; }
    };
    for (const raw of lines) {
      const line = raw.trim();
      if (/^\|.*\|$/.test(line)) {
        if (/^\|[\s:|-]+\|$/.test(line)) continue;
        table.push(line.slice(1, -1).split('|').map(x => x.trim().replace(/\*\*/g, '')));
        continue;
      }
      flush();
      if (!line) continue;
      const h = line.match(/^(#{1,3})\s+(.+)$/);
      if (h) blocks.push({ type: 'heading', level: h[1].length, text: h[2].replace(/\*\*/g, '') });
      else blocks.push({ type: 'paragraph', text: line.replace(/\*\*/g, '') });
    }
    flush();
    return { title, blocks, tables, text: clean(text) };
  }
  const CRC = (() => {
    const t = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return bytes => {
      let c = 0xffffffff;
      for (const b of bytes) c = t[(c ^ b) & 255] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    };
  })();
  function zipStore(files) {
    const parts = [], central = [];
    let offset = 0;
    const u16 = n => [n & 255, (n >>> 8) & 255];
    const u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
    for (const [name, content] of Object.entries(files)) {
      const nameB = enc.encode(name);
      const data = typeof content === 'string' ? enc.encode(content) : content;
      const crc = CRC(data);
      const local = new Uint8Array([80, 75, 3, 4, ...u16(20), ...u16(0x800),
        ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length),
        ...u32(data.length), ...u16(nameB.length), ...u16(0)]);
      parts.push(local, nameB, data);
      central.push(new Uint8Array([80, 75, 1, 2, ...u16(20), ...u16(20),
        ...u16(0x800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc),
        ...u32(data.length), ...u32(data.length), ...u16(nameB.length),
        ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nameB);
      offset += local.length + nameB.length + data.length;
    }
    const centralSize = central.reduce((a, x) => a + x.length, 0);
    const end = new Uint8Array([80, 75, 5, 6, ...u16(0), ...u16(0),
      ...u16(Object.keys(files).length), ...u16(Object.keys(files).length),
      ...u32(centralSize), ...u32(offset), ...u16(0)]);
    return new Blob([...parts, ...central, end], { type: 'application/zip' });
  }
  async function unzip(buf) {
    const b = new Uint8Array(buf), view = new DataView(buf), out = {};
    let eocd = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--)
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('zip');
    let p = view.getUint32(eocd + 16, true);
    const count = view.getUint16(eocd + 10, true);
    for (let i = 0; i < count; i++) {
      if (view.getUint32(p, true) !== 0x02014b50) break;
      const method = view.getUint16(p + 10, true);
      const size = view.getUint32(p + 20, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const commentLen = view.getUint16(p + 32, true);
      const local = view.getUint32(p + 42, true);
      const name = dec.decode(b.slice(p + 46, p + 46 + nameLen));
      const lName = view.getUint16(local + 26, true);
      const lExtra = view.getUint16(local + 28, true);
      const start = local + 30 + lName + lExtra;
      const raw = b.slice(start, start + size);
      if (method === 0) out[name] = raw;
      else if (method === 8 && typeof DecompressionStream !== 'undefined') {
        const stream = new Blob([raw]).stream()
          .pipeThrough(new DecompressionStream('deflate-raw'));
        out[name] = new Uint8Array(await new Response(stream).arrayBuffer());
      }
      p += 46 + nameLen + extraLen + commentLen;
    }
    return out;
  }
  const xmlText = (xml, tag) => {
    const out = [], re = new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + tag + '>', 'g');
    let m;
    while ((m = re.exec(xml))) out.push(m[1].replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'").replace(/&amp;/g, '&'));
    return out;
  };
  async function extract(file) {
    const name = String(file.name || 'file');
    const ext = (name.split('.').pop() || '').toLowerCase();
    if (file.size > 10 * 1024 * 1024) throw new Error('too_large');
    if (['txt', 'md', 'csv'].includes(ext)) return { kind: ext, text: await file.text() };
    const buf = await file.arrayBuffer();
    if (ext === 'pdf') return { kind: 'pdf', text: await pdfText(buf) };
    const files = await unzip(buf);
    const get = n => files[n] ? dec.decode(files[n]) : '';
    if (ext === 'docx') {
      const xml = get('word/document.xml');
      const paras = xml.split(/<w:p[\s>]/).slice(1)
        .map(p => xmlText(p, 'w:t').join('')).filter(x => x.trim());
      return { kind: 'docx', text: paras.join('\n') };
    }
    if (ext === 'xlsx') {
      const shared = get('xl/sharedStrings.xml').split(/<si>/).slice(1)
        .map(x => xmlText(x, 't').join(''));
      const sheets = Object.keys(files).filter(x => /^xl\/worksheets\/sheet\d+\.xml$/.test(x)).sort();
      const text = sheets.map((sheet, si) => {
        const rows = get(sheet).split(/<row[\s>]/).slice(1).map(row => {
          const cells = [];
          const re = /<c[^>]*(?:\st="([^"]*)")?[^>]*>([\s\S]*?)<\/c>/g;
          let m;
          while ((m = re.exec(row))) {
            const v = xmlText(m[2], 'v')[0] ?? xmlText(m[2], 't').join('');
            cells.push(m[1] === 's' ? (shared[Number(v)] || '') : v);
          }
          return cells.join(' | ');
        }).filter(x => x.replace(/[|\s]/g, ''));
        return '[ورقة ' + (si + 1) + ']\n' + rows.join('\n');
      }).join('\n\n');
      return { kind: 'xlsx', text };
    }
    if (ext === 'pptx') {
      const slides = Object.keys(files).filter(x => /^ppt\/slides\/slide\d+\.xml$/.test(x))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      return { kind: 'pptx', text: slides.map((s, i) =>
        '[شريحة ' + (i + 1) + ']\n' + xmlText(get(s), 'a:t').join('\n')).join('\n\n') };
    }
    throw new Error('unsupported');
  }
  async function pdfText(buf) {
    const raw = dec.decode(new Uint8Array(buf));
    const chunks = [];
    const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let m, page = 0;
    while ((m = streamRe.exec(raw))) {
      let content = m[1];
      const bytes = Uint8Array.from(content, c => c.charCodeAt(0) & 255);
      try {
        if (typeof DecompressionStream !== 'undefined') {
          const stream = new Blob([bytes]).stream()
            .pipeThrough(new DecompressionStream('deflate'));
          content = dec.decode(await new Response(stream).arrayBuffer());
        }
      } catch (e) { /* plain stream */ }
      const texts = [];
      const re = /\((?:\\.|[^\\)])*\)\s*Tj|<([0-9A-Fa-f\s]+)>\s*Tj|\[([\s\S]*?)\]\s*TJ/g;
      let t;
      while ((t = re.exec(content))) {
        if (t[1]) {
          const hex = t[1].replace(/\s/g, '');
          const bs = [];
          for (let i = 0; i + 1 < hex.length; i += 2) bs.push(parseInt(hex.slice(i, i + 2), 16));
          texts.push(bs[0] === 0xfe && bs[1] === 0xff
            ? new TextDecoder('utf-16be').decode(new Uint8Array(bs.slice(2)))
            : dec.decode(new Uint8Array(bs)));
        } else {
          const src = t[2] || t[0];
          for (const s of src.matchAll(/\((?:\\.|[^\\)])*\)/g))
            texts.push(s[0].slice(1, -1).replace(/\\([()\\])/g, '$1')
              .replace(/\\n/g, '\n').replace(/\\r/g, ''));
        }
      }
      const joined = texts.join(' ').replace(/\s+/g, ' ').trim();
      if (joined.length > 20) chunks.push('[صفحة ' + (++page) + ']\n' + joined);
    }
    if (!chunks.join('').trim()) throw new Error('pdf_no_text');
    return chunks.join('\n\n');
  }
  function docx(doc) {
    const body = doc.blocks.map(b => {
      if (b.type === 'table') return '<w:tbl>' + b.rows.map(r => '<w:tr>' +
        r.map(c => '<w:tc><w:p><w:r><w:t xml:space="preserve">' + esc(c) +
          '</w:t></w:r></w:p></w:tc>').join('') + '</w:tr>').join('') + '</w:tbl>';
      const size = b.type === 'heading' ? 32 - b.level * 4 : 24;
      return '<w:p><w:pPr><w:bidi/></w:pPr><w:r><w:rPr><w:rtl/><w:sz w:val="' +
        size + '"/>' + (b.type === 'heading' ? '<w:b/>' : '') +
        '</w:rPr><w:t xml:space="preserve">' + esc(b.text) + '</w:t></w:r></w:p>';
    }).join('');
    return zipStore({
      '[Content_Types].xml': '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
      '_rels/.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      'word/document.xml': '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>'
    });
  }
  function xlsx(doc) {
    const rows = doc.tables[0] || doc.blocks.filter(b => b.type !== 'table')
      .map(b => b.text.split(/\t|،|,/).map(x => x.trim()));
    const col = n => { let s = ''; n++; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };
    const sheet = rows.map((r, i) => '<row r="' + (i + 1) + '">' + r.map((c, j) => {
      const num = /^-?\d+(?:\.\d+)?$/.test(String(c).trim());
      return '<c r="' + col(j) + (i + 1) + '"' + (num ? '' : ' t="inlineStr"') + '>' +
        (num ? '<v>' + esc(c) + '</v>' : '<is><t>' + esc(c) + '</t></is>') + '</c>';
    }).join('') + '</row>').join('');
    return zipStore({
      '[Content_Types].xml': '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
      '_rels/.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml': '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="MADINDZ" sheetId="1" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/worksheets/sheet1.xml': '<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><sheetData>' + sheet + '</sheetData></worksheet>'
    });
  }
  function pptx(doc) {
    const slides = [];
    let cur = { title: doc.title, lines: [] };
    for (const b of doc.blocks) {
      if (b.type === 'heading' && cur.lines.length) { slides.push(cur); cur = { title: b.text, lines: [] }; }
      else if (b.type === 'table') cur.lines.push(...b.rows.map(r => r.join(' | ')));
      else if (b.text !== doc.title) cur.lines.push(b.text);
      if (cur.lines.length >= 8) { slides.push(cur); cur = { title: doc.title, lines: [] }; }
    }
    if (cur.lines.length || !slides.length) slides.push(cur);
    const files = {
      '[Content_Types].xml': '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>' +
        slides.map((_, i) => '<Override PartName="/ppt/slides/slide' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>').join('') + '</Types>',
      '_rels/.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>',
      'ppt/presentation.xml': '<?xml version="1.0"?><p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><p:sldIdLst>' +
        slides.map((_, i) => '<p:sldId id="' + (256 + i) + '" r:id="rId' + (i + 1) + '"/>').join('') +
        '</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/></p:presentation>',
      'ppt/_rels/presentation.xml.rels': '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        slides.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide' + (i + 1) + '.xml"/>').join('') + '</Relationships>'
    };
    slides.forEach((s, i) => {
      const shape = (id, y, text, size, bold) =>
        '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="Text"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>' +
        '<p:spPr><a:xfrm><a:off x="685800" y="' + y + '"/><a:ext cx="10820400" cy="900000"/></a:xfrm></p:spPr>' +
        '<p:txBody><a:bodyPr wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr rtl="1"/><a:r><a:rPr lang="ar-DZ" sz="' + size + '"' +
        (bold ? ' b="1"' : '') + '/><a:t>' + esc(text) + '</a:t></a:r></a:p></p:txBody></p:sp>';
      files['ppt/slides/slide' + (i + 1) + '.xml'] =
        '<?xml version="1.0"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree>' +
        shape(2, 457200, s.title, 3200, true) +
        s.lines.map((line, j) => shape(3 + j, 1500000 + j * 600000, line, 2000, false)).join('') +
        '</p:spTree></p:cSld></p:sld>';
    });
    return zipStore(files);
  }
  async function pdf(doc) {
    if (typeof document === 'undefined') throw new Error('pdf_browser');
    const canvas = document.createElement('canvas');
    canvas.width = 1240; canvas.height = 1754;
    const x = canvas.getContext('2d');
    const pages = [];
    let y = 120;
    const newPage = () => {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1240, 1754);
      x.fillStyle = '#111827'; x.textAlign = 'right'; y = 120;
    };
    const wrap = (text, size, bold) => {
      x.font = (bold ? '700 ' : '') + size + 'px system-ui, sans-serif';
      const words = String(text).split(/\s+/), lines = [];
      let line = '';
      for (const w of words) {
        if (x.measureText(line + ' ' + w).width > 1040 && line) { lines.push(line); line = w; }
        else line = line ? line + ' ' + w : w;
      }
      if (line) lines.push(line);
      return lines;
    };
    newPage();
    for (const b of doc.blocks) {
      const rows = b.type === 'table' ? b.rows.map(r => r.join(' | ')) : [b.text];
      for (const row of rows) {
        const size = b.type === 'heading' ? 44 - b.level * 5 : 32;
        for (const line of wrap(row, size, b.type === 'heading')) {
          if (y > 1640) { pages.push(canvas.toDataURL('image/jpeg', .88)); newPage(); }
          x.font = (b.type === 'heading' ? '700 ' : '') + size + 'px system-ui, sans-serif';
          x.fillText(line, 1140, y); y += size * 1.55;
        }
        y += 18;
      }
    }
    pages.push(canvas.toDataURL('image/jpeg', .88));
    const objects = [], offsets = [];
    const add = s => { objects.push(typeof s === 'string' ? enc.encode(s) : s); return objects.length; };
    const pageIds = [], contentIds = [], imageIds = [];
    add('<< /Type /Catalog /Pages 2 0 R >>');
    add('');
    for (const dataUrl of pages) {
      const jpeg = Uint8Array.from(atob(dataUrl.split(',')[1]), c => c.charCodeAt(0));
      const imgId = add(new Uint8Array([...enc.encode(
        '<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 ' +
        '/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        jpeg.length + ' >>\nstream\n'), ...jpeg, ...enc.encode('\nendstream')]));
      const content = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
      const contentId = add('<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
      const pageId = add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ' +
        '/Resources << /XObject << /Im0 ' + imgId + ' 0 R >> >> /Contents ' + contentId + ' 0 R >>');
      imageIds.push(imgId); contentIds.push(contentId); pageIds.push(pageId);
    }
    objects[1] = enc.encode('<< /Type /Pages /Kids [' +
      pageIds.map(id => id + ' 0 R').join(' ') + '] /Count ' + pageIds.length + ' >>');
    let out = [enc.encode('%PDF-1.4\n')], pos = out[0].length;
    objects.forEach((obj, i) => {
      offsets[i] = pos;
      const head = enc.encode((i + 1) + ' 0 obj\n'), tail = enc.encode('\nendobj\n');
      out.push(head, obj, tail); pos += head.length + obj.length + tail.length;
    });
    const xref = pos;
    let tail = 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
    for (const off of offsets) tail += String(off).padStart(10, '0') + ' 00000 n \n';
    tail += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    out.push(enc.encode(tail));
    return new Blob(out, { type: 'application/pdf' });
  }
  async function create(text, format) {
    const doc = parseDoc(text);
    const base = doc.title.replace(/[^\p{L}\p{N} -]/gu, '').trim().slice(0, 50) || 'madindz-result';
    let blob;
    if (format === 'docx') blob = docx(doc);
    else if (format === 'xlsx') blob = xlsx(doc);
    else if (format === 'pptx') blob = pptx(doc);
    else if (format === 'pdf') blob = await pdf(doc);
    else if (format === 'csv') {
      const rows = doc.tables[0] || doc.blocks.map(b => [b.text || '']);
      blob = new Blob(['\ufeff' + rows.map(r => r.map(c =>
        '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')],
        { type: 'text/csv;charset=utf-8' });
    } else if (format === 'ics') { const m=doc.text.match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);const dt=m?m[1]+m[2]+m[3]+'T'+m[4]+m[5]+'00':'';const end=m?m[1]+m[2]+m[3]+'T'+String((+m[4]+1)%24).padStart(2,'0')+m[5]+'00':'';blob=new Blob(['BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//MADINDZ//AR\r\nBEGIN:VEVENT\r\nUID:'+Date.now()+'@madindz.eu.org\r\nDTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z\r\n'+(dt?'DTSTART:'+dt+'\r\nDTEND:'+end+'\r\n':'')+'SUMMARY:'+doc.title+'\r\nDESCRIPTION:'+doc.text.replace(/\n/g,'\\n')+'\r\nEND:VEVENT\r\nEND:VCALENDAR'],{type:'text/calendar'}); } else if (format === 'html') {
      blob = new Blob(['<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>' +
        esc(doc.title) + '</title><body bgcolor="#14112a" text="#ffffff" style="font-family:system-ui;line-height:1.8;max-width:800px;margin:auto;padding:24px">' +
        doc.blocks.map(b => b.type === 'table'
          ? '<table border="1" cellspacing="0" cellpadding="8">' + b.rows.map(r =>
            '<tr>' + r.map(c => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</table>'
          : '<' + (b.type === 'heading' ? 'h' + b.level : 'p') + '>' + esc(b.text) +
            '</' + (b.type === 'heading' ? 'h' + b.level : 'p') + '>').join('') + '</body></html>'],
        { type: 'text/html;charset=utf-8' });
    } else blob = new Blob([doc.text], { type: 'text/plain;charset=utf-8' });
    const ext = format === 'md' ? 'md' : format;
    return { blob, filename: base + '.' + ext, title: doc.title,
      preview: doc.text.slice(0, 600), blocks: doc.blocks.length,
      tables: doc.tables.length };
  }
  async function safeFile(f){try{if(!f||!f.size||f.size>10485760)return false;const ext=(String(f.name||'').split('.').pop()||'').toLowerCase();if(!['png','jpg','jpeg','gif','webp','bmp','avif','txt','md','csv','pdf','docx','xlsx','pptx'].includes(ext))return false;const head=new Uint8Array(await f.slice(0,16).arrayBuffer());const ascii=String.fromCharCode(...head);if(ascii.startsWith('MZ')||(head[0]===0x7f&&ascii.slice(1,4)==='ELF')||ascii.startsWith('#!'))return false;if(ext==='pdf')return ascii.startsWith('%PDF-');if(['docx','xlsx','pptx'].includes(ext))return head[0]===0x50&&head[1]===0x4b;if(ext==='png')return head[0]===0x89&&ascii.slice(1,4)==='PNG';if(ext==='jpg'||ext==='jpeg')return head[0]===0xff&&head[1]===0xd8;if(ext==='gif')return ascii.startsWith('GIF8');if(ext==='webp')return ascii.startsWith('RIFF')&&ascii.slice(8,12)==='WEBP';if(['txt','md','csv'].includes(ext)){const sample=await f.slice(0,4096).text();return !sample.includes('\0')&&!/<\s*(script|html|iframe)/i.test(sample)}return true}catch(e){return false}}
async function saveDrive(text){const cfg=await (await fetch('/api/drive/config')).json();if(!cfg.ok)throw new Error('drive-off');await new Promise((res,rej)=>{if(window.google&&google.accounts)return res();const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)});const token=await new Promise((res,rej)=>{const client=google.accounts.oauth2.initTokenClient({client_id:cfg.clientId,scope:'https://www.googleapis.com/auth/drive.file',callback:r=>r&&r.access_token?res(r.access_token):rej(new Error('drive-denied'))});client.requestAccessToken()});const auth={Authorization:'Bearer '+token};const q=encodeURIComponent("name='MADINDZ' and mimeType='application/vnd.google-apps.folder' and trashed=false");let list=await (await fetch('https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id)',{headers:auth})).json();let folder=list.files&&list.files[0]&&list.files[0].id;if(!folder){const made=await (await fetch('https://www.googleapis.com/drive/v3/files',{method:'POST',headers:{...auth,'content-type':'application/json'},body:JSON.stringify({name:'MADINDZ',mimeType:'application/vnd.google-apps.folder'})})).json();folder=made.id}if(!folder)throw new Error('drive-folder');const file=await create(text,'md');const form=new FormData();form.append('metadata',new Blob([JSON.stringify({name:file.filename,parents:[folder]})],{type:'application/json'}));form.append('file',file.blob);const up=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:auth,body:form});if(!up.ok)throw new Error('drive-upload');return file.filename}
function dBtn(box,text,toast){const b=document.createElement('button');b.type='button';b.textContent='Google Drive';b.onclick=async()=>{b.disabled=true;try{const name=await saveDrive(text);toast('تحفظ في Drive داخل مجلد MADINDZ: '+name);box.remove()}catch(e){b.disabled=false;toast('Drive للمسجلين — سجل دخولك ولا نزّل الملف.')}};box.appendChild(b)}
async function fluxCard(host,q,toast,getToken){const d=document.createElement('div');d.style.cssText='background:none;border:0;padding:0;box-shadow:none';d.innerHTML='<p class="proMeta">نولّد الصورة…</p>';host.style.cssText='background:none;border:0;box-shadow:none;padding:0';host.querySelector('.tag')?.remove();host.appendChild(d);try{const tok=await getToken();const r=await fetch('/api/image-gen',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:q,turnstile:tok})});const j=await r.json();if(!r.ok||!j.image)throw new Error(j.reply||'image');const url='data:'+(j.mime||'image/jpeg')+';base64,'+j.image;d.innerHTML='';const im=document.createElement('img');im.style.cssText='width:100%;border-radius:18px;display:block';im.alt=q.slice(0,120);im.src=url;const acts=document.createElement('div');acts.style.cssText='display:flex;gap:8px;justify-content:center;padding:10px 0 2px';acts.querySelectorAll('*');const dl=document.createElement('a');dl.className='proDl';dl.download='madindz-image.jpg';dl.href=url;dl.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"/></svg>';dl.title='نزّل الصورة';dl.setAttribute('aria-label','نزّل الصورة');const again=document.createElement('button');again.type='button';again.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/></svg>';again.title='نسخة أخرى';again.setAttribute('aria-label','نسخة أخرى');again.onclick=()=>fluxCard(host,q,toast,getToken);const sh=document.createElement('button');sh.type='button';sh.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="m8.5 10.5 7-3M8.5 13.5l7 3"/></svg>';sh.title='شارك';sh.setAttribute('aria-label','شارك');let shareFile=null;fetch(url).then(r=>r.blob()).then(b=>shareFile=new File([b],'madindz-image.jpg',{type:b.type})).catch(()=>{});sh.onclick=()=>{if(shareFile&&navigator.canShare&&navigator.canShare({files:[shareFile]}))navigator.share({files:[shareFile]}).catch(()=>{});else if(navigator.share)navigator.share({title:'MADINDZ',url:location.href}).catch(()=>{});else toast('المشاركة ما تخدمش هنا، نزّل الصورة.')};const up=document.createElement('button');up.type='button';up.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 22V11M3 13v8h4v-8H3Zm4-2 4-8c2 0 3 1 2.6 4H20a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 18.8 17H7"/></svg>';up.title='نفعني';up.setAttribute('aria-label','نفعني');up.onclick=()=>{up.style.color='#4ade80';fetch('/api/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({vote:'up',skill:'image'})}).catch(()=>{});toast('وصل تقييمك، شكراً.')};const dn=document.createElement('button');dn.type='button';dn.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" ><path transform="rotate(180 12 12)" d="M7 22V11M3 13v8h4v-8H3Zm4-2 4-8c2 0 3 1 2.6 4H20a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 18.8 17H7"/></svg>';dn.title='ما نفعنيش';dn.setAttribute('aria-label','ما نفعنيش');dn.onclick=()=>{dn.style.color='#f87171';fetch('/api/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({vote:'down',skill:'image'})}).catch(()=>{});toast('وصل تقييمك، نتحسنو.')};acts.append(dl,sh,again,up,dn);acts.querySelectorAll('a,button').forEach(b=>b.style.cssText='width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:inherit;cursor:pointer;text-decoration:none');d.append(im,acts);if(host._txt)host._txt.textContent=''}catch(e){d.innerHTML='<p class="proMeta">الصورة ما كملتش درك، عاود بعد قليل.</p>'}}
async function maybeFlux(host,q,toast,getToken){if(!/حاب نشوف|نحب نشوف|ارسم|ولد صورة|(?:دير|اعمل|اصنع|أنشئ|انشئ|ولّد|ولد|حاب|نحب|بغيت|عطيني|اعطيني|وريني|جيب|نحتاج|نشوف|تصويرة)[^.!؟?]{0,20}صورة|^\s*صورة\s|صورة\s+(?:على|تاع|ل)|generate[^.!?]{0,20}image|draw/i.test(q)||/بوستر|منشور|إعلان|اعلان|poster/i.test(q))return false;await fluxCard(host,q,toast,getToken);return true}
function landingCard(host,q){const subj=q.replace(/.*?(?:لمحل|ل|صفحة هبوط|landing page)\s*/i,'').trim()||'محلك';const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const title=esc(subj.slice(0,60));const html='<!DOCTYPE html>\n<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>body{font-family:system-ui;margin:0;background:linear-gradient(160deg,#14112a,#2a1450 55%,#0d2b4d);color:#fff;text-align:center}main{max-width:720px;margin:auto;padding:48px 20px;box-sizing:border-box;width:100%}h1{font-size:38px}.btn{display:inline-block;background:linear-gradient(135deg,#3b2f8f,#d13b8f);color:#fff;padding:14px 28px;border-radius:14px;text-decoration:none;font-weight:700}section{background:rgba(255,255,255,.07);border-radius:16px;padding:20px;margin:16px 0}</style></head><body style="background:#14112a;color:#fff;font-family:system-ui;text-align:center"><main style="max-width:720px;margin:auto;padding:48px 20px"><h1>'+title+'</h1><p>✦ خدمة نظيفة وسريعة، مرحبا بيك.</p><a class="btn" href="#">احجز الآن</a><section style="background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:20px;margin:16px 0"><h2>✦ خدماتنا</h2><p>اكتب خدماتك هنا.</p></section><section style="background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:20px;margin:16px 0"><h2>؟ الأسئلة الشائعة</h2><p>الهاتف: </p><p>العنوان: </p></section></main></body></html>';const pre=document.createElement('pre');pre.textContent='```html\n'+html+'\n```';host.appendChild(pre);const f=document.createElement('iframe');f.style.cssText='width:100%;height:420px;border:0;border-radius:14px;background:#fff';f.srcdoc=html;host.appendChild(f);return true;}
function reminderCard(host,q){const d=new Date();if(/غدوة|غدا|غداً|demain|tomorrow/i.test(q))d.setDate(d.getDate()+1);const hm=q.match(/(?:على|عل|à|at)\s*(\d{1,2})(?::(\d{2}))?/i);const h=hm?+hm[1]:9,mi=hm&&hm[2]?+hm[2]:0;d.setHours(h,mi,0,0);const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0');const subj=q.replace(/.*?(?:ذكرني|فكرني|rappelle-moi|remind me)\s*/i,'').replace(/(?:غدوة|غدا|غداً|اليوم|demain|tomorrow|today)/gi,'').replace(/(?:على|عل|à|at)\s*\d{1,2}(?::\d{2})?/i,'').replace(/^عندي\s*/,'').trim()||'تذكير';const text='سأذكرك \u2066'+iso+'\u2069 — '+subj+'. نزّل ICS وحطه في تقويمك.';if(host._txt)host._txt.textContent='';const p=document.createElement('p');p.textContent=text;host.appendChild(p);const b=document.createElement('button');b.type='button';b.textContent='تقويم ICS (.ics)';b.style.cssText='background:#2563eb;color:#fff;border:0;border-radius:12px;padding:10px 16px;font:inherit;font-weight:700';b.onclick=async()=>{const r=await create(text,'ics');const a=document.createElement('a');a.href=URL.createObjectURL(r.blob);a.download='madindz-reminder.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};host.appendChild(b);return text}
window.MADINDZFiles = { landingCard, reminderCard, extract, create, parseDoc, safeFile, saveDrive, dBtn, fluxCard, maybeFlux, _zipStore: zipStore, _unzip: unzip };
})();
