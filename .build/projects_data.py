# -*- coding: utf-8 -*-
"""Case-study content, one dict per page, in the order the pages link to each other.
flow: the system diagram, left to right. A list inside it is a fork: the branches run side by side.
story: one decision, one failure and one result, for the four projects that lead the homepage. "REPS" and "SQLBOX" put a demo between the paragraphs, and a list there is a row of photos.
Numbers that only exist on the resume carry a note that says where they came from. Counts nobody has published
live in metrics.json as null, and the page says so instead of guessing."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
M = json.loads((HERE / "metrics.json").read_text())
SIM = json.loads((HERE / "bench/reps.json").read_text())
REPO = "https://github.com/AdityaSidham/Adi_Portfolio/blob/main/.build/bench/reps.mjs"
FITFORM = "https://github.com/AdityaSidham/FitformAPP"
APP = "https://adityasidham.github.io/FitformAPP/"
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
    """What the 2024 team measured. The raw counts aren't published, so the page says that too."""
    m = M["fitform_clips"]
    if m["baseline_false_counts"] is None:
        return "Our own test at the time came to 30%% fewer false counts, on %d webcam clips we annotated by hand. The baseline and the raw counts aren't published, so I can't show you more than that number." % m["clips"]
    return "In our own test at the time, false counts went from %d to %d, on %d webcam clips we annotated by hand with %s true reps, against %s." % (m["baseline_false_counts"], m["fitform_false_counts"], m["clips"], m["true_reps"], m["baseline"])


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
        file="fitform.html", model="figure", og="fitform", demo="app", name="FitForm",
        title="FitForm",
        desc="FitForm turns your webcam into a 3D coach. It counts only full reps, shows you the right way when your form slips and talks you through it. Free to use.",
        h1="FitForm: a 3D coach that checks your reps",
        lede="Stand in front of your webcam and a 3D athlete does what you do. It counts a rep only when you finish it, shows you the right way when your form slips, and talks you through it. Everything runs in your browser.",
        facts=[("Role", "Rebuilt on my own in 2026 with AI coding tools. The 2024 prototype was a team of four."), ("When", "Started in 2023, rebuilt in 2026"),
               ("Status", "Live and free to use. Indian patent application 202421099595, published January 17, 2025, with me as a <span class=\"nb\">co-applicant</span>."),
               ("Built with", "TypeScript, three.js, MediaPipe, ONNX Runtime, JAX, Kokoro")],
        code=FITFORM,
        try_text="This is the real app, not a video. Press play and watch a set of seven squats. The second stops too high, and in the fourth and fifth the knees cave in. See what the coach does about it.",
        why_title="The problem",
        why=["A rep counter tells you how many, not how well. If it counts every bounce, a set of half squats looks the same as a set of full ones. And an app that only says \"bad rep\" leaves you guessing what to change.",
             "FitForm shows you. When a rep goes wrong, the joint to fix turns red, a blue body does the same rep the right way, and a voice names the one thing to change. While you rest, that rep plays again in slow motion next to the right one."],
        flow=[("Camera", "An ordinary webcam. Its picture stays on your device.", "<b>30</b> pictures a second"),
              ("Body", "MediaPipe finds 33 points in 3D. A second model finds your hands.", "<code>hip 24<br>knee 26<br>ankle 28</code>"),
              ("Sure of you?", "Nothing starts until it has been 70% sure for a full second.", "<b>100%</b> sure"),
              ("Rep network", "I trained it in JAX. It says how far down you are, 15 times a second.", "<b>58%</b> of the way"),
              [("3D athlete", "Does what you do. The joint to fix turns red.", "Knee <b>127°</b>, needs 100°"),
               ("Blue body", "Your own pose, put right.", "Knee <b>93°</b>"),
               ("Coach", "One of 814 recorded lines.", "\"Too high. Go lower.\"")]],
        flow_caption="The numbers are from one squat that stopped too high. FitForm's own 3D lifter stood in front of the camera, so nobody had to be filmed.",
        decisions=[("Nothing leaves your device", "The body tracker, the rep network and the voice all run in your browser. There's no server and no sign-up, and a test watches a whole workout to make sure nothing is sent anywhere."),
                   ("Sure before it starts", "A body tracker always gives an answer, even in an empty room. So nothing moves until it has been sure of a person for a full second. After that, each joint follows only as fast as it can be trusted."),
                   ("\"Can't tell\" is an answer", "Every rep gets three lights, for depth, form and control. White is good and red is a mistake. When the camera can't see enough to judge one, that light stays dark instead of guessing."),
                   ("No waiting for speech", "A cue that comes one rep late is no use. So every line was recorded ahead of time with Kokoro, an open voice model, and the numbers the coach says come straight from your set.")],
        story=dict(
            start=("Where it started: two fixed angles", [
                "In November 2023, four of us started FitForm as students: a Python app that drew a skeleton over the webcam picture and counted reps. By 2024 it ran at 25 frames a second on a laptop CPU. Each exercise had two fixed angles. For a curl, you open the elbow past 160°, then close it past 30°. The wooden figure here still counts with that original rule.",
                "REPS",
                'Two lines beat one. In a simulation of %s sets, a single line at 90° counted %s reps that weren\'t there. The two lines counted none, and missed %s real ones from arms that stopped a few degrees short. <a href="%s">The script is public</a>, so you can change the numbers and run it again.' % (n(SIM["sets"]), n(SIM["one"]["extra"]), n(SIM["two"]["missed"]), REPO),
                "But a fixed line can sit in the wrong place. Choose Squat and move the slider to 129°. It counts, and a full squat is nearer 90°.",
                [("fitform-curl.jpg", 638, 508, "Somebody holds two dumbbells overhead. A skeleton is drawn over the body, with rep counters in the corners and raw angles next to the joints", "The first app: a skeleton, counters and raw angles"),
                 ("fitform-press.jpg", 640, 505, "A shoulder press at the top of the rep with the stage readouts", "A shoulder press at the top of the rep"),
                 ("fitform-squat.jpg", 640, 505, "A squat with a skeleton drawn over the body. The angle next to the knee reads 129.7 degrees", "A squat. The knee reads 129.7°, just enough to count")],
                clip_result(),
                "The work became Indian patent application 202421099595, with me as a co-applicant. It's published, not granted."]),
            decision=("The decision: a network, not fixed angles", [
                "The first version of the rebuild also used fixed angles. On real workout videos it got fewer than half of the squat sets right. People move differently, cameras stand in odd places, and reps get shorter as you tire.",
                "So I trained a small network that looks at the whole body and says how far into a rep you are. A rep counts when you've gone all the way and come back, and \"all the way\" is measured against your own last few reps.",
                table("Sets counted right within one rep, on the 130 videos I tuned it on", ["Exercise", "Fixed angles", "Rep network"], [["Squat", "47%", "67%"], ["Jumping jack", "60%", "80%"], ["Push-up", "50%", "67%"], ["Sit-up", "28%", "28%"]], num=(1, 2)),
                "The network isn't the only change between the two columns. The tracking got steadier too. And sit-ups didn't move at all, which is the next section.",
                'It has about 32,000 weights. I trained it in JAX on workout videos from the RepCount dataset and on sets drawn by the app\'s own figure, and it runs in plain TypeScript. <a href="%s/tree/master/web/eval/model">The training code is public</a>.' % FITFORM]),
            failure=("Where it fails: people lying down", [
                "On videos it had never seen, it counted 44% of push-up sets and 40% of sit-up sets right. In several of them the body tracker loses somebody lying down, and then there's nothing left to count.",
                "A bigger tracker didn't help. In an earlier test on 43 clips of all kinds of exercises, the 31 MB model got 40% right and the 9 MB one I use got 49%. I think it takes a tracker trained on people on the floor, and I haven't built one.",
                "So for now FitForm only counts push-ups and sit-ups. It doesn't correct them, and it says so before you start."]),
            result=("The result: 83% of squat sets counted right", [
                'I tested it on 151 videos it had never seen: real workouts from the internet, with labelled counts, from <a href="https://arxiv.org/abs/2204.01018">RepCount</a>. This version ran on them once, on December 28, 2026, and I didn\'t change its counting afterwards. A set is right when the count is within one rep.',
                table("On the 151 new videos, unless it says otherwise", ["What", "Result", "How I measured it"], [
                    ["Squat", "83%", "15 of 18 sets"], ["Jumping jack", "69%", "18 of 26 sets"], ["Push-up", "44%", "7 of 16 sets"], ["Sit-up", "40%", "8 of 20 sets"],
                    ["Any movement, without being told which", "60%", "90 of 151 sets. PoseRAC, a published method trained for this dataset, reports 56% on the same videos, but its misses are smaller on average."],
                    ["Wrong corrections", '<span class="nb">6 in 1,475</span>', "Squats and jumping jacks, here and on the 130 tuning videos. Every correction was checked by eye, and those six weren't reps at all."],
                    ["From the decision to the voice", "42 ms", "The median, in Chromium on Linux without a screen."]]),
                'Only squats reached my goal, which was 75%%. With 16 to 26 sets for each exercise, one set moves a number by 4 to 6 points. An earlier version, before the network, had run on these videos once and got 53%% on any movement. <a href="%s/blob/master/web/eval/README.md">All the results are public</a>, misses included.' % FITFORM])),
        photos_title="Screens",
        photos=[("fitform-replay.jpg", 1200, 750, "The rest screen. The last squat plays from the side, next to a blue body doing the best one. Two lines in the air show the way the bar went", "While you rest: your last rep next to your best one in blue, with the path of the bar."),
                ("fitform-sees.jpg", 1200, 750, "A set of squats with a panel open. It shows the camera picture with a point on every joint, how sure the app is, and a line that dips once for every rep", 'What it sees: every point it found, how sure it is, and the line the rep network draws. <a href="%s?demo&amp;see">Open the demo with this panel</a>.' % APP),
                ("fitform-lab.jpg", 1200, 750, "The squat lab. An athlete squats from the side, with the load on his back, hips and knees on the left and sliders for depth, knees, stance and weight on the right", "The squat lab: change one thing and see the load move between knees, hips and lower back. It's an estimate, not medical advice."),
                ("fitform-results.jpg", 1200, 750, "The results of a workout: 17 reps, the advice to push the knees out, and three lights for every rep", "After the workout: every rep with its three lights. Pick one and watch it again.")],
        photos_note="Pictures from the running app. In the second one, FitForm's own 3D lifter stands in front of the camera.",
        photos_class="pairs",
        learned=["Test on videos you've never tuned on. While I was tuning, squats and push-ups both stood at 67%. On new videos, squats came to 83% and push-ups to 44%. Without that last test I'd have trusted the wrong number twice.",
                 "Knowing when not to speak matters as much as being right. A coach who corrects you for nothing is worse than a quiet one. So FitForm waits until it's sure, and when it can't tell, it says so."],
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
        facts=[("Role", "Student Supervisor. I built it."), ("When", "2025 to Dec 2026"), ("Where", "Ronald Tutor Campus Center, USC"), ("Used for", "40+ student associates"), ("Status", "Internal tool, so there's no public link")],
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
