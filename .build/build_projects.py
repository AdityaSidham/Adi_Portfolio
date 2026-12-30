#!/usr/bin/env python3
"""Render the seven case studies, the 404 page and thanks.html, then the files that depend on every page: _headers and sitemap.xml.
Run after the homepage: node .build/bench.mjs && python3 .build/build_index.py && python3 .build/build_projects.py"""
import json, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import parts
from brand import icon
from projects_data import PAGES

MODULES = ["demos", "iso", "main", "models", "rules"]
PORTAL = ("rota", "scheduling-portal", "USC scheduling portal", "Scheduling portal. Three hours of scheduling a week, down to one.", "See the scheduling portal")
BY_MODEL = {m[0]: m for m in parts.MODELS + [PORTAL]}  # name, page, label, placard, link text


def page(title, desc, body, file="", og="", robots=False, root="", demos=False, data=None):
    """Everything outside <main>: head, header and footer. data: JSON-LD for search engines."""
    file = file.removesuffix(".html")
    meta = ['<meta name="robots" content="noindex">'] if robots else [
        '<link rel="canonical" href="%s%s">' % (parts.SITE, file),
        '<meta property="og:type" content="article">', '<meta property="og:site_name" content="Aditya Sidham">',
        '<meta property="og:title" content="%s | Aditya Sidham">' % title, '<meta property="og:description" content="%s">' % desc,
        '<meta property="og:url" content="%s%s">' % (parts.SITE, file), '<meta property="og:image" content="%sassets/img/og/og-%s.jpg">' % (parts.SITE, og),
        '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">']
    scripts = ['<script type="module" async src="%sassets/js/main.js?v=%s"></script>' % (root, parts.V)]
    if data:
        meta.append('<script type="application/ld+json">%s</script>' % json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"))
    if demos:
        meta += [parts.imports(MODULES), '<link rel="modulepreload" href="/assets/js/iso.js?v=%s">' % parts.V, '<link rel="modulepreload" href="/assets/js/models.js?v=%s">' % parts.V]
        scripts.append('<script type="module" async src="assets/js/demos.js?v=%s"></script>' % parts.V)
    out = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>%s | Aditya Sidham</title>
  <meta name="description" content="%s">
  %s
%s
</head>
<body class="case">
%s
<main id="main">
%s
</main>
%s
%s
</body>
</html>
""" % (title, desc, "\n  ".join(meta), parts.head(home=False, root=root), parts.header(root or "./", work=demos), body, parts.FOOTER, "\n".join(scripts))
    if root:  # a 404 can be served from any path, so every local link starts at the root
        out = out.replace('href="assets/', 'href="/assets/').replace('src="assets/', 'src="/assets/')
    return parts.finish(out)


def chip(name, detail, real="", out=False):
    """One step. real: what an actual value looks like at this point."""
    return '<div class="chip%s"><b>%s</b><span>%s</span>%s</div>' % (" out" if out else "", name, detail, '<div class="real">%s</div>' % real if real else "")


def circuit(flow, caption):
    """The system as chips on a circuit board, wired left to right. A list in the flow is a fork."""
    items = []
    for i, n in enumerate(flow):
        last = i == len(flow) - 1
        if isinstance(n, list):
            items.append('<li class="fork"><ol>%s</ol></li>' % "".join('<li class="branch">%s</li>' % chip(*b, out=last) for b in n))
        else:
            items.append('<li>%s</li>' % chip(*n, out=last))
    return '<figure class="circuit"><ol class="wiring">%s</ol><figcaption>%s</figcaption></figure>' % ("".join(items), caption)


def demo(d):
    """The same working model as on the homepage: software on the cutting mat, hardware on the pegboard."""
    kind, text = d["demo"], '<p>%s</p>' % d["try_text"]
    head = '<h2 id="try-title">Try it</h2>'
    if kind in ("house", "hand", "arm"):
        return """<section class="band peg cs-try" id="try" aria-labelledby="try-title">
    <div class="wrap cs-peg">
      <div class="cs-peg-copy">%s%s</div>
      %s
    </div>
  </section>""" % (head, text, parts.tray(kind))
    if kind == "phone":
        inner = """<article class="work flag" data-demo="phone">
        %s
        <div class="work-copy">
          %s%s
          %s
          <p class="note">%s</p>
          <p class="sr-only" role="status"></p>
        </div>
      </article>""" % (parts.PHONE, head, text, parts.PHONE_TABS, d["try_note"])
    elif kind == "app":
        inner = """<article class="work work-c">
        <div class="work-copy"><div>%s%s</div><div>%s</div></div>
        %s
      </article>""" % (head, text, parts.CAMERA, parts.APP)
    else:
        inner = """<article class="work work-c">
        <div class="work-copy"><div>%s%s</div></div>
        %s
      </article>""" % (head, text, parts.query() if kind == "query" else parts.shifts())
    return """<section class="mat-table cs-try" id="try" aria-labelledby="try-title">
    <div class="mat"><div class="wrap">
      %s
    </div></div>
  </section>""" % inner


def prose(paras):
    return "".join("<p>%s</p>" % p for p in paras)


RIGHT = "SELECT p.category,\n  ROUND(SUM(o.quantity * p.price), 2) AS revenue\nFROM orders o\nJOIN products p ON p.product_id = o.product_id\nGROUP BY p.category\nORDER BY revenue DESC;"
SQLBOX = """<div class="sql-box" data-demo="sql">
        <label for="sql-in">Edit the query and run it. Tables: customers, products, orders.</label>
        <textarea id="sql-in" rows="8" spellcheck="false" autocapitalize="off" autocomplete="off">%s</textarea>
        <div class="row"><button class="btn small" type="button" data-do="run">Run query</button><button class="btn small quiet" type="button" data-sql="%s">Right query</button><button class="btn small quiet" type="button" data-sql="%s">Wrong query</button></div>
        <p class="say" role="status"></p><div class="sql-out cs-table" tabindex="0" role="region" aria-label="Query result"></div>
        <p class="note">It runs SQLite in your browser on the project's sample store. The first run downloads about 0.4 MB. The app itself uses MySQL, and there Gemini writes the query.</p>
      </div>""" % (RIGHT, RIGHT, RIGHT.replace("o.quantity * p.price", "p.price"))


def small(src, w, h, alt):
    """A photo, with its smaller AVIF copy first when there is one."""
    avif = "assets/img/case/%s.avif" % src.rsplit(".", 1)[0]
    has = (ROOT / avif).exists()
    return '<picture><source srcset="%s" type="image/avif">' % avif if has else "", src, w, h, alt, "</picture>" if has else ""


def photos(shots, cls=""):
    figs = "".join('<figure style="--r:%.3f">%s<img src="assets/img/case/%s" width="%d" height="%d" loading="lazy" alt="%s">%s<figcaption>%s</figcaption></figure>'
                   % (w / h, *small(src, w, h, alt), cap) for src, w, h, alt, cap in shots)
    return '<div class="cs-photos %s">%s</div>' % (cls, figs)


BOXES = {"SQLBOX": SQLBOX, "REPS": parts.REPS}


def told(parts_):
    """A story section: paragraphs, with tables, code, photos and demos set between them."""
    return "".join(photos(p) if isinstance(p, list) else BOXES[p] if p in BOXES else p if p.startswith(("<div", "<figure")) else "<p>%s</p>" % p for p in parts_)


def section(sid, title, inner, cls=""):
    return """<section class="cs-sec%s" aria-labelledby="%s">
      <h2 id="%s">%s</h2>
      <div class="cs-sec-body">%s</div>
    </section>""" % (" " + cls if cls else "", sid, sid, title, inner)


def case(d, nxt):
    facts = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % f for f in d["facts"])
    go = []
    if d["demo"] == "app":
        go.append('<a class="btn" href="%s">Open %s</a>' % (parts.FITFORM, d["name"]))
        go.append('<a class="btn quiet" href="%s?demo" data-play>%s<span>Watch the demo</span></a>' % (parts.FITFORM, icon("play")))
    else:
        go.append('<a class="btn" href="#try">Try the demo</a>')
    if d.get("code"):
        go.append('<a class="btn quiet" href="%s">%s<span>View the code</span></a>' % (d["code"], icon("code")))
    body = ["""  <section class="cs-hero" aria-labelledby="cs-title">
    <div class="wrap">
      <div class="cs-intro">
        <p class="crumb"><a href="./#work">All work</a></p>
        <h1 id="cs-title">%s</h1>
        <p class="cs-lede">%s</p>
        <span class="cs-art">%s</span>
      </div>
      <div class="cs-card">
        <dl class="cs-facts">%s</dl>
        <p class="cs-go">%s</p>
      </div>
    </div>
  </section>""" % (d["h1"], d["lede"], parts.art(d["model"]), facts, " ".join(go)), "  " + demo(d)]

    s = [section("why", d["why_title"], '<div class="cs-prose">%s</div>' % prose(d["why"])),
         section("how", "How it works", circuit(d["flow"], d["flow_caption"]) + ('<div class="cs-decide">%s</div>' % "".join(
             "<div><h3>%s</h3><p>%s</p></div>" % x for x in d["decisions"]) if d["decisions"] else ""), "wide")]
    for k, (t, body_) in d.get("story", {}).items():
        s.append(section(k, t, '<div class="cs-prose">%s</div>' % told(body_), "cs-story"))
    if d.get("extra"):
        t, items, after = d["extra"]
        s.append(section("ai", t, '<div class="cs-decide">%s</div><p class="note">%s</p>' % ("".join("<div><h3>%s</h3><p>%s</p></div>" % x for x in items), after), "wide"))
    if d.get("stats"):
        cells = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (l, n) for n, l in d["stats"])
        note = '<p class="note">%s</p>' % d["stats_note"] if d.get("stats_note") else ""
        s.append(section("results", "Results", '<dl class="cs-stats">%s</dl>%s' % (cells, note), "wide"))
    if d.get("photos"):
        note = '<p class="note">%s</p>' % d["photos_note"] if d.get("photos_note") else ""
        s.append(section("photos", d["photos_title"], photos(d["photos"], d.get("photos_class", "")) + note, "wide"))
    if d.get("learned"):
        s.append(section("learned", "What I learned", '<div class="cs-prose">%s</div>' % prose(d["learned"])))
    body.append('  <div class="cs-body wrap">\n    %s\n  </div>' % "\n    ".join(s))

    n, href, label, says, link = BY_MODEL[nxt["model"]]
    body.append("""  <section class="cs-next" aria-labelledby="next-title">
    <div class="wrap">
      <div><h2 id="next-title">Next: %s</h2><p>%s</p><a class="btn" href="%s">%s</a></div>
      <a class="cs-next-art" href="%s" tabindex="-1" aria-hidden="true">%s</a>
    </div>
  </section>""" % (nxt["title"], says.split(". ", 1)[1], href, link, href, parts.art(n)))
    url = parts.SITE + d["file"].removesuffix(".html")
    data = {"@context": "https://schema.org", "@graph": [
        {"@type": "CreativeWork", "@id": url, "url": url, "name": d["title"], "headline": d["h1"], "description": d["desc"], "image": parts.SITE + "assets/img/og/og-%s.jpg" % d["og"],
         "author": {"@type": "Person", "name": "Aditya Sidham", "url": parts.SITE}, "inLanguage": "en", **({"sameAs": d["code"]} if d.get("code") else {})},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Aditya Sidham", "item": parts.SITE}, {"@type": "ListItem", "position": 2, "name": d["title"], "item": url}]}]}
    return page(d["title"], d["desc"], "\n".join(body), file=d["file"], og=d["og"], demos=True, data=data)


def plain(h1, paras, links=""):
    """A short page with no demos: the 404 and the thank-you page after a form posts without JS."""
    return """  <section class="cs-hero cs-plain" aria-labelledby="cs-title">
    <div class="wrap">
      <div class="cs-intro">
        <h1 id="cs-title">%s</h1>
        %s
        %s
      </div>
    </div>
  </section>""" % (h1, prose(paras), links)


HEADERS = """# Generated by .build/build_projects.py. Edit it there.
# Everything runs from this site: no third-party scripts or fonts. The hashes are the small inline scripts in each page's head.
# The one frame is my own FitForm app, from my GitHub Pages. It loads when somebody presses play, and it may ask for the camera.
# wasm-unsafe-eval is for the SQL demo, which is WebAssembly.
/*
  Content-Security-Policy: %s
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(self "https://adityasidham.github.io"), microphone=(), geolocation=(), payment=(), usb=()

# These addresses change when their contents do, so browsers can keep them for a year
%s
# The resume keeps one address, so browsers check for a new one each time
/%s
  Cache-Control: public, max-age=0, must-revalidate
  Content-Disposition: inline; filename="Aditya Sidham Resume.pdf"
"""


def site_files():
    pages = [ROOT / "index.html", ROOT / "404.html", ROOT / "thanks.html"] + [ROOT / d["file"] for d in PAGES]
    hashes = sorted(set().union(*(parts.inline_hashes(p.read_text(encoding="utf-8")) for p in pages)))
    csp = "; ".join(["default-src 'self'", "script-src 'self' 'wasm-unsafe-eval' " + " ".join(hashes), "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "media-src 'self'",
                     "connect-src 'self'", "worker-src 'self'", "frame-src https://adityasidham.github.io", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"])
    keep = "".join("/assets/%s/*\n  Cache-Control: public, max-age=31536000, immutable\n" % d for d in ("css", "js", "fonts", "img", "data", "vendor"))
    (ROOT / "_headers").write_text(HEADERS % (csp, keep, parts.RESUME), encoding="utf-8")
    urls = [""] + [d["file"].removesuffix(".html") for d in PAGES]
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s</urlset>\n' % "".join("  <url><loc>%s%s</loc></url>\n" % (parts.SITE, u) for u in urls), encoding="utf-8")
    (ROOT / "robots.txt").write_text("User-agent: *\nAllow: /\n\nSitemap: %ssitemap.xml\n" % parts.SITE, encoding="utf-8")
    print("wrote _headers, sitemap.xml, robots.txt")


def main():
    for i, d in enumerate(PAGES):
        out = case(d, PAGES[(i + 1) % len(PAGES)])
        (ROOT / d["file"]).write_text(out, encoding="utf-8")
        print("wrote", d["file"], len(out))
    projects = '<ul class="cs-list">%s</ul><p class="cs-go"><a class="btn" href="/">Go to the homepage</a></p>' % "".join(
        '<li><a href="/%s">%s</a> <span>%s</span></li>' % (m[1], m[2], m[3].split(". ", 1)[1]) for m in [parts.MODELS[0], parts.MODELS[1], parts.MODELS[2], PORTAL] + parts.MODELS[3:])
    (ROOT / "404.html").write_text(page("Page not found", "This page isn't here.", plain(
        "This page isn't on the table", ["The link may be old, or the page has moved. These are the projects that are here:"], projects), robots=True, root="/"), encoding="utf-8")
    (ROOT / "thanks.html").write_text(page("Message sent", "Your message was sent.", plain(
        "Message sent", ["Thanks for writing. I'll reply by email."], '<p class="cs-go"><a class="btn" href="./">Back to the homepage</a></p>'), robots=True), encoding="utf-8")
    print("wrote 404.html, thanks.html")
    site_files()


if __name__ == "__main__":
    main()
