import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const lab = document.querySelector('.lab');
const canvas = document.getElementById('labCanvas');
const linesSvg = document.getElementById('labLines');
const scanLine = document.getElementById('scanLine');
const scanTxt = document.getElementById('scanTxt');
const nodesTxt = document.getElementById('nodes');
const mCard = document.getElementById('mCard'), mIdx = document.getElementById('mIdx'), mTitle = document.getElementById('mTitle'), mDesc = document.getElementById('mDesc'), mDots = document.getElementById('mDots');
const FACE_D = document.getElementById('faceD').getAttribute('d');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t));
const NS = 'http://www.w3.org/2000/svg';

function fail() { lab.classList.add('no-gl'); document.querySelectorAll('.sk').forEach((e) => e.classList.add('on')); }

function boot() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: innerWidth >= 900, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { fail(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.25 : 2));
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(); });
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const stage = new THREE.Group();
  scene.add(stage);

  const uni = { uScan: { value: -10 }, uTime: { value: 0 }, uTop: { value: 1 }, uBottom: { value: 0 } };

  const vsSkin = `
    #include <common>
    #include <skinning_pars_vertex>
    varying vec3 vN; varying vec3 vV; varying float vY; varying vec2 vUv; varying vec3 vL;
    uniform float uTime; uniform float uScan;
    float rnd(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);}
    void main(){
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vL = transformed;
      vec4 wp = modelMatrix * vec4(transformed,1.0);
      float above = step(uScan, wp.y);
      float slice = floor(wp.y*18.0);
      float g = step(0.968, rnd(vec2(slice, floor(uTime*9.0))));
      transformed.x += above * g * (rnd(vec2(slice,uTime))-0.5) * 0.2;
      vec4 mv = modelViewMatrix * vec4(transformed,1.0);
      vV = mv.xyz; vN = normalize(normalMatrix * objectNormal); vUv = uv;
      vY = (modelMatrix * vec4(transformed,1.0)).y;
      gl_Position = projectionMatrix * mv;
    }`;
  const common = `
    uniform float uScan; uniform float uTime; uniform float uTop; uniform float uBottom;
    varying vec3 vN; varying vec3 vV; varying float vY; varying vec2 vUv; varying vec3 vL;
    float gridLines(vec3 p, float f, float w){
      vec3 q = abs(fract(p*f)-0.5);
      return max(max(step(0.5-w,q.x),step(0.5-w,q.y)),step(0.5-w,q.z));
    }
    vec4 holoColor(){
      vec3 n = normalize(vN); vec3 v = normalize(-vV);
      float fr = pow(1.0 - clamp(dot(n,v),0.0,1.0), 2.2);
      float lines = 0.5 + 0.5*sin(vY*120.0 - uTime*4.0);
      float gr = gridLines(vL, 7.0, 0.035);
      float band = fract(uTime*0.16);
      float bandY = uBottom + band*(uTop-uBottom);
      float pulse = smoothstep(0.14, 0.0, abs(vY - bandY));
      float flick = 0.9 + 0.1*sin(uTime*37.0);
      vec3 c = vec3(0.5,0.22,0.04)*0.45 + vec3(1.0,0.58,0.2)*(fr*1.25 + pulse*0.8 + gr*0.55) + vec3(0.7,0.35,0.1)*lines*0.2;
      float a = clamp(0.3 + fr*0.7 + pulse*0.5 + gr*0.35 + lines*0.1, 0.0, 0.95) * flick;
      return vec4(c, a);
    }
    float fresh(){ return smoothstep(0.7, 0.0, uScan - vY) * step(vY, uScan); }
    vec3 freshGrid(){ return vec3(1.0,0.62,0.22) * gridLines(vL, 9.0, 0.045) * fresh(); }
    float edgeGlow(){ return smoothstep(0.09,0.0,abs(vY-uScan)); }`;
  const fsMatcap = `
    uniform sampler2D uMat;
    ${common}
    void main(){
      float live = step(vY, uScan);
      vec3 n = normalize(vN); vec3 vd = normalize(vV);
      vec3 x = normalize(vec3(vd.z,0.0,-vd.x)); vec3 y = cross(vd,x);
      vec2 uv = vec2(dot(x,n),dot(y,n))*0.495+0.5;
      vec3 col = texture2D(uMat, uv).rgb;
      vec4 h = holoColor();
      float e = edgeGlow();
      vec3 outc = mix(h.rgb, col + freshGrid()*0.85, live) + vec3(1.0,0.82,0.55)*e*1.5;
      gl_FragColor = vec4(outc, max(mix(h.a, 1.0, live), e));
    }`;
  const fsHead = `
    uniform sampler2D uTex;
    ${common}
    void main(){
      float live = step(vY, uScan);
      vec3 col = texture2D(uTex, vUv).rgb;
      vec4 h = holoColor();
      float lum = dot(col, vec3(0.3,0.59,0.11));
      h.rgb += vec3(0.6,0.3,0.1)*lum*0.6;
      float e = edgeGlow();
      gl_FragColor = vec4(mix(h.rgb, col + freshGrid()*0.8, live) + vec3(1.0,0.82,0.55)*e*1.5, max(mix(h.a, 1.0, live), e));
    }`;
  const fsFace = `
    uniform sampler2D uTex; uniform float uFrame;
    ${common}
    void main(){
      float live = step(vY, uScan);
      float cc = mod(uFrame,4.0); float row = 3.0 - floor(uFrame/4.0);
      vec4 t = texture2D(uTex, vec2((vUv.x+cc)/4.0, (vUv.y+row)/4.0));
      vec4 h = holoColor();
      vec3 hc = vec3(1.0,0.72,0.34);
      gl_FragColor = vec4(mix(hc, t.rgb, live), t.a * mix(max(h.a,0.85), 1.0, live));
    }`;

  const FACE_X0 = 148, FACE_X1 = 692, FACE_Y0 = 385, FACE_Y1 = 836;
  const atlas = document.createElement('canvas');
  atlas.width = 1024; atlas.height = 1024;
  const actx = atlas.getContext('2d');
  const FW = FACE_X1 - FACE_X0, FHt = FACE_Y1 - FACE_Y0;
  const FSX = 0.35, FSY = 0.33;
  const faceD = new Path2D(FACE_D);
  for (let f = 0; f < 4; f++) {
    actx.save();
    actx.beginPath(); actx.rect(f * 256, 768, 256, 256); actx.clip();
    actx.translate(f * 256 + 128 - ((FACE_X0 + FACE_X1) / 2) * FSX, 768 + 150 + 540 * FSY);
    actx.scale(FSX, -FSY);
    actx.beginPath(); actx.rect(FACE_X0, FACE_Y0, FW + 20, 275); actx.rect(FACE_X0, 660, 520, 176); actx.clip();
    actx.fillStyle = '#2b1518'; actx.fill(faceD, 'evenodd');
    actx.restore();
  }
  const faceTex = new THREE.CanvasTexture(atlas);
  faceTex.flipY = false; faceTex.colorSpace = THREE.NoColorSpace; faceTex.anisotropy = 4;

  const tl = new THREE.TextureLoader();
  const tex = (u, flip) => { const t = tl.load(u); t.flipY = flip; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
  const mats = {};
  ['black', 'gray', 'skin', 'white'].forEach((n) => {
    mats[n] = new THREE.ShaderMaterial({ uniforms: { ...uni, uMat: { value: tex('avatar/matcap-' + n + '.webp', true) } }, vertexShader: vsSkin, fragmentShader: fsMatcap, transparent: true });
  });
  mats.head = new THREE.ShaderMaterial({ uniforms: { ...uni, uTex: { value: tex('avatar/head.webp', false) } }, vertexShader: vsSkin, fragmentShader: fsHead, transparent: true });
  const faceU = { ...uni, uTex: { value: faceTex }, uFrame: { value: 0 } };
  mats.face = new THREE.ShaderMaterial({ uniforms: faceU, vertexShader: vsSkin, fragmentShader: fsFace, transparent: true });

  const add = THREE.AdditiveBlending;
  const basic = (o, c = 0xff8a1f) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false, blending: add });

  const platform = new THREE.Group();
  const rings = [];
  [[0.62, 0.64, 0.9], [0.86, 0.875, 0.5], [1.1, 1.112, 0.3]].forEach(([a, b, o]) => {
    const r = new THREE.Mesh(new THREE.RingGeometry(a, b, 96), basic(o));
    r.rotation.x = -Math.PI / 2; platform.add(r); rings.push(r);
  });
  const ticks = new THREE.Group();
  for (let i = 0; i < 48; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.012, i % 4 ? 0.05 : 0.1), basic(0.7, 0xffd2a0));
    const a = (i / 48) * Math.PI * 2;
    m.position.set(Math.cos(a) * 1.28, 0, Math.sin(a) * 1.28);
    m.rotation.set(-Math.PI / 2, 0, -a + Math.PI / 2);
    ticks.add(m);
  }
  platform.add(ticks);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 64), basic(0.2, 0x7a3a08));
  disc.rotation.x = -Math.PI / 2; platform.add(disc);
  const grid = new THREE.GridHelper(2.8, 28, 0xff8a1f, 0x5a3a1a);
  grid.material.transparent = true; grid.material.opacity = 0.16; grid.material.depthWrite = false; platform.add(grid);
  stage.add(platform);

  const gate = new THREE.Group();
  const gateA = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.011, 8, 120), basic(0.95, 0xffe6c8));
  const gateB = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.011, 8, 120), basic(0.5, 0xff8a1f));
  gateA.rotation.x = gateB.rotation.x = Math.PI / 2; gateB.position.y = -0.1;
  const plane = new THREE.Mesh(new THREE.CircleGeometry(0.95, 80), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: add, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec2 vP; void main(){float r=length(vP)/0.95; float a=smoothstep(1.0,0.0,r)*0.18+smoothstep(0.92,1.0,r)*0.4; gl_FragColor=vec4(1.0,0.55,0.15,a);}'
  }));
  plane.rotation.x = -Math.PI / 2;
  const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.7, 72, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: add, side: THREE.DoubleSide,
    vertexShader: 'varying float vH; void main(){vH=position.y/0.35*0.5+0.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying float vH; void main(){gl_FragColor=vec4(1.0,0.5,0.1,pow(vH,3.0)*0.22);}'
  }));
  curtain.position.y = -0.35;
  const dots = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffe0b8, size: 0.03, transparent: true, depthWrite: false, blending: add }));
  const dp = new Float32Array(90 * 3);
  for (let i = 0; i < 90; i++) { const a = (i / 90) * Math.PI * 2; dp[i * 3] = Math.cos(a) * 0.95; dp[i * 3 + 2] = Math.sin(a) * 0.95; }
  dots.geometry.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  gate.add(gateA, gateB, plane, curtain, dots);
  stage.add(gate);

  const N = 120, pos = new Float32Array(N * 3), vel = [];
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = 0.55 + Math.random() * 1.1; pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.random() * 2.7; pos[i * 3 + 2] = Math.sin(a) * r; vel.push(0.002 + Math.random() * 0.004); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  stage.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffb066, size: 0.02, transparent: true, opacity: 0.8, depthWrite: false, blending: add })));

  const model = new THREE.Group(); stage.add(model);
  const H = 2.4;
  let ready = false, baseY = 0, halfW = 1;
  const callouts = Array.from(document.querySelectorAll('.co')).map((el) => {
    const g = document.createElementNS(NS, 'g');
    const path = document.createElementNS(NS, 'path');
    const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', 4);
    const ring = document.createElementNS(NS, 'circle'); ring.setAttribute('r', 10); ring.setAttribute('class', 'ring');
    g.append(path, dot, ring); linesSvg.appendChild(g);
    const t = el.querySelector('b').textContent, d = el.querySelector('em').textContent, idx = el.querySelector('small').textContent;
    return { el, g, path, dot, ring, t, d, idx, ay: +el.dataset.ay, ax: +el.dataset.ax, side: el.dataset.side, y: 0, ty: 0, sx: 0, sy: 0, anchor: new THREE.Object3D(), on: false, h: 80, w: 280 };
  });
  callouts.forEach((c) => stage.add(c.anchor));
  const isEn = () => document.documentElement.lang === 'en';
  window.PF = window.PF || {};
  window.PF.relang = () => { callouts.forEach((c) => { c.t = c.el.querySelector('b').textContent; c.d = c.el.querySelector('em').textContent; c.idx = c.el.querySelector('small').textContent; }); mCard.dataset.i = '-9'; };
  const mobileItems = Array.from(document.querySelectorAll('.sk'));
  mDots.innerHTML = callouts.map(() => '<i></i>').join('');

  const onModel = (g) => {
    const root = g.scene;
    root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isSkinnedMesh) { const m = mats[o.name]; if (m) o.material = m; o.frustumCulled = false; } });
    model.add(root);
    const box = new THREE.Box3();
    root.traverse((o) => { if (o.isSkinnedMesh) { o.skeleton.update(); box.expandByObject(o); } });
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const s = H / size.y;
    model.scale.setScalar(s);
    baseY = -box.min.y * s;
    model.position.set(-c.x * s, baseY, -c.z * s);
    halfW = (size.x * s) / 2;
    callouts.forEach((c2) => c2.anchor.position.set(-c2.ax * halfW, c2.ay * H, 0.1));
    uni.uTop.value = H; uni.uBottom.value = 0;
    ready = true; resize();
  };
  fetch('avatar/avatar.b64.txt').then((r) => r.text()).then((t) => {
    const bin = atob(t.trim()), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    new GLTFLoader().parse(buf.buffer, '', onModel, fail);
  }).catch(fail);

  let CW = 1, CH = 1;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    CW = w; CH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const mobile = w < 900;
    const dist = (H * (mobile ? 0.92 : 0.78)) / (2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.min(1, camera.aspect * 1.25 + (mobile ? 0.35 : 0));
    let dd = Math.max(dist * (mobile ? 1.95 : 1.3), 6.2);
    if (mobile) { const tv = Math.tan((camera.fov * Math.PI) / 360); dd = Math.max(dd, (halfW * 1.12) / (tv * camera.aspect)); }
    camera.userData.dist = dd;
    if (mobile) camera.setViewOffset(w, h, 0, Math.round(h * 0.07), w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    linesSvg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    callouts.forEach((c) => { c.h = c.el.offsetHeight || 80; c.w = c.el.offsetWidth || 280; });
  }
  addEventListener('resize', resize);

  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { look.tx = (e.clientX / innerWidth - 0.5) * 2; look.ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: '10%' }).observe(lab);

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  let prog = 0;

  function layoutCallouts(scanY) {
    const desktop = CW >= 900;
    const cmp = desktop && CH < 800;
    if (lab.classList.contains('compact') !== cmp) { lab.classList.toggle('compact', cmp); callouts.forEach((c) => { c.h = c.el.offsetHeight || 80; }); }
    const px = Math.max(16, CW * 0.05);
    let unlocked = 0;
    const sides = { L: [], R: [] };
    callouts.forEach((c) => {
      tmp.setFromMatrixPosition(c.anchor.matrixWorld).project(camera);
      c.sx = (tmp.x * 0.5 + 0.5) * CW; c.sy = (-tmp.y * 0.5 + 0.5) * CH;
      const on = scanY > c.ay * H;
      if (on) unlocked++;
      if (on !== c.on) { c.on = on; c.el.classList.toggle('on', on); c.g.classList.toggle('on', on); }
      sides[c.side].push(c);
    });
    mobileItems.forEach((m) => m.classList.toggle('on', scanY > parseFloat(m.dataset.ay) * H));
    if (nodesTxt) nodesTxt.textContent = unlocked + '/' + callouts.length;
    if (!desktop) {
      let latest = null;
      callouts.forEach((c) => { if (c.on && (!latest || c.ay > latest.ay)) latest = c; });
      const cr = mCard.getBoundingClientRect(), vr = canvas.getBoundingClientRect();
      callouts.forEach((c) => {
        const show = c === latest;
        c.g.classList.toggle('on', show);
        if (show) {
          const x0 = CW / 2, y0 = cr.top - vr.top;
          c.path.setAttribute('d', 'M0 0');
          c.dot.setAttribute('cx', c.sx); c.dot.setAttribute('cy', c.sy);
          c.ring.setAttribute('cx', c.sx); c.ring.setAttribute('cy', c.sy);
        }
      });
      const idx = latest ? callouts.indexOf(latest) : -1;
      if (mCard.dataset.i !== String(idx)) {
        mCard.dataset.i = idx;
        mIdx.textContent = latest ? latest.idx + ' / 07' : (isEn() ? 'NODE 00 / 07' : 'NODO 00 / 07');
        mTitle.textContent = latest ? latest.t : (isEn() ? 'Start the scan' : 'Inicia el escaneo');
        mDesc.textContent = latest ? latest.d : (isEn() ? 'Scroll down to analyze each skill.' : 'Desliza hacia abajo para analizar cada habilidad.');
      }
      Array.from(mDots.children).forEach((d, i) => d.classList.toggle('on', callouts[i].on));
      return;
    }
    ['L', 'R'].forEach((s) => {
      const list = sides[s].sort((a, b) => a.sy - b.sy);
      const pn = document.getElementById('pName'); let minY = s === 'L' ? (pn && pn.offsetParent ? Math.ceil(pn.getBoundingClientRect().bottom - linesSvg.getBoundingClientRect().top + 16) : 150) : 150;
      list.forEach((c) => { c.ty = Math.max(minY, c.sy - c.h / 2); minY = c.ty + c.h + 14; });
      const last = list[list.length - 1];
      if (last) {
        let over = last.ty + last.h - (CH - 90);
        for (let i = list.length - 1; i >= 0 && over > 0; i--) {
          list[i].ty -= over;
          if (i > 0) over = list[i - 1].ty + list[i - 1].h + 14 - list[i].ty;
        }
      }
    });
    callouts.forEach((c) => {
      c.y += (c.ty - c.y) * 0.18;
      const x = c.side === 'L' ? px : CW - px - c.w;
      c.el.style.transform = 'translate(' + x + 'px,' + c.y + 'px)';
      const ex = c.side === 'L' ? x + c.w : x, ey = c.y + c.h / 2;
      const elbow = ex + (c.side === 'L' ? 38 : -38);
      c.path.setAttribute('d', 'M' + ex + ' ' + ey + 'L' + elbow + ' ' + ey + 'L' + c.sx + ' ' + c.sy);
      c.path.style.setProperty('--len', Math.ceil(Math.abs(elbow - ex) + Math.hypot(c.sx - elbow, c.sy - ey)) + 8);
      c.dot.setAttribute('cx', c.sx); c.dot.setAttribute('cy', c.sy);
      c.ring.setAttribute('cx', c.sx); c.ring.setAttribute('cy', c.sy);
    });
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!visible || !ready) return;
    const t = clock.getElapsedTime();
    const target = window.PF ? window.PF.lab : 0;
    prog += (target - prog) * 0.12;
    const k = ease((prog - 0.04) / 0.88);
    const scanY = k * (H + 0.2) - 0.08;
    uni.uTime.value = t; uni.uScan.value = scanY;

    const active = k > 0.002 && k < 0.998;
    gate.visible = active;
    gate.position.y = clamp(scanY, 0, H + 0.1);
    gate.rotation.y = t * 0.8;
    gateB.scale.setScalar(1 + Math.sin(t * 5) * 0.015);
    const sc = 0.98 + Math.sin(t * 3) * 0.03;
    gate.scale.set(sc, 1, sc);
    rings.forEach((r, i) => { r.rotation.z = t * (0.25 + i * 0.12) * (i % 2 ? -1 : 1); r.material.opacity = (i === 0 ? 0.9 : i === 1 ? 0.5 : 0.3) * (0.7 + 0.3 * Math.sin(t * 2 + i)); });
    ticks.rotation.y = -t * 0.15;
    for (let i = 0; i < N; i++) { pos[i * 3 + 1] += vel[i]; if (pos[i * 3 + 1] > 2.8) pos[i * 3 + 1] = 0; }
    pg.attributes.position.needsUpdate = true;

    if (!reduce) {
      look.x += (look.tx - look.x) * 0.04; look.y += (look.ty - look.y) * 0.04;
      model.position.y = baseY + Math.sin(t * 1.3) * 0.02;
      stage.rotation.y = Math.PI + Math.sin(t * 0.45) * 0.06 - look.x * 0.3 + 0.2 - k * 0.45;
      stage.rotation.x = look.y * 0.035;
    } else { stage.rotation.y = Math.PI + 0.15; }

    const d = camera.userData.dist || 6;
    const ang = 0.05 - k * 0.08;
    camera.position.set(Math.sin(ang) * d, H * 0.5, Math.cos(ang) * d);
    camera.lookAt(0, H * 0.5, 0);
    camera.updateMatrixWorld(); stage.updateMatrixWorld(true);
    renderer.render(scene, camera);

    layoutCallouts(scanY);
    if (CW >= 900 && active) {
      tmp.set(0, clamp(scanY, 0, H), 0); stage.localToWorld(tmp); tmp.project(camera);
      scanLine.style.opacity = 1;
      scanLine.style.top = (-tmp.y * 0.5 + 0.5) * CH + 'px';
      scanTxt.textContent = 'Y ' + clamp(scanY / H, 0, 1).toFixed(2) + ' · ' + Math.round(k * 100) + '%';
    } else scanLine.style.opacity = 0;
  }
  frame();
}
boot();
