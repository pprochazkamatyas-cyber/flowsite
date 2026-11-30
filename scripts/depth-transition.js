(() => {
  const container = document.querySelector('.manifesto-depth-container');
  const stage = container && container.querySelector('.manifesto-depth-stage');
  const slides = container ? Array.from(container.querySelectorAll('.manifesto-depth-slide')) : [];

  if (!container || !stage || slides.length !== 3) return;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  // C2 quintic smootherstep for liquid-smooth acceleration & deceleration
  const smootherstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  };

  let targetMx = 0;
  let targetMy = 0;
  let curMx = 0;
  let curMy = 0;
  let curP = -1;

  window.addEventListener('pointermove', (e) => {
    targetMx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    targetMy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  // Pure GPU-composited transform + opacity (zero frame-by-frame CSS filter blur repaints)
  const applySlide = (el, scale, yPx, opacity, rotX, rotY) => {
    if (opacity <= 0.002) {
      if (el.style.visibility !== 'hidden') {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        el.classList.remove('is-active');
      }
      return;
    }
    if (el.style.visibility !== 'visible') {
      el.style.visibility = 'visible';
    }
    el.style.opacity = opacity.toFixed(4);
    el.style.transform = `translate3d(0, ${yPx.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotateX(${(rotX * opacity).toFixed(3)}deg) rotateY(${(rotY * opacity).toFixed(3)}deg)`;
    el.classList.toggle('is-active', opacity > 0.45);
  };

  const tick = () => {
    curMx += (targetMx - curMx) * 0.06;
    curMy += (targetMy - curMy) * 0.06;

    const rotY = curMx * 2.2;
    const rotX = -curMy * 1.5;

    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const maxPin = Math.max(1, rect.height - vh);

    // Pin stage cleanly inside ASScroll's CSS-transformed container
    const pinY = clamp(-rect.top, 0, maxPin);
    stage.style.transform = `translate3d(0, ${pinY.toFixed(2)}px, 0)`;

    const targetP = clamp(-rect.top / maxPin, 0, 1);
    if (curP < 0) {
      curP = targetP;
    } else {
      curP += (targetP - curP) * 0.14;
      if (Math.abs(targetP - curP) < 0.0002) curP = targetP;
    }
    const p = curP;

    // Slide 0: crisp 0.00..0.24 -> glides forward & fades out 0.24..0.37
    const t0Out = smootherstep(0.24, 0.37, p);
    applySlide(slides[0], 1 + 0.065 * t0Out, -28 * t0Out, 1 - t0Out, rotX, rotY);

    // Slide 1: glides in 0.33..0.46 -> crisp 0.46..0.60 -> glides forward & fades out 0.60..0.73
    const t1In = smootherstep(0.33, 0.46, p);
    const t1Out = smootherstep(0.60, 0.73, p);
    const s1 = t1Out > 0 ? 1 + 0.065 * t1Out : 0.935 + 0.065 * t1In;
    const y1 = t1Out > 0 ? -28 * t1Out : 28 * (1 - t1In);
    const o1 = t1In * (1 - t1Out);
    applySlide(slides[1], s1, y1, o1, rotX, rotY);

    // Slide 2: glides in 0.69..0.82 -> crisp 0.82..1.00
    const t2In = smootherstep(0.69, 0.82, p);
    applySlide(slides[2], 0.935 + 0.065 * t2In, 28 * (1 - t2In), t2In, rotX, rotY);

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
})();
