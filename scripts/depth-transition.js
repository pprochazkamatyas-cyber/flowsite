(() => {
  const container = document.querySelector('.manifesto-depth-container');
  const stage = container && container.querySelector('.manifesto-depth-stage');
  const slides = container ? Array.from(container.querySelectorAll('.manifesto-depth-slide')) : [];
  const dots = container ? Array.from(container.querySelectorAll('.manifesto-depth-dot')) : [];
  const hud = container && container.querySelector('.manifesto-depth-hud');

  if (!container || !stage || slides.length !== 3) return;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  let targetMx = 0;
  let targetMy = 0;
  let curMx = 0;
  let curMy = 0;

  window.addEventListener('pointermove', (e) => {
    targetMx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    targetMy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  const applySlide = (el, scale, opacity, blur, rotX, rotY) => {
    el.style.opacity = opacity.toFixed(4);
    el.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none';
    el.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)}) rotateX(${(rotX * opacity).toFixed(3)}deg) rotateY(${(rotY * opacity).toFixed(3)}deg)`;
    el.classList.toggle('is-active', opacity > 0.35);
  };

  const tick = () => {
    curMx += (targetMx - curMx) * 0.08;
    curMy += (targetMy - curMy) * 0.08;

    const rotY = curMx * 4.5;
    const rotX = -curMy * 3.0;

    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const maxPin = Math.max(1, rect.height - vh);

    // Pin stage cleanly even inside ASScroll's CSS-transformed container
    const pinY = clamp(-rect.top, 0, maxPin);
    stage.style.transform = `translate3d(0, ${pinY.toFixed(2)}px, 0)`;

    const p = clamp(-rect.top / maxPin, 0, 1);

    // Slide 0: sharp 0..0.20 -> zooms forward & blurs out 0.20..0.44
    const t0Out = smoothstep(0.20, 0.44, p);
    applySlide(slides[0], 1 + 0.44 * t0Out, 1 - t0Out, 14 * t0Out, rotX, rotY);

    // Slide 1: zooms in from depth 0.22..0.44 -> sharp -> zooms forward 0.56..0.80
    const t1In = smoothstep(0.22, 0.44, p);
    const t1Out = smoothstep(0.56, 0.80, p);
    const s1 = t1Out > 0 ? 1 + 0.44 * t1Out : 0.66 + 0.34 * t1In;
    const o1 = t1In * (1 - t1Out);
    const b1 = 14 * (1 - t1In) + 14 * t1Out;
    applySlide(slides[1], s1, o1, b1, rotX, rotY);

    // Slide 2: zooms in from depth 0.58..0.80 -> sharp 0.80..1.00
    const t2In = smoothstep(0.58, 0.80, p);
    applySlide(slides[2], 0.66 + 0.34 * t2In, t2In, 14 * (1 - t2In), rotX, rotY);

    // Update step HUD
    const activeIdx = p < 0.33 ? 0 : (p < 0.68 ? 1 : 2);
    dots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === activeIdx));

    if (hud) {
      const inView = rect.top <= vh * 0.25 && rect.bottom >= vh * 0.75;
      hud.style.opacity = inView ? '1' : '0';
    }

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
})();
