(() => {
  const container = document.querySelector('.white-funnel-container');
  const stage = container && container.querySelector('.white-funnel-stage');
  const inner = container && container.querySelector('.white-funnel-inner');
  const stack = container && container.querySelector('.funnel-pyramid-stack');
  const reticle = container && container.querySelector('.funnel-reticle');
  const axisFill = container && container.querySelector('.funnel-axis__fill');
  const tiers = container ? Array.from(container.querySelectorAll('.funnel-tier')) : [];
  const slides = container ? Array.from(container.querySelectorAll('.funnel-copy-slide')) : [];

  if (!container || !stage || tiers.length === 0 || slides.length === 0) return;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const maxIdx = tiers.length - 1;
  const STEP_LOCK_MS = 360;

  let targetMx = 0;
  let targetMy = 0;
  let curMx = 0;
  let curMy = 0;
  let activeIdx = -1;
  let wheelLockUntil = 0;
  let lastWheelTime = 0;
  let wheelControlUntil = 0;

  window.addEventListener('pointermove', (e) => {
    targetMx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    targetMy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  const getScrollMetrics = () => {
    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const maxPin = Math.max(1, rect.height - vh);
    const ass = window.__ASS;
    const curScroll = ass ? ass.currentPos : window.scrollY;
    const startY = curScroll + rect.top;
    return { rect, vh, maxPin, startY, ass };
  };

  const snapReticleToTier = (idx, instant = false) => {
    const t = tiers[idx];
    if (!t || !reticle) return;

    if (instant) reticle.classList.add('is-instant');
    reticle.style.width = `${t.offsetWidth}px`;
    reticle.style.height = `${t.offsetHeight}px`;
    reticle.style.transform = `translate3d(-50%, ${t.offsetTop}px, 0)`;

    if (axisFill && stack) {
      const axisEl = axisFill.parentElement;
      if (axisEl) {
        const axisH = axisEl.offsetHeight || 1;
        const centerY = t.offsetTop + t.offsetHeight * 0.5;
        const offsetFromAxisTop = centerY + (stack.offsetTop - axisEl.offsetTop);
        const ratio = clamp(offsetFromAxisTop / axisH, 0, 1);
        axisFill.style.transform = `scaleY(${ratio.toFixed(4)})`;
      }
    }

    if (instant) {
      // Force layout flush before re-enabling transitions
      void reticle.offsetWidth;
      reticle.classList.remove('is-instant');
    }
  };

  const setActiveTier = (idx, instant = false) => {
    const clamped = clamp(idx, 0, maxIdx);
    if (clamped === activeIdx && !instant) return;
    activeIdx = clamped;

    const isTip = clamped === maxIdx;

    tiers.forEach((tier, i) => {
      tier.classList.toggle('is-active', i === clamped);
      tier.classList.toggle('is-passed', i < clamped);
    });

    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === clamped);
      slide.classList.toggle('is-past', i < clamped);
    });

    if (reticle) {
      reticle.classList.toggle('is-gold', isTip);
    }

    snapReticleToTier(clamped, instant);
  };

  const scrollToTier = (idx) => {
    const target = clamp(idx, 0, maxIdx);
    const { startY, maxPin, ass } = getScrollMetrics();
    const targetY = Math.round(startY + (target / maxIdx) * maxPin);
    const now = performance.now();

    wheelLockUntil = now + STEP_LOCK_MS;
    wheelControlUntil = now + 750;
    setActiveTier(target);

    if (ass && typeof ass.scrollTo === 'function') {
      ass.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  // Allow direct clicking on any funnel plate to jump cleanly to that step
  tiers.forEach((tier, i) => {
    tier.addEventListener('click', () => {
      scrollToTier(i);
    });
  });

  // Intercept wheel gestures while pinned inside #funnel-anatomy so each scroll
  // cleanly advances or rewinds by exactly 1 tier with crisp magnetic snapping
  window.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) < 3) return;

    const { rect, vh } = getScrollMetrics();
    const dir = e.deltaY > 0 ? 1 : -1;
    const now = performance.now();
    const isPinned = rect.top <= 8 && rect.bottom >= vh - 8;
    const enteringFromAbove = dir > 0 && rect.top > 8 && rect.top <= vh * 0.32;
    const enteringFromBelow = dir < 0 && rect.bottom < vh - 8 && rect.bottom >= vh * 0.68;

    // Gentle magnetic catch when crossing cleanly into tier 01 or tier 05
    if (enteringFromAbove) {
      e.preventDefault();
      e.stopImmediatePropagation();
      lastWheelTime = now;
      if (now >= wheelLockUntil) {
        scrollToTier(0);
      }
      return;
    }

    if (enteringFromBelow) {
      e.preventDefault();
      e.stopImmediatePropagation();
      lastWheelTime = now;
      if (now >= wheelLockUntil) {
        scrollToTier(maxIdx);
      }
      return;
    }

    if (!isPinned) return;

    // Release smoothly at the boundaries once settled so user can exit freely
    if (dir < 0 && activeIdx <= 0 && now >= wheelLockUntil) {
      return;
    }
    if (dir > 0 && activeIdx >= maxIdx && now >= wheelLockUntil) {
      return;
    }

    // Consume wheel inside the pinned funnel so it never stops half-way between plates
    e.preventDefault();
    e.stopImmediatePropagation();

    const gapSinceLast = now - lastWheelTime;
    lastWheelTime = now;

    if (now < wheelLockUntil) return;

    // Filter decaying touchpad inertia tails while keeping mouse-wheel notches instant
    const isFreshGesture = gapSinceLast > 120 || Math.abs(e.deltaY) >= 35;
    if (!isFreshGesture) return;

    const nextIdx = clamp(activeIdx + dir, 0, maxIdx);
    if (nextIdx !== activeIdx) {
      scrollToTier(nextIdx);
    }
  }, { passive: false, capture: true });

  // Keyboard support (ArrowDown / PageDown / ArrowUp / PageUp) inside pinned funnel
  window.addEventListener('keydown', (e) => {
    const isDown = e.key === 'ArrowDown' || e.key === 'PageDown';
    const isUp = e.key === 'ArrowUp' || e.key === 'PageUp';
    if (!isDown && !isUp) return;

    const { rect, vh } = getScrollMetrics();
    const isPinned = rect.top <= 8 && rect.bottom >= vh - 8;
    if (!isPinned) return;

    const dir = isDown ? 1 : -1;
    if ((dir < 0 && activeIdx <= 0) || (dir > 0 && activeIdx >= maxIdx)) return;

    e.preventDefault();
    scrollToTier(activeIdx + dir);
  });

  // Keep reticle pixel-aligned on viewport resize
  window.addEventListener('resize', () => {
    if (activeIdx >= 0) {
      snapReticleToTier(activeIdx, true);
    }
  }, { passive: true });

  const tick = () => {
    curMx += (targetMx - curMx) * 0.06;
    curMy += (targetMy - curMy) * 0.06;

    const { rect, vh, maxPin } = getScrollMetrics();

    // Pin stage seamlessly inside ASScroll's transformed scroll container
    const pinY = clamp(-rect.top, 0, maxPin);
    stage.style.transform = `translate3d(0, ${pinY.toFixed(2)}px, 0)`;

    // Smoothly scroll the 3D Dala logo (_cones) upward out of frame with .footer
    window.__footerExit = 0;
    window.__whiteMix = 0;
    document.body.classList.remove('is-funnel-splitting', 'is-light-section');

    // Subtle entrance veil as section arrives from below .footer
    if (inner) {
      const reveal = smoothstep(0.0, 1.0, (vh * 0.78 - rect.top) / (vh * 0.68));
      inner.style.opacity = reveal.toFixed(3);
      inner.style.transform = `translate3d(0, ${((1 - reveal) * 28).toFixed(2)}px, 0)`;
    }

    // When scrolling manually (scrollbar drag / touch / external jump) outside an active
    // wheel-step snap, still snap cleanly to the nearest discrete plate — zero overlap!
    const now = performance.now();
    if (now >= wheelControlUntil) {
      const rawP = clamp(-rect.top / maxPin, 0, 1);
      const nearestIdx = clamp(Math.round(rawP * maxIdx), 0, maxIdx);
      if (nearestIdx !== activeIdx) {
        setActiveTier(nearestIdx);
      }
    }

    // Restrained spatial parallax matching Dala's camera subtlety
    if (stack) {
      const rotY = curMx * 2.2;
      const rotX = -curMy * 1.6;
      stack.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }

    requestAnimationFrame(tick);
  };

  const boot = () => {
    setActiveTier(0, true);
    requestAnimationFrame(tick);
  };

  window.addEventListener('load', boot);
  if (document.readyState === 'complete') {
    boot();
  }
})();

/* Funnel nav anchor */
document.addEventListener("click", function (e) {
  var btn = e.target && e.target.closest ? e.target.closest('[anchor-link="funnel-anatomy"]') : null;
  if (!btn) return;
  e.preventDefault();
  var target = document.getElementById("funnel-anatomy");
  if (!target) return;
  var curScroll = window.__ASS ? window.__ASS.currentPos : window.scrollY;
  var top = target.getBoundingClientRect().top + curScroll;
  if (window.__ASS && typeof window.__ASS.scrollTo === "function") {
    window.__ASS.scrollTo(top);
  } else {
    window.scrollTo({ top: top, behavior: "smooth" });
  }
});

/* Cookie reject handler */
document.addEventListener("click", function (e) {
  var rej = e.target && e.target.closest ? e.target.closest(".js-cookie-notice-reject") : null;
  if (rej) {
    try { localStorage.setItem("flowsite_cookie_consent", "rejected"); } catch (_) {}
    var notice = document.querySelector(".js-cookie-notice");
    if (notice) {
      notice.style.transition = "opacity 0.35s ease, transform 0.35s ease";
      notice.style.opacity = "0";
      notice.style.pointerEvents = "none";
    }
    return;
  }
  var acc = e.target && e.target.closest ? e.target.closest(".js-cookie-notice-toggle") : null;
  if (acc) {
    try { localStorage.setItem("flowsite_cookie_consent", "accepted"); } catch (_) {}
  }
});
if (localStorage.getItem("flowsite_cookie_consent") === "rejected") {
  var n = document.querySelector(".js-cookie-notice");
  if (n) n.style.display = "none";
}
