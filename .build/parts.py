# -*- coding: utf-8 -*-
"""Pieces shared by every page: head, header, footer, the bench models and the demos.
Run `node .build/bench.mjs` first; it draws everything in .build/out/."""
import json, pathlib, re
from brand import icon, mark
import phone
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "out"

V = "20261209g"  # bump after any CSS or JS change
SITE = "https://adityasidham.site/"


def read(name):
    t = (HERE / name).read_text(encoding="utf-8").strip()
    return re.sub(r"\{\{icon:(\w+)\}\}", lambda m: icon(m.group(1)), t)


def art(name):
    return (OUT / (name + ".svg")).read_text(encoding="utf-8")


def head(fly=True, root=""):
    """Icons, the light or dark setting before first paint, fonts and the stylesheet. fly: the homepage's WebGL fly-in.
    root: "/" on pages that can be served from any path, like the 404."""
    s = """  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="assets/img/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
  <meta name="theme-color" content="#E9EAF5">
  <script>(function(d){var l;try{l=localStorage.lights}catch(e){}l=l||(matchMedia('(prefers-color-scheme: dark)').matches?'off':'on');d.dataset.lights=l;d.classList.add('js');FLYif(l==='off')document.querySelector('meta[name=theme-color]').content='#1D1A38'})(document.documentElement)</script>
  <link rel="preload" href="assets/fonts/special-gothic-expanded-one.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/css/style.css?v=%s">""" % V
    s = s.replace("FLY", "if(window.WebGL2RenderingContext&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection&&navigator.connection.saveData))d.classList.add('fly','over');" if fly else "")
    return s.replace('href="assets/', 'href="%sassets/' % root)


HEAD = head()


def imports(names):
    """An import map that gives every module the same cache key, so a deploy never mixes old and new files."""
    return '<script type="importmap">{"imports": {%s}}</script>' % ", ".join('"/assets/js/%s.js": "/assets/js/%s.js?v=%s"' % (n, n, V) for n in names)


def header(home=""):
    links = "".join('<a href="%s#%s">%s</a>' % (home, i, t) for i, t in
                    [("work", "Work"), ("about", "About"), ("experience", "Experience"), ("recognition", "Recognition"), ("contact", "Contact")])
    return """<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="name" href="%s" aria-label="Aditya Sidham, home">%s<span>Aditya Sidham</span></a>
  <button class="lights" type="button" hidden><svg class="sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle class="core" cx="12" cy="12" r="4.3"/><path d="M12 2.3v2.3M12 19.4v2.3M2.3 12h2.3M19.4 12h2.3M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M5.1 18.9l1.6-1.6M17.3 6.7l1.6-1.6"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.6 13.4A8.6 8.6 0 1 1 10.6 3.4a6.7 6.7 0 0 0 10 10z"/><circle cx="18.6" cy="4.6" r="1.25"/></svg><span class="sr-only">Switch to dark mode</span></button>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" hidden>Menu</button>
  <nav id="nav" aria-label="Main">%s<a href="assets/resume/Aditya_Sidham_Resume.pdf">Résumé</a></nav>
</div></header>""" % (home or "#main", mark(live="h"), links)


FOOTER = """<footer class="foot"><div class="wrap">""" + mark() + """<p>© 2026 Aditya Sidham. Designed and built in Los Angeles. The models are drawings; the photos and screenshots are real.</p></div></footer>"""

# name: page, label on the bench, placard, link text
MODELS = [
    ("phone", "FitandFine.html", "FitandFine", "FitandFine. A label photo becomes a food entry you can check.", "See FitandFine"),
    ("figure", "FitForm.html", "FitForm", "FitForm. A rep counts only after the full range.", "See FitForm"),
    ("terminal", "ChatDB.html", "Chat-DB", "Chat-DB. Ask a database a question in plain English.", "See Chat-DB"),
    ("house", "FireandSmokeDetectionPage.html", "SafeSense", "SafeSense. A fire alarm that also texts you.", "See SafeSense"),
    ("hand", "FaceandHanddetection.html", "Face and Hand", "Face and Hand. Raise a finger, light an LED.", "See Face and Hand"),
    ("arm", "RoboticArm.html", "Robotic Arm", "Robotic Arm. It copies the tilt of your hand.", "See the Robotic Arm"),
]


def words(line):
    """One span per word, so a line can switch on like windows at dusk."""
    w = line.split(" ")  # a non-breaking space keeps two words together
    return " ".join('<span style="--i:%.2f">%s</span>' % (i / len(w), x) for i, x in enumerate(w))


def bench():
    p = json.loads((OUT / "places.json").read_text())
    out = []
    for name, href, label, says, link in MODELS:
        m = p["models"][name]
        style = "--wx:%s%%;--wy:%s%%;--ww:%s%%;--px:%s%%;--py:%s%%;--pw:%s%%;--lx:%s%%;--ly:%s%%;z-index:%s" % tuple(m["wide"] + m["tall"] + m["label"] + [m["layer"]])
        out.append('<a class="model" data-model="%s" href="%s" data-says="%s" data-link="%s" style="%s">%s<b>%s</b></a>' % (name, href, says, link, style, art(name), label))
    return "--wide:%s;--tall:%s" % (p["wide"], p["tall"]), art("bench-wide") + art("bench-tall"), "\n        ".join(out)


def radios(name, legend, options, checked=0):
    return '<fieldset class="seg"><legend>%s</legend>%s</fieldset>' % (legend, "".join(
        '<label><input type="radio" name="%s" value="%s"%s><span>%s</span></label>' % (name, v, " checked" if i == checked else "", t) for i, (v, t) in enumerate(options)))


PHONE, PHONE_TABS = phone.phone(radios), phone.tabs()

REPS = """<div class="demo demo-reps" data-demo="reps" id="fitform-demo">
          <div class="stage"><div class="cam"><div class="cam-in"><video playsinline muted aria-label="Your camera"></video><canvas aria-hidden="true"></canvas><p class="cam-say" role="status"></p></div></div>%s</div>
          <div class="reps-side">
            %s
            <dl class="read-big"><div><dt>Reps</dt><dd data-out="reps">0</dd></div><div><dt data-out="joint">Elbow</dt><dd data-out="angle">172°</dd></div></dl>
            <label class="slide">Move the arm <input type="range" min="20" max="175" value="172"></label>
            <p class="say" role="status">Drag the wrist or use the slider.</p>
            <button class="btn" type="button" data-do="cam" aria-pressed="false">%s<span>Use your camera</span></button>
          </div>
          <p class="note">It uses the same thresholds as the original Python code. The camera demo downloads about 10 MB once. Your video stays on your device.</p>
        </div>""" % (art("figure-demo"), radios("exercise", "Exercise", [("curl", "Curl"), ("press", "Press"), ("squat", "Squat")]), icon("camera"))

QUERIES = [
    ("What is the total revenue generated per product category?",
     "SELECT p.category,\n  ROUND(SUM(o.quantity\n    * p.price), 2) AS revenue\nFROM orders o\nJOIN products p\nON p.product_id = o.product_id\nGROUP BY p.category\nORDER BY revenue DESC;",
     ["Category", "Revenue"], [["Clothing", 60038.10], ["Home", 51451.76], ["Sports", 47374.56], ["Books", 36464.25], ["Electronics", 26221.71]], 2),
    ("How many orders came in each year?",
     "SELECT YEAR(order_date) AS year,\n  COUNT(*) AS orders\nFROM orders\nGROUP BY year\nORDER BY year;",
     ["Year", "Orders"], [["2023", 107], ["2024", 156], ["2025", 37]], 0),
    ("Which category has the most stock?",
     "SELECT category,\n  SUM(stock) AS units\nFROM products\nGROUP BY category\nORDER BY units DESC;",
     ["Category", "Units"], [["Clothing", 800], ["Home", 573], ["Sports", 505], ["Electronics", 317], ["Books", 249]], 0),
    ("How many customers have never ordered?",
     "SELECT COUNT(*) AS customers\nFROM customers c\nLEFT JOIN orders o\nON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;",
     ["", "Customers"], [["Never ordered", 5]], 0),
]


def query():
    tabs, panes = [], []
    for i, (q, sql, cols, rows, dp) in enumerate(QUERIES):
        top = max(r[1] for r in rows)
        body = "".join('<tr><th scope="row">%s</th><td class="bar-cell" aria-hidden="true"><i style="--v:%.4f"></i></td><td>%s</td></tr>' % (a, v / float(top) if len(rows) > 1 else .06, format(v, ",.%df" % dp)) for a, v in rows)
        tabs.append('<button type="button" aria-pressed="%s" data-q="%d">%s</button>' % ("true" if i == 0 else "false", i, q))
        panes.append('<div class="answer" data-a="%d"%s><pre tabindex="0" aria-label="Query"><code>%s</code></pre><table><caption class="sr-only">%s</caption><thead class="sr-only"><tr><th scope="col">%s</th><td></td><th scope="col">%s</th></tr></thead><tbody>%s</tbody></table></div>'
                     % (i, "" if i == 0 else " hidden", sql, q, cols[0] or "Group", cols[1], body))
    return """<div class="demo demo-query" data-demo="query">
          <div class="asks" role="group" aria-label="Questions">%s</div>
          <div class="answers" aria-live="polite">%s</div>
          <p class="note">Sample data. These queries are prewritten; the real app asks Gemini.</p>
        </div>""" % ("".join(tabs), "".join(panes))


CONTROLS = {
    "house": """<div class="controls"><div class="row"><button class="btn small" type="button" data-do="match">Light a match</button><label class="check"><input type="checkbox" name="wifi"> Wi-Fi is down</label></div>
            <p class="say" role="status">All clear.</p><p class="note">Simulation with made-up sensor values.</p></div>""",
    "hand": '<div class="controls">%s</div>' % radios("fingers", "Raised fingers", [(str(i), str(i)) for i in range(6)], 2),
    "arm": """<div class="controls two"><label class="slide">Tilt forward <input type="range" name="pitch" min="-45" max="45" value="0"></label><label class="slide">Tilt sideways <input type="range" name="roll" min="-45" max="45" value="0"></label><button class="btn small quiet" type="button" data-do="grip">Close grip</button>
            <p class="say" role="status">Pick up the box and set it on the dashed square.</p></div>""",
}
SHELF = [
    ("house", "FireandSmokeDetectionPage.html", "SafeSense", 2023, "A fire alarm that texts you when nobody is home. I led the team, and we were finalists at the CIIA exhibition."),
    ("hand", "FaceandHanddetection.html", "Face and Hand Recognition", 2021, "A webcam counts your raised fingers and an Arduino lights the same number of LEDs."),
    ("arm", "RoboticArm.html", "Gesture-Controlled Robotic Arm", 2018, "A servo arm that mirrors your hand through a gyroscope. SP Robotics named me Maker of the Month."),
]


def tray(name, page="", title="", year="", says=""):
    """One thing on the pegboard shelf: the drawing, then a card with its controls. On the homepage the card
    also tells its story and links to the case study; on the case study itself it holds only the controls."""
    story = '<h3><a href="%s">%s</a> <span>%s</span></h3>\n            <p>%s</p>\n            ' % (page, title, year, says) if title else ""
    return """<article class="tray" data-demo="%s">%s
          <div class="tag">%s%s</div>
        </article>""" % (name, art("tray-" + name), story, CONTROLS[name])


TRAYS = "\n        ".join(tray(*t) for t in SHELF)
