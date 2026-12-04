(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var NAV = function () { return $('#nav').offsetHeight; };

  /* ---------- clock ---------- */
  function tick() {
    var t = window.pkTime ? window.pkTime() : '';
    ['#pk-time', '#pk-time-2'].forEach(function (s) { var el = $(s); if (el && t) el.textContent = t; });
  }
  tick(); setInterval(tick, 20000);

  /* ---------- revolving tool orbit ---------- */
  (function orbit() {
    var host = $('.orbit'), heroEl = $('.hero'), photo = $('.hero-photo');
    var rings = $$('.orbit-rings i');
    if (!host || !window.TOOL_ICONS) return;
    var NS = 'http://www.w3.org/2000/svg';
    var items = window.TOOL_ICONS.map(function (t, i) {
      var el = document.createElement('span'); el.className = 'tool';
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
      var path = document.createElementNS(NS, 'path'); path.setAttribute('d', t.d); path.setAttribute('fill', t.color);
      svg.appendChild(path); el.appendChild(svg);
      var lab = document.createElement('b'); lab.textContent = t.name; el.appendChild(lab);
      heroEl.appendChild(el);
      var ring = i % 2;                 // two rings
      var n = Math.ceil(window.TOOL_ICONS.length / 2);
      return { el: el, ring: ring, base: (Math.floor(i / 2) / n) * Math.PI * 2 + (ring ? Math.PI / n : 0), hover: false };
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
      geo.cy = pr.top - hr.top + pr.height * (mobile ? .34 : .36);
      geo.rx = [Math.min(w * (mobile ? .44 : .30), 470), Math.min(w * (mobile ? .40 : .24), 380)];
      geo.ry = [geo.rx[0] * .26, geo.rx[1] * .30];
      geo.tilt = [-10 * Math.PI / 180, 8 * Math.PI / 180];
      geo.size = mobile ? 42 : 58;
      geo.cy2 = [geo.cy, geo.cy + (mobile ? 70 : 120)];
      rings.forEach(function (r, k) {
        r.style.width = geo.rx[k] * 2 + 'px'; r.style.height = geo.ry[k] * 2 + 'px';
        r.style.transform = 'translate(' + (geo.cx - geo.rx[k]) + 'px,' + (geo.cy2[k] - geo.ry[k]) + 'px) rotate(' + geo.tilt[k] + 'rad)';
      });
      items.forEach(function (it) { it.el.style.setProperty('--ts', geo.size + 'px'); });
    }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    var t0 = performance.now(), running = true, spin = 0, last = t0;
    function frame(now) {
      if (!running) return;
      var dt = Math.min(50, now - last); last = now;
      spin += dt * (reduce ? 0 : 0.00022);
      items.forEach(function (it) {
        var dir = it.ring ? -1 : 1;
        var a = it.base + spin * dir * (it.ring ? 1.25 : 1);
        var k = it.ring, rx = geo.rx[k], ry = geo.ry[k], tl = geo.tilt[k];
        var ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
        var x = geo.cx + ex * Math.cos(tl) - ey * Math.sin(tl);
        var y = geo.cy2[k] + ex * Math.sin(tl) + ey * Math.cos(tl);
        var depth = (Math.sin(a) + 1) / 2;           // 0 back, 1 front
        var sc = (.62 + depth * .48) * (it.hover ? 1.15 : 1);
        it.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
        it.el.style.zIndex = depth > .5 ? 4 : 2;
        it.el.style.opacity = (.55 + depth * .45).toFixed(2);
        it.el.style.filter = depth < .35 ? 'blur(' + ((.35 - depth) * 4).toFixed(1) + 'px)' : 'none';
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
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  $$('.agent-log, .agent-chips').forEach(function (el) { el.setAttribute('data-lenis-prevent', ''); });

  function goTo(sel) {
    var el = typeof sel === 'string' ? $(sel) : sel;
    if (!el) return;
    closeMenu();
    if (lenis) lenis.scrollTo(el, { offset: sel === '#top' ? 0 : -NAV() + 1, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    var head = el.querySelector('.h2, .contact-big');
    if (head) setTimeout(function () { head.classList.remove('flash'); void head.offsetWidth; head.classList.add('flash'); }, 900);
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
    nav.classList.toggle('is-scrolled', y > 20);
    if (!document.body.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > lastY && y > 400);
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
    var open = !document.body.classList.contains('menu-open');
    if (!open) return closeMenu();
    document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    $('#menu').setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  });

  /* ---------- email copy ---------- */
  var ec = $('.email-copy');
  ec.addEventListener('click', function () {
    var email = ec.getAttribute('data-email'), hint = $('.ec-hint', ec);
    var done = function () { hint.textContent = 'copied ✓'; setTimeout(function () { hint.textContent = 'click to copy'; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () { location.href = 'mailto:' + email; });
    else location.href = 'mailto:' + email;
  });

  /* ---------- agent ---------- */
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
      if (hasGsap && !reduce) gsap.fromTo(agentEl, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, ease: 'expo.out' });
    } else {
      agentEl.classList.remove('is-docked', 'is-open');
      head.setAttribute('aria-expanded', 'true');
      slot.style.height = '';
      if (hasGsap) gsap.set(agentEl, { clearProps: 'transform,opacity,visibility' });
    }
  }

  /* ---------- word splitter ---------- */
  function splitWords(el) {
    var out = [];
    function wrap(text, tagClone) {
      var frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span'); w.className = 'ln';
        w.style.display = 'inline-block';
        var inner = document.createElement('span');
        if (tagClone) { var c = tagClone.cloneNode(false); c.textContent = part; inner.appendChild(c); }
        else inner.textContent = part;
        w.appendChild(inner); frag.appendChild(w); out.push(inner);
      });
      return frag;
    }
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) el.replaceChild(wrap(n.textContent), n);
      else if (n.nodeType === 1) el.replaceChild(wrap(n.textContent, n), n);
    });
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    return out;
  }

  function splitChars(el) {
    var t = el.textContent; el.textContent = '';
    return t.split('').map(function (ch) { var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; el.appendChild(s); return s; });
  }

  /* ---------- no-GSAP fallback ---------- */
  if (!hasGsap) {
    $('.loader') && $('.loader').remove();
    if (agent) agent.greet();
    window.addEventListener('scroll', function () { dock(window.scrollY > window.innerHeight * .8 && window.innerWidth > 820); }, { passive: true });
    $$('.flow').forEach(function (f) { f.classList.add('is-on'); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- cursor + magnetic ---------- */
  if (fine && !reduce) {
    document.documentElement.classList.add('has-cursor');
    var cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-ring em');
    var dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    var rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { cur.classList.add('is-ready'); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    $$('.site').forEach(function (s) { if (s.tagName === 'A') s.setAttribute('data-cursor', 'Visit'); });
    document.addEventListener('mouseover', function (e) {
      var lab = e.target.closest('[data-cursor]');
      var link = e.target.closest('a, button, input');
      cur.classList.toggle('is-label', !!lab);
      cur.classList.toggle('is-link', !lab && !!link);
      if (lab) label.textContent = lab.getAttribute('data-cursor');
    });
    document.addEventListener('mouseleave', function () { gsap.to([dot, ring], { autoAlpha: 0, duration: .2 }); });
    document.addEventListener('mouseenter', function () { gsap.to([dot, ring], { autoAlpha: 1, duration: .2 }); });

    $$('.magnetic').forEach(function (m) {
      var mx = gsap.quickTo(m, 'x', { duration: .5, ease: 'elastic.out(1,.4)' }), my = gsap.quickTo(m, 'y', { duration: .5, ease: 'elastic.out(1,.4)' });
      m.addEventListener('mousemove', function (e) {
        var r = m.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * .28); my((e.clientY - r.top - r.height / 2) * .35);
      });
      m.addEventListener('mouseleave', function () { mx(0); my(0); });
    });

    /* hero mouse parallax */
    var hero = $('.hero');
    var px = gsap.quickTo('.hero-photo img', 'x', { duration: 1, ease: 'power3' });
    var nx = gsap.quickTo('.hero-name', 'x', { duration: 1.2, ease: 'power3' });
    hero.addEventListener('mousemove', function (e) {
      var k = e.clientX / window.innerWidth - .5;
      px(k * 14); nx(k * -26);
    });
  }

  /* ---------- intro ---------- */
  var chars = [];
  $$('.hn-word').forEach(function (w) { w.style.overflow = 'hidden'; w.style.paddingBottom = '.06em'; chars = chars.concat(splitChars(w)); });
  var lineEls = $$('.reveal-lines');
  var lineWords = lineEls.map(splitWords);

  var visited = false;
  try { visited = sessionStorage.getItem('jy-visited') === '1'; sessionStorage.setItem('jy-visited', '1'); } catch (e) {}

  gsap.set(chars, { yPercent: 110 });
  gsap.set('.hero-photo img', { yPercent: 14, autoAlpha: 0 });
  gsap.set(['.orbit-rings', '.tool'], { autoAlpha: 0 });
  gsap.set(['.hero-meta', '.hero-intro', '.agent-slot', '.nav'], { y: 24, autoAlpha: 0 });

  function ready() {
    var img = $('.hero-photo img');
    var p1 = img.decode ? img.decode().catch(function () {}) : Promise.resolve();
    var p2 = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var timeout = new Promise(function (r) { setTimeout(r, 2200); });
    return Promise.race([Promise.all([p1, p2]), timeout]);
  }

  var loader = $('.loader');
  var counter = { v: 0 };
  var minTime = new Promise(function (r) { setTimeout(r, visited || reduce ? 150 : 900); });
  gsap.to(counter, { v: 92, duration: visited ? .15 : .9, ease: 'power2.out', onUpdate: function () { $('.loader-pct').textContent = Math.round(counter.v); } });
  gsap.to('.loader-line i', { scaleX: .92, duration: visited ? .15 : .9, ease: 'power2.out' });

  Promise.all([ready(), minTime]).then(function () {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to(counter, { v: 100, duration: .25, onUpdate: function () { $('.loader-pct').textContent = Math.round(counter.v); } })
      .to('.loader-line i', { scaleX: 1, duration: .25 }, '<')
      .to(loader, { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '+=.05')
      .set(loader, { display: 'none' })
      .to(chars, { yPercent: 0, duration: 1.3, stagger: .035 }, '-=.55')
      .to(['.orbit-rings', '.tool'], { autoAlpha: 1, duration: 1.2, stagger: .06, clearProps: 'opacity,visibility' }, '<.3')
      .to('.hero-photo img', { yPercent: 0, autoAlpha: 1, duration: 1.4 }, '<.15')
      .to(['.nav', '.hero-meta', '.hero-intro', '.agent-slot'], { y: 0, autoAlpha: 1, duration: 1.1, stagger: .08 }, '<.35')
      .add(function () { if (agent) agent.greet(); }, '-=.6');
  });

  /* ---------- scroll animations ---------- */
  var mm = gsap.matchMedia();

  mm.add('(min-width: 821px)', function () {
    // hero depth on scroll
    gsap.to('.hero-name', { yPercent: -35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // agent dock
    ScrollTrigger.create({ trigger: '.hero', start: 'bottom 35%', onEnter: function () { dock(true); }, onLeaveBack: function () { dock(false); } });

    // project stacking
    var projs = $$('.proj');
    projs.forEach(function (p, i) {
      var next = projs[i + 1]; if (!next) return;
      gsap.to($('.proj-card', p), { scale: .92, filter: 'brightness(.94)', ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top ' + (NAV() + 20), scrub: true } });
    });

    // horizontal clients
    var track = $('.hs-track');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    gsap.to(track, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: '.hscroll', start: 'center center', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    gsap.from('.site-shot img', { scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.hscroll', start: 'top bottom', end: 'bottom top', scrub: true } });

    return function () { dock(false); };
  });

  // headings word reveal
  lineEls.forEach(function (el, i) {
    gsap.from(lineWords[i], { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  // generic fade-ups
  $$('.svc, .proj-text > *, .clients-copy, .research-side, .interests li, .timeline li, .sg, .about-intro > p, .certs, .contact-row, .socials li, .offer').forEach(function (el) {
    gsap.from(el, { y: 36, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$('.sg').forEach(function (g) {
    gsap.from($$('li', g), { y: 14, autoAlpha: 0, duration: .6, stagger: .03, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 85%' } });
  });

  // bento + facts pop
  gsap.from('.bt', { y: 60, autoAlpha: 0, scale: .94, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.bento', start: 'top 80%' } });
  gsap.from('.fact', { y: 30, autoAlpha: 0, rotate: -3, duration: .9, stagger: .08, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.facts', start: 'top 85%' } });

  // contact big text
  var cb = $$('.cb-line');
  gsap.from(cb, { yPercent: 60, autoAlpha: 0, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.contact-big', start: 'top 85%' } });

  // flows: start packets when visible
  $$('.flow').forEach(function (f) {
    ScrollTrigger.create({ trigger: f, start: 'top 90%', end: 'bottom 10%', toggleClass: { targets: f, className: 'is-on' } });
  });

  // pipeline nodes cascade
  gsap.from('.pl-node', { x: -20, autoAlpha: 0, stagger: .12, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '.vis-pipeline', start: 'top 75%' } });
  gsap.from('.n8-node', { scale: .6, autoAlpha: 0, stagger: .1, duration: .8, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.vis-n8n', start: 'top 75%' } });
  gsap.from('.vc-msg, .vc-typing', { y: 20, autoAlpha: 0, stagger: .35, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '.vis-chat', start: 'top 75%' } });
  gsap.from('.vis-phones img', { y: 80, autoAlpha: 0, stagger: .12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.vis-phones', start: 'top 80%' } });

  // bias dots re-classify while visible
  $$('.vb-track').forEach(function (track) {
    var dots = $$('.vb-dot', track), timer = null;
    ScrollTrigger.create({
      trigger: track, start: 'top 95%', end: 'bottom 5%',
      onToggle: function (self) {
        clearInterval(timer);
        if (self.isActive && !reduce) timer = setInterval(function () { dots.forEach(function (d) { d.style.left = (8 + Math.random() * 84) + '%'; }); }, 2200);
      }
    });
  });

  // nav active link
  $$('.nav-links a').forEach(function (a) {
    var sec = $(a.getAttribute('href'));
    if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', toggleClass: { targets: a, className: 'is-active' } });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); if (window.__orbitMeasure) window.__orbitMeasure(); });
})();
