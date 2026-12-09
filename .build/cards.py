#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Render the social cards, app icons and LinkedIn banners from the site's own drawings.
Run from the repo root on a Mac with Chrome: python3 .build/cards.py"""
import pathlib, subprocess, sys, tempfile
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import brand, parts
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP = pathlib.Path(tempfile.mkdtemp())
BASE = """<!doctype html><html class="js" data-lights="on"><meta charset="utf-8"><link rel="stylesheet" href="file://%s/assets/css/style.css"><style>
*{animation:none!important;transition:none!important}html,body{margin:0;overflow:hidden;background:none}
.c{position:relative;width:%dpx;height:%dpx;overflow:hidden;color:#FFF;--dot:#FFB31F}
.c .brand{position:absolute;left:64px;top:54px;display:flex;align-items:center;gap:14px;font:400 25px var(--display)}.c .brand .mark{width:50px;height:50px}
.c .say{position:absolute;left:64px;bottom:56px;width:560px}.c h1{font-size:60px;line-height:1.04;text-wrap:balance}.c p{margin-top:18px;font-size:27px;line-height:1.35;text-wrap:balance}.c .url{margin-top:22px;font-size:22px;font-weight:600}
.c .mat{position:absolute;inset:0;border-radius:0;padding:0}.c.peg{padding:0;color:#1C2046;--dot:#D9480F}.peg .sheet{position:absolute;left:36px;top:32px;bottom:32px;width:612px;background:#F9F9FD;border-radius:8px;box-shadow:0 3px 0 rgba(60,34,12,.35)}
.c .pic{position:absolute;right:26px;top:50%%;transform:translateY(-50%%);width:520px}.c .pic svg{width:100%%;height:auto;max-height:560px;overflow:visible}
</style><body>%s"""


def shoot(html, w, h, out, quality=88):
    f, png = TMP / "c.html", TMP / "c.png"
    f.write_text(BASE % (ROOT, w, h, html), encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", "--default-background-color=00000000", "--user-data-dir=%s/p" % TMP,
                    "--window-size=%d,%d" % (w, h), "--virtual-time-budget=3000", "--screenshot=%s" % png, "file://%s" % f], check=True, stderr=subprocess.DEVNULL)
    out = ROOT / out
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.suffix == ".png":
        out.write_bytes(png.read_bytes())
    else:
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", str(quality), str(png), "--out", str(out)], check=True, stdout=subprocess.DEVNULL)
    print(out.relative_to(ROOT), out.stat().st_size // 1024, "KB")


NAME = '<div class="brand">%s<span>Aditya Sidham</span></div>' % brand.mark()


def dusk(top, shade):
    return '<img src="file://%s/assets/img/web/la-dusk.jpg" style="position:absolute;width:100%%;top:%s"><div style="position:absolute;inset:0;background:%s"></div>' % (ROOT, top, shade)


def say(title, line):
    return '<div class="say"><h1>%s</h1><p>%s</p><p class="url">adityasidham.site</p></div>' % (title, line)


CARDS = [  # file, surface, drawing, width, title, line
    ("fitandfine", "mat", "phone", 500, "FitandFine", "A solo-built iOS nutrition app that reads food labels."),
    ("fitform", "mat", "figure", 400, "FitForm", "A camera coach that counts a rep only when you finish it."),
    ("chatdb", "mat", "terminal", 530, "Chat-DB", "Ask a database a question in plain English."),
    ("safesense", "peg", "tray-house", 540, "SafeSense", "A fire alarm that texts you when nobody is home."),
    ("facehand", "peg", "tray-hand", 540, "Face and Hand Recognition", "Raise a finger, light an LED."),
    ("roboticarm", "peg", "tray-arm", 540, "Gesture-Controlled Robotic Arm", "A servo arm that mirrors your hand."),
]

if __name__ == "__main__":
    (ROOT / "assets/img/favicon.svg").write_text(brand.tile() + "\n", encoding="utf-8")
    for size, out, radius in [(32, "assets/img/favicon-32.png", 14), (180, "assets/img/apple-touch-icon.png", 0)]:
        shoot('<div style="width:%dpx;height:%dpx;line-height:0">%s</div>' % (size, size, brand.tile(size, radius)), size, size, out)
    shoot('<div class="c">' + dusk("-60px", "linear-gradient(100deg,rgba(20,10,44,.82),rgba(20,10,44,.3) 52%,transparent 74%)") + NAME
          + '<div class="say" style="width:720px;bottom:auto;top:176px"><h1 style="font-size:66px">I build things you can try.</h1><p style="max-width:520px">AI engineer, full-stack developer and data analyst in Los Angeles.</p></div></div>', 1200, 630, "assets/img/og/og-home.jpg")
    for f, where, drawing, w, title, line in CARDS:
        back = '<div class="mat"></div>' if where == "mat" else '<div class="sheet"></div>'
        shoot('<div class="c %s">%s%s%s<div class="pic" style="width:%dpx">%s</div></div>' % (where if where == "peg" else "", back, NAME, say(title, line).replace("<h1>", '<h1 style="font-size:%dpx">' % (44 if len(title) > 14 else 60)), w, parts.art(drawing)), 1200, 630, "assets/img/og/og-%s.jpg" % f)

    # for the profile, not the site. LinkedIn's photo covers the lower left, so the words stay clear of it.
    words = '<div style="position:absolute;right:84px;top:%s;width:%s;text-align:left"><h1 style="font-size:46px">I build things you can try.</h1><p style="font-size:24px;margin-top:12px">AI engineer, full-stack developer and data analyst</p><p style="font-size:22px;font-weight:600;margin-top:12px">adityasidham.site</p></div>'
    shoot('<div class="c">' + dusk("-215px", "linear-gradient(rgba(20,10,44,.62),rgba(20,10,44,.2) 58%,transparent)") + '<div style="position:absolute;left:440px;top:44px;white-space:nowrap"><h1 style="font-size:50px">I build things you can try.</h1><p style="font-size:25px;margin-top:12px">AI engineer, full-stack developer and data analyst. <b>adityasidham.site</b></p></div></div>', 1584, 396, "review/brand/linkedin-dusk-1584x396.png")
    models = "".join('<div style="position:absolute;left:%dpx;bottom:%dpx;width:%dpx">%s</div>' % (x, y, w, parts.art(n)) for n, x, y, w in [("terminal", 400, 130, 250), ("figure", 610, 150, 150), ("phone", 730, 60, 190)])
    shoot('<div class="c"><div class="mat"></div>' + models + words % ("112px", "560px") + "</div>", 1584, 396, "review/brand/linkedin-mat-1584x396.png")
    legs = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="1024" height="1024" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="%s" stroke="%s" stroke-width="10"/><path d="%s" stroke="%s" stroke-width="6"/><circle cx="32" cy="12" r="2.700" fill="%s"/></svg>'
    for n, a, b in [("logo-on-light", "#1C2046", "#D9480F"), ("logo-on-dark", "#FFF", "#FFB31F")]:
        (ROOT / ("review/brand/%s.svg" % n)).write_text(legs % (brand.LEGS, a, brand.WIRE, b, b) + "\n", encoding="utf-8")
    shoot(brand.tile(1024, 14), 1024, 1024, "review/brand/app-icon-1024.png")
