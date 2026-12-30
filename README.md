<a id="readme-top"></a>

<div align="center">

<a href="https://adityasidham.site"><img src=".github/readme/banner.jpg" alt="Aditya Sidham. I build things you can try. AI engineer who ships full-stack apps." width="100%"></a>

<br>

[![Live site](https://img.shields.io/badge/live-adityasidham.site-1B47D6?style=for-the-badge&labelColor=1C2046)](https://adityasidham.site)
[![Resume](https://img.shields.io/badge/resume-PDF-E9EAF5?style=for-the-badge&labelColor=1C2046)](assets/resume/Aditya_Sidham_Resume.pdf)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-adityasidham-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white&labelColor=1C2046)](https://www.linkedin.com/in/adityasidham/)
[![Strava](https://img.shields.io/badge/Strava-training%20log-FC4C02?style=for-the-badge&logo=strava&logoColor=white&labelColor=1C2046)](https://www.strava.com/athletes/186930143)

![Frameworks](https://img.shields.io/badge/frameworks-none-1B47D6?style=flat-square&labelColor=1C2046)
![Build step](https://img.shields.io/badge/build%20step%20to%20view-none-1B47D6?style=flat-square&labelColor=1C2046)
![Code weight](https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-126%20KB%20compressed-1B47D6?style=flat-square&labelColor=1C2046)
![3D model files](https://img.shields.io/badge/3D%20model%20files-0-1B47D6?style=flat-square&labelColor=1C2046)
![Video](https://img.shields.io/badge/video-none-1B47D6?style=flat-square&labelColor=1C2046)

**[Live site](https://adityasidham.site)** &nbsp;|&nbsp; **[Selected work](#selected-work)** &nbsp;|&nbsp; **[How the light show works](#how-the-light-show-works)** &nbsp;|&nbsp; **[Receipts](#receipts)** &nbsp;|&nbsp; **[Run it locally](#run-it-locally)**

</div>

<br>

<p align="center">
  <a href="https://adityasidham.site"><img src=".github/readme/home.jpg" width="100%" alt="The homepage: sunset over Los Angeles with a ribbon of lights above downtown, who I am, what I'm looking for, and buttons for my work and my resume"></a>
  <br>
  <sub>The first screen starts as a still picture, so it shows up fast. The live city fades in over it, and scrolling flies you through the projects.</sub>
</p>

## About

I'm Aditya Sidham, an AI engineer who ships full-stack apps. I finish an M.S. in Applied Data Science at USC in December 2026 and I'm looking for full-time roles. I put a model inside an app, then measure whether it works: a nutrition app that reads food labels, a webcam coach that checks your reps, a database you can ask in plain English, and a scheduling portal for 40+ student associates at USC.

This repository is my portfolio. I wrote it from scratch in plain HTML, CSS and JavaScript, with WebGL2 for the city and its light show. No framework, no build step to view it, nothing to install.

<details>
<summary><b>Table of contents</b></summary>

<br>

- [About](#about)
- [Selected work](#selected-work)
- [How the light show works](#how-the-light-show-works)
- [Inside the site](#inside-the-site)
- [Design system](#design-system)
- [Receipts](#receipts)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Credits](#credits)
- [Contact](#contact)

</details>

## Selected work

Each card opens the full case study, where you can try the project. The first four also walk through one decision, one way it fails, and one result with how it was measured.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/fitandfine"><img src="assets/img/og/og-fitandfine.jpg" alt="FitandFine case study"></a>
      <h3>FitandFine</h3>
      <sub><b>2026, solo build, in development with no public build yet</b></sub>
      <p>A native iOS nutrition app. Photograph a label and it becomes a food entry you can check, then the app uses your week of logs to suggest what to change. SwiftUI app, FastAPI backend and four AI features on Gemini. Barcode to food card in under 500 ms in my own testing, checking a cache and the app's database before searching Open Food Facts and USDA live.</p>
      <p><a href="https://github.com/AdityaSidham/FitandFine">Code</a> &nbsp;|&nbsp; <a href="https://adityasidham.site/fitandfine">Case study</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/fitform"><img src="assets/img/og/og-fitform.jpg" alt="FitForm case study"></a>
      <h3>FitForm</h3>
      <sub><b>Computer vision, 2023 to 2026, live, published patent application</b></sub>
      <p>A 3D coach in your browser. Stand in front of your webcam and a 3D athlete does what you do. It counts only full reps, shows you the right way when your form slips and talks you through it. On videos it had never seen, it counted 83% of squat sets right within one rep (15 of 18). I rebuilt it on my own in 2026 with AI coding tools. The 2024 prototype was a team of four, and I'm a co-applicant on Indian patent application 202421099595, published January 17, 2025.</p>
      <p><a href="https://adityasidham.github.io/FitformAPP/">Try it</a> &nbsp;|&nbsp; <a href="https://github.com/AdityaSidham/FitformAPP">Code</a> &nbsp;|&nbsp; <a href="https://adityasidham.site/fitform">Case study</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/chatdb"><img src="assets/img/og/og-chatdb.jpg" alt="Chat-DB case study"></a>
      <h3>Chat-DB</h3>
      <sub><b>LLM application, 2025, team lead of four</b></sub>
      <p>Load a MySQL or MongoDB dataset, ask a question in plain English, and see the query Gemini wrote next to the answer. In our own testing it answered 138 of 150 labeled questions correctly (92%), cut the time to write a query by about 60%, and caught 12 regressions before release.</p>
      <p><a href="https://github.com/AdityaSidham/Chat-DB">Code</a> &nbsp;|&nbsp; <a href="https://adityasidham.site/chatdb">Case study</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/scheduling-portal"><img src="assets/img/og/og-scheduling.jpg" alt="USC scheduling portal case study"></a>
      <h3>USC scheduling portal</h3>
      <sub><b>Internal tool, 2025 to now</b></sub>
      <p>Checks each shift for 40+ student associates against availability and existing bookings as it's picked. Weekly scheduling went from 3 hours to 1, and double bookings from 8 a week to 2. The demo runs the same overlap rule on made-up shifts.</p>
      <p><a href="https://adityasidham.site/scheduling-portal">Case study</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/safesense"><img src="assets/img/og/og-safesense.jpg" alt="SafeSense case study"></a>
      <h3>SafeSense</h3>
      <sub><b>IoT, 2023, CIIA finalist</b></sub>
      <p>A fire alarm that reaches you when nobody is home. An ESP8266 reads smoke and flame sensors, sounds the alarm on site, and sends a GSM text and a Wi-Fi alert at the same time, so the alert still gets out when the Wi-Fi is down. I led the team of four to the finals.</p>
      <p><a href="https://adityasidham.site/safesense">Case study</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/face-and-hand"><img src="assets/img/og/og-facehand.jpg" alt="Face and Hand Recognition case study"></a>
      <h3>Face &amp; Hand Recognition</h3>
      <sub><b>Computer vision, 2021</b></sub>
      <p>A webcam counts the fingers you hold up, and an Arduino lights the same number of LEDs. My first complete loop from seeing something to doing something about it.</p>
      <p><a href="https://adityasidham.site/face-and-hand">Case study</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/robotic-arm"><img src="assets/img/og/og-roboticarm.jpg" alt="Gesture-Controlled Robotic Arm case study"></a>
      <h3>Gesture-Controlled Robotic Arm</h3>
      <sub><b>Robotics, 2018, Maker of the Month</b></sub>
      <p>A servo arm on an Arduino that mirrors the tilt of your hand through a gyroscope. SP Robotic Works named me Maker of the Month, and it's the project that got me building things.</p>
      <p><a href="https://adityasidham.site/robotic-arm">Case study</a></p>
    </td>
  </tr>
</table>

<p align="right"><a href="#readme-top">Back to top</a></p>

## How the light show works

<img src=".github/readme/flight.jpg" alt="Six moments of the homepage: a ribbon of lights over Los Angeles, then the lights as a phone, a figure lifting dumbbells, a database, a week of shifts, and a stream down into USC's campus" width="100%">

The homepage is one shot over Los Angeles. About 9,000 lights lift off the streets, and as you scroll the sun goes down, the camera moves and the lights rebuild themselves into each project. At the end the camera drops through USC's campus and a classroom window, and lands on the bench.

```mermaid
flowchart LR
    A["city-geo.js<br/>LA built from numbers,<br/>in a worker"] --> C["city.js<br/>WebGL2 renderer"]
    B["lights.js<br/>every shape as<br/>a set of dots"] --> C
    D["Your scroll<br/>and pointer"] --> E["show.js<br/>where you are,<br/>0 to 5"]
    E --> C
    C --> F["One canvas<br/>behind the words"]
    F --> G["The bench<br/>six working models"]
```

- **Built from numbers.** Every building, palm, streetlight and plane comes from `city-geo.js`, in meters, with the workbench at the origin so the landing is exact. There are no model files, textures or video to download.
- **Landmarks you can name.** The US Bank Tower with its lit crown, the Wilshire Grand's sail and spire, City Hall, Griffith Observatory, and USC's red brick halls with clay tile roofs and a lit bell tower.
- **Every light has a job.** Each project is an ordered set of dots, like a real drone show. The label gets scanned, the count goes up when the curl is finished, the database answers a question, and a double-booked shift moves to a free slot. The GPU works out where each light goes, so nothing in JavaScript runs per light.
- **They react to you.** The lights part around your pointer and scatter when you click. Pointing at a project's name on the first screen calls up its shape.
- **HDR, then a lens.** The scene is drawn in 16-bit color with up to 4x multisampling, then gets bloom and a final lens pass. One number takes it from sunset to night.
- **One camera move.** Keyframes set distance, pitch, field of view and swing, with a separate set for upright screens. They're joined with monotone curves, so the camera never jerks or overshoots.
- **Steady on slower GPUs.** The loop watches the frame time. When frames run long it draws a smaller canvas, and if that still isn't enough it draws only while you scroll.
- **Still when you want it still.** A Pause button stops the motion and holds each project's finished picture. Nothing is drawn while the show is off screen or the tab is hidden.
- **A finished page without it.** With reduced motion, Data Saver, no WebGL2 or no graphics card, the page shows a still picture and the projects as cards.

<p align="right"><a href="#readme-top">Back to top</a></p>

## Inside the site

<table>
  <tr>
    <td width="50%" valign="top"><img src=".github/readme/screen-bench.jpg" alt="The bench with six labeled models, lights off"><br><b>The bench.</b> Six small working models. Touch one and it plays, and the placard says what it is and links to the case study. Shown with the lights off.</td>
    <td width="50%" valign="top"><img src=".github/readme/screen-work.jpg" alt="FitandFine on a green cutting mat"><br><b>FitandFine.</b> The phone runs the app's four screens with sample data. Scan the apple, log it, or ask the coach.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src=".github/readme/screen-fitform.jpg" alt="The FitForm app running inside the homepage. Rep four of a squat set: the athlete's knees are red, a blue body beside him shows the right way, and the words say knees caving in"><br><b>FitForm.</b> Press play and the real app runs inside the page. A 3D athlete does seven squats and the coach corrects them.</td>
    <td width="50%" valign="top"><img src=".github/readme/screen-hardware.jpg" alt="Three hardware projects on a pegboard"><br><b>Hardware.</b> Light a match in SafeSense, raise fingers to light the LEDs, or steer the robotic arm to move a box.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src=".github/readme/screen-training.jpg" alt="The training section with a running figure"><br><b>Training.</b> The distances I train at and a link to my Strava log.</td>
    <td width="50%" valign="top"><img src=".github/readme/screen-case.jpg" alt="The FitForm case study page"><br><b>Case studies.</b> Seven pages, each with a working demo and a diagram with example values at every step. The first four add a decision, a failure and a result with how it was measured.</td>
  </tr>
</table>

<img src=".github/readme/phones.jpg" alt="Five phone screens: the hero, FitandFine drawn in lights, the bench on shelves, the scheduling demo and the SafeSense circuit diagram" width="100%">

<p align="center"><sub>On phones the lights play above the words, the bench stacks into shelves, and the case-study diagrams turn vertical.</sub></p>

<p align="right"><a href="#readme-top">Back to top</a></p>

## Design system

One idea runs the page: a workbench with small working models of the projects, so visitors try the work instead of scrolling past pictures of it. The colors come from the real SafeSense booth: a pale wall, MDF, green turf, a blue LCD, a red toy fire truck and amber LEDs. The light show and the bench are the bold parts, and everything around them stays plain.

![wall](https://img.shields.io/badge/wall-%23E9EAF5-E9EAF5?style=for-the-badge)
![ink](https://img.shields.io/badge/ink-%231C2046-1C2046?style=for-the-badge)
![lcd](https://img.shields.io/badge/lcd-%231B47D6-1B47D6?style=for-the-badge)
![mat](https://img.shields.io/badge/mat-%230D5750-0D5750?style=for-the-badge)
![board](https://img.shields.io/badge/board-%23DDBD90-DDBD90?style=for-the-badge)
![led](https://img.shields.io/badge/led-%23FFB31F-FFB31F?style=for-the-badge)

| Role | Choice |
|---|---|
| Display | Special Gothic Expanded One, for headings only |
| Body | Instrument Sans, for everything else |
| Accent | LCD blue, for links, buttons and the focus ring. Nowhere else. |
| LEDs | Amber, only on things that are switched on |
| Modes | Lights on and lights off. The site follows your system setting, and the sun and moon switch remembers your choice. |
| Drawings | One isometric kit (`iso.js`) for every model, in three tones per surface, colored by CSS variables so both modes use the same drawing |

<p align="right"><a href="#readme-top">Back to top</a></p>

## Receipts

Measured, not estimated.

| What | Result |
|---|---|
| Homepage HTML, CSS and JS | 126 KB compressed, light show included |
| Whole first view | 276 KB on desktop and 212 KB on a phone, with the light show, fonts and images |
| Lighthouse, homepage | 100 for performance, accessibility, best practices and SEO, on phone and desktop. LCP 0.9 to 1.7 s and 0.2 to 0.4 s over several runs. The test machine has no graphics card, so these runs measured the still version. |
| Layout shift | 0 while a page loads, even with the fonts 2.6 s late, on all ten pages from 320 to 1440 px wide. 0 over the whole light show, on a phone and on desktop. 0.0031 or less over the whole homepage while the demos play, even at a slow 150 px a second, and no demo changes the height of the page by itself. Lighthouse reports 0.0007 for the homepage on a phone, because its test machine can't run the light show and the page changes to the still version. |
| Links, reloads and going back | The right part of the page is the first one you see: after a link to a section, a reload or going back, with quick or late files. Checked in Chromium, Firefox and WebKit, the engine Safari uses. The one exception is a first link to the projects on a device that can't run the light show, where the page changes to the still version. |
| 3D models, textures and video | None. The city is generated in the browser. |
| Third-party requests | 0 when a page loads. The FitForm demo comes from my own GitHub Pages once you press play, and the security policy blocks everything else. |
| Accessibility | 0 axe-core violations on any page, light or dark |
| FitForm demo | The real app, about 7 MB, and only after you press play. It stops by itself when you scroll away. |
| Tests | 29: the rules behind the demos, what the built pages and this README say about FitForm, that nothing moves while a page loads and every page opens in the right place, and room for every word a demo button can say, all passing |
| Rep rule simulation | [`.build/bench/reps.mjs`](.build/bench/reps.mjs): 2,000 simulated curls and half curls. Simulated angles, not video. |
| Console errors | 0 on every page at desktop and phone sizes |
| Frameworks | None |

The lab numbers come from Lighthouse 13 and headless Chromium in December 2026, on a local server that adds the same headers and compression as the live one. The loading checks also ran in WebKitGTK 2.52 and Firefox 162.

<p align="right"><a href="#readme-top">Back to top</a></p>

## Tech stack

**Site**&nbsp;&nbsp;
![HTML5](https://img.shields.io/badge/HTML5-1C2046?style=flat-square&logo=html5&logoColor=E34F26)
![CSS3](https://img.shields.io/badge/CSS3-1C2046?style=flat-square&logo=css3&logoColor=1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-1C2046?style=flat-square&logo=javascript&logoColor=F7DF1E)
![WebGL2](https://img.shields.io/badge/WebGL2-1C2046?style=flat-square&logo=webgl&logoColor=white)
![SVG](https://img.shields.io/badge/SVG-1C2046?style=flat-square&logo=svg&logoColor=FFB13B)

**Pipeline**&nbsp;&nbsp;
![Python](https://img.shields.io/badge/Python-page%20builds-1C2046?style=flat-square&logo=python&logoColor=FFD43B)
![Node.js](https://img.shields.io/badge/Node.js-drawings%20and%20tests-1C2046?style=flat-square&logo=nodedotjs&logoColor=5FA04E)
![Headless Chrome](https://img.shields.io/badge/Headless%20Chrome-testing-1C2046?style=flat-square&logo=googlechrome&logoColor=4285F4)

**Hosting**&nbsp;&nbsp;
![Netlify](https://img.shields.io/badge/Netlify-adityasidham.site-1C2046?style=flat-square&logo=netlify&logoColor=00C7B7)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-mirror-1C2046?style=flat-square&logo=github&logoColor=white)

<p align="right"><a href="#readme-top">Back to top</a></p>

## Project structure

```text
Adi_Portfolio/
├── index.html                 Home (generated)
├── fitandfine.html ...        Seven case studies (generated)
├── 404.html, thanks.html      Not-found page and the form's reply without JavaScript
├── _redirects                 Sends old page and resume links to the current ones (Netlify)
├── _headers                   Security policy and caching (generated, Netlify)
├── sitemap.xml, robots.txt    For search engines (generated)
├── assets/
│   ├── css/style.css          Tokens, bench, sections, case studies
│   ├── js/city-geo.js         Los Angeles built from numbers
│   ├── js/city.js             WebGL2 renderer, sky, bloom and the camera path
│   ├── js/lights.js           The light show: every shape, and how each light moves
│   ├── js/show.js             Ties the show to scrolling, the pointer, the keyboard and Pause
│   ├── js/bench.js            The bench: each model is a link until this turns it into a button
│   ├── js/iso.js              The isometric drawing kit, shared with the build
│   ├── js/models.js           The parts that move
│   ├── js/demos.js            Every working model, with play, pause and replay
│   ├── js/rules.js            Rep rules, label tiers, alert logic and shift overlaps, tested in Node
│   ├── js/sql-demo.js         The editable SQL box, loaded only when someone runs a query
│   ├── js/main.js             Light and dark mode, menu, current section, contact form
│   ├── data/store.json        Sample store for the SQL box, from the Chat-DB repo, without emails
│   ├── vendor/                sql.js, served from this site
│   ├── img/case/              Photos and screenshots for the case studies
│   ├── img/og/                Social cards for every page
│   └── img/web/               Photos, logos and the dusk still
├── .build/
│   ├── index_template.html    Homepage source
│   ├── parts.py               Shared head, header, footer, demos and the cache key
│   ├── wait.js                In every page's head: holds the text until its fonts and its place are there
│   ├── opening.js             In the homepage's head: how the opening starts, before other scripts run
│   ├── brand.py               The AS monogram and the icon set
│   ├── bench.mjs              Draws the bench and its models to SVG
│   ├── backdrops.mjs          The cutting mat's rulers, the pegboard tools and the hills
│   ├── build_index.py         Builds index.html
│   ├── projects_data.py       All case-study copy
│   ├── build_projects.py      Case-study template, 404 and thanks pages
│   ├── metrics.json           Test counts the pages print once they're filled in
│   ├── bench/                 The rep counter simulation and its results
│   ├── serve.py               Local server that acts like Netlify
│   ├── cards.py               Social cards, favicons and banners
│   └── tests/                 Tests for rules.js, for what the built pages say, and for how they load
└── .github/readme/            Images for this README
```

<p align="right"><a href="#readme-top">Back to top</a></p>

## Run it locally

```bash
git clone https://github.com/AdityaSidham/Adi_Portfolio.git
cd Adi_Portfolio
python3 .build/serve.py 8765
```

Then open **http://localhost:8765**. Pages live at addresses like `/fitform`, without `.html`, and this server handles that along with the redirects and headers.

<details>
<summary><b>Rebuilding after an edit</b></summary>

<br>

Pages are generated, so edit the sources in `.build/` rather than the HTML.

```bash
node .build/bench.mjs              # the bench and its models, to .build/out
node .build/backdrops.mjs          # cutting mat, pegboard and hill backdrops
python3 .build/build_index.py      # index.html
python3 .build/build_projects.py   # case studies, 404, thanks, _headers and sitemap
python3 .build/cards.py            # social cards, favicons and banners
node .build/bench/reps.mjs         # the rep counter simulation
node --test .build/tests/*.mjs     # the rules behind the demos, and the built pages
```

After any CSS, JS or image change, rebuild. Addresses carry a key made from the file's contents, so browsers fetch what changed and keep the rest for a year. Changing an inline script in the page head also changes its hash in `_headers`, which the build handles. Numbers on the site come from [`assets/resume/Aditya_Sidham_Resume.pdf`](assets/resume/Aditya_Sidham_Resume.pdf), and FitForm's from its [public test results](https://github.com/AdityaSidham/FitformAPP/blob/master/web/eval/README.md). Each case study says where its numbers came from. FitForm is a published patent application, so the copy never says "patented".

</details>

<details>
<summary><b>Things worth knowing before you edit</b></summary>

<br>

- **The camera path lives in `city.js`.** `WIDE` and `TALL` hold the five stops for wide and upright screens, and `FLY` holds the way down. Change those rather than `show.js`, and keep the last keys in line with the bench in `city-geo.js`.
- **The still pictures are frames of the show.** If you change the opening view in `city.js` or `lights.js`, render `la-dusk` and its three variants in `assets/img/web/` again, or the fade from still to live will jump.
- **The text waits for its fonts.** `.build/wait.js` holds it back for a second at most. If a font is late or missing, that page keeps the system's fonts, so nothing moves while somebody reads. A new font needs its name in there too, and a test tells you if you forget.
- **The text also waits for its place.** After a link to a section, a reload or going back, nothing shows before the page is complete, so nobody sees the top first. The footer's `id="end"` marks that point, so keep it last. The page notes its place in the tab's storage when somebody leaves, because some browsers find it again only once everything has loaded.
- **The light show starts last.** Its scripts are `async`, and `show.js` begins once the page is complete and in its place. If a device can't run it, the show gives up once per visit and the reader stays where they were.
- **Never put `overflow-x: hidden` alone on `body`.** It breaks anchor links and sticky positioning. The stylesheet uses `clip`. Anything that slides in from the side needs its own section clipped too, or phones get a page that wobbles sideways.
- **The contact form uses Netlify Forms.** Form detection has to be on in the Netlify dashboard, or messages are dropped. Without JavaScript the form still posts and lands on `/thanks`.
- **Hosting.** Every push to `main` deploys to adityasidham.site on Netlify and to GitHub Pages. Netlify only builds `main`, so pushing another branch gives no preview. Pages ignores `_redirects` and `_headers`, and it is case-sensitive.

</details>

<p align="right"><a href="#readme-top">Back to top</a></p>

## Credits

- Everything on the site is drawn in code: the city in WebGL2, the bench and its models in SVG. Every photo of me and every product screenshot is real.
- The FitForm demo is [the app itself](https://adityasidham.github.io/FitformAPP/), shown in a frame. What it's built with is in [its own README](https://github.com/AdityaSidham/FitformAPP).
- The SQL box: [sql.js](https://github.com/sql-js/sql.js), under the MIT license, served from this site.
- Type: [Special Gothic Expanded One](https://fonts.google.com/specimen/Special+Gothic+Expanded+One) and [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), self-hosted.
- Training data from my own [Strava](https://www.strava.com/athletes/186930143) log.

## Contact

Tell me what you're building.

<a href="mailto:sidham@usc.edu"><img src="https://img.shields.io/badge/Email-sidham%40usc.edu-1B47D6?style=for-the-badge&logo=gmail&logoColor=white&labelColor=1C2046" alt="Email sidham@usc.edu"></a>
<a href="https://www.linkedin.com/in/adityasidham/"><img src="https://img.shields.io/badge/LinkedIn-adityasidham-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white&labelColor=1C2046" alt="LinkedIn"></a>
<a href="https://github.com/adityasidham"><img src="https://img.shields.io/badge/GitHub-adityasidham-E9EAF5?style=for-the-badge&logo=github&logoColor=white&labelColor=1C2046" alt="GitHub"></a>
<a href="assets/resume/Aditya_Sidham_Resume.pdf"><img src="https://img.shields.io/badge/Resume-PDF-E9EAF5?style=for-the-badge&labelColor=1C2046" alt="Resume"></a>

<br>

<div align="center">
<sub>Designed and built by Aditya Sidham in Los Angeles.</sub>
<br>
<sub><a href="#readme-top">Back to top</a></sub>
</div>
