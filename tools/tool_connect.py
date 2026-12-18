#!/usr/bin/env python3
"""MADINDZ trusted-tool connector framework (original, read-only audit).
Discovery metadata -> license/security verdict -> confirm gate -> draft
skill/capsule. Never installs, never executes, never stores secrets."""
import json, re, sys
from urllib.parse import urlparse
LICENSE_OK={"MIT","Apache-2.0","BSD-2-Clause","BSD-3-Clause","ISC","MPL-2.0"}
LICENSE_CAUTION={"GPL-3.0","LGPL-3.0","AGPL-3.0","CC-BY-4.0"}
FORBIDDEN_PERMS={"shell","filesystem_write","delete","credential_access","browser_cookies","payment"}
SECRET_RE=re.compile(r"(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN)")
ID_RE=re.compile(r"^[a-z0-9][a-z0-9-]{1,40}$")

def audit(m):
    f=[]  # (severity, code, darija reason)
    if not ID_RE.match(str(m.get("id",""))): f.append(("CRITICAL","id","معرف غير صالح"))
    for k in ("name","purpose","homepage","license","auth","data_class","permissions","egress"):
        if k not in m: f.append(("HIGH","missing:"+k,f"ناقص {k}"))
    u=urlparse(str(m.get("homepage","")))
    if u.scheme!="https" or not u.hostname: f.append(("CRITICAL","https","المصدر لازم HTTPS رسمي"))
    lic=m.get("license")
    if lic not in LICENSE_OK|LICENSE_CAUTION: f.append(("HIGH","license","ترخيص مجهول أو غير مناسب"))
    elif lic in LICENSE_CAUTION: f.append(("MEDIUM","license-copyleft","ترخيص يحتاج مراجعة قبل الدمج"))
    perms=set(m.get("permissions") or [])
    bad=perms & FORBIDDEN_PERMS
    if bad: f.append(("CRITICAL","permissions","صلاحيات ممنوعة: "+",".join(sorted(bad))))
    if m.get("install_command"): f.append(("CRITICAL","install","أمر تثبيت حر ممنوع، API فقط"))
    if SECRET_RE.search(json.dumps(m)): f.append(("CRITICAL","secret","سر داخل الوصف، يترفض"))
    auth=m.get("auth") or {}
    if auth.get("type") not in ("none","api_key","oauth"): f.append(("HIGH","auth","طريقة دخول غير معروفة"))
    if auth.get("type")=="api_key" and auth.get("storage")!="worker_secret":
        f.append(("CRITICAL","secret-storage","المفتاح في Worker Secrets فقط"))
    if m.get("data_class") in ("private","secret") and m.get("egress") not in (None,"none"):
        f.append(("CRITICAL","egress","بيانات خاصة ما تخرجش لأداة خارجية"))
    if m.get("cost") not in ("free","free_tier","paid"): f.append(("MEDIUM","cost","كلفة غير معلنة"))
    if m.get("cost")=="paid": f.append(("HIGH","paid","مدفوع يحتاج قرار مالك وبطاقة"))
    lim=m.get("limits") or {}
    if not lim.get("rate_per_min") or not lim.get("timeout_s"):
        f.append(("MEDIUM","limits","حدود معدل/مهلة ناقصة"))
    sev={s:sum(1 for x in f if x[0]==s) for s in ("CRITICAL","HIGH","MEDIUM")}
    verdict="REJECT" if sev["CRITICAL"] else "CAUTION" if sev["HIGH"] else "APPROVE"
    return {"id":m.get("id"),"verdict":verdict,"findings":f,
            "confirm_required": verdict!="REJECT",
            "confirm_prompt_dz": f"نربط {m.get('name','الأداة')}؟ البيانات تخرج لـ{u.hostname or '?'}، آه / لا",
            "isolation":{"runtime":"worker_or_bridge_allowlist","network":"single_host_https",
                         "host":u.hostname,"timeout_s":min(int(lim.get("timeout_s") or 15),30),
                         "rate_per_min":min(int(lim.get("rate_per_min") or 20),60),
                         "max_bytes":262144,"no_shell":True,"no_cookies":True}}

def draft(m):
    a=audit(m)
    if a["verdict"]=="REJECT": return {"audit":a,"draft":None}
    return {"audit":a,"draft":{
      "skill":{"id":m["id"],"kind":"site","persona":"general",
               "prompt":f"استعمل أداة {m['name']} لهدفها المعلن فقط، بلا أسرار في الرد وبلا بيانات خاصة."},
      "capsule":{"format":"madz-capsule/1","id":m["id"],"tier":"medium",
                 "data_class":m.get("data_class","public"),
                 "placements":{"server":{"tool":m["id"]}},
                 "policy":{"confirm":"always","egress_host":a["isolation"]["host"]}}}}

if __name__=="__main__":
    m=json.load(open(sys.argv[1],encoding="utf-8"))
    print(json.dumps(draft(m),ensure_ascii=False,indent=1))
