// In the homepage's head, before the stylesheet: how the opening starts, before any other script has run. d is the html element.
var h = location.hash, live;
try { live = !sessionStorage.still; } catch (e) { live = true; } // still: show.js found out that this device can't fly the city
live = live && window.WebGL2RenderingContext && !matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection || {}).saveData;
if (live) d.classList.add('live'); // this browser can probably fly the city, so the project scenes get their full height before anything is painted
if (/^(#main)?$/.test(h) || live && /^#(work|scene-)/.test(h)) d.classList.add('over'); // the city is behind the header, so it's clear: at the top, and at the project scenes while they're live. After a reload or going back, wait.js knows better
