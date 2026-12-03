// Animated orange glow backdrop (WebGL). Every [data-glow] element gets a canvas.
//   data-glow="hero" | "band" | "footer"  sets the shape
//   data-intensity="1"                     overall brightness
// Renders at half resolution (the look is soft anyway), only while on screen, and
// draws a single still frame under prefers-reduced-motion. Without WebGL the CSS
// gradient on .glow stays as the fallback.
import { gsap, reduce } from './scroll.js';

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_scroll;   // 0..1 progress of the element through the viewport
uniform float u_int;
uniform float u_mode;     // 0 hero, 1 band, 2 footer

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float t = u_time * 0.06;

  // domain-warped noise: slow flowing heat
  vec2 q = vec2(fbm(p * 1.3 + t), fbm(p * 1.3 - t + 4.0));
  float n = fbm(p * 1.5 + 2.2 * q + vec2(0.0, u_scroll * 1.5));

  // soft ring bands like heat ripples, drifting with scroll
  vec2 c = vec2(0.0, u_mode < 0.5 ? 0.15 : 0.45);
  float rings = sin(length(p - c) * 9.0 - u_time * 0.35 - u_scroll * 6.0);
  n += rings * 0.07;

  // where the glow lives
  float shape;
  if (u_mode < 0.5) {   // hero: a halo behind the portrait (right half on wide screens)
    if (u_res.x > u_res.y * 1.15) {   // wide: figure centre at ~73% of the width
      shape = smoothstep(0.78, 0.0, length((p - vec2(0.23 * u_res.x / u_res.y, 0.08)) * vec2(1.05, 0.9)));
    } else {                          // tall (phones): smaller halo low down, behind the figure under the copy
      shape = smoothstep(0.34, 0.0, length((p - vec2(0.0, -0.2)) * vec2(1.0, 0.85)));
    }
  }
  else if (u_mode < 1.5) shape = smoothstep(-0.15, 0.85, uv.y) * 0.85 + 0.15;                                  // band: strongest at the top
  else                   shape = smoothstep(0.0, 0.9, 1.0 - abs(uv.x - 0.5) * 1.4) * smoothstep(-0.1, 0.7, uv.y);  // footer

  // hero: a smooth halo with only a little turbulence; bands: full turbulence
  float h = u_mode < 0.5
    ? clamp(shape * (0.55 + 0.55 * n) * u_int, 0.0, 1.0)
    : clamp(n * shape * u_int * 1.35, 0.0, 1.0);
  vec3 dark = vec3(0.031);
  vec3 deep = vec3(0.30, 0.09, 0.035);
  vec3 prim = vec3(0.851, 0.306, 0.122);   // #d94e1f
  vec3 hi   = vec3(0.98, 0.62, 0.32);
  vec3 col = mix(dark, deep, smoothstep(0.18, 0.42, h));
  col = mix(col, prim, smoothstep(0.40, 0.66, h));
  col = mix(col, hi, smoothstep(0.66, 0.92, h));

  // film-like dither so gradients don't band
  col += (hash(gl_FragCoord.xy + u_time) - 0.5) / 255.0 * 3.0;
  gl_FragColor = vec4(col, 1.0);
}`;

const MODES = { hero: 0, band: 1, footer: 2 };

function setup(el) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n) => gl.getUniformLocation(prog, n);
  const U = { res: u('u_res'), time: u('u_time'), scroll: u('u_scroll'), int: u('u_int'), mode: u('u_mode') };
  gl.uniform1f(U.int, parseFloat(el.dataset.intensity || '1'));
  gl.uniform1f(U.mode, MODES[el.dataset.glow] ?? 1);

  el.appendChild(canvas);
  el.classList.add('has-gl');

  const resize = () => {
    const scale = 0.5; // half resolution
    const w = Math.max(2, Math.round(el.clientWidth * scale));
    const h = Math.max(2, Math.round(el.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.res, w, h);
    }
  };
  resize();

  const draw = (time) => {
    const r = el.getBoundingClientRect();
    const prog01 = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    gl.uniform1f(U.time, time);
    gl.uniform1f(U.scroll, prog01);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return { el, resize, draw, visible: false };
}

const glows = [...document.querySelectorAll('[data-glow]')].map(setup).filter(Boolean);

if (glows.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { const g = glows.find((x) => x.el === e.target); if (g) g.visible = e.isIntersecting; });
  }, { rootMargin: '100px' });
  glows.forEach((g) => io.observe(g.el));
  addEventListener('resize', () => glows.forEach((g) => g.resize()));

  if (reduce) {
    // One still frame each.
    requestAnimationFrame(() => glows.forEach((g) => g.draw(12)));
  } else {
    const start = performance.now();
    gsap.ticker.add(() => {
      const t = (performance.now() - start) / 1000 + 12;
      for (const g of glows) if (g.visible) g.draw(t);
    });
  }
}
