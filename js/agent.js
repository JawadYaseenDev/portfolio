/* Jawad's portfolio agent: scripted answers built only from his real profile. */
(function () {
  'use strict';

  var CV = 'files/Jawad_Yaseen_CV.pdf';
  var MAIL = 'mailto:jawadyaseen140@gmail.com?subject=Call%20request&body=Hi%20Jawad%2C%20I%27d%20like%20a%2015-minute%20call%20about%3A%20';

  var INTENTS = [
    {
      id: 'build', chip: 'What do you build?',
      re: /(what.*(do|build|make|offer)|services?|help (us|me)|automat(e|ion)s?\b|agents?|chatbots?|workflows?)/i,
      steps: ['reading services.md', 'matching 4 services'],
      text: ['Jawad builds AI workflows, agents and chatbots for small teams: instant lead replies, CV screening, chatbots that answer from your own documents, and n8n or Python glue between your tools.'],
      actions: [{ label: 'See services', go: '#services' }, { label: 'Book a call', href: MAIL }]
    },
    {
      id: 'projects', chip: 'Show me projects',
      re: /(projects?|portfolio|demos?|examples?|github|case stud|(your|his) work|show me)/i,
      steps: ['searching projects/', 'found 5 projects'],
      text: ['Five working projects: an AI CV Screener, an n8n AI Lead Responder, a Company Docs Chatbot, News-Narrative (bias detection for Pakistani news) and EduPath (a Flutter + FastAPI guidance app with 95 tests).'],
      actions: [{ label: 'Open projects', go: '#work' }]
    },
    {
      id: 'trial', chip: 'Can you automate a task for us?',
      re: /(trial|for free|free (week|task)|task for|try (you|him)|test (you|him)|first week|pilot|hire|start)/i,
      steps: ['checking the offer'],
      text: ['Yes. Name one task that eats your week. In his first week Jawad automates it for free, so you can judge the work before paying anything.'],
      actions: [{ label: 'Name your task', href: MAIL }]
    },
    {
      id: 'hours', chip: 'Do you work US or UK hours?',
      re: /(hours?|time ?zones?|\bremote\b|availab|where.*(based|live|from)|located|location|full.?time|part.?time|contract|\bus\b.*(time|shift)|\buk\b)/i,
      steps: ['checking calendar'],
      text: function () { return ['Yes. Jawad is in Rahim Yar Khan, Pakistan (UTC+5, it\'s ' + pkTime() + ' there now) and works US or UK hours. He\'s open to remote full-time, part-time or contract work.']; },
      actions: [{ label: 'Contact', go: '#contact' }]
    },
    {
      id: 'experience', chip: 'What\'s your experience?',
      re: /(experience|background|pentadevs|company|career|job|intern|years?|team|lead)/i,
      steps: ['reading cv.pdf'],
      text: ['Co-Founder and COO of PentaDevs since 2025: he leads 4+ developers and has delivered 8+ client projects, including sites for the Diyanet Center of America and Cambridge Central Mosque. Before that he was an AI/ML intern (CNN/RNN models, evaluation workflows).'],
      actions: [{ label: 'Client work', go: '#clients' }, { label: 'About', go: '#about' }]
    },
    {
      id: 'stack', chip: 'Which tools do you use?',
      re: /(stack|tools?|skills?|tech|python|n8n|zapier|langchain|rag|llm|openai|framework|languages?)/i,
      steps: ['loading toolbelt'],
      text: ['Python, LLMs, RAG, LangChain and agents on the AI side; n8n, Zapier and REST APIs for automation; FastAPI, Flask and SQL for backends; plus Flutter, JavaScript, WordPress and Shopify.'],
      actions: [{ label: 'Full toolbelt', go: '#skills' }]
    },
    {
      id: 'research', chip: 'I\'m a researcher',
      re: /(research|professor|lab|paper|urdu|nlp|phd|academic|university|siegen|dataset)/i,
      steps: ['opening research notes'],
      text: ['Jawad is a native Urdu speaker who built News-Narrative, an NLP system for bias and framing in Pakistani news. He\'d like to support research remotely: Urdu datasets, replications, evaluation scripts, annotation and demos.'],
      actions: [{ label: 'Research fit', go: '#research' }]
    },
    {
      id: 'education', chip: 'Education?',
      re: /(education|degree|study|studied|graduat|cgpa|gpa|kfueit|bs\b|certificat|ibm)/i,
      steps: ['reading cv.pdf'],
      text: ['BS Computer Science at KFUEIT (2022–2026), CGPA 3.62/4.00, with a Merit Scholarship. Certificates include IBM Machine Learning with Python and IBM Deep Learning with Keras; the IBM AI Engineering certificate is in progress.'],
      actions: [{ label: 'Download CV', href: CV, download: true }]
    },
    {
      id: 'cv', chip: 'Send me the CV',
      re: /(cv|resume|résumé|pdf|download)/i,
      steps: ['fetching cv.pdf'],
      text: ['Here it is: one page, PDF.'],
      actions: [{ label: 'Download CV', href: CV, download: true }]
    },
    {
      id: 'contact', chip: 'How do I reach you?',
      re: /(contact|email|reach|\bcall\b|meet|book|talk|linkedin|phone|whatsapp|hello|\bhi\b|\bhey\b)/i,
      steps: ['opening inbox'],
      text: ['Email jawadyaseen140@gmail.com, or book a 15-minute call and he\'ll reply with times in your time zone.'],
      actions: [{ label: 'Book a call', href: MAIL }, { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jawadyaseen', ext: true }]
    }
  ];

  var FALLBACK = {
    steps: ['searching profile'],
    text: ['I\'m a small scripted agent, so I only know Jawad\'s CV and projects. Try one of the suggestions, or ask him directly; he replies fast.'],
    actions: [{ label: 'Email Jawad', href: MAIL }]
  };

  var CHIP_ORDER = ['build', 'projects', 'trial', 'hours', 'research', 'cv'];

  function pkTime() {
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' }).format(new Date());
    } catch (e) { return ''; }
  }
  window.pkTime = pkTime;

  var MATCH_ORDER = ['cv', 'research', 'trial', 'education', 'hours', 'projects', 'stack', 'experience', 'build', 'contact'];
  function match(q) {
    for (var i = 0; i < MATCH_ORDER.length; i++) { var it = byId(MATCH_ORDER[i]); if (it.re.test(q)) return it; }
    return FALLBACK;
  }
  function byId(id) { for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i].id === id) return INTENTS[i]; }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }

  function Agent(root) {
    this.root = root;
    this.log = root.querySelector('.agent-log');
    this.chips = root.querySelector('.agent-chips');
    this.form = root.querySelector('.agent-form');
    this.input = root.querySelector('#agent-input');
    this.busy = false;
    this.asked = {};
    var self = this;
    this.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = self.input.value.trim();
      if (!q || self.busy) return;
      self.input.value = '';
      self.ask(q, match(q));
    });
    this.renderChips();
  }

  Agent.prototype.renderChips = function () {
    var self = this;
    this.chips.innerHTML = '';
    CHIP_ORDER.concat(['experience', 'stack', 'education', 'contact']).forEach(function (id) {
      if (self.asked[id]) return;
      var it = byId(id);
      if (!it || self.chips.children.length >= 5) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = it.chip;
      b.addEventListener('click', function () { if (!self.busy) self.ask(it.chip, it); });
      self.chips.appendChild(b);
    });
  };

  Agent.prototype.scroll = function () { this.log.scrollTop = this.log.scrollHeight; };

  Agent.prototype.add = function (cls, html) {
    var el = document.createElement('div');
    el.className = 'msg ' + cls;
    if (html != null) el.innerHTML = html;
    this.log.appendChild(el); this.scroll();
    return el;
  };

  Agent.prototype.greet = function () {
    var self = this;
    var it = { steps: [], text: ['Hi, I\'m Jawad\'s agent. Ask me anything about his work, or tap a question below.'], actions: [] };
    return self.reply(it, true);
  };

  Agent.prototype.ask = function (q, it) {
    var u = this.add('msg-user'); u.textContent = q;
    if (it && it.id) this.asked[it.id] = true;
    this.renderChips();
    return this.reply(it);
  };

  Agent.prototype.reply = async function (it, quiet) {
    var self = this;
    self.busy = true;
    var el = self.add('msg-bot', '<span class="typing"><i></i><i></i><i></i></span>');
    await wait(quiet ? 500 : 650);
    el.innerHTML = '';
    if (it.steps && it.steps.length && !quiet) {
      var st = document.createElement('div'); st.className = 'steps'; el.appendChild(st);
      for (var i = 0; i < it.steps.length; i++) {
        var s = document.createElement('span'); s.textContent = it.steps[i]; st.appendChild(s); self.scroll();
        await wait(380 + Math.random() * 260);
        s.classList.add('done');
      }
    } else { await wait(quiet ? 200 : 350); }
    var paras = typeof it.text === 'function' ? it.text() : it.text;
    for (var p = 0; p < paras.length; p++) {
      var para = document.createElement('p'); el.appendChild(para);
      var words = paras[p].split(' ');
      var caret = document.createElement('span'); caret.className = 'caret';
      para.appendChild(caret);
      for (var w = 0; w < words.length; w++) {
        caret.insertAdjacentText('beforebegin', (w ? ' ' : '') + words[w]);
        if (w % 3 === 0) self.scroll();
        await wait(22 + Math.random() * 28);
      }
      caret.remove();
    }
    if (it.actions && it.actions.length) {
      var acts = document.createElement('div'); acts.className = 'msg-actions';
      it.actions.forEach(function (a) {
        var x;
        if (a.go) {
          x = document.createElement('button'); x.type = 'button';
          x.addEventListener('click', function () { if (window.goTo) window.goTo(a.go); else location.hash = a.go; });
        } else {
          x = document.createElement('a'); x.href = a.href;
          if (a.download) x.setAttribute('download', '');
          if (a.ext) { x.target = '_blank'; x.rel = 'noopener'; }
        }
        x.textContent = a.label + (a.go ? ' ↓' : ' →');
        acts.appendChild(x);
      });
      el.appendChild(acts);
    }
    self.scroll();
    self.busy = false;
  };

  window.JawadAgent = Agent;
})();
