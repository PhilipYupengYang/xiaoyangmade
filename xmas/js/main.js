// 粒子圣诞树 —— 小阳从零学AI 第10期
// 星尘聚成树 → 光带缠绕 → 写上 TA 的名字。手势（张开散开 / 握拳聚拢 / 捏合出名字 / 比心出爱心）或点屏幕都能玩。
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { MusicBox } from './music.js?v=20261130n';
import { STR, detectLang, saveLang } from './i18n.js?v=20261201a';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const isMobile = Math.min(innerWidth, innerHeight) < 600 || /Android|iPhone|iPad/i.test(navigator.userAgent);
const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
let LANG = detectLang();
const T = (k) => STR[LANG][k];
const AUTO = params.has('auto');
const DEBUG = params.has('debug');
const HAND = params.has('hand');
if (AUTO || params.has('clean')) document.body.classList.add('clean');
if (params.has('code') || AUTO) document.body.classList.add('show-code');
if (params.has('nocam')) document.body.classList.add('nocam');

// ---------- gift data from the link ----------
const enc = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = (s) => JSON.parse(new TextDecoder().decode(
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
let gift = null;
try { if (params.get('g')) gift = dec(params.get('g')); } catch { gift = null; }
if (!gift && params.get('to')) gift = { t: params.get('to'), m: params.get('msg') || '', f: params.get('from') || '', c: params.get('c') };
const track = (n, every) => { try { window.xmTrack && window.xmTrack(n, every); } catch {} };   // 统计，见 /assets/stats.js
if (gift && !params.has('pv')) track('xmas/received');
if (params.has('rm')) track('xmas/received-make');
const clip = (s, n) => String(s || '').trim().slice(0, n);
const TO = gift ? clip(gift.t, 40) : '';
const FROM = gift ? clip(gift.f, 30) : '';
const MSG = gift ? clip(gift.m, 300) : '';

// ---------- themes ----------
const THEMES = {
  ice:   { dot: '#bcd8ff', glow: 'rgba(170,205,255,.9)', body: [0.62, 0.8, 1.0], body2: [1, 1, 1], ribbon: [1, 1, 1], star: [1, 0.95, 0.82],
           orn: [[1, 0.8, 0.45], [1, 0.5, 0.65], [0.7, 0.85, 1]], aurora: [[0.15, 1.0, 0.55], [0.55, 0.3, 1.0]] },
  pink:  { dot: '#ff9cc4', glow: 'rgba(255,150,200,.9)', body: [1, 0.5, 0.72], body2: [1, 0.86, 0.93], ribbon: [1, 0.93, 0.97], star: [1, 0.45, 0.65],
           orn: [[1, 1, 1], [1, 0.75, 0.45], [0.85, 0.55, 1]], aurora: [[1, 0.3, 0.6], [0.5, 0.3, 1]] },
  gold:  { dot: '#ffc861', glow: 'rgba(255,200,120,.9)', body: [1, 0.66, 0.25], body2: [1, 0.9, 0.62], ribbon: [1, 0.97, 0.86], star: [1, 1, 0.92],
           orn: [[1, 0.28, 0.22], [1, 1, 1], [1, 0.55, 0.2]], aurora: [[1, 0.5, 0.15], [0.7, 0.2, 0.45]] },
  green: { dot: '#5cf08a', glow: 'rgba(140,255,180,.9)', body: [0.2, 0.9, 0.45], body2: [0.65, 1, 0.75], ribbon: [1, 0.86, 0.45], star: [1, 0.85, 0.3],
           orn: [[1, 0.22, 0.22], [1, 0.85, 0.3], [0.4, 0.6, 1]], aurora: [[0.2, 1, 0.5], [0.2, 0.5, 1]] },
};
const THEME_KEYS = Object.keys(THEMES);
let themeKey = THEMES[gift?.c] ? gift.c : (THEMES[params.get('c')] ? params.get('c') : 'ice');

// ---------- renderer ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
let pr = Math.min(devicePixelRatio, 2);
var skyRT = null;                                   // created after the sky shader below
const SKY_SCALE = 0.5;
function resizeSky() { if (!skyRT) return; skyRT.setSize(Math.max(2, Math.round(innerWidth * pr * SKY_SCALE)), Math.max(2, Math.round(innerHeight * pr * SKY_SCALE))); aurU.uAspect.value = innerWidth / innerHeight; }
// cap the total number of pixels on big retina screens (6M+ pixels made everything stutter)
function capPR() { const MAXPX = isMobile ? 2.6e6 : 3.4e6; return Math.max(1, Math.min(pr, Math.sqrt(MAXPX / (innerWidth * innerHeight)))); }
pr = capPR();
renderer.setPixelRatio(pr);
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x03040a, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 400);
const lookAt = new THREE.Vector3(), camDef = new THREE.Vector3(), lookDef = new THREE.Vector3(), camTmp = new THREE.Vector3(), lookTmp = new THREE.Vector3();
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.8, 0.28, 0.45);
composer.addPass(bloom);
composer.addPass(new OutputPass());
let useBloom = !params.has('nobloom');

// tree geometry
const Y0 = -7, H = 16, R = 6.2;
let visW = 20, visH = 24;
function fit() {
  const w = innerWidth, h = innerHeight, aspect = w / h, tan = Math.tan(THREE.MathUtils.degToRad(22.5));
  const portrait = aspect < 0.8;
  const codeShown = getComputedStyle($('code')).display !== 'none';
  const z = Math.max(24 / (2 * tan), (portrait ? (codeShown ? 21 : 17.5) : 19) / (2 * tan * aspect));
  visH = 2 * z * tan; visW = visH * aspect;
  const ty = portrait ? (codeShown ? 1 - visH * 0.03 : 1 - visH * 0.12) : 0.4;
  const tx = 0;
  camera.position.set(tx, ty + 2.6, z);
  lookAt.set(tx, ty, 0);
  camDef.copy(camera.position); lookDef.copy(lookAt);
  camera.lookAt(lookAt);
  camera.aspect = aspect; camera.updateProjectionMatrix();
  renderer.setSize(w, h); composer.setSize(w, h);
  resizeSky();
  uniforms.uScale.value = h * 0.085;
}

// ---------- particle shader ----------
const uniforms = { uTime: { value: 0 }, uPR: { value: pr }, uScale: { value: 80 }, uBright: { value: 1 }, uSizeMul: { value: 1 } };
const pMat = new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec3 color; attribute float aSize; attribute float aPhase;
    uniform float uTime, uPR, uScale, uBright, uSizeMul; varying vec3 vColor; varying float vA;
    void main() {
      vec3 p = position + 0.04 * vec3(sin(uTime * 1.3 + aPhase * 7.0), cos(uTime * 1.1 + aPhase * 5.0), sin(uTime * 0.9 + aPhase * 3.0));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      float tw = 0.65 + 0.35 * sin(uTime * (1.5 + aPhase * 2.5) + aPhase * 40.0);
      vA = tw; vColor = color * uBright;
      gl_PointSize = min(aSize * uSizeMul * uScale * uPR * (0.85 + 0.3 * tw) / -mv.z, 26.0 * uPR);   // cap: no giant blobs when the camera is close
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    varying vec3 vColor; varying float vA;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = 1.0 - smoothstep(0.0, 0.5, d); a = a * a;
      gl_FragColor = vec4(vColor, a * vA);
    }`,
});

// ---------- tree particles ----------
const N = isMobile ? 20000 : 32000;
const pos = new Float32Array(N * 3), tgt = new Float32Array(N * 3), col = new Float32Array(N * 3), colT = new Float32Array(N * 3);
const size = new Float32Array(N), phase = new Float32Array(N), delay = new Float32Array(N);
const via = new Uint8Array(N), viaY = new Float32Array(N), viaEnd = new Float32Array(N); // build: first gather into a vertical line
const role = new Uint8Array(N), bb = new Uint8Array(N), rnd = new Float32Array(N), ribU = new Float32Array(N), ornK = new Uint8Array(N);
// roles: 0 body, 1 ribbon, 2 star, 3 ground rings, 4 ornament
const cut = [0.70, 0.715, 0.845, 0.865, 1.0]; // body | orn | ribbon | star | rings
for (let i = 0; i < N; i++) {
  const f = i / N;
  role[i] = f < cut[0] ? 0 : f < cut[1] ? 4 : f < cut[2] ? 1 : f < cut[3] ? 2 : 3;
  rnd[i] = Math.random(); phase[i] = Math.random(); ribU[i] = Math.random(); ornK[i] = (Math.random() * 3) | 0;
  size[i] = role[i] === 4 ? 1.8 + Math.random() * 0.8 : role[i] === 2 ? 1.1 : role[i] === 1 ? 0.95 : role[i] === 3 ? 0.55 + Math.random() * 0.35 : 0.5 + Math.random() * 0.62;
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
geo.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
const points = new THREE.Points(geo, pMat);
points.frustumCulled = false;
const group = new THREE.Group();
group.add(points);
scene.add(group);

// ornaments: real decorations — shaded balls, gold stars, candy canes, bells, snowflakes — plus presents under the tree.
// Each is one sprite drawn with a small shape function in the shader. They fade in once the tree is finished.
const ornU = { uScale: uniforms.uScale, uPR: uniforms.uPR, uTime: uniforms.uTime, uOrn: { value: 0 }, uFlare: { value: 0 } };
const ON_TREE = isMobile ? 64 : 96, GIFTS = 7, ORN = ON_TREE + GIFTS;
const ornPos = new Float32Array(ORN * 3), ornCol = new Float32Array(ORN * 3), ornSize = new Float32Array(ORN), ornType = new Float32Array(ORN), ballK = new Uint8Array(ORN);
const TYPES = [0, 0, 0, 0, 1, 2, 3, 0, 5, 1, 2, 3, 0, 5];               // 0 ball, 1 star, 2 candy cane, 3 bell, 5 snowflake
for (let i = 0; i < ORN; i++) {
  if (i < ON_TREE) {
    const t = 0.06 + Math.pow(Math.random(), 0.85) * 0.8, a = i * 2.39996 + Math.random() * 0.4, r = R * (1 - t) * 0.97 + 0.18;
    ornPos[i * 3] = Math.cos(a) * r; ornPos[i * 3 + 1] = Y0 + t * H; ornPos[i * 3 + 2] = Math.sin(a) * r;
    const ty = TYPES[i % TYPES.length]; ornType[i] = ty;
    ornSize[i] = (ty === 0 ? 4.4 + Math.random() * 1.6 : ty === 2 ? 7.2 : ty === 3 ? 6.4 : ty === 5 ? 5.8 : 6.0) * (1.2 - t * 0.5);
  } else {                                                              // presents around the base
    const j = i - ON_TREE, a = j / GIFTS * Math.PI * 2 + 0.4, r = R * 1.08 + (j % 2) * 1.1;
    ornPos[i * 3] = Math.cos(a) * r; ornPos[i * 3 + 1] = Y0 + 0.2 + (j % 3) * 0.1; ornPos[i * 3 + 2] = Math.sin(a) * r;
    ornType[i] = 4; ornSize[i] = 11 + (j % 3) * 2;
  }
  ballK[i] = i % 3;
}
const ornGeo = new THREE.BufferGeometry();
ornGeo.setAttribute('position', new THREE.BufferAttribute(ornPos, 3));
ornGeo.setAttribute('color', new THREE.BufferAttribute(ornCol, 3));
ornGeo.setAttribute('aSize', new THREE.BufferAttribute(ornSize, 1));
ornGeo.setAttribute('aType', new THREE.BufferAttribute(ornType, 1));
const ornaments = new THREE.Points(ornGeo, new THREE.ShaderMaterial({
  uniforms: ornU, transparent: true, depthWrite: false,
  vertexShader: `attribute vec3 color; attribute float aSize; attribute float aType; uniform float uScale, uPR, uOrn; varying vec3 vColor; varying float vType;
    void main(){ vColor = color; vType = aType; vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aSize * uScale * uPR * (0.6 + 0.4 * uOrn) / -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `precision highp float; uniform float uOrn, uTime; varying vec3 vColor; varying float vType;
    float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
    void main(){
      vec2 p = gl_PointCoord * 2.0 - 1.0; p.y = -p.y;
      float m = 0.0; vec3 c = vColor; float shade = 0.82 + 0.28 * (p.y * 0.6 - p.x * 0.4);
      int t = int(vType + 0.5);
      if (t == 0) {                                   // glass ball with a cap
        float r2 = dot(p, p); m = 1.0 - smoothstep(0.78, 0.86, r2);
        vec3 n = vec3(p, sqrt(max(1.0 - r2, 0.0)));
        float diff = 0.3 + 0.7 * max(dot(n, normalize(vec3(-0.45, 0.55, 0.75))), 0.0);
        float spec = pow(max(dot(n, normalize(vec3(-0.3, 0.45, 1.0))), 0.0), 30.0);
        c = vColor * diff + spec * 0.95;
        float cap = step(abs(p.x), 0.18) * step(0.84, p.y) * step(p.y, 1.0); c = mix(c, vec3(0.85, 0.75, 0.45), cap); m = max(m, cap);
      } else if (t == 1) {                            // gold five-point star
        float a = atan(p.y, p.x) - 1.5708, r = length(p);
        float rs = 0.4 + 0.52 * pow(abs(cos(2.5 * a)), 3.0);
        m = 1.0 - smoothstep(rs - 0.05, rs + 0.02, r);
        c = vec3(1.0, 0.8, 0.32) * (0.75 + 0.45 * (1.0 - r)) * shade + vec3(1.0, 0.95, 0.8) * 0.35 * smoothstep(0.35, 0.0, r);
      } else if (t == 2) {                            // candy cane with red/white stripes
        float d = seg(p, vec2(0.18, -0.9), vec2(0.18, 0.3));
        vec2 q = p - vec2(-0.12, 0.3); float ad = abs(length(q) - 0.3); if (q.y < 0.0 && q.x < 0.0) ad = 1.0;
        d = min(d, max(ad, -q.y * 10.0 + 0.0 * ad));
        m = 1.0 - smoothstep(0.1, 0.14, d);
        float stripe = step(0.5, fract((p.x + p.y) * 2.6));
        c = mix(vec3(0.95, 0.95, 0.95), vec3(0.88, 0.1, 0.14), stripe) * shade;
      } else if (t == 3) {                            // golden bell
        float y = p.y; float w = mix(0.66, 0.2, smoothstep(-0.55, 0.45, y)) + 0.06 * smoothstep(-0.4, -0.6, y);
        float body = step(abs(p.x), w) * step(-0.6, y) * step(y, 0.52);
        float clap = 1.0 - smoothstep(0.1, 0.14, length(p - vec2(0.0, -0.72)));
        float loop = 1.0 - smoothstep(0.03, 0.06, abs(length(p - vec2(0.0, 0.66)) - 0.12));
        m = max(max(body, clap), loop);
        c = vec3(1.0, 0.78, 0.3) * (0.6 + 0.6 * (1.0 - abs(p.x) / max(w, 0.1))) * shade + vec3(1.0) * 0.4 * pow(max(0.0, 1.0 - abs(p.x + 0.25) * 4.0), 3.0) * body;
      } else if (t == 4) {                            // present with ribbon and bow
        float box = step(abs(p.x), 0.62) * step(-0.75, p.y) * step(p.y, 0.3);
        float lid = step(abs(p.x), 0.7) * step(0.3, p.y) * step(p.y, 0.48);
        float bow = max(1.0 - smoothstep(0.13, 0.17, length(p - vec2(-0.17, 0.62))), 1.0 - smoothstep(0.13, 0.17, length(p - vec2(0.17, 0.62))));
        m = max(max(box, lid), bow);
        float rib = max(step(abs(p.x), 0.1) * step(p.y, 0.48), step(abs(p.y - 0.39), 0.05) * lid);
        c = mix(vColor * (lid > 0.5 ? 1.12 : 0.92), vec3(1.0, 0.86, 0.45), max(rib, bow)) * shade;
      } else {                                        // snowflake
        float r = length(p), a = atan(p.y, p.x);
        float sct = mod(a + 0.5236, 1.0472) - 0.5236; vec2 q = r * vec2(cos(sct), sin(sct));
        float d = seg(q, vec2(0.0), vec2(0.85, 0.0));
        d = min(d, seg(q, vec2(0.5, 0.0), vec2(0.72, 0.18))); d = min(d, seg(q, vec2(0.5, 0.0), vec2(0.72, -0.18)));
        m = 1.0 - smoothstep(0.05, 0.09, d);
        c = vec3(0.92, 0.96, 1.0) * (0.9 + 0.2 * sin(uTime * 2.0 + vColor.r * 30.0));
      }
      if (m < 0.01) discard;
      gl_FragColor = vec4(c, m * uOrn);
    }`,
}));
ornaments.frustumCulled = false;
group.add(ornaments);

// star flare: a soft glow + light rays on the top star (like a lens sparkle)
const flareGeo = new THREE.BufferGeometry();
flareGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, Y0 + H + 0.7, 0]), 3));
const flare = new THREE.Points(flareGeo, new THREE.ShaderMaterial({
  uniforms: ornU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `uniform float uScale, uPR, uFlare; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = min(22.0 * (0.8 + 0.35 * min(uFlare, 3.0)) * uScale * uPR / -mv.z, 700.0); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uFlare, uTime;
    void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float d = length(p);
      float rays = exp(-abs(p.x) * 55.0) * exp(-abs(p.y) * 2.2) + exp(-abs(p.y) * 55.0) * exp(-abs(p.x) * 2.2);
      vec2 q = vec2(p.x + p.y, p.x - p.y) * 0.7071;
      rays += 0.45 * (exp(-abs(q.x) * 70.0) * exp(-abs(q.y) * 4.0) + exp(-abs(q.y) * 70.0) * exp(-abs(q.x) * 4.0));
      float glow = exp(-d * 6.0) * 0.7;
      float a = (rays + glow) * smoothstep(1.0, 0.6, d) * uFlare * (0.85 + 0.15 * sin(uTime * 2.6));
      gl_FragColor = vec4(vec3(1.0, 0.97, 0.9) * a, a); }`,
}));
flare.frustumCulled = false;
group.add(flare);

// ---------- sparks: comet trail, falling sparkler bits, star burst, fireworks ----------
const FXN = isMobile ? 1000 : 1600;
const fxP = new Float32Array(FXN * 3), fxV = new Float32Array(FXN * 3), fxC = new Float32Array(FXN * 3), fxA = new Float32Array(FXN), fxS = new Float32Array(FXN);
const fxLife = new Float32Array(FXN), fxMax = new Float32Array(FXN), fxS0 = new Float32Array(FXN), fxG = new Float32Array(FXN);
let fxHead = 0;
const fxGeo = new THREE.BufferGeometry();
fxGeo.setAttribute('position', new THREE.BufferAttribute(fxP, 3).setUsage(THREE.DynamicDrawUsage));
fxGeo.setAttribute('color', new THREE.BufferAttribute(fxC, 3).setUsage(THREE.DynamicDrawUsage));
fxGeo.setAttribute('aAlpha', new THREE.BufferAttribute(fxA, 1).setUsage(THREE.DynamicDrawUsage));
fxGeo.setAttribute('aSize', new THREE.BufferAttribute(fxS, 1).setUsage(THREE.DynamicDrawUsage));
const fx = new THREE.Points(fxGeo, new THREE.ShaderMaterial({
  uniforms: { uScale: uniforms.uScale, uPR: uniforms.uPR }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec3 color; attribute float aAlpha, aSize; uniform float uScale, uPR; varying vec3 vC; varying float vA;
    void main(){ vC = color; vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aAlpha > 0.0 ? min(aSize * uScale * uPR / -mv.z, 48.0 * uPR) : 0.0; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vC; varying float vA;
    void main(){ float d = length(gl_PointCoord - 0.5); float a = 1.0 - smoothstep(0.0, 0.5, d); a = a * a;
      vec3 c = vC + vec3(1.0) * smoothstep(0.18, 0.0, d) * 0.8; gl_FragColor = vec4(c, a * vA); }`,
}));
fx.frustumCulled = false;
scene.add(fx);
function emit(x, y, z, vx, vy, vz, life, size, r, g, b, grav = 0) {
  const i = fxHead, o = i * 3; fxHead = (fxHead + 1) % FXN;
  fxP[o] = x; fxP[o + 1] = y; fxP[o + 2] = z; fxV[o] = vx; fxV[o + 1] = vy; fxV[o + 2] = vz;
  fxC[o] = r; fxC[o + 1] = g; fxC[o + 2] = b; fxLife[i] = fxMax[i] = life; fxS0[i] = size; fxG[i] = grav;
}
function fxTick(dt) {
  const drag = Math.exp(-dt * 1.6);
  for (let i = 0; i < FXN; i++) {
    const o = i * 3;
    if (fxLife[i] <= 0) { fxA[i] = 0; continue; }
    fxLife[i] -= dt;
    fxV[o] *= drag; fxV[o + 1] = fxV[o + 1] * drag - fxG[i] * dt; fxV[o + 2] *= drag;
    fxP[o] += fxV[o] * dt; fxP[o + 1] += fxV[o + 1] * dt; fxP[o + 2] += fxV[o + 2] * dt;
    const a = Math.max(0, fxLife[i] / fxMax[i]);
    fxA[i] = Math.pow(a, 1.3); fxS[i] = fxS0[i] * (0.35 + 0.65 * a);
  }
  fxGeo.attributes.position.needsUpdate = true; fxGeo.attributes.aAlpha.needsUpdate = true;
  fxGeo.attributes.aSize.needsUpdate = true; fxGeo.attributes.color.needsUpdate = true;
}
function toWorld(x, y, z, out) { const c = Math.cos(rotY), s2 = Math.sin(rotY); out[0] = x * c + z * s2; out[1] = y; out[2] = -x * s2 + z * c; return out; }
let cometLast = null, burstDone = false, fwNext = 0;
const FW_T = [9.0, 10.1, 11.4, 12.6];
const cTmp = [0, 0, 0], cHead = [0, 0, 0];
function cometTick(el, dt) {
  let have = false;
  if (el >= COMET_IN[0] && el < COMET_IN[1]) {                      // fly in from the upper-left sky, swooping down to the base
    const s1 = (el - COMET_IN[0]) / (COMET_IN[1] - COMET_IN[0]), e = s1 * s1 * (3 - 2 * s1);
    ribbonPoint(0, cTmp, 0); toWorld(cTmp[0], cTmp[1], cTmp[2], cTmp);
    const S = [-visW * 0.75, 15, -12], C = [-4, 15, 9], q = 1 - e;
    for (let k = 0; k < 3; k++) cHead[k] = q * q * S[k] + 2 * q * e * C[k] + e * e * cTmp[k];
    have = true;
  } else if (el >= COMET_UP[0] && el < COMET_UP[1]) {               // spiral up, drawing the light ribbon
    const u = (el - COMET_UP[0]) / (COMET_UP[1] - COMET_UP[0]);
    ribbonPoint(u, cTmp, 0); toWorld(cTmp[0], cTmp[1], cTmp[2], cHead); have = true;
  }
  if (have) {
    const L = cometLast || cHead.slice();
    const dist = Math.hypot(cHead[0] - L[0], cHead[1] - L[1], cHead[2] - L[2]), n = Math.min(16, Math.max(1, Math.ceil(dist / 0.1)));
    for (let k = 1; k <= n; k++) {
      const f = k / n, x = L[0] + (cHead[0] - L[0]) * f, y = L[1] + (cHead[1] - L[1]) * f, z = L[2] + (cHead[2] - L[2]) * f;
      emit(x, y, z, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5, 0.45 + rand() * 0.5, 1.5 + rand() * 1.2, 1, 0.88, 0.62);
    }
    if (rand() < 0.7) emit(cHead[0], cHead[1], cHead[2], (rand() - 0.5) * 3, rand() * 1.5, (rand() - 0.5) * 3, 0.9 + rand() * 0.6, 1.1, 1, 0.78, 0.35, 5); // sparkler bits falling
    emit(cHead[0], cHead[1], cHead[2], 0, 0, 0, 0.06, 7.5, 1, 1, 1);                // bright head
    cometLast = cHead.slice();
  }
  if (!burstDone && el >= COMET_UP[1]) {                             // burst into the star at the top
    burstDone = true; flareFlash = 2.4;
    const sy = Y0 + H + 0.7;
    for (let k = 0; k < 220; k++) {
      const a = rand() * Math.PI * 2, u = rand() * 2 - 1, sp = 3 + rand() * 6, sq = Math.sqrt(1 - u * u);
      emit(0, sy, 0, Math.cos(a) * sq * sp, u * sp, Math.sin(a) * sq * sp, 0.9 + rand() * 0.9, 1.4 + rand(), 1, 0.92, 0.7, 2.5);
    }
  }
  while (fwNext < FW_T.length && el >= FW_T[fwNext]) {               // a few fireworks in the sky
    const side = fwNext % 2 ? 1 : -1, cx = side * (visW * 0.28 + rand() * visW * 0.1), cy = 5 + rand() * 6, cz = -8 - rand() * 6;
    const pal = [[1, 0.45, 0.55], [0.55, 0.8, 1], [1, 0.85, 0.4], [0.6, 1, 0.75]][fwNext % 4];
    for (let k = 0; k < 150; k++) {
      const a = rand() * Math.PI * 2, u = rand() * 2 - 1, sp = 5 + rand() * 2.5, sq = Math.sqrt(1 - u * u);
      emit(cx, cy, cz, Math.cos(a) * sq * sp, u * sp, Math.sin(a) * sq * sp, 1.3 + rand() * 0.7, 1.6 + rand() * 0.8, pal[0], pal[1], pal[2], 2.2);
    }
    fwNext++;
  }
}

// ---------- shapes ----------
const rand = Math.random;
function ribbonPoint(u, out, o) {
  const turns = 5.5, y = Y0 + 0.3 + u * (H - 1.4), t = (y - Y0) / H;
  const r = R * (1 - t) * 1.06 + 0.35, a = u * turns * Math.PI * 2;
  out[o] = Math.cos(a) * r; out[o + 1] = y; out[o + 2] = Math.sin(a) * r;
}
function starPoint(out, o) {
  const a = rand() * Math.PI * 2, k = 5, seg = (a / (Math.PI * 2)) * k * 2;
  const s = seg % 1, odd = Math.floor(seg) % 2;
  const ro = 1.0, ri = 0.42, edge = odd ? ri + (ro - ri) * s : ro - (ro - ri) * s;
  const r = edge * Math.sqrt(rand());
  out[o] = Math.sin(a) * r; out[o + 1] = Y0 + H + 0.7 + Math.cos(a) * r; out[o + 2] = (rand() - 0.5) * 0.15;
}
function setTree() {
  for (let i = 0; i < N; i++) {
    const o = i * 3, rl = role[i];
    bb[i] = rl === 2 ? 1 : 0;
    if (rl === 0 || rl === 4) {
      const t = 1 - Math.sqrt(rand());
      const tiers = 7, fr = (t * tiers) % 1;
      const rmax = R * (1 - t) * (0.72 + 0.36 * fr);
      const r = rl === 4 ? rmax * 0.97 : rmax * Math.pow(rand(), 0.35);
      const a = rand() * Math.PI * 2;
      tgt[o] = Math.cos(a) * r; tgt[o + 1] = Y0 + t * H + (rand() - 0.5) * 0.25; tgt[o + 2] = Math.sin(a) * r;
    } else if (rl === 1) {
      ribbonPoint(ribU[i], tgt, o);
    } else if (rl === 2) {
      starPoint(tgt, o);
    } else {
      const band = (rand() * 3) | 0, r = [7.0, 8.7, 10.4][band] + (rand() - 0.5) * (0.08 + band * 0.05), a = rand() * Math.PI * 2;
      tgt[o] = Math.cos(a) * r; tgt[o + 1] = Y0 - 0.3 + (rand() - 0.5) * 0.15; tgt[o + 2] = Math.sin(a) * r;
    }
  }
}
function setDust() {
  for (let i = 0; i < N; i++) {
    const o = i * 3, a = rand() * Math.PI * 2, r = 1.5 + Math.pow(rand(), 0.7) * 11.5;
    tgt[o] = Math.cos(a) * r; tgt[o + 1] = Y0 - 0.2 + (rand() - 0.5) * (1.4 - r * 0.07); tgt[o + 2] = Math.sin(a) * r; bb[i] = 0;
  }
}
function setScatter() {
  for (let i = 0; i < N; i++) {
    const o = i * 3, u = rand() * 2 - 1, a = rand() * Math.PI * 2, s = Math.sqrt(1 - u * u), r = 9 + Math.pow(rand(), 0.6) * 22;
    tgt[o] = s * Math.cos(a) * r; tgt[o + 1] = 1 + u * r * 0.65; tgt[o + 2] = s * Math.sin(a) * r * 0.8; bb[i] = 0;
  }
}
function setHeart() {
  const sc = Math.min(0.5, visW * 0.8 / 34);
  for (let i = 0; i < N; i++) {
    const o = i * 3;
    if (i < N * 0.86) {
      const t = rand() * Math.PI * 2, s = Math.pow(rand(), 0.4);
      const x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      tgt[o] = x * s * sc; tgt[o + 1] = 1.5 + y * s * sc; tgt[o + 2] = (rand() - 0.5) * (1 - s) * 4;
    } else {
      const a = rand() * Math.PI * 2, r = 11 + rand() * 6;
      tgt[o] = Math.cos(a) * r; tgt[o + 1] = 1.5 + Math.sin(a) * r * 0.8; tgt[o + 2] = (rand() - 0.5) * 3;
    }
    bb[i] = 1;
  }
}
function textSamples(text) {
  const W = 1200, Hh = 420, c = document.createElement('canvas');
  c.width = W; c.height = Hh;
  const g = c.getContext('2d');
  let fs = 300;
  const font = (s) => `bold ${s}px -apple-system, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`;
  g.font = font(fs);
  let lines = [text];
  if (g.measureText(text).width > W * 1.6 && text.includes(' ')) {        // long name with a space -> two lines
    const mid = text.length / 2; let best = -1;
    for (let i = 0; i < text.length; i++) if (text[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    lines = [text.slice(0, best), text.slice(best + 1)];
  }
  const w = Math.max(...lines.map((l) => g.measureText(l).width));
  fs = Math.min(fs * (lines.length > 1 ? 0.5 : 1), Math.floor(fs * W * 0.92 / w));
  g.font = font(fs); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, W / 2, Hh / 2 + (i - (lines.length - 1) / 2) * fs * 1.15));
  const data = g.getImageData(0, 0, W, Hh).data, pts = [];
  for (let y = 0; y < Hh; y += 3) for (let x = 0; x < W; x += 3) if (data[(y * W + x) * 4 + 3] > 128) pts.push(x, y);
  return { pts, W, Hh, fs };
}
function setName() {
  const text = TO || 'Merry Xmas';
  const { pts, W, Hh } = textSamples(text);
  const n = pts.length / 2;
  const worldW = Math.min(20, visW * 0.86), sc = worldW / W;
  for (let i = 0; i < N; i++) {
    const o = i * 3;
    if (n && i < N * 0.72) {
      const k = ((rand() * n) | 0) * 2;
      tgt[o] = (pts[k] - W / 2) * sc + (rand() - 0.5) * 0.04;
      tgt[o + 1] = 2 + (Hh / 2 - pts[k + 1]) * sc + (rand() - 0.5) * 0.04;
      tgt[o + 2] = (rand() - 0.5) * 0.2;
    } else {
      const a = rand() * Math.PI * 2, r = worldW * 0.55 + rand() * 6;
      tgt[o] = Math.cos(a) * r; tgt[o + 1] = 2 + Math.sin(a) * r * 0.45; tgt[o + 2] = (rand() - 0.5) * 4;
    }
    bb[i] = 1;
  }
}
const SHAPES = { tree: setTree, dust: setDust, scatter: setScatter, heart: setHeart, name: setName };
let shape = 'dust', shapeT = 0, building = false;
const COMET_IN = [0.2, 2.3], COMET_UP = [2.3, 8.0]; // a shooting star flies in, then spirals up drawing the light ribbon; at the top it bursts into the star
const spawned = new Uint8Array(N);
function setShape(s, build = false) {
  if (!SHAPES[s]) return;
  shape = s; shapeT = clock; building = build;
  if (build) { cometLast = null; burstDone = false; fwNext = 0; }
  SHAPES[s]();
  for (let i = 0; i < N; i++) {
    via[i] = 0;
    if (false) {
      const u = rand();
      via[i] = 1; viaY[i] = Y0 + u * (H + 0.6); delay[i] = 0.2 + u * 3.2; viaEnd[i] = 4.6 + u * 2.6 + rand() * 0.6;
      continue;
    }
    spawned[i] = 0;
    delay[i] = build ? (role[i] === 3 ? rand() * 1.5 : role[i] === 2 ? COMET_UP[1] + rand() * 0.15 : role[i] === 1 ? COMET_UP[0] + ribU[i] * (COMET_UP[1] - COMET_UP[0]) : COMET_UP[0] + 0.3 + Math.max(0, (tgt[i * 3 + 1] - Y0) / H) * 5.6 + rand() * 0.9)
      : rand() * (s === 'scatter' ? 0.15 : 0.45);
  }
  updateBar();
}

// ---------- colours ----------
function applyTheme(key, instant = false) {
  themeKey = key;
  const th = THEMES[key];
  for (let i = 0; i < N; i++) {
    const o = i * 3, rl = role[i];
    let c, b = 1;
    if (rl === 0) { const m = Math.pow(rnd[i], 4); c = th.body.map((v, j) => v + (th.body2[j] - v) * m); b = 0.56 + 0.4 * rnd[i]; }
    else if (rl === 4) { c = th.orn[ornK[i]]; b = 1; }
    else if (rl === 1) { c = th.ribbon; b = 0.95; }
    else if (rl === 2) { c = th.star; b = 1; }
    else { c = th.body.map((v, j) => v * 0.6 + th.body2[j] * 0.4); b = 0.35 + 0.4 * rnd[i]; }
    colT[o] = c[0] * b; colT[o + 1] = c[1] * b; colT[o + 2] = c[2] * b;
  }
  const giftCols = [[0.85, 0.15, 0.2], [0.15, 0.45, 0.85], [0.2, 0.6, 0.35], th.orn[0]];
  for (let i = 0; i < ORN; i++) {
    const c = ornType[i] === 4 ? giftCols[(i - ON_TREE) % giftCols.length] : th.orn[ballK[i]];
    ornCol[i * 3] = c[0]; ornCol[i * 3 + 1] = c[1]; ornCol[i * 3 + 2] = c[2];
  }
  ornGeo.attributes.color.needsUpdate = true;
  if (instant) col.set(colT);
  colorT = 1.4;
  aurU.c1.value.setRGB(...th.aurora[0]); aurU.c2.value.setRGB(...th.aurora[1]);
  document.documentElement.style.setProperty('--glow', th.glow);
  document.querySelectorAll('#mThemes .chip').forEach((el) => el.classList.toggle('on', el.dataset.k === key));
}
let colorT = 0;

// ---------- background: one painted sky (soft aurora, stars, far mountains, pine row, icy lake) ----------
const aurU = { uTime: uniforms.uTime, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } };
aurU.uAspect = { value: innerWidth / innerHeight };
const aurora = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: aurU, depthWrite: false, depthTest: false,
  // full-screen quad; map the screen onto the same 'painted backdrop' coordinates as before (a 170x120 board 99 units away)
  vertexShader: 'uniform float uAspect; varying vec2 vUv; void main(){ vec2 s = position.xy * 0.5 + 0.5; vUv = vec2(0.5 + (s.x - 0.5) * 82.0 * uAspect / 170.0, 0.525 + (s.y - 0.5) * 82.0 / 120.0); gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    precision highp float;
    varying vec2 vUv; uniform float uTime; uniform vec3 c1, c2;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ return 0.55*n(p) + 0.3*n(p*2.03+7.1) + 0.15*n(p*4.01+3.3); }
    const float HZ = 0.42;                       // horizon
    vec3 aur(vec2 uv){                           // soft, smooth curtains (no harsh streaks)
      float t = uTime * 0.05; vec3 acc = vec3(0.0);
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float c = 0.70 + fi * 0.055 + 0.06 * sin(uv.x * 4.0 + t * 2.0 + fi * 2.1) + 0.05 * (fbm(vec2(uv.x * 2.2 + fi * 3.0, t)) - 0.5);
        float w = 0.045 + 0.02 * fi;
        float e1 = (uv.y - c) / w; float band = exp(-e1 * e1);
        float e2 = (uv.y - c - 0.06) / 0.11; band += 0.6 * exp(-e2 * e2) * step(c, uv.y) * (0.55 + 0.45 * n(vec2(uv.x * 14.0 + fi * 5.0, t * 1.5)));
        float fade = 0.25 + 0.75 * smoothstep(0.25, 0.75, fbm(vec2(uv.x * 1.6 - t * 0.7, fi * 4.0)));
        acc += mix(c1, c2, clamp(uv.x * 1.4 - 0.2 + fi * 0.18, 0.0, 1.0)) * band * fade * (1.0 - 0.22 * fi);
      }
      return acc;
    }
    void main(){
      vec2 uv = vUv; float y = uv.y;
      float hz = HZ + 0.007 * sin(uv.x * 6.0 + 0.7) + 0.012 * (fbm(vec2(uv.x * 4.0, 2.2)) - 0.5);   // gently curving shoreline
      vec3 col;
      if (y > hz) {
        col = mix(vec3(0.12, 0.17, 0.32), vec3(0.02, 0.035, 0.09), smoothstep(HZ, 0.85, y));   // night sky, lighter at the horizon
        col += aur(uv) * 0.62;
        vec2 g = uv * vec2(300.0, 210.0); vec2 id = floor(g); float r = h(id);                // stars
        if (false && r > 0.982) { float s = smoothstep(0.12, 0.0, length(fract(g) - 0.5)) * (0.55 + 0.45 * sin(uTime * 2.0 + r * 90.0));
          col += vec3(0.9, 0.93, 1.0) * s * 0.9 * smoothstep(HZ + 0.06, 0.62, y); }
        float m1 = HZ + 0.03 + 0.11 * pow(fbm(vec2(uv.x * 4.0, 1.3)), 1.6) + 0.02 * abs(sin(uv.x * 13.0 + 1.0));   // far snowy mountains
        if (y < m1) {
          float k = (m1 - y) / (m1 - HZ);
          col = mix(vec3(0.16, 0.22, 0.38), vec3(0.08, 0.11, 0.22), k);
          col += vec3(0.55, 0.65, 0.95) * 0.16 * smoothstep(0.014, 0.0, m1 - y);              // snow on the ridge
          col += aur(vec2(uv.x, 0.72)) * 0.06;
        }
        float m2 = hz + 0.01 + 0.016 * fbm(vec2(uv.x * 7.0, 5.7));                           // near hill + pine trees
        float cw = 0.0085, cx = floor(uv.x / cw), lx = (fract(uv.x / cw) - 0.5) * cw;
        float th = (0.02 + 0.04 * h(vec2(cx, 3.0))) * step(0.35, h(vec2(cx, 9.0)));
        float top = m2 + th, dy = top - y;
        float tier = 0.6 + 0.4 * fract(dy / max(th, 1e-4) * 4.0);
        bool tree = th > 0.0 && dy > 0.0 && abs(lx) < dy * 0.13 * tier;
        if (y < m2 || tree) col = mix(vec3(0.03, 0.05, 0.1), vec3(0.06, 0.09, 0.18), smoothstep(hz, top + 0.02, y));
        col += vec3(0.35, 0.45, 0.75) * 0.07 * exp(-(y - hz) * 45.0);                                    // low mist over the shore
      } else {                                                                                  // icy lake: dark, with the aurora mirrored
        float d = hz - y;
        col = mix(vec3(0.08, 0.12, 0.24), vec3(0.02, 0.03, 0.07), smoothstep(0.0, 0.38, d));
        vec2 ruv = vec2(uv.x + 0.004 * sin(y * 170.0 + uTime * 1.1), HZ + d * 1.25 + 0.25);
        col += aur(ruv) * 0.3 * (1.0 - smoothstep(0.0, 0.3, d));
        col += vec3(0.3, 0.42, 0.75) * 0.12 * exp(-d * 70.0);                                   // glow along the shoreline
        float snow = 1.0 - smoothstep(0.004, 0.016 + 0.01 * n(vec2(uv.x * 30.0, 1.0)), d);         // snowy bank along the shore
        col = mix(col, vec3(0.5, 0.58, 0.78), snow * 0.55);
        col += 0.02 * (n(vec2(uv.x * 9.0, y * 260.0)) - 0.5) * (1.0 - smoothstep(0.0, 0.35, d));    // faint streaks in the ice
        col += vec3(0.18, 0.24, 0.42) * 0.25 * smoothstep(0.25, 0.42, d) * (0.6 + 0.4 * fbm(uv * vec2(3.0, 8.0)));  // snowy foreground
      }
      gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)), 1.0);   // colours above are picked in screen (sRGB) space
    }`,
}));
// the sky is soft, so it's drawn at half resolution into a texture and used as the background (it was the biggest GPU cost)
aurora.frustumCulled = false;
const skyScene = new THREE.Scene(); skyScene.add(aurora);
const skyCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
skyRT = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false });
scene.background = skyRT.texture;
resizeSky();

function makeLayer(count, place, sizeFn, bright) {
  const p = new Float32Array(count * 3), c = new Float32Array(count * 3), s = new Float32Array(count), ph = new Float32Array(count);
  for (let i = 0; i < count; i++) { place(p, i * 3); const b = bright(); c[i * 3] = b; c[i * 3 + 1] = b; c[i * 3 + 2] = b * 1.05; s[i] = sizeFn(); ph[i] = rand(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(s, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.Points(g, pMat); m.frustumCulled = false; scene.add(m); return p;
}
// crisp stars as their own layer (painting them into the half-resolution sky made them blurry squares)
makeLayer(isMobile ? 500 : 800, (p, o) => { p[o] = (rand() - 0.5) * 260; p[o + 1] = -3 + Math.pow(rand(), 0.8) * 70; p[o + 2] = -95 - rand() * 20; },
  () => 1.6 + rand() * 2.6, () => 0.25 + Math.pow(rand(), 3) * 0.75);
const SNOW = isMobile ? 350 : 600;
const snow = makeLayer(SNOW, (p, o) => { p[o] = (rand() - 0.5) * 50; p[o + 1] = -12 + rand() * 32; p[o + 2] = (rand() - 0.5) * 30; },
  () => 0.9 + rand() * 1.1, () => 0.35 + rand() * 0.4);
const snowGeo = scene.children[scene.children.length - 1].geometry;

// ---------- code panel ----------
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function hl(line) {
  const ci = line.indexOf('//');
  const code = ci >= 0 ? line.slice(0, ci) : line, cm = ci >= 0 ? line.slice(ci) : '';
  let h = esc(code)
    .replace(/(['`][^'`]*['`]?)/g, '<span class="s">$1</span>')
    .replace(/\b(const|await|new|on)\b/g, '<span class="k">$1</span>')
    .replace(/\b([a-zA-Z]+)(?=\()/g, '<span class="f">$1</span>');
  return h + (cm ? `<span class="c">${esc(cm)}</span>` : '');
}
// The panel streams this page's REAL source code (fetched from js/main.js + js/hands.js), fast, like a terminal.
const nameInCode = TO || T('codeYou');
let CODE = [
  `// christmas.js — ${T('codeTitle')(nameInCode)}`,
  `const tree = new Tree({ stars: ${N} });`,
  `await dust.gather();        // ${T('codeGather')}`,
  `tree.wrap(light.spiral(5)); // ${T('codeWrap')}`,
];
const CODE_END = [
  ``,
  `on('${T('codeOpen')}', () => tree.scatter());`,
  `on('${T('codeFist')}',   () => tree.gather());`,
  `on('${T('codeHeart')}',   () => heart('${nameInCode}'));`,
  `write('TO ${nameInCode}');  // 🎄 done`,
];
const codeReady = Promise.all(['js/main.js', 'js/hands.js'].map((u) => fetch(u).then((r) => (r.ok ? r.text() : '')).catch(() => '')))
  .then(([a, b]) => {
    const body = (a + '\n' + b).split('\n').filter((l) => !/^\s*$/.test(l) || Math.random() < 0.3).map((l) => l.replace(/\t/g, '  ').slice(0, 90));
    CODE = CODE.concat(body.length > 20 ? body : [], CODE_END);
  }).finally(() => { codeLoaded = true; });
let codeOffset = 0;
let codeLoaded = false, codeOn = false, codeLine = 0, codeCol = 0, codeBudget = 0, codeDone = false, curEl = null;
const CODE_KEEP = 60;
function newCodeLine() {
  const el = document.createElement('div');
  el.className = 'cl';
  $('codeBody').appendChild(el);
  codeOffset += el.offsetHeight || 19.2;
  while ($('codeBody').children.length > CODE_KEEP) $('codeBody').firstChild.remove();
  return el;
}
let codeShownOffset = -1;
function codeTick(dt) {
  codeOffset *= Math.exp(-dt * 7);
  codeType(dt);
  // apply the glide AFTER adding new lines in this same frame, so a new line never shows one frame early (that was the flicker)
  const o = codeOffset < 0.3 ? 0 : Math.round(codeOffset * 2) / 2;
  if (o !== codeShownOffset) { codeShownOffset = o; $('codeBody').style.transform = o ? `translateY(${o}px)` : ''; }
}
function codeType(dt) {
  if (!codeOn || codeDone) return;
  // speed: quick burst while the tree forms, then a steady fast stream
  codeBudget += dt * (clock - shapeT < 16 ? 300 : 220);
  while (codeBudget > 0 && !codeDone) {
    if (!curEl) { curEl = newCodeLine(); codeCol = 0; }
    if (codeLine >= CODE.length) { codeBudget = 0; return; }
    const line = CODE[codeLine] ?? '';
    const take = Math.min(line.length - codeCol, Math.ceil(codeBudget));
    codeCol += take; codeBudget -= Math.max(take, 1);
    curEl.innerHTML = `<span class="ln">${codeLine + 1}</span>${hl(line.slice(0, codeCol))}`;
    if (codeCol >= line.length) {
      codeLine++; curEl = null;
      if (codeLine >= CODE.length) { if (codeLoaded) codeDone = true; else { codeLine = CODE.length; codeBudget = 0; return; } }
    }
  }
}
function renderCode() { $('codeBody').innerHTML = ''; }

// ---------- greeting + letter ----------
function showGreeting() {
  $('toLine').textContent = TO ? `TO  ${TO}` : '';
  { const L = [...TO].reduce((a, ch) => a + (/[\x00-\xff]/.test(ch) ? 0.55 : 1), 0); $('toLine').style.fontSize = L > 9 ? `${Math.max(0.55, 9 / L)}em` : ''; }
  $('greet').classList.remove('hidden');
  requestAnimationFrame(() => $('greet').classList.add('show'));
}
let letterText = '', letterChars = 0, letterOn = false;
function startLetter() {
  letterText = (MSG || T('defaultMsg')) + (FROM ? `\n—— ${FROM}` : '');
  $('letter').classList.remove('hidden');
  document.body.classList.add('has-letter');
  letterOn = true; letterChars = 0;
}

// ---------- UI ----------
let toastTimer;
function toast(msg, ms = 2600) {
  const t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), ms);
}
let hintKey = '';
function hint(key) { hintKey = key; const h = $('hint'); h.textContent = T(key); h.classList.remove('hidden'); }
function updateBar() {
  document.querySelectorAll('#bar button').forEach((b) => {
    const a = b.dataset.act;
    b.classList.toggle('on', (a === 'scatter' && shape === 'scatter') || (a === 'name' && shape === 'name') || (a === 'heart' && shape === 'heart') || (a === 'hand' && !!hands));
  });
  const sb = document.querySelector('#bar [data-act=scatter]');
  if (sb) sb.innerHTML = shape === 'scatter' ? `<span class="ic">🎄</span><span class="lb">${T('bGather')}</span>` : `<span class="ic">✨</span><span class="lb">${T('bScatter')}</span>`;
}
const nextTheme = () => applyTheme(THEME_KEYS[(THEME_KEYS.indexOf(themeKey) + 1) % THEME_KEYS.length]);
const toggle = (s) => setShape(shape === s ? 'tree' : s);
$('bar').addEventListener('click', (e) => {
  const a = e.target.closest('button')?.dataset.act; if (!a) return;
  if (a === 'theme') nextTheme();
  else if (a === 'scatter') toggle('scatter');
  else if (a === 'name') toggle('name');
  else if (a === 'heart') toggle('heart');
  else if (a === 'hand') startHands();
  else if (a === 'make') location.href = location.pathname + (gift && !params.has('pv') ? '?rm=1' : '');
});

// drag to rotate, tap to scatter / gather
let rotY = 0, spin = 0, drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, x0: e.clientX, y0: e.clientY, t: performance.now() }; });
addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; spin = dx * 0.006; rotY += spin; });
addEventListener('pointerup', (e) => {
  if (!drag) return;
  const moved = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0), dt = performance.now() - drag.t;
  drag = null;
  if (moved < 10 && dt < 350 && started && !makerOpen) toggle('scatter');
});

// ---------- hands ----------
let hands = null, lastPose = '', lastSeq = -1, fp = null, fingerW = 0, fingerVel = 0;
const poseLabel = (p) => T('pose')[p] || T('pose').mid;
$('handCta').addEventListener('click', () => startHands());
async function startHands() {
  $('handCta').classList.add('hidden');
  if (hands) { hands.stop(); hands = null; $('cam').classList.add('hidden'); updateBar(); return; }
  if (isWeChat) toast(T('wechatCam'), 4200);
  if (!navigator.mediaDevices?.getUserMedia) { toast(T('noCam')); return; }
  $('cam').classList.remove('hidden'); $('camLabel').textContent = T('camLoading');
  try {
    const { Hands } = await import('./hands.js?v=' + (window.__V || '1'));
    const h = new Hands($('camVideo'), $('camOverlay'));
    hands = h; updateBar();
    await h.start();
    lastPose = 'none'; $('camLabel').textContent = poseLabel('none'); track('xmas/camera');
    hint(isMobile ? 'hintHandsM' : 'hintHands'); $('hint').style.opacity = '1';
  } catch (err) {
    console.warn(err); hands?.stop?.(); hands = null; $('cam').classList.add('hidden'); updateBar();
    const name = err?.name || '';
    toast(T(name === 'NotAllowedError' || name === 'SecurityError' ? 'camDenied'
      : name === 'NotFoundError' || name === 'OverconstrainedError' ? 'camNotFound'
      : name === 'NotReadableError' ? 'camBusy' : 'camFail'), 4500);
  }
}
function handTick(dt) {
  if (!hands?.ready) return;
  const s = hands.state;
  const pose = s.heart ? 'heart' : s.present ? s.pose : 'none';
  if (pose !== lastPose) {
    lastPose = pose;
    $('camLabel').textContent = poseLabel(pose);
    if (pose === 'open' && shape !== 'scatter') setShape('scatter');
    else if (pose === 'fist' && shape !== 'tree') setShape('tree');
    else if (pose === 'pinch' && shape !== 'name') setShape('name');
    else if (pose === 'heart' && shape !== 'heart') setShape('heart');
  }
  // ☝️ draw circles with the index finger: the tree turns the same way, as fast as your finger
  if (pose === 'point' && s.seq !== lastSeq) {
    lastSeq = s.seq;
    if (!fp) fp = { cx: s.tipX, cy: s.tipY + 0.05, a: null, t: clock };
    fp.cx += (s.tipX - fp.cx) * 0.06; fp.cy += (s.tipY - fp.cy) * 0.06;
    const r = Math.hypot(s.tipX - fp.cx, s.tipY - fp.cy), a = Math.atan2(s.tipY - fp.cy, s.tipX - fp.cx);
    if (fp.a !== null && r > 0.012) {
      let da = a - fp.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      fingerW += (da / Math.max(0.016, clock - fp.t) - fingerW) * 0.3;
    }
    fp.a = a; fp.t = clock;
  } else if (pose !== 'point') { fp = null; fingerW *= Math.exp(-dt * 4); }
}

// ---------- language (中文 / EN) ----------
function renderChips() {
  const chips = $('mThemes');
  chips.innerHTML = THEME_KEYS.map((k) => `<button class="chip${k === themeKey ? ' on' : ''}" data-k="${k}"><i style="background:${THEMES[k].dot}"></i>${T('themes')[k]}</button>`).join('');
}
function applyLang() {
  document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : 'en';
  document.title = T('title');
  document.body.classList.toggle('lang-en', LANG === 'en');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = T(el.dataset.i18n); });
  $('mTo').placeholder = T('phTo'); $('mMsg').placeholder = T('phMsg'); $('mFrom').placeholder = T('phFrom');
  $('musicBtn').setAttribute('aria-label', T('music'));
  $('gateText').textContent = FROM ? T('gateFrom')(FROM) : T('gateSomeone');
  document.querySelectorAll('#langSw button').forEach((b) => b.classList.toggle('on', b.dataset.lang === LANG));
  if (makerOpen) renderChips();
  updateBar();
  if (hintKey) $('hint').textContent = T(hintKey);
  if (hands?.ready) $('camLabel').textContent = poseLabel(lastPose);
  if (letterOn && !MSG) {   // the default wish follows the language; a message someone wrote stays as they wrote it
    letterText = T('defaultMsg') + (FROM ? `\n—— ${FROM}` : '');
    letterChars = Math.min(letterChars, letterText.length);
    $('letter').textContent = letterText.slice(0, Math.floor(letterChars));
  }
}
$('langSw').addEventListener('click', (e) => {
  e.stopPropagation();
  const l = e.target.closest('button')?.dataset.lang;
  if (!l || l === LANG) return;
  LANG = l; saveLang(l); applyLang(); track('xmas/lang-' + l, true);
});
$('langSw').addEventListener('pointerdown', (e) => e.stopPropagation());

// ---------- maker ----------
let makerOpen = false;
function buildLink() {
  const t = clip($('mTo').value, 40);
  if (!t) { toast(T('needName')); $('mTo').focus(); return null; }
  const g = { t, c: themeKey };
  const m = clip($('mMsg').value, 300), f = clip($('mFrom').value, 30);
  if (m) g.m = m; if (f) g.f = f;
  return `${location.origin}${location.pathname}?g=${enc(g)}`;
}
function openMaker() {
  makerOpen = true;
  $('maker').classList.remove('hidden');
  const chips = $('mThemes');
  renderChips();
  chips.addEventListener('click', (e) => { const k = e.target.closest('.chip')?.dataset.k; if (k) applyTheme(k); });
  applyTheme(themeKey);
  $('mPreview').onclick = () => { const l = buildLink(); if (l) { track('xmas/preview', true); location.href = l + '&pv=1'; } };
  $('mMake').onclick = () => {
    const l = buildLink(); if (!l) return;
    $('mLink').value = l; $('mOut').classList.remove('hidden'); track('xmas/made', true);
  };
  $('mCopy').onclick = async () => {
    const l = $('mLink').value;
    try { await navigator.clipboard.writeText(l); } catch { $('mLink').select(); document.execCommand('copy'); }
    toast(T('copied')); track('xmas/copied', true);
  };
  // came back from the preview with "就这样，生成链接": refill the form and make the link right away
  if (params.get('mk')) {
    try {
      const g = dec(params.get('mk'));
      $('mTo').value = g.t || ''; $('mMsg').value = g.m || ''; $('mFrom').value = g.f || '';
      if (THEMES[g.c]) applyTheme(g.c);
      if (!params.has('edit')) $('mMake').onclick();
      setTimeout(() => $('mOut').scrollIntoView({ block: 'nearest' }), 50);
    } catch {}
  }
}
if (params.has('pv') && gift) {
  $('pvBar').classList.remove('hidden');
  $('pvEdit').onclick = () => { location.href = `${location.pathname}?mk=${params.get('g')}&edit=1`; };
  $('pvMake').onclick = () => { location.href = `${location.pathname}?mk=${params.get('g')}`; };
}

// ---------- flow ----------
let clock = 0, started = false;
const timers = [];
const at = (sec, fn) => timers.push({ t: clock + sec, fn });
// ---------- music: "Jingle Bells" by Kevin MacLeod (incompetech.com), CC BY 4.0 — credit shown in #musicCredit ----------
const music = new MusicBox();
function setMusicBtn() { $('musicBtn').textContent = music.on ? '🎵' : '🔇'; $('musicBtn').classList.toggle('off', !music.on); }
music.onchange = setMusicBtn;
function startMusic() { if (music.on || musicOff) return; if (music.start()) { $('musicBtn').classList.remove('hidden'); $('musicCredit').classList.remove('hidden'); setMusicBtn(); } }
let musicOff = false;
$('musicBtn').addEventListener('click', (e) => { e.stopPropagation(); const on = music.toggle(); musicOff = !on; setMusicBtn(); });
addEventListener('pointerdown', startMusic, { once: true });          // browsers only allow sound after the first tap
document.addEventListener('visibilitychange', () => (document.hidden ? music.suspend() : music.resume()));
addEventListener('pagehide', () => music.stop());

function begin() {
  if (started) return; started = true;
  $('gate').classList.add('hidden');
  startMusic();
  setShape('tree', true);
  codeOn = true;
  at(10.5, showGreeting);
  if (TO || AUTO) at(12, startLetter);
  if (!makerOpen) {
    at(13.5, () => { $('bar').classList.remove('hidden'); updateBar(); if (!AUTO && (HAND || !isMobile)) $('handCta').classList.remove('hidden');
      hint(isMobile ? 'hintTapM' : 'hintTap'); });
    at(26, () => $('hint').style.opacity = '0.35');
  }
  if (AUTO) {
    const loop = (b) => {
      at(b, () => setShape('scatter'));
      at(b + 2.5, () => setShape('tree'));
      at(b + 6, () => setShape('name'));
      at(b + 10, () => setShape('tree'));
      at(b + 13, () => nextTheme());
      at(b + 16, () => setShape('heart'));
      at(b + 20, () => { setShape('tree'); loop(7); });
    };
    loop(21);
  }
}

applyLang();
setDust();
pos.set(tgt);
applyTheme(themeKey, true);
fit();
renderCode();
if (AUTO) begin();
else if (gift && TO) {
  $('gate').classList.remove('hidden');
  $('gateBtn').onclick = begin;
} else {
  openMaker();
  begin();
}
addEventListener('resize', () => { fit(); if (shape === 'name' || shape === 'heart') setShape(shape); });

// ---------- loop ----------
let last = performance.now(), slowT = 0, flareBase = 0, flareFlash = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(DEBUG ? 1 : 0.1, (now - last) / 1000); last = now;
  step(dt);
  render(dt);
}
function step(dt) {
  clock += dt; uniforms.uTime.value = clock;
  for (let i = timers.length - 1; i >= 0; i--) if (clock >= timers[i].t) { const f = timers[i].fn; timers.splice(i, 1); f(); }

  handTick(dt);
  { const nm = shape === 'name', ke = 1 - Math.exp(-dt * 3);
    uniforms.uBright.value += ((nm ? 0.72 : 1) - uniforms.uBright.value) * ke;
    uniforms.uSizeMul.value += ((nm ? 0.72 : 1) - uniforms.uSizeMul.value) * ke;
    bloom.strength += ((nm ? 0.7 : 1) - bloom.strength) * ke; }
  const pointing = lastPose === 'point';
  fingerVel += (Math.max(-9, Math.min(9, fingerW * 0.75)) - fingerVel) * (1 - Math.exp(-dt * (pointing ? 6 : 1.2)));
  rotY += fingerVel * dt;
  if (!drag) { spin *= 0.94; rotY += dt * (pointing ? 0 : 0.22) + spin * 0.5; }
  group.rotation.y = rotY;
  const cr = Math.cos(-rotY), sr = Math.sin(-rotY);
  const el = clock - shapeT;
  if (building && el > 16) building = false;
  const k = 1 - Math.exp(-dt * (shape === 'scatter' ? 3.2 : building ? 1.5 : 2.6)), kRib = 1 - Math.exp(-dt * 5.5);
  const sw = shape === 'tree' ? (building ? 1.1 : 0.6) : 0; // swirl: particles spiral in instead of flying straight
  const flow = shape === 'tree' && !(building && el < 9);
  const tmp = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    if (el < delay[i]) continue;
    const o = i * 3;
    let tx, ty, tz;
    if (building && via[i] && el < viaEnd[i]) { // the central line
      const kv = 1 - Math.exp(-dt * 4.5);
      pos[o] += -pos[o] * kv; pos[o + 1] += (viaY[i] - pos[o + 1]) * kv; pos[o + 2] += -pos[o + 2] * kv;
      continue;
    }
    if (flow && role[i] === 1) {
      ribbonPoint((ribU[i] + clock * 0.022) % 1, tmp, 0); tx = tmp[0]; ty = tmp[1]; tz = tmp[2];
    } else { tx = tgt[o]; ty = tgt[o + 1]; tz = tgt[o + 2]; }
    if (bb[i]) { const x = tx * cr + tz * sr, z = -tx * sr + tz * cr; tx = x; tz = z; }
    const dx = tx - pos[o], dz = tz - pos[o + 2];
    if (building && (role[i] === 1 || role[i] === 2) && !spawned[i]) {   // ribbon/star bits appear right where the comet is
      spawned[i] = 1; const j = role[i] === 2 ? 1.6 : 0.12;
      pos[o] = tx + (rand() - 0.5) * j; pos[o + 1] = ty + (rand() - 0.5) * j; pos[o + 2] = tz + (rand() - 0.5) * j; continue;
    }
    if (building && role[i] === 1 && el < 9) { pos[o] += dx * kRib; pos[o + 1] += (ty - pos[o + 1]) * kRib; pos[o + 2] += dz * kRib; continue; }
    pos[o] += (dx - dz * sw) * k; pos[o + 1] += (ty - pos[o + 1]) * k * (building ? 0.8 : 1); pos[o + 2] += (dz + dx * sw) * k;
  }
  geo.attributes.position.needsUpdate = true;
  if (building && shape === 'tree') cometTick(el, dt);
  fxTick(dt);
  { const want = shape === 'tree' && el > (building ? 8.7 : 1.6) ? 1 : 0;
    ornU.uOrn.value += (want - ornU.uOrn.value) * (1 - Math.exp(-dt * (want ? 2.2 : 6)));
    const wf = shape === 'tree' && el > (building ? COMET_UP[1] : 1.6) ? 1 : 0;
    flareBase += (wf - flareBase) * (1 - Math.exp(-dt * (wf ? 4 : 6))); flareFlash *= Math.exp(-dt * 2.2);
    ornU.uFlare.value = flareBase + flareFlash; }
  if (colorT > 0) {
    colorT -= dt; const kc = 1 - Math.exp(-dt * 4);
    for (let j = 0; j < N * 3; j++) col[j] += (colT[j] - col[j]) * kc;
    geo.attributes.color.needsUpdate = true;
  }
  for (let i = 0; i < SNOW; i++) {
    const o = i * 3; snow[o + 1] -= dt * (0.6 + (i % 7) * 0.12); snow[o] += Math.sin(clock * 0.6 + i) * dt * 0.15;
    if (snow[o + 1] < -12) snow[o + 1] = 20;
  }
  snowGeo.attributes.position.needsUpdate = true;

  codeTick(dt);
  if (letterOn && letterChars < letterText.length) {
    letterChars += dt * 7;
    $('letter').textContent = letterText.slice(0, Math.floor(letterChars));
  }

}
function render(dt) {
  // keep phones smooth: drop resolution, then bloom
  if (!DEBUG && !document.hidden && clock > 1.5) slowT = dt > 0.026 ? slowT + dt : Math.max(0, slowT - dt * 0.7);
  if (slowT > 1.5) { // only when really struggling: step resolution down a little, never below 1.25x
    slowT = 0;
    if (pr > 1.05) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); composer.setPixelRatio?.(pr); uniforms.uPR.value = pr; fit(); }
    else if (useBloom) useBloom = false;
  }
  renderer.setRenderTarget(skyRT); renderer.render(skyScene, skyCam); renderer.setRenderTarget(null);
  if (useBloom) composer.render(); else renderer.render(scene, camera);
}
// test-only: ?t=12 fast-forwards the animation 12 s (for checking frames / thumbnails)
if (params.get('t')) codeReady.then(() => { if (!started) begin(); const T = +params.get('t'); for (let x = 0; x < T * 30; x++) step(1 / 30);
  if (params.get('shape')) { setShape(params.get('shape')); for (let x = 0; x < 120; x++) step(1 / 30); } });
requestAnimationFrame(frame);
window.__dbg = { ornaments, flare, bloom, points, aurora, scene };
window.__tree = { setShape, applyTheme, get shape() { return shape; } };
