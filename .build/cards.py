#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Render the social cards, app icons and the LinkedIn and GitHub banners from the site's own drawings.
Run from the repo root: python3 .build/cards.py
It needs Chrome or Chromium (set CHROME to its path if it isn't found) and Pillow. The LinkedIn and GitHub banners go to review/, which isn't committed."""
import os, pathlib, shutil, subprocess, sys, tempfile
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import brand, parts
MAC = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
CHROME = os.environ.get("CHROME") or (MAC if os.path.exists(MAC) else shutil.which("google-chrome") or shutil.which("chromium") or "/opt/pw-browsers/chromium")
TMP = pathlib.Path(tempfile.mkdtemp())
BASE = """<!doctype html><html class="js" data-lights="on"><meta charset="utf-8"><link rel="stylesheet" href="file://%s/assets/css/style.css"><style>
*{animation:none!important;transition:none!important}html,body{margin:0;overflow:hidden;background:none}
.c{position:relative;width:%dpx;height:%dpx;overflow:hidden;color:#FFF;--dot:#FFB31F}
.c .brand{position:absolute;left:64px;top:54px;display:flex;align-items:center;gap:14px;font:400 25px var(--display)}.c .brand .monogram{width:63px;height:30px}
.c .say{position:absolute;left:64px;bottom:56px;width:560px}.c h1{font-size:60px;line-height:1.04;text-wrap:balance}.c p{margin-top:18px;font-size:27px;line-height:1.35;text-wrap:balance}.c .url{margin-top:22px;font-size:22px;font-weight:600}
.c .mat{position:absolute;inset:0;border-radius:0;padding:0}.c.peg{padding:0;color:#1C2046;--dot:#D9480F}.peg .sheet{position:absolute;left:36px;top:32px;bottom:32px;width:612px;background:#F9F9FD;border-radius:8px;box-shadow:0 3px 0 rgba(60,34,12,.35)}
.c .pic{position:absolute;right:26px;top:50%%;transform:translateY(-50%%);width:520px}.c .pic svg{width:100%%;height:auto;max-height:560px;overflow:visible}
</style><body>%s"""


def shoot(html, w, h, out, quality=88):
    f, png = TMP / "c.html", TMP / "c.png"
    f.write_text(BASE % (ROOT, w, h, html), encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", *(["--no-sandbox"] if hasattr(os, "geteuid") and os.geteuid() == 0 else []), "--hide-scrollbars", "--allow-file-access-from-files", "--default-background-color=00000000", "--user-data-dir=%s/p" % TMP,
                    "--window-size=%d,%d" % (w, h), "--virtual-time-budget=3000", "--screenshot=%s" % png, "file://%s" % f], check=True, stderr=subprocess.DEVNULL)
    out = ROOT / out
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.suffix == ".png":
        out.write_bytes(png.read_bytes())
    else:
        Image.open(png).convert("RGB").save(out, quality=quality, optimize=True, progressive=True)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")


NAME = '<div class="brand">%s<span>Aditya Sidham</span></div>' % brand.mark()
TITLE, LINE = "AI engineer and<br>app developer.", "I build full-stack apps"  # the same words as on the homepage
FLAT = TITLE.replace("<br>", " ")


def dusk(top, shade, still="la-dusk-lit"):
    return '<img src="file://%s/assets/img/web/%s.jpg" style="position:absolute;width:100%%;top:%s"><div style="position:absolute;inset:0;background:%s"></div>' % (ROOT, still, top, shade)


def banner(out, more=""):
    """The wide banner. With more to say, the words start higher."""
    shoot('<div class="c">' + dusk("-84px", "linear-gradient(97deg,rgba(20,10,44,.86),rgba(20,10,44,.5) 45%,transparent 72%)") + '<div style="position:absolute;left:16px;top:%dpx;white-space:nowrap">%s</div><div style="position:absolute;left:88px;top:%dpx"><h1 style="font-size:88px;line-height:1.1">%s</h1><p style="font-size:31px;margin-top:26px">%s</p></div></div>'
          % (36 if more else 66, NAME, 170 if more else 200, TITLE, LINE + more), 1600, 600, out)


def say(title, line):
    return '<div class="say"><h1>%s</h1><p>%s</p><p class="url">adityasidham.site</p></div>' % (title, line)


def art(name):
    """One of the site's drawings, or a photo in the frame the app has on the page."""
    if not name.endswith(".jpg"):
        return parts.art(name)
    return '<img src="file://%s/assets/img/case/%s" style="display:block;box-sizing:border-box;width:100%%;padding:10px;border-radius:24px;background:#08090F;box-shadow:0 0 0 1px rgba(255,255,255,.16),0 26px 50px -18px rgba(0,0,0,.7)">' % (ROOT, name)


CARDS = [  # file, surface, drawing or photo, width, title, line
    ("fitandfine", "mat", "phone", 500, "FitandFine", "A solo-built iOS nutrition app that reads food labels."),
    ("fitform", "mat", "fitform-app-tall.jpg", 450, "FitForm", "A 3D coach in your browser that checks your reps."),
    ("chatdb", "mat", "terminal", 530, "Chat-DB", "Ask a database a question in plain English."),
    ("scheduling", "mat", "rota", 520, "USC scheduling portal", "Three hours of scheduling a week, down to one."),
    ("safesense", "peg", "tray-house", 540, "SafeSense", "A fire alarm that texts you when nobody is home."),
    ("facehand", "peg", "tray-hand", 540, "Face and Hand Recognition", "Raise a finger, light an LED."),
    ("roboticarm", "peg", "tray-arm", 540, "Gesture-Controlled Robotic Arm", "A servo arm that mirrors your hand."),
]

if __name__ == "__main__":
    (ROOT / "assets/img/favicon.svg").write_text(brand.tile() + "\n", encoding="utf-8")
    for size, out, radius in [(32, "assets/img/favicon-32.png", 14), (180, "assets/img/apple-touch-icon.png", 0)]:
        shoot('<div style="width:%dpx;height:%dpx;line-height:0">%s</div>' % (size, size, brand.tile(size, radius)), size, size, out)
    shoot('<div class="c">' + dusk("-60px", "linear-gradient(100deg,rgba(20,10,44,.82),rgba(20,10,44,.3) 52%,transparent 74%)") + NAME
          + '<div class="say" style="width:720px;bottom:auto;top:176px"><h1 style="font-size:66px">%s</h1><p style="max-width:520px">%s.</p></div></div>' % (FLAT, LINE), 1200, 630, "assets/img/og/og-home.jpg")
    for f, where, drawing, w, title, line in CARDS:
        back = '<div class="mat"></div>' if where == "mat" else '<div class="sheet"></div>'
        shoot('<div class="c %s">%s%s%s<div class="pic" style="width:%dpx">%s</div></div>' % (where if where == "peg" else "", back, NAME, say(title, line).replace("<h1>", '<h1 style="font-size:%dpx">' % (44 if len(title) > 14 else 60)), w, art(drawing)), 1200, 630, "assets/img/og/og-%s.jpg" % f)

    banner(".github/readme/banner.jpg")
    if "--site" in sys.argv:
        sys.exit()
    # for the profiles, not the site. The GitHub one is assets/banner.jpg in the AdityaSidham/AdityaSidham repository.
    banner("review/brand/github-1600x600.jpg", '.<br>M.S. in Applied Data Science, USC, December 2026.<br><b style="display:block;margin-top:20px;font-size:27px;font-weight:600;color:#FFDC91">adityasidham.site</b>')
    # LinkedIn's photo covers the lower left, so the words stay clear of it.
    words = '<div style="position:absolute;right:84px;top:%s;width:%s;text-align:left"><h1 style="font-size:46px">' + FLAT + '</h1><p style="font-size:24px;margin-top:12px">' + LINE + '</p><p style="font-size:22px;font-weight:600;margin-top:12px">adityasidham.site</p></div>'
    shoot('<div class="c">' + dusk("-215px", "linear-gradient(rgba(20,10,44,.62),rgba(20,10,44,.2) 58%,transparent)", "la-dusk") + '<div style="position:absolute;left:440px;top:44px;white-space:nowrap"><h1 style="font-size:50px">' + FLAT + '</h1><p style="font-size:25px;margin-top:12px">' + LINE + '. <b>adityasidham.site</b></p></div></div>', 1584, 396, "review/brand/linkedin-dusk-1584x396.png")
    models = "".join('<div style="position:absolute;left:%dpx;bottom:%dpx;width:%dpx">%s</div>' % (x, y, w, parts.art(n)) for n, x, y, w in [("terminal", 400, 130, 250), ("figure", 610, 150, 150), ("phone", 730, 60, 190)])
    shoot('<div class="c"><div class="mat"></div>' + models + words % ("112px", "560px") + "</div>", 1584, 396, "review/brand/linkedin-mat-1584x396.png")
    logo = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" width="852" height="408"><path fill="%s" fill-rule="evenodd" d="%s"/></svg>'
    for n, a in [("logo-on-light", "#1C2046"), ("logo-on-dark", "#FFF")]:
        (ROOT / ("review/brand/%s.svg" % n)).write_text(logo % (brand.VIEW, a, brand.AS) + "\n", encoding="utf-8")
    shoot(brand.tile(1024, 14), 1024, 1024, "review/brand/app-icon-1024.png")
