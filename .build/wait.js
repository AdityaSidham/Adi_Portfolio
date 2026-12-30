// In every page's head, right after the stylesheet: the text waits until it can show in its final form and in the right place. A second at most.
(function (d, f) {
  if (!f || !f.load) return; // an old browser: nothing waits
  var c = d.documentElement.classList, trip = performance.getEntriesByType('navigation')[0], back = trip && /^(reload|back)/.test(trip.type), hash = location.hash, fonts, all, old, left;
  var note = 'left ' + ((window.navigation || {}).currentEntry || { key: location.pathname }).key; // the same page can be in the history twice. Older browsers can't tell the two apart
  try { // after a reload, or going back to a page the browser has forgotten: some browsers find the old place late. So the page notes it when the reader leaves, together with the look of its header, and goes there itself
    left = back && sessionStorage[note]; old = parseFloat(left);
    ['pagehide', 'visibilitychange'].forEach(function (when) { addEventListener(when, function () { sessionStorage[note] = scrollY + (c.contains('over') ? ' clear' : ''); }); });
  } catch (e) {} // storage is off
  if (left) c.toggle('over', / clear$/.test(left)); // over: the header is see-through
  var whole = d.createElement('link'), holds = whole.relList && whole.relList.supports && whole.relList.supports('expect'); // can this browser paint nothing until the whole page is there?
  var there = back ? holds || !old : !hash; // can the text show before that?
  var limit = setTimeout(function () { fonts || c.add('plain'); whole.remove(); show(); }, 1000); // plain: this page keeps the system's fonts, so nothing moves later
  function go() {
    if (old) return all && !scrollY && scrollTo(0, old);
    var e = !back && hash && d.getElementById(hash.slice(1)); e && e.scrollIntoView(); // browsers go to a link's section late too, and Safari's engine sometimes not at all
  }
  function show() { clearTimeout(limit); go(); c.remove('wait'); }
  if (back || hash) { whole.rel = 'expect'; whole.href = '#end'; whole.setAttribute('blocking', 'render'); d.head.append(whole); } // the place to show is further down
  if (back && hash) { // the browser would go to the link's section first, and to the old place only once everything is loaded. So the link leaves the address until then
    history.replaceState(history.state, '', location.pathname + location.search); addEventListener('load', function () { location.hash || history.replaceState(history.state, '', hash); });
  }
  c.add('wait');
  Promise.all(['1em "Special Gothic Expanded One"', '1em "Instrument Sans"'].map(function (x) { return f.load(x); })).catch(function () { c.add('plain'); }).then(function () { fonts = 1; c.contains('wait') && there && show(); });
  d.addEventListener('DOMContentLoaded', function () { all = there = 1; c.contains('wait') ? fonts && show() : scrollY || go(); });
})(document, document.fonts)
