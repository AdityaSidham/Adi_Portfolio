# -*- coding: utf-8 -*-
"""FitandFine's phone: the app's four screens rebuilt in HTML, so they can move. Sample data."""

BARS = list(zip("FSSMTWT", (1850, 2100, 1920, 1780, 2050, 1890, 990)))  # the last one is today
MEALS = [("Breakfast", "Oats with banana", 320, 10, 58, 5), ("Lunch", "Chicken rice bowl", 540, 42, 62, 14), ("Snack", "Greek yogurt", 130, 17, 9, 3)]
assert sum(m[2] for m in MEALS) == 990
TABS = [("home", "Dashboard", "Calories, macros, streak"), ("log", "Food log", "Scan food, log by meal"), ("coach", "FitCoach", "Four AI features on Gemini"), ("stats", "Analytics", "Trend and macro split")]
NAV = {"home": "M4 20V11M10 20V5M16 20v-7M21 20H3", "log": "M7 3v7a2 2 0 0 0 4 0V3M9 12v9M16 21V3c-2 1-3 4-3 8h3", "coach": "M4 5h16v11H11l-4 4v-4H4z", "stats": "M3 4v16h18M6 15l4-5 4 3 6-7"}


def macro(key, name, goal, now):
    return '<div class="m m-%s"><span>%s</span><span><b data-n="%s">%d</b><b>g</b> / %dg</span><i><i style="--v:%.3f" data-bar="%s" data-goal="%d"></i></i></div>' % (key, name, key, now, goal, now / goal, key, goal)


def phone(radios):
    meals = "".join('<li><h4>%s</h4><p><span>%s</span><b>%d kcal</b></p><small>P %d, C %d, F %d</small></li>' % m for m in MEALS)
    days = "".join('<li class="%s">%s</li>' % ("on" if i < 6 else "now", d) for i, d in enumerate("FSSMTWT"))
    bars = "".join('<li><i style="--v:%.3f;--d:%dms"></i>%s</li>' % (v / 2400, i * 60, d) for i, (d, v) in enumerate(BARS))
    sheet = """<div class="sheet-s" inert>
              <div class="cam-v" data-state="ready">%s<span class="aim" aria-hidden="true"><i></i><i></i><i></i><i></i></span><i class="sweep" aria-hidden="true"></i><p class="found"><b>Apple</b> about 182 g</p></div>
              <button type="button" class="app-btn" data-do="read">Read the nutrition values</button>
              <div class="facts"><p class="facts-h"><b>Apple, raw, with skin</b><span>1 medium (182 g)</span></p>
                <dl><div class="kcal"><dt>Calories</dt><dd data-f="kcal"></dd></div><div><dt>Carbs</dt><dd data-f="c"></dd></div><div><dt>Protein</dt><dd data-f="p"></dd></div><div><dt>Fat</dt><dd data-f="f"></dd></div><div><dt>Fiber</dt><dd data-f="fib"></dd></div><div><dt>Sugar</dt><dd data-f="sug"></dd></div></dl>
                <p class="src">Values from USDA FoodData Central</p></div>
              <div class="sheet-go"><button type="button" class="app-btn" data-do="add" disabled>Log it</button><button type="button" class="app-btn plain" data-do="close">Cancel</button></div>
            </div>""" % apple()
    views = {
        "home": """<p class="v-title">Dashboard</p><p class="hello"><b>Good evening</b>Thursday</p>
              <div class="c ring-c"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="ring-v" cx="50" cy="50" r="42" pathLength="100" data-ring style="--v:.495"/></svg><p><b data-n="kcal">990</b>kcal</p></div>
                <dl><div><dt>Consumed</dt><dd><span data-n="kcal">990</span> kcal</dd></div><div><dt>Goal</dt><dd>2,000 kcal</dd></div><div><dt>Remaining</dt><dd><span data-n="left">1,010</span> kcal</dd></div></dl></div>
              <div class="c">%s</div><div class="c streak"><p><b>6</b> day streak</p><ol>%s</ol></div>""" % (macro("p", "Protein", 175, 69) + macro("c", "Carbs", 225, 129) + macro("f", "Fat", 44, 22), days),
        "log": """<p class="v-title">Food log</p><button type="button" class="app-btn scan-b" data-do="open">Scan your food</button><ul class="meals c">%s</ul><p class="day"><b><span data-n="kcal">990</span> kcal</b> of 2,000</p>%s""" % (meals, sheet),
        "coach": """<p class="v-title">FitCoach</p><div class="chat"><p class="me" data-q-out>Am I getting enough protein?</p><p class="ai" data-a-out>Not yet. You've had 69 of 175 g today. A chicken and lentil bowl would add about 50 g.</p></div>
              <div class="chips"><button type="button" data-ask="0">Enough protein?</button><button type="button" data-ask="1">How was my week?</button><button type="button" data-ask="2">What's for dinner?</button></div>""",
        "stats": """<p class="v-title">Analytics</p><div class="c avg"><p>Daily average, last 6 days</p><b><span data-up="1932">1,932</span> kcal</b></div>
              <div class="c"><p class="chart-t">Calories, with today last</p><ol class="chart" style="--goal:%.3f">%s</ol></div><div class="c split"><p class="chart-t">Macro split, last 6 days</p><i style="--s:32"></i><i style="--s:48"></i><i style="--s:20"></i><dl><div><dt>Protein</dt><dd>32%%</dd></div><div><dt>Carbs</dt><dd>48%%</dd></div><div><dt>Fat</dt><dd>20%%</dd></div></dl></div>""" % (2000 / 2400, bars),
    }
    panes = "".join('<div class="view%s" id="ff-%s" role="tabpanel" aria-labelledby="ff-t-%s"%s>%s</div>' % (" is-on" if k == "home" else "", k, k, "" if k == "home" else " inert", views[k]) for k, _, _ in TABS)
    nav = "".join('<span data-go="%s"%s><svg viewBox="0 0 24 24"><path d="%s"/></svg></span>' % (k, ' class="is-on"' if k == "home" else "", NAV[k]) for k, _, _ in TABS)
    return '<div class="phone-x"><div class="glass-x"><div class="bar-x" aria-hidden="true"><b>6:40</b><i></i><span><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="21" height="11" rx="3"/><rect class="full" x="2.5" y="2.5" width="17" height="7" rx="1.5"/><path d="M24 4v4"/></svg></span></div><div class="views">%s</div><div class="nav-x" aria-hidden="true">%s</div></div></div>' % (panes, nav)


def tabs():
    return '<div class="tabs-x" role="tablist" aria-label="FitandFine screens">%s</div>' % "".join(
        '<button type="button" role="tab" id="ff-t-%s" aria-controls="ff-%s" aria-selected="%s"%s data-go="%s"><b>%s</b><span>%s</span></button>' % (k, k, "true" if k == "home" else "false", "" if k == "home" else ' tabindex="-1"', k, t, s) for k, t, s in TABS)


APPLE = "M165 84C150 66 112 61 95 82C77 104 79 152 98 179C112 200 134 211 150 205C158 202 172 202 180 205C196 211 219 200 233 179C251 152 253 104 235 82C218 61 180 66 165 84Z"


def apple():
    """An apple on a wooden table, drawn flat: no photo, no filters."""
    pts = "".join('<circle cx="%d" cy="%d" r="3" style="--i:%d"/>' % (x, y, i) for i, (x, y) in enumerate([(165, 84), (128, 66), (95, 82), (82, 118), (86, 158), (106, 191), (148, 205), (182, 205), (224, 191), (244, 158), (248, 118), (235, 82), (202, 66)]))
    return ('<svg class="apple-s" viewBox="0 0 330 250" aria-label="An apple on a wooden table" role="img"><defs>'
      '<linearGradient id="ap-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9DCCB"/><stop offset="1" stop-color="#C9B49C"/></linearGradient>'
      '<radialGradient id="ap-sun" cx=".22" cy=".1" r=".6"><stop offset="0" stop-color="#FFF6E6" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6E6" stop-opacity="0"/></radialGradient>'
      '<linearGradient id="ap-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B07A48"/><stop offset=".55" stop-color="#94603A"/><stop offset="1" stop-color="#6E4428"/></linearGradient>'
      '<radialGradient id="ap-shade" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2B1408" stop-opacity=".62"/><stop offset=".6" stop-color="#2B1408" stop-opacity=".22"/><stop offset="1" stop-color="#2B1408" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="ap-skin" cx=".38" cy=".36" r=".72"><stop offset="0" stop-color="#F0434A"/><stop offset=".42" stop-color="#C81D2A"/><stop offset=".78" stop-color="#8F101E"/><stop offset="1" stop-color="#5A0914"/></radialGradient>'
      '<radialGradient id="ap-blush" cx=".74" cy=".72" r=".46"><stop offset="0" stop-color="#F2B748" stop-opacity=".62"/><stop offset="1" stop-color="#F2B748" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="ap-pit" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3A0610" stop-opacity=".9"/><stop offset="1" stop-color="#3A0610" stop-opacity="0"/></radialGradient>'
      '<radialGradient id="ap-shine" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF" stop-opacity=".85"/><stop offset=".5" stop-color="#FFF" stop-opacity=".25"/><stop offset="1" stop-color="#FFF" stop-opacity="0"/></radialGradient>'
      '<linearGradient id="ap-foot" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#3A0610" stop-opacity="0"/><stop offset="1" stop-color="#3A0610" stop-opacity=".5"/></linearGradient>'
      '<linearGradient id="ap-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8CC64A"/><stop offset="1" stop-color="#3D7420"/></linearGradient>'
      '<clipPath id="ap-clip"><path d="' + APPLE + '"/></clipPath></defs>'
      '<rect width="330" height="128" fill="url(#ap-wall)"/><rect width="330" height="128" fill="url(#ap-sun)"/>'
      '<path d="M0 124h330v126H0z" fill="url(#ap-wood)"/><path d="M0 124h330" stroke="#D9A574" stroke-width="2"/>'
      '<g fill="none" stroke="#5A3520" stroke-opacity=".28" stroke-width="1.2"><path d="M-20 150C80 144 200 152 350 146"/><path d="M-20 171C90 166 210 176 350 168"/><path d="M-20 197C70 190 230 204 350 194"/><path d="M-20 226C110 218 200 232 350 222"/><path d="M40 138c30 3 60 1 90-2" stroke-opacity=".18"/><path d="M210 186c30 4 60 3 100-1" stroke-opacity=".18"/></g>'
      '<ellipse cx="170" cy="207" rx="84" ry="13" fill="url(#ap-shade)"/><ellipse cx="166" cy="205" rx="44" ry="6" fill="#2B1408" opacity=".45"/>'
      '<path d="' + APPLE + '" fill="url(#ap-skin)"/>'
      '<g clip-path="url(#ap-clip)"><rect x="80" y="60" width="180" height="155" fill="url(#ap-blush)"/>'
      '<g fill="none" stroke="#F5C25A" stroke-linecap="round"><path d="M150 88C128 112 122 160 136 200" stroke-opacity=".16" stroke-width="3"/><path d="M178 88C196 116 206 160 196 202" stroke-opacity=".18" stroke-width="2.5"/><path d="M140 86C112 104 104 150 116 192" stroke-opacity=".12" stroke-width="2"/><path d="M190 86C222 104 232 150 220 190" stroke-opacity=".15" stroke-width="3"/><path d="M164 92C160 130 160 170 164 204" stroke-opacity=".1" stroke-width="2"/></g>'
      '<g fill="#F9DDA6" opacity=".5">' + '<circle cx="166.1" cy="146.7" r="1.1"/><circle cx="167.7" cy="140.9" r="0.9"/><circle cx="132.9" cy="141.3" r="0.9"/><circle cx="147.6" cy="94.2" r="1.0"/><circle cx="191.1" cy="152.9" r="0.7"/><circle cx="167.5" cy="133.3" r="1.1"/><circle cx="174.4" cy="155.7" r="0.9"/><circle cx="192.1" cy="135.2" r="0.8"/><circle cx="214.2" cy="163.3" r="0.8"/><circle cx="138.5" cy="116.4" r="0.6"/><circle cx="205.0" cy="128.8" r="1.1"/><circle cx="157.9" cy="191.3" r="1.1"/><circle cx="222.9" cy="136.6" r="1.1"/><circle cx="159.3" cy="92.2" r="0.9"/><circle cx="206.5" cy="114.2" r="0.6"/><circle cx="204.0" cy="97.2" r="0.7"/><circle cx="208.8" cy="103.9" r="0.9"/><circle cx="165.5" cy="105.4" r="1.0"/><circle cx="126.2" cy="156.1" r="0.7"/><circle cx="162.2" cy="107.8" r="0.7"/><circle cx="147.7" cy="183.1" r="0.7"/><circle cx="158.9" cy="179.7" r="1.0"/><circle cx="136.4" cy="112.9" r="1.0"/><circle cx="150.8" cy="117.2" r="0.6"/><circle cx="121.2" cy="149.3" r="0.7"/><circle cx="184.6" cy="125.6" r="0.8"/><circle cx="228.9" cy="138.2" r="0.9"/><circle cx="211.4" cy="111.9" r="0.7"/><circle cx="219.4" cy="151.6" r="0.8"/><circle cx="197.4" cy="112.8" r="1.1"/><circle cx="184.0" cy="116.9" r="0.7"/><circle cx="138.3" cy="146.6" r="1.1"/><circle cx="186.2" cy="115.4" r="1.1"/><circle cx="143.4" cy="133.9" r="0.6"/>' + '</g>'
      '<rect x="80" y="60" width="180" height="155" fill="url(#ap-foot)"/><ellipse cx="166" cy="84" rx="30" ry="13" fill="url(#ap-pit)"/>'
      '<path d="M233 100C246 124 246 158 230 182" fill="none" stroke="#FFD9C0" stroke-opacity=".28" stroke-width="3"/></g>'
      '<ellipse cx="124" cy="108" rx="17" ry="27" transform="rotate(-24 124 108)" fill="url(#ap-shine)"/><ellipse cx="118" cy="100" rx="4.5" ry="8" transform="rotate(-24 118 100)" fill="#FFF" opacity=".75"/>'
      '<path d="M166 88C166 74 168 62 174 52" fill="none" stroke="#4E321B" stroke-width="5" stroke-linecap="round"/><path d="M168 82C168 72 170 63 174 55" fill="none" stroke="#8A6640" stroke-width="1.4" stroke-linecap="round"/>'
      '<path d="M172 62C186 42 210 36 224 42C212 57 192 66 172 62Z" fill="url(#ap-leaf)"/><path d="M174 61C190 54 206 47 221 43" fill="none" stroke="#B8E07A" stroke-opacity=".7" stroke-width="1.2"/>'
      '</svg><svg class="trace" viewBox="0 0 330 250" aria-hidden="true"><path d="' + APPLE + '" pathLength="100"/><g>' + pts + '</g></svg>')
