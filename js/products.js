/* Products showcase: auto-advancing tabs, live mock panels, detail sheet. */
(function () {
  'use strict';

  var MAIL = function (name) { return 'mailto:jawadyaseen140@gmail.com?subject=' + encodeURIComponent(name + ' for my business') + '&body=' + encodeURIComponent('Hi Jawad, I\'d like to know if ' + name + ' fits my business. We are: '); };

  var DATA = {
    pickwell: { name: 'Pickwell', type: 'AI calling agent',
      lead: 'An AI voice agent that answers every call 24/7 in your business name, qualifies the caller and books the job straight into your calendar.',
      steps: [['Answers', 'First ring, day or night'], ['Qualifies', 'Need, address, urgency'], ['Books and logs', 'Calendar, SMS, CRM']],
      forWho: 'Home-service companies that can\'t afford a missed call: HVAC, plumbing, cleaning, repairs.',
      status: 'Live with clients. Their names stay private at their request.' },
    traveldesk: { name: 'TravelDesk', type: 'Calling agent + CRM for travel',
      lead: 'An AI agent that answers package questions around the clock, plus a CRM that tracks every traveller from first call to departure.',
      steps: [['Answers inquiries', 'Packages, dates, prices'], ['Follows up', 'Calls, SMS and email'], ['Tracks bookings', 'Docs, deposits, departures']],
      forWho: 'Travel, tour, Umrah and Hajj agencies.',
      status: 'Live with clients. Their names stay private at their request.' },
    haulvane: { name: 'Haulvane', type: 'Trucking dispatch automation',
      lead: 'Reads rate confirmations and broker emails, drafts the dispatch for your approval and keeps drivers and brokers updated.',
      steps: [['Reads the load', 'Emails and rate confirmations'], ['Drafts the dispatch', 'You approve in one tap'], ['Updates everyone', 'Drivers and brokers']],
      forWho: 'Carriers and dispatch teams tired of retyping load details.',
      status: 'Live with clients. Their names stay private at their request.' },
    vizzo: { name: 'Vizzo', type: 'Computer vision',
      lead: 'Turns the cameras you already own into a system that counts stock, checks safety gear and flags problems in real time.',
      steps: [['Watches', 'Your existing cameras'], ['Detects', 'Stock, safety gear, defects'], ['Alerts', 'Phone, Slack, reports']],
      forWho: 'Warehouses, stores and job sites with cameras already on the wall.',
      status: 'Live with clients. Their names stay private at their request.' },
    kinlo: { name: 'Kinlo', type: 'Custom CRM',
      lead: 'A CRM built around how your team already works: your pipeline, your stages and your reports, with AI that logs every conversation and reminds people what comes next.',
      steps: [['Maps your process', 'Stages you already use'], ['Logs automatically', 'Calls, emails, forms'], ['Reminds and reports', 'Nothing slips']],
      forWho: 'Teams that have outgrown spreadsheets and one-size-fits-all CRMs.',
      status: 'Live with clients. Their names stay private at their request.' },
    sello: { name: 'Sello', type: 'Bots that sell for you',
      lead: 'White-label bots that sell products, run paid memberships and take payments inside Telegram, WhatsApp and Discord, all under your own brand.',
      steps: [['Customer chats', 'Telegram, WhatsApp, Discord'], ['Bot sells', 'Catalogue, upsells, payment'], ['You get paid', 'Orders and members tracked']],
      forWho: 'Online stores and paid communities on Telegram, WhatsApp and Discord.',
      status: 'Live with clients. Their names stay private at their request.' },
    outpace: { name: 'Outpace', type: 'WhatsApp AI agent',
      lead: 'An AI agent on your WhatsApp Business number that replies in seconds, answers questions from your own information and books appointments 24/7.',
      steps: [['Replies instantly', '24/7 on WhatsApp'], ['Answers and qualifies', 'From your own information'], ['Books and hands off', 'To a person when needed']],
      forWho: 'Clinics, salons and local services that live on WhatsApp.',
      status: 'Live with clients. Their names stay private at their request.' }
  };
  window.PRODUCTS = DATA;

  var root = document.querySelector('[data-ps]');
  if (!root) return;
  var tabs = Array.prototype.slice.call(root.querySelectorAll('.ps-tab'));
  var panels = Array.prototype.slice.call(root.querySelectorAll('.ps-panel'));
  var ids = tabs.map(function (t) { return t.getAttribute('data-id'); });
  var DUR = 7000, idx = 0, timer = null, inView = false, hover = false, userPicked = false;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.style.setProperty('--dur', DUR / 1000 + 's');

  function show(i, focus) {
    idx = (i + ids.length) % ids.length;
    tabs.forEach(function (t, k) {
      var on = k === idx;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var prog = t.querySelector('.ps-prog'); if (on && prog) { prog.style.display = 'none'; void prog.offsetWidth; prog.style.display = ''; }
    });
    var n = panels.length;
    panels.forEach(function (p, k) {
      p.style.transform = '';
      p.classList.toggle('is-active', k === idx);
      p.classList.toggle('is-prev', k === (idx - 1 + n) % n);
      p.classList.toggle('is-next', k === (idx + 1) % n);
      p.setAttribute('aria-hidden', k === idx ? 'false' : 'true');
    });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === idx); });
    fitHeight();
    if (focus) tabs[idx].focus();
    var strip = root.querySelector('.ps-tabs');
    if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: tabs[idx].offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' });
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (reduce || userPicked || !inView || hover) { root.classList.add('is-paused'); return; }
    root.classList.remove('is-paused');
    timer = setTimeout(function () { show(idx + 1); }, DUR);
  }

  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { userPicked = true; show(k); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); userPicked = true; show(idx + 1, true); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); userPicked = true; show(idx - 1, true); }
    });
  });
  var stage = root.querySelector('.ps-stage');
  var track = root.querySelector('.ps-track');
  /* dots + hint (shown on phones) */
  var dotWrap = document.createElement('div'); dotWrap.className = 'ps-dots'; dotWrap.setAttribute('aria-hidden', 'true');
  var dots = panels.map(function () { var d = document.createElement('i'); dotWrap.appendChild(d); return d; });
  var hint = document.createElement('p'); hint.className = 'ps-swipe'; hint.textContent = 'Swipe to see the next product';
  stage.appendChild(dotWrap); stage.appendChild(hint);
  /* one height for every card, so the page never shifts while the cards auto-advance */
  var fitW = 0;
  function fitHeight(force) {
    if (force !== true && track.offsetWidth === fitW) return;
    fitW = track.offsetWidth;
    panels.forEach(function (p) { p.style.minHeight = ''; });
    var h = Math.max.apply(null, panels.map(function (p) { return p.offsetHeight; }));
    panels.forEach(function (p) { p.style.minHeight = h + 'px'; });
    track.style.height = h + 'px';
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  window.addEventListener('resize', function () { fitHeight(); });
  window.addEventListener('load', function () { fitHeight(true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitHeight(true); });

  /* swipe / drag */
  var sx = 0, sy = 0, dx = 0, dragging = false, decided = false, horiz = false, moved = false;
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    sx = e.clientX; sy = e.clientY; dx = 0; dragging = true; decided = false; horiz = false; moved = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var mx = e.clientX - sx, my = e.clientY - sy;
    if (!decided && (Math.abs(mx) > 8 || Math.abs(my) > 8)) { decided = true; horiz = Math.abs(mx) > Math.abs(my); if (horiz) track.classList.add('dragging'); }
    if (!horiz) return;
    moved = true; dx = mx;
    var a = panels[idx], w = track.offsetWidth, k = Math.min(1, Math.abs(dx) / w);
    a.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / w * 4) + 'deg) scale(' + (1 - k * .06) + ')';
    var n = panels.length, side = dx < 0 ? panels[(idx + 1) % n] : panels[(idx - 1 + n) % n];
    side.style.transform = 'translateX(' + ((dx < 0 ? 1 : -1) * (12 - k * 12)) + '%) scale(' + (.88 + k * .12) + ')';
    side.style.opacity = .55 + k * .45;
  });
  function endDrag() {
    if (!dragging) return; dragging = false;
    track.classList.remove('dragging');
    panels.forEach(function (p) { p.style.opacity = ''; });
    if (horiz && Math.abs(dx) > Math.min(90, track.offsetWidth * .2)) { userPicked = true; show(idx + (dx < 0 ? 1 : -1)); }
    else panels.forEach(function (p) { p.style.transform = ''; });
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  track.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  stage.addEventListener('mouseenter', function () { hover = true; schedule(); });
  stage.addEventListener('mouseleave', function () { hover = false; schedule(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; schedule(); }, { threshold: .35 }).observe(root);
  else inView = true;

  /* detail sheet */
  var sheet = document.getElementById('prod-sheet');
  var body = sheet.querySelector('.sheet-body');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open(id) {
    var d = DATA[id]; if (!d) return;
    var k = ids.indexOf(id); if (k > -1) { userPicked = true; show(k); }
    body.innerHTML =
      '<p class="ps-type">' + esc(d.type) + '</p>' +
      '<h3 id="sheet-title">' + esc(d.name) + '</h3>' +
      '<p class="lead">' + esc(d.lead) + '</p>' +
      '<div class="sheet-steps">' + d.steps.map(function (s, i) { return '<div><span>' + (i + 1) + '</span><b>' + esc(s[0]) + '</b><small>' + esc(s[1]) + '</small></div>'; }).join('') + '</div>' +
      '<div class="sheet-meta"><div><small>Built for</small><p>' + esc(d.forWho) + '</p></div><div><small>Status</small><p>' + esc(d.status) + '</p></div></div>' +
      '<p class="ps-type" style="margin-bottom:10px">How setup works</p>' +
      '<ul class="sheet-setup"><li>1 · Research how you work</li><li>2 · Configure to your tools</li><li>3 · Test on real data</li><li>4 · Keep improving</li></ul>' +
      '<div class="sheet-cta"><a class="btn btn-primary" href="' + MAIL(d.name) + '">Ask about ' + esc(d.name) + '</a><button class="btn btn-quiet" type="button" data-close>Close</button></div>';
    body.querySelector('[data-close]').addEventListener('click', close);
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
    if (window.__lenis) window.__lenis.stop();
  }
  function close() { if (sheet.close) sheet.close(); else sheet.removeAttribute('open'); }
  sheet.addEventListener('close', function () { if (window.__lenis) window.__lenis.start(); });
  sheet.querySelector('.sheet-x').addEventListener('click', close);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
  Array.prototype.forEach.call(root.querySelectorAll('.ps-more'), function (b) {
    b.addEventListener('click', function () { open(b.getAttribute('data-id')); });
  });
  panels.forEach(function (p) { var m = p.querySelector('.mock'); if (m) { m.style.cursor = 'pointer'; m.addEventListener('click', function () { open(p.getAttribute('data-id')); }); } });
  window.openProduct = open;

  show(0);
})();
