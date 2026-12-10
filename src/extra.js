(function () {
  'use strict';
  var D = window.PFDATA || { projects: {}, gh: null };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var IDS = ['altoke', 'edubridge', 'edubridgedata', 'edubridgeredes', 'kibo', 'inspiravoc', 'zonadibujo', 'ewallet', 'dashboard'];
  var lang = 'es';
  try { lang = localStorage.getItem('pf-lang') || ((navigator.language || '').slice(0, 2) === 'en' ? 'en' : 'es'); } catch (e) {}
  if (lang !== 'en') lang = 'es';

  var UI = {
    es: {
      case_btn: 'Caso de estudio', live: 'Ver en vivo', code: 'Código', close: 'Cerrar', stack: 'Stack', gallery: 'Capturas',
      f_all: 'Todos', f_databases: 'Bases de datos', f_design: 'Diseño UX/UI', f_blockchain: 'Blockchain',
      gh_repos: 'Repositorios', gh_stars: 'Estrellas', gh_followers: 'Seguidores', gh_contrib: 'Contribuciones (último año)',
      gh_less: 'Menos', gh_more: 'Más', gh_days: 'contribuciones', gh_lang: 'Lenguajes más usados', gh_upd: 'Datos de GitHub al ',
      stack_t: 'Stack tecnológico', copied: 'Correo copiado', peru: 'Lima, Perú · ',
      tl: [
        ['Actualidad', 'Ciencias de la Computación', 'UPC · Universidad Peruana de Ciencias Aplicadas', 'Formación en algoritmos, estructuras de datos, ingeniería de software, redes y ciencia de datos.'],
        ['2026', 'Scrum Master y desarrollo full stack', 'EduBridge · proyecto de ingeniería de software', 'Liderazgo del equipo con Scrum, coordinación de entregas y desarrollo de la plataforma educativa.'],
        ['Junio 2026', 'Bases de datos avanzadas', 'University of Colorado Boulder · 3 certificados', 'SQL, diseño relacional y tendencias futuras en tecnologías de bases de datos.'],
        ['Abril 2026', 'Diseño UX/UI', 'Microsoft · 4 certificados', 'Fundamentos de UI/UX, prototipado, experiencia de usuario y accesibilidad.'],
        ['Octubre 2025', 'Blockchain', 'University at Buffalo · 4 certificados', 'Blockchain, contratos inteligentes y aplicaciones descentralizadas.']
      ]
    },
    en: {
      case_btn: 'Case study', live: 'View live', code: 'Code', close: 'Close', stack: 'Stack', gallery: 'Screenshots',
      f_all: 'All', f_databases: 'Databases', f_design: 'UX/UI Design', f_blockchain: 'Blockchain',
      gh_repos: 'Repositories', gh_stars: 'Stars', gh_followers: 'Followers', gh_contrib: 'Contributions (last year)',
      gh_less: 'Less', gh_more: 'More', gh_days: 'contributions', gh_lang: 'Most used languages', gh_upd: 'GitHub data as of ',
      stack_t: 'Tech stack', copied: 'Email copied', peru: 'Lima, Peru · ',
      tl: [
        ['Present', 'Computer Science', 'UPC · Universidad Peruana de Ciencias Aplicadas', 'Training in algorithms, data structures, software engineering, networks and data science.'],
        ['2026', 'Scrum Master and full stack development', 'EduBridge · software engineering project', 'Team leadership with Scrum, delivery coordination and development of the educational platform.'],
        ['June 2026', 'Advanced databases', 'University of Colorado Boulder · 3 certificates', 'SQL, relational design and future trends in database technologies.'],
        ['April 2026', 'UX/UI design', 'Microsoft · 4 certificates', 'UI/UX fundamentals, prototyping, user experience and accessibility.'],
        ['October 2025', 'Blockchain', 'University at Buffalo · 4 certificates', 'Blockchain, smart contracts and decentralized applications.']
      ]
    }
  };
  var KIND_EN = { 'PWA · Finanzas': 'PWA · Finance', 'Plataforma educativa': 'Educational platform', 'Ciencia de datos · NLP': 'Data science · NLP', 'Redes · IoT': 'Networks · IoT', 'Chatbot · IA': 'Chatbot · AI', 'Plataforma web': 'Web platform', 'IA · Web': 'AI · Web', 'Fintech': 'Fintech', 'Análisis de datos': 'Data analysis' };
  var MONTH_EN = { Enero: 'January', Febrero: 'February', Marzo: 'March', Abril: 'April', Mayo: 'May', Junio: 'June', Julio: 'July', Agosto: 'August', Septiembre: 'September', Octubre: 'October', Noviembre: 'November', Diciembre: 'December' };
  var EXTRA_EN = {
    about: 'I combine solid computer science foundations with creativity to design and build efficient software. Beyond specific tools or platforms, I am passionate about solving complex problems through optimized algorithms, clean architecture and continuous active learning. My goal is to create high-performance technology solutions that make a real impact.'
  };
  var STACK = [
    ['Frontend', ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Angular', 'React', 'Next.js', 'Vue']],
    ['Backend', ['Java · Spring Boot', 'Node.js', 'Python · Flask', 'PHP']],
    ['Datos e IA', ['PostgreSQL', 'SQL', 'Pandas', 'TensorFlow', 'scikit-learn', 'spaCy', 'BERT']],
    ['Diseño y herramientas', ['Figma', 'Git · GitHub', 'Vercel', 'Scrum', 'REST APIs', 'Cisco Packet Tracer']]
  ];
  var STACK_EN = ['Frontend', 'Backend', 'Data & AI', 'Design & tools'];
  var TAGN = { next: 'Next.js', react: 'React', typescript: 'TypeScript', postgresql: 'PostgreSQL', angular: 'Angular', java: 'Java', python: 'Python', flask: 'Flask', tensorflow: 'TensorFlow', 'scikit-learn': 'scikit-learn', javascript: 'JavaScript', html: 'HTML', css: 'CSS', php: 'PHP', cisco: 'Cisco', node: 'Node.js', ionic: 'Ionic', firebase: 'Firebase', capacitor: 'Capacitor' };
  var ES = {}, EN = window.PF_EN_UI || {};

  var T = function (k) { return UI[lang][k]; };
  var tr = function (key) { return lang === 'en' ? (EN[key] != null ? EN[key] : ES[key]) : ES[key]; };

  function firstSentence(s) {
    var m = s.match(/^[\s\S]*?[.!?](?=\s|$)/);
    return (m ? m[0] : s);
  }
  function pdata(i) { return D.projects[IDS[i]]; }

  function renderCards() {
    $$('#stack .pj').forEach(function (card, i) {
      var d = pdata(i); if (!d) return;
      card.setAttribute('data-i', i);
      var L = d[lang] || d.es;
      var p = $('.pj-body p', card); if (p) p.textContent = firstSentence(L.d);
      var kind = $('.pj-kind', card);
      if (kind) { if (!kind.dataset.es) kind.dataset.es = kind.textContent; kind.textContent = lang === 'en' ? (KIND_EN[kind.dataset.es] || kind.dataset.es) : kind.dataset.es; }
      var links = $('.pj-links', card);
      if (links && !$('.pj-case', links)) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'pj-case'; b.setAttribute('data-cursor', 'Abrir');
        links.insertBefore(b, links.firstChild);
      }
      var cb = $('.pj-case', card); if (cb) cb.textContent = T('case_btn');
      var a1 = $('.pj-links a:not(.pj-case)', card);
      if (a1 && a1.firstChild && a1.firstChild.nodeType === 3) a1.firstChild.nodeValue = T('live') + ' ';
      var a2 = $$('.pj-links a', card)[1]; if (a2) a2.textContent = T('code');
    });
  }

  function openCase(i) {
    var d = pdata(i); if (!d) return;
    var L = d[lang] || d.es, root = $('#case'), box = $('#caseIn');
    var imgs = '';
    for (var k = 0; k < d.n; k++) {
      imgs += '<figure><img src="img/p/' + IDS[i] + '/' + IDS[i] + '-' + k + '.webp?v=2" alt="' + esc(L.c[k] || d.title) + '" loading="lazy"><figcaption>' + esc(L.c[k] || '') + '</figcaption></figure>';
    }
    var arr = '<svg width="16" height="16" aria-hidden="true"><use href="#ext"/></svg>';
    var kindEl = $$('#stack .pj')[i] && $('.pj-kind', $$('#stack .pj')[i]);
    box.innerHTML = '<span class="mono case-k">' + esc(kindEl ? kindEl.textContent : '') + '</span><h3 id="caseTitle">' + esc(d.title) + '</h3><p class="case-d">' + esc(L.d) + '</p>' +
      '<div class="tags case-tags">' + d.tags.map(function (t) { return '<span class="tag">' + esc(TAGN[t] || t) + '</span>'; }).join('') + '</div>' +
      '<div class="case-links"><a class="btn btn--sm" href="' + esc(d.live) + '" target="_blank" rel="noopener">' + T('live') + ' ' + arr + '</a>' + (d.source ? '<a class="btn btn--sm btn--ghost" href="' + esc(d.source) + '" target="_blank" rel="noopener">' + T('code') + '</a>' : '') + '</div>' +
      '<h4 class="mono case-h">' + T('gallery') + '</h4><div class="case-gal">' + imgs + '</div>';
    root.hidden = false; root.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () { root.classList.add('on'); });
    document.documentElement.classList.add('case-open');
    if (window.__lenis && window.__lenis.stop) window.__lenis.stop();
    $('.case-panel', root).scrollTop = 0;
    $('.case-x', root).focus();
  }
  function closeCase() {
    var root = $('#case'); if (!root || root.hidden) return;
    root.classList.remove('on'); root.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('case-open');
    if (window.__lenis && window.__lenis.start) window.__lenis.start();
    setTimeout(function () { root.hidden = true; }, 320);
  }

  function renderTimeline() {
    var tl = $('#timeline'); if (!tl) return;
    tl.innerHTML = UI[lang].tl.map(function (r, i) {
      return '<li class="tl-i"><span class="tl-d mono">' + esc(r[0]) + '</span><div class="tl-c"><h4>' + esc(r[1]) + '</h4><small>' + esc(r[2]) + '</small><p>' + esc(r[3]) + '</p></div></li>';
    }).join('');
    var sb = $('#stackbox'); if (!sb) return;
    sb.innerHTML = '<h4 class="mono stack-t">' + T('stack_t') + '</h4>' + STACK.map(function (g, i) {
      return '<div class="st-g"><small class="mono">' + esc(lang === 'en' ? STACK_EN[i] : g[0]) + '</small><div class="st-c">' + g[1].map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</div></div>';
    }).join('');
  }

  function renderGh() {
    var g = D.gh; if (!g) return;
    var tiles = { public_repos: g.repos, stars: g.stars, followers: g.followers, contributions: g.contributions };
    $$('#ghStats b').forEach(function (b) { if (tiles[b.dataset.k] != null && !b.dataset.live) b.textContent = tiles[b.dataset.k]; });
    var heat = $('#ghHeat'); if (!heat) return;
    var days = g.days, first = new Date(days[0].date + 'T00:00:00').getDay(), cells = '';
    for (var k = 0; k < first; k++) cells += '<i class="e"></i>';
    days.forEach(function (d) { cells += '<i class="l' + d.level + '" title="' + d.date + ': ' + d.count + ' ' + T('gh_days') + '"></i>'; });
    var locale = lang === 'en' ? 'en-US' : 'es-PE', m = '', prev = -1, wk = 0;
    days.forEach(function (d, idx) {
      var dt = new Date(d.date + 'T00:00:00'), col = Math.floor((idx + first) / 7);
      if (dt.getDay() === 0 || idx === 0) { if (dt.getMonth() !== prev && dt.getDate() <= 7) { prev = dt.getMonth(); m += '<span style="grid-column:' + (col + 1) + '">' + dt.toLocaleDateString(locale, { month: 'short' }).replace('.', '') + '</span>'; } }
    });
    var cols = Math.ceil((days.length + first) / 7);
    heat.innerHTML = '<div class="hm-wrap"><div class="hm-m" style="grid-template-columns:repeat(' + cols + ',1fr)">' + m + '</div><div class="hm-g" style="grid-template-columns:repeat(' + cols + ',1fr)">' + cells + '</div></div>' +
      '<div class="hm-leg mono"><span>' + T('gh_less') + '</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>' + T('gh_more') + '</span></div>';
    var title = $('#ghHeatT'); if (title) title.textContent = g.contributions + ' ' + T('gh_contrib').toLowerCase();
    var lbl = { public_repos: 'gh_repos', stars: 'gh_stars', followers: 'gh_followers', contributions: 'gh_contrib' };
    $$('#ghStats .gh-t').forEach(function (t) { var b = $('b', t); if (b) $('small', t).textContent = T(lbl[b.dataset.k]); });
    var lt = $('#ghLangT'); if (lt) lt.textContent = T('gh_lang');
    if (g.languages && !$('#ghBar').children.length) {
      var COL = { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572a5', HTML: '#e34c26', CSS: '#7c5cff', Java: '#b07219', PHP: '#4f5d95' };
      var tot = g.languages.reduce(function (s, x) { return s + x.count; }, 0);
      $('#ghBar').innerHTML = g.languages.map(function (x) { return '<i style="width:' + (x.count / tot * 100) + '%;background:' + (COL[x.name] || '#ff8a1f') + '"></i>'; }).join('');
      $('#ghLegend').innerHTML = g.languages.map(function (x) { return '<li style="--c:' + (COL[x.name] || '#ff8a1f') + '">' + x.name + ' ' + Math.round(x.count / tot * 100) + '%</li>'; }).join('');
      $('#ghLang').hidden = false;
    }
  }

  function applyLang(l) {
    lang = l;
    try { localStorage.setItem('pf-lang', l); } catch (e) {}
    document.documentElement.lang = l;
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n'), v = tr(k);
      if (v != null) el.innerHTML = v;
    });
    var at = $('#aboutText');
    if (at) {
      var txt = l === 'en' ? EXTRA_EN.about : ES.about;
      at.innerHTML = txt.split(/\s+/).map(function (w) { return '<span class="w" style="opacity:1">' + esc(w) + '</span>'; }).join(' ');
    }
    var fb = $$('#filters button');
    fb.forEach(function (b) { b.textContent = T('f_' + b.getAttribute('data-f')); });
    $$('.ccard span').forEach(function (s) {
      if (!s.dataset.es) s.dataset.es = s.textContent;
      s.textContent = l === 'en' ? s.dataset.es.replace(/^[A-Za-zÁ-ú]+/, function (m) { return MONTH_EN[m] || m; }) : s.dataset.es;
    });
    var lb = $('#lang b'); if (lb) lb.textContent = l === 'en' ? 'ES' : 'EN';
    renderCards(); renderTimeline(); renderGh();
    if (window.PF && window.PF.relang) window.PF.relang();
    var wm = $('#clockTick'); if (window.PFX && window.PFX.clock) window.PFX.clock();
  }

  function init() {
    $$('[data-i18n]').forEach(function (el) { ES[el.getAttribute('data-i18n')] = el.innerHTML; });
    var at = $('#aboutText'); ES.about = at ? at.textContent.trim() : '';
    $$('.ccard span').forEach(function (s) { s.dataset.es = s.textContent; });
    $$('#filters button').forEach(function (b) { b.dataset.es = b.textContent; });
    renderCards(); renderTimeline(); renderGh();
    document.addEventListener('click', function (e) {
      var c = e.target.closest('.pj-case'); if (c) { e.preventDefault(); openCase(+c.closest('.pj').getAttribute('data-i')); return; }
      if (e.target.closest('[data-case-close]')) closeCase();
      var lg = e.target.closest('#lang'); if (lg) applyLang(lang === 'en' ? 'es' : 'en');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCase(); });
    if (lang === 'en') applyLang('en');
  }
  window.PFX = { init: init, t: function (k) { return $('[data-i18n="' + k + '"]') ? tr(k) : null; }, tr: tr, ui: T, lang: function () { return lang; } };
})();
