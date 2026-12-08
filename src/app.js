window.PF = { lab: 0, ready: false };
(function () {
  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var media = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = media.matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var clamp = function (v, a, b) { return v < (a || 0) ? (a || 0) : v > (b == null ? 1 : b) ? (b == null ? 1 : b) : v; };

  var PROJECTS = [
    { id: 'altoke', title: 'AltoKe', kind: 'PWA · Finanzas', img: 'img/altoke.webp', desc: 'App para anotar gastos, dividir cuentas con amigos y liquidar viajes. Escanea vouchers con OCR en el dispositivo y detecta pagos de Yape, Plin y bancos desde el correo.', tags: ['Next.js', 'React', 'TypeScript', 'PostgreSQL'], live: 'https://altokeglobal.com/app' },
    { id: 'edubridge', title: 'EduBridge', kind: 'Plataforma educativa', img: 'img/edubridge.webp', desc: 'Plataforma para administrar cursos, recursos y usuarios en entornos académicos, con backend robusto en Spring Boot y un frontend responsivo en Angular.', tags: ['Angular', 'TypeScript', 'Java', 'PostgreSQL'], live: 'https://www.edubrigde.me', src: 'https://github.com/EduBridgee' },
    { id: 'edubridgedata', title: 'Data Analytics', kind: 'Ciencia de datos · NLP', img: 'img/edubridgedata.webp', desc: 'Procesamiento de lenguaje natural y análisis de sentimientos sobre reseñas académicas, con spaCy, balanceo SMOTE, BERT y explicabilidad LIME.', tags: ['Python', 'Flask', 'TensorFlow', 'scikit-learn'], live: 'https://edubrigde-data-upc.vercel.app/', src: 'https://github.com/Carl0sFabian/Edubrigde_Data_UPC' },
    { id: 'edubridgeredes', title: 'Dashboard de Redes', kind: 'Redes · IoT', img: 'img/edubridgeredes.webp', desc: 'Panel de monitoreo con simulación de red en Cisco Packet Tracer, control de acceso por lector QR y asistencia por tarjetas RFID, conectado a una API REST en PHP.', tags: ['JavaScript', 'PHP', 'Cisco', 'HTML', 'CSS'], live: 'https://front-end-redes.vercel.app/', src: 'https://github.com/Carl0sFabian/FrontEnd-Redes' }
  ];
  var MORE = [
    { title: 'K-i-b-o Platform', img: 'img/kibo.webp', tags: ['HTML', 'CSS', 'JavaScript', 'Python'], live: 'https://carl0sfabian.github.io/ChatBot_IA/login.html' },
    { title: 'Inspira-Voc Platform', img: 'img/inspiravoc.webp', tags: ['Angular', 'Node', 'HTML', 'CSS'], live: 'https://inspira-voc-v4.netlify.app/login' },
    { title: 'Zona de Dibujo', img: 'img/zonadibujo.webp', tags: ['Python', 'TensorFlow', 'JavaScript'], live: 'https://carl0sfabian.pythonanywhere.com/' },
    { title: 'App E-Wallet', img: 'img/ewallet.webp', tags: ['TypeScript', 'Java', 'JavaScript'], live: 'https://ewallet-2023.web.app/auth' },
    { title: 'Dashboard Analytics', img: 'img/dashboard.webp', tags: ['HTML', 'CSS', 'Python'], live: 'https://fds-2025-1-260.onrender.com/' }
  ];
  var CERTS = [
    { t: 'Advanced Topics and Future Trends in Database Technologies', i: 'University of Colorado Boulder', d: 'Junio 2026', l: 'img/colorado.svg', c: '#cfb87c', k: 'databases', u: 'https://coursera.org/verify/B4HDRPZ3XI9O' },
    { t: 'The Structured Query Language (SQL)', i: 'University of Colorado Boulder', d: 'Junio 2026', l: 'img/colorado.svg', c: '#cfb87c', k: 'databases', u: 'https://www.coursera.org' },
    { t: 'Relational Database Design', i: 'University of Colorado Boulder', d: 'Junio 2026', l: 'img/colorado.svg', c: '#cfb87c', k: 'databases', u: 'https://coursera.org/verify/AQ24O3NL9OS1' },
    { t: 'UX Design in Practice: Accessibility and Collaboration', i: 'Microsoft', d: 'Abril 2026', l: 'img/microsoft.svg', c: '#00a4ef', k: 'uiux', u: 'https://coursera.org/verify/H7II87SF67MR' },
    { t: 'User Interface Design and Prototyping', i: 'Microsoft', d: 'Abril 2026', l: 'img/microsoft.svg', c: '#00a4ef', k: 'uiux', u: 'https://coursera.org/verify/CBZ1HJX7GO4E' },
    { t: 'Designing for User Experience', i: 'Microsoft', d: 'Abril 2026', l: 'img/microsoft.svg', c: '#00a4ef', k: 'uiux', u: 'https://coursera.org/verify/OHF1NFG8QJ3V' },
    { t: 'Fundamentals of UI/UX Design', i: 'Microsoft', d: 'Abril 2026', l: 'img/microsoft.svg', c: '#00a4ef', k: 'uiux', u: 'https://coursera.org/verify/SLJCM5AH0ZDA' },
    { t: 'Blockchain Platforms', i: 'University at Buffalo', d: 'Octubre 2025', l: 'img/buffalo.svg', c: '#3b82f6', k: 'blockchain', u: 'https://coursera.org/verify/TFYPI6ENYEU7' },
    { t: 'Decentralized Applications (Dapps)', i: 'University at Buffalo', d: 'Octubre 2025', l: 'img/buffalo.svg', c: '#3b82f6', k: 'blockchain', u: 'https://coursera.org/verify/W91XEK3WB86K' },
    { t: 'Smart Contracts', i: 'University at Buffalo', d: 'Octubre 2025', l: 'img/buffalo.svg', c: '#3b82f6', k: 'blockchain', u: 'https://coursera.org/verify/CH0B8J34BDFY' },
    { t: 'Blockchain Basics', i: 'University at Buffalo', d: 'Octubre 2025', l: 'img/buffalo.svg', c: '#3b82f6', k: 'blockchain', u: 'https://coursera.org/verify/X1SRSK4V9FYZ' }
  ];
  var FILTERS = [['all', 'Todos'], ['databases', 'Bases de datos'], ['uiux', 'UI/UX'], ['blockchain', 'Blockchain']];
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  function renderProjects() {
    var total = PROJECTS.length + MORE.length;
    $('#stack').innerHTML = PROJECTS.map(function (p, i) {
      return '<article class="pcard" style="--i:' + i + '"><div class="pcard-in"><div class="pcard-info"><div class="pcard-num mono"><span>' + pad2(i + 1) + ' / ' + pad2(total) + '</span><span>' + esc(p.kind) + '</span></div><div><h3>' + esc(p.title) + '</h3></div><p>' + esc(p.desc) + '</p><div class="tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div><div class="pcard-links"><a class="btn btn--sm" href="' + p.live + '" target="_blank" rel="noopener" data-magnetic data-cursor="Abrir"><span>Ver en vivo</span><svg width="16" height="16"><use href="#ext"/></svg></a>' + (p.src ? '<a class="btn btn--ghost btn--sm" href="' + p.src + '" target="_blank" rel="noopener" data-magnetic data-cursor="Código"><span>Código</span></a>' : '') + '</div></div><a class="pcard-media" href="' + p.live + '" target="_blank" rel="noopener" data-tilt-media data-cursor="Abrir" aria-label="Abrir ' + esc(p.title) + '"><img src="' + p.img + '" alt="Vista previa de ' + esc(p.title) + '" loading="lazy"></a></div></article>';
    }).join('');
    $('#more').innerHTML = MORE.map(function (p, i) {
      return '<a class="row" href="' + p.live + '" target="_blank" rel="noopener" data-img="' + p.img + '" data-cursor="Abrir"><span class="mono">' + pad2(PROJECTS.length + i + 1) + '</span><b>' + esc(p.title) + '</b><span class="rt">' + p.tags.slice(0, 3).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</span><svg class="arr" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" stroke-linecap="round" stroke-linejoin="round"/></svg></a>';
    }).join('');
    $('#moreCount').textContent = pad2(MORE.length) + ' proyectos';
  }

  function renderCerts() {
    $('#filters').innerHTML = FILTERS.map(function (f, i) { return '<button role="tab" data-f="' + f[0] + '" class="' + (i === 0 ? 'is-on' : '') + '" data-cursor="Filtrar">' + f[1] + '</button>'; }).join('');
    $('#cgrid').innerHTML = CERTS.map(function (c) {
      return '<a class="ccard" data-k="' + c.k + '" style="--b:' + c.c + '" href="' + c.u + '" target="_blank" rel="noopener" data-cursor="Verificar"><div class="clogo"><img src="' + c.l + '" alt="' + esc(c.i) + '"></div><div class="cinfo"><small>' + esc(c.i) + '</small><h4>' + esc(c.t) + '</h4><span>' + esc(c.d) + '</span></div><div class="cgo"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" stroke-linecap="round" stroke-linejoin="round"/></svg></div></a>';
    }).join('');
  }

  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.id);
    toast.id = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  function setupLoader() {
    var root = $('#pf-loader');
    var CYCLE_DRAW = 2650, FILL_START = 3100, FILL_DUR = 700, FADE_START = 5000, FADE_DUR = 600, END = FADE_START + FADE_DUR, REDUCED_HOLD = 900;
    var logo = $('.pf-logo', root), outline = $('.pf-outline', root), fill = $('.pf-fill', root);
    var num = $('#pf-num'), bar = $('#pf-bar');
    var siblings = Array.prototype.filter.call(doc.body.children, function (el) { return el !== root && el.tagName !== 'SCRIPT' && el.tagName !== 'NOSCRIPT'; });
    var items = $$('.pf-draw', root).map(function (p) {
      var len = p.getTotalLength();
      p.style.strokeWidth = p.getAttribute('data-width');
      p.style.strokeDasharray = len + ' ' + len;
      p.style.strokeDashoffset = len;
      return { el: p, len: len, delay: parseFloat(p.getAttribute('data-delay')) || 0 };
    });
    var rafId = 0, last = 0, elapsed = 0, finished = false, running = false, reducedTimer = 0;
    var ease = function (v) { return 0.5 - 0.5 * Math.cos(Math.PI * clamp(v)); };
    function render(t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        it.el.style.strokeDashoffset = (it.len * (1 - ease((t - it.delay) / CYCLE_DRAW))).toFixed(3);
      }
      var f = ease((t - FILL_START) / FILL_DUR);
      fill.style.opacity = f;
      outline.style.opacity = 1 - f;
      logo.style.opacity = 1 - ease((t - FADE_START) / FADE_DUR);
      var pct = clamp(t / FADE_START);
      num.textContent = ('00' + Math.round(pct * 100)).slice(-3);
      bar.style.transform = 'scaleX(' + pct + ')';
    }
    function lock() { doc.documentElement.classList.add('pf-locked'); siblings.forEach(function (el) { el.setAttribute('inert', ''); }); }
    function unlock() { doc.documentElement.classList.remove('pf-locked'); siblings.forEach(function (el) { el.removeAttribute('inert'); }); }
    function cleanup() {
      running = false; cancelAnimationFrame(rafId); clearTimeout(reducedTimer);
      doc.removeEventListener('visibilitychange', onVisibility);
      if (media.removeEventListener) media.removeEventListener('change', onMotion);
    }
    function finish() {
      if (finished) return;
      finished = true; cleanup(); unlock();
      root.classList.add('pf-done');
      window.PF.ready = true;
      doc.dispatchEvent(new Event('pf:loaded'));
      setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, 1200);
    }
    function frame(now) {
      if (!running) return;
      elapsed += now - last; last = now;
      if (elapsed >= END) { render(END); finish(); return; }
      render(elapsed);
      rafId = requestAnimationFrame(frame);
    }
    function start() { if (running || finished) return; running = true; last = performance.now(); rafId = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(rafId); }
    function showStatic() { stop(); render(FILL_START + FILL_DUR); clearTimeout(reducedTimer); reducedTimer = setTimeout(finish, REDUCED_HOLD); }
    function onVisibility() { if (media.matches || finished) return; if (doc.hidden) stop(); else start(); }
    function onMotion() { if (finished) return; if (media.matches) showStatic(); else { clearTimeout(reducedTimer); if (!doc.hidden) start(); } }
    lock(); render(0); root.classList.add('pf-ready');
    doc.addEventListener('visibilitychange', onVisibility);
    if (media.addEventListener) media.addEventListener('change', onMotion);
    if (media.matches) showStatic(); else if (!doc.hidden) start();
  }

  function splitChars(el) {
    $$('.ln', el).forEach(function (ln) {
      var txt = ln.textContent;
      ln.textContent = '';
      txt.split('').forEach(function (c) {
        var s = doc.createElement('span');
        s.className = 'ch';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = c === ' ' ? ' ' : c;
        ln.appendChild(s);
      });
    });
  }

  function setupRoles() {
    var words = ['Frontend Developer', 'Diseñador UX/UI', 'Data & NLP', 'Scrum Master'];
    var el = $('#role'), w = 0, c = 0, del = false;
    if (reduce) { el.textContent = words[0]; return; }
    (function tick() {
      var cur = words[w];
      c += del ? -1 : 1;
      el.textContent = cur.slice(0, c);
      var wait = del ? 38 : 85;
      if (!del && c === cur.length) { del = true; wait = 1500; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
      setTimeout(tick, wait);
    })();
  }

  function setupNet() {
    var cv = $('#net'), ctx = cv.getContext('2d'), pts = [], W = 0, H = 0, mouse = { x: -999, y: -999 }, visible = true, color = '243,237,225';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function readColor() {
      var c = getComputedStyle(doc.documentElement).getPropertyValue('--ink').trim();
      var m = /^#([0-9a-f]{6})$/i.exec(c);
      if (m) color = parseInt(m[1].slice(0, 2), 16) + ',' + parseInt(m[1].slice(2, 4), 16) + ',' + parseInt(m[1].slice(4, 6), 16);
    }
    function size() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(clamp(W * H / 16000, 26, 90));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduce) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          var dx = p.x - mouse.x, dy = p.y - mouse.y, d = dx * dx + dy * dy;
          if (d < 14000) { var f = (1 - d / 14000) * 1.4; p.x += dx / Math.sqrt(d + 1) * f; p.y += dy / Math.sqrt(d + 1) * f; }
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fillStyle = 'rgba(' + color + ',.55)'; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ax = p.x - q.x, ay = p.y - q.y, dist = ax * ax + ay * ay;
          if (dist < 15000) { ctx.strokeStyle = 'rgba(' + color + ',' + (0.2 * (1 - dist / 15000)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        var mx = p.x - mouse.x, my = p.y - mouse.y;
        if (mx * mx + my * my < 20000) { ctx.strokeStyle = 'rgba(255,138,31,.45)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
    }
    function loop() { if (visible && !reduce) draw(); requestAnimationFrame(loop); }
    readColor(); size(); draw();
    window.addEventListener('resize', function () { size(); draw(); });
    $('#inicio').addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    $('#inicio').addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
    doc.addEventListener('pf:theme', function () { readColor(); draw(); });
    if (!reduce) loop();
  }

  function setupCursor() {
    if (!fine) return;
    var cur = $('#cursor'), label = $('#cursor-label'), ball = $('.cursor-ball svg', cur);
    var x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, rot = 0;
    doc.documentElement.classList.add('has-cursor');
    window.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      var t = e.target.closest ? e.target.closest('[data-cursor],a,button') : null;
      var txt = t ? t.getAttribute('data-cursor') : null;
      cur.classList.toggle('is-hover', !!t);
      cur.classList.toggle('has-label', !!txt);
      if (txt && label.textContent !== txt) label.textContent = txt;
    }, { passive: true });
    window.addEventListener('pointerdown', function () { cur.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { cur.classList.remove('is-down'); });
    doc.addEventListener('pointerleave', function () { cur.style.opacity = 0; });
    doc.addEventListener('pointerenter', function () { cur.style.opacity = 1; });
    (function loop() {
      var px = cx;
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      rot += (cx - px) * 2.6;
      cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      ball.style.setProperty('--rot', rot + 'deg');
      requestAnimationFrame(loop);
    })();
  }

  function burst(x, y, G) {
    if (reduce || !G) return;
    for (var i = 0; i < 22; i++) {
      var b = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      b.setAttribute('class', 'burst');
      b.setAttribute('viewBox', '0 0 100 100');
      b.innerHTML = '<use href="#ball"/>';
      doc.body.appendChild(b);
      var a = Math.random() * 6.283, d = 80 + Math.random() * 220;
      G.fromTo(b, { x: x - 13, y: y - 13, scale: .3, rotation: 0, opacity: 1 }, {
        x: x - 13 + Math.cos(a) * d, y: y - 13 + Math.sin(a) * d + 120, scale: .6 + Math.random() * .9, rotation: Math.random() * 720 - 360,
        duration: 1.1 + Math.random() * .7, ease: 'power3.out', onComplete: (function (n) { return function () { n.remove(); }; })(b)
      });
      G.to(b, { opacity: 0, delay: .7, duration: .6 });
    }
  }

  function setupBasics(G, lenis) {
    var nav = $('#nav'), menu = $('#menu'), burger = $('#burger');
    var lastY = 0;
    function onScroll(y) {
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-hidden', y > lastY && y > 480 && !menu.classList.contains('is-open'));
      lastY = y;
    }
    if (lenis) lenis.on('scroll', function (e) { onScroll(e.scroll); });
    else window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });

    function goTo(hash) {
      var el = hash === '#inicio' ? doc.body : $(hash);
      if (!el) return;
      if (lenis) lenis.scrollTo(hash === '#inicio' ? 0 : el, { offset: hash === '#habilidades' ? 0 : -10, duration: 1.4 });
      else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
    $$('[data-nav]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var h = a.getAttribute('href');
        if (!h || h.charAt(0) !== '#') return;
        e.preventDefault();
        closeMenu();
        goTo(h);
      });
    });
    function closeMenu() { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
    burger.addEventListener('click', function () {
      var open = !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.remove('is-hidden');
      if (lenis) open ? lenis.stop() : lenis.start();
    });

    var root = doc.documentElement;
    try { var saved = localStorage.getItem('pf-theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}
    $('#theme').addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next === 'dark' ? '' : 'light');
      if (next === 'dark') root.removeAttribute('data-theme');
      try { localStorage.setItem('pf-theme', next === 'dark' ? '' : 'light'); } catch (e) {}
      doc.dispatchEvent(new Event('pf:theme'));
    });

    $('#copy').addEventListener('click', function () {
      var mail = 'fabian.mendoza.quispe@gmail.com';
      var done = function () { toast('Correo copiado'); };
      try { navigator.clipboard.writeText(mail).then(done, function () { toast(mail); }); } catch (e) { toast(mail); }
    });

    function clock() {
      try {
        var t = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Lima' }).format(new Date());
        $('#clock').textContent = 'Lima, Perú · ' + t + ' (GMT-5)';
      } catch (e) {}
    }
    clock(); setInterval(clock, 30000);
  }

  function setupGsap(G, ST, lenis) {
    var Flip = window.Flip;
    var plugins = [ST]; if (Flip) plugins.push(Flip);
    G.registerPlugin.apply(G, plugins);

    ST.create({ start: 0, end: 'max', onUpdate: function (s) { $('#progress').style.transform = 'scaleX(' + s.progress + ')'; } });

    $$('[data-nav][href^="#"]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!a.closest('.nav-links')) return;
      var sec = $(h);
      if (!sec) return;
      ST.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: function (s) { a.classList.toggle('is-active', s.isActive); } });
    });

    splitChars($('#h1'));
    var chars = $$('#h1 .ch');
    var rise = $$('[data-rise]');
    var navEl = $('#nav'), stage = $('#faceStage'), hint = $('.scroll-hint');
    G.set(chars, { yPercent: 125 });
    G.set(rise, { y: 28, opacity: 0 });
    G.set(navEl, { yPercent: -100, opacity: 0 });
    G.set(stage, { scale: .6, opacity: 0, rotate: -12 });
    G.set(hint, { opacity: 0 });
    var intro = function () {
      var tl = G.timeline({ defaults: { ease: 'expo.out' } });
      tl.to(navEl, { yPercent: 0, opacity: 1, duration: 1 }, 0)
        .to(chars, { yPercent: 0, duration: 1.3, stagger: .035 }, .05)
        .to(stage, { scale: 1, opacity: 1, rotate: 0, duration: 1.6 }, .2)
        .to(rise, { y: 0, opacity: 1, duration: 1, stagger: .1 }, .55)
        .to(hint, { opacity: 1, duration: 1 }, 1.1);
      setupRoles();
    };
    if (window.PF.ready) intro(); else doc.addEventListener('pf:loaded', intro, { once: true });
    setTimeout(function () { if (!window.PF.ready) { window.PF.ready = true; } }, 20000);

    var core = $('#faceCore');
    if (fine && !reduce) {
      var rx = G.quickTo(core, 'rotationX', { duration: .8, ease: 'power3' });
      var ry = G.quickTo(core, 'rotationY', { duration: .8, ease: 'power3' });
      $('#inicio').addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect();
        ry(((e.clientX - (r.left + r.width / 2)) / innerWidth) * 36);
        rx(-((e.clientY - (r.top + r.height / 2)) / innerHeight) * 28);
      });
      $('#inicio').addEventListener('pointerleave', function () { rx(0); ry(0); });
    }
    stage.addEventListener('click', function (e) { burst(e.clientX, e.clientY, G); });

    if (fine && !reduce) {
      $$('[data-magnetic]').forEach(function (el) {
        var mx = G.quickTo(el, 'x', { duration: .5, ease: 'power3' }), my = G.quickTo(el, 'y', { duration: .5, ease: 'power3' });
        el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .35); my((e.clientY - r.top - r.height / 2) * .35); });
        el.addEventListener('pointerleave', function () { mx(0); my(0); });
      });
      $$('[data-tilt]').forEach(function (el) {
        var rx2 = G.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' }), ry2 = G.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
        G.set(el, { transformPerspective: 700 });
        el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); ry2(((e.clientX - r.left) / r.width - .5) * 14); rx2(-((e.clientY - r.top) / r.height - .5) * 14); });
        el.addEventListener('pointerleave', function () { rx2(0); ry2(0); });
      });
    }
    $$('.pcard-media,.ccard').forEach(function (el) {
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });

    $$('[data-split]').forEach(function (h) {
      var inner = $$('.ln > span', h);
      G.set(inner, { yPercent: 115 });
      ST.create({ trigger: h, start: 'top 88%', once: true, onEnter: function () { G.to(inner, { yPercent: 0, duration: 1.25, stagger: .12, ease: 'expo.out' }); } });
    });

    var at = $('#aboutText');
    var words = at.textContent.trim().split(/\s+/);
    at.innerHTML = words.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ');
    G.to($$('.w', at), { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: at, start: 'top 82%', end: 'bottom 52%', scrub: .4 } });

    $$('[data-count]').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10), o = { v: 0 };
      ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { G.to(o, { v: target, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } }); } });
    });
    $$('.stat').forEach(function (s, i) {
      G.from(s, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', delay: i * .1, scrollTrigger: { trigger: s, start: 'top 92%', once: true } });
    });

    var rows = $$('.mq-row'), offs = rows.map(function () { return 0; }), widths = [];
    rows.forEach(function (r) { r.innerHTML += r.innerHTML; });
    var measure = function () { widths = rows.map(function (r) { return r.scrollWidth / 2; }); };
    measure(); window.addEventListener('resize', measure);
    var lastScroll = window.scrollY, vel = 0;
    if (!reduce) G.ticker.add(function () {
      var y = window.scrollY; vel += ((y - lastScroll) - vel) * .12; lastScroll = y;
      rows.forEach(function (r, i) {
        var dir = parseFloat(r.getAttribute('data-dir')) || -1;
        offs[i] += dir * (.7 + Math.abs(vel) * .35) * (vel < 0 ? -1 : 1) * (dir < 0 ? 1 : 1);
        if (offs[i] <= -widths[i]) offs[i] += widths[i];
        if (offs[i] > 0) offs[i] -= widths[i];
        r.style.transform = 'translate3d(' + offs[i] + 'px,0,0)';
      });
    });

    var cards = $$('.pcard');
    cards.forEach(function (c, i) {
      var inner = $('.pcard-in', c), img = $('img', c);
      G.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
      G.from(c, { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } });
      if (i < cards.length - 1) {
        G.to(c, { scale: .93, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 82%', end: 'top 14%', scrub: true } });
        G.to(inner, { '--dim': .62, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 82%', end: 'top 14%', scrub: true } });
      }
    });
    $$('[data-tilt-media]').forEach(function (m) {
      if (!fine || reduce) return;
      var rx3 = G.quickTo(m, 'rotationX', { duration: .6, ease: 'power3' }), ry3 = G.quickTo(m, 'rotationY', { duration: .6, ease: 'power3' });
      G.set(m, { transformPerspective: 900 });
      m.addEventListener('pointermove', function (e) { var r = m.getBoundingClientRect(); ry3(((e.clientX - r.left) / r.width - .5) * 8); rx3(-((e.clientY - r.top) / r.height - .5) * 8); });
      m.addEventListener('pointerleave', function () { rx3(0); ry3(0); });
    });

    var fi = $('#floatImg'), fimg = $('img', fi), fx = 0, fy = 0, tx = 0, ty = 0, fshow = false;
    if (fine) {
      $$('.row').forEach(function (r) {
        r.addEventListener('pointerenter', function () { fimg.src = r.getAttribute('data-img'); G.to(fi, { opacity: 1, scale: 1, duration: .45, ease: 'expo.out' }); fshow = true; });
        r.addEventListener('pointerleave', function () { G.to(fi, { opacity: 0, scale: .6, duration: .35, ease: 'power3.in' }); fshow = false; });
        r.addEventListener('pointermove', function (e) { tx = e.clientX + 28; ty = e.clientY - 80; });
      });
      G.ticker.add(function () { if (!fshow && fx === tx) return; fx += (tx - fx) * .14; fy += (ty - fy) * .14; fi.style.transform = 'translate3d(' + fx + 'px,' + fy + 'px,0)'; });
    }
    $$('.row').forEach(function (r, i) {
      G.from(r, { y: 40, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 94%', once: true } });
    });

    $$('.ccard').forEach(function (c, i) {
      G.from(c, { y: 50, opacity: 0, duration: .9, ease: 'expo.out', delay: (i % 2) * .08, scrollTrigger: { trigger: c, start: 'top 94%', once: true } });
    });
    $('#filters').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      $$('#filters button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      var f = b.getAttribute('data-f'), all = $$('.ccard');
      var state = Flip ? Flip.getState(all) : null;
      all.forEach(function (c) { c.style.display = (f === 'all' || c.getAttribute('data-k') === f) ? '' : 'none'; });
      if (Flip) Flip.from(state, { duration: .7, ease: 'power3.inOut', stagger: .04, absolute: true, scale: true, onEnter: function (els) { return G.fromTo(els, { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .5 }); }, onLeave: function (els) { return G.to(els, { opacity: 0, scale: .85, duration: .35 }); } });
      ST.refresh();
    });

    setupLab(G, ST);
    setupExtras(G, ST);
    ST.refresh();
  }

  function setupLab(G, ST) {
    var lab = $('.lab'), counter = $('#labCount');
    ST.config({ ignoreMobileResize: true });
    ST.create({ trigger: lab, start: 'top top', end: 'bottom bottom', scrub: .6, onUpdate: function (s) {
      window.PF.lab = s.progress;
      var k = clamp((s.progress - 0.04) / 0.88);
      counter.textContent = ('00' + Math.round(k * 100)).slice(-3);
    } });
  }

  function setupExtras(G, ST) {
    var spot = $('#spot');
    if (fine) window.addEventListener('pointermove', function (e) { spot.style.setProperty('--sx', e.clientX + 'px'); spot.style.setProperty('--sy', e.clientY + 'px'); }, { passive: true });

    if (!reduce) {
      G.to('.hero-in', { y: -70, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      G.to('.hero-glow', { y: 160, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    var glyphs = '/_-+*#<>';
    $$('.nav-links a,.soc span,.filters button').forEach(function (el) {
      var orig = el.textContent, raf = 0;
      el.addEventListener('pointerenter', function () {
        if (reduce) return;
        var n = 0; cancelAnimationFrame(raf);
        (function step() {
          n += 0.5;
          el.textContent = orig.split('').map(function (c, i) { return i < n || c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)]; }).join('');
          if (n < orig.length) raf = requestAnimationFrame(step); else el.textContent = orig;
        })();
      });
      el.addEventListener('pointerleave', function () { cancelAnimationFrame(raf); el.textContent = orig; });
    });

    var wm = $('#wm');
    if (wm) {
      splitChars(wm);
      var wc = $$('.ch', wm);
      G.set(wc, { yPercent: 110 });
      ST.create({ trigger: wm, start: 'top 95%', once: true, onEnter: function () { G.to(wc, { yPercent: 0, duration: 1.3, stagger: .04, ease: 'expo.out' }); } });
    }
  }


  function setupGithub() {
    var U = 'Carl0sFabian', box = $('#ghRepos');
    if (!box || !window.fetch) return;
    var COL = { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572a5', HTML: '#e34c26', CSS: '#7c5cff', Vue: '#41b883', Java: '#b07219', 'C#': '#178600', Jupyter: '#da5b0b', 'Jupyter Notebook': '#da5b0b', Dart: '#00b4ab', Kotlin: '#a97bff', PHP: '#4f5d95', SCSS: '#c6538c' };
    function ok(r) { if (!r.ok) throw 0; return r.json(); }
    Promise.all([
      fetch('https://api.github.com/users/' + U).then(ok),
      fetch('https://api.github.com/users/' + U + '/repos?per_page=100&sort=pushed').then(ok)
    ]).then(function (res) {
      var u = res[0], repos = res[1].filter(function (r) { return !r.fork; });
      var stars = repos.reduce(function (s, r) { return s + r.stargazers_count; }, 0);
      var data = { public_repos: u.public_repos, stars: stars, followers: u.followers, following: u.following };
      $$('#ghStats b').forEach(function (b) { b.textContent = data[b.dataset.k]; });
      var langs = {};
      repos.forEach(function (r) { if (r.language) langs[r.language] = (langs[r.language] || 0) + 1; });
      var keys = Object.keys(langs).sort(function (a, b) { return langs[b] - langs[a]; }).slice(0, 6), tot = keys.reduce(function (s, k) { return s + langs[k]; }, 0);
      if (tot) {
        $('#ghBar').innerHTML = keys.map(function (k) { return '<i style="width:' + (langs[k] / tot * 100) + '%;background:' + (COL[k] || '#ff8a1f') + '"></i>'; }).join('');
        $('#ghLegend').innerHTML = keys.map(function (k) { return '<li style="--c:' + (COL[k] || '#ff8a1f') + '">' + k + ' ' + Math.round(langs[k] / tot * 100) + '%</li>'; }).join('');
        $('#ghLang').hidden = false;
      }
      box.innerHTML = repos.slice(0, 6).map(function (r) {
        var d = (r.description || 'Repositorio en GitHub').replace(/[<>&]/g, '');
        return '<a class="gh-r" href="' + r.html_url + '" target="_blank" rel="noopener" data-cursor="Abrir"><h4>' + r.name.replace(/[<>&]/g, '') + '</h4><p>' + d + '</p><small>' + (r.language ? '<span><i style="--c:' + (COL[r.language] || '#ff8a1f') + '"></i>' + r.language + '</span>' : '') + '<span>★ ' + r.stargazers_count + '</span></small></a>';
      }).join('');
    }).catch(function () { var s = $('#github'); if (s) s.classList.add('gh-off'); });
  }

  function boot() {
    renderProjects(); renderCerts(); setupGithub();
    setupLoader();
    setupNet();
    setupCursor();
    var G = window.gsap, ST = window.ScrollTrigger, lenis = null;
    if (G && ST) {
      if (window.Lenis && !reduce) {
        lenis = new window.Lenis({ lerp: .09, wheelMultiplier: .95 });
        lenis.on('scroll', ST.update);
        G.ticker.add(function (t) { lenis.raf(t * 1000); });
        G.ticker.lagSmoothing(0);
      }
      setupBasics(G, lenis);
      setupGsap(G, ST, lenis);
    } else {
      setupBasics(null, null);
      $$('.about-text .w').forEach(function (e) { e.style.opacity = 1; });
      window.PF.lab = 1;
    }
    var hero = $('#faceStage');
    if (hero) hero.setAttribute('tabindex', '-1');
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
