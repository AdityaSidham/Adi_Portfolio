# -*- coding: utf-8 -*-
"""FitandFine's phone: the app's four screens rebuilt in HTML, so they can move. Sample data."""

BARS = list(zip("FSSMTWT", (1850, 2100, 1920, 1780, 2050, 1890, 990)))  # the last one is today
MEALS = [("Breakfast", "Oats with banana", 320, 10, 58, 5), ("Lunch", "Chicken rice bowl", 540, 42, 62, 14), ("Snack", "Greek yogurt", 130, 17, 9, 3)]
assert sum(m[2] for m in MEALS) == 990
TABS = [("home", "Dashboard", "Calories, macros, streak"), ("log", "Food log", "Scan a label, log by meal"), ("coach", "FitCoach", "Four AI features on Gemini"), ("stats", "Analytics", "Trend and macro split")]
NAV = {"home": "M4 20V11M10 20V5M16 20v-7M21 20H3", "log": "M7 3v7a2 2 0 0 0 4 0V3M9 12v9M16 21V3c-2 1-3 4-3 8h3", "coach": "M4 5h16v11H11l-4 4v-4H4z", "stats": "M3 4v16h18M6 15l4-5 4 3 6-7"}


def macro(key, name, goal, now):
    return '<div class="m m-%s"><span>%s</span><span><b data-n="%s">%d</b><b>g</b> / %dg</span><i><i style="--v:%.3f" data-bar="%s" data-goal="%d"></i></i></div>' % (key, name, key, now, goal, now / goal, key, goal)


def phone(radios):
    meals = "".join('<li><h4>%s</h4><p><span>%s</span><b>%d kcal</b></p><small>P %d, C %d, F %d</small></li>' % m for m in MEALS)
    days = "".join('<li class="%s">%s</li>' % ("on" if i < 6 else "now", d) for i, d in enumerate("FSSMTWT"))
    bars = "".join('<li><i style="--v:%.3f;--d:%dms"></i>%s</li>' % (v / 2400, i * 60, d) for i, (d, v) in enumerate(BARS))
    sheet = """<div class="sheet-s" inert>
              <div class="photo" data-photo="clear"><div class="nutri"><b class="nutri-h">Nutrition Facts</b><p>Lentil soup, 1 cup (245 g)</p><dl><div class="cal"><dt>Calories</dt><dd>180</dd></div><div><dt>Protein</dt><dd>9 g</dd></div><div><dt>Carbs</dt><dd>26 g</dd></div><div><dt>Fat</dt><dd>4 g</dd></div></dl></div><i class="sweep"></i></div>
              %s
              <p class="score"><b>Hold steady</b><i><i></i></i></p>
              <div class="read-fields"><label>kcal <input name="kcal" inputmode="numeric" maxlength="4"></label><label>Protein <input name="p" inputmode="numeric" maxlength="3"></label><label>Carbs <input name="c" inputmode="numeric" maxlength="3"></label><label>Fat <input name="f" inputmode="numeric" maxlength="3"></label></div>
              <div class="sheet-go"><button type="button" class="app-btn" data-do="add" disabled>Log it</button><button type="button" class="app-btn plain" data-do="close">Cancel</button></div>
            </div>""" % radios("photo", "Photo", [("clear", "Clear"), ("blur", "Blurry"), ("dark", "Dark")])
    views = {
        "home": """<p class="v-title">Dashboard</p><p class="hello"><b>Good evening</b>Thursday</p>
              <div class="c ring-c"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="ring-v" cx="50" cy="50" r="42" pathLength="100" data-ring style="--v:.495"/></svg><p><b data-n="kcal">990</b>kcal</p></div>
                <dl><div><dt>Consumed</dt><dd><span data-n="kcal">990</span> kcal</dd></div><div><dt>Goal</dt><dd>2,000 kcal</dd></div><div><dt>Remaining</dt><dd><span data-n="left">1,010</span> kcal</dd></div></dl></div>
              <div class="c">%s</div><div class="c streak"><p><b>6</b> day streak</p><ol>%s</ol></div>""" % (macro("p", "Protein", 175, 69) + macro("c", "Carbs", 225, 129) + macro("f", "Fat", 44, 22), days),
        "log": """<p class="v-title">Food log</p><button type="button" class="app-btn scan-b" data-do="open">Scan a label</button><ul class="meals c">%s</ul><p class="day"><b><span data-n="kcal">990</span> kcal</b> of 2,000</p>%s""" % (meals, sheet),
        "coach": """<p class="v-title">FitCoach</p><div class="chat"><p class="me" data-q-out>Am I getting enough protein?</p><p class="ai" data-a-out>Not yet. You've had 69 of 175 g today. A lentil and chicken dinner would add about 50 g.</p></div>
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
