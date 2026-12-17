(() => {
  'use strict';

  const START_TIME = 0.01;
  const END_MARGIN = 0.03;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Section 1: Hero Video
  const heroRunway = document.getElementById('heroRunway');
  const heroVideo = document.getElementById('heroVideo');
  const heroShell = document.getElementById('heroShell');
  const beats = [
    document.getElementById('beat0'),
    document.getElementById('beat1'),
    document.getElementById('beat2'),
  ];

  // Section 2: Sunlit Temple BG + Scroll-Revealed Invitation
  const inviteRunway = document.getElementById('inviteRunway');
  const templeBgWrap = document.getElementById('templeBgWrap');
  const templeBgImg = document.getElementById('templeBgImg');
  const invBothNames = document.getElementById('invBothNames');
  const invBlessing = document.getElementById('invBlessing');
  const invTiming = document.getElementById('invTiming');

  // Section 3: HDR Couple Video
  const coupleRunway = document.getElementById('coupleRunway');
  const coupleVideo = document.getElementById('coupleVideo');
  const coupleShell = document.getElementById('coupleShell');

  // Section 5: HD Reception Video
  const receptionRunway = document.getElementById('receptionRunway');
  const receptionVideo = document.getElementById('receptionVideo');
  const receptionShell = document.getElementById('receptionShell');

  // Section 4: Marigold Mandap Remaining Section
  const mandapRunway = document.getElementById('mandapRunway');
  const mandapBgWrap = document.getElementById('mandapBgWrap');
  const mandapHead = document.getElementById('mandapHead');
  const mandapSchedule = document.getElementById('mandapSchedule');
  const mandapCountdown = document.getElementById('mandapCountdown');
  const mandapActions = document.getElementById('mandapActions');
  const replayTopBtn = document.getElementById('replayTopBtn');

  const createVideoState = (runway, video, shell, defaultDuration, maxZoom) => ({
    runway,
    video,
    shell,
    duration: defaultDuration,
    desiredTime: START_TIME,
    target: 0,
    smooth: 0,
    maxZoom,
  });

  const heroState = createVideoState(heroRunway, heroVideo, heroShell, 10.0, 0.10);
  const coupleState = createVideoState(coupleRunway, coupleVideo, coupleShell, 10.0, 0.06);
  const receptionState = createVideoState(receptionRunway, receptionVideo, receptionShell, 13.15, 0.05);
  const videoStates = [heroState, coupleState, receptionState];

  let inviteTarget = 0;
  let inviteSmooth = 0;
  let mandapTarget = 0;
  let mandapSmooth = 0;

  videoStates.forEach((st) => {
    const vid = st.video;
    if (!vid) return;
    const init = () => {
      vid.pause();
      if (Number.isFinite(vid.duration) && vid.duration > 0.2) {
        st.duration = vid.duration;
      }
      if (Math.abs(vid.currentTime - START_TIME) > 0.015) {
        vid.currentTime = START_TIME;
      }
    };
    if (vid.readyState >= 1) init();
    vid.addEventListener('loadedmetadata', init);
    vid.addEventListener('loadeddata', () => {
      if (st.target < 0.005) init();
    });
    vid.addEventListener('seeked', () => {
      if (Math.abs(vid.currentTime - st.desiredTime) > 0.015) {
        vid.currentTime = st.desiredTime;
      }
    });
  });

  // Unlock mobile Safari/Chrome video scrubbing on first user touch
  const unlockMobileVideos = () => {
    videoStates.forEach((st) => {
      const vid = st.video;
      if (!vid) return;
      const p = vid.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          vid.pause();
          vid.currentTime = st.desiredTime;
        }).catch(() => {});
      }
    });
  };
  window.addEventListener('touchstart', unlockMobileVideos, { once: true, passive: true });
  window.addEventListener('pointerdown', unlockMobileVideos, { once: true, passive: true });

  const sectionProgress = (el) => {
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    return clamp((window.scrollY - top) / scrollable, 0, 1);
  };

  const updateScrollTargets = () => {
    heroState.target = sectionProgress(heroState.runway);
    inviteTarget = sectionProgress(inviteRunway);
    coupleState.target = sectionProgress(coupleState.runway);
    mandapTarget = sectionProgress(mandapRunway);
    receptionState.target = sectionProgress(receptionState.runway);
  };

  window.addEventListener('scroll', updateScrollTargets, { passive: true });
  window.addEventListener('resize', updateScrollTargets, { passive: true });

  /* ========================================================================
     Floating Golden Sunbeam Motes on Section 2
     ======================================================================== */
  const canvas = document.getElementById('inviteParticles');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const motes = [];
  const MOTE_COUNT = prefersReducedMotion ? 10 : 34;

  const resizeCanvas = () => {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  if (canvas) {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    for (let i = 0; i < MOTE_COUNT; i++) {
      motes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(Math.random() * 0.35 + 0.12),
        r: Math.random() * 2.2 + 1.0,
        alpha: Math.random() * 0.45 + 0.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  const drawMotes = (timeSec) => {
    if (!ctx || !canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (const m of motes) {
      m.x += m.vx;
      m.y += m.vy;
      if (m.y < -20) m.y = h + 20;
      if (m.x < -20) m.x = w + 20;
      if (m.x > w + 20) m.x = -20;

      const a = m.alpha * (0.7 + 0.3 * Math.sin(timeSec * 2 + m.phase));
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3);
      g.addColorStop(0, `rgba(255, 240, 198, ${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 226, 154, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  /* ========================================================================
     Beat & Reveal Helpers
     ======================================================================== */
  const setBeat = (el, vis, shiftY) => {
    if (!el) return;
    const c = clamp(vis, 0, 1);
    el.style.opacity = c.toFixed(3);
    el.style.visibility = c <= 0.01 ? 'hidden' : 'visible';
    el.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${lerp(0.96, 1, c).toFixed(4)})`;
    el.style.filter = c < 0.96 ? `blur(${((1 - c) * 3).toFixed(2)}px)` : 'none';
    el.classList.toggle('is-active', c > 0.35);
    el.setAttribute('aria-hidden', String(c <= 0.35));
  };

  const windowAlpha = (p, start, inEnd, outStart, end) => {
    if (p < start || p > end) return 0;
    if (p < inEnd) return easeOutCubic((p - start) / (inEnd - start));
    if (p > outStart) return 1 - easeOutCubic((p - outStart) / (end - outStart));
    return 1;
  };

  const revealEl = (el, progress, start, end) => {
    if (!el) return;
    const t = easeOutCubic(clamp((progress - start) / (end - start), 0, 1));
    el.style.opacity = t.toFixed(3);
    el.style.transform = `translate3d(0, ${((1 - t) * 20).toFixed(1)}px, 0)`;
  };

  /* ========================================================================
     60fps Render Loop
     ======================================================================== */
  const render = (nowMs) => {
    const damp = prefersReducedMotion ? 1 : 0.09;

    for (const st of videoStates) {
      st.smooth = lerp(st.smooth, st.target, damp);
      if (Math.abs(st.target - st.smooth) < 0.0001) st.smooth = st.target;

      const maxPlayable = Math.max(START_TIME + 0.1, st.duration - END_MARGIN);
      st.desiredTime = clamp(
        START_TIME + st.smooth * (maxPlayable - START_TIME),
        START_TIME,
        maxPlayable
      );

      if (st.video && st.video.readyState >= 1) {
        if (!st.video.seeking && Math.abs(st.video.currentTime - st.desiredTime) > 0.012) {
          st.video.currentTime = st.desiredTime;
        }
      }

      if (st.shell) {
        const zoom = 1.0 + st.smooth * st.maxZoom;
        st.shell.style.transform = `translate3d(0, 0, 0) scale(${zoom.toFixed(4)})`;
      }
    }

    inviteSmooth = lerp(inviteSmooth, inviteTarget, damp);
    if (Math.abs(inviteTarget - inviteSmooth) < 0.0001) inviteSmooth = inviteTarget;

    mandapSmooth = lerp(mandapSmooth, mandapTarget, damp);
    if (Math.abs(mandapTarget - mandapSmooth) < 0.0001) mandapSmooth = mandapTarget;

    // Part 1: Hero Text Beats
    const hs = heroState.smooth;
    const b0 = hs < 0.18 ? 1 : clamp(1 - (hs - 0.18) / 0.12, 0, 1);
    const b1 = windowAlpha(hs, 0.32, 0.41, 0.54, 0.63);
    const b2 = clamp((hs - 0.66) / 0.11, 0, 1);
    setBeat(beats[0], b0, (1 - b0) * -22);
    setBeat(beats[1], b1, (1 - b1) * 20);
    setBeat(beats[2], b2, (1 - b2) * 20);

    // Part 2: Sunlit Temple BG + Simultaneous Ramesh & Aruna Scroll Reveal
    const ip = inviteSmooth;
    if (templeBgImg) {
      templeBgImg.style.objectPosition = `50% ${lerp(24, 58, ip).toFixed(1)}%`;
    }
    if (templeBgWrap) {
      templeBgWrap.style.transform = `translate3d(0, 0, 0) scale(${lerp(1.0, 1.05, ip).toFixed(4)})`;
    }

    // Both Ramesh & Aruna + their parents reveal TOGETHER first
    revealEl(invBothNames, ip, 0.08, 0.34);
    revealEl(invBlessing, ip, 0.36, 0.62);
    revealEl(invTiming, ip, 0.60, 0.84);

    drawMotes(nowMs * 0.001);

    // Part 4: Marigold Mandap Arch Section Reveal (keep arch pinned 1:1 to edges)
    const mp = mandapSmooth;
    if (mandapBgWrap) {
      mandapBgWrap.style.transform = 'translate3d(0, 0, 0) scale(1)';
    }
    revealEl(mandapHead, mp, 0.06, 0.28);
    revealEl(mandapSchedule, mp, 0.24, 0.48);
    revealEl(mandapCountdown, mp, 0.44, 0.68);
    revealEl(mandapActions, mp, 0.62, 0.84);

    requestAnimationFrame(render);
  };

  // Live Wedding Countdown to Dec 18, 2026 07:30 IST
  const weddingEpoch = new Date('2026-12-18T07:30:00+05:30').getTime();
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');
  const tickCountdown = () => {
    const diff = Math.max(0, weddingEpoch - Date.now());
    const pad = (n) => String(n).padStart(2, '0');
    if (cdDays) cdDays.textContent = pad(Math.floor(diff / 86400000));
    if (cdHours) cdHours.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    if (cdMins) cdMins.textContent = pad(Math.floor((diff % 3600000) / 60000));
    if (cdSecs) cdSecs.textContent = pad(Math.floor((diff % 60000) / 1000));
  };
  tickCountdown();
  setInterval(tickCountdown, 1000);

  if (replayTopBtn) {
    replayTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  updateScrollTargets();
  requestAnimationFrame(render);
})();
