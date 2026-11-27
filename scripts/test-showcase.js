(() => {
  const NICHES = {
    finance: {
      urlOld: 'jan-novak-finance.webnode.cz',
      urlNew: 'novakwealth.cz — 3D interaktivní web',
      oldBrand: 'Jan Novák — Finanční služby',
      oldTag: 'Finanční poradenství',
      oldH1: 'Komplexní finanční služby pro vaši rodinu',
      oldP: 'Nabízíme pojištění, hypotéky a investice od roku 2015. Naším cílem je dlouhodobá spokojenost klienta a individuální přístup.',
      newBrand: 'Novák Wealth',
      newKicker: 'PRIVÁTNÍ FINANČNÍ ARCHITEKTURA',
      newH1: 'Jistota, která je vidět na první pohled.',
      newP: 'Spravujeme kapitál klientů s přesností a klidem. Domluvte si osobní strategickou konzultaci během 30 vteřin.',
    },
    realty: {
      urlOld: 'makler-svoboda.sweb.cz',
      urlNew: 'svobodaestates.cz — 3D interaktivní web',
      oldBrand: 'Reality Svoboda',
      oldTag: 'Realitní makléř',
      oldH1: 'Spolehlivý prodej vaší nemovitosti',
      oldP: 'Zajistím kompletní právní servis, odhad ceny zdarma a prezentaci na realitních serverech rychle a bez starostí.',
      newBrand: 'Svoboda Estates',
      newKicker: 'EXKLUZIVNÍ PRODEJ NEMOVITOSTÍ',
      newH1: 'Vaše nemovitost v lize, která prodává dráž.',
      newP: 'Prémiová 3D prezentace a cílený Google Ads zásah přivedou bonitní kupce dřív, než se objeví slevy.',
    },
    mortgage: {
      urlOld: 'hypoteky-kral.wz.cz',
      urlNew: 'kralhypoteky.cz — 3D interaktivní web',
      oldBrand: 'Petr Král — Hypotéky',
      oldTag: 'Hypoteční specialista',
      oldH1: 'Výhodná hypotéka pro každé bydlení',
      oldP: 'Srovnáme vám nabídky všech bank na trhu a vyřídíme papírování za vás. Kontaktujte nás pro nezávaznou schůzku.',
      newBrand: 'Král Advisory',
      newKicker: 'HYPOTÉKY BEZ KOMPROMISŮ',
      newH1: 'Financování na míru, bez zbytečného čekání.',
      newP: 'Vyjednáme podmínky, na které běžná pobočka nedosáhne — s přehledem a jistotou od prvního kliknutí.',
    },
  };

  // Elements
  const stage3d = document.getElementById('browser-3d');
  const viewport = document.getElementById('browser-viewport');
  const paneAfter = document.getElementById('pane-after');
  const splitHandle = document.getElementById('split-handle');
  const modeBtns = Array.from(document.querySelectorAll('.mode-btn'));
  const nicheBtns = Array.from(document.querySelectorAll('.niche-btn'));

  const elUrl = document.getElementById('chrome-url');
  const elOldBrand = document.getElementById('old-brand');
  const elOldTag = document.getElementById('old-tag');
  const elOldH1 = document.getElementById('old-h1');
  const elOldP = document.getElementById('old-p');
  const elNewBrand = document.getElementById('new-brand');
  const elNewKicker = document.getElementById('new-kicker');
  const elNewH1 = document.getElementById('new-h1');
  const elNewP = document.getElementById('new-p');

  const mTime = document.getElementById('metric-time');
  const mConv = document.getElementById('metric-conv');
  const mBounce = document.getElementById('metric-bounce');
  const mEffect = document.getElementById('metric-effect');
  const mEffectSub = document.getElementById('metric-effect-sub');
  const metricItems = Array.from(document.querySelectorAll('.metric-item'));

  let currentNiche = 'finance';
  // splitPct: 0 = full AFTER (3D web visible), 100 = full BEFORE (template visible)
  // Let's express "afterAmount" = 1 - splitPct/100 so 0 -> template, 1 -> 3D web!
  let splitPct = 46;
  let targetSplitPct = 46;
  let isDragging = false;

  const setNiche = (key) => {
    currentNiche = key;
    const d = NICHES[key];
    elOldBrand.textContent = d.oldBrand;
    elOldTag.textContent = d.oldTag;
    elOldH1.textContent = d.oldH1;
    elOldP.textContent = d.oldP;
    elNewBrand.textContent = d.newBrand;
    elNewKicker.textContent = d.newKicker;
    elNewH1.textContent = d.newH1;
    elNewP.textContent = d.newP;
    nicheBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.niche === key));
    updateUrl();
  };

  const updateUrl = () => {
    const d = NICHES[currentNiche];
    const afterRatio = 1 - splitPct / 100;
    elUrl.textContent = afterRatio >= 0.5 ? d.urlNew : d.urlOld;
  };

  const updateMetrics = () => {
    const t = Math.max(0, Math.min(1, 1 - splitPct / 100)); // 0 = old template, 1 = 3D web
    const secs = Math.round(8 + t * (102 - 8)); // 0:08 -> 1:42
    const mins = Math.floor(secs / 60);
    const rem = String(secs % 60).padStart(2, '0');
    mTime.textContent = `${mins}:${rem}`;

    const conv = (0.7 + t * (4.5 - 0.7)).toFixed(1);
    mConv.textContent = `${conv} %`;

    const bounce = Math.round(78 - t * (78 - 24));
    mBounce.textContent = `${bounce} %`;

    if (t < 0.35) {
      mEffect.textContent = 'Tuctový průměr';
      mEffectSub.textContent = 'Klient srovnává jen cenu';
    } else if (t < 0.7) {
      mEffect.textContent = 'Znatelný kontrast';
      mEffectSub.textContent = 'Přechod od šablony k zážitku';
    } else {
      mEffect.textContent = 'Prémiová autorita';
      mEffectSub.textContent = '0,5 s halo efekt · chuť se ozvat';
    }

    metricItems.forEach((item) => item.classList.toggle('is-elevated', t >= 0.55));
    updateUrl();
  };

  const applySplit = (pct) => {
    splitPct = Math.max(0, Math.min(100, pct));
    const val = `${splitPct.toFixed(2)}%`;
    paneAfter.style.setProperty('--split', val);
    splitHandle.style.setProperty('--split', val);
    updateMetrics();
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const m = btn.dataset.mode;
      if (m === 'before') targetSplitPct = 96;
      else if (m === 'split') targetSplitPct = 46;
      else targetSplitPct = 4;
    });
  });

  nicheBtns.forEach((btn) => {
    btn.addEventListener('click', () => setNiche(btn.dataset.niche));
  });

  const setSplitFromEvent = (clientX) => {
    const rect = viewport.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    targetSplitPct = Math.max(2, Math.min(98, pct));
    modeBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === 'split'));
  };

  viewport.addEventListener('pointerdown', (e) => {
    isDragging = true;
    viewport.setPointerCapture(e.pointerId);
    setSplitFromEvent(e.clientX);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (isDragging) setSplitFromEvent(e.clientX);
  });

  viewport.addEventListener('pointerup', () => { isDragging = false; });
  viewport.addEventListener('pointercancel', () => { isDragging = false; });

  // 3D Browser Tilt + Specular Sheen
  let mx = 0, my = 0, cmx = 0, cmy = 0;
  window.addEventListener('pointermove', (e) => {
    mx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    my = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    const rect = stage3d.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const sy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    stage3d.style.setProperty('--sx', `${sx.toFixed(1)}%`);
    stage3d.style.setProperty('--sy', `${sy.toFixed(1)}%`);
  }, { passive: true });

  // Live 3D Particle Sculpture Canvas INSIDE the "After" browser preview
  const miniCanvas = document.getElementById('mini-3d-canvas');
  const mctx = miniCanvas.getContext('2d');
  const palette = ['#2f6bff', '#d8b46a', '#c9d1de', '#2a6f82'];
  const pts3d = [];
  const N_PTS = 420;
  for (let i = 0; i < N_PTS; i++) {
    const t = (i / N_PTS) * Math.PI * 2;
    const ring = i % 3;
    if (ring === 0) {
      // Sculpted Torus Knot / Orbital Core
      const p = 2, q = 3;
      const r = 0.55 + 0.22 * Math.cos(q * t);
      pts3d.push({
        x: r * Math.cos(p * t) + (Math.random() - 0.5) * 0.08,
        y: r * Math.sin(p * t) + (Math.random() - 0.5) * 0.08,
        z: 0.28 * Math.sin(q * t) + (Math.random() - 0.5) * 0.08,
        size: 3 + Math.random() * 5,
        color: palette[i % palette.length],
        spin: Math.random() * Math.PI * 2,
      });
    } else {
      // Outer volumetric shell
      const phi = Math.acos(1 - 2 * Math.random());
      const theta = Math.random() * Math.PI * 2;
      const rad = 0.85 + Math.random() * 0.22;
      pts3d.push({
        x: rad * Math.sin(phi) * Math.cos(theta),
        y: rad * Math.sin(phi) * Math.sin(theta),
        z: rad * Math.cos(phi),
        size: 2.2 + Math.random() * 4.5,
        color: palette[i % palette.length],
        spin: Math.random() * Math.PI * 2,
      });
    }
  }

  // Background ambient wireframe triangles
  const bgCanvas = document.getElementById('test-bg-canvas');
  const bctx = bgCanvas.getContext('2d');
  const bgTris = Array.from({ length: 48 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    s: 5 + Math.random() * 14,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.008,
    vy: -0.00015 - Math.random() * 0.00025,
    color: palette[i % palette.length],
    alpha: 0.14 + Math.random() * 0.24,
  }));

  const resizeCanvases = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    bgCanvas.width = window.innerWidth * dpr;
    bgCanvas.height = window.innerHeight * dpr;
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const vrect = viewport.getBoundingClientRect();
    miniCanvas.width = Math.max(1, vrect.width * dpr);
    miniCanvas.height = Math.max(1, vrect.height * dpr);
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  window.addEventListener('resize', resizeCanvases);
  resizeCanvases();
  setNiche('finance');
  applySplit(46);

  let time = 0;
  const loop = () => {
    time += 0.014;
    cmx += (mx - cmx) * 0.07;
    cmy += (my - cmy) * 0.07;

    // Smooth split animation
    if (Math.abs(targetSplitPct - splitPct) > 0.05) {
      applySplit(splitPct + (targetSplitPct - splitPct) * 0.14);
    }

    // 3D Browser Tilt (subtle, architectural)
    stage3d.style.transform = `rotateX(${(-cmy * 4.5).toFixed(2)}deg) rotateY(${(cmx * 6.0).toFixed(2)}deg)`;

    // Draw background triangles
    const bw = window.innerWidth;
    const bh = window.innerHeight;
    bctx.clearRect(0, 0, bw, bh);
    for (const tr of bgTris) {
      tr.y += tr.vy;
      tr.rot += tr.vrot;
      if (tr.y < -0.05) tr.y = 1.05;
      bctx.save();
      bctx.translate(tr.x * bw + cmx * 16, tr.y * bh + cmy * 12);
      bctx.rotate(tr.rot);
      bctx.strokeStyle = tr.color;
      bctx.globalAlpha = tr.alpha;
      bctx.lineWidth = 1.1;
      bctx.beginPath();
      bctx.moveTo(0, -tr.s);
      bctx.lineTo(tr.s * 0.86, tr.s * 0.5);
      bctx.lineTo(-tr.s * 0.86, tr.s * 0.5);
      bctx.closePath();
      bctx.stroke();
      bctx.restore();
    }

    // Draw live 3D triangular particle sculpture inside "After" browser preview
    const vw = viewport.clientWidth || 1000;
    const vh = viewport.clientHeight || 540;
    mctx.clearRect(0, 0, vw, vh);
    const cx = vw * 0.74;
    const cy = vh * 0.52;
    const scale3d = Math.min(vw, vh) * 0.34;
    const ay = time * 0.45 + cmx * 0.65;
    const ax = 0.25 + cmy * 0.4;
    const cosY = Math.cos(ay), sinY = Math.sin(ay);
    const cosX = Math.cos(ax), sinX = Math.sin(ax);

    for (let i = 0; i < pts3d.length; i++) {
      const p = pts3d[i];
      // Rotate Y then X
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const persp = 2.8 / (2.8 - z2);
      const px = cx + x1 * scale3d * persp;
      const py = cy + y2 * scale3d * persp;
      const s = p.size * persp;

      mctx.save();
      mctx.translate(px, py);
      mctx.rotate(p.spin + time * 0.6);
      mctx.strokeStyle = p.color;
      mctx.globalAlpha = Math.max(0.18, Math.min(0.95, (z2 + 1.2) * 0.45));
      mctx.lineWidth = 1.25;
      mctx.beginPath();
      mctx.moveTo(0, -s);
      mctx.lineTo(s * 0.86, s * 0.5);
      mctx.lineTo(-s * 0.86, s * 0.5);
      mctx.closePath();
      mctx.stroke();
      mctx.restore();
    }

    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
})();
