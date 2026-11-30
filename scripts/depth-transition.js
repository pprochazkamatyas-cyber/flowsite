(() => {
  const container = document.querySelector('.manifesto-depth-container');
  const stage = container && container.querySelector('.manifesto-depth-stage');
  const slides = container ? Array.from(container.querySelectorAll('.manifesto-depth-slide')) : [];

  if (!container || !stage || slides.length !== 3) return;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  // C2 quintic smootherstep for buttery acceleration & deceleration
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

  // Centered 3D depth-zoom + silky optical blur, skipping invisible slides for 60fps
  const applySlide = (el, scale, opacity, blur, rotX, rotY) => {
    if (opacity <= 0.003) {
      if (el.style.visibility !== 'hidden') {
        el.style.opacity = '0';
        el.style.filter = 'none';
        el.style.visibility = 'hidden';
        el.classList.remove('is-active');
      }
      return;
    }
    if (el.style.visibility !== 'visible') {
      el.style.visibility = 'visible';
    }
    el.style.opacity = opacity.toFixed(4);
    el.style.filter = blur > 0.12 ? `blur(${blur.toFixed(2)}px)` : 'none';
    el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)}) rotateX(${(rotX * opacity).toFixed(3)}deg) rotateY(${(rotY * opacity).toFixed(3)}deg)`;
    el.classList.toggle('is-active', opacity > 0.45);
  };

  const tick = () => {
    curMx += (targetMx - curMx) * 0.065;
    curMy += (targetMy - curMy) * 0.065;

    const rotY = curMx * 3.2;
    const rotX = -curMy * 2.2;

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
      curP += (targetP - curP) * 0.095;
      if (Math.abs(targetP - curP) < 0.00015) curP = targetP;
    }
    const p = curP;

    // Slide 0: sharp 0.00..0.22 -> zooms straight toward viewer & blurs out 0.22..0.41
    const t0Out = smootherstep(0.22, 0.41, p);
    applySlide(
      slides[0],
      1 + 0.34 * t0Out,
      1 - t0Out,
      9.5 * Math.pow(t0Out, 1.25),
      rotX,
      rotY
    );

    // Slide 1: emerges from center depth 0.31..0.49 -> sharp -> zooms forward & blurs out 0.57..0.76
    const t1In = smootherstep(0.31, 0.49, p);
    const t1Out = smootherstep(0.57, 0.76, p);
    const s1 = t1Out > 0 ? 1 + 0.34 * t1Out : 0.74 + 0.26 * t1In;
    const o1 = t1In * (1 - t1Out);
    const b1 = 9.5 * Math.pow(1 - t1In, 1.25) + 9.5 * Math.pow(t1Out, 1.25);
    applySlide(slides[1], s1, o1, b1, rotX, rotY);

    // Slide 2: emerges from center depth 0.66..0.84 -> sharp 0.84..1.00
    const t2In = smootherstep(0.66, 0.84, p);
    applySlide(
      slides[2],
      0.74 + 0.26 * t2In,
      t2In,
      9.5 * Math.pow(1 - t2In, 1.25),
      rotX,
      rotY
    );

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
})();
