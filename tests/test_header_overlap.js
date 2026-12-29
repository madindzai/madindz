const fs=require('fs');const css=fs.readFileSync('madindz.css','utf8'),html=fs.readFileSync('index.html','utf8');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
ok(css.includes('.btnLbl{max-width:100%;overflow:hidden;text-overflow:ellipsis}'),'label truncates');
ok(css.includes('.btnLbl,.composer .btnLbl{display:block!important'),'phone icon+word');
ok(html.includes('id="wipeTop"')&&html.includes('id="newChat"'),'buttons kept');
ok(html.includes('aria-label="امسح المحادثة"')&&html.includes('aria-label="محادثة جديدة"'),'aria labels all languages base');
ok(/\?v=[0-9a-f]{12}/.test(html),'cache bump');
console.log(`header_overlap ${n-f}/${n}`);process.exit(f?1:0);
