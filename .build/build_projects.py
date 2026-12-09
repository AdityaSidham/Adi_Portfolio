#!/usr/bin/env python3
"""Render the six case studies, the 404 page and thanks.html.
Run after the homepage: node .build/bench.mjs && python3 .build/build_index.py && python3 .build/build_projects.py"""
import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import parts
from brand import icon
from projects_data import PAGES

MODULES = ["demos", "iso", "main", "models", "pose-demo", "rules"]
BY_MODEL = {m[0]: m for m in parts.MODELS}  # name, page, label, placard, link text


def page(title, desc, body, file="", og="", robots=False, root="", demos=False):
    """Everything outside <main>: head, header and footer."""
    meta = ['<meta name="robots" content="noindex">'] if robots else [
        '<link rel="canonical" href="%s%s">' % (parts.SITE, file),
        '<meta property="og:type" content="article">', '<meta property="og:site_name" content="Aditya Sidham">',
        '<meta property="og:title" content="%s | Aditya Sidham">' % title, '<meta property="og:description" content="%s">' % desc,
        '<meta property="og:url" content="%s%s">' % (parts.SITE, file), '<meta property="og:image" content="%sassets/img/og/og-%s.jpg">' % (parts.SITE, og),
        '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">']
    scripts = ['<script type="module" src="%sassets/js/main.js?v=%s"></script>' % (root, parts.V)]
    if demos:
        meta += [parts.imports(MODULES), '<link rel="modulepreload" href="/assets/js/iso.js?v=%s">' % parts.V, '<link rel="modulepreload" href="/assets/js/models.js?v=%s">' % parts.V]
        scripts.append('<script type="module" src="assets/js/demos.js?v=%s"></script>' % parts.V)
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
""" % (title, desc, "\n  ".join(meta), parts.head(fly=False, root=root), parts.header(root + "index.html" if not root else root), body, parts.FOOTER, "\n".join(scripts))
    if root:  # a 404 can be served from any path, so every local link starts at the root
        out = out.replace('href="assets/', 'href="/assets/').replace('src="assets/', 'src="/assets/').replace('href="/index.html', 'href="/')
    assert "—" not in out, title
    return out


def chip(name, detail, out=False):
    return '<div class="chip%s"><b>%s</b><span>%s</span></div>' % (" out" if out else "", name, detail)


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
    elif kind == "reps":
        inner = """<article class="work work-b">
        <div class="work-copy">%s%s
          <a class="try-cam" href="#fitform-demo" data-cam>%s<span><b>Try it with your camera</b><small>Runs on your device. Nothing is uploaded or saved.</small></span></a>
        </div>
        %s
      </article>""" % (head, text, icon("camera"), parts.REPS)
    else:
        inner = """<article class="work work-c">
        <div class="work-copy"><div>%s%s</div></div>
        %s
      </article>""" % (head, text, parts.query())
    return """<section class="mat-table cs-try" id="try" aria-labelledby="try-title">
    <div class="mat"><div class="wrap">
      %s
    </div></div>
  </section>""" % inner


def prose(paras):
    return "".join("<p>%s</p>" % p for p in paras)


def section(sid, title, inner, cls=""):
    return """<section class="cs-sec%s" aria-labelledby="%s">
      <h2 id="%s">%s</h2>
      <div class="cs-sec-body">%s</div>
    </section>""" % (" " + cls if cls else "", sid, sid, title, inner)


def case(d, nxt):
    facts = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % f for f in d["facts"])
    go = []
    if d["demo"] == "reps":
        go.append('<a class="btn" href="#fitform-demo" data-cam>%s<span>Try it with your camera</span></a>' % icon("camera"))
        go.append('<a class="btn quiet" href="#try">Use the drag demo</a>')
    else:
        go.append('<a class="btn" href="#try">Try the demo</a>')
    if d.get("code"):
        go.append('<a class="btn quiet" href="%s">%s<span>View the code</span></a>' % (d["code"], icon("code")))
    body = ["""  <section class="cs-hero" aria-labelledby="cs-title">
    <div class="wrap">
      <div class="cs-intro">
        <p class="crumb"><a href="index.html#work">All work</a></p>
        <h1 id="cs-title">%s</h1>
        <p class="cs-lede">%s</p>
      </div>
      <div class="cs-card">
        <dl class="cs-facts">%s</dl>
        <p class="cs-go">%s</p>
      </div>
    </div>
  </section>""" % (d["h1"], d["lede"], facts, " ".join(go)), "  " + demo(d)]

    s = [section("why", d["why_title"], '<div class="cs-prose">%s</div>' % prose(d["why"])),
         section("how", "How it works", circuit(d["flow"], d["flow_caption"]) + '<div class="cs-decide">%s</div>' % "".join(
             "<div><h3>%s</h3><p>%s</p></div>" % x for x in d["decisions"]), "wide")]
    if d.get("extra"):
        t, items, after = d["extra"]
        s.append(section("ai", t, '<div class="cs-decide">%s</div><p class="note">%s</p>' % ("".join("<div><h3>%s</h3><p>%s</p></div>" % x for x in items), after), "wide"))
    if d.get("stats"):
        cells = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (l, n) for n, l in d["stats"])
        note = '<p class="note">%s</p>' % d["stats_note"] if d.get("stats_note") else ""
        s.append(section("results", "Results", '<dl class="cs-stats">%s</dl>%s' % (cells, note), "wide"))
    figs = "".join('<figure style="--r:%.3f"><img src="assets/img/case/%s" width="%d" height="%d" loading="lazy" alt="%s"><figcaption>%s</figcaption></figure>'
                   % (w / h, src, w, h, alt, cap) for src, w, h, alt, cap in d["photos"])
    note = '<p class="note">%s</p>' % d["photos_note"] if d.get("photos_note") else ""
    s.append(section("photos", d["photos_title"], '<div class="cs-photos %s">%s</div>%s' % (d.get("photos_class", ""), figs, note), "wide"))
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
    return page(d["title"], d["desc"], "\n".join(body), file=d["file"], og=d["og"], demos=True)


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


def main():
    for i, d in enumerate(PAGES):
        out = case(d, PAGES[(i + 1) % len(PAGES)])
        (ROOT / d["file"]).write_text(out, encoding="utf-8")
        print("wrote", d["file"], len(out))
    projects = '<ul class="cs-list">%s</ul><p class="cs-go"><a class="btn" href="/">Go to the homepage</a></p>' % "".join(
        '<li><a href="/%s">%s</a> <span>%s</span></li>' % (m[1], m[2], m[3].split(". ", 1)[1]) for m in parts.MODELS)
    (ROOT / "404.html").write_text(page("Page not found", "This page isn't here.", plain(
        "This page isn't on the table", ["The link may be old, or the page has moved. These are the projects that are here:"], projects), robots=True, root="/"), encoding="utf-8")
    (ROOT / "thanks.html").write_text(page("Message sent", "Your message was sent.", plain(
        "Message sent", ["Thanks for writing. I'll reply by email."], '<p class="cs-go"><a class="btn" href="index.html">Back to the homepage</a></p>'), robots=True), encoding="utf-8")
    print("wrote 404.html, thanks.html")


if __name__ == "__main__":
    main()
