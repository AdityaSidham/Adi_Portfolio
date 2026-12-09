<a id="readme-top"></a>

<div align="center">

<a href="https://adityasidham.site"><img src=".github/readme/banner.jpg" alt="Aditya Sidham. I build things you can try. AI engineer, full-stack developer and data analyst in Los Angeles." width="100%"></a>

<br>

[![Live site](https://img.shields.io/badge/live-adityasidham.site-1B47D6?style=for-the-badge&labelColor=1C2046)](https://adityasidham.site)
[![Résumé](https://img.shields.io/badge/r%C3%A9sum%C3%A9-PDF-E9EAF5?style=for-the-badge&labelColor=1C2046)](assets/resume/Aditya_Sidham_Resume.pdf)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-adityasidham-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white&labelColor=1C2046)](https://www.linkedin.com/in/adityasidham/)
[![Strava](https://img.shields.io/badge/Strava-training%20log-FC4C02?style=for-the-badge&logo=strava&logoColor=white&labelColor=1C2046)](https://www.strava.com/athletes/186930143)

![Frameworks](https://img.shields.io/badge/frameworks-none-1B47D6?style=flat-square&labelColor=1C2046)
![Build step](https://img.shields.io/badge/build%20step%20to%20view-none-1B47D6?style=flat-square&labelColor=1C2046)
![Code weight](https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-93%20KB%20compressed-1B47D6?style=flat-square&labelColor=1C2046)
![3D model files](https://img.shields.io/badge/3D%20model%20files-0-1B47D6?style=flat-square&labelColor=1C2046)
![Video](https://img.shields.io/badge/video-none-1B47D6?style=flat-square&labelColor=1C2046)

**[Live site](https://adityasidham.site)** &nbsp;|&nbsp; **[Selected work](#selected-work)** &nbsp;|&nbsp; **[How the fly-in works](#how-the-fly-in-works)** &nbsp;|&nbsp; **[Receipts](#receipts)** &nbsp;|&nbsp; **[Run it locally](#run-it-locally)**

</div>

<br>

<p align="center">
  <a href="https://adityasidham.site"><img src=".github/readme/fly.webp" width="100%" alt="Scrolling the hero: dusk over Los Angeles from Griffith Park, down over downtown to USC, through one lit window and onto a workbench with six small working models"></a>
  <br>
  <sub>Scroll the hero and one camera flies from Griffith Park to USC, through a lit window and onto the bench. It's drawn live in WebGL2, not played as a video.</sub>
</p>

## About

I'm Aditya Sidham, an AI engineer, full-stack developer and data analyst in Los Angeles, finishing an M.S. in Applied Data Science at USC in December 2026. I build apps with a model inside, then measure whether they work: a nutrition app that reads food labels, a camera that counts a rep only when you finish it, and a database you can ask in plain English.

This repository is my portfolio. I wrote it from scratch in plain HTML, CSS and JavaScript, with WebGL2 for the flight. No framework, no build step to view it, nothing to install.

<details>
<summary><b>Table of contents</b></summary>

<br>

- [About](#about)
- [Selected work](#selected-work)
- [How the fly-in works](#how-the-fly-in-works)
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

Every project is a small working model on the site's bench. Each card opens the full case study, where you can try it.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/FitandFine.html"><img src="assets/img/og/og-fitandfine.jpg" alt="FitandFine case study"></a>
      <h3>FitandFine</h3>
      <sub><b>Flagship, 2026, solo build</b></sub>
      <p>A native iOS nutrition app. Photograph a label and it becomes a food entry you can check, then the app uses your week of logs to suggest what to change. SwiftUI app, FastAPI backend and four AI features on Gemini. Barcode to food card in under 500 ms across 50,000+ USDA foods, with over 85% of label fields read correctly in my own testing.</p>
      <p><a href="https://github.com/AdityaSidham/FitandFine">Code</a> &nbsp;|&nbsp; <a href="https://adityasidham.site/FitandFine.html">Case study</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/FitForm.html"><img src="assets/img/og/og-fitform.jpg" alt="FitForm case study"></a>
      <h3>FitForm</h3>
      <sub><b>Computer vision, 2024, published patent application</b></sub>
      <p>A camera that counts a rep only after the joint moves through its full range. It tracks 33 body landmarks at 25 frames per second on a laptop CPU, with 30% fewer false rep counts across 120 clips we annotated ourselves. I'm a co-applicant on Indian patent application 202421099595. The case study has a demo you can run with your own camera.</p>
      <p><a href="https://github.com/AdityaSidham/FitformAPP">Code</a> &nbsp;|&nbsp; <a href="https://adityasidham.site/FitForm.html">Case study</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/ChatDB.html"><img src="assets/img/og/og-chatdb.jpg" alt="Chat-DB case study"></a>
      <h3>Chat-DB</h3>
      <sub><b>LLM application, 2025, team lead of four</b></sub>
      <p>Load a MySQL or MongoDB dataset, ask a question in plain English, and see the query Gemini wrote next to the answer. In our own testing it answered 92% of 150 labeled questions correctly, cut the time to write a query by about 60%, and caught 12 regressions before release.</p>
      <p><a href="https://github.com/AdityaSidham/Chat-DB">Code</a> &nbsp;|&nbsp; <a href="https://adityasidham.site/ChatDB.html">Case study</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/FireandSmokeDetectionPage.html"><img src="assets/img/og/og-safesense.jpg" alt="SafeSense case study"></a>
      <h3>SafeSense</h3>
      <sub><b>IoT, 2023, CIIA finalist</b></sub>
      <p>A fire alarm that reaches you when nobody is home. An ESP8266 reads smoke and flame sensors, sounds the alarm on site, and sends a GSM text and a Wi-Fi alert at the same time, so the alert still gets out when the Wi-Fi is down. I led the team of four to the finals.</p>
      <p><a href="https://adityasidham.site/FireandSmokeDetectionPage.html">Case study</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/FaceandHanddetection.html"><img src="assets/img/og/og-facehand.jpg" alt="Face and Hand Recognition case study"></a>
      <h3>Face &amp; Hand Recognition</h3>
      <sub><b>Computer vision, 2021</b></sub>
      <p>A webcam counts the fingers you hold up, and an Arduino lights the same number of LEDs. My first complete loop from seeing something to doing something about it.</p>
      <p><a href="https://adityasidham.site/FaceandHanddetection.html">Case study</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://adityasidham.site/RoboticArm.html"><img src="assets/img/og/og-roboticarm.jpg" alt="Gesture-Controlled Robotic Arm case study"></a>
      <h3>Gesture-Controlled Robotic Arm</h3>
      <sub><b>Robotics, 2018, Maker of the Month</b></sub>
      <p>A servo arm on an Arduino that mirrors the tilt of your hand through a gyroscope. SP Robotic Works named me Maker of the Month, and it's the project that got me building things.</p>
      <p><a href="https://adityasidham.site/RoboticArm.html">Case study</a></p>
    </td>
  </tr>
</table>

<p align="right"><a href="#readme-top">Back to top</a></p>

## How the fly-in works

<img src=".github/readme/flight.jpg" alt="Six moments of the flight: dusk over LA from Griffith Park, downtown and the freeway, USC's campus, one lit window, the classroom through the glass, and the bench" width="100%">

The hero is one WebGL2 canvas. Los Angeles is generated in the browser from code: blocks of houses, the downtown towers, palm-lined boulevards, freeway traffic and USC's campus. Scrolling moves a single camera through it, and the page never plays a video.

```mermaid
flowchart LR
    A["city-geo.js<br/>LA built from numbers"] --> B["city.js<br/>WebGL2 buffers, built once"]
    C["Scroll position"] --> D["flight.js<br/>eased toward it"]
    D --> E["Camera keyframes<br/>no jerk, no overshoot"]
    B --> F["One canvas"]
    E --> F
    F --> G["A lit window<br/>its leaves swing open"]
    G --> H["The bench<br/>six working models"]
```

- **Built from numbers.** Every building, palm, streetlight and plane comes from `city-geo.js`, in meters, with the workbench at the origin so the end of the flight is exact. There are no model files or textures to download. The models on the bench inside the room are the page's own SVG drawings.
- **Landmarks you can name.** The US Bank Tower with its lit crown, the Wilshire Grand's sail and spire, City Hall, Griffith Observatory, and USC's red brick halls with clay tile roofs and a lit bell tower.
- **One camera move.** Eight keyframes set distance, pitch, field of view and swing. They're joined with monotone curves, so the camera never jerks or overshoots, and the scroll position is eased so a flick of the wheel becomes a glide.
- **Steady on slower GPUs.** The loop compares the median frame time with the screen's own refresh rate. When frames run long it draws the canvas smaller, down to 60%, and goes back to full size as soon as the camera stops.
- **The readout follows the camera.** The corner shows coordinates moving from downtown (34.0522° N, 118.2437° W) to USC (34.0206° N, 118.2848° W), and a label pins itself to the top of the bell tower.
- **Fly in, or skip it.** The **Fly in** button takes the same trip without scrolling, and any wheel, touch, click or key press hands control back. Tabbing into the bench jumps straight to it.
- **A still mode that is designed, not a fallback.** Without WebGL2, with reduced motion, or with Data Saver on, the hero is a still of the same dusk with the bench right below it, and the city code is never downloaded.

<p align="right"><a href="#readme-top">Back to top</a></p>

## Inside the site

<table>
  <tr>
    <td width="50%" valign="top"><img src=".github/readme/screen-bench.jpg" alt="The bench with six labeled models, lights off"><br><b>The bench.</b> Six small working models. Touch one and it plays, and the placard says what it is and links to the case study. Shown with the lights off.</td>
    <td width="50%" valign="top"><img src=".github/readme/screen-work.jpg" alt="FitandFine on a green cutting mat"><br><b>FitandFine.</b> The phone runs the app's four screens with sample data. Scan the apple, log it, or ask the coach.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src=".github/readme/screen-fitform.jpg" alt="The FitForm rep counter with a wooden figure"><br><b>FitForm.</b> Drag the forearm and a rep counts only after the full range. Or press Try it with your camera, and the same rules count yours.</td>
    <td width="50%" valign="top"><img src=".github/readme/screen-hardware.jpg" alt="Three hardware projects on a pegboard"><br><b>Hardware.</b> Light a match in SafeSense, raise fingers to light the LEDs, or steer the robotic arm to move a box.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src=".github/readme/screen-training.jpg" alt="The training section with a Strava embed"><br><b>Training.</b> The distances I train at and a live Strava embed of my 30 km run.</td>
    <td width="50%" valign="top"><img src=".github/readme/screen-case.jpg" alt="The FitForm case study page"><br><b>Case studies.</b> Six pages, each with the working demo, a circuit-board diagram of how it works, results that say where each number came from, and real photos.</td>
  </tr>
</table>

<img src=".github/readme/phones.jpg" alt="Five phone screens: the hero at dusk, the USC caption, the bench on shelves, the FitForm camera button and the SafeSense circuit diagram" width="100%">

<p align="center"><sub>On phones the flight still runs, the bench stacks into shelves, and the case-study diagrams turn vertical.</sub></p>

<p align="right"><a href="#readme-top">Back to top</a></p>

## Design system

One idea runs the page: a workbench with small working models of the projects, so visitors try the work instead of scrolling past pictures of it. The colors come from the real SafeSense booth: a pale wall, MDF, green turf, a blue LCD, a red toy fire truck and amber LEDs. The bench is the one bold element, and everything around it stays plain.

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
| Homepage HTML, CSS and JS | 93 KB compressed, total |
| Whole first view | 259 KB on desktop and 219 KB on a phone, fonts and images included |
| 3D models, textures and video | None. The city is generated in the browser. |
| Live load | Page loaded in 0.41 s with the city flying at 0.80 s on a cold desktop load, 0.24 s and 0.44 s at phone size (median of three, headless Chrome, cache off, fast connection) |
| Third-party requests on first view | 0. The Strava embed loads when you scroll to it. |
| Reduced motion | Still hero and the full bench. The city code is never downloaded, and the first view drops to 206 KB. |
| Text contrast | 5.2:1 or better in light mode and 7.0:1 or better in dark, computed from the color tokens |
| Camera demo | About 10 MB, downloaded once from this site, only after you press the button. Video stays on your device. |
| Tests | 7 unit tests for the rep rules, label tiers and alert logic, all passing |
| Console errors | 0 across all 9 pages at desktop and phone sizes |
| Frameworks | None |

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
![MediaPipe](https://img.shields.io/badge/MediaPipe-camera%20demo-1C2046?style=flat-square&logo=google&logoColor=white)

**Hosting**&nbsp;&nbsp;
![Netlify](https://img.shields.io/badge/Netlify-adityasidham.site-1C2046?style=flat-square&logo=netlify&logoColor=00C7B7)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-mirror-1C2046?style=flat-square&logo=github&logoColor=white)

<p align="right"><a href="#readme-top">Back to top</a></p>

## Project structure

```text
Adi_Portfolio/
├── index.html                 Home (generated)
├── FitandFine.html ...        Six case studies (generated)
├── 404.html, thanks.html      Not-found page and the form's reply without JavaScript
├── _redirects                 Sends old résumé links to the current résumé (Netlify)
├── assets/
│   ├── css/style.css          Tokens, bench, sections, case studies
│   ├── js/city-geo.js         Los Angeles built from numbers
│   ├── js/city.js             WebGL2 renderer and the camera path
│   ├── js/flight.js           Ties the flight to the scroll bar: captions, readout, landing
│   ├── js/bench.js            The bench: each model is a link until this turns it into a button
│   ├── js/iso.js              The isometric drawing kit, shared with the build
│   ├── js/models.js           The parts that move
│   ├── js/demos.js            Every working model: phone, reps, query, house, hand, arm
│   ├── js/rules.js            Rep rules, label tiers and alert logic, tested in Node
│   ├── js/pose-demo.js        The camera demo, loaded only when someone starts it
│   ├── js/main.js             Light and dark mode, menu, copy button, contact form
│   ├── vendor/mediapipe/      Pose model and runtime, served from this site
│   ├── img/case/              Photos and screenshots for the case studies
│   ├── img/og/                Social cards for every page
│   └── img/web/               Photos, logos and the dusk still
├── .build/
│   ├── index_template.html    Homepage source
│   ├── parts.py               Shared head, header, footer, demos and the cache key
│   ├── brand.py               The AS monogram and the icon set
│   ├── bench.mjs              Draws the bench and its models to SVG
│   ├── backdrops.mjs          The cutting mat's rulers, the pegboard tools and the hills
│   ├── build_index.py         Builds index.html
│   ├── projects_data.py       All case-study copy
│   ├── build_projects.py      Case-study template, 404 and thanks pages
│   ├── cards.py               Social cards, favicons and banners
│   └── tests/                 Unit tests for rules.js
└── .github/readme/            Images for this README
```

<p align="right"><a href="#readme-top">Back to top</a></p>

## Run it locally

```bash
git clone https://github.com/AdityaSidham/Adi_Portfolio.git
cd Adi_Portfolio
python3 -m http.server 8765
```

Then open **http://localhost:8765**. The pages use JavaScript modules, so serve the folder rather than opening `index.html` directly.

<details>
<summary><b>Rebuilding after an edit</b></summary>

<br>

Pages are generated, so edit the sources in `.build/` rather than the HTML.

```bash
node .build/bench.mjs              # the bench and its models, to .build/out
node .build/backdrops.mjs          # cutting mat, pegboard and hill backdrops
python3 .build/build_index.py      # index.html
python3 .build/build_projects.py   # the six case studies, 404 and thanks pages
python3 .build/cards.py            # social cards, favicons and banners
node --test .build/tests/*.mjs     # rep rules, label tiers and alert logic
```

After any CSS, JS or image change, bump `V` in `.build/parts.py` and rebuild, so browsers fetch fresh files. Numbers on the site come from [`assets/resume/Aditya_Sidham_Resume.pdf`](assets/resume/Aditya_Sidham_Resume.pdf), and each case study says where its numbers came from. FitForm is a published patent application, so the copy never says "patented".

</details>

<details>
<summary><b>Things worth knowing before you edit</b></summary>

<br>

- **The camera path lives in `city.js`.** `KEYS` holds the distance, pitch, field of view and swing at each point of the scroll. Change those rather than the scroll handler, and keep the last keys in line with the bench in `city-geo.js`.
- **Never put `overflow-x: hidden` alone on `body`.** It breaks anchor links and sticky positioning. The stylesheet uses `clip`. Anything that slides in from the side needs its own section clipped too, or phones get a page that wobbles sideways.
- **The Strava embed is pinned to one activity.** Swap `data-embed-id` in the template to feature another.
- **The contact form uses Netlify Forms.** Form detection has to be on in the Netlify dashboard, or messages are dropped. Without JavaScript the form still posts and lands on `thanks.html`.
- **Hosting.** Every push to `main` deploys to adityasidham.site on Netlify and to GitHub Pages. Netlify only builds `main`, so pushing another branch gives no preview. Pages is case-sensitive, so check filename casing before pushing.

</details>

<p align="right"><a href="#readme-top">Back to top</a></p>

## Credits

- Everything on the site is drawn in code: the city in WebGL2, the bench and its models in SVG. Every photo of me and every product screenshot is real.
- Pose tracking in the camera demo: [MediaPipe](https://ai.google.dev/edge/mediapipe), under the Apache 2.0 license, served from this site.
- Type: [Special Gothic Expanded One](https://fonts.google.com/specimen/Special+Gothic+Expanded+One) and [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), self-hosted.
- Training data from my own [Strava](https://www.strava.com/athletes/186930143) log.

## Contact

Tell me what you're building.

<a href="mailto:sidham@usc.edu"><img src="https://img.shields.io/badge/Email-sidham%40usc.edu-1B47D6?style=for-the-badge&logo=gmail&logoColor=white&labelColor=1C2046" alt="Email sidham@usc.edu"></a>
<a href="https://www.linkedin.com/in/adityasidham/"><img src="https://img.shields.io/badge/LinkedIn-adityasidham-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white&labelColor=1C2046" alt="LinkedIn"></a>
<a href="https://github.com/adityasidham"><img src="https://img.shields.io/badge/GitHub-adityasidham-E9EAF5?style=for-the-badge&logo=github&logoColor=white&labelColor=1C2046" alt="GitHub"></a>
<a href="assets/resume/Aditya_Sidham_Resume.pdf"><img src="https://img.shields.io/badge/R%C3%A9sum%C3%A9-PDF-E9EAF5?style=for-the-badge&labelColor=1C2046" alt="Résumé"></a>

<br>

<div align="center">
<sub>Designed and built by Aditya Sidham in Los Angeles.</sub>
<br>
<sub><a href="#readme-top">Back to top</a></sub>
</div>
