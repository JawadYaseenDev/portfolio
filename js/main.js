(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var NAV = function () { return $('#nav').offsetHeight; };

  /* ---------- clock ---------- */
  function tick() { var el = $('#pk-time'), t = window.pkTime ? window.pkTime() : ''; if (el && t) el.textContent = t; }
  tick(); setInterval(tick, 20000);

  /* ---------- revolving tool orbit ---------- */
  (function orbit() {
    var heroEl = $('.hero'), photo = $('.hero-photo');
    var rings = $$('.orbit-rings i');
    if (!heroEl || !window.TOOL_ICONS) return;
    var NS = 'http://www.w3.org/2000/svg';
    var list = window.TOOL_ICONS, half = Math.ceil(list.length / 2);
    var items = list.map(function (t, i) {
      var el = document.createElement('span'); el.className = 'tool';
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
      var path = document.createElementNS(NS, 'path'); path.setAttribute('d', t.d); path.setAttribute('fill', t.color);
      svg.appendChild(path); el.appendChild(svg);
      var lab = document.createElement('b'); lab.textContent = t.name; el.appendChild(lab);
      heroEl.appendChild(el);
      var ring = i % 2, idx = Math.floor(i / 2);
      return { el: el, ring: ring, base: (idx / half) * Math.PI * 2 + (ring ? Math.PI / half : 0), hover: false };
    });
    items.forEach(function (it) {
      it.el.addEventListener('mouseenter', function () { it.hover = true; });
      it.el.addEventListener('mouseleave', function () { it.hover = false; });
    });
    var geo = {};
    function measure() {
      var hr = heroEl.getBoundingClientRect(), pr = photo.getBoundingClientRect();
      var w = window.innerWidth, mobile = w <= 820;
      geo.cx = pr.left - hr.left + pr.width / 2;
      geo.cy = pr.top - hr.top + pr.height * (mobile ? .32 : .34);
      geo.rx = [Math.min(w * (mobile ? .46 : .33), 500), Math.min(w * (mobile ? .40 : .26), 400)];
      geo.ry = [geo.rx[0] * .24, geo.rx[1] * .28];
      geo.tilt = [-8 * Math.PI / 180, 7 * Math.PI / 180];
      geo.size = mobile ? 40 : 54;
      geo.cy2 = [geo.cy, geo.cy + (mobile ? 76 : 130)];
      rings.forEach(function (r, k) {
        r.style.width = geo.rx[k] * 2 + 'px'; r.style.height = geo.ry[k] * 2 + 'px';
        r.style.transform = 'translate(' + (geo.cx - geo.rx[k]) + 'px,' + (geo.cy2[k] - geo.ry[k]) + 'px) rotate(' + geo.tilt[k] + 'rad)';
      });
      items.forEach(function (it) { it.el.style.setProperty('--ts', geo.size + 'px'); });
    }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    var running = true, spin = 0, last = performance.now();
    function frame(now) {
      if (!running) return;
      var dt = Math.min(50, now - last); last = now;
      spin += dt * (reduce ? 0 : 0.00016);
      items.forEach(function (it) {
        var k = it.ring, dir = k ? -1 : 1;
        var a = it.base + spin * dir * (k ? 1.2 : 1);
        var ex = Math.cos(a) * geo.rx[k], ey = Math.sin(a) * geo.ry[k], tl = geo.tilt[k];
        var x = geo.cx + ex * Math.cos(tl) - ey * Math.sin(tl);
        var y = geo.cy2[k] + ex * Math.sin(tl) + ey * Math.cos(tl);
        var depth = (Math.sin(a) + 1) / 2;
        var sc = (.66 + depth * .42) * (it.hover ? 1.12 : 1);
        it.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
        it.el.style.zIndex = depth > .5 ? 4 : 2;
        it.el.style.opacity = (.5 + depth * .5).toFixed(2);
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      else if (!vis) running = false;
    }).observe(heroEl);
    window.__orbitMeasure = measure;
  })();

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    window.__lenis = lenis;
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  /* the chat log keeps the wheel only while it can still scroll that way; otherwise the page scrolls */
  $$('.agent-log').forEach(function (el) {
    el.addEventListener('wheel', function (e) {
      var room = e.deltaY < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      el.toggleAttribute('data-lenis-prevent', room);
    }, { passive: true });
  });

  function goTo(sel) {
    var el = typeof sel === 'string' ? $(sel) : sel;
    if (!el) return;
    closeMenu();
    if (lenis) lenis.scrollTo(el, { offset: sel === '#top' ? 0 : -NAV() + 1, duration: 1.3 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  window.goTo = goTo;
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2 || !$(id)) return;
      e.preventDefault(); goTo(id);
      if (id !== '#top') history.replaceState(null, '', id);
    });
  });

  /* ---------- nav ---------- */
  var nav = $('#nav'), lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-scrolled', y > 10);
    if (!document.body.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > lastY && y > 500);
    lastY = y;
  }
  if (lenis) lenis.on('scroll', function (e) { onScroll(e.scroll); });
  else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });

  var burger = $('.nav-burger');
  function closeMenu() {
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    $('#menu').setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }
  burger.addEventListener('click', function () {
    if (document.body.classList.contains('menu-open')) return closeMenu();
    document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    $('#menu').setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ---------- email copy ---------- */
  var ec = $('.email-copy');
  if (ec) ec.addEventListener('click', function () {
    var email = ec.getAttribute('data-email'), hint = $('.ec-hint', ec);
    var done = function () { hint.textContent = 'Copied'; setTimeout(function () { hint.textContent = 'Copy'; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () { location.href = 'mailto:' + email; });
    else location.href = 'mailto:' + email;
  });

  /* ---------- assistant ---------- */
  var agentEl = $('#agent'), slot = $('.agent-slot');
  var agent = window.JawadAgent ? new window.JawadAgent(agentEl) : null;
  var head = $('.agent-head', agentEl);
  head.addEventListener('click', function () {
    if (!agentEl.classList.contains('is-docked')) { $('#agent-input').focus(); return; }
    var open = agentEl.classList.toggle('is-open');
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) setTimeout(function () { $('#agent-input').focus({ preventScroll: true }); }, 50);
  });
  function dock(on) {
    if (on === agentEl.classList.contains('is-docked')) return;
    if (on) {
      slot.style.height = slot.offsetHeight + 'px';
      agentEl.classList.add('is-docked'); agentEl.classList.remove('is-open');
      head.setAttribute('aria-expanded', 'false');
      if (hasGsap && !reduce) gsap.fromTo(agentEl, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, ease: 'power3.out' });
    } else {
      agentEl.classList.remove('is-docked', 'is-open');
      head.setAttribute('aria-expanded', 'true');
      slot.style.height = '';
      if (hasGsap) gsap.set(agentEl, { clearProps: 'transform,opacity,visibility' });
    }
  }

  /* ---------- word splitter ---------- */
  function splitWords(el) {
    var out = [], text = el.textContent;
    el.textContent = '';
    text.split(/\s+/).forEach(function (word, i) {
      if (!word) return;
      if (i) el.appendChild(document.createTextNode(' '));
      var w = document.createElement('span'); w.className = 'w';
      var inner = document.createElement('span'); inner.textContent = word;
      w.appendChild(inner); el.appendChild(w); out.push(inner);
    });
    el.setAttribute('aria-label', text);
    return out;
  }

  var loader = $('.loader');

  /* ---------- hopping hero badges ---------- */
  var badgesStarted = false;
  function startBadges() {
    if (badgesStarted) return; badgesStarted = true;
    var heroEl = $('.hero'), photo = $('.hero-photo'), badges = $$('.hbadge').filter(function (b) { return getComputedStyle(b).display !== 'none'; });
    if (!badges.length) return;
    var slot = [];
    function band() {
      var hr = heroEl.getBoundingClientRect(), nr = $('.hero-name').getBoundingClientRect();
      var navH = NAV(), mobile = window.innerWidth <= 820;
      var top = navH + (mobile ? 6 : 14), bottom = nr.top - hr.top + (mobile ? 2 : 10);
      var left = Math.max(12, nr.left - hr.left + nr.width * (mobile ? 0 : .08)), right = Math.min(hr.width - 12, nr.right - hr.left - nr.width * (mobile ? 0 : .08));
      return { top: top, bottom: Math.max(bottom, top + 44), left: left, right: right, cols: mobile ? 3 : 5 };
    }
    function place(b, i, first) {
      var g = band(), w = b.offsetWidth, h = b.offsetHeight;
      var mobile = window.innerWidth <= 820;
      var cols = mobile ? 3 : 4, rows = Math.max(1, Math.min(mobile ? 2 : 2, Math.floor((g.bottom - g.top) / (h + 6))));
      var total = cols * rows, free = [];
      for (var c = 0; c < total; c++) if (slot.every(function (q, j) { return j === i || q !== c; }) && (first || c !== slot[i])) free.push(c);
      var pick = first ? [0, cols - 1, total - cols, total - 1, 1, 2][i] : free[Math.floor(Math.random() * free.length)];
      if (pick == null || pick >= total || (first && slot.indexOf(pick) > -1)) pick = free[0] != null ? free[0] : i % total;
      slot[i] = pick;
      var col = pick % cols, row = Math.floor(pick / cols);
      var colW = (g.right - g.left) / cols, rowH = (g.bottom - g.top) / rows;
      var x = g.left + colW * col + (colW - w) / 2 + (Math.random() - .5) * Math.max(0, colW - w) * .7;
      var y = g.top + rowH * row + Math.max(0, rowH - h) * Math.random();
      x = Math.max(10, Math.min(heroEl.clientWidth - w - 10, x));
      b.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)';
    }
    badges.forEach(function (b, i) { b.style.transition = 'none'; place(b, i, true); void b.offsetWidth; b.style.transition = ''; setTimeout(function () { b.classList.add('on'); }, i * 220); });
    if (reduce) return;
    var n = 0;
    setInterval(function () {
      if (document.hidden || window.scrollY > window.innerHeight) return;
      var i = n++ % badges.length; place(badges[i], i, false);
    }, 2200);
    window.addEventListener('resize', function () { badges.forEach(function (b, i) { place(b, i, true); }); });
  }

  /* ---------- services: live visuals + spotlight ---------- */
  $$('.svc').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
  if ('IntersectionObserver' in window) {
    var svIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('is-on', e.isIntersecting); }); }, { threshold: .25 });
    $$('.svc').forEach(function (c) { svIO.observe(c); });
  } else $$('.svc').forEach(function (c) { c.classList.add('is-on'); });

  if (!hasGsap) {
    startBadges();
    if (loader) loader.remove();
    if (agent) agent.greet();
    window.addEventListener('scroll', function () { dock(window.scrollY > window.innerHeight * .8 && window.innerWidth > 820); }, { passive: true });
    $$('.flow').forEach(function (f) { f.classList.add('is-on'); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- intro ---------- */
  var revealEls = $$('h2.reveal, p.reveal').filter(function (el) { return el.tagName === 'H2'; });
  var revealWords = revealEls.map(splitWords);

  gsap.set('.hn-word', { yPercent: 30, autoAlpha: 0 });
  gsap.set('.hero-photo img', { y: 40, autoAlpha: 0 });
  gsap.set(['.orbit-rings', '.tool'], { autoAlpha: 0 });
  gsap.set(['.hero-intro', '.agent-slot'], { y: 24, autoAlpha: 0 });

  function ready() {
    var img = $('.hero-photo img');
    var p1 = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    var p2 = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return Promise.race([Promise.all([p1, p2]), new Promise(function (r) { setTimeout(r, 1800); })]);
  }
  var visited = false;
  try { visited = sessionStorage.getItem('jy-intro') === '1'; sessionStorage.setItem('jy-intro', '1'); } catch (e) {}
  if (/[?&]nointro\b/.test(location.search)) visited = true;

  /* JY intro: letters decode from code glyphs, light sweep, then zoom through */
  function intro() {
    return new Promise(function (resolve) {
      var letters = $$('.ld-l', loader), bar = $('.ld-bar i', loader), txt = $('.ld-text', loader);
      var finals = ['J', 'Y'], glyphs = '01<>/{}[]#$%&*+=?ABCDEFGHKLMNPQRSTUVXZ';
      var total = visited || reduce ? 250 : 1250, start = performance.now(), skipped = false;
      var words = ['initialising', 'loading models', 'connecting tools', 'ready'];
      loader.addEventListener('click', function () { skipped = true; });
      document.addEventListener('keydown', function () { skipped = true; }, { once: true });
      (function step(now) {
        var t = Math.min(1, (now - start) / total);
        if (skipped) t = 1;
        letters.forEach(function (l, i) {
          var settle = .55 + i * .35;
          if (t >= settle || t === 1) { l.textContent = finals[i]; l.classList.remove('scr'); }
          else { l.textContent = glyphs[Math.floor(Math.random() * glyphs.length)]; l.classList.add('scr'); }
        });
        bar.style.transform = 'scaleX(' + t + ')';
        txt.textContent = words[Math.min(words.length - 1, Math.floor(t * words.length))];
        if (t < 1) setTimeout(function () { requestAnimationFrame(step); }, 45);
        else resolve(skipped);
      })(start);
    });
  }

  Promise.all([ready(), intro()]).then(function (res) {
    var fast = visited || reduce || res[1];
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (!fast) tl.add(function () { loader.classList.add('sweep'); }).to({}, { duration: .55 });
    tl.to('.ld-bar, .ld-sub, .ld-skip', { autoAlpha: 0, duration: .25 })
      .to('.ld-mark', { scale: fast ? 6 : 16, duration: fast ? .5 : .9, ease: 'power3.in' }, '<')
      .to(loader, { autoAlpha: 0, duration: .45, ease: 'power2.inOut' }, fast ? '-=.3' : '-=.45')
      .set(loader, { display: 'none' })
      .to('.hn-word', { yPercent: 0, autoAlpha: 1, duration: 1.1, stagger: .1 }, '-=.25')
      .to('.hero-photo img', { y: 0, autoAlpha: 1, duration: 1.1 }, '<.1')
      .to(['.orbit-rings', '.tool'], { autoAlpha: 1, duration: .8, stagger: .03, clearProps: 'opacity,visibility' }, '<.3')
      .to(['.hero-intro', '.agent-slot'], { y: 0, autoAlpha: 1, duration: .9, stagger: .08 }, '<.1')
      .add(function () { if (agent) agent.greet(); startBadges(); }, '-=.4');
  });

  /* ---------- scroll ---------- */
  var mm = gsap.matchMedia();
  /* sticky cards taller than the screen pin higher up, so their bottom can still be read.
     Phone address bars resize the window mid-scroll, so small height changes are ignored. */
  function pinCards(cards, gap) {
    var w = 0, h = 0;
    function pin(force) {
      if (force !== true && window.innerWidth === w && Math.abs(window.innerHeight - h) < 150) return;
      w = window.innerWidth; h = window.innerHeight;
      cards.forEach(function (c) { c.style.top = Math.min(NAV() + gap, h - c.offsetHeight - 12) + 'px'; });
    }
    function onResize() { pin(); }
    function onLoad() { pin(true); }
    pin(true);
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onLoad);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onLoad);
    return function () { cards.forEach(function (c) { c.style.top = ''; }); window.removeEventListener('resize', onResize); window.removeEventListener('load', onLoad); };
  }
  mm.add('(max-width: 820px)', function () {
    var cards = $$('.svc5 .svc');
    var unpin = pinCards(cards, 14);
    cards.forEach(function (c, i) {
      var next = cards[i + 1]; if (!next) return;
      gsap.fromTo(c, { scale: 1, filter: 'brightness(1)' }, { scale: .92, filter: 'brightness(.9)', ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top ' + (NAV() + 14), scrub: true } });
    });
    return unpin;
  });

  mm.add('(min-width: 821px)', function () {
    gsap.to('.hero-name', { yPercent: -25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    ScrollTrigger.create({ trigger: '.hero', start: 'bottom 35%', onEnter: function () { dock(true); }, onLeaveBack: function () { dock(false); } });
    var projs = $$('.proj');
    var unpin = pinCards(projs, 24);
    projs.forEach(function (p, i) {
      var next = projs[i + 1]; if (!next) return;
      gsap.fromTo($('.proj-card', p), { scale: 1, filter: 'brightness(1)' }, { scale: .94, filter: 'brightness(.93)', ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top ' + (NAV() + 24), scrub: true } });
    });
    return function () { unpin(); dock(false); };
  });

  revealEls.forEach(function (el, i) {
    gsap.from(revealWords[i], { yPercent: 105, duration: 1, ease: 'power4.out', stagger: .05, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('p.reveal, .offer').forEach(function (el) {
    gsap.from(el, { y: 24, autoAlpha: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  [['.prod-grid', '.prod'], ['.ww-grid', '.site'], ['.bento', '.bt'], ['.facts', '.fact'], ['.skill-groups', '.sg'], ['.post-grid', '.post-card']].forEach(function (pair) {
    var box = $(pair[0]); if (!box) return;
    gsap.from($$(pair[1], box), { y: 50, autoAlpha: 0, duration: 1, stagger: .08, ease: 'power3.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: box, start: 'top 85%' } });
  });
  $$('.proj-text > *, .timeline li, .certs, .about-intro > p, .research-foot').forEach(function (el) {
    gsap.from(el, { y: 24, autoAlpha: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  /* process: progress line fills as you scroll, steps light up */
  (function () {
    var list = document.querySelector('.steps5'); if (!list) return;
    var items = Array.prototype.slice.call(list.querySelectorAll('li'));
    ScrollTrigger.create({ trigger: list, start: 'top 75%', end: 'bottom 45%', scrub: true,
      onUpdate: function (self) {
        var p = self.progress; list.style.setProperty('--p', p.toFixed(3));
        items.forEach(function (li, i) { li.classList.toggle('on', p >= i / (items.length - 1) - 0.02); });
      } });
  })();

  $$('.flow').forEach(function (f) {
    ScrollTrigger.create({ trigger: f, start: 'top 92%', end: 'bottom 8%', toggleClass: { targets: f, className: 'is-on' } });
  });
  gsap.from('.pl-node', { x: -16, autoAlpha: 0, stagger: .1, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.vis-pipeline', start: 'top 75%' } });
  gsap.from('.n8-node', { scale: .8, autoAlpha: 0, stagger: .08, duration: .7, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.vis-n8n', start: 'top 75%' } });
  gsap.from('.vc-msg, .vc-typing', { y: 16, autoAlpha: 0, stagger: .3, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.vis-chat', start: 'top 75%' } });
  gsap.from('.vis-phones img', { y: 60, autoAlpha: 0, stagger: .1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.vis-phones', start: 'top 80%' } });

  $$('.vb-track').forEach(function (track) {
    var dots = $$('.vb-dot', track), timer = null;
    ScrollTrigger.create({
      trigger: track, start: 'top 95%', end: 'bottom 5%',
      onToggle: function (self) {
        clearInterval(timer);
        if (self.isActive && !reduce) timer = setInterval(function () { dots.forEach(function (d) { d.style.left = (8 + Math.random() * 84) + '%'; }); }, 2400);
      }
    });
  });

  $$('.nav-links a[href^="#"]').forEach(function (a) {
    var sec = $(a.getAttribute('href'));
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', toggleClass: { targets: a, className: 'is-active' } });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); if (window.__orbitMeasure) window.__orbitMeasure(); });
})();
