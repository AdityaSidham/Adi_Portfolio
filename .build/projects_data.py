# -*- coding: utf-8 -*-
"""Case-study content, one dict per page, in the order the pages link to each other.
flow: the system diagram, left to right. A list inside it is a fork: the branches run side by side.
story: one decision, one failure and one result, for the four projects that lead the homepage.
Numbers that only exist on the resume carry a note that says where they came from. Counts nobody has published
live in metrics.json as null, and the page says so instead of guessing."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
M = json.loads((HERE / "metrics.json").read_text())
SIM = json.loads((HERE / "bench/reps.json").read_text())
REPO = "https://github.com/AdityaSidham/Adi_Portfolio/blob/main/.build/bench/reps.mjs"
n = lambda v: format(v, ",")


def table(caption, head, rows, num=()):
    """A small table. num: columns that hold numbers, set to the right."""
    c = lambda i: ' class="num"' if i in num else ""
    return '<div class="cs-table" tabindex="0" role="region" aria-label="%s"><table><caption>%s</caption><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (caption, caption,
        "".join('<th scope="col"%s>%s</th>' % (c(i), h) for i, h in enumerate(head)),
        "".join("<tr>%s</tr>" % "".join('<th scope="row">%s</th>' % v if i == 0 else "<td%s>%s</td>" % (c(i), v) for i, v in enumerate(r)) for r in rows))


def code(label, text):
    return '<figure class="cs-code"><figcaption>%s</figcaption><pre tabindex="0" aria-label="%s"><code>%s</code></pre></figure>' % (label, label, text.replace("&", "&amp;").replace("<", "&lt;"))


def label_result():
    m = M["fitandfine_labels"]
    if not m["fields_scored"]:
        return "Over 85%", "My own testing. The number of labels and the score for each field aren't published yet, so treat this as an estimate."
    return "%d of %d (%.0f%%)" % (m["fields_correct"], m["fields_scored"], 100 * m["fields_correct"] / m["fields_scored"]), "%d labels, scored field by field against the printed values." % m["labels"]


def clip_result():
    m = M["fitform_clips"]
    if m["baseline_false_counts"] is None:
        return "30% fewer", "%d webcam clips our team annotated by hand. The baseline and the raw false counts aren't published yet, so the simulation above is the part you can check." % m["clips"]
    return "%d down to %d" % (m["baseline_false_counts"], m["fitform_false_counts"]), "%d clips our team annotated by hand, %s true reps, against %s." % (m["clips"], m["true_reps"], m["baseline"])


LABEL_SVG = '<svg viewBox="0 0 120 92" aria-hidden="true"><rect x="1" y="1" width="118" height="90" fill="#FFF" stroke="#1C2046" stroke-width="2"/><g fill="#1C2046" font-weight="700"><text x="7" y="16" font-size="11.500">Nutrition Facts</text><path d="M7 21h106v4H7zM7 47h106v2H7z"/><text x="7" y="42" font-size="12">Calories</text><text x="113" y="42" font-size="15" text-anchor="end">230</text><g font-size="8.500"><text x="7" y="60">Total fat 8 g</text><text x="7" y="72">Total carb 37 g</text><text x="7" y="84">Protein 3 g</text></g></g></svg>'

PAGES = [
    dict(
        file="fitandfine.html", model="phone", og="fitandfine", demo="phone", name="FitandFine",
        title="FitandFine",
        desc="FitandFine is a native iOS nutrition app I built alone: barcode and label scanning, Apple Health data, a FastAPI backend and four AI features built on Gemini.",
        h1="FitandFine: a nutrition app that adjusts to what you eat",
        lede="Photograph a nutrition label and the app turns it into a food entry you can check, then uses your week of logs to suggest what to change.",
        facts=[("Role", "Solo build: design, iOS, backend and AI"), ("When", "April 2026 to now"), ("Status", "In development. No public build yet, so no users to report."),
               ("Built with", "SwiftUI, SwiftData, HealthKit, FastAPI, PostgreSQL, Redis, Gemini, Docker")],
        code="https://github.com/AdityaSidham/FitandFine",
        try_text="This phone runs the app's four screens with sample data. Scan the apple and log it, watch the day add up, or ask the coach a question.",
        try_note="The apple scan is a demo with USDA's values for one medium apple. The app itself reads labels and barcodes.",
        why_title="The problem",
        why=["Most nutrition apps are good at recording what you ate. They're less useful when your routine changes, when the first calorie estimate turns out to be wrong, or when logging takes so long that you stop.",
             "I wanted logging to stay fast and the log to be good for something. FitandFine reads labels and barcodes, pulls steps, active calories and sleep from Apple Health, and compares your plan with what actually happened. When it thinks your target should move, it explains why and waits for you to agree."],
        flow=[("Photo", "You photograph a label. The app sends it to the FastAPI backend.", LABEL_SVG),
              ("Gemini", "Returns up to 14 fields as JSON.", "<code>calories: 230<br>protein_g: 3<br>carbs_g: 37<br>fat_g: 8</code>"),
              ("Confidence", "One score for the whole photo, from the model.", "<b>0.84</b> Review"),
              ("You check it", "Every scan opens as an editable form. Nothing is saved until you tap Add to Log.", "Under 90, the app asks you to review the numbers."),
              ("Food log", "Saved in PostgreSQL and counted toward your day.", "<b>230 kcal</b> P 3, C 37, F 8")],
        flow_caption="One label on its way to your food log. The values are an example, in the app's own format.",
        decisions=[("Make the common action fast", "A barcode checks the Redis cache first, then the app's own database, then Open Food Facts and USDA's FoodData Central. SwiftData keeps foods you've logged before available offline."),
                   ("Ask before changing anything", "The AI features can explain a week, suggest a meal or propose a new calorie target. None of them changes a goal until you confirm it."),
                   ("One slow call can't hold up the rest", "The label read runs in its own thread, so the server keeps answering other requests while Gemini works. A slow read never blocks a barcode lookup or a log entry."),
                   ("Fit the target to what happens", "The app compares four weeks of weight and calories with your plan, then proposes a new target instead of keeping the formula it started from.")],
        story=dict(
            decision=("The decision: ask for a review under 90%", [
                "The prompt tells Gemini what each score means, so the number describes the photo. I put the line at 90 because that's where the scale stops saying the label is clear.",
                table("What each score means", ["Score", "The photo", "What the app does"], [["90 and up", "Clear, well-lit label", "Shows the form, marked high confidence"], ["70 to 89", "Partly hidden or slightly blurred", "Asks you to review the numbers"], ["Under 70", "Dark, cropped or barely readable", "Asks you to verify every field"]]),
                "The score is the model's own opinion of one photo. It isn't a measured accuracy, which is why even a high score opens an editable form instead of saving on its own."]),
            failure=("How it can fail: a clear photo, the wrong column", [
                "Some labels print two columns, one for a serving and one for the whole pack. Read the wrong one and every value doubles.",
                table("A constructed example: two servings in a pack", ["Field", "Per serving", "What was read"], [["Calories", "230", "460"], ["Fat", "8 g", "16 g"], ["Carbs", "37 g", "74 g"], ["Protein", "3 g", "6 g"]], num=(1, 2)),
                "The photo is sharp, so the score is high. The calories still match the macros, so a sanity check passes too. Only a person who knows they ate half the pack will catch it, and that's the reason for the form."]),
            result=("The result: what's measured, and how", [
                table("FitandFine results", ["What", "Result", "How I know"], [["Barcode to food card", "Under 500 ms", "My own testing."], ["Label fields read correctly", *label_result()], ["People using it", "None yet", "It isn't released."]])])),
        extra=("Four AI features, each with one job", [
            ("Label reader", "Gemini reads the label photo and returns the nutrition fields with one confidence score. A low score asks you to check the numbers."),
            ("Diet analysis", "Reads a seven-day summary of your logs, weight direction and goals, then lists adherence patterns, macro gaps and meal-timing issues, most important first."),
            ("Meal suggestions", "Uses your remaining macros, restrictions, allergies and budget to suggest meals that fit what's left of your day."),
            ("Progress check", "Compares four weeks of weight and calorie adherence and tries to tell an inconsistent month from a real plateau before it proposes a change.")],
            "Each feature has its own context and its own output format, so I can test each one on its own. All four run on Gemini."),
        photos_title="Screenshots",
        photos=[("fitandfine-foodlog.jpg", 440, 1022, "FitandFine food log with breakfast, lunch, dinner and snack, each with its calories", "The food log, grouped by meal"),
                ("fitandfine-coach.jpg", 440, 1022, "FitCoach answering a question about protein with numbers from the user's logs", "The coach, answering from your own logs"),
                ("fitandfine-analytics.jpg", 440, 1022, "FitandFine analytics with 30-day averages, a calorie trend chart and a macro split chart", "Averages, calorie trend and macro split")],
        photos_note="Simulator screenshots with sample data.", photos_class="phones",
        learned=["The prompts mattered less than what surrounds them: what the confidence score means, when to ask for a review, and never changing a goal without asking.",
                 "Four narrow features worked better than one general prompt. Reading a label, reviewing a week, suggesting a meal and spotting a plateau need different context and different output rules, and separate schemas let me test each one.",
                 "Next on the list: meal planning, estimating food from a photo, an Apple Watch companion and faster logging from the Home Screen."],
    ),
    dict(
        file="fitform.html", model="figure", og="fitform", demo="reps", name="FitForm",
        title="FitForm",
        desc="FitForm counts exercise reps from a webcam with MediaPipe and OpenCV, and counts a rep only after the full range of motion. Its patent application was published in 2025.",
        h1="FitForm: a camera that checks your reps",
        lede="It watches 33 points on your body and counts a rep only after the joint moves through its full range, so half reps don't count.",
        facts=[("Role", "One of four on a student team, patent co-applicant"), ("When", "2024"), ("Status", "Working prototype. Indian patent application 202421099595, published January 17, 2025"),
               ("Built with", "Python, MediaPipe, OpenCV, Pandas")],
        code="https://github.com/AdityaSidham/FitformAPP",
        try_text="Pick an exercise, then drag the wrist or use the slider. Half a curl doesn't count. Turn on your camera and the same rules count your own reps.",
        why_title="The problem",
        why=["A rep counter tells you how much you moved, not whether the movement counted. If it counts every bounce, a set of half squats looks the same as a set of full ones.",
             "FitForm tracks 33 body landmarks from an ordinary webcam, turns the right three into a joint angle, and runs a small state machine for each exercise. The count goes up only after a full cycle."],
        flow=[("Webcam frame", "An ordinary laptop camera.", "<b>25</b> frames a second"),
              ("Pose landmarks", "MediaPipe finds 33 points on the body.", "<code>shoulder 11<br>elbow 13<br>wrist 15</code>"),
              ("Joint angle", "Shoulder, elbow and wrist for a curl. Hip, knee and ankle for a squat.", "Elbow <b>24°</b>"),
              ("Stage", "For a curl: down above 160°, up below 30°.", "down to <b>up</b>"),
              ("Rep count", "Goes up only after a full down and up.", "<b>1</b> rep")],
        flow_caption="One frame at the top of a curl.",
        decisions=[("A state machine for each exercise", "Each exercise has its own joint and its own two thresholds. The stage flips between down and up, and a rep counts only on a full cycle."),
                   ("Feedback on the video", "OpenCV draws the skeleton, the stage, the angle and the counters over the video, so you can fix your form in the middle of a set."),
                   ("Steady on a laptop", "Confidence filtering and smoothing across frames kept it at 25 frames per second on a laptop CPU, including fast and partly hidden movements."),
                   ("A log after the workout", "Counts for each exercise are collected with Pandas, so you can look back at a session.")],
        story=dict(
            decision=("The decision: two thresholds, not one", [
                "The simple way to count a curl is one line: every time the elbow closes past 90°, add a rep. It counts half reps, and when an arm wobbles near the line it counts the same rep twice. FitForm uses two lines far apart. Open past 160° to arm, close past 30° to count.",
                table("Simulated: %s sets with %s full curls and %s half curls" % (n(SIM["sets"]), n(SIM["full"]), n(SIM["half"])), ["Counter", "Counted", "False counts", "Real reps missed"],
                      [["One line at 90°", n(SIM["one"]["counted"]), n(SIM["one"]["extra"]), n(SIM["one"]["missed"])], ["Two lines, 160° and 30°", n(SIM["two"]["counted"]), n(SIM["two"]["extra"]), n(SIM["two"]["missed"])]], num=(1, 2, 3)),
                'This is a simulation with made-up angles and camera jitter, not our video test. <a href="%s">The script is public</a>, so you can change the numbers and run it again. It also shows the price: the strict rule misses %s real curls, from arms that stop a few degrees short of 30°.' % (REPO, SIM["two"]["missed"])]),
            failure=("Where it fails: a shallow squat still counts", [
                "The squat rule arms with straight legs, above 150°, and counts as soon as the knee passes 130° on the way down. A full squat is nearer 90°. So a squat that stops at 129° counts, and it counts before you stand back up.",
                "You can see it in the demo above: choose Squat and move the slider to 129°. The curl rule catches half reps and the squat rule doesn't, because its second line is too close to the first. A line near 100°, counted on the way up, would fix it. The price would be some honest squats that stop a little high."]),
            result=("The result: 30% fewer false counts", [
                table("FitForm results", ["What", "Result", "How we know"], [["False rep counts", *clip_result()], ["Speed", "25 frames a second", "Measured on a laptop CPU."], ["Patent", "Application published", "Indian application 202421099595, January 17, 2025. Published, not granted."]])])),
        photos_title="Screenshots",
        photos=[("fitform-curl.jpg", 638, 508, "Bicep curls with a skeleton over the body and rep counters for each arm", "Curls, with both arms tracked"),
                ("fitform-press.jpg", 640, 505, "A shoulder press at the top of the rep with the stage readouts", "A shoulder press at the top of the rep"),
                ("fitform-squat.jpg", 640, 505, "A squat at full depth with the squat counter", "A squat at full depth")],
        photos_note="Screenshots from the original Python app, raw angle readouts and all.",
        learned=["Detecting a body was the easy part. The useful part was turning landmarks into feedback someone can act on in the middle of a movement.",
                 "Thresholds are a design decision. Too strict and honest reps go uncounted. Too loose and the counter stops meaning anything."],
    ),
    dict(
        file="chatdb.html", model="terminal", og="chatdb", demo="query", name="Chat-DB",
        title="Chat-DB",
        desc="Chat-DB turns plain-English questions into MySQL and MongoDB queries with Gemini and Streamlit, and shows the query next to the answer.",
        h1="Chat-DB: ask a database in plain English",
        lede="Load a MySQL or MongoDB dataset, type a question, and get the query Gemini wrote next to the answer it returned.",
        facts=[("Role", "Team lead of four"), ("When", "March to May 2025, at USC"), ("Status", "Graduate team project"),
               ("Built with", "Python, Streamlit, Gemini, MySQL, MongoDB, pytest")],
        code="https://github.com/AdityaSidham/Chat-DB",
        try_text="Pick a question to see the query and then the answer, worked out from the project's sample store: 100 customers, 50 products and 300 orders.",
        why_title="The problem",
        why=["Plenty of people know exactly what they want to ask a database and still get stuck on joins, field names or MongoDB's aggregation syntax.",
             "Chat-DB takes that step off their hands. You upload CSV or JSON files, ask in ordinary language, and see the generated query beside its result, so you can check one against the other.",
             "I led the four-person team, set the architecture and the plan, and worked with teammates on prompting and the API integration."],
        flow=[("Your data", "CSV files for MySQL, or JSON for MongoDB.", "<code>orders.csv<br>products.csv</code>"),
              ("Schema", "Tables, collections and fields, read when you connect.", "<code>products(category, price, stock…)</code>"),
              ("Prompt", "Your question plus the schema, with separate rules for SQL and MongoDB.", "Which category has the most stock?"),
              ("Gemini", "Writes the query.", "<code>SELECT category, SUM(stock)…</code>"),
              ("Result", "You see the query beside the table it returned.", "Clothing, <b>800</b> units")],
        flow_caption="One question on its way to an answer, from the project's sample store.",
        decisions=[("Ground it in the real schema", "On connect, the app reads the tables, collections and fields and compresses them into the prompt, so Gemini writes against real names instead of guessing."),
                   ("Two dialects, two prompts", "SQL and MongoDB's aggregation pipeline need different syntax and different reasoning, so each has its own prompt path.")],
        story=dict(
            decision=("The decision: always show the query", [
                "An answer on its own asks you to trust the model. With the query beside it, you can check what was counted, joined and left out. It works the same way for both databases.",
                '<div class="cs-pair">' + code("SQL: which category has the most stock?", "SELECT category,\n  SUM(stock) AS units\nFROM products\nGROUP BY category\nORDER BY units DESC;") + code("MongoDB: which specialty gets the most visits?", "db.visits.aggregate([\n  { $lookup: { from: 'doctors',\n      localField: 'doctor_id',\n      foreignField: 'doctor_id',\n      as: 'doctor' } },\n  { $unwind: '$doctor' },\n  { $group: { _id: '$doctor.specialty',\n      visits: { $sum: 1 } } },\n  { $sort: { visits: -1 } }\n])") + "</div>",
                '<div class="cs-pair">' + table("50 products", ["Category", "Units"], [["Clothing", "800"], ["Home", "573"], ["Sports", "505"], ["Electronics", "317"], ["Books", "249"]], num=(1,)) + table("100 visits, 25 doctors", ["Specialty", "Visits"], [["Neurology", "40"], ["ENT", "26"], ["General", "21"], ["Pediatrics", "13"]], num=(1,)) + "</div>",
                "Both results come from running these queries on the sample data in the repository."]),
            failure=("How it can fail: right order, wrong numbers", [
                "Ask for revenue by category. A query that forgets to multiply by quantity still runs, still returns five rows, and still puts the categories in the right order.",
                table("A constructed wrong answer, run on the project's data", ["Category", "Price times quantity", "Price only"], [["Clothing", "60,038.10", "20,535.28"], ["Home", "51,451.76", "18,871.98"], ["Sports", "47,374.56", "15,832.56"], ["Books", "36,464.25", "12,782.46"], ["Electronics", "26,221.71", "9,193.71"]], num=(1, 2)),
                "Every total is about a third of the real one and nothing looks broken. The query gives it away, because <code>quantity</code> isn't in it. Run both and compare.",
                "SQLBOX"]),
            result=("The result: 138 of 150 questions right", [
                "We wrote 150 questions with known answers and ran them with pytest. A question passed when the result was correct, not when the query looked like ours, because many different queries can give the same right answer.",
                table("Chat-DB results", ["What", "Result", "How we know"], [["Correct results", "138 of 150 (92%)", "Our own labeled questions. 12 came back wrong. The suite isn't public, and neither is the split between SQL and MongoDB."], ["Regressions caught", "12 before release", "Questions that used to pass and stopped passing after a change. A separate count from the 12 wrong answers."], ["Time to write a query", "About 60% less", "Our own estimate for people who don't write SQL."]])])),
        photos_title="Screenshots",
        photos=[("chatdb-upload.jpg", 291, 701, "Chat-DB upload panel with MySQL selected and three CSV files added", "Uploading CSV files into MySQL"),
                ("chatdb-sql.jpg", 711, 701, "Chat-DB with an English question, the SQL it generated and the result table", "An English question, the SQL Gemini wrote and its result"),
                ("chatdb-mongo.jpg", 481, 701, "Chat-DB with a MongoDB aggregation pipeline and its results", "A MongoDB $lookup written from an English question")],
        photos_note="Screenshots of the Streamlit app.",
        learned=["Language models need structure before they're trustworthy near a database. Real schema context and separate instructions for each dialect did more for the output than any amount of prompt polish.",
                 "Leading the team taught me to split a vague brief into pieces each person could own and review."],
    ),
    dict(
        file="scheduling-portal.html", model="rota", og="scheduling", demo="shifts", name="the USC scheduling portal",
        title="USC scheduling portal",
        desc="A scheduling portal I built for 40+ student associates at USC. Weekly scheduling went from 3 hours to 1, and double bookings from 8 a week to 2.",
        h1="A scheduling portal that gave back two hours a week",
        lede="Student associates' shifts are checked against availability and existing bookings as they're picked, with hours added up live.",
        facts=[("Role", "Student Supervisor. I built it."), ("When", "2025 to now"), ("Where", "Ronald Tutor Campus Center, USC"), ("Used for", "40+ student associates"), ("Status", "Internal tool, so there's no public link")],
        try_text="Pick shifts for Maya. Shifts that share time are stopped, and shifts that only touch go through.",
        why_title="The problem",
        why=["Building a week of shifts for more than 40 student associates took three hours. Someone had to add up each person's hours and check every shift against their availability and what they already had.",
             "Mistakes still got through. About eight times a week, one person was booked in two places at once."],
        flow=[("Availability", "When each person can work.", "<code>Maya<br>Mon 8am to 6pm</code>"),
              ("Pick a shift", "Chosen for one person in one workweek.", "Mon 12pm to 3pm"),
              ("Check", "Compared with availability and every shift they already have.", "Touches 9am to 12pm. <b>Allowed</b>"),
              ("Hours", "The person's weekly total updates right away.", "<b>6</b> hours"),
              ("Schedule", "The shift is booked, or flagged with the reason.", "Booked")],
        flow_caption="One shift on its way into the schedule, with a made-up name.",
        decisions=[],
        story=dict(
            decision=("The decision: touching isn't overlapping", [
                "Back-to-back shifts are normal here. Someone can work 9 to 12 and then 12 to 3. So the check asks whether two shifts share any time, not whether they share an edge.",
                code("The rule in the demo above", "a.from < b.to && b.from < a.to"),
                "Everything else follows from it. A shift inside another one is caught, two identical shifts are caught, and a shift that starts the minute the last one ends is fine."]),
            failure=("How it can fail: one extra equals sign", [
                "Change <code>&lt;</code> to <code>&lt;=</code> and the check still catches every real overlap. It also refuses every back-to-back pair, and people start working around the tool.",
                table("The same three pairs under both rules", ["First shift", "Second shift", "With &lt;", "With &lt;="], [["9 to 12", "11 to 2", "Stopped", "Stopped"], ["9 to 12", "12 to 3", "Allowed", "Stopped by mistake"], ["9 to 12", "1 to 4", "Allowed", "Allowed"]]),
                "Tick <b>Break the rule</b> in the demo to try it. The site's tests cover this pair in both directions."]),
            result=("The result: 3 hours to 1", [
                table("Before and after the portal", ["Each week", "Before", "After"], [["Time spent scheduling", "3 hours", "1 hour"], ["Double bookings", "8", "2"]], num=(1, 2)),
                "These are my own figures, not a formal study. About two double bookings a week still get through."])),
    ),
    dict(
        file="safesense.html", model="house", og="safesense", demo="house", name="SafeSense",
        title="SafeSense",
        desc="SafeSense is an ESP8266 fire and smoke alarm that sounds on site and sends GSM and Wi-Fi alerts at the same time. CIIA exhibition finalist.",
        h1="SafeSense: a fire alarm that reaches you anywhere",
        lede="When smoke or flame crosses a threshold, it sounds an alarm on site and texts you over GSM at the same time, so the alert still gets out when the Wi-Fi is down.",
        facts=[("Role", "Team lead of four"), ("When", "2023"), ("Status", "Working prototype, CIIA exhibition finalist"),
               ("Built with", "ESP8266 (NodeMCU), smoke and flame sensors, GSM module, Arduino IDE")],
        try_text="Light a match and watch the smoke reading climb until the alarm trips. Tick Wi-Fi is down to see which alerts still get out.",
        why_title="The problem",
        why=["A smoke alarm only helps if someone hears it. If you're at work, asleep two rooms away, or the building is empty, it goes off for nobody.",
             "SafeSense raises the alarm on site and reaches the people on its contact list at the same time, over GSM as well as Wi-Fi, so a dropped internet connection doesn't stop the alert.",
             "We put the sensors in separate zones of a scale model home so the judges could set off detection themselves. The project was a finalist at the Creative Ideas &amp; Innovations in Action exhibition."],
        flow=[("Sensors", "An MQ smoke sensor and IR flame sensors."),
              ("ESP8266", "Filters the readings and checks them against calibrated thresholds."),
              [("Buzzer, LEDs and LCD", "Warn anyone nearby."), ("GSM module", "Texts every registered number."), ("Wi-Fi", "Sends a notification at the same time.")]],
        flow_caption="One reading, three ways out.",
        decisions=[("Two paths, neither waiting on the other", "GSM and Wi-Fi fire at the same time instead of one falling back to the other, because a safety alert can't assume any one network is up."),
                   ("Thresholds tuned for real kitchens", "Readings are filtered and compared with calibrated thresholds, so ordinary cooking smoke doesn't set it off."),
                   ("A warning on site", "A buzzer and indicator LEDs warn anyone nearby right away."),
                   ("A model the judges could test", "Separate sensor zones in the scale model home let us set off one room at a time in front of the judges.")],
        stats=[("3", "alert paths: alarm, SMS and Wi-Fi"), ("4", "people on the team I led"), ("Finalist", "at the CIIA exhibition")],
        photos_title="Photos",
        photos=[("safesense-model.jpg", 1000, 551, "The SafeSense scale model home on artificial turf, with an LCD on its wall, a toy fire truck and a laptop beside it", "The scale model home at the CIIA exhibition"),
                ("safesense-front.jpg", 470, 330, "Close up of the model home's front wall with the blue LCD on top", "Close up: the LCD on the model's front wall")],
        learned=["A safety system can't assume one network will always be there, which is why GSM and Wi-Fi fire side by side instead of as a fallback chain.",
                 "Leading four people through a build and a live demo taught me to plan for the worst demo conditions, not the best."],
    ),
    dict(
        file="face-and-hand.html", model="hand", og="facehand", demo="hand", name="Face and Hand",
        title="Face and Hand Recognition",
        desc="A webcam counts raised fingers with MediaPipe, and an Arduino lights the same number of LEDs in real time.",
        h1="Raise a finger, light an LED",
        lede="A webcam counts the fingers you hold up, and an Arduino lights the same number of LEDs on a breadboard.",
        facts=[("When", "November 2021"), ("Status", "College mini-project"), ("Built with", "Python, OpenCV, MediaPipe, PyFirmata, Arduino UNO")],
        try_text="Choose how many fingers are up. The hand follows, and the same number of LEDs light on the breadboard.",
        why_title="Why I built it",
        why=["I'd been doing computer vision and Arduino work separately, and I wanted one project that needed both.",
             "MediaPipe finds 21 points on the hand. The Python app compares fingertip and knuckle positions to count raised fingers, then sends the count over USB with PyFirmata, and the Arduino lights that many LEDs.",
             "It was small, but it was the first time I closed the loop from seeing something to making something happen. FitForm and FitandFine have the same shape."],
        flow=[("Webcam", "A face check confirms someone is in front of it."),
              ("Hand landmarks", "MediaPipe finds 21 points on the hand."),
              ("Finger count", "Each fingertip is compared with its knuckle."),
              ("USB serial", "PyFirmata sets the Arduino's pins from Python."),
              ("LEDs", "One lights up for each raised finger.")],
        flow_caption="From a raised finger to a lit LED.",
        decisions=[("No custom firmware", "PyFirmata talks to the Arduino UNO over USB, so Python sets the digital pins directly."),
                   ("Check for a face first", "A face model confirms a person is in front of the camera before the system acts."),
                   ("Count with geometry", "Comparing each fingertip with its knuckle gives a steady count from the landmarks MediaPipe already returns.")],
        stats=[("21", "hand landmarks tracked"), ("0 to 5", "LEDs lit, one for each raised finger")],
        photos_title="Photos",
        photos=[("facehand-live.jpg", 638, 508, "The live detection window with hand landmarks, a face box and the number five, with lit LEDs in front", "The live window: hand landmarks, a face box and the count, with the LEDs lit in front")],
        photos_class="one",
    ),
    dict(
        file="robotic-arm.html", model="arm", og="roboticarm", demo="arm", name="the Robotic Arm",
        title="Gesture-Controlled Robotic Arm",
        desc="A servo robotic arm I built and programmed on an Arduino, later controlled by hand tilt through a gyroscope. SP Robotics Maker of the Month, September 2018.",
        h1="The robotic arm that got me started",
        lede="A servo arm I built on an Arduino, later controlled by the tilt of my hand through a gyroscope.",
        facts=[("Role", "Built, wired and programmed it"), ("When", "September 2018"), ("Status", "SP Robotic Works Maker of the Month"),
               ("Built with", "Arduino, C++, servos, a servo controller, a gyroscope")],
        try_text="Drag the hand tile or use the sliders to tilt it, close the grip over the box, and set the box down on the dashed square.",
        why_title="Why I built it",
        why=["This was the project that made engineering feel real to me. I assembled the arm, wired the servos and programmed the base, shoulder, elbow and gripper in the Arduino IDE.",
             "Mistakes showed up right away. Weak power, a bad angle or a loose wire turned into motion that was slow, shaky or plain wrong.",
             "A later version added a gyroscope that read the tilt of my hand, so the arm could mirror it."],
        flow=[("Gyroscope", "Reads the pitch and roll of your hand."),
              ("Arduino", "Scales the tilt into servo angles and smooths them."),
              ("Servo controller", "Supplies power and PWM to the servos."),
              ("Servos", "Base, shoulder, elbow and gripper.")],
        flow_caption="From the tilt of a hand to the arm's joints.",
        decisions=[("Clean power for the servos", "A dedicated servo controller supplies power and PWM, so the Arduino only has to send target angles."),
                   ("Smooth the motion", "Target angles are interpolated between readings, which removes the jerk and is easier on the gears."),
                   ("Three axes and a grip", "The base, shoulder and elbow give three axes of motion, and the gripper closes on command.")],
        photos_title="Photos",
        photos=[("arm.webp", 500, 500, "The black servo robotic arm with its base, shoulder, elbow and gripper", "The arm, with its base, shoulder, elbow and gripper servos")],
        photos_class="one",
    ),
]
