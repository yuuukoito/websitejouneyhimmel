document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Index overlay (mobile-friendly nav) ---------- */
  const indexToggle = document.getElementById('indexToggle');
  const indexOverlay = document.getElementById('indexOverlay');

  indexToggle.addEventListener('click', () => {
    const isOpen = indexOverlay.classList.toggle('is-open');
    indexToggle.setAttribute('aria-expanded', isOpen);
  });
  indexOverlay.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      indexOverlay.classList.remove('is-open');
      indexToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- Ambient floating particles ---------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    const container = document.getElementById('particles');
    const count = window.innerWidth < 700 ? 10 : 18;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = (Math.random() * 5 + 3).toFixed(1);
      const left = (Math.random() * 100).toFixed(1);
      const duration = (Math.random() * 14 + 14).toFixed(1);
      const delay = (Math.random() * 18).toFixed(1);
      const dx = (Math.random() * 120 - 60).toFixed(0);
      p.style.setProperty('--s', `${size}px`);
      p.style.setProperty('--dur', `${duration}s`);
      p.style.setProperty('--delay', `${delay}s`);
      p.style.setProperty('--dx', `${dx}px`);
      p.style.left = `${left}%`;
      container.appendChild(p);
    }
  }

  /* ---------- Contact form ---------- */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('contactNote');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    note.textContent = 'Pesanmu tersimpan. Fitur pengiriman akan segera hadir.';
    form.reset();
  });

  /* ======================================================
     JOURNEY PATH — the winding road that draws itself
     as the visitor scrolls, with a traveler marker that
     walks along it and waypoints for each chapter.
  ====================================================== */
  const wrap = document.getElementById('journeyWrap');
  const rail = document.getElementById('journeyRail');
  const svg = document.getElementById('pathSvg');
  const pathBase = document.getElementById('pathBase');
  const pathProgress = document.getElementById('pathProgress');
  const waypointsBox = document.getElementById('waypoints');
  const traveler = document.getElementById('traveler');
  const sections = Array.from(document.querySelectorAll('.chapter'));
  const labels = ['Tentang', 'Karakter', 'Perjalanan', 'Warisan', 'Kutipan', 'Galeri', 'Kontak'];
  const VBW = 200; // viewBox width units

  let pathState = { points: [], totalLen: 0 };
  let waypointEls = [];

  function buildPathD(points) {
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1], p1 = points[i];
      const midY = (p0.y + p1.y) / 2;
      d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
    }
    return d;
  }

  function layoutPath() {
    const railRect = rail.getBoundingClientRect();
    const H = Math.max(rail.offsetHeight, 100);

    svg.setAttribute('viewBox', `0 0 ${VBW} ${H}`);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', H);

    const xs = [100, 30, 170, 30, 170, 30, 170];
    const points = [{ x: 100, y: 0 }];
    sections.forEach((sec, i) => {
      const rect = sec.getBoundingClientRect();
      const y = (rect.top - railRect.top) + rect.height * 0.18;
      points.push({ x: xs[i % xs.length], y: Math.max(0, y) });
    });

    const d = buildPathD(points);
    pathBase.setAttribute('d', d);
    pathProgress.setAttribute('d', d);

    const totalLen = pathProgress.getTotalLength();
    pathProgress.style.strokeDasharray = String(totalLen);
    pathProgress.style.strokeDashoffset = String(totalLen);

    pathState = { points, totalLen };

    waypointsBox.innerHTML = '';
    waypointEls = labels.map((label, i) => {
      const pt = points[i + 1];
      const el = document.createElement('div');
      el.className = 'waypoint';
      el.dataset.label = label;
      el.style.left = (pt.x / VBW * 100) + '%';
      el.style.top = pt.y + 'px';
      el.addEventListener('click', () => {
        sections[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      waypointsBox.appendChild(el);
      return el;
    });

    updateProgress();
  }

  let ticking = false;
  function updateProgress() {
    ticking = false;
    if (!pathState.totalLen) return;

    const railRect = rail.getBoundingClientRect();
    const railTopDoc = railRect.top + window.scrollY;
    const railHeight = rail.offsetHeight;
    const viewportRef = window.scrollY + window.innerHeight * 0.42;

    let progress = (viewportRef - railTopDoc) / railHeight;
    progress = Math.max(0, Math.min(1, progress));

    const offset = pathState.totalLen * (1 - progress);
    pathProgress.style.strokeDashoffset = String(offset);

    const pt = pathProgress.getPointAtLength(progress * pathState.totalLen);
    traveler.style.left = (pt.x / VBW * 100) + '%';
    traveler.style.top = pt.y + 'px';

    sections.forEach((sec, i) => {
      const secTopDoc = sec.getBoundingClientRect().top + window.scrollY;
      waypointEls[i].classList.toggle('is-active', viewportRef >= secTopDoc);
    });
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateProgress);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layoutPath, 150);
  });

  layoutPath();
  const images = document.querySelectorAll('img');
  let loaded = 0;
  images.forEach(img => {
    if (img.complete) { loaded++; }
    else img.addEventListener('load', () => { layoutPath(); });
  });
  window.addEventListener('load', layoutPath);
  setTimeout(layoutPath, 400);
  setTimeout(layoutPath, 1200);

});