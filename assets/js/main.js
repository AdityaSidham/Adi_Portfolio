// Light and dark mode, menu, copy button and the contact form. No dependencies.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

/* light and dark mode: follows the system until someone presses the switch */
const lights = $('.lights');
if (lights) {
  const paint = () => {
    const off = root.dataset.lights === 'off';
    const say = off ? 'Switch to light mode' : 'Switch to dark mode';
    lights.lastElementChild.textContent = say; lights.title = say;
    $('meta[name=theme-color]').content = off ? '#1D1A38' : '#E9EAF5';
  };
  lights.hidden = false; paint();
  lights.addEventListener('click', () => {
    root.dataset.lights = root.dataset.lights === 'off' ? 'on' : 'off';
    try { localStorage.lights = root.dataset.lights; } catch {}
    paint();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    try { if (localStorage.lights) return; } catch {}
    root.dataset.lights = e.matches ? 'off' : 'on'; paint();
  });
}

/* menu on small screens */
const menu = $('.menu'), top = $('.top');
if (menu) {
  menu.hidden = false;
  const open = v => { top.classList.toggle('is-open', v); menu.setAttribute('aria-expanded', v); menu.textContent = v ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => open(!top.classList.contains('is-open')));
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('is-open')) { open(false); menu.focus(); } });
}

/* copy email */
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1600); }
  catch { location.href = 'mailto:' + b.dataset.copy; }
}));

/* contact form (Netlify Forms). Without JS the browser posts it and lands on thanks.html. */
const form = $('#contact-form');
if (form) {
  form.noValidate = true;
  const status = $('.status', form), btn = $('button', form), fields = $$('[required]', form);
  const problem = f => {
    const v = f.value.trim();
    if (f.name === 'name') return v ? '' : 'Enter your name.';
    if (f.name === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a full email address.';
    return v ? '' : 'Write a message.';
  };
  const check = f => {
    const msg = problem(f);
    f.setAttribute('aria-invalid', Boolean(msg));
    f.parentElement.querySelector('.error').textContent = msg;
    return !msg;
  };
  fields.forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
  const ASK = { 'A role': 'What is the role?', 'A project': 'What are you building?', 'Something else': 'Your message' }, ask = $('label[for=f-message]');
  const topic = () => { ask.textContent = ASK[form.elements.topic.value]; };
  form.addEventListener('change', e => { if (e.target.name === 'topic') topic(); }); form.addEventListener('reset', () => setTimeout(topic)); topic();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = fields.filter(f => !check(f));
    if (bad.length) { bad[0].focus(); return; }
    btn.disabled = true; form.classList.add('is-away'); status.className = 'status'; status.textContent = 'Sending…';
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)) });
      if (!res.ok) throw new Error(res.status);
      status.className = 'status ok';
      status.textContent = `Message sent. I'll reply to ${form.elements.email.value.trim()}.`;
      form.reset();
    } catch {
      status.className = 'status bad';
      status.innerHTML = `That didn't send. Your message is still here. Try again, or <a href="${$('.contact-list .mail').href}">email me instead</a>.`;
    }
    btn.disabled = false; form.classList.remove('is-away');
  });
}

/* the menu underlines the section you're in */
const here = $$('.top nav a[href^="#"]').map(a => [a, document.getElementById(a.hash.slice(1))]).filter(x => x[1]);
if (here.length) {
  const seen = new Set();
  const mark = () => { const now = here.filter(x => seen.has(x[1])).at(-1); here.forEach(([a]) => { if (now && a === now[0]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
  const spy = new IntersectionObserver(es => { es.forEach(e => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); mark(); }, { rootMargin: '-45% 0px -54% 0px' });
  here.forEach(x => spy.observe(x[1]));
}

/* over the dusk photo the header is clear; past it, solid. Only colors change, so nothing moves. */
const hero = $('.home .hero');
if (hero) new IntersectionObserver(([e]) => { if (!root.classList.contains('live')) root.classList.toggle('over', e.isIntersecting); }, { rootMargin: '-92px 0px 0px' }).observe(hero); // while the show is on, show.js decides

/* the drawing on a project card travels to the top of its case study */
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'), art = a?.closest('.pick, .cs-next')?.querySelector('.art'); if (!art) return;
  $$('[style*="view-transition-name"]').forEach(x => { x.style.viewTransitionName = ''; }); art.style.viewTransitionName = 'project-art';
});
addEventListener('pageshow', e => { if (e.persisted) $$('[style*="view-transition-name"]').forEach(x => { x.style.viewTransitionName = ''; }); });

/* on phones, older roles and certificates wait behind a button */
$$('[data-more]').forEach(b => b.addEventListener('click', () => {
  const list = document.getElementById(b.getAttribute('aria-controls')), first = list.querySelector('.older');
  list.classList.add('is-all'); b.setAttribute('aria-expanded', 'true'); b.hidden = true;
  if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
}));
