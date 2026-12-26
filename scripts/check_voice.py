#!/usr/bin/env python3
"""فحص آلي لملف صوت MADINDZ — المتكلم: مصطفى.

يتحقق في كل PR من: الحجم، المدة، الصيغة، والجودة الأساسية
(معدل العينة، القنوات، معدل البت، مستوى الصوت، غياب القصّ).
يفشل بصوت عالٍ (exit 1) عند أي خرق، بلا صمت.
الاستعمال: python3 scripts/check_voice.py [voice-madindz.mp3]
"""
import json
import re
import subprocess
import sys
from pathlib import Path

SPEAKER = "مصطفى"
LIMITS = {
    "size_min": 50_000,        # بايت — أقل من هذا ملف مقطوع/فارغ
    "size_max": 1_500_000,     # بايت — عينة خفيفة للويب
    "duration_min": 5.0,       # ثانية
    "duration_max": 45.0,      # ثانية
    "sample_rate_min": 32_000, # Hz
    "channels": (1, 2),
    "bit_rate_min": 96_000,    # bps
    "mean_volume": (-30.0, -10.0),  # dB — لا صامت لا صارخ
    "max_volume": (-12.0, -0.5),    # dB — قمة بلا قصّ (clipping)
}


def fail(msg):
    print(f"VOICE_CHECK_FAIL speaker={SPEAKER} {msg}")
    sys.exit(1)


def main():
    path = Path(sys.argv[1] if len(sys.argv) > 1 else "voice-madindz.mp3")
    if not path.is_file():
        fail(f"missing file={path}")
    size = path.stat().st_size
    if not LIMITS["size_min"] <= size <= LIMITS["size_max"]:
        fail(f"size={size} outside {LIMITS['size_min']}..{LIMITS['size_max']}")

    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a:0",
         "-show_entries", "format=duration,bit_rate,format_name",
         "-show_entries", "stream=codec_name,sample_rate,channels",
         "-of", "json", str(path)],
        capture_output=True, text=True)
    if probe.returncode != 0:
        fail(f"ffprobe failed: {probe.stderr.strip()[:200]}")
    data = json.loads(probe.stdout)
    fmt, streams = data.get("format", {}), data.get("streams", [])
    if not streams:
        fail("no audio stream")
    stream = streams[0]
    if fmt.get("format_name") != "mp3" or stream.get("codec_name") != "mp3":
        fail(f"format={fmt.get('format_name')} codec={stream.get('codec_name')} expected mp3")
    duration = float(fmt.get("duration", 0))
    if not LIMITS["duration_min"] <= duration <= LIMITS["duration_max"]:
        fail(f"duration={duration:.3f}s outside {LIMITS['duration_min']}..{LIMITS['duration_max']}")
    sample_rate = int(stream.get("sample_rate", 0))
    if sample_rate < LIMITS["sample_rate_min"]:
        fail(f"sample_rate={sample_rate} < {LIMITS['sample_rate_min']}")
    channels = int(stream.get("channels", 0))
    if channels not in LIMITS["channels"]:
        fail(f"channels={channels} not in {LIMITS['channels']}")
    bit_rate = int(fmt.get("bit_rate", 0))
    if bit_rate < LIMITS["bit_rate_min"]:
        fail(f"bit_rate={bit_rate} < {LIMITS['bit_rate_min']}")

    vol = subprocess.run(
        ["ffmpeg", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True)
    mean = re.search(r"mean_volume:\s*(-?[\d.]+) dB", vol.stderr)
    peak = re.search(r"max_volume:\s*(-?[\d.]+) dB", vol.stderr)
    if not mean or not peak:
        fail("volumedetect produced no mean/max volume")
    mean_db, peak_db = float(mean.group(1)), float(peak.group(1))
    lo, hi = LIMITS["mean_volume"]
    if not lo <= mean_db <= hi:
        fail(f"mean_volume={mean_db}dB outside {lo}..{hi}")
    lo, hi = LIMITS["max_volume"]
    if not lo <= peak_db <= hi:
        fail(f"max_volume={peak_db}dB outside {lo}..{hi} (clipping or too quiet)")

    print(f"VOICE_CHECK_OK speaker={SPEAKER} file={path} size={size} "
          f"duration={duration:.3f}s format=mp3 sample_rate={sample_rate} "
          f"channels={channels} bit_rate={bit_rate} "
          f"mean_volume={mean_db}dB max_volume={peak_db}dB")


if __name__ == "__main__":
    main()
