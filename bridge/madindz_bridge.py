#!/usr/bin/env python3
"""MADINDZ local bridge — optional Windows companion.

Security model (non-negotiable):
- Binds ONLY 127.0.0.1:8765. Never reachable from the network/remote.
- One-time 6-digit pairing code (10-minute expiry, rotates after use,
  lockout after repeated failures). No persistent token file.
- Origin allowlist: EXACTLY https://madindz.eu.org for WebSocket/PNA.
  www, localhost, missing/duplicate/foreign Origin are rejected (403)
  before the WebSocket upgrade; pairing code is a second factor.
- 3 permission tiers: SAFE auto-run (read/check/search workspace),
  MEDIUM preview+one confirm (create/edit/open/isolated python),
  CRITICAL strict gate (delete: double explicit confirm, red command;
  registry/cmd/powershell outside allowlist: stopped and refused).
- Action allowlist only. Shell = small read-only allowlist, no chaining.
- Kill switch: 'kill' action, Ctrl+C, or creating a STOP file.
- Hybrid phone->PC (WebRTC, no relay server): the phone browser pairs
  directly with the PC browser tab (manual signaling, DTLS+AES-GCM);
  the tab relays only REMOTE_ALLOWED actions here with _source=phone.
  Policy is enforced HERE too: shell/click/type/write/delete/run_python/
  kill from phone are refused outright; medium/critical still pop the
  local confirm dialog on the PC. No command reaches a server.
- Time-Travel Undo: mutating actions snapshot affected files first
  (.madindz-history, content-addressed, capped); history_undo is
  medium (preview+confirm, divergence refused unless force).
- Voice-to-Action: Darija transcript -> allowlisted plan; safe may
  auto-run, medium/critical only planned (local confirm still gates).
  No biometric voiceprint is enrolled, stored or compared.
- Audit log: bridge.log + structured audit.jsonl next to this file
  (time, action/template, params summary, ok/fail, duration; never the token).
- Maintenance templates (allowlisted): system_check, organize_downloads
  (preview first, never deletes), disk_report, network_check,
  cleanup_temp_preview (deletes only with explicit confirm param).
Optional extras (pip): pyautogui + Pillow (click/type/screenshot),
playwright (DOM perception). Without them those actions fail honestly.
"""
import ast, base64, datetime, difflib, hashlib, html, io, ipaddress, json, os
import platform, re, secrets, shutil, socket, struct, subprocess, sys, tempfile
import threading, time, urllib.parse, urllib.request, webbrowser, zipfile
import xml.etree.ElementTree as ET
import zlib

HOST, PORT = "127.0.0.1", 8765
CONFIRM_EACH = True          # local confirmation dialog before every action
ALLOWED_ORIGIN = "https://madindz.eu.org"  # the ONLY browser origin allowed
ALLOWED_ORIGINS = {ALLOWED_ORIGIN}
ALLOWED_HOSTS = {"127.0.0.1:8765", "localhost:8765"}  # anti DNS-rebinding
ALLOWED_APPS = {"notepad": "notepad.exe", "calc": "calc.exe",
                "explorer": "explorer.exe", "chrome": "chrome.exe", "edge": "msedge.exe"}
SHELL_ALLOW = ("dir", "echo", "whoami", "ipconfig", "hostname", "date", "time")
SHELL_FORBID = re.compile(r"[;&|><`$()\n\r]|\b(del|rm|format|shutdown|reg|net|powershell|cmd)\b", re.I)
ALLOWED_KEYS = {"enter","tab","esc","escape","space","backspace","delete","up","down",
                "left","right","home","end","pageup","pagedown","ctrl+c","ctrl+v",
                "ctrl+a","ctrl+s","ctrl+z","alt+tab","win"}
HERE = os.path.dirname(os.path.abspath(__file__))
WORKSPACE = os.path.join(os.path.expanduser("~"), "MADINDZ-Workspace")
HOME_DIR = os.path.expanduser("~")
STOP = threading.Event()

def log(msg):
    line = time.strftime("%Y-%m-%d %H:%M:%S ") + str(msg)
    print(line, flush=True)
    try:
        with open(os.path.join(HERE, "bridge.log"), "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass

def _params_summary(params):
    """Small, redacted params summary for the audit log (never secrets)."""
    if not isinstance(params, dict):
        return {}
    out = {}
    for k, v in list(params.items())[:12]:
        key = str(k)[:40]
        if re.search(r"token|password|secret|code|key|resume", key, re.I):
            out[key] = "***"
        elif isinstance(v, str):
            out[key] = "***" if re.search(
                r"(sk-[A-Za-z0-9]{12,}|ghp_[A-Za-z0-9]{12,}|Bearer\s+\S+|://[^/@\s]+:[^/@\s]+@)",
                v) else v[:120]
        elif isinstance(v, (int, float, bool)) or v is None:
            out[key] = v
        elif isinstance(v, (list, tuple)):
            out[key] = "[%d items]" % len(v)
        else:
            out[key] = str(type(v).__name__)
    return out

REMOTE_ALLOWED = {"remote_status","heartbeat","system_check","network_check",
    "disk_report","audit_tail","screenshot","workspace_list","workspace_search",
    "workspace_read","read_file","search_text","skill_list","skill_run",
    "schedule_list","schedule_log","organize_downloads","cleanup_temp_preview",
    "open_url","open_app","voice_command","history_list","video_status"}
def audit(action, params, ok, duration_ms=0, error=None):
    """Append one structured JSON line to audit.jsonl (bridge.log is kept too)."""
    templates = globals().get("TEMPLATES", {})
    tid = action if action in templates else None
    if tid is None and isinstance(params, dict):
        cand = str(params.get("template") or params.get("id") or "")
        tid = cand if cand in templates else None
    entry = {"time": datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
             "action": str(action), "template": tid,
             "tier": permission_tier(action, params) if action not in ("auth","kill") else "safe",
             "params": _params_summary(params), "ok": bool(ok),
             "duration_ms": int(duration_ms),
             "source": (params.get("_source") if isinstance(params, dict)
                        and params.get("_source") == "phone" else "local"),
             "error": (str(error)[:200] if error else None)}
    try:
        audit_path = os.path.join(HERE, "audit.jsonl")
        if os.path.exists(audit_path) and os.path.getsize(audit_path) > 2_000_000:
            os.replace(audit_path, audit_path + ".1")  # bounded retention
        with open(audit_path, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")
    except OSError:
        pass
    return entry

TOKEN = secrets.token_urlsafe(32)  # session-only, never written to disk
PAIR_TTL_SECONDS = 600
AUTH_MAX_FAILS = 5
AUTH_LOCK_SECONDS = 60
_pair_lock = threading.Lock()
def _new_pair_code():
    return "%06d" % secrets.randbelow(1000000)
PAIR_STATE = {"code": _new_pair_code(),
              "expires": time.monotonic() + PAIR_TTL_SECONDS,
              "fails": 0, "locked_until": 0.0}
PAIR_CODE = PAIR_STATE["code"]  # compatibility snapshot for display/tests
def _rotate_pair_code(reason=""):
    global PAIR_CODE
    with _pair_lock:
        PAIR_STATE.update(code=_new_pair_code(),
                          expires=time.monotonic() + PAIR_TTL_SECONDS,
                          fails=0)
        PAIR_CODE = PAIR_STATE["code"]
        code = PAIR_CODE
    if reason:
        log("رمز اقتران جديد (%s): %s — صالح 10 دقائق، مرة واحدة" % (reason, code))
    return code
def _pair_ok(given):
    """One-time code: expiry + lockout + rotation. Long TOKEN is not a
    user credential and is deliberately not accepted over the socket."""
    now = time.monotonic()
    with _pair_lock:
        if now < PAIR_STATE["locked_until"] or now > PAIR_STATE["expires"]:
            return False
        ok = bool(given) and secrets.compare_digest(str(given), PAIR_STATE["code"])
        if ok:
            PAIR_STATE.update(code=_new_pair_code(),
                              expires=now + PAIR_TTL_SECONDS, fails=0)
            globals()["PAIR_CODE"] = PAIR_STATE["code"]
            new_code = PAIR_STATE["code"]
            # The window must show the CURRENT code: the consumed one
            # is dead, so announce its replacement immediately.
            log("تم الاقتران ✅ الرمز القديم مات (يخدم مرة وحدة). "
                "الرمز الجديد للمرة الجاية: " + new_code +
                " — صالح 10 دقائق، مرة واحدة")
            try:
                subprocess.run("clip", input=new_code.encode("utf-16le"),
                               timeout=2)
            except Exception:
                pass
            return True
        PAIR_STATE["fails"] += 1
        if PAIR_STATE["fails"] >= AUTH_MAX_FAILS:
            PAIR_STATE.update(code=_new_pair_code(),
                              expires=now + PAIR_TTL_SECONDS,
                              fails=0, locked_until=now + AUTH_LOCK_SECONDS)
            globals()["PAIR_CODE"] = PAIR_STATE["code"]
            log("اقتران مقفل 60 ثانية بعد محاولات فاشلة؛ رمز جديد: " + PAIR_STATE["code"])
        return False

# Session resume: after a successful pairing the bridge issues a
# high-entropy, single-use, rotating resume token (hash stored only,
# 30-minute expiry). The same tab reconnects with it after a socket
# drop WITHOUT consuming a new pairing code; a duplicate tab never
# sees it (memory-only in the leader tab). Kill revokes it.
RESUME_TTL_SECONDS = 1800
RESUME_STATE = {"hash": "", "expires": 0.0}
def _issue_resume():
    token = secrets.token_urlsafe(32)
    with _pair_lock:
        RESUME_STATE.update(
            hash=hashlib.sha256(token.encode()).hexdigest(),
            expires=time.monotonic() + RESUME_TTL_SECONDS)
    return token
def _resume_ok(given):
    if not given:
        return False
    digest = hashlib.sha256(str(given).encode()).hexdigest()
    with _pair_lock:
        ok = (bool(RESUME_STATE["hash"])
              and time.monotonic() <= RESUME_STATE["expires"]
              and secrets.compare_digest(digest, RESUME_STATE["hash"]))
        if ok:  # single use: rotate immediately
            RESUME_STATE.update(hash="", expires=0.0)
        return ok
def _revoke_resume():
    with _pair_lock:
        RESUME_STATE.update(hash="", expires=0.0)
def _current_pair_code():
    """Code shown in window/status/tray is always the live one:
    an expired code rotates (and is announced) instead of being
    displayed dead and failing the owner with a confusing error."""
    with _pair_lock:
        expired = time.monotonic() > PAIR_STATE["expires"]
    if expired:
        return _rotate_pair_code("انتهت صلاحية الرمز القديم")
    return PAIR_STATE["code"]

# No-code pairing (owner 2026-12-18): the normal path needs no code
# at all. Site connects on localhost (exact Origin already enforced
# before upgrade), bridge shows ONE native confirm on this PC
# («لا» default, 60s timeout, serialized by _confirm_lock).
# Declines cool down 30s; 3 declines lock confirm-pairing 5 minutes.
# The 6-digit code remains a folded fallback only.
CONFIRM_PAIR_STATE = {"declines": 0, "locked_until": 0.0, "cooldown_until": 0.0}
def _confirm_pair_ok():
    now = time.monotonic()
    with _pair_lock:
        if now < CONFIRM_PAIR_STATE["locked_until"] or now < CONFIRM_PAIR_STATE["cooldown_until"]:
            return False
    ok = _dialog("MADINDZ — ربط حاسوبك",
                 "MADINDZ يطلب ربط حاسوبك؟\n\n"
                 "الموقع: madindz.eu.org — على هذا الحاسوب برك، بلا خروج بياناتك.\n"
                 "آه = اربط، لا = وقّف. كل فعل يبقى بتأكيده وحدو.",
                 timeout=60)
    with _pair_lock:
        if ok:
            CONFIRM_PAIR_STATE.update(declines=0, locked_until=0.0, cooldown_until=0.0)
        else:
            CONFIRM_PAIR_STATE["declines"] += 1
            CONFIRM_PAIR_STATE["cooldown_until"] = time.monotonic() + 30
            if CONFIRM_PAIR_STATE["declines"] >= 3:
                CONFIRM_PAIR_STATE.update(
                    declines=0, locked_until=time.monotonic() + 300)
                log("ربط بالتأكيد مقفل 5 دقائق بعد رفض متكرر؛ الرمز الاحتياطي يبقى في النافذة")
    return bool(ok)

SAFE_ACTIONS = {"auth","ping","kill","audit_tail","system_check",
    "disk_report","network_check","shell","skill_list",
    "workspace_list","workspace_search","workspace_read",
    "read_file","search_text",
    "heartbeat","schedule_list","schedule_log","remote_status",
    "voice_command","history_list","video_status"}
CRITICAL_ACTIONS = {"delete_file","skill_delete","video_install_ffmpeg"}
def permission_tier(action, params=None):
    params = params or {}
    if action == "cleanup_temp_preview":
        return "critical" if str(params.get("mode") or "preview") == "delete" else "safe"
    if action == "organize_downloads":
        return "medium" if str(params.get("mode") or "preview") == "execute" else "safe"
    if action in CRITICAL_ACTIONS:
        return "critical"
    if action in SAFE_ACTIONS:
        return "safe"
    return "medium"  # open_url/app, click/type/key, write/edit, run_python

def _preview(action, params):
    spec = globals().get("TEMPLATES", {}).get(action)
    if spec:
        try: return spec["summary"](params or {})
        except Exception: pass
    if action in ("write_file", "edit_file"):
        try: return _file_preview(action, params)
        except Exception as e: return "معاينة: %s" % e
    if action == "run_python":
        return "تشغيل سكربت Python معزول (workspace، مهلة 15s):\n" + str(params.get("code",""))[:600]
    if action == "delete_file":
        return "حذف نهائي: " + str(params.get("path",""))
    if action == "skill_save":
        try: return _skill_preview(params)
        except Exception as e: return "معاينة مهارة: %s" % e
    if action in ("screenshot", "gui_snapshot"):
        return "📸 لقطة شاشة حاسوبك الآن — قد تظهر معلومات خاصة. آه = التقط، لا = وقّف."
    if action in ("browser_snapshot", "dom"):
        return "🌐 قراءة صفحة المتصفح الحالية — قد تحتوي معلومات خاصة. آه = اقرأ، لا = وقّف."
    if action == "skill_run":
        return "تشغيل مهارة محلية محفوظة: " + str(params.get("name",""))[:60]
    if action == "skill_delete":
        return "حذف نهائي لمهارة محلية: " + str(params.get("name",""))[:60]
    if action in ("browser_open", "browser_click"):
        return "🌐 متصفح CDP محلي: %s %s" % (action, str(
            params.get("url") or params.get("selector") or
            ("عنصر [%s]" % params.get("index")) or "")[:200])
    if action == "browser_fill":
        lines = []
        for f in (params.get("fields") or [])[:20]:
            if not isinstance(f, dict): continue
            label = str(f.get("selector") or ("[%s]" % f.get("index")))[:80]
            val = str(f.get("value", ""))
            secret = re.search(r"pass|secret|code|token|otp", label, re.I)
            lines.append("- %s = %s" % (label, "***" if secret else val[:80]))
        return ("🌐 ملء استمارة في المتصفح المحلي (بلا إرسال تلقائي):\n"
                + "\n".join(lines))
    if action in ("doc_create", "doc_edit", "project_scaffold"):
        try: return _doc_preview(action, params)
        except Exception as e: return "معاينة مستند/مشروع: %s" % e
    if action in ("gui_click", "gui_type"):
        return "🖱️ GUI Vision: %s عند (%s,%s) [%s]%s" % (
            action, params.get("x"), params.get("y"),
            params.get("space", "normalized"),
            (" نص: " + str(params.get("text", ""))[:80]) if action == "gui_type" else "")
    if action == "schedule_add":
        wh = (params.get("notify") or {}).get("webhook_url")
        return ("⏰ جدولة «%s» (%s%s)%s" % (str(params.get("name",""))[:60],
            params.get("kind","action"),
            (": "+str(params.get("action"))) if params.get("action") else "",
            ("\n⚠️ إشعار خارجي webhook إلى: "+str(urllib.parse.urlparse(wh).hostname)) if wh else ""))
    if action == "history_undo":
        try: return _hist_preview(params)
        except Exception as e: return "🕰️ تراجع زمني: %s" % e
    if action == "history_snapshot":
        return "🕰️ لقطة يدوية قبل التعديل: workspace/%s" % str(params.get("path",""))[:120]
    if action == "schedule_cancel":
        return "إلغاء مهمة مجدولة: " + str(params.get("id",""))[:20]
    if action == "video_setup":
        return "🎬 تجهيز المونتاج (مرة واحدة): فحص FFmpeg + صنع مجلد Footage Raw.\nآه = نفّذ، لا = وقّف. التثبيت ما يمشيش هنا."
    if action == "video_install_ffmpeg":
        return "⛔ تثبيت FFmpeg بـ winget (Gyan.FFmpeg) على حاسوبك.\nآه = ثبّت، لا = وقّف. تأكيد مزدوج."
    if action == "video_style_save":
        return "🎨 حفظ ستايل الإلهام محلياً (روابط + ملاحظات، بلا فتح الروابط).\nآه = احفظ، لا = وقّف."
    if action == "video_auto_edit":
        return "🎬 مونتاج آلي: قص السكوت + 9:16 + ترجمة دارجة من Footage Raw إلى Output. الأصلي ما يتمسّش.\nآه = نفّذ، لا = وقّف."
    return "%s %s" % (action, json.dumps(_params_summary(params), ensure_ascii=False)[:300])

_confirm_lock = threading.Lock()
_user32 = None
def _prewarm_user32():
    global _user32
    if sys.platform != "win32" or _user32 is not None:
        return _user32
    try:
        import ctypes
        _user32 = ctypes.windll.user32
    except Exception:
        _user32 = False
    return _user32

def _dialog_win32(title, text, critical=False, timeout=None):
    """Native in-process MessageBoxW: no spawn, no PowerShell, Unicode
    Arabic, «لا» default. Returns True/False, or None if unavailable."""
    u = _prewarm_user32()
    if not u:
        return None
    try:
        import ctypes
        MB_YESNO, MB_DEFBUTTON2 = 0x4, 0x100
        MB_ICONQUESTION, MB_ICONWARNING = 0x20, 0x30
        MB_TOPMOST, MB_SETFOREGROUND = 0x40000, 0x10000
        MB_RTLREADING, MB_RIGHT = 0x100000, 0x80000
        flags = (MB_YESNO | MB_DEFBUTTON2 | MB_TOPMOST | MB_SETFOREGROUND |
                 MB_RTLREADING | MB_RIGHT |
                 (MB_ICONWARNING if critical else MB_ICONQUESTION))
        fn = getattr(u, "MessageBoxTimeoutW", None)
        if fn is not None and timeout:
            r = fn(None, text, title, flags, 0, int(timeout * 1000))
        else:
            r = u.MessageBoxW(None, text, title, flags)
        return r == 6  # IDYES; IDNO/timeout/close all = no
    except Exception:
        return None

def _dialog(title, text, critical=False, timeout=None):
    with _confirm_lock:  # one confirm window at a time, serialized
        r = _dialog_win32(title, text, critical, timeout)
        if r is not None:
            return r
        return _dialog_tk(title, text, critical, timeout)

def _dialog_tk(title, text, critical=False, timeout=None):

    try:
        import tkinter as tk
        root = tk.Tk(); root.title(title); root.attributes("-topmost", True)
        root.configure(bg="#2b0d0d" if critical else "#0b1c33")
        lbl = tk.Label(root, text=text, justify="left", wraplength=640,
                       fg="#ff4d4d" if critical else "#eef3fc",
                       bg=root["bg"], font=("Segoe UI", 11, "bold" if critical else "normal"))
        lbl.pack(padx=18, pady=14)
        result = {"ok": False}
        def yes(): result["ok"] = True; root.destroy()
        def no(): root.destroy()
        bar = tk.Frame(root, bg=root["bg"]); bar.pack(pady=10)
        tk.Button(bar, text="نعم، نفّذ" if not critical else "نعم، متأكد — نفّذ",
                  command=yes, bg="#c0392b" if critical else "#2f5cb8",
                  fg="white", width=18).pack(side="left", padx=6)
        no_btn = tk.Button(bar, text="لا، وقّف", command=no, width=14)
        no_btn.pack(side="left", padx=6)
        no_btn.focus_set()  # safe default: Enter/space cannot approve by accident
        root.bind("<Escape>", lambda _e: no())
        root.protocol("WM_DELETE_WINDOW", no)
        if timeout: root.after(int(timeout*1000), no)
        root.mainloop()
        return result["ok"]
    except Exception:
        try:
            return input(text + " [y/N] ").strip().lower() in ("y", "yes")
        except EOFError:
            return False

def confirm(action, params, timeout=None):
    tier = permission_tier(action, params)
    if tier == "safe":
        return True  # auto-run: read/check/search only, still audited
    preview = _preview(action, params)
    if isinstance(params, dict) and params.get("_source") == "phone":
        preview = "📱 أمر من هاتفك (WebRTC مباشر):\n\n" + preview
    if tier == "medium":
        return _dialog("MADINDZ — تأكيد",
            "MADINDZ يطلب تنفيذ على حاسوبك:\n\n%s\n\nتوافق؟" % preview, timeout=timeout)
    # critical: strict gate, double explicit confirm, red command
    if not _dialog("MADINDZ — ⚠️ عملية حرجة",
            "⛔ عملية حرجة — توقف وفكّر:\n\n%s\n\nتوافق؟" % preview, critical=True, timeout=timeout):
        return False
    return _dialog("MADINDZ — ⚠️ تأكيد ثانٍ",
        "⛔ تأكيد مزدوج صريح:\n\n%s\n\nهذا آخر تأكيد. نفّذ فعلاً؟" % preview,
        critical=True, timeout=timeout)

# ---------- actions (allowlist) ----------
def act_screenshot(_p):
    try:
        from PIL import ImageGrab
    except ImportError:
        raise RuntimeError("لقطة الشاشة تحتاج Pillow: pip install Pillow pyautogui")
    img = ImageGrab.grab()
    screen_w, screen_h = img.width, img.height
    img.thumbnail((1280, 1280))
    buf = io.BytesIO(); img.convert("RGB").save(buf, "JPEG", quality=72)
    return {"image": base64.b64encode(buf.getvalue()).decode(),
            "width": img.width, "height": img.height,
            "screen_width": screen_w, "screen_height": screen_h,
            "scale": round(img.width / screen_w, 4) if screen_w else 1,
            "coordinate_system": "normalized 0-1000 (x: 0=left 1000=right, "
                                 "y: 0=top 1000=bottom) — gui_click/gui_type"}

def _public_url(url):
    """Reject credential URLs and local/private targets (SSRF/rebinding
    lesson): the bridge must never become a LAN/metadata proxy."""
    url = str(url or "").strip()
    if len(url) > 2048 or any(c.isspace() for c in url):
        raise RuntimeError("رابط غير صالح")
    u = urllib.parse.urlparse(url)
    host = (u.hostname or "").lower().rstrip(".")
    if u.scheme not in ("http", "https") or not host or u.username or u.password:
        raise RuntimeError("رابط غير صالح أو فيه بيانات دخول")
    if host in ("localhost", "metadata.google.internal") or host.endswith((".local", ".internal", ".lan", ".home")):
        raise RuntimeError("رابط محلي/خاص مرفوض")
    try:
        ip = ipaddress.ip_address(host)
    except ValueError:
        ip = None
    if ip is not None and not ip.is_global:
        raise RuntimeError("عنوان IP خاص/محلي مرفوض")
    return url

def act_open_url(p):
    url = _public_url(p.get("url", ""))
    webbrowser.open(url)
    return {"output": "فتح " + url}

def _resolve_app(name):
    """Real exe path: PATH, registry App Paths, Program Files, LOCALAPPDATA.
    Chrome/Edge are usually NOT on PATH (owner WinError 2)."""
    exe = ALLOWED_APPS[name]
    found = shutil.which(exe)
    if found:
        return found
    if sys.platform == "win32":
        try:
            import winreg
            for hive in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
                try:
                    with winreg.OpenKey(hive, r"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\\" + exe) as k:
                        path = winreg.QueryValue(k, None)
                        if path and os.path.isfile(path):
                            return path
                except OSError:
                    pass
        except Exception:
            pass
        rel = {"chrome": r"Google\Chrome\Application\chrome.exe",
               "edge": r"Microsoft\Edge\Application\msedge.exe"}.get(name)
        if rel:
            for base in (os.environ.get("ProgramFiles", r"C:\Program Files"),
                         os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"),
                         os.environ.get("LOCALAPPDATA", "")):
                if base:
                    cand = os.path.join(base, rel)
                    if os.path.isfile(cand):
                        return cand
    return None

def act_open_app(p):
    name = str(p.get("name", "")).lower()
    if name not in ALLOWED_APPS:
        raise RuntimeError("تطبيق غير مسموح: " + name)
    path = _resolve_app(name)
    if not path and name in ("chrome", "edge"):
        other = "edge" if name == "chrome" else "chrome"
        path = _resolve_app(other)
        if path:
            subprocess.Popen([path])
            return {"output": "ما لقيناش %s، فتحنا %s في بلاصتو" % (name, other)}
        webbrowser.open("about:blank")
        return {"output": "ما لقيناش %s ولا %s، فتحنا المتصفح الافتراضي" % (name, other)}
    if not path:
        raise RuntimeError("ما لقيناش %s مثبّت على حاسوبك" % name)
    try:
        subprocess.Popen([path])
    except OSError:
        raise RuntimeError("ما قدرناش نفتحو %s على حاسوبك" % name)
    return {"output": "فتح " + name}

def _pyautogui():
    try:
        import pyautogui
        pyautogui.FAILSAFE = True   # mouse to top-left corner aborts
        return pyautogui
    except ImportError:
        raise RuntimeError("التحكم بالماوس/لوحة المفاتيح يحتاج: pip install pyautogui Pillow")

def act_click(p):
    x, y = int(p.get("x", -1)), int(p.get("y", -1))
    if not (0 <= x <= 10000 and 0 <= y <= 10000):
        raise RuntimeError("إحداثيات خارج الحدود")
    _pyautogui().click(x, y)
    return {"output": "نقر %d,%d" % (x, y)}

def act_type(p):
    text = str(p.get("text", ""))[:2000]
    if not text:
        raise RuntimeError("نص فارغ")
    pg = _pyautogui()
    if all(ord(c) < 128 for c in text):
        pg.typewrite(text, interval=0.01)
    else:  # Arabic etc: clipboard paste (typewrite is ASCII-only, silently wrong)
        try:
            subprocess.run("clip", input=text.encode("utf-16le"), check=True)
            pg.hotkey("ctrl", "v")
        except Exception as e:
            raise RuntimeError("كتابة العربية تحتاج الحافظة: %s" % e)
    return {"output": "كتب %d حرف" % len(text)}

def act_key(p):
    keys = str(p.get("keys", "")).lower()
    if keys not in ALLOWED_KEYS:
        raise RuntimeError("مفتاح غير مسموح: " + keys)
    pg = _pyautogui()
    if "+" in keys:
        pg.hotkey(*keys.split("+"))
    else:
        pg.press(keys)
    return {"output": "مفتاح " + keys}

def _shell_plan(cmd):
    """Parse an allowlisted read-only command into argv/data. Never a
    shell string: no chaining, expansion, redirection or argument tricks."""
    cmd = str(cmd or "").strip()
    if not cmd or len(cmd) > 300 or SHELL_FORBID.search(cmd) or "%" in cmd or "^" in cmd:
        raise RuntimeError("أمر غير مسموح (قائمة سماح قراءة فقط)")
    parts = cmd.split()
    head, args = parts[0].lower(), parts[1:]
    if head not in SHELL_ALLOW:
        raise RuntimeError("أمر غير مسموح (قائمة سماح قراءة فقط): " + cmd[:80])
    if head == "echo":
        return head, [" ".join(args)[:200]]
    if head in ("whoami", "hostname", "ipconfig", "date", "time"):
        if args:
            raise RuntimeError(head + " بلا وسائط")
        return head, []
    if head == "dir":
        if len(args) > 1 or (args and (args[0].startswith(("/", "-")) or ":" in args[0])):
            raise RuntimeError("dir: مجلد نسبي واحد داخل مساحة العمل فقط")
        rel = args[0] if args else "."
        return head, [_ws_path(rel) if rel != "." else WORKSPACE]
    raise RuntimeError("أمر غير مسموح")

def act_shell(p):
    head, args = _shell_plan(p.get("command", ""))
    if head == "echo":
        out_text = args[0] + "\n"
    elif head == "date":
        out_text = time.strftime("%Y-%m-%d") + "\n"
    elif head == "time":
        out_text = time.strftime("%H:%M:%S") + "\n"
    elif head == "dir":
        base = args[0]
        names = sorted(os.listdir(base))[:200] if os.path.isdir(base) else []
        out_text = "\n".join(names) + ("\n" if names else "فارغ\n")
    else:
        exe = shutil.which(head) or head
        out = subprocess.run([exe], shell=False, capture_output=True, text=True,
                             timeout=20, cwd=HOME_DIR)
        out_text = out.stdout + out.stderr
        return {"output": out_text[:2000], "stdout": out.stdout[:2000],
                "stderr": out.stderr[:2000], "returncode": out.returncode}
    return {"output": out_text[:2000], "stdout": out_text[:2000],
            "stderr": "", "returncode": 0}

def act_dom(p):
    """DOM perception via Playwright (optional): numbered interactive elements."""
    url = _public_url(p.get("url", ""))
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        raise RuntimeError("قراءة DOM تحتاج: pip install playwright ثم playwright install chromium")
    with sync_playwright() as pw:
        page = pw.chromium.launch(headless=False).new_page()
        page.goto(url, timeout=30000)
        els = page.evaluate("""() => [...document.querySelectorAll('a,button,input,textarea,select')]
          .slice(0,80).map((e,i)=>({i:i+1,tag:e.tagName.toLowerCase(),
            text:(e.innerText||e.placeholder||e.value||'').trim().slice(0,60)}))""")
        title = page.title()
    return {"output": title + "\n" + "\n".join(
        "[%d] %s %s" % (e["i"], e["tag"], e["text"]) for e in els)}


# ---------- workspace files (tiered: read=safe, write/edit=medium, delete=critical) ----------
def _ws_path(rel):
    rel = str(rel or "").strip().replace("\\", "/")
    if not rel or rel.startswith("/") or ".." in rel.split("/"):
        raise RuntimeError("مسار workspace غير صالح")
    full = os.path.realpath(os.path.join(WORKSPACE, rel))
    if os.path.commonpath([full, os.path.realpath(WORKSPACE)]) != os.path.realpath(WORKSPACE):
        raise RuntimeError("خارج مجلد العمل MADINDZ-Workspace")
    return full

def act_workspace_list(p):
    base = _ws_path(p.get("path") or ".") if p.get("path") else WORKSPACE
    if not os.path.isdir(base):
        return {"output": "مجلد العمل فارغ/ما تخلقش بعد: " + WORKSPACE, "entries": []}
    entries = [{"name": n, "dir": os.path.isdir(os.path.join(base, n))}
               for n in sorted(os.listdir(base))[:200] if not n.startswith(".")]
    return {"entries": entries, "output": "\n".join(
        ("📁 " if e["dir"] else "📄 ") + e["name"] for e in entries) or "فارغ"}

def act_workspace_search(p):
    q = str(p.get("query", ""))[:100].lower()
    if not q: raise RuntimeError("كلمة بحث فارغة")
    hits = []
    if os.path.isdir(WORKSPACE):
        for root, dirs, files in os.walk(WORKSPACE):
            dirs[:] = [d for d in dirs if not d.startswith(".")]
            for n in files[:2000]:
                if q in n.lower():
                    hits.append(os.path.relpath(os.path.join(root, n), WORKSPACE))
                    if len(hits) >= 50: break
    return {"hits": hits, "output": "\n".join(hits) or "ما لقينا والو"}

def act_workspace_read(p):
    full = _ws_path(p.get("path"))
    if not os.path.isfile(full): raise RuntimeError("الملف ما كاينش")
    if os.path.getsize(full) > 512000: raise RuntimeError("الملف كبير للقراءة (512KB)")
    text = open(full, encoding="utf-8", errors="replace").read()
    return {"output": text[:8000], "bytes": len(text.encode())}

# ---------- Time-Travel Undo (snapshots before mutation) ----------
# Every mutating bridge action snapshots the affected files first into a
# content-addressed local store (HERE/.madindz-history, blobs by sha256,
# index.json). Undo is a medium action: preview + one local confirm, and
# it refuses if a file changed since the snapshot (unless force=true,
# still previewed). Undo itself snapshots first, so undo-of-undo = redo.
# Caps keep it light: 200 entries, 4MB per blob, 64MB total, pruned oldest.
# Cleanup-temp deletes are recorded as irreversible (honest, no fake undo).
HISTORY_DIR = os.path.join(HERE, ".madindz-history")
HIST_BLOBS = os.path.join(HISTORY_DIR, "blobs")
HIST_INDEX = os.path.join(HISTORY_DIR, "index.json")
HIST_LOCK = threading.RLock()
HIST_MAX_ENTRIES, HIST_MAX_BLOB, HIST_MAX_TOTAL = 200, 4_000_000, 64_000_000

def _hist_root(name):
    if name == "workspace": return WORKSPACE
    if name == "skills": return globals().get("SKILLS_LOCAL",
                                               os.path.join(HERE, "skills-local"))
    if name == "bridge": return HERE
    raise RuntimeError("جذر تاريخ غير مسموح: " + str(name))

def _hist_resolve(root_name, rel):
    rel = str(rel or "").replace("\\", "/").strip("/")
    if not rel or ".." in rel.split("/"):
        raise RuntimeError("مسار تاريخ غير صالح")
    if root_name == "bridge" and rel != "schedules.json":
        raise RuntimeError("تاريخ الجسر يخدم غير schedules.json")
    root = os.path.realpath(_hist_root(root_name))
    full = os.path.realpath(os.path.join(root, rel))
    if os.path.commonpath([full, root]) != root:
        raise RuntimeError("مسار تاريخ خارج الجذر المسموح")
    return full

def _hist_sha(data):
    return hashlib.sha256(data).hexdigest()

def _hist_store_blob(data):
    if len(data) > HIST_MAX_BLOB:
        return None  # too big: recorded honestly as not restorable
    sha = _hist_sha(data)
    os.makedirs(HIST_BLOBS, exist_ok=True)
    path = os.path.join(HIST_BLOBS, sha)
    if not os.path.isfile(path):
        tmp = path + ".tmp"
        with open(tmp, "wb") as f: f.write(data)
        os.replace(tmp, path)
    return sha

def _hist_read_blob(sha):
    path = os.path.join(HIST_BLOBS, str(sha))
    if not re.fullmatch(r"[0-9a-f]{64}", str(sha)) or not os.path.isfile(path):
        raise RuntimeError("لقطة التاريخ ما لقيناهاش (blob مفقود)")
    data = open(path, "rb").read()
    if _hist_sha(data) != sha:
        raise RuntimeError("لقطة التاريخ معطوبة (sha256 ما يطابقش)")
    return data

def _hist_load():
    try:
        d = json.load(open(HIST_INDEX, encoding="utf-8"))
        return d if isinstance(d, list) else []
    except Exception:
        return []

def _hist_save(entries):
    os.makedirs(HISTORY_DIR, exist_ok=True)
    tmp = HIST_INDEX + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False)
    os.replace(tmp, HIST_INDEX)

def _hist_prune(entries):
    entries = entries[-HIST_MAX_ENTRIES:]
    def total():
        return sum(f.get("before_size") or 0 for e in entries
                   for f in e.get("files", []) if f.get("before_blob"))
    while len(entries) > 1 and total() > HIST_MAX_TOTAL:
        entries.pop(0)
    keep = {f["before_blob"] for e in entries for f in e.get("files", [])
            if f.get("before_blob")}
    if os.path.isdir(HIST_BLOBS):
        for name in os.listdir(HIST_BLOBS):
            path = os.path.join(HIST_BLOBS, name)
            # grace period: never delete a blob an in-flight capture just made
            if name not in keep and time.time() - os.path.getmtime(path) > 3600:
                try: os.remove(path)
                except OSError: pass
    return entries

def _hist_capture(action, label, targets):
    """targets: [(root_name, rel)] — snapshot BEFORE the mutation runs."""
    files, seen = [], set()
    for root_name, rel in targets:
        rel = str(rel).replace("\\", "/").strip("/")
        if (root_name, rel) in seen: continue
        seen.add((root_name, rel))
        full = _hist_resolve(root_name, rel)
        item = {"root": root_name, "rel": rel, "before_exists": os.path.isfile(full),
                "before_sha": None, "before_blob": None, "before_size": 0}
        if item["before_exists"]:
            data = open(full, "rb").read()
            item["before_sha"] = _hist_sha(data)
            item["before_size"] = len(data)
            item["before_blob"] = _hist_store_blob(data)
        files.append(item)
    return {"id": secrets.token_hex(6), "time": _now_iso(), "action": action,
            "label": str(label)[:160], "files": files, "moves": [],
            "irreversible": False, "note": "", "undone": False}

def _hist_finish(entry, moves=None, irreversible=False, note="", force=False):
    """Record AFTER state; discard no-op entries unless forced."""
    if moves: entry["moves"] = moves
    entry["irreversible"] = bool(irreversible)
    entry["note"] = str(note)[:200]
    changed = bool(moves) or irreversible
    for item in entry["files"]:
        full = _hist_resolve(item["root"], item["rel"])
        item["after_exists"] = os.path.isfile(full)
        item["after_sha"] = (_hist_sha(open(full, "rb").read())
                             if item["after_exists"] else None)
        if item["after_exists"] != item["before_exists"] or \
                item["after_sha"] != item["before_sha"]:
            changed = True
    if not changed and not force:
        return None
    with HIST_LOCK:
        entries = _hist_prune(_hist_load() + [entry])
        _hist_save(entries)
    return entry["id"]

def _hist_record(action, label, moves=None, irreversible=False, note=""):
    entry = {"id": secrets.token_hex(6), "time": _now_iso(), "action": action,
             "label": str(label)[:160], "files": [], "moves": [],
             "irreversible": False, "note": "", "undone": False}
    return _hist_finish(entry, moves=moves, irreversible=irreversible, note=note)

def _hist_public(e):
    return {"id": e["id"], "time": e["time"], "action": e["action"],
            "label": e["label"], "undone": bool(e.get("undone")),
            "irreversible": bool(e.get("irreversible")),
            "files": [f["root"] + "/" + f["rel"] for f in e.get("files", [])],
            "moves": len(e.get("moves", [])), "note": e.get("note", "")}

def act_history_list(p):
    limit = _int_param(p, "limit", 20, 1, 100)
    with HIST_LOCK:
        entries = _hist_load()
    out = [_hist_public(e) for e in reversed(entries[-limit:])]
    lines = ["🕰️ سجل التراجع الزمني (%d):" % len(entries)]
    for e in out:
        lines.append("- %s %s %s%s" % (e["id"], e["time"], e["label"],
                     " (تراجعنا عليها)" if e["undone"] else
                     " (ما تتراجعش)" if e["irreversible"] else ""))
    return {"entries": out, "count": len(entries),
            "output": "\n".join(lines) if out else "🕰️ سجل التراجع فارغ بعد."}

def _hist_find(entries, hid):
    if hid:
        for e in entries:
            if e["id"] == hid: return e
        raise RuntimeError("لقطة التاريخ ما لقيناهاش: " + str(hid)[:20])
    for e in reversed(entries):
        if not e.get("undone") and not e.get("irreversible"):
            return e
    raise RuntimeError("ما كاين حتى عملية قابلة للتراجع درك")

def _hist_preview(p):
    with HIST_LOCK:
        e = _hist_find(_hist_load(), str(p.get("id") or ""))
    parts = ["🕰️ تراجع زمني على: %s (%s، %s)" % (e["label"], e["action"], e["time"])]
    for f in e.get("files", []):
        parts.append("- %s/%s: %s" % (f["root"], f["rel"],
                     "يرجع كما كان" if f["before_exists"] else "يتحذف (تخلق في العملية)"))
    for m in e.get("moves", [])[:20]:
        parts.append("- نقل يرجع: %s ← %s" % (m["src"], m["dest"]))
    if p.get("force"):
        parts.append("⚠️ force=true: حتى لو تبدل الملف بعد اللقطة، يتعوض.")
    parts.append("قبل التراجع تتاخذ لقطة جديدة، فالتراجع على التراجع = إعادة.")
    return "\n".join(parts)

def act_history_undo(p):
    force = p.get("force") is True
    with HIST_LOCK:
        entries = _hist_load()
        e = _hist_find(entries, str(p.get("id") or ""))
        if e.get("irreversible"):
            raise RuntimeError("هذه العملية ما تتراجعش: " + e.get("note", e["label"]))
        if e.get("undone") and not force:
            raise RuntimeError("تراجعنا عليها من قبل — force=true لإعادة التراجع")
        # validate everything before touching anything
        for f in e.get("files", []):
            full = _hist_resolve(f["root"], f["rel"])
            cur_sha = (_hist_sha(open(full, "rb").read())
                       if os.path.isfile(full) else None)
            if cur_sha != f.get("after_sha") and not force:
                raise RuntimeError("الملف تبدّل بعد اللقطة (%s/%s) — التراجع وقف "
                                   "باش ما يضيعش خدمتك؛ force=true بعد المعاينة"
                                   % (f["root"], f["rel"]))
            if f["before_exists"] and not f.get("before_blob"):
                raise RuntimeError("اللقطة كبيرة وما تخزنتش (%s) — ما نقدروش نرجعوها"
                                   % f["rel"])
        for m in e.get("moves", []):
            folder = os.path.realpath(m["folder"])
            for key in ("src", "dest"):
                full = os.path.realpath(os.path.join(folder, m[key]))
                if os.path.commonpath([full, folder]) != folder:
                    raise RuntimeError("نقل خارج مجلدو — التراجع مرفوض")
            if not os.path.isfile(os.path.join(folder, m["dest"])):
                raise RuntimeError("الملف المنقول ما لقيناهش: " + m["dest"])
            if os.path.exists(os.path.join(folder, m["src"])):
                raise RuntimeError("الأصل ولى موجود، ما نعوضوش: " + m["src"])
        # snapshot current state first: undo-of-undo becomes redo
        redo = _hist_capture("history_undo", "قبل التراجع على: " + e["label"],
                             [(f["root"], f["rel"]) for f in e.get("files", [])])
        done = []
        for f in e.get("files", []):
            full = _hist_resolve(f["root"], f["rel"])
            if f["before_exists"]:
                os.makedirs(os.path.dirname(full), exist_ok=True)
                tmp = full + ".mdz-tmp"
                with open(tmp, "wb") as fh:
                    fh.write(_hist_read_blob(f["before_blob"]))
                os.replace(tmp, full)
            elif os.path.isfile(full):
                os.remove(full)
            done.append(f["root"] + "/" + f["rel"])
        for m in e.get("moves", []):
            folder = os.path.realpath(m["folder"])
            shutil.move(os.path.join(folder, m["dest"]),
                        os.path.join(folder, m["src"]))
            done.append(m["src"])
        e["undone"] = True
        _hist_save(entries)  # no prune yet: redo blob must survive to its entry
        redo_id = _hist_finish(redo, force=bool(done))
    return {"undone_id": e["id"], "redo_id": redo_id, "restored": done,
            "output": "🕰️ تراجعنا على «%s» ✅ (%d عنصر). التراجع على هذا التراجع "
                      "يرجعها كما كانت." % (e["label"], len(done))}

def act_history_snapshot(p):
    rel = str(p.get("path") or "")
    _ws_path(rel)
    entry = _hist_capture("history_snapshot", "لقطة يدوية: " + rel,
                          [("workspace", rel)])
    hid = _hist_finish(entry, force=True)
    return {"history_id": hid,
            "output": "🕰️ تخزنت لقطة %s (id %s) — التراجع عليها بـ history_undo."
                      % (rel, hid)}

# ---------- Voice-to-Action (Darija transcript -> allowlisted plan) ----------
# "بصمة صوتية" here is a voice COMMAND interface, never biometric identity:
# no voiceprint is enrolled, stored or compared, and no raw audio reaches
# the bridge — only the transcript text from the browser (ar-DZ/tn/ma).
# Safe commands may execute at once; medium/critical return a plan that the
# UI must call as the real tool, so the local confirm dialog still gates
# them on the PC. Forbidden intents are refused, never planned.
VOICE_FORBID = re.compile(
    r"powershell|cmd\.exe|registry|ريجستري|فورمات|format|shutdown|اطفي الحاسوب|"
    r"طفي الحاسوب|احذف كل|مسح كل|del\s|rm\s+-", re.I)

def _voice_norm(s):
    s = str(s or "").lower()
    s = re.sub(r"[\u064b-\u0652\u0640]", "", s)          # diacritics/tatweel
    s = s.replace("إ", "ا").replace("أ", "ا").replace("آ", "ا") \
         .replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    s = re.sub(r"[^\w\u0600-\u06ff./-]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def _voice_plan(text, action, params, label, confidence=0.95):
    tier = permission_tier(action, params)
    return {"transcript": str(text)[:200], "action": action, "params": params,
            "label": label, "tier": tier, "confidence": confidence,
            "needs_confirm": tier != "safe",
            "confirm": ("auto" if tier == "safe" else
                        "once" if tier == "medium" else "double")}

def _voice_parse(text):
    raw = str(text or "")[:300]
    t = _voice_norm(raw)
    t = re.sub(r"^(يا\s+)?(مادينز|madindz|mdz)\s+", "", t)  # wake phrase
    if not t:
        return None
    if VOICE_FORBID.search(raw) or VOICE_FORBID.search(t):
        return {"refused": True, "transcript": raw[:200],
                "reason": "أمر ممنوع دائماً (powershell/cmd/registry/حذف شامل) — "
                          "الصوت ما يفتحش ثغرة."}
    if re.search(r"وقف الجسر|سكر الجسر|kill", t):
        return {"refused": True, "transcript": raw[:200],
                "reason": "إيقاف الجسر ما يتنفذش بالصوت — استعمل زر الإيقاف."}
    # local skill by spoken trigger/title (self-generated skills)
    try:
        for sk in act_skill_list({})["skills"]:
            for key in (sk.get("trigger"), sk.get("title"), sk.get("name")):
                nk = _voice_norm(key)
                if nk and len(nk) >= 3 and nk in t:
                    return _voice_plan(raw, "skill_run", {"name": sk["name"]},
                                       "مهارة محلية: " + sk["title"], 0.9)
    except Exception:
        pass
    m = re.search(r"(?:افتح|حل|دخل)\s+(?:موقع\s+)?([a-z0-9-]+\.[a-z]{2,}(?:/[^\s]*)?)", t)
    if m:
        return _voice_plan(raw, "open_url", {"url": "https://" + m.group(1)},
                           "فتح موقع " + m.group(1))
    for words, app, label in ((r"حاسبه|كالكولاتريس|calculator", "calc", "الحاسبة"),
                              (r"مفكره|نوت ?باد|notepad", "notepad", "المفكرة"),
                              (r"مستكشف|explorer", "explorer", "مستكشف الملفات"),
                              (r"كروم|chrome", "chrome", "Chrome"),
                              (r"ايدج|edge", "edge", "Edge")):
        if re.search(r"(افتح|حل|شغل).{0,12}(" + words + ")", t):
            return _voice_plan(raw, "open_app", {"name": app}, "فتح " + label)
    rules = [
        (r"سجل التراجع|لقطات|تاريخ العمليات", "history_list", {},
         "سجل التراجع الزمني"),
        (r"تراجع|ارجع بالزمن|رجع كما كان|undo", "history_undo", {},
         "تراجع زمني على آخر عملية"),
        (r"(احذف|مسح).{0,14}(موقتات|temp)", "cleanup_temp_preview",
         {"mode": "delete", "confirm_delete": True}, "حذف الملفات المؤقتة"),
        (r"(نظف|تنظيف).{0,14}(موقتات|temp)|موقتات", "cleanup_temp_preview",
         {"mode": "preview"}, "معاينة تنظيف المؤقتات"),
        (r"(نفذ|طبق).{0,14}(ترتيب|تنظيم).{0,14}تنزيلات", "organize_downloads",
         {"mode": "execute", "confirm_execute": True}, "تنفيذ ترتيب التنزيلات"),
        (r"(نظم|رتب|ترتيب|تنظيم).{0,14}تنزيلات|تنزيلات", "organize_downloads",
         {"mode": "preview"}, "معاينة ترتيب التنزيلات"),
        (r"فحص.{0,10}(نظام|حاسوب|كمبيوتر)|حاله الحاسوب|واش راه الحاسوب|"
         r"system check|فحص النظام", "system_check", {}, "فحص النظام"),
        (r"فحص.{0,10}(شبكه|انترنت|كونيكسيون)|الانترنت|network", "network_check",
         {}, "فحص الشبكة"),
        (r"قرص|مساحه|تخزين|disk", "disk_report", {}, "تقرير القرص"),
        (r"لقطه|صوره الشاشه|صور الشاشه|screenshot", "screenshot", {},
         "لقطة شاشة"),
        (r"نبض|حاله الجسر|الجسر خدام|heartbeat", "heartbeat", {}, "نبض الجسر"),
        (r"مهارات|skill", "skill_list", {}, "المهارات المحلية"),
        (r"جدوله|مهام مجدوله|schedule", "schedule_list", {}, "المهام المجدولة"),
        (r"سجل العمليات|audit", "audit_tail", {}, "سجل العمليات"),
        (r"ملفاتي|مجلد العمل|workspace", "workspace_list", {}, "ملفات مجلد العمل"),
    ]
    for pat, action, params, label in rules:
        if re.search(pat, t):
            return _voice_plan(raw, action, dict(params), label)
    m = re.search(r"(?:ابحث|حوس|قلب)\s+(?:في\s+ملفاتي\s+)?(?:على|عن)?\s*(.+)", t)
    if m and m.group(1).strip():
        return _voice_plan(raw, "search_text", {"query": m.group(1).strip()[:80]},
                           "بحث في الملفات: " + m.group(1).strip()[:40], 0.85)
    m = re.search(r"(?:اقرا|افتح)\s+ملف\s+([\w./-]+\.[\w]{1,8})", t)
    if m:
        return _voice_plan(raw, "workspace_read", {"path": m.group(1)},
                           "قراءة ملف " + m.group(1), 0.85)
    return None

VOICE_SUGGESTIONS = ["فحص النظام", "فحص الشبكة", "لقطة شاشة", "نظم التنزيلات",
                     "سجل التراجع", "تراجع", "المهارات", "افتح موقع madindz.eu.org"]

def act_voice_command(p):
    text = str(p.get("transcript") or p.get("text") or "")
    if not text.strip():
        raise RuntimeError("نص صوتي فارغ (transcript لازم)")
    plan = _voice_parse(text)
    if plan is None:
        return {"matched": False, "transcript": text[:200],
                "suggestions": VOICE_SUGGESTIONS,
                "output": "🎙️ سمعت «%s» وما فهمتش أمر مسموح. جرّب: %s"
                          % (text[:80], " · ".join(VOICE_SUGGESTIONS[:5]))}
    if plan.get("refused"):
        return {"matched": False, "refused": True, "transcript": plan["transcript"],
                "output": "🎙️⛔ " + plan["reason"]}
    plan = dict(plan, matched=True, executed=False,
                biometric=False,
                note="واجهة أوامر صوتية برك: ما كاين حتى بصمة بيومترية "
                     "مخزنة ولا مقارنة صوت.")
    phone = p.get("_source") == "phone"
    if phone and plan["action"] not in REMOTE_ALLOWED:
        plan["needs_pc"] = True
        plan["output"] = ("🎙️ فهمت: %s — هذا ما يتنفذش من الهاتف، "
                          "أكّدو على الحاسوب." % plan["label"])
        return plan
    if p.get("execute") is not True or plan["tier"] != "safe":
        plan["output"] = ("🎙️ فهمت: %s (%s%s). %s"
                          % (plan["label"], plan["action"],
                             "، ثقة %.0f%%" % (plan["confidence"] * 100),
                             "آمن: ابعث execute=true يتنفذ فوراً."
                             if plan["tier"] == "safe" else
                             "يحتاج تأكيد %s على الحاسوب: نادِ الأداة نفسها "
                             "بـ params هذه والمعاينة تظهر محلياً."
                             % ("واحد" if plan["tier"] == "medium" else "مزدوج أحمر")))
        return plan
    validate(plan["action"], plan["params"])
    result = ACTIONS[plan["action"]](plan["params"])
    audit("voice:" + plan["action"], plan["params"], True)
    plan["executed"] = True
    plan["result"] = result
    plan["output"] = "🎙️✅ تنفذ بالصوت: %s\n%s" % (
        plan["label"],
        str(result.get("output", ""))[:2000] if isinstance(result, dict) else "")
    return plan


def _file_preview(action, p):
    full = _ws_path(p.get("path"))
    old = open(full, encoding="utf-8", errors="replace").read() if os.path.isfile(full) else ""
    if action == "write_file":
        new = str(p.get("content", ""))[:100000]
    else:
        old_s, new_s = str(p.get("old", "")), str(p.get("new", ""))
        if old_s not in old: raise RuntimeError("النص القديم ما لقيناهش في الملف")
        new = old.replace(old_s, new_s, 1)
    diff = "\n".join(list(difflib.unified_diff(
        old.splitlines(), new.splitlines(), "قبل", "بعد", lineterm=""))[:60])
    return "📄 %s\n%s" % (os.path.relpath(full, WORKSPACE), diff or "(بلا تغيير)")

def act_write_file(p):
    full = _ws_path(p.get("path"))
    content = str(p.get("content", ""))[:100000]
    rel = os.path.relpath(full, WORKSPACE)
    hist = _hist_capture("write_file", "كتابة " + rel, [("workspace", rel)])
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f: f.write(content)
    hid = _hist_finish(hist)
    return {"output": "تكتب %s (%d حرف)%s" % (rel, len(content),
            " 🕰️ لقطة تراجع " + hid if hid else ""), "history_id": hid}

def act_edit_file(p):
    full = _ws_path(p.get("path"))
    old = open(full, encoding="utf-8").read()
    old_s, new_s = str(p.get("old", "")), str(p.get("new", ""))
    if not old_s or old_s not in old: raise RuntimeError("النص القديم ما لقيناهش")
    rel = os.path.relpath(full, WORKSPACE)
    hist = _hist_capture("edit_file", "تعديل " + rel, [("workspace", rel)])
    with open(full, "w", encoding="utf-8") as f: f.write(old.replace(old_s, new_s, 1))
    hid = _hist_finish(hist)
    return {"output": "تعدّل " + rel + (" 🕰️ لقطة تراجع " + hid if hid else ""),
            "history_id": hid}

def act_delete_file(p):
    full = _ws_path(p.get("path"))
    if not os.path.isfile(full): raise RuntimeError("الملف ما كاينش")
    rel = os.path.relpath(full, WORKSPACE)
    hist = _hist_capture("delete_file", "حذف " + rel, [("workspace", rel)])
    os.remove(full)
    hid = _hist_finish(hist)
    return {"output": "تحذف %s 🕰️ تقدر تتراجع بـ history_undo (%s)" % (rel, hid),
            "history_id": hid}

PY_FORBID = re.compile(r"\b(import\s+(os|sys|subprocess|socket|shutil|pathlib|ctypes|winreg)|__import__|eval|exec|open\s*\(|input\s*\()", re.I)
def act_run_python(p):
    code = str(p.get("code", ""))[:20000]
    if not code.strip(): raise RuntimeError("كود فارغ")
    if PY_FORBID.search(code):
        raise RuntimeError("سكربت معزول: ممنوع os/sys/subprocess/socket/open/eval")
    os.makedirs(WORKSPACE, exist_ok=True)
    r = subprocess.run([sys.executable, "-I", "-c", code], capture_output=True,
                       text=True, timeout=15, cwd=WORKSPACE,
                       env={"PATH": os.environ.get("PATH", ""), "PYTHONIOENCODING": "utf-8"})
    return {"output": ((r.stdout + r.stderr)[:4000] or "(بلا مخرجات)"),
            "stdout": r.stdout[:4000], "stderr": r.stderr[:4000],
            "returncode": r.returncode}


# ---------- self-generated local skills (Markdown + script, tiered) ----------
# A recurring task can be saved as a local skill in HERE/skills-local/<slug>/
# (SKILL.md with description/allowed commands/inputs/safety + script.py).
# Save = medium (preview with code + security scan, one confirm).
# Run  = medium (hash + rescan verified first, isolated, one confirm).
# Delete = critical (double red confirm). List = safe.
# PowerShell/cmd/registry outside the allowlist stays forbidden always:
# the scan refuses them in code and in strings, no confirm can override.
SKILLS_LOCAL = os.path.join(HERE, "skills-local")
SKILL_SLUG = re.compile(r"^[a-z0-9][a-z0-9-]{1,39}$")
SKILL_FORBID_WORDS = re.compile(
    r"powershell|cmd\.exe|reg\s+(add|delete|query)|winreg|os\.system|"
    r"subprocess|socket|urllib|requests|ctypes|shutil|pathlib", re.I)
SKILL_FORBID_IMPORTS = {"os","subprocess","socket","shutil","pathlib","ctypes",
    "winreg","urllib","requests","http","importlib","pkgutil","runpy","pty"}
SKILL_FORBID_CALLS = {"eval","exec","open","input","__import__","compile",
    "globals","locals","vars","getattr","setattr","delattr"}
def _skill_scan(code):
    """AST security scan for a self-generated skill. Raises on anything
    outside the isolated subset. `import sys` alone is allowed for
    argv/stdin/stdout; dangerous sys attributes are refused."""
    if not code.strip(): raise RuntimeError("كود المهارة فارغ")
    if len(code) > 20000: raise RuntimeError("كود المهارة كبير (20KB)")
    if SKILL_FORBID_WORDS.search(code):
        raise RuntimeError("فحص أمان: ممنوع powershell/cmd/registry/subprocess/socket في مهارة محلية")
    try: tree = ast.parse(code)
    except SyntaxError as e: raise RuntimeError("خطأ صياغة Python: %s" % e.msg)
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for a in node.names:
                if a.name.split(".")[0] in SKILL_FORBID_IMPORTS:
                    raise RuntimeError("فحص أمان: استيراد ممنوع " + a.name)
        elif isinstance(node, ast.ImportFrom):
            if (node.module or "").split(".")[0] in SKILL_FORBID_IMPORTS:
                raise RuntimeError("فحص أمان: استيراد ممنوع " + str(node.module))
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            if node.func.id in SKILL_FORBID_CALLS:
                raise RuntimeError("فحص أمان: استدعاء ممنوع " + node.func.id)
        elif isinstance(node, ast.Attribute):
            if node.attr.startswith("__") or node.attr in ("modules","path","executable"):
                raise RuntimeError("فحص أمان: خاصية ممنوعة " + node.attr)
    return True
def _skill_dir(name):
    slug = str(name or "").strip().lower()
    if not SKILL_SLUG.match(slug):
        raise RuntimeError("اسم مهارة غير صالح (a-z0-9- ، 2-40 حرف)")
    return slug, os.path.join(SKILLS_LOCAL, slug)
def _skill_clean(v, cap):
    return re.sub(r"[\r\n]+", " ", str(v or "")).strip()[:cap]
def _skill_preview(p):
    slug, _d = _skill_dir(p.get("name"))
    code = str(p.get("code", ""))
    _skill_scan(code)
    exists = os.path.isdir(_d)
    return ("🧩 حفظ مهارة محلية «%s» (%s) في skills-local/%s/\n"
            "فحص أمان: ناجح (معزول، بلا powershell/cmd/registry/subprocess/socket/open)\n"
            "الكود (%d حرف):\n%s" % (
            _skill_clean(p.get("title") or slug, 80),
            "استبدال موجودة" if exists else "جديدة", slug,
            len(code), code[:800]))
def act_skill_save(p):
    slug, d = _skill_dir(p.get("name"))
    code = str(p.get("code", ""))[:20000]
    _skill_scan(code)
    if os.path.isdir(d) and not p.get("overwrite"):
        raise RuntimeError("مهارة موجودة بنفس الاسم — ابعث overwrite=true للاستبدال بعد المعاينة")
    title = _skill_clean(p.get("title") or slug, 80)
    desc = _skill_clean(p.get("description"), 300) or "مهمة متكررة محفوظة محلياً"
    trigger = _skill_clean(p.get("trigger"), 120)
    inputs = _skill_clean(p.get("inputs"), 200) or "مدخلات JSON اختيارية عبر argv[1]"
    digest = hashlib.sha256(code.encode()).hexdigest()
    hist = _hist_capture("skill_save", "حفظ مهارة " + slug,
                         [("skills", slug + "/SKILL.md"),
                          ("skills", slug + "/script.py")])
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "script.py"), "w", encoding="utf-8") as f:
        f.write(code)
    md = ("---\nid: %s\ntitle: %s\nkind: bridge-local\ntier: medium\nversion: 1\n"
          "trigger: %s\nsha256: %s\nsource: skills-local/%s/script.py\n---\n\n"
          "# %s (`%s`)\n\n## الوصف\n%s\n\n"
          "## الأوامر المسموحة\n- الاستدعاء بزر/صوت من الموقع أو JSON-RPC `tools/call` باسم `skill_run` مع `name:%s`.\n"
          "- تشغيل معزول فقط (cwd=workspace، ‎-I‎، مهلة 15s).\n\n"
          "## المدخلات المطلوبة\n- %s\n\n"
          "## شروط الأمان\n- معاينة وتأكيد واحد عند الحفظ وكل تشغيل؛ فحص AST قبل الحفظ وإعادة فحص + تحقق sha256 قبل كل تشغيل.\n"
          "- ممنوع دائماً: powershell/cmd/registry/subprocess/socket/open/eval ومسارات خارج العزل — التأكيد ما يفتحش ثغرة.\n"
          "- الحذف `skill_delete` حرج بتأكيد مزدوج أحمر.\n"
          % (slug, title, trigger, digest, slug, title, slug, desc, slug, inputs))
    with open(os.path.join(d, "SKILL.md"), "w", encoding="utf-8") as f:
        f.write(md)
    hid = _hist_finish(hist)
    return {"output": "تحفظت مهارة محلية «%s» في skills-local/%s/ (SKILL.md + script.py) — تستدعى بزر/صوت ولا skill_run" % (title, slug),
            "skill": slug, "title": title, "trigger": trigger, "history_id": hid}
def _skill_meta(slug):
    d = os.path.join(SKILLS_LOCAL, slug)
    md_path = os.path.join(d, "SKILL.md")
    if not os.path.isfile(md_path): return None
    meta = {"name": slug, "title": slug, "trigger": "", "tier": "medium", "kind": "bridge-local", "version": "1"}
    for line in open(md_path, encoding="utf-8", errors="replace").read().splitlines()[:12]:
        m = re.match(r"^(title|trigger|tier|sha256|version|kind):\s*(.*)$", line)
        if m: meta[m.group(1)] = m.group(2).strip()
    return meta
def act_skill_list(_p):
    items = []
    if os.path.isdir(SKILLS_LOCAL):
        for slug in sorted(os.listdir(SKILLS_LOCAL))[:100]:
            if SKILL_SLUG.match(slug):
                m = _skill_meta(slug)
                if m: items.append(m)
    return {"skills": items,
            "output": "\n".join("🧩 %s — %s%s" % (m["name"], m["title"],
                (" (قول: %s)" % m["trigger"]) if m["trigger"] else "")
                for m in items) or "ما كاين حتى مهارة محلية بعد"}
def act_skill_run(p):
    slug, d = _skill_dir(p.get("name"))
    script = os.path.join(d, "script.py")
    meta = _skill_meta(slug)
    if not meta or not os.path.isfile(script):
        raise RuntimeError("مهارة محلية ما كايناش: " + slug)
    code = open(script, encoding="utf-8").read()
    if meta.get("sha256") and hashlib.sha256(code.encode()).hexdigest() != meta["sha256"]:
        raise RuntimeError("السكربت تبدّل بعد الحفظ (sha256) — عاود احفظ المهارة بمعاينة وتأكيد")
    _skill_scan(code)
    os.makedirs(WORKSPACE, exist_ok=True)
    inputs = p.get("inputs") if isinstance(p.get("inputs"), dict) else {}
    r = subprocess.run([sys.executable, "-I", script,
                        json.dumps(inputs, ensure_ascii=False)],
                       capture_output=True, text=True, timeout=15, cwd=WORKSPACE,
                       env={"PATH": os.environ.get("PATH", ""),
                            "PYTHONIOENCODING": "utf-8"})
    return {"output": ((r.stdout + r.stderr)[:4000] or "(بلا مخرجات)"),
            "stdout": r.stdout[:4000], "stderr": r.stderr[:4000],
            "returncode": r.returncode, "skill": slug}
def act_skill_delete(p):
    slug, d = _skill_dir(p.get("name"))
    if not os.path.isdir(d): raise RuntimeError("مهارة محلية ما كايناش: " + slug)
    hist = _hist_capture("skill_delete", "حذف مهارة " + slug,
                         [("skills", slug + "/SKILL.md"),
                          ("skills", slug + "/script.py")])
    shutil.rmtree(d)
    hid = _hist_finish(hist)
    return {"output": "تحذفت المهارة المحلية %s 🕰️ تراجع بـ history_undo (%s)"
            % (slug, hid), "history_id": hid}


# ---------- deep workspace: search_text / read_file / docs / projects ----------
# workspaceOnly: true — every path goes through _ws_path, no exceptions.
TEXT_EXTS = {".txt",".md",".py",".js",".ts",".html",".css",".json",".csv",
             ".xml",".yml",".yaml",".toml",".ini",".log",".sh",".bat"}
DOC_EXTS = {".docx", ".xlsx", ".pdf"}

def _docx_text(full):
    with zipfile.ZipFile(full) as z:
        xml = z.read("word/document.xml").decode("utf-8", "replace")
    xml = re.sub(r"</w:p>", "\n", xml)
    return html.unescape(re.sub(r"<[^>]+>", "", xml)).strip()

def _xlsx_text(full):
    ns = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
    shared = []
    with zipfile.ZipFile(full) as z:
        names = z.namelist()
        if "xl/sharedStrings.xml" in names:
            root = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in root.findall("m:si", ns):
                shared.append("".join(t.text or "" for t in si.iter(
                    "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t")))
        sheet = next((n for n in names if re.match(r"xl/worksheets/sheet\d+\.xml$", n)), None)
        if not sheet: return ""
        root = ET.fromstring(z.read(sheet))
    rows = []
    for row in root.iter("{http://schemas.openxmlformats.org/spreadsheetml/2006/main}row"):
        cells = []
        for c in row.findall("m:c", ns):
            t, v = c.get("t"), c.find("m:v", ns)
            inline = c.find("m:is/m:t", ns)
            if inline is not None: cells.append(inline.text or "")
            elif v is None: cells.append("")
            elif t == "s":
                i = int(v.text or 0)
                cells.append(shared[i] if i < len(shared) else "")
            else: cells.append(v.text or "")
        rows.append("\t".join(cells))
    return "\n".join(rows).strip()

def _pdf_text(full):
    data = open(full, "rb").read()
    out = []
    for m in re.finditer(rb"stream\r?\n(.*?)endstream", data, re.S):
        raw = m.group(1).strip(b"\r\n")
        try: raw = zlib.decompress(raw)
        except Exception: pass
        for s in re.findall(rb"\((?:\\.|[^()\\])*\)\s*Tj", raw):
            txt = s[1:s.rfind(b")")].replace(b"\\(", b"(").replace(b"\\)", b")")
            out.append(txt.decode("latin1", "replace"))
    return "\n".join(out).strip()

def _extract_text(full):
    ext = os.path.splitext(full)[1].lower()
    if ext == ".docx": return _docx_text(full)
    if ext == ".xlsx": return _xlsx_text(full)
    if ext == ".pdf": return _pdf_text(full)
    return open(full, encoding="utf-8", errors="replace").read()

def act_read_file(p):
    full = _ws_path(p.get("path"))
    if not os.path.isfile(full): raise RuntimeError("الملف ما كاينش")
    if os.path.getsize(full) > 5_000_000: raise RuntimeError("الملف كبير (5MB)")
    text = _extract_text(full)
    return {"output": text[:12000], "bytes": os.path.getsize(full),
            "chars": len(text), "path": os.path.relpath(full, WORKSPACE)}

def act_search_text(p):
    q = str(p.get("query", ""))[:200]
    if not q: raise RuntimeError("كلمة بحث فارغة")
    hits, scanned = [], 0
    if os.path.isdir(WORKSPACE):
        for root, dirs, files in os.walk(WORKSPACE):
            dirs[:] = [d for d in dirs if not d.startswith(".")]
            for n in files:
                ext = os.path.splitext(n)[1].lower()
                if ext not in TEXT_EXTS | DOC_EXTS: continue
                scanned += 1
                if scanned > 2000: break
                fp = os.path.join(root, n)
                try:
                    if os.path.getsize(fp) > 5_000_000: continue
                    text = _extract_text(fp)
                except Exception:
                    continue
                for i, line in enumerate(text.splitlines(), 1):
                    if q.lower() in line.lower():
                        hits.append({"path": os.path.relpath(fp, WORKSPACE),
                                     "line": i, "text": line.strip()[:200]})
                        if len(hits) >= 50: break
                if len(hits) >= 50: break
    return {"hits": hits, "scanned": scanned,
            "output": "\n".join("%s:%d %s" % (h["path"], h["line"], h["text"])
                                for h in hits) or "ما لقينا والو"}

def _xml_esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))

def _make_docx(full, content):
    paras = "".join(
        '<w:p><w:r><w:t xml:space="preserve">%s</w:t></w:r></w:p>' % _xml_esc(l)
        for l in str(content).splitlines() or [""])
    files = {
        "[Content_Types].xml": '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
        "_rels/.rels": '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
        "word/document.xml": '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>%s</w:body></w:document>' % paras}
    with zipfile.ZipFile(full, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in files.items(): z.writestr(name, data)

def _col_name(i):
    name = ""
    i += 1
    while i:
        i, r = divmod(i - 1, 26); name = chr(65 + r) + name
    return name

def _make_xlsx(full, rows):
    sheet_rows = []
    for ri, row in enumerate(rows, 1):
        cells = "".join(
            '<c r="%s%d" t="inlineStr"><is><t xml:space="preserve">%s</t></is></c>'
            % (_col_name(ci), ri, _xml_esc(v)) for ci, v in enumerate(row))
        sheet_rows.append('<row r="%d">%s</row>' % (ri, cells))
    files = {
        "[Content_Types].xml": '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
        "_rels/.rels": '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        "xl/workbook.xml": '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>',
        "xl/_rels/workbook.xml.rels": '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
        "xl/worksheets/sheet1.xml": '<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>%s</sheetData></worksheet>' % "".join(sheet_rows)}
    with zipfile.ZipFile(full, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in files.items(): z.writestr(name, data)

def _make_pdf(full, content):
    lines = [l for l in str(content).splitlines()][:60] or [""]
    stream = ["BT /F1 12 Tf 50 800 Td 16 TL"]
    for l in lines:
        esc = l.encode("latin1", "replace").decode("latin1") \
               .replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        stream.append("(%s) Tj T*" % esc)
    stream.append("ET")
    body = "\n".join(stream).encode("latin1")
    objs = [b"<< /Type /Catalog /Pages 2 0 R >>",
            b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
            b"/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
            b"<< /Length %d >>\nstream\n%s\nendstream" % (len(body), body),
            b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    out, offsets = bytearray(b"%PDF-1.4\n"), []
    for i, obj in enumerate(objs, 1):
        offsets.append(len(out))
        out += b"%d 0 obj\n%s\nendobj\n" % (i, obj)
    xref = len(out)
    out += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objs) + 1)
    for off in offsets:
        out += b"%010d 00000 n \n" % off
    out += (b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF"
            % (len(objs) + 1, xref))
    with open(full, "wb") as f: f.write(bytes(out))

def _doc_rows(p):
    rows = p.get("rows")
    if isinstance(rows, list) and rows:
        return [[str(c)[:500] for c in r][:20] if isinstance(r, list)
                 else [str(r)[:500]] for r in rows[:500]]
    return [[c for c in re.split(r"[\t,;]", l)] for l in
            str(p.get("content", "")).splitlines()[:500]]

def _doc_preview(action, p):
    if action == "project_scaffold":
        files = p.get("files") or {}
        names = sorted(files)[:50] if isinstance(files, dict) else []
        return "🏗️ بناء مشروع في workspace/%s:\n%s" % (
            str(p.get("path", ""))[:80],
            "\n".join("- " + n for n in names) or "(بلا ملفات)")
    full = _ws_path(p.get("path"))
    rel = os.path.relpath(full, WORKSPACE)
    if action == "doc_create":
        return "📄 إنشاء %s (%s)%s" % (rel, os.path.splitext(rel)[1],
            " — استبدال موجود" if os.path.exists(full) else "")
    if p.get("cell"):
        return "📊 تعديل %s خلية %s = %s" % (rel, p["cell"], str(p.get("value", ""))[:80])
    if p.get("append") is not None:
        return "📄 إضافة لآخر %s:\n%s" % (rel, str(p["append"])[:300])
    return "📄 تعديل %s: «%s» ← «%s»" % (rel, str(p.get("old", ""))[:80],
                                         str(p.get("new", ""))[:80])

def act_doc_create(p):
    full = _ws_path(p.get("path"))
    ext = os.path.splitext(full)[1].lower()
    if ext not in DOC_EXTS:
        raise RuntimeError("doc_create يخدم docx/xlsx/pdf برك")
    if os.path.exists(full) and not p.get("overwrite"):
        raise RuntimeError("الملف موجود — ابعث overwrite=true بعد المعاينة")
    hist = _hist_capture("doc_create", "إنشاء مستند " + os.path.relpath(full, WORKSPACE),
                         [("workspace", os.path.relpath(full, WORKSPACE))])
    os.makedirs(os.path.dirname(full), exist_ok=True)
    warn = ""
    if ext == ".docx": _make_docx(full, p.get("content", ""))
    elif ext == ".xlsx": _make_xlsx(full, _doc_rows(p))
    else:
        _make_pdf(full, p.get("content", ""))
        if re.search(r"[\u0600-\u06FF]", str(p.get("content", ""))):
            warn = " ⚠️ PDF الأساسي بلا خط عربي: العربية ما تبانش مليح، استعمل docx للعربية."
    hid = _hist_finish(hist)
    return {"output": "تخلق %s (%s)%s" % (os.path.relpath(full, WORKSPACE),
            _fmt_bytes(os.path.getsize(full)), warn), "history_id": hid}

def act_doc_edit(p):
    full = _ws_path(p.get("path"))
    if not os.path.isfile(full): raise RuntimeError("الملف ما كاينش")
    hist = _hist_capture("doc_edit", "تعديل مستند " + os.path.relpath(full, WORKSPACE),
                         [("workspace", os.path.relpath(full, WORKSPACE))])
    ext = os.path.splitext(full)[1].lower()
    if ext == ".pdf":
        try:
            from pypdf import PdfReader, PdfWriter
        except ImportError:
            raise RuntimeError("تعديل PDF يحتاج pypdf (pip install pypdf) — "
                               "ولا doc_create لملف جديد")
        reader, writer = PdfReader(full), PdfWriter()
        for page in reader.pages: writer.add_page(page)
        tmp = full + ".tmp.pdf"
        _make_pdf(tmp, p.get("append") or p.get("new") or "")
        for page in PdfReader(tmp).pages: writer.add_page(page)
        with open(full, "wb") as f: writer.write(f)
        os.remove(tmp)
        return {"output": "تزادت صفحة لـ " + os.path.relpath(full, WORKSPACE),
                "history_id": _hist_finish(hist)}
    if ext not in (".docx", ".xlsx"):
        raise RuntimeError("doc_edit يخدم docx/xlsx (وpdf بـ pypdf)")
    with zipfile.ZipFile(full) as z:
        items = {n: z.read(n) for n in z.namelist()}
    if ext == ".docx":
        xml = items["word/document.xml"].decode("utf-8", "replace")
        if p.get("append") is not None:
            para = ('<w:p><w:r><w:t xml:space="preserve">%s</w:t></w:r></w:p>'
                    % _xml_esc(p["append"]))
            xml = xml.replace("</w:body>", para + "</w:body>", 1)
        else:
            old, new = str(p.get("old", "")), str(p.get("new", ""))
            if not old or _xml_esc(old) not in xml:
                raise RuntimeError("النص القديم ما لقيناهش في المستند")
            xml = xml.replace(_xml_esc(old), _xml_esc(new), 1)
        items["word/document.xml"] = xml.encode()
    else:  # xlsx set cell
        cell = str(p.get("cell", "")).upper()
        if not re.match(r"^[A-Z]{1,3}[1-9]\d{0,6}$", cell):
            raise RuntimeError("خلية غير صالحة (مثال B2)")
        sheet = next(n for n in items
                     if re.match(r"xl/worksheets/sheet\d+\.xml$", n))
        xml = items[sheet].decode("utf-8", "replace")
        new_cell = ('<c r="%s" t="inlineStr"><is><t xml:space="preserve">%s'
                    '</t></is></c>' % (cell, _xml_esc(p.get("value", ""))))
        pat = re.compile(r'<c r="%s"[^>]*(?:/>|>.*?</c>)' % cell, re.S)
        if pat.search(xml):
            xml = pat.sub(new_cell, xml, count=1)
        else:
            row_no = re.search(r"\d+$", cell).group()
            row_pat = re.compile(r'(<row r="%s"[^>]*>)(.*?)(</row>)' % row_no, re.S)
            if row_pat.search(xml):
                xml = row_pat.sub(lambda m: m.group(1) + m.group(2)
                                  + new_cell + m.group(3), xml, count=1)
            else:
                xml = xml.replace("</sheetData>",
                    '<row r="%s">%s</row></sheetData>' % (row_no, new_cell), 1)
        items[sheet] = xml.encode()
    tmp = full + ".tmp"
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in items.items(): z.writestr(name, data)
    os.replace(tmp, full)
    return {"output": "تعدّل " + os.path.relpath(full, WORKSPACE),
            "history_id": _hist_finish(hist)}

def act_project_scaffold(p):
    base_rel = str(p.get("path", "")).strip().strip("/")
    files = p.get("files")
    if not base_rel or not isinstance(files, dict) or not files:
        raise RuntimeError("project_scaffold يحتاج path وfiles {مسار: محتوى}")
    if len(files) > 50: raise RuntimeError("حد أقصى 50 ملف")
    total = sum(len(str(v)) for v in files.values())
    if total > 500000: raise RuntimeError("المشروع كبير (500KB)")
    for rel in files:  # pre-validate: no partial scaffold on a bad path
        full = _ws_path(base_rel + "/" + str(rel))
        if os.path.exists(full) and not p.get("overwrite"):
            raise RuntimeError("ملف موجود: %s — overwrite=true للاستبدال" % rel)
    hist = _hist_capture("project_scaffold", "بناء مشروع " + base_rel,
                         [("workspace", base_rel + "/" + str(rel)) for rel in files])
    written = []
    for rel, content in sorted(files.items()):
        full = _ws_path(base_rel + "/" + str(rel))
        if os.path.exists(full) and not p.get("overwrite"):
            raise RuntimeError("ملف موجود: %s — overwrite=true للاستبدال" % rel)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as f:
            f.write(str(content)[:100000])
        written.append(os.path.relpath(full, WORKSPACE))
    hid = _hist_finish(hist)
    return {"output": "🏗️ تبنى مشروع %s: %d ملف 🕰️ تراجع جماعي بـ history_undo"
            % (base_rel, len(written)), "files": written, "history_id": hid}

# ---------- browser control: direct CDP (lighter than Playwright) ----------
# Dedicated profile in the bridge folder, remote-debugging on 127.0.0.1
# only. Stdlib HTTP + a minimal masked WebSocket client — no dependency.
CDP_PORT = 9223
CDP_PROFILE = os.path.join(HERE, "browser-profile")
_CDP_PROC = [None]
_CDP_ID = [0]

def _chrome_exe():
    env = os.environ.get("MADINDZ_CHROME")
    if env and os.path.isfile(env): return env
    for name in ("chrome", "google-chrome", "chromium", "chromium-browser",
                 "msedge", "microsoft-edge"):
        found = shutil.which(name)
        if found: return found
    for path in (r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                 r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
                 r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                 r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"):
        if os.path.isfile(path): return path
    return None

def _cdp_http(path, method="GET"):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (CDP_PORT, path),
                                 method=method)
    with urllib.request.urlopen(req, timeout=5) as r:
        return json.loads(r.read().decode() or "{}")

def _cdp_running():
    try:
        _cdp_http("/json/version"); return True
    except Exception:
        return False

def _cdp_ensure(headless=False):
    if _cdp_running(): return
    exe = _chrome_exe()
    if not exe:
        raise RuntimeError("ما لقينا لا Chrome لا Edge — ثبّت واحد منهم")
    os.makedirs(CDP_PROFILE, exist_ok=True)
    args = [exe, "--remote-debugging-port=%d" % CDP_PORT,
            "--remote-debugging-address=127.0.0.1",
            "--user-data-dir=" + CDP_PROFILE,
            "--no-first-run", "--no-default-browser-check"]
    if headless: args.append("--headless=new")
    args.append("about:blank")
    _CDP_PROC[0] = subprocess.Popen(args, stdout=subprocess.DEVNULL,
                                    stderr=subprocess.DEVNULL)
    for _ in range(50):
        if _cdp_running(): return
        time.sleep(0.2)
    raise RuntimeError("المتصفح ما بداش في 10 ثواني")

class _CDP:
    """Minimal CDP WebSocket client (masked client frames, stdlib)."""
    def __init__(self, ws_url):
        m = re.match(r"ws://([^:/]+):(\d+)(/.*)", ws_url)
        if not m: raise RuntimeError("رابط CDP غير صالح")
        self.sock = socket.create_connection((m.group(1), int(m.group(2))),
                                             timeout=15)
        key = base64.b64encode(secrets.token_bytes(16)).decode()
        self.sock.sendall(("GET %s HTTP/1.1\r\nHost: %s:%s\r\nUpgrade: websocket\r\n"
            "Connection: Upgrade\r\nSec-WebSocket-Key: %s\r\n"
            "Sec-WebSocket-Version: 13\r\n\r\n"
            % (m.group(3), m.group(1), m.group(2), key)).encode())
        resp = b""
        while b"\r\n\r\n" not in resp:
            chunk = self.sock.recv(4096)
            if not chunk: raise RuntimeError("CDP رفض الاتصال")
            resp += chunk
        if b" 101" not in resp.split(b"\r\n", 1)[0]:
            raise RuntimeError("CDP handshake فشل")
    def _send(self, payload):
        data = payload.encode()
        mask = secrets.token_bytes(4)
        head = bytearray([0x81])
        if len(data) < 126: head.append(0x80 | len(data))
        elif len(data) < 65536: head += bytes([0x80 | 126]) + struct.pack(">H", len(data))
        else: head += bytes([0x80 | 127]) + struct.pack(">Q", len(data))
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
        self.sock.sendall(bytes(head) + mask + masked)
    def _recv(self):
        head = _exact(self.sock, 2)
        if head is None: raise RuntimeError("CDP انقطع")
        length = head[1] & 0x7F
        if length == 126: length = struct.unpack(">H", _exact(self.sock, 2))[0]
        elif length == 127: length = struct.unpack(">Q", _exact(self.sock, 8))[0]
        data = _exact(self.sock, length) if length else b""
        if (head[0] & 0x0F) == 9:  # ping -> pong, then next frame
            self.sock.sendall(bytes([0x8A, 0x80]) + secrets.token_bytes(4))
            return self._recv()
        return (data or b"").decode("utf-8", "replace")
    def call(self, method, params=None):
        _CDP_ID[0] += 1
        rid = _CDP_ID[0]
        self._send(json.dumps({"id": rid, "method": method,
                               "params": params or {}}))
        while True:
            msg = json.loads(self._recv())
            if msg.get("id") == rid:
                if "error" in msg:
                    raise RuntimeError("CDP %s: %s" % (method,
                        msg["error"].get("message", msg["error"])))
                return msg.get("result") or {}
    def close(self):
        try: self.sock.close()
        except OSError: pass

def _cdp_page():
    targets = _cdp_http("/json/list")
    page = next((t for t in targets if t.get("type") == "page"
                 and t.get("webSocketDebuggerUrl")), None)
    if page is None:
        page = _cdp_http("/json/new?about:blank", method="PUT")
    return _CDP(page["webSocketDebuggerUrl"])

def _cdp_eval(cdp, expr):
    r = cdp.call("Runtime.evaluate", {"expression": expr,
                 "returnByValue": True, "awaitPromise": True})
    if r.get("exceptionDetails"):
        raise RuntimeError("خطأ في الصفحة: " + str(
            r["exceptionDetails"].get("text", ""))[:200])
    return (r.get("result") or {}).get("value")

_SNAPSHOT_JS = """(() => {
  const els = [...document.querySelectorAll(
    'a,button,input,textarea,select,[role=button]')].slice(0,80);
  return {title: document.title, url: location.href,
    text: (document.body ? document.body.innerText : '').slice(0,6000),
    elements: els.map((e,i) => ({i: i+1, tag: e.tagName.toLowerCase(),
      type: e.type || '', name: e.name || e.id || '',
      text: (e.innerText || e.placeholder || e.getAttribute('aria-label') || '')
        .trim().slice(0,80),
      value: e.type === 'password' ? '***' : String(e.value || '').slice(0,80)}))};
})()"""

def _browser_snapshot(cdp):
    snap = _cdp_eval(cdp, _SNAPSHOT_JS) or {}
    lines = ["🌐 %s\n%s" % (snap.get("title", ""), snap.get("url", ""))]
    for e in snap.get("elements", []):
        lines.append("[%d] %s%s %s" % (e["i"], e["tag"],
                     ("(" + e["type"] + ")") if e.get("type") else "",
                     e.get("text") or e.get("name") or ""))
    snap["output"] = "\n".join(lines)
    return snap

def act_browser_open(p):
    url = _public_url(p.get("url", ""))
    _cdp_ensure(headless=bool(p.get("headless")))
    cdp = _cdp_page()
    try:
        cdp.call("Page.enable")
        cdp.call("Page.navigate", {"url": url})
        for _ in range(50):
            if _cdp_eval(cdp, "document.readyState") == "complete": break
            time.sleep(0.2)
        return _browser_snapshot(cdp)
    finally:
        cdp.close()

def act_browser_snapshot(_p):
    if not _cdp_running():
        raise RuntimeError("المتصفح المحلي ما هوش خدام — افتح بـ browser_open أولاً")
    cdp = _cdp_page()
    try: return _browser_snapshot(cdp)
    finally: cdp.close()

def _element_js(p, body):
    """JS locating element by index (snapshot order) or CSS selector."""
    if p.get("selector"):
        loc = "document.querySelector(%s)" % json.dumps(str(p["selector"])[:300])
    else:
        idx = int(p.get("index", 0)) - 1
        if idx < 0: raise RuntimeError("لازم index ولا selector")
        loc = ("[...document.querySelectorAll("
               "'a,button,input,textarea,select,[role=button]')][%d]" % idx)
    return "(() => { const e = %s; if (!e) return {ok:false}; %s })()" % (loc, body)

def act_browser_fill(p):
    fields = p.get("fields")
    if not isinstance(fields, list) or not fields or len(fields) > 20:
        raise RuntimeError("fields لازم قائمة 1-20 {index|selector, value}")
    if not _cdp_running():
        raise RuntimeError("المتصفح المحلي ما هوش خدام — browser_open أولاً")
    cdp = _cdp_page()
    done = []
    try:
        for f in fields:
            if not isinstance(f, dict):
                raise RuntimeError("كل حقل لازم كائن {index|selector, value}")
            value = json.dumps(str(f.get("value", ""))[:2000])
            body = ("e.scrollIntoView({block:'center'}); e.focus();"
                    "if (e.type === 'checkbox' || e.type === 'radio') {"
                    "  e.checked = %s === 'true'; }"
                    "else { const s = Object.getOwnPropertyDescriptor("
                    "  Object.getPrototypeOf(e), 'value');"
                    "  if (s && s.set) s.set.call(e, %s); else e.value = %s; }"
                    "e.dispatchEvent(new Event('input', {bubbles:true}));"
                    "e.dispatchEvent(new Event('change', {bubbles:true}));"
                    "return {ok:true, name: e.name || e.id || e.tagName};"
                    % (value, value, value))
            r = _cdp_eval(cdp, _element_js(f, body)) or {}
            if not r.get("ok"):
                raise RuntimeError("حقل ما لقيناهش: %s" % (f.get("selector") or f.get("index")))
            done.append(str(r.get("name", "")))
        snap = _browser_snapshot(cdp)
        snap["filled"] = done
        snap["output"] = ("✅ تعمرت %d خانة (%s) — ما تبعث والو: الإرسال "
                          "بنقرة browser_click بعد معاينة وتأكيد.\n%s"
                          % (len(done), "، ".join(done), snap["output"]))
        return snap
    finally:
        cdp.close()

def act_browser_click(p):
    if not _cdp_running():
        raise RuntimeError("المتصفح المحلي ما هوش خدام — browser_open أولاً")
    cdp = _cdp_page()
    try:
        r = _cdp_eval(cdp, _element_js(p,
            "e.scrollIntoView({block:'center'}); e.click();"
            "return {ok:true, text:(e.innerText||e.value||'').trim().slice(0,80)};")) or {}
        if not r.get("ok"):
            raise RuntimeError("عنصر ما لقيناهش: %s" % (p.get("selector") or p.get("index")))
        time.sleep(0.8)
        snap = _browser_snapshot(cdp)
        snap["output"] = "✅ تنقر «%s»\n%s" % (r.get("text", ""), snap["output"])
        return snap
    finally:
        cdp.close()

# ---------- GUI Vision: screenshot -> coordinates -> click/type ----------
def act_gui_snapshot(_p):
    snap = act_screenshot(_p)
    snap["output"] = ("👁️ لقطة %dx%d (شاشة %dx%d). حدّد الزر بإحداثيات "
                      "normalized 0-1000 ثم gui_click/gui_type بتأكيد."
                      % (snap["width"], snap["height"],
                         snap["screen_width"], snap["screen_height"]))
    return snap

def _gui_point(p):
    pg = _pyautogui()
    sw, sh = pg.size()
    x, y = float(p.get("x", -1)), float(p.get("y", -1))
    if str(p.get("space", "normalized")) == "normalized":
        if not (0 <= x <= 1000 and 0 <= y <= 1000):
            raise RuntimeError("إحداثيات normalized لازم 0-1000")
        x, y = x / 1000 * sw, y / 1000 * sh
    if not (0 <= x < sw and 0 <= y < sh):
        raise RuntimeError("إحداثيات خارج الشاشة %dx%d" % (sw, sh))
    return pg, int(x), int(y)

def act_gui_click(p):
    pg, x, y = _gui_point(p)
    pg.click(x, y)
    out = {"output": "نقر GUI عند %d,%d" % (x, y), "x": x, "y": y}
    if p.get("verify"):
        time.sleep(0.6)
        out.update(act_gui_snapshot({}))
        out["output"] = "نقر GUI عند %d,%d + لقطة تحقق" % (x, y)
    return out

def act_gui_type(p):
    pg, x, y = _gui_point(p)
    pg.click(x, y)
    time.sleep(0.2)
    r = act_type(p)
    return {"output": "نقر %d,%d + %s" % (x, y, r["output"]), "x": x, "y": y}


# ---------- maintenance / automation templates (allowlisted) ----------
def _fmt_bytes(n):
    n = float(n or 0)
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if n < 1024 or unit == "TB":
            return "%.1f %s" % (n, unit)
        n /= 1024

def _int_param(p, key, default, lo, hi):
    v = p.get(key, default)
    if isinstance(v, bool) or not isinstance(v, int) or not (lo <= v <= hi):
        raise RuntimeError("قيمة %s لازم تكون عدد صحيح بين %d و %d" % (key, lo, hi))
    return v

def _inside_home(path):
    real, home = os.path.realpath(path), os.path.realpath(HOME_DIR)
    try:
        return os.path.commonpath([real, home]) == home
    except ValueError:  # different Windows drives
        return False

# --- system_check (read-only) ---
def _ram_info():
    try:
        import psutil
        m = psutil.virtual_memory()
        return m.total, m.available
    except Exception:
        pass
    if os.name == "nt":
        try:
            import ctypes
            class _MS(ctypes.Structure):
                _fields_ = [("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong),
                            ("ullTotalPhys", ctypes.c_ulonglong), ("ullAvailPhys", ctypes.c_ulonglong),
                            ("ullTotalPageFile", ctypes.c_ulonglong), ("ullAvailPageFile", ctypes.c_ulonglong),
                            ("ullTotalVirtual", ctypes.c_ulonglong), ("ullAvailVirtual", ctypes.c_ulonglong),
                            ("ullAvailExtendedVirtual", ctypes.c_ulonglong)]
            ms = _MS(); ms.dwLength = ctypes.sizeof(_MS)
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(ms)):
                return ms.ullTotalPhys, ms.ullAvailPhys
        except Exception:
            pass
    try:  # Linux
        info = {}
        for line in open("/proc/meminfo", encoding="utf-8"):
            k, _, rest = line.partition(":")
            info[k] = int(rest.split()[0]) * 1024
        return info.get("MemTotal"), info.get("MemAvailable")
    except Exception:
        return None, None

def _uptime_s():
    if os.name == "nt":
        try:
            import ctypes
            return ctypes.windll.kernel32.GetTickCount64() / 1000.0
        except Exception:
            return None
    try:
        return float(open("/proc/uptime", encoding="utf-8").read().split()[0])
    except Exception:
        return None

def act_system_check(_p):
    total_ram, avail_ram = _ram_info()
    disks = {}
    seen_drives = set()
    for label, path in (("home", HOME_DIR), ("system", os.path.abspath(os.sep))):
        # home and system are usually the same drive (C:) — report it once.
        drive = os.path.splitdrive(os.path.abspath(path))[0].lower() or os.path.abspath(os.sep)
        if drive in seen_drives:
            continue
        seen_drives.add(drive)
        try:
            u = shutil.disk_usage(path)
            disks[drive.upper() if drive else label] = {
                "path": path, "total": u.total, "used": u.used, "free": u.free}
        except OSError:
            pass
    up = _uptime_s()
    data = {"os": platform.system(), "os_release": platform.release(),
            "os_version": platform.version(), "arch": platform.machine(),
            "python": platform.python_version(), "cpu_count": os.cpu_count(),
            "ram_total": total_ram, "ram_available": avail_ram,
            "disks": disks, "uptime_seconds": int(up) if up else None}
    lines = ["🖥️ النظام: %s %s (%s)" % (data["os"], data["os_release"], data["arch"]),
             "🧠 الذاكرة: %s / المتاحة %s" % (_fmt_bytes(total_ram), _fmt_bytes(avail_ram))
             if total_ram else "🧠 الذاكرة: ما قدرناش نقراوها",
             "⚙️ المعالجات: %s" % data["cpu_count"]]
    for label, d in disks.items():
        if len(disks) == 1:
            lines.append("💾 القرص: فارغ %s من %s" % (_fmt_bytes(d["free"]), _fmt_bytes(d["total"])))
        else:
            lines.append("💾 القرص (%s): فارغ %s من %s" % (label, _fmt_bytes(d["free"]), _fmt_bytes(d["total"])))
    if up:
        lines.append("⏱️ مدة التشغيل: %d ساعة و %d دقيقة" % (up // 3600, (up % 3600) // 60))
    data["output"] = "\n".join(lines)
    return data

# --- disk_report (read-only) ---
def _folder_size(path, budget):
    total = 0
    for root, dirs, files in os.walk(path, followlinks=False):
        dirs[:] = [d for d in dirs if not os.path.islink(os.path.join(root, d))]
        for name in files:
            budget[0] -= 1
            if budget[0] <= 0:
                return total
            try:
                fp = os.path.join(root, name)
                if not os.path.islink(fp):
                    total += os.lstat(fp).st_size
            except OSError:
                pass
    return total

def _disk_report(folder, limit=10):
    budget = [150000]  # hard cap on scanned files, never hangs the bridge
    rows = []
    for name in sorted(os.listdir(folder)):
        path = os.path.join(folder, name)
        if os.path.isdir(path) and not os.path.islink(path):
            rows.append({"name": name, "path": path, "bytes": _folder_size(path, budget)})
    rows.sort(key=lambda r: -r["bytes"])
    return rows[:limit], budget[0] <= 0

def act_disk_report(p):
    folder = str(p.get("folder") or HOME_DIR)
    limit = _int_param(p, "limit", 10, 1, 30)
    if not os.path.isdir(folder):
        raise RuntimeError("المجلد ما كاينش: " + folder[:120])
    rows, truncated = _disk_report(folder, limit)
    out = ["💾 أكبر المجلدات في %s:" % folder] + [
        "%d. %s — %s" % (i + 1, r["name"], _fmt_bytes(r["bytes"])) for i, r in enumerate(rows)]
    if truncated:
        out.append("(الفحص وصل للحد الأقصى، النتائج تقريبية)")
    return {"folder": folder, "folders": rows, "truncated": truncated,
            "output": "\n".join(out)}

# --- organize_downloads (preview first, never deletes, never overwrites) ---
EXT_CATS = [
    ("صور", "jpg jpeg png gif webp bmp svg ico heic avif tif tiff"),
    ("فيديو", "mp4 mkv avi mov webm wmv flv m4v"),
    ("صوت", "mp3 wav ogg flac m4a aac opus"),
    ("مستندات", "pdf doc docx xls xlsx ppt pptx txt md csv odt ods epub"),
    ("مضغوطات", "zip rar 7z tar gz bz2 xz iso"),
    ("برامج", "exe msi apk dmg pkg deb rpm"),
]
_CAT_OF = {"." + e: cat for cat, exts in EXT_CATS for e in exts.split()}
_SKIP_EXT = {".crdownload", ".part", ".partial", ".tmp", ".download"}
ORGANIZE_CAP_MAX = 500

def _category(name):
    return _CAT_OF.get(os.path.splitext(name)[1].lower(), "أخرى")

def _organize_plan(folder, cap):
    """Read-only plan: top-level files only, skips incomplete/recent/hidden."""
    plan, skipped, now = [], 0, time.time()
    planned = set()
    for name in sorted(os.listdir(folder)):
        src = os.path.join(folder, name)
        if not os.path.isfile(src) or os.path.islink(src) or name.startswith("."):
            continue
        if os.path.splitext(name)[1].lower() in _SKIP_EXT:
            skipped += 1; continue
        try:
            if now - os.path.getmtime(src) < 120:  # likely still downloading
                skipped += 1; continue
        except OSError:
            skipped += 1; continue
        if len(plan) >= cap:
            return plan, skipped, True
        cat = _category(name)
        dest_name, n = name, 1
        stem, ext = os.path.splitext(name)
        while (os.path.exists(os.path.join(folder, cat, dest_name))
               or (cat, dest_name) in planned):  # never overwrite
            n += 1; dest_name = "%s (%d)%s" % (stem, n, ext)
        planned.add((cat, dest_name))
        plan.append({"name": name, "category": cat, "dest_name": dest_name,
                     "bytes": os.path.getsize(src)})
    return plan, skipped, False

def _downloads_folder(p):
    return str(p.get("folder") or os.path.join(HOME_DIR, "Downloads"))

def act_organize_downloads(p):
    folder = _downloads_folder(p)
    mode = str(p.get("mode") or "preview")
    cap = _int_param(p, "cap", 200, 1, ORGANIZE_CAP_MAX)
    if not os.path.isdir(folder):
        raise RuntimeError("مجلد التنزيلات ما كاينش: " + folder[:120])
    plan, skipped, capped = _organize_plan(folder, cap)
    counts = {}
    for item in plan:
        counts[item["category"]] = counts.get(item["category"], 0) + 1
    base = {"folder": folder, "mode": mode, "count": len(plan), "counts": counts,
            "skipped": skipped, "capped": capped,
            "sample": [{"name": i["name"], "to": i["category"] + "/" + i["dest_name"]}
                       for i in plan[:20]]}
    if mode == "preview":
        base["output"] = ("👀 معاينة ترتيب %s: %d ملف يتنقل (%s). تخطينا %d. "
                          "ما تنفذ والو — للتنفيذ ابعث mode=execute مع confirm_execute."
                          % (folder, len(plan),
                             "، ".join("%s: %d" % kv for kv in counts.items()) or "لا شيء", skipped))
        return base
    moved, errors, moves = 0, [], []
    for item in plan:
        dest_dir = os.path.join(folder, item["category"])
        dest = os.path.join(dest_dir, item["dest_name"])
        try:
            os.makedirs(dest_dir, exist_ok=True)
            if os.path.exists(dest):
                raise RuntimeError("الوجهة موجودة، ما نعوضوش")
            shutil.move(os.path.join(folder, item["name"]), dest)
            moved += 1
            moves.append({"folder": folder, "src": item["name"],
                          "dest": item["category"] + "/" + item["dest_name"]})
        except Exception as e:
            errors.append("%s: %s" % (item["name"], e))
    hid = _hist_record("organize_downloads",
                       "ترتيب التنزيلات (%d ملف)" % moved, moves=moves) if moves else None
    base.update({"moved": moved, "errors": errors[:20], "history_id": hid,
                 "output": "✅ ترتبت التنزيلات: تنقل %d ملف، أخطاء %d. ما تحذف والو."
                           % (moved, len(errors))})
    return base

# --- network_check (read-only: ipconfig + ping local gateway only) ---
def _gateway():
    if os.name == "nt":
        try:
            out = subprocess.run(["ipconfig"], capture_output=True, text=True,
                                 errors="replace", timeout=10).stdout
            for line in out.splitlines():
                if "Gateway" in line or "Passerelle" in line:
                    m = re.search(r"(\d+\.\d+\.\d+\.\d+)", line)
                    if m:
                        return m.group(1), out
            return None, out
        except Exception:
            return None, ""
    try:  # Linux /proc/net/route: default route gateway is little-endian hex
        for line in open("/proc/net/route", encoding="utf-8").readlines()[1:]:
            f = line.split()
            if len(f) > 2 and f[1] == "00000000" and f[2] != "00000000":
                return socket.inet_ntoa(struct.pack("<L", int(f[2], 16))), ""
    except Exception:
        pass
    return None, ""

def act_network_check(p):
    gateway, ipconfig_out = _gateway()
    local_ips = []
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            if info[4][0] not in local_ips:
                local_ips.append(info[4][0])
    except OSError:
        pass
    ping = None
    if gateway and p.get("ping", True) is not False:
        ipaddress.ip_address(gateway)  # validate before it reaches subprocess
        cmd = (["ping", "-n", "1", "-w", "2000", gateway] if os.name == "nt"
               else ["ping", "-c", "1", "-W", "2", gateway])
        try:
            r = subprocess.run(cmd, capture_output=True, text=True,
                               errors="replace", timeout=6)
            m = re.search(r"time[=<]\s*([\d.]+)\s*ms", r.stdout, re.I)
            ping = {"ok": r.returncode == 0,
                    "ms": float(m.group(1)) if m else None}
        except Exception as e:
            ping = {"ok": False, "error": str(e)}
    lines = ["🌐 IP المحلي: %s" % (", ".join(local_ips) or "ما لقيناهش"),
             "🚪 البوابة (gateway): %s" % (gateway or "ما لقيناهاش")]
    if ping:
        lines.append("📶 ping للبوابة: %s%s" % (
            "يرد ✅" if ping["ok"] else "ما يردش ❌",
            " (%s ms)" % ping["ms"] if ping.get("ms") is not None else ""))
    return {"local_ips": local_ips, "gateway": gateway, "ping": ping,
            "ipconfig": ipconfig_out[:1500] if ipconfig_out else None,
            "output": "\n".join(lines)}

# --- cleanup_temp_preview (delete only with explicit confirm param, capped) ---
CLEANUP_CAP_MAX = 500

def _cleanup_scan(temp_dir, cap, min_age_hours):
    cutoff = time.time() - min_age_hours * 3600
    candidates, scanned, total_bytes = [], 0, 0
    for root, dirs, files in os.walk(temp_dir, followlinks=False):
        dirs[:] = [d for d in dirs if not os.path.islink(os.path.join(root, d))]
        for name in files:
            scanned += 1
            if scanned > 20000:
                return candidates, total_bytes, scanned, True
            fp = os.path.join(root, name)
            try:
                if os.path.islink(fp) or os.path.getmtime(fp) > cutoff:
                    continue
                size = os.path.getsize(fp)
            except OSError:
                continue
            total_bytes += size
            if len(candidates) < cap:
                candidates.append({"path": fp, "name": name, "bytes": size})
    return candidates, total_bytes, scanned, False

def _cleanup_temp(temp_dir, mode, cap, min_age_hours):
    candidates, total_bytes, scanned, truncated = _cleanup_scan(
        temp_dir, cap, min_age_hours)
    base = {"temp_dir": temp_dir, "mode": mode, "candidates": len(candidates),
            "candidate_bytes": sum(c["bytes"] for c in candidates),
            "total_old_bytes": total_bytes, "scanned": scanned,
            "truncated": truncated, "min_age_hours": min_age_hours,
            "sample": [c["name"] for c in candidates[:20]]}
    if mode == "preview":
        base["output"] = ("👀 معاينة المؤقتات في %s: %d ملف قديم (%s) قابل للحذف. "
                          "ما تحذف والو — للحذف ابعث mode=delete مع confirm_delete."
                          % (temp_dir, len(candidates), _fmt_bytes(base["candidate_bytes"])))
        return base
    deleted, freed, errors = 0, 0, []
    root_real = os.path.realpath(temp_dir)
    for c in candidates:  # files only, inside temp only, capped by scan
        try:
            if os.path.commonpath([os.path.realpath(c["path"]), root_real]) != root_real:
                raise RuntimeError("خارج مجلد المؤقتات")
            os.remove(c["path"])
            deleted += 1; freed += c["bytes"]
        except Exception as e:  # locked/in-use files are skipped, honestly
            errors.append("%s: %s" % (c["name"], e))
    base.update({"deleted": deleted, "freed_bytes": freed, "errors": errors[:20],
                 "output": "🧹 تحذف %d ملف مؤقت وحررنا %s (أخطاء/مقفلة: %d)."
                           % (deleted, _fmt_bytes(freed), len(errors))})
    return base

def act_cleanup_temp_preview(p):
    result = _cleanup_temp(tempfile.gettempdir(), str(p.get("mode") or "preview"),
                         _int_param(p, "cap", 200, 1, CLEANUP_CAP_MAX),
                         _int_param(p, "min_age_hours", 24, 0, 720))
    if result.get("mode") == "delete" and result.get("deleted"):
        result["history_id"] = _hist_record(
            "cleanup_temp_preview",
            "حذف %d ملف مؤقت" % result["deleted"], irreversible=True,
            note="ملفات مؤقتة محذوفة نهائياً — ما كاين حتى لقطة، التراجع مستحيل بصدق.")
        result["output"] += " 🕰️ تسجلت في سجل التراجع كعملية ما تتراجعش."
    return result

# --- audit_tail (read-only) ---
def act_audit_tail(p):
    limit = _int_param(p, "limit", 50, 1, 50)
    path = os.path.join(HERE, "audit.jsonl")
    entries = []
    try:
        with open(path, "rb") as f:
            f.seek(0, os.SEEK_END)
            f.seek(max(0, f.tell() - 262144))  # last 256KB is plenty for 50
            lines = f.read().decode("utf-8", "replace").splitlines()
        for line in lines[-limit:]:
            try:
                entries.append(json.loads(line))
            except ValueError:
                pass
    except OSError:
        pass
    return {"entries": entries, "count": len(entries),
            "output": "📜 آخر %d عملية في سجل التدقيق." % len(entries)}

# --- Heartbeats, Cron/schedule, tray monitors, smart notifications ---
# Safe jobs auto-run. Medium/critical jobs NEVER run unattended: at due
# time a present-owner confirm dialog (with timeout) is required; decline
# or timeout = skipped + logged. Notifications: WebSocket to authed
# browser clients + local system tray queue + optional external webhook
# (explicit consent at creation, https only, no secrets anywhere).
SCHED_FILE = os.path.join(HERE, "schedules.json")
SCHED_LOG = os.path.join(HERE, "schedule_log.jsonl")
SCHED_LOCK = threading.RLock()
SCHED_MAX, SCHED_HISTORY = 50, 100
STARTED_AT = time.time()
HEARTBEAT = {"at": 0, "jobs": 0, "next_run": None, "last": None}
NOTIFY_QUEUE = []          # consumed by tray icon thread
WS_CLIENTS = {}            # conn -> send lock (authed only)
SCHED_FORBID = {"auth", "kill", "heartbeat", "schedule_add", "schedule_list",
                "schedule_cancel", "schedule_log", "tools/list",
                "voice_command", "history_undo", "history_snapshot"}

def _now_iso(ts=None):
    return datetime.datetime.fromtimestamp(ts or time.time()).astimezone().isoformat(timespec="seconds")

def _sched_load():
    try:
        d = json.load(open(SCHED_FILE, encoding="utf-8"))
        return d if isinstance(d, dict) and isinstance(d.get("jobs"), list) else {"jobs": []}
    except Exception:
        return {"jobs": []}

def _sched_save(data):
    tmp = SCHED_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
    os.replace(tmp, SCHED_FILE)  # atomic

def _sched_log(job, status, detail=""):
    entry = {"time": _now_iso(), "job": job.get("id"), "name": job.get("name"),
             "kind": job.get("kind"), "tier": job.get("tier"),
             "status": status, "detail": str(detail)[:200]}
    try:
        with open(SCHED_LOG, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")
    except OSError:
        pass
    audit("schedule:" + str(job.get("kind")), {"name": job.get("name")},
          status in ("ok", "notified"), error=None if status in ("ok", "notified") else entry["detail"])
    return entry

def _notify(title, message, kind="info", job=None):
    """Smart notification on condition met: browser WS + local tray +
    optional external webhook (consented at creation). No secrets logged."""
    note = {"type": "notification", "kind": kind, "title": str(title)[:80],
            "message": str(message)[:300], "time": _now_iso(),
            "job": (job or {}).get("id"), "name": (job or {}).get("name")}
    cfg = (job or {}).get("notify") or {}
    if cfg.get("browser", True):
        payload = json.dumps({"jsonrpc": "2.0", "method": "notifications/message",
                              "params": note}, ensure_ascii=False)
        for conn, lock in list(WS_CLIENTS.items()):
            try:
                with lock:
                    ws_send(conn, payload)
            except Exception:
                WS_CLIENTS.pop(conn, None)
    if cfg.get("system", True):
        NOTIFY_QUEUE.append(note)
        del NOTIFY_QUEUE[:-20]
    log("🔔 %s: %s" % (note["title"], note["message"]))
    url = cfg.get("webhook_url")
    if url:
        try:
            req = urllib.request.Request(url, method="POST",
                data=json.dumps(note, ensure_ascii=False).encode(),
                headers={"Content-Type": "application/json",
                         "User-Agent": "MADINDZ-Bridge/1.0"})
            with urllib.request.urlopen(req, timeout=5) as r:
                r.read(200)
            log("webhook إشعار -> %s OK" % urllib.parse.urlparse(url).hostname)
        except Exception as e:
            log("webhook إشعار فشل (%s): %s" % (urllib.parse.urlparse(url).hostname, e))
    return note

def _cron_field(spec, lo, hi):
    vals = set()
    for part in str(spec).split(","):
        step = 1
        if "/" in part:
            part, s = part.split("/", 1); step = int(s)
            if step < 1: raise ValueError("cron step")
        if part == "*":
            a, b = lo, hi
        elif "-" in part:
            a, b = (int(x) for x in part.split("-", 1))
        else:
            a = b = int(part)
        if not (lo <= a <= b <= hi):
            raise ValueError("cron range")
        vals.update(range(a, b + 1, step))
    return vals

def _cron_next(expr, after=None):
    f = str(expr).split()
    if len(f) != 5:
        raise RuntimeError("cron لازم 5 خانات: دقيقة ساعة يوم شهر يوم-أسبوع")
    mins, hrs = _cron_field(f[0], 0, 59), _cron_field(f[1], 0, 23)
    doms, mons, dows = _cron_field(f[2], 1, 31), _cron_field(f[3], 1, 12), _cron_field(f[4], 0, 6)
    t = datetime.datetime.fromtimestamp(after or time.time()).replace(second=0, microsecond=0)
    for _ in range(60 * 24 * 366):
        t += datetime.timedelta(minutes=1)
        dow = (t.weekday() + 1) % 7  # cron: Sunday=0
        if t.minute in mins and t.hour in hrs and t.day in doms and t.month in mons and dow in dows:
            return t.timestamp()
    raise RuntimeError("cron بلا موعد قادم")

def _daily_next(hhmm, after=None):
    m = re.match(r"^([01]\d|2[0-3]):([0-5]\d)$", str(hhmm or ""))
    if not m:
        raise RuntimeError("daily_at لازم HH:MM")
    base = datetime.datetime.fromtimestamp(after or time.time())
    cand = base.replace(hour=int(m.group(1)), minute=int(m.group(2)), second=0, microsecond=0)
    if cand.timestamp() <= (after or time.time()):
        cand += datetime.timedelta(days=1)
    return cand.timestamp()

def _sched_next(job, after=None):
    after = after or time.time()
    if job.get("cron"):
        return _cron_next(job["cron"], after)
    if job.get("daily_at"):
        return _daily_next(job["daily_at"], after)
    if job.get("interval_seconds"):
        return after + int(job["interval_seconds"])
    return None  # one-shot

def _reject_secrets(obj, depth=0):
    if depth > 4:
        raise RuntimeError("params عميقة بزاف")
    if isinstance(obj, dict):
        for k, v in obj.items():
            if re.search(r"token|password|secret|api[_-]?key", str(k), re.I):
                raise RuntimeError("ممنوع حفظ أسرار في مهمة مجدولة: " + str(k)[:40])
            _reject_secrets(v, depth + 1)
    elif isinstance(obj, (list, tuple)):
        for v in obj[:50]:
            _reject_secrets(v, depth + 1)

def _validate_webhook(url):
    u = urllib.parse.urlparse(str(url or ""))
    if u.scheme != "https" or not u.hostname or u.username or u.password:
        raise RuntimeError("webhook لازم https بلا بيانات دخول في الرابط")
    host = u.hostname.lower()
    if host in ("localhost",) or host.endswith(".local"):
        raise RuntimeError("webhook خارجي برك، ماشي محلي")
    try:
        ip = ipaddress.ip_address(host)
        if ip.is_private or ip.is_loopback or ip.is_link_local:
            raise RuntimeError("webhook لعنوان خاص ممنوع")
    except ValueError:
        pass
    return str(url)[:500]

def _job_tier(kind, action, params):
    if kind in ("folder_watch", "site_check", "reminder"):
        return "safe"
    return permission_tier(action, params)

def _validate_schedule(p):
    kind = str(p.get("kind") or "action")
    if kind not in ("action", "folder_watch", "site_check", "reminder"):
        raise RuntimeError("kind لازم action/folder_watch/site_check/reminder")
    name = str(p.get("name") or "").strip()
    if not (1 <= len(name) <= 80):
        raise RuntimeError("name لازم 1..80 حرف")
    when = [k for k in ("delay_seconds", "interval_seconds", "daily_at", "cron") if p.get(k)]
    if len(when) != 1:
        raise RuntimeError("اختر توقيت واحد: delay_seconds/interval_seconds/daily_at/cron")
    if p.get("delay_seconds") is not None:
        _int_param(p, "delay_seconds", 60, 5, 90 * 86400)
    if p.get("interval_seconds") is not None:
        _int_param(p, "interval_seconds", 3600, 60, 7 * 86400)
    if p.get("daily_at"):
        _daily_next(p["daily_at"])
    if p.get("cron"):
        _cron_next(p["cron"])
    _int_param(p, "max_runs", 0, 0, 1000)
    _int_param(p, "timeout_seconds", 120, 5, 300)
    notify = p.get("notify") or {}
    if not isinstance(notify, dict):
        raise RuntimeError("notify لازم كائن")
    if notify.get("webhook_url"):
        _validate_webhook(notify["webhook_url"])
    _reject_secrets(p)
    if len(json.dumps(p, ensure_ascii=False)) > 20000:
        raise RuntimeError("مهمة كبيرة بزاف (20KB)")
    if kind == "action":
        action = str(p.get("action") or "")
        params = p.get("params") or {}
        if action in SCHED_FORBID or action not in ACTIONS:
            raise RuntimeError("فعل غير قابل للجدولة: " + action[:60])
        if not isinstance(params, dict):
            raise RuntimeError("params لازم كائن")
        validate(action, params)
    elif kind == "folder_watch":
        folder = str(p.get("folder") or WORKSPACE)
        if not _inside_home(folder):
            raise RuntimeError("مراقبة مجلد داخل مجلدك الرئيسي برك")
    elif kind == "site_check":
        if not re.match(r"^https://[^\s]+$", str(p.get("url", ""))):
            raise RuntimeError("site_check لازم رابط https")
    elif kind == "reminder":
        if not str(p.get("message") or "").strip():
            raise RuntimeError("reminder يحتاج message")
    return kind

def act_schedule_add(p):
    kind = _validate_schedule(p)
    action, params = str(p.get("action") or ""), p.get("params") or {}
    tier = _job_tier(kind, action, params)
    hist = _hist_capture("schedule_add", "جدولة " + str(p.get("name", ""))[:60],
                         [("bridge", "schedules.json")])
    with SCHED_LOCK:
        data = _sched_load()
        if len([j for j in data["jobs"] if j.get("enabled")]) >= SCHED_MAX:
            raise RuntimeError("حد أقصى %d مهمة مفعلة" % SCHED_MAX)
        job = {"id": secrets.token_hex(4), "name": str(p["name"]).strip(),
               "kind": kind, "action": action, "params": params, "tier": tier,
               "folder": p.get("folder"), "url": p.get("url"),
               "message": str(p.get("message") or "")[:300],
               "interval_seconds": p.get("interval_seconds"),
               "daily_at": p.get("daily_at"), "cron": p.get("cron"),
               "max_runs": int(p.get("max_runs") or 0), "runs": 0,
               "timeout_seconds": int(p.get("timeout_seconds") or 120),
               "notify": {"browser": (p.get("notify") or {}).get("browser", True) is not False,
                          "system": (p.get("notify") or {}).get("system", True) is not False,
                          "webhook_url": (p.get("notify") or {}).get("webhook_url")},
               "enabled": True, "created_at": _now_iso(), "state": {}}
        if p.get("delay_seconds"):
            job["next_run"] = time.time() + int(p["delay_seconds"])
        else:
            job["next_run"] = _sched_next(job)
        data["jobs"].append(job)
        _sched_save(data)
    _hist_finish(hist)
    return {"job": _job_public(job),
            "output": "⏰ تجدولت «%s» (%s) — الجاية %s. %s" % (
                job["name"], tier, _now_iso(job["next_run"]),
                "تتنفذ وحدها (آمنة)." if tier == "safe" else
                "ما تتنفذش بلا تأكيدك حاضر وقتها.")}

def _job_public(job):
    return {k: job.get(k) for k in ("id", "name", "kind", "action", "tier",
            "interval_seconds", "daily_at", "cron", "max_runs", "runs",
            "enabled", "created_at", "last_run", "last_status")}
    # next_run added below as ISO (kept out of dict comp for clarity)

def act_schedule_list(_p):
    with SCHED_LOCK:
        jobs = _sched_load()["jobs"]
    out = []
    for j in jobs:
        pub = _job_public(j)
        pub["next_run"] = _now_iso(j["next_run"]) if j.get("next_run") else None
        out.append(pub)
    return {"jobs": out, "count": len(out),
            "output": "⏰ %d مهمة مجدولة." % len(out)}

def act_schedule_cancel(p):
    jid = str(p.get("id") or "")
    hist = _hist_capture("schedule_cancel", "إلغاء جدولة " + jid[:20],
                         [("bridge", "schedules.json")])
    with SCHED_LOCK:
        data = _sched_load()
        before = len(data["jobs"])
        data["jobs"] = [j for j in data["jobs"] if j.get("id") != jid]
        if len(data["jobs"]) == before:
            raise RuntimeError("ما لقيناش المهمة " + jid[:20])
        _sched_save(data)
    hid = _hist_finish(hist)
    return {"output": "🗑️ تلغات المهمة المجدولة 🕰️ تراجع بـ history_undo.",
            "history_id": hid}

def act_schedule_log(p):
    limit = _int_param(p, "limit", 50, 1, SCHED_HISTORY)
    entries = []
    try:
        lines = open(SCHED_LOG, encoding="utf-8").read().splitlines()
        for line in lines[-limit:]:
            try: entries.append(json.loads(line))
            except ValueError: pass
    except OSError:
        pass
    return {"entries": entries, "count": len(entries),
            "output": "📜 آخر %d حدث جدولة." % len(entries)}

def _folder_snapshot(folder):
    snap, count = {}, 0
    for root, dirs, files in os.walk(folder):
        dirs[:] = [d for d in dirs if not d.startswith(".")][:50]
        for fn in files:
            count += 1
            if count > 2000:
                return snap, True
            fp = os.path.join(root, fn)
            try:
                st = os.stat(fp)
                snap[os.path.relpath(fp, folder)] = [st.st_size, int(st.st_mtime)]
            except OSError:
                pass
    return snap, False

def _run_job(job):
    """Execute one due job. Medium/critical require present confirm."""
    kind, tier = job["kind"], job["tier"]
    if kind == "reminder":
        _notify("⏰ تذكير MADINDZ", job.get("message") or job["name"], "reminder", job)
        return "notified", job.get("message", "")
    if kind == "folder_watch":
        folder = job.get("folder") or WORKSPACE
        snap, capped = _folder_snapshot(folder)
        old = job.get("state", {}).get("snap")
        job.setdefault("state", {})["snap"] = snap
        if old is None:
            return "ok", "بدات المراقبة: %d ملف" % len(snap)
        added = sorted(set(snap) - set(old))[:5]
        removed = sorted(set(old) - set(snap))[:5]
        changed = sorted(k for k in set(snap) & set(old) if snap[k] != old[k])[:5]
        if added or removed or changed:
            detail = "جديد: %s · تبدل: %s · تحذف: %s" % (
                ", ".join(added) or "-", ", ".join(changed) or "-", ", ".join(removed) or "-")
            _notify("📁 تبدل مجلد", "%s — %s" % (job["name"], detail), "folder_change", job)
            return "notified", detail
        return "ok", "لا تغيير (%d ملف%s)" % (len(snap), ", مقصوص" if capped else "")
    if kind == "site_check":
        url = job["url"]
        try:
            req = urllib.request.Request(url, method="GET",
                headers={"User-Agent": "MADINDZ-Bridge/1.0"})
            with urllib.request.urlopen(req, timeout=10) as r:
                code, r.read(200)
            up = code < 400
        except Exception as e:
            code, up = getattr(e, "code", 0), False
        was = job.get("state", {}).get("up")
        job.setdefault("state", {})["up"] = up
        if was is not None and was != up:
            _notify("🌐 موقع %s" % ("رجع" if up else "طاح"),
                    "%s (%s) — HTTP %s" % (job["name"], urllib.parse.urlparse(url).hostname, code),
                    "site_up" if up else "site_down", job)
            return "notified", "HTTP %s" % code
        return "ok", "HTTP %s" % code
    # action job
    action, params = job["action"], job.get("params") or {}
    validate(action, params)
    if tier != "safe":
        if not confirm(action, params, timeout=120):
            _notify("⏰ مهمة تخطات", "«%s» ما تأكدتش في وقتها، ما تنفذتش." % job["name"],
                    "skipped", job)
            return "skipped_no_confirm", action
    box = {}
    def target():
        try: box["result"] = ACTIONS[action](params)
        except Exception as e: box["error"] = str(e)
    th = threading.Thread(target=target, daemon=True)
    th.start(); th.join(job.get("timeout_seconds") or 120)
    if th.is_alive():
        return "timeout", action
    if "error" in box:
        _notify("⚠️ مهمة فشلت", "«%s»: %s" % (job["name"], box["error"][:150]), "failure", job)
        return "error", box["error"]
    return "ok", action

def _scheduler_tick(now=None):
    now = now or time.time()
    ran = []
    with SCHED_LOCK:
        data = _sched_load()
        due = [j for j in data["jobs"] if j.get("enabled")
               and j.get("next_run") and j["next_run"] <= now]
    for job in due:
        if STOP.is_set():
            break
        try:
            status, detail = _run_job(job)
        except Exception as e:
            status, detail = "error", str(e)
        with SCHED_LOCK:
            data = _sched_load()
            for j in data["jobs"]:
                if j.get("id") != job["id"]:
                    continue
                j["state"] = job.get("state", {})
                j["runs"] = int(j.get("runs") or 0) + 1
                j["last_run"], j["last_status"] = _now_iso(now), status
                nxt = _sched_next(j, now)
                if nxt is None or (j.get("max_runs") and j["runs"] >= j["max_runs"]):
                    j["enabled"], j["next_run"] = False, None
                else:
                    j["next_run"] = nxt
            _sched_save(data)
        _sched_log(job, status, detail)
        ran.append((job["id"], status))
    return ran

def _heartbeat_state():
    with SCHED_LOCK:
        jobs = [j for j in _sched_load()["jobs"] if j.get("enabled")]
    nxt = min((j["next_run"] for j in jobs if j.get("next_run")), default=None)
    return {"bridge": "madindz", "alive": True, "started_at": _now_iso(STARTED_AT),
            "uptime_s": int(time.time() - STARTED_AT), "jobs_enabled": len(jobs),
            "next_run": _now_iso(nxt) if nxt else None,
            "ws_clients": len(WS_CLIENTS), "time": _now_iso()}

def act_remote_status(_p):
    return {"output": "📱 الجسر الهجين: أوامر الهاتف المسموحة %d، "
            "المتوسط/الحرج بتأكيد على الحاسوب، بلا خادم وسيط."
            % len(REMOTE_ALLOWED),
            "remote_allowed": sorted(REMOTE_ALLOWED),
            "tiers": {a: permission_tier(a, {}) for a in sorted(REMOTE_ALLOWED)},
            "heartbeat": _heartbeat_state()}

def act_heartbeat(_p):
    st = _heartbeat_state()
    st["output"] = "💓 الجسر خدام — %d مهمة، الجاية %s." % (
        st["jobs_enabled"], st["next_run"] or "لا شيء")
    return st

def _scheduler_loop():
    while not STOP.is_set():
        try:
            HEARTBEAT.update({"at": time.time(), **_heartbeat_state()})
            _scheduler_tick()
        except Exception as e:
            log("جدولة: %s" % e)
        STOP.wait(5)

def _start_scheduler():
    threading.Thread(target=_scheduler_loop, daemon=True).start()

# --- auto-montage 4 steps (2026-12-18): setup -> style -> edit, آه/لا safety ---
# 1) video_setup (medium): check ffmpeg/ffprobe, create ~/MADINDZ/Footage Raw
#    + Output once. Missing ffmpeg is REPORTED with an آه/لا prompt; setup
#    itself never installs anything.
# 2) video_style_save (medium): inspiration links + Darija notes -> local
#    style.json (pace fast/calm drives silence cutting). Links are stored,
#    never fetched by the bridge (no SSRF surface); the assistant reads the
#    user's own description of the style.
# 3) video_auto_edit (medium): every video in Footage Raw -> silence cut,
#    9:16 1080x1920, Darija captions burned when a sidecar .srt or
#    caption_text is supplied (transcription itself lives in the studio
#    Whisper flow; the bridge does not invent captions). Originals untouched,
#    results in Output/. Small edits run after ONE medium confirm.
# 4) video_install_ffmpeg (critical): the ONLY install path, winget on
#    Windows, double explicit confirm (red). No silent installs anywhere.
VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"}

def _video_base(p):
    raw = str((p or {}).get("base") or os.environ.get("MADINDZ_VIDEO_HOME")
              or os.path.join(HOME_DIR, "MADINDZ"))
    base = os.path.realpath(os.path.expanduser(raw))
    home = os.path.realpath(HOME_DIR)
    if base != home and not base.startswith(home + os.sep):
        raise RuntimeError("مجلد المونتاج لازم يكون داخل مجلدك الرئيسي")
    return base

def _video_dirs(p):
    base = _video_base(p)
    return base, os.path.join(base, "Footage Raw"), os.path.join(base, "Output")

def _ffmpeg_paths():
    return shutil.which("ffmpeg"), shutil.which("ffprobe")

def _video_files(raw_dir):
    if not os.path.isdir(raw_dir):
        return []
    raw_real = os.path.realpath(raw_dir)
    out = []
    for n in os.listdir(raw_dir):
        path = os.path.join(raw_dir, n)
        if os.path.splitext(n)[1].lower() not in VIDEO_EXTS:
            continue
        # A symlink planted in Footage Raw must not pull files from outside it.
        if os.path.isfile(path) and os.path.realpath(path).startswith(raw_real + os.sep):
            out.append(path)
    return sorted(out)

def _video_style(p):
    base, _, _ = _video_dirs(p)
    try:
        with open(os.path.join(base, "style.json"), encoding="utf-8") as f:
            s = json.load(f)
        return s if isinstance(s, dict) else {}
    except Exception:
        return {}

def act_video_status(p):
    base, raw_dir, out_dir = _video_dirs(p)
    ff, fp = _ffmpeg_paths()
    style = _video_style(p)
    return {"ok": True, "ffmpeg": bool(ff), "ffprobe": bool(fp),
            "base": base, "footage_raw": raw_dir, "output_dir": out_dir,
            "folders_ready": os.path.isdir(raw_dir) and os.path.isdir(out_dir),
            "raw_videos": len(_video_files(raw_dir)),
            "style": {"pace": style.get("pace"), "links": len(style.get("links") or []),
                      "notes": str(style.get("notes") or "")[:200]},
            "output": ("🎬 المونتاج الآلي: FFmpeg %s · مجلدات %s · فيديوهات خام %d"
                       % ("موجود ✅" if ff else "ناقص ❌",
                          "جاهزة ✅" if os.path.isdir(raw_dir) else "ما تجهزتش",
                          len(_video_files(raw_dir))))}

def act_video_setup(p):
    base, raw_dir, out_dir = _video_dirs(p)
    os.makedirs(raw_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)
    ff, fp = _ffmpeg_paths()
    if ff and fp:
        return {"ok": True, "ffmpeg": True, "footage_raw": raw_dir, "output_dir": out_dir,
                "output": ("✅ التجهيز كمل: FFmpeg موجود، والمجلدات جاهزة.\n"
                           "حط فيديوهاتك الخام في: %s\nوالنتيجة تخرج في: %s"
                           % (raw_dir, out_dir))}
    return {"ok": True, "ffmpeg": False, "needs_install": True,
            "footage_raw": raw_dir, "output_dir": out_dir,
            "confirm_prompt": "نثبّت FFmpeg على حاسوبك؟ آه / لا",
            "output": ("📁 المجلدات تجهزت، بصح FFmpeg ناقص.\n"
                       "نثبّت FFmpeg على حاسوبك؟ آه / لا\n"
                       "(التثبيت ما يمشيش وحدو: يطلب تأكيد مزدوج واضح)")}

def act_video_install_ffmpeg(p):
    # Critical tier already forced the double red confirm before this runs.
    if _ffmpeg_paths()[0]:
        return {"ok": True, "output": "✅ FFmpeg موجود أصلاً، ما كانش واش نثبّت."}
    if platform.system() != "Windows":
        raise RuntimeError("التثبيت الآلي للويندوز برك (winget). ثبّت FFmpeg يدوياً من ffmpeg.org")
    winget = shutil.which("winget")
    if not winget:
        raise RuntimeError("winget ما لقيناهش. ثبّت FFmpeg يدوياً من ffmpeg.org وعاود التجهيز")
    r = subprocess.run([winget, "install", "--id", "Gyan.FFmpeg", "-e", "--silent",
                        "--accept-package-agreements", "--accept-source-agreements"],
                       capture_output=True, text=True, timeout=900)
    if r.returncode != 0:
        raise RuntimeError("التثبيت فشل: " + (r.stderr or r.stdout or "")[-300:])
    return {"ok": True, "output": "✅ FFmpeg تثبّت. سكّر الجسر وعاود افتحو باش يتعرف عليه، ثم عاود التجهيز."}

def act_video_style_save(p):
    base, raw_dir, out_dir = _video_dirs(p)
    links = p.get("links") or []
    if isinstance(links, str):
        links = [links]
    clean = []
    for u in list(links)[:10]:
        u = str(u).strip()
        if not re.match(r"^https?://[^\s]+$", u):
            raise RuntimeError("رابط إلهام غير صالح: " + u[:80])
        clean.append(u[:500])
    old = _video_style(p)
    merged = list(old.get("links") or [])
    for u in clean:
        if u not in merged:
            merged.append(u)
    clean = merged[-20:]
    notes = str(p.get("notes") or "")[:1000] or str(old.get("notes") or "")[:1000]
    pace = str(p.get("pace") or "").strip().lower()
    if pace not in ("fast", "calm", "balanced"):
        pace = ("fast" if re.search(r"سريع|حماس|إيقاع عالي|fast", notes)
                else "calm" if re.search(r"هادئ|هادي|بطيء|calm", notes)
                else old.get("pace") if old.get("pace") in ("fast", "calm", "balanced")
                else "balanced")
    os.makedirs(base, exist_ok=True)
    style = {"links": clean, "notes": notes, "pace": pace,
             "saved_at": datetime.datetime.now().astimezone().isoformat(timespec="seconds")}
    with open(os.path.join(base, "style.json"), "w", encoding="utf-8") as f:
        json.dump(style, f, ensure_ascii=False, indent=1)
    return {"ok": True, "style": style,
            "output": ("🎨 الستايل تحفظ محلياً: %d رابط إلهام، إيقاع %s.\n"
                       "الروابط تتخزن برك، الجسر ما يفتحهمش وحدو."
                       % (len(clean), {"fast": "سريع ⚡", "calm": "هادئ 🌙",
                                        "balanced": "متوازن"}[pace]))}

def _probe_video(fp, path):
    r = subprocess.run([fp, "-v", "error", "-show_entries",
                        "format=duration:stream=codec_type", "-of", "json", path],
                       capture_output=True, text=True, timeout=60)
    d = json.loads(r.stdout or "{}")
    dur = float((d.get("format") or {}).get("duration") or 0)
    kinds = [s.get("codec_type") for s in d.get("streams") or []]
    return dur, "audio" in kinds

def _keep_segments(ff, path, dur, pace):
    noise, mind = ("-35dB", 0.25) if pace == "fast" else \
                  ("-35dB", 0.6) if pace == "calm" else ("-35dB", 0.4)
    margin = 0.05 if pace == "fast" else 0.12 if pace == "calm" else 0.08
    r = subprocess.run([ff, "-i", path, "-af",
                        "silencedetect=noise=%s:d=%.2f" % (noise, mind),
                        "-f", "null", "-"], capture_output=True, text=True, timeout=600)
    sil, start = [], None
    for line in (r.stderr or "").splitlines():
        m = re.search(r"silence_start:\s*([\d.]+)", line)
        if m: start = float(m.group(1))
        m = re.search(r"silence_end:\s*([\d.]+)", line)
        if m and start is not None:
            sil.append((start, float(m.group(1)))); start = None
    if start is not None:
        sil.append((start, dur))
    keep, cur = [], 0.0
    for a, b in sil:
        if a - margin > cur:
            keep.append((cur, min(dur, a + margin)))
        cur = max(cur, b - margin)
    if cur < dur - 0.05:
        keep.append((cur, dur))
    keep = [(a, b) for a, b in keep if b - a >= 0.2]
    while len(keep) > 120:  # merge across the shortest silence gaps first
        i = min(range(len(keep) - 1), key=lambda j: keep[j + 1][0] - keep[j][1])
        keep[i:i + 2] = [(keep[i][0], keep[i + 1][1])]
    return keep or [(0.0, dur)], len(sil)

def _srt_time(s):
    ms = int(round(s * 1000))
    return "%02d:%02d:%02d,%03d" % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)

def _make_srt(text, total):
    parts = [t.strip() for t in re.split(r"(?<=[.!؟?،\n])\s+", str(text)) if t.strip()]
    if not parts:
        return ""
    weights = [max(4, len(t)) for t in parts]
    out, cur = [], 0.0
    for i, (t, w) in enumerate(zip(parts, weights)):
        span = total * w / sum(weights)
        out.append("%d\n%s --> %s\n%s\n" % (i + 1, _srt_time(cur),
                                            _srt_time(min(total, cur + span)), t))
        cur += span
    return "\n".join(out)

def _srt_parse(text):
    cues = []
    blocks = re.split(r"\n\s*\n", str(text).replace("\r\n", "\n").lstrip("\ufeff"))
    for block in blocks:
        lines = [l for l in block.split("\n") if l.strip()]
        if lines and lines[0].strip().isdigit():
            lines = lines[1:]
        if len(lines) < 2:
            continue
        m = re.match(r"(\d+):(\d{2}):(\d{2})[,.](\d{1,3})\s*-->\s*"
                     r"(\d+):(\d{2}):(\d{2})[,.](\d{1,3})", lines[0].strip())
        if not m:
            continue
        g = [int(x) for x in m.groups()]
        start = g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000.0
        end = g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000.0
        body = "\n".join(lines[1:]).strip()
        if body and end > start:
            cues.append((start, end, body))
    return cues

def _srt_remap(text, keep):
    """Retiming sidecar cues onto the silence-cut timeline. A cue crossing a
    cut is split; a cue inside removed silence is dropped. Returns '' when
    nothing parseable survives."""
    offsets, acc = [], 0.0
    for a, b in keep:
        offsets.append(acc); acc += b - a
    out = []
    for start, end, body in _srt_parse(text):
        for (a, b), off in zip(keep, offsets):
            lo, hi = max(start, a), min(end, b)
            if hi - lo >= 0.05:
                out.append((off + lo - a, off + hi - a, body))
    out.sort()
    return "\n".join("%d\n%s --> %s\n%s\n" % (i + 1, _srt_time(a), _srt_time(b), t)
                      for i, (a, b, t) in enumerate(out))

def _auto_edit_one(ff, fp, path, out_dir, pace, caption_text):
    dur, has_audio = _probe_video(fp, path)
    if dur <= 0:
        raise RuntimeError("ما قدرناش نقراو مدة " + os.path.basename(path))
    keep, nsil = _keep_segments(ff, path, dur, pace) if has_audio else ([(0.0, dur)], 0)
    total = sum(b - a for a, b in keep)
    stem = os.path.splitext(os.path.basename(path))[0]
    out_name, n = stem + "-madindz.mp4", 2
    while os.path.exists(os.path.join(out_dir, out_name)):
        out_name = "%s-madindz-%d.mp4" % (stem, n); n += 1
    # Captions: sidecar .srt next to the raw file wins and is RETIMED onto
    # the cut timeline; else caption_text (assistant/studio transcription)
    # distributed over the result. The burn uses a safe temp name so stems
    # with quotes/spaces/Arabic cannot break the subtitles filter; the
    # user-facing .srt next to the output carries the same retimed cues.
    srt_name, burn_name, captions = None, None, "none"
    sidecar = os.path.splitext(path)[0] + ".srt"
    srt_text = ""
    if os.path.isfile(sidecar) and os.path.realpath(sidecar).startswith(
            os.path.realpath(os.path.dirname(path)) + os.sep):
        with open(sidecar, encoding="utf-8-sig", errors="replace") as f:
            srt_text = _srt_remap(f.read(), keep)
        if srt_text:
            captions = "sidecar-srt"
    if not srt_text and caption_text and str(caption_text).strip():
        srt_text = _make_srt(caption_text, total)
        captions = "caption-text" if srt_text else "none"
    if srt_text:
        srt_name = os.path.splitext(out_name)[0] + ".srt"
        with open(os.path.join(out_dir, srt_name), "w", encoding="utf-8") as f:
            f.write(srt_text)
        burn_name = ".madindz-burn-%s.srt" % hashlib.sha256(
            out_name.encode()).hexdigest()[:12]
        with open(os.path.join(out_dir, burn_name), "w", encoding="utf-8") as f:
            f.write(srt_text)
    # Per-segment scale/crop ONLY. Subtitles burn AFTER concat: inside a
    # trimmed segment its clock restarts at 0, so early cues would repeat
    # on every segment and later cues would never appear.
    vf = ("scale=1080:1920:force_original_aspect_ratio=increase,"
          "crop=1080:1920,setsar=1,fps=30")
    fc, labels = [], []
    for i, (a, b) in enumerate(keep):
        fc.append("[0:v]trim=start=%.3f:end=%.3f,setpts=PTS-STARTPTS,%s[v%d]"
                  % (a, b, vf, i))
        if has_audio:
            fc.append("[0:a]atrim=start=%.3f:end=%.3f,asetpts=PTS-STARTPTS,"
                      "aresample=48000[a%d]" % (a, b, i))
        labels.append("[v%d][a%d]" % (i, i) if has_audio else "[v%d]" % i)
    inputs = [ff, "-y", "-i", path]
    vlabel = "[v]"
    if has_audio:
        fc.append("%sconcat=n=%d:v=1:a=1[v][a]" % ("".join(labels), len(keep)))
    else:
        # Silent track as a real second INPUT (before -filter_complex);
        # placing -f lavfi after -map is rejected by modern FFmpeg.
        fc.append("%sconcat=n=%d:v=1:a=0[v]" % ("".join(labels), len(keep)))
        inputs += ["-f", "lavfi", "-t", "%.3f" % total,
                   "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"]
    if burn_name:
        # Safe relative name + cwd=out_dir: no filter-path escaping at all.
        fc.append("[v]subtitles='%s':force_style='FontSize=22,Alignment=2,MarginV=90'[vout]"
                  % burn_name)
        vlabel = "[vout]"
    maps = ["-map", vlabel, "-map", "[a]" if has_audio else "1:a"]
    if not has_audio:
        maps.append("-shortest")
    args = inputs + ["-filter_complex", ";".join(fc)] + maps + [
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out_name]
    try:
        r = subprocess.run(args, capture_output=True, text=True, timeout=3600, cwd=out_dir)
    finally:
        if burn_name:
            try: os.remove(os.path.join(out_dir, burn_name))
            except OSError: pass
    if r.returncode != 0:
        raise RuntimeError("FFmpeg فشل على %s: %s"
                           % (os.path.basename(path), (r.stderr or "")[-300:]))
    out_path = os.path.join(out_dir, out_name)
    odur, _ = _probe_video(fp, out_path)
    return {"file": os.path.basename(path), "output": out_path,
            "before_s": round(dur, 1), "after_s": round(odur, 1),
            "silences_cut": nsil, "segments": len(keep), "captions": captions,
            "bytes": os.path.getsize(out_path)}

def act_video_auto_edit(p):
    base, raw_dir, out_dir = _video_dirs(p)
    ff, fp = _ffmpeg_paths()
    if not (ff and fp):
        return {"ok": False, "needs_install": True,
                "confirm_prompt": "نثبّت FFmpeg على حاسوبك؟ آه / لا",
                "output": "FFmpeg ناقص. نثبّت FFmpeg على حاسوبك؟ آه / لا"}
    os.makedirs(raw_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)
    files = _video_files(raw_dir)
    if not files:
        return {"ok": True, "edited": [],
                "output": "📁 مجلد Footage Raw فارغ: %s\nحط فيديوهاتك الخام وعاود." % raw_dir}
    pace = _video_style(p).get("pace") or "balanced"
    caption_text = str(p.get("caption_text") or "")[:12000]
    caption_texts = p.get("caption_texts") if isinstance(p.get("caption_texts"), dict) else {}
    shared = caption_text if len(files) == 1 else ""
    results, errors = [], []
    for path in files[:10]:
        try:
            per_file = str(caption_texts.get(os.path.basename(path)) or "")[:12000]
            results.append(_auto_edit_one(ff, fp, path, out_dir, pace, per_file or shared))
        except Exception as e:
            errors.append("%s: %s" % (os.path.basename(path), str(e)[:200]))
    lines = ["🎬 المونتاج الآلي كمل (إيقاع %s):" % pace]
    for r in results:
        lines.append("• %s: %.1fث ← %.1fث، قصينا %d سكوت، 9:16، ترجمة %s"
                     % (r["file"], r["before_s"], r["after_s"], r["silences_cut"],
                        {"sidecar-srt": "محروقة ✅", "caption-text": "محروقة ✅",
                         "none": "بلا نص (فرّغ في الأستوديو ولا ابعث النص)"}[r["captions"]]))
    if caption_text and len(files) > 1 and not caption_texts:
        lines.append("ℹ️ نص ترجمة واحد ما تطبقش على %d فيديوهات: ابعث caption_texts لكل ملف ولا .srt بجنب كل فيديو." % len(files))
    if errors:
        lines.append("⚠️ أخطاء: " + "؛ ".join(errors))
    lines.append("النتيجة في: " + out_dir + " · الأصلي ما تمسّش.")
    return {"ok": bool(results), "edited": results, "errors": errors,
            "output": "\n".join(lines)}

# --- template registry: validate() + Arabic confirm summary + run ---
def _v_none(_p):
    pass

def _v_disk_report(p):
    _int_param(p, "limit", 10, 1, 30)
    folder = str(p.get("folder") or HOME_DIR)
    if not _inside_home(folder):
        raise RuntimeError("تقرير القرص يخدم غير داخل مجلدك الرئيسي")

def _v_organize(p):
    mode = str(p.get("mode") or "preview")
    if mode not in ("preview", "execute"):
        raise RuntimeError("mode لازم preview ولا execute")
    _int_param(p, "cap", 200, 1, ORGANIZE_CAP_MAX)
    if not _inside_home(_downloads_folder(p)):
        raise RuntimeError("الترتيب يخدم غير داخل مجلدك الرئيسي")
    if mode == "execute" and p.get("confirm_execute") is not True:
        raise RuntimeError("لازم المعاينة أولاً، ثم mode=execute مع confirm_execute=true")

def _v_network(p):
    if "ping" in p and not isinstance(p["ping"], bool):
        raise RuntimeError("ping لازم true/false")

def _v_cleanup(p):
    mode = str(p.get("mode") or "preview")
    if mode not in ("preview", "delete"):
        raise RuntimeError("mode لازم preview ولا delete")
    _int_param(p, "cap", 200, 1, CLEANUP_CAP_MAX)
    _int_param(p, "min_age_hours", 24, 0, 720)
    if "folder" in p or "temp_dir" in p:
        raise RuntimeError("التنظيف يخدم غير على مجلد المؤقتات تاع النظام")
    if mode == "delete" and p.get("confirm_delete") is not True:
        raise RuntimeError("الحذف يحتاج mode=delete مع confirm_delete=true صراحة")

def _s_organize(p):
    folder, mode = _downloads_folder(p), str(p.get("mode") or "preview")
    plan, skipped, _c = _organize_plan(folder, _int_param(p, "cap", 200, 1, ORGANIZE_CAP_MAX)) \
        if os.path.isdir(folder) else ([], 0, False)
    counts = {}
    for i in plan:
        counts[i["category"]] = counts.get(i["category"], 0) + 1
    detail = "، ".join("%s: %d" % kv for kv in counts.items()) or "لا شيء"
    if mode == "preview":
        return ("👀 معاينة ترتيب التنزيلات (%s):\n%d ملف (%s)، تخطينا %d.\n"
                "معاينة برك — ما يتنقل وما يتحذف والو." % (folder, len(plan), detail, skipped))
    return ("🗂️ ترتيب التنزيلات (%s):\nنقل %d ملف لمجلدات حسب النوع (%s).\n"
            "ما يتحذف والو وما يتعوض حتى ملف موجود." % (folder, len(plan), detail))

def _s_cleanup(p):
    mode = str(p.get("mode") or "preview")
    cap = _int_param(p, "cap", 200, 1, CLEANUP_CAP_MAX)
    age = _int_param(p, "min_age_hours", 24, 0, 720)
    cands, _t, _s, _tr = _cleanup_scan(tempfile.gettempdir(), cap, age)
    size = _fmt_bytes(sum(c["bytes"] for c in cands))
    if mode == "preview":
        return ("👀 معاينة تنظيف المؤقتات (%s):\n%d ملف أقدم من %d ساعة (%s).\n"
                "معاينة برك — ما يتحذف والو." % (tempfile.gettempdir(), len(cands), age, size))
    return ("🧹 حذف ملفات مؤقتة (%s):\nحذف %d ملف أقدم من %d ساعة (%s)، ملفات برك.\n"
            "⚠️ هذا حذف نهائي من مجلد المؤقتات برك."
            % (tempfile.gettempdir(), len(cands), age, size))

TEMPLATES = {
    "system_check": {"title": "فحص النظام", "read_only": True, "run": act_system_check,
        "validate": _v_none,
        "description": "نظام التشغيل، الذاكرة، القرص، مدة التشغيل — قراءة فقط",
        "summary": lambda p: "🖥️ فحص النظام (قراءة فقط):\nنظام التشغيل، الذاكرة، القرص، مدة التشغيل.\nما يتبدل والو."},
    "organize_downloads": {"title": "ترتيب التنزيلات", "read_only": False,
        "run": act_organize_downloads, "validate": _v_organize, "summary": _s_organize,
        "description": "نقل ملفات Downloads لمجلدات حسب النوع — معاينة أولاً، بلا حذف، حد أقصى 500",
        "modes": ["preview", "execute"]},
    "disk_report": {"title": "تقرير القرص", "read_only": True, "run": act_disk_report,
        "validate": _v_disk_report,
        "description": "أكبر المجلدات في مجلدك الرئيسي — قراءة فقط",
        "summary": lambda p: "💾 تقرير القرص (قراءة فقط):\nأكبر المجلدات في %s.\nما يتبدل والو."
                             % str(p.get("folder") or HOME_DIR)},
    "network_check": {"title": "فحص الشبكة", "read_only": True, "run": act_network_check,
        "validate": _v_network,
        "description": "إعدادات IP و ping للبوابة المحلية — قراءة فقط",
        "summary": lambda p: "🌐 فحص الشبكة (قراءة فقط):\nإعدادات IP و ping للبوابة المحلية برك.\nما يتبدل والو."},
    "cleanup_temp_preview": {"title": "تنظيف المؤقتات", "read_only": False,
        "run": act_cleanup_temp_preview, "validate": _v_cleanup, "summary": _s_cleanup,
        "description": "معاينة حجم المؤقتات — الحذف غير بـ confirm_delete صريح، حد أقصى 500 ملف",
        "modes": ["preview", "delete"]},
}

def templates_list():
    return [{"id": tid, "title": s["title"], "description": s["description"],
             "read_only": s["read_only"], "modes": s.get("modes", [])}
            for tid, s in TEMPLATES.items()]

def act_template(p):
    tid = str(p.get("template") or p.get("id") or "")
    if tid not in TEMPLATES:
        raise RuntimeError("قالب غير مسموح: " + tid[:60])
    TEMPLATES[tid]["validate"](p)
    return TEMPLATES[tid]["run"](p)

ACTIONS = {"screenshot": act_screenshot, "open_url": act_open_url,
           "open_app": act_open_app, "click": act_click, "type": act_type,
           "key": act_key, "shell": act_shell, "dom": act_dom,
           "template": act_template, "audit_tail": act_audit_tail,
           "workspace_list": act_workspace_list, "workspace_search": act_workspace_search,
           "workspace_read": act_workspace_read, "write_file": act_write_file,
           "edit_file": act_edit_file, "delete_file": act_delete_file,
           "run_python": act_run_python, "skill_save": act_skill_save,
           "skill_list": act_skill_list, "skill_run": act_skill_run,
           "skill_delete": act_skill_delete,
           "read_file": act_read_file, "search_text": act_search_text,
           "doc_create": act_doc_create, "doc_edit": act_doc_edit,
           "project_scaffold": act_project_scaffold,
           "browser_open": act_browser_open,
           "browser_snapshot": act_browser_snapshot,
           "browser_fill": act_browser_fill, "browser_click": act_browser_click,
           "gui_snapshot": act_gui_snapshot, "gui_click": act_gui_click,
           "heartbeat": act_heartbeat, "remote_status": act_remote_status,
           "schedule_add": act_schedule_add,
           "schedule_list": act_schedule_list, "schedule_cancel": act_schedule_cancel,
           "schedule_log": act_schedule_log,
           "gui_type": act_gui_type, "voice_command": act_voice_command,
           "history_list": act_history_list, "history_undo": act_history_undo,
           "history_snapshot": act_history_snapshot,
           "video_status": act_video_status, "video_setup": act_video_setup,
           "video_install_ffmpeg": act_video_install_ffmpeg,
           "video_style_save": act_video_style_save,
           "video_auto_edit": act_video_auto_edit,
           **{tid: spec["run"] for tid, spec in TEMPLATES.items()}}


def validate(action, p):
    """Pure allowlist checks, no side effects. Raises on forbidden input."""
    if action == "shell":
        _shell_plan(p.get("command", ""))
    elif action == "open_app":
        if str(p.get("name", "")).lower() not in ALLOWED_APPS:
            raise RuntimeError("تطبيق غير مسموح")
    elif action in ("open_url", "dom", "browser_open"):
        _public_url(p.get("url", ""))
    elif action == "key":
        if str(p.get("keys", "")).lower() not in ALLOWED_KEYS:
            raise RuntimeError("مفتاح غير مسموح")
    elif action == "click":
        x, y = int(p.get("x", -1)), int(p.get("y", -1))
        if not (0 <= x <= 10000 and 0 <= y <= 10000):
            raise RuntimeError("إحداثيات خارج الحدود")
    elif action == "type" and not str(p.get("text", "")):
        raise RuntimeError("نص فارغ")
    elif action in TEMPLATES:
        TEMPLATES[action]["validate"](p)
    elif action == "template":
        tid = str(p.get("template") or p.get("id") or "")
        if tid not in TEMPLATES:
            raise RuntimeError("قالب غير مسموح: " + tid[:60])
        TEMPLATES[tid]["validate"](p)
    elif action in ("workspace_read","write_file","edit_file","delete_file",
                    "read_file","doc_create","doc_edit"):
        _ws_path(p.get("path"))
        if action in ("doc_create", "doc_edit") and \
                os.path.splitext(str(p.get("path", "")))[1].lower() not in DOC_EXTS:
            raise RuntimeError("المستند لازم docx/xlsx/pdf")
    elif action == "search_text" and not str(p.get("query", "")):
        raise RuntimeError("كلمة بحث فارغة")
    elif action == "project_scaffold":
        if not isinstance(p.get("files"), dict) or not p.get("files"):
            raise RuntimeError("project_scaffold يحتاج files")
        for rel in p["files"]:
            _ws_path(str(p.get("path", "")).strip("/") + "/" + str(rel))
    elif action == "browser_open":
        if not re.match(r"^https?://[^\s]+$", str(p.get("url", ""))):
            raise RuntimeError("رابط غير صالح")
    elif action == "browser_fill":
        if not isinstance(p.get("fields"), list) or not p.get("fields"):
            raise RuntimeError("fields لازم قائمة")
    elif action == "browser_click":
        if not p.get("selector") and not p.get("index"):
            raise RuntimeError("لازم index ولا selector")
    elif action in ("gui_click", "gui_type"):
        x, y = float(p.get("x", -1)), float(p.get("y", -1))
        limit = 1000 if str(p.get("space", "normalized")) == "normalized" else 10000
        if not (0 <= x <= limit and 0 <= y <= limit):
            raise RuntimeError("إحداثيات خارج الحدود")
        if action == "gui_type" and not str(p.get("text", "")):
            raise RuntimeError("نص فارغ")
    elif action == "run_python":
        if PY_FORBID.search(str(p.get("code",""))):
            raise RuntimeError("سكربت معزول: ممنوع os/sys/subprocess/socket/open/eval")
    elif action == "skill_save":
        _skill_dir(p.get("name")); _skill_scan(str(p.get("code", "")))
    elif action in ("skill_run", "skill_delete"):
        _skill_dir(p.get("name"))
    elif action in ("video_status","video_setup","video_install_ffmpeg","video_auto_edit"):
        _video_base(p)
    elif action == "video_style_save":
        _video_base(p)
        links = p.get("links") or []
        if isinstance(links, str): links = [links]
        for u in list(links)[:10]:
            if not re.match(r"^https?://[^\s]+$", str(u).strip()):
                raise RuntimeError("رابط إلهام غير صالح")
    elif action == "schedule_add":
        _validate_schedule(p)
    elif action == "schedule_cancel" and not str(p.get("id","")):
        raise RuntimeError("id لازم")
    elif action == "schedule_log":
        _int_param(p, "limit", 50, 1, SCHED_HISTORY)
    elif action == "audit_tail":
        _int_param(p, "limit", 50, 1, 50)
    elif action == "voice_command":
        if not str(p.get("transcript") or p.get("text") or "").strip():
            raise RuntimeError("نص صوتي فارغ (transcript لازم)")
        if len(str(p.get("transcript") or p.get("text"))) > 300:
            raise RuntimeError("النص الصوتي طويل (300 حرف)")
    elif action == "history_list":
        _int_param(p, "limit", 20, 1, 100)
    elif action == "history_snapshot":
        _ws_path(p.get("path"))

# ---------- minimal WebSocket server (stdlib only) ----------
def ws_accept(conn, headers):
    key = headers.get("sec-websocket-key", "")
    accept = base64.b64encode(hashlib.sha1(
        (key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()).digest()).decode()
    conn.sendall(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n"
                  "Connection: Upgrade\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n").encode())

def _exact(conn, n):
    data = b""
    while len(data) < n:
        chunk = conn.recv(n - len(data))
        if not chunk:
            return None
        data += chunk
    return data

def ws_recv(conn):
    head = _exact(conn, 2)
    if head is None:
        return None
    opcode, b2 = head[0] & 0x0F, head[1]
    masked, length = b2 & 0x80, b2 & 0x7F
    if length == 126:
        length = struct.unpack(">H", _exact(conn, 2) or b"\0\0")[0]
    elif length == 127:
        length = struct.unpack(">Q", _exact(conn, 8) or b"\0"*8)[0]
    if length > 2_000_000:
        raise RuntimeError("رسالة كبيرة")
    mask = (_exact(conn, 4) or b"\0"*4) if masked else b""
    data = b""
    while len(data) < length:
        chunk = conn.recv(min(65536, length - len(data)))
        if not chunk:
            return None
        data += chunk
    if masked:
        data = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
    if opcode == 8:
        return None
    if opcode == 9:  # ping -> pong
        ws_send(conn, data, opcode=0xA)
        return ws_recv(conn)
    return data.decode("utf-8", "replace")

def ws_send(conn, payload, opcode=1):
    data = payload.encode() if isinstance(payload, str) else payload
    head = bytes([0x80 | opcode])
    if len(data) < 126:
        head += bytes([len(data)])
    elif len(data) < 65536:
        head += bytes([126]) + struct.pack(">H", len(data))
    else:
        head += bytes([127]) + struct.pack(">Q", len(data))
    conn.sendall(head + data)


# ---------- JSON-RPC 2.0 (tool calling) — legacy {id,action,params} unchanged ----------
RPC_ERRORS = {"parse": -32700, "invalid": -32600, "method": -32601,
              "params": -32602, "auth": -32001, "forbidden": -32003,
              "confirm": -32004, "internal": -32603}
def tools_list():
    return [{"name": a, "tier": permission_tier(a, {})} for a in sorted(ACTIONS)]
def rpc_unwrap(req):
    """-> (action, params) or raises ValueError. Accepts method=<tool>,
    tools/call {name,arguments}, tools/list, auth/ping/kill."""
    method = str(req.get("method", ""))
    params = req.get("params") or {}
    if not isinstance(params, dict):
        raise ValueError("params لازم كائن")
    if method == "tools/list":
        return "tools/list", {}
    if method == "tools/call":
        name = str(params.get("name", ""))
        args = params.get("arguments") or {}
        if not name or not isinstance(args, dict):
            raise ValueError("tools/call يحتاج name وarguments كائن")
        return name, args
    if method:
        return method, params
    raise ValueError("method مفقود")
def rpc_result(action, result, params=None):
    out = {"ok": True, "tool": action, "tier": permission_tier(action, params or {}),
           "stdout": "", "stderr": "", "result": result}
    if isinstance(result, dict):
        out["stdout"] = str(result.get("stdout", "") or "")
        out["stderr"] = str(result.get("stderr", "") or "")
        if not out["stdout"] and result.get("output"):
            out["stdout"] = str(result["output"])
    return out

def _http_reject(conn, status="403 Forbidden"):
    try:
        conn.sendall(("HTTP/1.1 %s\r\nContent-Length: 0\r\n"
                      "Connection: close\r\n\r\n" % status).encode())
    except OSError:
        pass

def _origin_ok(headers, duplicates):
    """Exact single Origin match — no www/localhost/subdomain/suffix tricks."""
    return "origin" not in duplicates and headers.get("origin", "") == ALLOWED_ORIGIN

def _host_ok(headers, duplicates):
    return "host" not in duplicates and \
        headers.get("host", "").lower() in ALLOWED_HOSTS

def handle(conn, addr):
    authed = False
    send_lock = threading.Lock()
    try:
        if not ipaddress.ip_address(addr[0]).is_loopback:
            conn.close(); return
        conn.settimeout(5)  # header phase only; cleared after upgrade
        raw = conn.recv(8192).decode("latin1")
        lines = raw.split("\r\n")
        parts = lines[0].split(" ") if lines else []
        if len(parts) != 3 or parts[2] not in ("HTTP/1.1", "HTTP/1.0"):
            _http_reject(conn, "400 Bad Request"); conn.close(); return
        method, target = parts[0], parts[1]
        headers, duplicates = {}, set()
        for line in lines[1:]:
            if not line:
                break
            if ":" not in line or line[:1] in " \t":
                _http_reject(conn, "400 Bad Request"); conn.close(); return
            k, v = line.split(":", 1)
            k = k.strip().lower()
            if k in headers:
                duplicates.add(k)
            headers[k] = v.strip()
        origin = headers.get("origin", "")
        if not _host_ok(headers, duplicates):
            log("رفض Host غير محلي: " + re.sub(r"[^\x20-\x7e]", "?", headers.get("host", ""))[:80])
            _http_reject(conn); conn.close(); return
        if method == "OPTIONS":  # Chrome Private Network Access preflight
            if not _origin_ok(headers, duplicates):
                log("رفض preflight من أصل غريب: " + re.sub(r"[^\x20-\x7e]", "?", origin)[:120])
                _http_reject(conn); conn.close(); return
            conn.sendall(("HTTP/1.1 204 No Content\r\n"
                "Access-Control-Allow-Origin: %s\r\n"
                "Access-Control-Allow-Methods: GET\r\n"
                "Access-Control-Allow-Headers: *\r\n"
                "Access-Control-Allow-Private-Network: true\r\n"
                "Access-Control-Max-Age: 600\r\nContent-Length: 0\r\n\r\n"
                % ALLOWED_ORIGIN).encode())
            conn.close(); return
        if "sec-websocket-key" not in headers:  # plain browser visit = status page
            if method != "GET" or target != "/" or \
               ("origin" in headers and not _origin_ok(headers, duplicates)):
                _http_reject(conn); conn.close(); return
            body = ("<meta charset=utf-8><title>MADINDZ Bridge</title>"
                "<body style='font-family:sans-serif;text-align:center;padding:40px'>"
                "<h1>💻 جسر MADINDZ خدام ✅</h1>"
                "<p>رمز الاقتران:</p><h2 style='letter-spacing:6px'>%s</h2>"
                "<p>الصقو في موقع MADINDZ ← شخصية الوكيل التقني ← ربط</p>"
                "<p>الرمز يخدم مرة وحدة — إذا استعملتو، عاود حدّث هذي الصفحة للرمز الجديد.</p>"
                "<p><a href='https://madindz.eu.org/'>افتح الموقع</a></p>" % _current_pair_code())
            conn.sendall(("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\n"
                "Content-Length: %d\r\n\r\n" % len(body.encode())).encode() + body.encode())
            conn.close(); return
        # WebSocket upgrade: exact Origin is mandatory (browsers always send
        # it; a missing/foreign one means another site or a non-browser tool).
        upgrade = {t.strip().lower() for t in headers.get("upgrade", "").split(",")}
        connection = {t.strip().lower() for t in headers.get("connection", "").split(",")}
        try:
            key_ok = len(base64.b64decode(headers.get("sec-websocket-key", ""),
                                           validate=True)) == 16
        except Exception:
            key_ok = False
        if method != "GET" or not _origin_ok(headers, duplicates) or \
           "websocket" not in upgrade or "upgrade" not in connection or \
           headers.get("sec-websocket-version", "") != "13" or not key_ok:
            log("رفض ترقية WebSocket (أصل: %s)" %
                re.sub(r"[^\x20-\x7e]", "?", origin or "-")[:120])
            _http_reject(conn); conn.close(); return
        conn.settimeout(None)
        try: conn.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        except OSError: pass
        ws_accept(conn, headers)
        log("اتصال من %s (أصل: %s)" % (addr[0], origin or "-"))
        while not STOP.is_set():
            msg = ws_recv(conn)
            if msg is None:
                break
            try:
                req = json.loads(msg)
            except ValueError:
                ws_send(conn, json.dumps({"jsonrpc": "2.0", "id": None, "error":
                    {"code": RPC_ERRORS["parse"], "message": "JSON غير صالح"}},
                    ensure_ascii=False)); continue
            rid = req.get("id")
            rpc = req.get("jsonrpc") == "2.0" or "method" in req
            if rpc:
                try:
                    action, params = rpc_unwrap(req)
                except ValueError as e:
                    ws_send(conn, json.dumps({"jsonrpc": "2.0", "id": rid, "error":
                        {"code": RPC_ERRORS["params"], "message": str(e)}},
                        ensure_ascii=False)); continue
            else:
                action, params = str(req.get("action", "")), req.get("params") or {}
            def reply(ok, result=None, error=None):
                if rpc:
                    if ok:
                        payload = {"jsonrpc": "2.0", "id": rid,
                                   "result": rpc_result(action, result, params)}
                    else:
                        code = RPC_ERRORS["auth"] if "غير مقترن" in str(error) or "اقتران" in str(error) else \
                            RPC_ERRORS["confirm"] if "رفضت التأكيد" in str(error) else \
                            RPC_ERRORS["forbidden"] if "غير مسموح" in str(error) or "ما يتنفذش من الهاتف" in str(error) else RPC_ERRORS["internal"]
                        payload = {"jsonrpc": "2.0", "id": rid, "error":
                            {"code": code, "message": str(error),
                             "data": {"tool": action, "tier": permission_tier(action, params),
                                      "stdout": "", "stderr": str(error)}}}
                    with send_lock: ws_send(conn, json.dumps(payload, ensure_ascii=False))
                else:
                    with send_lock: ws_send(conn, json.dumps({"id": rid, "ok": ok,
                            "result": result, "error": error}, ensure_ascii=False))
            if action == "auth":
                given = str(params.get("token", "")).strip()
                resume_given = str(params.get("resume", "")).strip()
                if params.get("_source") == "phone":
                    authed = False  # phone can never approve pairing
                elif resume_given:
                    authed = _resume_ok(resume_given)
                elif given:
                    authed = _pair_ok(given)
                else:
                    authed = _confirm_pair_ok()
                log("اقتران " + ("ناجح" if authed else "فاشل"))
                audit("auth", params, authed,
                      error=None if authed else "رمز اقتران غلط")
                caps = {}
                for mod, key in (("PIL", "screenshot"), ("pyautogui", "control")):
                    try:
                        __import__(mod); caps[key] = True
                    except Exception:
                        caps[key] = False
                caps["cdp_browser"] = bool(_chrome_exe())
                caps["gui_vision"] = caps.get("screenshot", False) and caps.get("control", False)
                caps["docs"] = True  # docx/xlsx/pdf stdlib
                caps["scheduler"] = True
                caps["phone_remote"] = sorted(REMOTE_ALLOWED)
                caps["voice_to_action"] = "darija transcript, safe auto, medium/critical plan+confirm, no biometric"
                caps["time_travel_undo"] = "snapshot before mutation, history_list/undo/snapshot"
                if authed: WS_CLIENTS[conn] = send_lock
                reply(authed, {"bridge": "madindz", "protocol": "json-rpc-2.0+legacy",
                               "resume": _issue_resume() if authed else None,
                               "actions": sorted(ACTIONS), "tools": tools_list(),
                               "capabilities": caps,
                               "templates": templates_list(), "local_skills": act_skill_list({})["skills"],
                               "heartbeat": _heartbeat_state(), "schedules": act_schedule_list({})["jobs"],
                               "tiers": {"safe": "auto-run قراءة/فحص",
                                         "medium": "معاينة + تأكيد واحد",
                                         "critical": "تأكيد مزدوج صريح"}} if authed else None,
                      None if authed else "ترفض الربط على الحاسوب، ولا الرمز مستعمل — عاود «ربط حاسوبي» واضغط «آه» في نافذة حاسوبك")
                continue
            if not authed:
                audit(action, params, False, error="غير مقترن")
                reply(False, error="غير مقترن: ابعث رمز الاقتران أولاً"); continue
            if action == "ping":
                reply(True, {"pong": True, "heartbeat": _heartbeat_state()}); continue
            if action == "tools/list":
                reply(True, {"tools": tools_list()}); continue
            if action == "kill":
                if isinstance(params, dict) and params.get("_source") == "phone":
                    audit("kill", params, False, error="فعل غير مسموح من الهاتف")
                    reply(False, error="هذا الفعل ما يتنفذش من الهاتف: kill"); continue
                _revoke_resume()
                log("إيقاف فوري بطلب المستخدم")
                audit("kill", params, True)
                reply(True, {"output": "توقف الجسر"})
                STOP.set(); break
            if action == "template":  # dispatcher -> concrete allowlisted template
                tid = str(params.get("template") or params.get("id") or "")
                if tid not in TEMPLATES:
                    audit("template", params, False, error="قالب غير مسموح: " + tid[:60])
                    reply(False, error="قالب غير مسموح: " + tid[:60]); continue
                action = tid
            if action not in ACTIONS:
                audit(action, params, False, error="فعل غير مسموح")
                reply(False, error="فعل غير مسموح: " + action); continue
            if isinstance(params, dict) and params.get("_source") == "phone" \
                    and action not in REMOTE_ALLOWED:
                audit(action, params, False, error="فعل غير مسموح من الهاتف")
                reply(False, error="هذا الفعل ما يتنفذش من الهاتف: " + action)
                continue
            def _exec(action=action, params=params, reply=reply):
             started = time.time()
             try:
                validate(action, params)
             except Exception as e:
                 log("رفض قائمة سماح %s: %s" % (action, e))
                 audit(action, params, False, (time.time() - started) * 1000, str(e))
                 reply(False, error=str(e)); return
             if not confirm(action, params):
                 log("رفض المستخدم: " + action)
                 audit(action, params, False, (time.time() - started) * 1000,
                       "رفض التأكيد محلياً")
                 reply(False, error="رفضت التأكيد محلياً"); return
             try:
                 result = ACTIONS[action](params)
                 log("نفّذ: " + action)
                 audit(action, params, True, (time.time() - started) * 1000)
                 reply(True, result)
             except Exception as e:  # honest failure, never crash the bridge
                 log("فشل %s: %s" % (action, e))
                 audit(action, params, False, (time.time() - started) * 1000, str(e))
                 reply(False, error=str(e))
            threading.Thread(target=_exec, daemon=True).start()
    except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError):
        # WinError 10053/10054: browser tab closed/reloaded or a duplicate
        # tab lost the leader race — normal, not a bridge failure.
        log("المتصفح سكّر اتصالاً (تبويب تسكّر ولا تعاود) — إذا تبويب آخر مربوط، كمّل منو")
    except Exception as e:
        log("انقطع الاتصال: %s" % e)
    finally:
        WS_CLIENTS.pop(conn, None)
        try: conn.close()
        except OSError: pass

def main():
    if os.path.exists(os.path.join(HERE, "STOP")):
        print("ملف STOP موجود: احذفه باش يخدم الجسر."); return
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        srv.bind((HOST, PORT))      # localhost ONLY, never 0.0.0.0
    except OSError:
        print("❌ المنفذ 8765 مشغول: الجسر راهو خدام أصلاً في نافذة أخرى.")
        print("   سكّر النافذة القديمة ولا استعمل رمزها. اضغط Enter للخروج.")
        try: input()
        except EOFError: pass
        return
    srv.listen(2); srv.settimeout(1)
    _prewarm_user32()
    _start_scheduler()  # heartbeat + cron + monitors (safe auto, rest confirm-present)
    print("=" * 56)
    print("MADINDZ — الجسر المحلي خدام على ws://%s:%d" % (HOST, PORT))
    print("1) الموقع يتفتح وحدو درك في المتصفح.")
    print("2) في الموقع اضغط «ربط حاسوبي» ووافق «آه» في النافذة اللي تظهر هنا — بلا رمز.")
    print("   (احتياطي برك، إذا احتجتو: رمز 6 أرقام " + PAIR_CODE + ")")
    try:
        subprocess.run("clip", input=PAIR_CODE.encode("utf-16le"), timeout=3)
        print("   (الرمز تنسخ في الحافظة: Ctrl+V في الموقع)")
    except Exception:
        pass
    if os.environ.get("MADINDZ_BRIDGE_NO_OPEN") != "1":
        try: webbrowser.open("https://madindz.eu.org/")  # no code in URL: confirm-pairing on this PC
        except Exception: pass
    print("صلاحيات: آمن يتنفذ وحدو، متوسط بتأكيد، حرج بتأكيد مزدوج. الإيقاف: Ctrl+C.")
    print("=" * 56, flush=True)
    try:
        while not STOP.is_set():
            try:
                conn, addr = srv.accept()
            except socket.timeout:
                if os.path.exists(os.path.join(HERE, "STOP")):
                    break
                continue
            threading.Thread(target=handle, args=(conn, addr), daemon=True).start()
    except KeyboardInterrupt:
        pass
    log("توقف الجسر.")

def _tray_icon_image():
    from PIL import Image, ImageDraw
    img = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([2, 2, 62, 62], radius=16, fill=(47, 92, 184, 255))
    d.text((32, 32), "MDZ", fill=(238, 243, 252, 255), anchor="mm")
    return img

def main_tray():
    """Silent background mode: system-tray icon, no CMD window to close
    by accident. Falls back to the console bridge if pystray/Pillow are
    missing. Confirm dialogs (tkinter) still pop per action."""
    try:
        import pystray
        icon_image = _tray_icon_image()
    except Exception as e:
        log("وضع الخلفية غير متاح (%s) — نخدم في النافذة العادية." % e)
        return main()
    server = threading.Thread(target=main, daemon=True)
    server.start()
    def open_site(_icon=None, _item=None):
        webbrowser.open("https://madindz.eu.org/")
    def copy_code(_icon=None, _item=None):
        try:
            subprocess.run("clip", input=_current_pair_code().encode("utf-16le"), timeout=3)
        except Exception:
            pass
    def stop(icon, _item=None):
        STOP.set()
        icon.stop()
    icon = pystray.Icon(
        "madindz-bridge", icon_image,
        "MADINDZ Bridge — خدام على حاسوبك (رمز الاقتران في القائمة)",
        menu=pystray.Menu(
            pystray.MenuItem("فتح الموقع (الربط بتأكيد هنا)", open_site, default=True),
            pystray.MenuItem(lambda _i: "💓 %d مهمة مجدولة" % _heartbeat_state()["jobs_enabled"], None, enabled=False),
            pystray.MenuItem("نسخ رمز الاقتران الاحتياطي", copy_code),
            pystray.MenuItem("إيقاف الجسر", stop),
        ))
    def _notify_loop():
        while not STOP.is_set():
            while NOTIFY_QUEUE:
                n = NOTIFY_QUEUE.pop(0)
                try: icon.notify(n["message"], n["title"])  # noqa: F821
                except Exception: pass
            STOP.wait(2)
    threading.Thread(target=_notify_loop, daemon=True).start()
    log("الجسر خدام في الخلفية: أيقونة MDZ في شريط النظام (جنب الساعة).")
    icon.run()
    STOP.set()

if __name__ == "__main__":
    if "--tray" in sys.argv:
        main_tray()
    else:
        main()
