/* Site assistant: answers built only from Jawad's real profile. */
(function () {
  'use strict';

  var CV = 'files/Jawad_Yaseen_CV.pdf';
  var MAIL = 'mailto:jawadyaseen140@gmail.com?subject=Call%20request&body=Hi%20Jawad%2C%20I%27d%20like%20to%20talk%20about%3A%20';

  var INTENTS = [
    { id: 'build', chip: 'What do you build?',
      re: /(what.*(do|build|make|offer)|services?|help (us|me)|automat(e|ion)s?\b|workflows?)/i,
      text: ['Five services: CRM Systems (HubSpot and GoHighLevel set up with intelligence inside), Custom Software and AI Web Apps, AI Engineering (agents, RAG with evaluation, computer vision, fine-tuning), Business Automation (instant lead replies, follow-ups, missed-call text-back) and AI Chat Assistants on WhatsApp, Instagram and your website.'],
      actions: [{ label: 'See services', go: '#services' }, { label: 'Book a 30-min call', href: 'https://calendly.com/jawadyaseen140/30min', ext: true }] },
    { id: 'projects', chip: 'Show me projects',
      re: /(projects?|portfolio|demos?|examples?|github|case stud|(your|his) work|show me)/i,
      text: ['Five projects, all with code on GitHub: an AI CV Screener (12 to 13 of 15 CVs tiered correctly across three runs), an AI Lead Responder with a mini CRM (11 of 12 leads tiered correctly, reply email sent in a median 6.1 seconds), a Company Docs Chatbot (16 of 16 answers with the right source), News-Narrative (bias detection for Pakistani news) and EduPath (a Flutter and FastAPI app with 95 tests).'],
      actions: [{ label: 'Open projects', go: '#work' }, { label: 'CV Screener', href: 'projects/ai-cv-screener/' }, { label: 'Lead Responder', href: 'projects/ai-lead-responder/' }, { label: 'Docs Chatbot', href: 'projects/company-docs-chatbot/' }] },
    { id: 'products', chip: 'What have you built?',
      re: /(products?|built|build any|what.*(made|created)|calling agent|voice|receptionist|crm|computer vision|trucking|dispatch|bots?)/i,
      text: ['With the PentaDevs team, Jawad has built these AI products: Pickwell (AI calling agent), TravelDesk (calling agent and CRM for travel agencies), Haulvane (trucking dispatch), Vizzo (computer vision), Kinlo (custom CRM), Sello (selling bots) and Outpace (WhatsApp AI agent). Pickwell is in pilot; the others are live with clients, whose names stay private. Tap one to see it.'],
      actions: [{ label: 'Pickwell', product: 'pickwell' }, { label: 'TravelDesk', product: 'traveldesk' }, { label: 'Haulvane', product: 'haulvane' }, { label: 'Vizzo', product: 'vizzo' }, { label: 'Kinlo', product: 'kinlo' }, { label: 'Sello', product: 'sello' }, { label: 'Outpace', product: 'outpace' }] },
    { id: 'p-pickwell', chip: 'Tell me about Pickwell', re: /pickwell/i, text: ['Pickwell is an AI calling agent. It answers every call 24/7 in your business name, qualifies the caller (need, address, urgency) and books the job into your calendar, with an SMS to the customer and a note to the owner. It is in pilot.'], actions: [{ label: 'See Pickwell', product: 'pickwell' }] },
    { id: 'p-traveldesk', chip: 'Tell me about TravelDesk', re: /traveldesk/i, text: ['TravelDesk is a calling agent plus CRM for travel, Umrah and Hajj agencies. It answers package questions around the clock, follows up every lead and tracks bookings from first call to departure. It is live with clients.'], actions: [{ label: 'See TravelDesk', product: 'traveldesk' }] },
    { id: 'p-haulvane', chip: 'Tell me about Haulvane', re: /haulvane/i, text: ['Haulvane automates trucking dispatch. It reads load emails and rate confirmations, drafts the dispatch for one-tap approval, and keeps drivers and brokers updated.'], actions: [{ label: 'See Haulvane', product: 'haulvane' }] },
    { id: 'p-vizzo', chip: 'Tell me about Vizzo', re: /vizzo/i, text: ['Vizzo is computer vision on the cameras you already have. It counts stock, spots empty shelves, checks safety gear and sends alerts to your phone or Slack.'], actions: [{ label: 'See Vizzo', product: 'vizzo' }] },
    { id: 'p-kinlo', chip: 'Tell me about Kinlo', re: /kinlo/i, text: ['Kinlo is a custom CRM built around your own stages and reports. AI logs every call, email and form, and reminds the team what comes next.'], actions: [{ label: 'See Kinlo', product: 'kinlo' }] },
    { id: 'p-sello', chip: 'Tell me about Sello', re: /sello/i, text: ['Sello is live with clients: white-label bots that sell products, run paid memberships and take payments inside Telegram, WhatsApp and Discord.'], actions: [{ label: 'See Sello', product: 'sello' }] },
    { id: 'p-outpace', chip: 'Tell me about Outpace', re: /outpace/i, text: ['Outpace is an AI agent on your WhatsApp Business number. It replies in seconds, answers from your own information, books appointments and hands over to a person when needed.'], actions: [{ label: 'See Outpace', product: 'outpace' }] },
    { id: 'trial', chip: 'Can you automate a task for us?',
      re: /(trial|for free|free (week|task)|task for|try (you|him)|test (you|him)|first week|pilot|hire|start)/i,
      text: ['Yes. Name one task that eats your team\'s week. Jawad will automate it in his first week, free, so you can see it running before you decide anything.'],
      actions: [{ label: 'Name your task', href: MAIL }] },
    { id: 'process', chip: 'How do you work?',
      re: /(process|how (do|does|would) (you|he) work|approach|steps|timeline|how long|deliver)/i,
      text: ['Four steps: a short call to understand the task, a written plan with the tools involved, a working first version you can test on real data, then fixes and a handover so your team can run it.'],
      actions: [{ label: 'Book a 30-min call', href: 'https://calendly.com/jawadyaseen140/30min', ext: true }] },
    { id: 'price', chip: 'What does it cost?',
      re: /(price|pricing|cost|rate|budget|charge|fee|how much|salary|pay)/i,
      text: ['It depends on the task and whether it\'s a role or a project. Jawad is open to full-time, part-time or contract work, and the first task is free so you can judge the work first. Tell him what you need and he\'ll reply with a clear number.'],
      actions: [{ label: 'Ask Jawad', href: MAIL }] },
    { id: 'hours', chip: 'Do you work US or UK hours?',
      re: /(hours?|time ?zones?|\bremote\b|availab|where.*(based|live|from)|located|location|full.?time|part.?time|contract|\bus\b.*(time|shift)|\buk\b)/i,
      text: function () { return ['Yes. Jawad is based in Rahim Yar Khan, Pakistan (UTC+5, it\'s ' + pkTime() + ' there now) and works US or UK hours, fully remote.']; },
      actions: [{ label: 'Contact', go: '#contact' }] },
    { id: 'experience', chip: 'What\'s your experience?',
      re: /(experience|background|career|job|intern|years?|team|lead|founder|coo)/i,
      text: ['Co-Founder and COO of PentaDevs since 2025: he leads 4+ developers, has delivered 8+ client projects and runs the company\'s AI product line. Before that he was an AI/ML intern working on CNN and RNN models and evaluation workflows.'],
      actions: [{ label: 'About Jawad', go: '#about' }] },
    { id: 'stack', chip: 'Which tools do you use?',
      re: /(stack|tools?|skills?|tech|python|n8n|zapier|langchain|rag|llm|openai|framework|flutter)/i,
      text: ['Python, LLMs, RAG, LangChain and agents on the AI side; n8n, Zapier and REST APIs for automation; FastAPI, Flask and SQL for backends; Flutter, JavaScript, WordPress and Shopify for apps and sites.'],
      actions: [{ label: 'Full toolbelt', go: '#skills' }] },
    { id: 'research', chip: 'I\'m a researcher',
      re: /(research|professor|lab|paper|urdu|nlp|phd|academic|university|dataset)/i,
      text: ['Jawad is a native Urdu speaker who built News-Narrative, an NLP system for bias and framing in Pakistani news. He\'d like to support a lab remotely with Urdu datasets, replications, evaluation scripts and demos.'],
      actions: [{ label: 'Research fit', go: '#research' }] },
    { id: 'education', chip: 'Education?',
      re: /(education|degree|study|studied|graduat|cgpa|gpa|kfueit|certificat|ibm)/i,
      text: ['BS Computer Science at KFUEIT (2022–2026), CGPA 3.62/4.00, with a Merit Scholarship. Certificates include IBM Machine Learning with Python and IBM Deep Learning with Keras.'],
      actions: [{ label: 'Download CV', href: CV, download: true }] },
    { id: 'blog', chip: 'Do you write?',
      re: /(blog|article|write|writing|posts?)/i,
      text: ['Yes, short practical guides on automation, such as how an AI lead responder works in n8n.'],
      actions: [{ label: 'Read the blog', href: 'blog/' }] },
    { id: 'cv', chip: 'Send me the CV',
      re: /(\bcv\b|resume|résumé|pdf|download)/i,
      text: ['Here it is, one page as a PDF.'],
      actions: [{ label: 'Download CV', href: CV, download: true }] },
    { id: 'contact', chip: 'How do I reach you?',
      re: /(contact|email|reach|\bcall\b|meet|book|talk|linkedin|phone|whatsapp|hello|\bhi\b|\bhey\b|salam)/i,
      text: ['Email jawadyaseen140@gmail.com or book a 30-minute call. He replies within a day, in your time zone.'],
      actions: [{ label: 'Book a 30-min call', href: 'https://calendly.com/jawadyaseen140/30min', ext: true }, { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jawad-yaseen-606ba6285', ext: true }] }
  ];

  var FALLBACK = {
    text: ['I can answer questions about Jawad\'s services, projects, products, experience and availability. For anything else, he\'s happy to reply directly.'],
    actions: [{ label: 'Email Jawad', href: MAIL }]
  };

  var CHIP_ORDER = ['products', 'build', 'projects', 'trial', 'hours', 'price', 'process', 'research', 'cv', 'experience', 'stack', 'contact'];
  var MATCH_ORDER = ['cv', 'p-pickwell', 'p-traveldesk', 'p-haulvane', 'p-vizzo', 'p-kinlo', 'p-sello', 'p-outpace', 'research', 'products', 'price', 'process', 'trial', 'education', 'blog', 'hours', 'projects', 'stack', 'experience', 'build', 'contact'];

  function pkTime() {
    try { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' }).format(new Date()); }
    catch (e) { return ''; }
  }
  window.pkTime = pkTime;

  function byId(id) { for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i].id === id) return INTENTS[i]; }
  function match(q) {
    for (var i = 0; i < MATCH_ORDER.length; i++) { var it = byId(MATCH_ORDER[i]); if (it && it.re.test(q)) return it; }
    return FALLBACK;
  }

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
    CHIP_ORDER.forEach(function (id) {
      if (self.asked[id] || self.chips.children.length >= 5) return;
      var it = byId(id);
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
    if (this.log.querySelector(".msg-user")) return;
    return this.reply({ text: ['Hi, I\'m Jawad\'s assistant. Ask me about the AI products he\'s built, his projects, or how he can help your team.'], actions: [] }, true);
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
    await wait(quiet ? 500 : 700 + Math.random() * 300);
    el.innerHTML = '';
    var paras = typeof it.text === 'function' ? it.text() : it.text;
    for (var p = 0; p < paras.length; p++) {
      var para = document.createElement('p'); el.appendChild(para);
      var words = paras[p].split(' ');
      var caret = document.createElement('span'); caret.className = 'caret';
      para.appendChild(caret);
      for (var w = 0; w < words.length; w++) {
        caret.insertAdjacentText('beforebegin', (w ? ' ' : '') + words[w]);
        if (w % 4 === 0) self.scroll();
        await wait(16 + Math.random() * 18);
      }
      caret.remove();
    }
    if (it.actions && it.actions.length) {
      var acts = document.createElement('div'); acts.className = 'msg-actions';
      it.actions.forEach(function (a, i) {
        var x;
        if (a.product) {
          x = document.createElement('button'); x.type = 'button';
          x.addEventListener('click', function () { if (window.openProduct) window.openProduct(a.product); });
        } else if (a.go) {
          x = document.createElement('button'); x.type = 'button';
          x.addEventListener('click', function () { if (window.goTo) window.goTo(a.go); else location.hash = a.go; });
        } else {
          x = document.createElement('a'); x.href = a.href;
          if (a.download) x.setAttribute('download', '');
          if (a.ext) { x.target = '_blank'; x.rel = 'noopener'; }
        }
        x.textContent = a.label;
        x.style.animationDelay = (i * .08) + 's';
        acts.appendChild(x);
      });
      el.appendChild(acts);
    }
    self.scroll();
    self.busy = false;
  };

  window.JawadAgent = Agent;
})();
