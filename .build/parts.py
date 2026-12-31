# -*- coding: utf-8 -*-
"""Pieces shared by every page: head, header, footer, the bench models and the demos.
Run `node .build/bench.mjs` first; it draws everything in .build/out/."""
import base64, hashlib, json, pathlib, re
from brand import icon, mark
import phone
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "out"

ROOT = HERE.parent
RESUME = "assets/resume/Aditya_Sidham_Resume.pdf"


def digest(*paths):
    return hashlib.sha256(b"".join(p.read_bytes() for p in paths)).hexdigest()[:10]


# The cache key for the stylesheet and scripts. It comes from their contents, so nobody has to remember to change it.
V = digest(ROOT / "assets/css/style.css", *sorted((ROOT / "assets/js").glob("*.js")), ROOT / "assets/data/store.json")
SITE = "https://adityasidham.site/"


def read(name):
    t = (HERE / name).read_text(encoding="utf-8").strip()
    return re.sub(r"\{\{icon:(\w+)\}\}", lambda m: icon(m.group(1)), t)


def art(name):
    return (OUT / (name + ".svg")).read_text(encoding="utf-8")


def finish(html):
    """The last step for every page: each image address carries a key from its contents, so it can be cached for a year."""
    def key(m):
        f = ROOT / m.group(2)
        assert f.exists(), m.group(2)
        return "%s%s?v=%s" % (m.group(1), m.group(2), digest(f))
    html = re.sub(r'((?:src|srcset|href)="/?|content="https://adityasidham\.site/)(assets/img/[^"?\s]+)', key, html)
    assert "\u2014" not in html
    return html


def inline_hashes(html):
    """Hashes of the inline scripts, for the Content-Security-Policy. JSON-LD is data, so it doesn't need one."""
    found = re.findall(r"<script(?: type=\"importmap\")?>(.*?)</script>", html, re.S)
    return {"'sha256-%s'" % base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() for s in found}


def head(home=True, root=""):
    """Icons, the light or dark setting before first paint, fonts and the stylesheet. home: the header starts clear, over the dusk photo.
    root: "/" on pages that can be served from any path, like the 404.
    The last script holds the text back until both fonts are there, a second at most. If one is late or missing, the page keeps the system's fonts, so nothing moves later."""
    s = """  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="assets/img/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
  <meta name="theme-color" content="#E9EAF5">
  <script>(function(d){var l;try{l=localStorage.lights}catch(e){}l=l||(matchMedia('(prefers-color-scheme: dark)').matches?'off':'on');d.dataset.lights=l;d.classList.add('js'HOME);LIVEif(l==='off')document.querySelector('meta[name=theme-color]').content='#1D1A38'})(document.documentElement)</script>
  <link rel="preload" href="assets/fonts/special-gothic-expanded-one.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/css/style.css?v=%s">
  <script>(function(c,f){if(!f||!f.load)return;var t=setTimeout(function(){c.add('plain');c.remove('wait')},1000);c.add('wait');Promise.all(['1em "Special Gothic Expanded One"','1em "Instrument Sans"'].map(function(x){return f.load(x)})).catch(function(){c.add('plain')}).then(function(){clearTimeout(t);c.remove('wait')})})(document.documentElement.classList,document.fonts)</script>""" % V
    # live: this browser can probably fly the city, so the project scenes get their full height before anything is painted
    s = s.replace("HOME", ",'over'" if home else "").replace("LIVE", "if(window.WebGL2RenderingContext&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection||{}).saveData)d.classList.add('live');" if home else "")
    return s.replace('href="assets/', 'href="%sassets/' % root)


HEAD = head()


def imports(names):
    """An import map that gives every module the same cache key, so a deploy never mixes old and new files."""
    return '<script type="importmap">{"imports": {%s}}</script>' % ", ".join('"/assets/js/%s.js": "/assets/js/%s.js?v=%s"' % (n, n, V) for n in names)


def header(home="", work=False):
    """work: case studies are part of Work, so the menu says so."""
    links = "".join('<a href="%s#%s"%s>%s</a>' % (home, i, ' aria-current="true"' if work and i == "work" else "", t) for i, t in
                    [("work", "Work"), ("experience", "Experience"), ("recognition", "Recognition"), ("about", "About"), ("contact", "Contact")])
    return """<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="name" href="%s" aria-label="Aditya Sidham, home">%s<span>Aditya Sidham</span></a>
  <button class="lights" type="button" hidden><svg class="sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle class="core" cx="12" cy="12" r="4.3"/><path d="M12 2.3v2.3M12 19.4v2.3M2.3 12h2.3M19.4 12h2.3M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M5.1 18.9l1.6-1.6M17.3 6.7l1.6-1.6"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.6 13.4A8.6 8.6 0 1 1 10.6 3.4a6.7 6.7 0 0 0 10 10z"/><circle cx="18.6" cy="4.6" r="1.25"/></svg><span class="sr-only">Switch to dark mode</span></button>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav" hidden>Menu</button>
  <nav id="nav" aria-label="Main">%s<a href="assets/resume/Aditya_Sidham_Resume.pdf">Resume</a></nav>
</div></header>""" % (home or "#main", mark(live="h"), links)


FOOTER = """<footer class="foot"><div class="wrap">""" + mark() + """<p>© 2026 Aditya Sidham. Designed and built in Los Angeles. The models are drawings; the photos and screenshots are real.</p></div></footer>"""

# name: page, label on the bench, placard, link text
MODELS = [
    ("phone", "fitandfine", "FitandFine", "FitandFine. A label photo becomes a food entry you can check.", "See FitandFine"),
    ("figure", "fitform", "FitForm", "FitForm. A rep counts only after the full range.", "See FitForm"),
    ("terminal", "chatdb", "Chat-DB", "Chat-DB. Ask a database a question in plain English.", "See Chat-DB"),
    ("house", "safesense", "SafeSense", "SafeSense. A fire alarm that also texts you.", "See SafeSense"),
    ("hand", "face-and-hand", "Face and Hand", "Face and Hand. Raise a finger, light an LED.", "See Face and Hand"),
    ("arm", "robotic-arm", "Robotic Arm", "Robotic Arm. It copies the tilt of your hand.", "See the Robotic Arm"),
]


def bench():
    p = json.loads((OUT / "places.json").read_text())
    out = []
    for name, href, label, says, link in MODELS:
        m = p["models"][name]
        style = "--wx:%s%%;--wy:%s%%;--ww:%s%%;--px:%s%%;--py:%s%%;--pw:%s%%;--lx:%s%%;--ly:%s%%;z-index:%s" % tuple(m["wide"] + m["tall"] + m["label"] + [m["layer"]])
        out.append('<a class="model" data-model="%s" href="%s" data-says="%s" data-link="%s" style="%s">%s<b>%s</b></a>' % (name, href, says, link, style, art(name), label))
    return "--wide:%s;--tall:%s" % (p["wide"], p["tall"]), art("bench-wide") + art("bench-tall"), "\n        ".join(out)


def radios(name, legend, options, checked=0):
    return '<fieldset class="seg%s"><legend>%s</legend>%s</fieldset>' % (" six" if len(options) == 6 else "", legend, "".join(
        '<label><input type="radio" name="%s" value="%s"%s><span>%s</span></label>' % (name, v, " checked" if i == checked else "", t) for i, (v, t) in enumerate(options)))


# data-wide: the longest words a button will ever say. The style sheet keeps room for them, so the page stays still when the words change.
AGAIN = '<button class="again" type="button" data-do="again" data-wide="Play the demo">%s%s<span>Play the demo</span></button>' % (icon("play"), icon("pause"))
PHONE, PHONE_TABS = phone.phone(radios), phone.tabs() + AGAIN

# What a recruiter needs first, in the order they should read it: drawing, page, name, problem, role, status, result, what it measures.
PICKS = [
    ("phone", "fitandfine", "FitandFine", "Logging meals by hand is slow, and a fixed calorie target goes stale. This iPhone app reads the label for you and moves the target with your weight.",
     "Solo: design, iOS, backend and AI", "In development. No public build yet.", "Under 500 ms", "from barcode scan to food card, in my own testing"),
    ("figure", "fitform", "FitForm", "A rep counter tells you how many, not how well. This turns your webcam into a 3D coach that counts only full reps, shows you what to fix and talks you through it.",
     "Rebuilt on my own in 2026 with AI coding tools. The 2024 prototype was a team of four.", "Live and free to use. Patent application published in India, January 2025.", "83%", "of squat sets counted right within one rep, on videos it had never seen (15 of 18)"),
    ("terminal", "chatdb", "Chat-DB", "Plenty of people know what they want to ask a database but not how to write the query. This writes it and shows it beside the answer.",
     "Led a team of four at USC", "Finished graduate project, May 2025", "138 of 150", "labeled questions answered correctly in our tests"),
    ("rota", "scheduling-portal", "USC scheduling portal", "Scheduling 40+ student associates took three hours a week and still double-booked people. This checks every shift as it's picked.",
     "Student Supervisor. I built it.", "Internal tool for USC's Ronald Tutor Campus Center", "3 hours to 1", "of scheduling work a week, and double bookings from 8 a week to 2"),
]


TRY = {k: '<a href="#%s">%sTry it on this page</a>' % (to, icon("play")) for k, to in (("fitandfine", "demos"), ("fitform", "fitform-demo"), ("chatdb", "chatdb-demo"))}


def marks():
    names = [(href, name) for _, href, name, *_ in PICKS]
    return "".join('<a href="#scene-%s">%s</a>' % (h, "Scheduling portal" if h == "scheduling-portal" else n) for h, n in names) + '<a href="#table">The workbench</a>'


def picks():
    return "\n          ".join("""<li class="pick" id="scene-%s"><div class="pick-in"><div class="pick-top"><h3><a href="%s">%s</a></h3>%s</div>
          <p class="pick-why">%s</p>
          <dl class="facts"><div><dt>Role</dt><dd>%s</dd></div><div><dt>Status</dt><dd>%s</dd></div></dl>
          <p class="pick-n"><b>%s</b> %s</p>
          <p class="pick-go"><a href="%s" aria-label="Read the case study: %s">%sRead the case study</a>%s</p></div></li>""" % (href, href, name, art(model), why, role, status, n, what, href, name, icon("book"), TRY.get(href, ""))
        for model, href, name, why, role, status, n, what in PICKS)

# FitForm is live, so its demo is the app itself. It starts as a picture: nothing is asked of the app's address until somebody presses play.
# The button is a link, so on a phone, and without JavaScript, it opens the app. CAMERA opens it to train with your own camera.
FITFORM = "https://adityasidham.github.io/FitformAPP/"
APP = """<div class="app" data-demo="app" id="fitform-demo">
          <div class="app-screen">
            <picture><source media="(max-width: 760px)" srcset="assets/img/case/fitform-app-tall.avif" type="image/avif"><source media="(max-width: 760px)" srcset="assets/img/case/fitform-app-tall.jpg"><source srcset="assets/img/case/fitform-app.avif" type="image/avif"><img src="assets/img/case/fitform-app.jpg" width="1600" height="900" loading="lazy" alt="A 3D athlete at the bottom of a squat with red legs, because his knees cave in. Next to him, a blue body does the same squat the right way."></picture>
            <a class="app-play" href="%s?demo" data-play><span class="app-go">%s<b>Play the demo</b></span><small>The real app. No camera needed.</small></a>
          </div>
          <div class="app-bar"><p role="status">Nothing loads until you press play. Then it's about 7 MB from FitForm's own site.</p><button class="btn small quiet" type="button" data-do="stop" hidden>%s<span>Stop</span></button></div>
        </div>""" % (FITFORM, icon("play"), icon("stop"))
CAMERA = '<a class="try-cam" href="%s">%s<span><b>Train with your camera</b><small>Opens FitForm. Your video stays on your device.</small></span></a>' % (FITFORM, icon("camera"))

# The 2024 prototype's rules on a wooden figure. It stands in the FitForm case study, where the story starts.
REPS = """<div class="demo demo-reps" data-demo="reps">
          <div class="stage">%s</div>
          <div class="reps-side">
            %s
            <dl class="read-big"><div><dt>Reps</dt><dd data-out="reps">0</dd></div><div><dt data-out="joint">Elbow</dt><dd data-out="angle">172°</dd></div></dl>
            <label class="slide">Move the arm <input type="range" min="20" max="175" value="172"></label>
            <p class="say" role="status">Drag the wrist or use the slider.</p>%s
          </div>
          <p class="note">These are the angles from the original Python code.</p>
        </div>""" % (art("figure-demo"), radios("exercise", "Exercise", [("curl", "Curl"), ("press", "Press"), ("squat", "Squat")]), AGAIN.replace("Play the demo", "Show me a curl"))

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
    return """<div class="demo demo-query" data-demo="query" id="chatdb-demo">
          <div class="asks" role="group" aria-label="Questions">%s%s</div>
          <div class="answers" aria-live="polite">%s</div>
          <p class="note">Sample data. These queries are prewritten; the real app asks Gemini.</p>
        </div>""" % ("".join(tabs), AGAIN, "".join(panes))


# The scheduling demo. Made-up people and shifts; the rule is rules.js, the same one the tests cover.
WHO = {"Maya": [("Mon", 8, 18), ("Tue", 12, 20), ("Thu", 8, 14)], "Jordan": [("Mon", 11, 20), ("Tue", 8, 16), ("Thu", 8, 20)], "Sam": [("Mon", 8, 13), ("Tue", 8, 20), ("Thu", 12, 20)]}
SHIFTS = [("Mon", 9, 12), ("Mon", 11, 14), ("Mon", 12, 15), ("Tue", 10, 14), ("Tue", 14, 18), ("Tue", 17, 20), ("Thu", 8, 12), ("Thu", 12, 16), ("Thu", 15, 19)]


def shifts():
    at = lambda h: "%d%s" % (h % 12 or 12, "am" if h < 12 else "pm")
    days = "".join('<div class="rota-day"><h3>%s</h3>%s</div>' % ({"Mon": "Monday", "Tue": "Tuesday", "Thu": "Thursday"}[d], "".join(
        '<button type="button" data-shift="%s %d %d" aria-pressed="false">%s to %s</button>' % (d, a, b, at(a), at(b)) for x, a, b in SHIFTS if x == d)) for d in ("Mon", "Tue", "Thu"))
    who = {n: [dict(day=d, **{"from": a, "to": b}) for d, a, b in v] for n, v in WHO.items()}
    free = ", ".join("%s %s to %s" % (d, at(a), at(b)) for d, a, b in next(iter(WHO.values())))  # what the script writes first, so the page doesn't grow when it arrives
    return """<div class="demo demo-rota" data-demo="shifts">
          <script type="application/json">%s</script>
          <div class="rota-top">%s<dl class="read-big"><div><dt>Hours this week</dt><dd data-out="hours">0</dd></div><div><dt>Shifts</dt><dd data-out="count">0</dd></div></dl></div>
          <p class="rota-free">Available <b data-out="free">%s</b></p>
          <div class="shift-grid" role="group" aria-label="Open shifts">%s</div>
          <p class="say" role="status">Pick a shift.</p>
          <div class="row"><label class="check"><input type="checkbox" name="touching"> Break the rule: treat touching shifts as overlapping</label>%s</div>
          <p class="note">Made-up names and shifts, checked by the rule described below. The real portal is internal.</p>
        </div>""" % (json.dumps(who, separators=(",", ":")), radios("who", "Scheduling", [(n, n) for n in WHO]), free, days, AGAIN)


CONTROLS = {
    "house": """<div class="controls"><div class="row"><button class="btn small" type="button" data-do="match" data-wide="Light a match"><span>Light a match</span></button><label class="check"><input type="checkbox" name="wifi"> Wi-Fi is down</label>""" + AGAIN + """</div>
            <p class="say" role="status">All clear.</p><p class="note">Simulation with made-up sensor values.</p></div>""",
    "hand": '<div class="controls">%s</div>' % radios("fingers", "Raised fingers", [(str(i), str(i)) for i in range(6)], 2) .replace("</fieldset>", "</fieldset>" + AGAIN),
    "arm": """<div class="controls two"><label class="slide">Tilt forward <input type="range" name="pitch" min="-45" max="45" value="0"></label><label class="slide">Tilt sideways <input type="range" name="roll" min="-45" max="45" value="0"></label><button class="btn small quiet" type="button" data-do="grip">Close grip</button>""" + AGAIN + """
            <p class="say" role="status">Pick up the box and set it on the dashed square.</p></div>""",
}
SHELF = [
    ("house", "safesense", "SafeSense", 2023, "A fire alarm that texts you when nobody is home. I led the team, and we were finalists at the CIIA exhibition."),
    ("hand", "face-and-hand", "Face and Hand Recognition", 2021, "A webcam counts your raised fingers and an Arduino lights the same number of LEDs."),
    ("arm", "robotic-arm", "Gesture-Controlled Robotic Arm", 2018, "A servo arm that mirrors your hand through a gyroscope. SP Robotics named me Maker of the Month."),
]


def tray(name, page="", title="", year="", says=""):
    """One thing on the pegboard shelf: the drawing, then a card with its controls. On the homepage the card
    also tells its story and links to the case study; on the case study itself it holds only the controls."""
    story = '<h3><a href="%s">%s</a> <span>%s</span></h3>\n            <p>%s</p>\n            ' % (page, title, year, says) if title else ""
    return """<article class="tray" data-demo="%s">%s
          <div class="tag">%s%s</div>
        </article>""" % (name, art("tray-" + name), story, CONTROLS[name])


TRAYS = "\n        ".join(tray(*t) for t in SHELF)
