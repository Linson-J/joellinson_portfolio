// 3D fan carousel: phone screens arranged in a circle, drag (or arrow keys) to spin.
import { gsap, Draggable, reduce } from './scroll.js';

export function initFan(wrap) {
  const stage = wrap.querySelector('.fan-stage');
  const ring = wrap.querySelector('[data-fan-ring]');
  const cards = [...wrap.querySelectorAll('[data-fan-card]')];
  const readout = wrap.querySelector('[data-deg]');
  const step = 360 / cards.length;

  // Card size follows the stage height; radius is wide enough that cards don't overlap.
  const layout = () => {
    const h = stage.clientHeight;
    const w = Math.round(Math.min(h * 0.72 * (9 / 16), 300));
    const r = Math.round((w / 2 / Math.tan(Math.PI / cards.length)) * 1.25);
    wrap.style.setProperty('--card-w', `${w}px`);
    cards.forEach((c, i) => gsap.set(c, { rotateY: i * step, transformOrigin: `50% 50% ${-r}px`, z: 0 }));
    gsap.set(ring, { transformOrigin: `50% 50% ${-r}px`, z: 0 });
    return r;
  };
  layout();

  let deg = 0;
  // (gsap.quickTo can't drive rotateY, so a plain overwriting tween is used.)
  const spin = (d) => gsap.to(ring, { rotateY: d, duration: reduce ? 0 : 0.6, ease: 'power3.out', overwrite: true, onUpdate: shade });

  // Dim cards as they turn away; update the 000° readout.
  function shade() {
    const cur = gsap.getProperty(ring, 'rotateY');
    cards.forEach((c, i) => {
      const a = ((((i * step + cur) % 360) + 540) % 360) - 180; // -180..180, 0 = facing
      c.style.opacity = String(Math.max(0.12, 1 - Math.abs(a) / 150));
      c.style.zIndex = String(360 - Math.round(Math.abs(a)));
    });
    readout.textContent = `${String(Math.round((((-cur) % 360) + 360) % 360)).padStart(3, '0')}°`;
  }

  function to(d) { deg = d; spin(deg); }

  const proxy = document.createElement('div');
  proxy.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;';
  wrap.appendChild(proxy);
  let startDeg = 0;
  const [drag] = Draggable.create(proxy, {
    trigger: stage,
    type: 'x',
    allowNativeTouchScrolling: true,
    onPress() { startDeg = deg; gsap.set(proxy, { x: 0 }); this.update(); },
    onDrag() { to(startDeg + this.x * 0.3); },
    onRelease() { to(Math.round(deg / step) * step); }, // settle on the nearest screen
  });

  const onKey = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); to(deg + step); }
    if (e.key === 'ArrowRight') { e.preventDefault(); to(deg - step); }
  };
  stage.addEventListener('keydown', onKey);
  const onResize = () => layout();
  window.addEventListener('resize', onResize);

  gsap.set(ring, { rotateY: 0 });
  deg = 0;
  shade();
  if (!reduce) gsap.from(cards, { y: 60, duration: 1, stagger: 0.05, ease: 'expo.out', delay: 0.3 });

  return () => {
    drag.kill();
    proxy.remove();
    stage.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
  };
}
