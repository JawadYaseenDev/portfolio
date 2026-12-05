/* Service detail panels: click a service card (or "Learn more") to open it. */
(function () {
  'use strict';

  var MAIL = function (name) { return 'mailto:jawadyaseen140@gmail.com?subject=' + encodeURIComponent(name) + '&body=' + encodeURIComponent('Hi Jawad, I\'m interested in ' + name + '. Here\'s what we need: '); };

  var DATA = {
    crm: {
      kicker: 'Your CRM, set up right and working for you', name: 'CRM Systems',
      lead: 'Most small firms pay for a CRM but use it as an address book: leads go stale, data is messy and nothing is automated. I set it up properly and add intelligence inside it.',
      deliver: ['CRM setup, clean-up and data migration', 'Pipelines, stages and automations that match how you sell', 'AI lead scoring, enrichment and conversation summaries', 'Auto-replies and follow-up sequences', 'Connections to your forms, email, calendar and WhatsApp', 'A lightweight custom CRM or admin panel when off-the-shelf tools don\'t fit'],
      tools: ['HubSpot', 'GoHighLevel', 'Zoho', 'Pipedrive', 'Salesforce basics', 'n8n', 'Python'],
      proof: [['AI Lead Responder + Mini CRM', 'projects/ai-lead-responder/']]
    },
    software: {
      kicker: 'Software built around how you work', name: 'Custom Software and AI Web Apps',
      lead: 'When spreadsheets and off-the-shelf tools stop fitting, I build the software your team actually needs, with intelligent features where they help, and keep it maintained.',
      deliver: ['Client portals and booking systems', 'Admin panels and reporting dashboards', 'MVPs with AI features built in', 'APIs and integrations with your existing tools', 'Testing, deployment and documentation', 'Maintenance and new features after launch'],
      tools: ['Python', 'FastAPI', 'Next.js', 'Flutter', 'Postgres / MySQL', 'Docker'],
      proof: [['EduPath (Flutter + FastAPI, 95 tests)', 'https://github.com/JawadYaseenDev/EduPath'], ['Client sites with the PentaDevs team', '#work']]
    },
    ai: {
      kicker: 'Intelligent systems, built for production', name: 'AI Engineering',
      lead: 'Models on your own data, agents that use your tools, computer vision on live cameras, and chat and voice agents, taken from research to a system that keeps running.',
      deliver: ['Custom and generative AI: assistants and domain models trained on your own data', 'AI agents and workflows inside your CRM, email, databases, WhatsApp and Slack', 'Conversational and voice AI that answers, books and escalates 24/7', 'Machine learning and prediction: demand, churn, pricing and fraud', 'Computer vision and documents: camera monitoring, quality checks, invoice and PDF extraction', 'AI integration and data pipelines with secure APIs', 'MVPs and proofs of concept in weeks, not months', 'Strategy, optimisation and support: lower model cost and latency, monitoring, guardrails'],
      steps: [['Research', 'Understand the business, the data and what success looks like.'], ['Plan', 'Choose the approach and tools, with a clear scope and milestones.'], ['Build', 'Write, test and measure the system on real or realistic data.'], ['Deploy', 'Ship it into your tools with security, logging and documentation.'], ['Maintain', 'Monitor, fix and improve it as your business changes.']],
      tools: ['LLMs', 'RAG', 'Evaluation', 'Fine-tuning', 'PyTorch', 'TensorFlow', 'OpenCV', 'FastAPI', 'Docker'],
      proof: [['Company Docs Chatbot (16/16 answers with sources)', 'projects/company-docs-chatbot/'], ['News-Narrative (NLP research)', 'https://github.com/JawadYaseenDev/News-Narrative']]
    },
    automation: {
      kicker: 'Never miss a lead again', name: 'Business Automation',
      lead: 'Missed calls and slow replies lose sales. I automate the first response and the follow-up, so every enquiry is answered in minutes and nothing slips.',
      deliver: ['Instant replies to new leads', 'Follow-up sequences for warm leads', 'Missed-call text-back', 'A virtual receptionist that books into your calendar', 'Recruiting automation: CV screening and candidate replies', 'Document and invoice data extraction'],
      tools: ['n8n', 'Make', 'Zapier', 'Python', 'Google Apps Script'],
      proof: [['AI Lead Responder + Mini CRM', 'projects/ai-lead-responder/'], ['AI CV Screener', 'projects/ai-cv-screener/']]
    },
    chat: {
      kicker: 'Answers customers 24/7', name: 'AI Chat Assistants',
      lead: 'Customers message after hours and either wait or leave. A business-specific assistant answers from your own information, qualifies them and hands over to a person when needed.',
      deliver: ['Answers FAQs from your own documents and information', 'Qualifies leads and takes bookings or orders', 'Hands off to a person with the full conversation', 'Runs on the WhatsApp Business API, your website and Instagram DMs', 'Built to fit Meta\'s rules for business-specific agents', 'Clear running costs, including platform and message fees'],
      tools: ['WhatsApp Business API', 'Website widget', 'Instagram', 'RAG', 'Python'],
      proof: [['Company Docs Chatbot', 'projects/company-docs-chatbot/']]
    }
  };

  var sheet = document.getElementById('svc-sheet');
  if (!sheet) return;
  var body = sheet.querySelector('.sheet-body');
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function link(p) { var ext = /^https?:/.test(p[1]); return '<a class="link" href="' + esc(p[1]) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(p[0]) + (ext ? ' ↗' : ' ›') + '</a>'; }

  function open(id) {
    var d = DATA[id]; if (!d) return;
    var html = '<p class="ps-type">' + esc(d.kicker) + '</p><h3 id="svc-sheet-title">' + esc(d.name) + '</h3><p class="lead">' + esc(d.lead) + '</p>';
    html += '<p class="ps-type" style="margin-bottom:10px">What I deliver</p><ul class="svc-deliver">' + d.deliver.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if (d.steps) html += '<p class="ps-type" style="margin:24px 0 10px">How I deliver</p><ol class="svc-steps">' + d.steps.map(function (st, i) { return '<li><span>' + (i + 1) + '</span><div><b>' + esc(st[0]) + '</b><small>' + esc(st[1]) + '</small></div></li>'; }).join('') + '</ol>';
    html += '<p class="ps-type" style="margin:24px 0 10px">Tools</p><ul class="sheet-setup">' + d.tools.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    html += '<p class="ps-type" style="margin-bottom:8px">See it in my work</p><div class="svc-proof">' + d.proof.map(link).join('') + '</div>';
    html += '<div class="sheet-cta"><a class="btn btn-primary" href="' + MAIL(d.name) + '">Talk about ' + esc(d.name) + '</a><button class="btn btn-quiet" type="button" data-close>Close</button></div>';
    body.innerHTML = html;
    body.scrollTop = 0;
    body.querySelector('[data-close]').addEventListener('click', close);
    Array.prototype.forEach.call(body.querySelectorAll('a[href^="#"]'), function (a) { a.addEventListener('click', close); });
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
    if (window.__lenis) window.__lenis.stop();
  }
  function close() { if (sheet.close) sheet.close(); else sheet.removeAttribute('open'); }
  sheet.addEventListener('close', function () { if (window.__lenis) window.__lenis.start(); });
  sheet.querySelector('.sheet-x').addEventListener('click', close);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });

  Array.prototype.forEach.call(document.querySelectorAll('.svc[data-svc]'), function (card) {
    card.style.cursor = 'pointer';
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      open(card.getAttribute('data-svc'));
    });
  });
  window.openService = open;
})();
