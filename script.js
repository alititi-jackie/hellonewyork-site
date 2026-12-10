document.getElementById('year').textContent = new Date().getFullYear();

(function () {
  var hero = document.querySelector('.hero-full');
  if (!hero) return;
  var slides = hero.querySelectorAll('.hero-photo');
  var dots = hero.querySelectorAll('.hero-dot');
  if (slides.length < 2) return;
  var i = 0, timer = null, DELAY = 5000;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(n) {
    slides[i].classList.remove('is-active');
    if (dots[i]) dots[i].classList.remove('is-active');
    i = (n + slides.length) % slides.length;
    slides[i].classList.add('is-active');
    if (dots[i]) dots[i].classList.add('is-active');
  }
  function next() {
    for (var k = 1; k < slides.length; k++) {
      var n = (i + k) % slides.length;
      if (slides[n].complete && slides[n].naturalWidth > 0) { show(n); return; }
    }
  }
  function start() { if (!reduce && !timer) timer = setInterval(next, DELAY); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function restart() { stop(); start(); }
  hero.addEventListener('click', function (e) {
    if (e.target.closest('a, button')) return;
    next(); restart();
  });
  dots.forEach(function (d, n) {
    d.addEventListener('click', function () { show(n); restart(); });
  });
  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', start);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });
  window.addEventListener('load', function () {
    slides.forEach(function (s) { var im = new Image(); im.src = s.getAttribute('src'); });
  });
  start();
})();

/* Scrollspy: light up the header nav item for the section in view (homepage). */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.topbar .main-nav a, .mobile-nav a'));
  if (!links.length) return;
  var tracked = [];
  function bind(el, pick) {
    if (!el) return;
    var matched = links.filter(pick);
    if (matched.length) tracked.push({ el: el, links: matched });
  }
  ['guides', 'start', 'life', 'explore', 'resources'].forEach(function (id) {
    bind(document.getElementById(id), function (a) { return a.hash === '#' + id; });
  });
  if (!tracked.length) return;
  function setCurrent(entry) {
    tracked.forEach(function (t) {
      t.links.forEach(function (a) { a.classList.toggle('nav-current', t === entry); });
    });
  }
  tracked.forEach(function (t) {
    t.links.forEach(function (a) {
      a.addEventListener('click', function () { setCurrent(t); });
    });
  });
  if (!('IntersectionObserver' in window)) return;
  var visible = new Set();
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var t = tracked.filter(function (x) { return x.el === en.target; })[0];
      if (!t) return;
      if (en.isIntersecting) visible.add(t); else visible.delete(t);
    });
    var current = tracked.filter(function (t) { return visible.has(t); })[0] || null;
    setCurrent(current);
  }, { rootMargin: '-40% 0px -55% 0px' });
  tracked.forEach(function (t) { observer.observe(t.el); });
})();


/* OpenAA UI 0.17.0 shared actions and toast. */
/* Shared behavior; callers retain their own presentation.
   Merge into window.OpenAAUI, never replace or freeze it: sibling
   scripts (e.g. toast.js) register their own members on the same
   object, in any load order. */
window.OpenAAUI = Object.assign(window.OpenAAUI || {}, {
  bindMenu(button, menu, beforeToggle = () => {}) {
    const close = () => { menu.hidden = true; button.setAttribute('aria-expanded','false'); };
    button.addEventListener('click', e => { e.stopPropagation(); const open = menu.hidden; beforeToggle(); menu.hidden = !open; button.setAttribute('aria-expanded', String(open)); });
    menu.addEventListener('click', e => e.stopPropagation());
    document.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    return close;
  },
  async copyText(value) {
    if (navigator.clipboard && window.isSecureContext) { try { await navigator.clipboard.writeText(value); return true; } catch (_) {} }
    const ta = document.createElement('textarea'); ta.value = value; ta.setAttribute('readonly',''); ta.style.position = 'fixed'; ta.style.top = '-9999px'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} ta.remove(); return ok;
  },
  async share(data, notify) {
    if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    notify(await this.copyText(data.url));
  }
});

(()=>{if(window.__oaToast)return;window.__oaToast=true;
window.OpenAAUI=window.OpenAAUI||{};
let el=null,timer=0;
function ensure(){if(el)return el;el=document.createElement("div");el.className="oa-toast";el.setAttribute("role","status");el.setAttribute("aria-live","polite");document.body.append(el);return el}
window.OpenAAUI.toast=function(message,ms){const t=ensure();t.textContent=String(message||"");requestAnimationFrame(()=>t.classList.add("oa-toast-show"));if(timer)clearTimeout(timer);timer=setTimeout(()=>{t.classList.remove("oa-toast-show")},ms||2500)};
})();
(function(){
  var button=document.querySelector('[data-sites-btn]');
  var menu=document.getElementById('sitesMenu');
  if(button && menu){var close=window.OpenAAUI.bindMenu(button,menu);menu.addEventListener('click',function(e){if(e.target.closest('a'))close();});}
  var share=document.querySelector('[data-share]');
  if(share)share.addEventListener('click',function(){window.OpenAAUI.share({title:document.title,url:location.href},function(ok){window.OpenAAUI.toast(ok?'链接已复制':'复制失败，请手动复制网址');});});
})();
