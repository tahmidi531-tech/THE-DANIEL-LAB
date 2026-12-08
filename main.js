/* =========================================================
   THE DANIEL LAB — interaction layer
   Vanilla JavaScript. No frameworks, no dependencies.
   ========================================================= */
'use strict';

(() => {
  const doc = document.documentElement;
  const body = document.body;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const pad = (n, len = 2) => String(n).padStart(len, '0');
  const EMAIL = 'tahmidi531@gmail.com';
  const PHONE = '01636959551';
  const WHATSAPP = 'https://wa.me/8801636959551';

  function gmailCompose(subject = '', bodyText = '') {
    const params = new URLSearchParams({ view: 'cm', fs: '1', to: EMAIL });
    if (subject) params.set('su', subject);
    if (bodyText) params.set('body', bodyText);
    return `https://mail.google.com/mail/?${params.toString()}`;
  }

  /* -------------------------------------------------------
     01. PRELOADER
     ------------------------------------------------------- */
  const preloader = $('#preloader');
  const preloaderBar = $('#preloader-bar');
  const preloaderPercent = $('#preloader-percent');
  const preloaderStatus = $('#preloader-status');
  const preloaderSkip = $('#preloader-skip');
  let preloaderFinished = false;

  function setPreloaderProgress(value) {
    const p = Math.max(0, Math.min(100, value));
    if (preloaderBar) preloaderBar.style.width = `${p}%`;
    if (preloaderPercent) preloaderPercent.textContent = `${pad(Math.round(p), 3)}%`;
    if (preloaderStatus) {
      let label = 'BOOTING CORE';
      if (p >= 22) label = 'MOUNTING ASSETS';
      if (p >= 50) label = 'CALIBRATING INTERFACE';
      if (p >= 76) label = 'RUNNING FINAL CHECKS';
      if (p >= 97) label = 'SYSTEM READY';
      preloaderStatus.textContent = label;
    }
  }

  function finishPreloader() {
    if (preloaderFinished) return;
    preloaderFinished = true;
    setPreloaderProgress(100);
    window.setTimeout(() => {
      if (preloader) preloader.classList.add('is-done');
      doc.classList.remove('js-loading');
      doc.classList.add('is-ready');
      window.setTimeout(() => preloader?.remove(), 900);
    }, 140);
  }

  if (preloader) {
    const started = performance.now();
    let loaded = document.readyState === 'complete';
    const minDuration = reduceMotion.matches ? 240 : 1850;
    const maxDuration = reduceMotion.matches ? 700 : 4200;

    window.addEventListener('load', () => { loaded = true; }, { once: true });

    const paint = (now) => {
      if (preloaderFinished) return;
      const elapsed = now - started;
      let progress;
      if (loaded && elapsed >= minDuration) {
        progress = 100;
      } else {
        progress = Math.min(loaded ? 99 : 88, (elapsed / minDuration) * 100);
      }
      setPreloaderProgress(progress);
      if (progress >= 100 || elapsed >= maxDuration) {
        finishPreloader();
        return;
      }
      window.requestAnimationFrame(paint);
    };
    window.requestAnimationFrame(paint);

    preloaderSkip?.addEventListener('click', finishPreloader);
    document.addEventListener('keydown', (event) => {
      if (!preloaderFinished && (event.key === 'Escape' || event.key === 'Enter')) {
        finishPreloader();
      }
    });
  } else {
    doc.classList.remove('js-loading');
    doc.classList.add('is-ready');
  }

  /* -------------------------------------------------------
     02. LIVE AGE + BIRTHDAY COUNTDOWN
     ------------------------------------------------------- */
  const BIRTH = { year: 2009, month: 6, day: 3 };
  const DAY_MS = 24 * 60 * 60 * 1000;

  function calculateAge(now) {
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    let years = year - BIRTH.year;
    let months = month - BIRTH.month;
    let days = day - BIRTH.day;

    if (days < 0) {
      months -= 1;
      const daysInPreviousMonth = new Date(year, month - 1, 0).getDate();
      days += daysInPreviousMonth;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    return { years: Math.max(0, years), months: Math.max(0, months), days: Math.max(0, days) };
  }

  function getBirthdayData(now) {
    const year = now.getFullYear();
    const today = new Date(year, now.getMonth(), now.getDate());
    const thisYearsBirthday = new Date(year, BIRTH.month - 1, BIRTH.day);
    const isBirthdayToday = now.getMonth() === BIRTH.month - 1 && now.getDate() === BIRTH.day;
    let target = thisYearsBirthday;

    if (!isBirthdayToday && today > thisYearsBirthday) {
      target = new Date(year + 1, BIRTH.month - 1, BIRTH.day);
    }

    let remaining = Math.max(0, target.getTime() - now.getTime());
    if (isBirthdayToday) remaining = 0;

    const days = Math.floor(remaining / DAY_MS);
    const hours = Math.floor((remaining % DAY_MS) / (60 * 60 * 1000));
    const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((remaining % (60 * 1000)) / 1000);
    const turning = target.getFullYear() - BIRTH.year;

    const nextLabel = isBirthdayToday
      ? 'TODAY · JUNE 03'
      : target.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase().replace(/ /g, ' ');

    return { days, hours, minutes, seconds, turning, nextLabel, isBirthdayToday };
  }

  function updateAge() {
    const now = new Date();
    const age = calculateAge(now);
    const birthday = getBirthdayData(now);

    $$('[data-age-years]').forEach((el) => { el.textContent = String(age.years); });
    $$('[data-age-months]').forEach((el) => { el.textContent = pad(age.months); });
    $$('[data-age-days]').forEach((el) => { el.textContent = pad(age.days); });
    $$('[data-age-short]').forEach((el) => {
      el.textContent = `${age.years}Y ${pad(age.months)}M ${pad(age.days)}D`;
    });
    $$('[data-countdown-compact]').forEach((el) => {
      el.textContent = `${birthday.days}D : ${pad(birthday.hours)}H : ${pad(birthday.minutes)}M : ${pad(birthday.seconds)}S`;
    });
    $$('[data-cd-days]').forEach((el) => { el.textContent = String(birthday.days); });
    $$('[data-cd-hours]').forEach((el) => { el.textContent = pad(birthday.hours); });
    $$('[data-cd-minutes]').forEach((el) => { el.textContent = pad(birthday.minutes); });
    $$('[data-cd-seconds]').forEach((el) => { el.textContent = pad(birthday.seconds); });
    $$('[data-turning]').forEach((el) => { el.textContent = String(birthday.turning); });
    $$('[data-next-birthday]').forEach((el) => { el.textContent = birthday.nextLabel; });
    doc.classList.toggle('is-birthday', birthday.isBirthdayToday);
  }

  updateAge();
  window.setInterval(updateAge, 1000);

  /* -------------------------------------------------------
     03. KUSHTIA LOCAL CLOCK
     ------------------------------------------------------- */
  function updateLocalClock() {
    const clock = $('[data-local-time]');
    if (!clock) return;
    let text;
    try {
      text = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(new Date());
    } catch (error) {
      const now = new Date();
      const hours = now.getHours();
      const suffix = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      text = `${pad(hour12)}:${pad(now.getMinutes())}:${pad(now.getSeconds())} ${suffix}`;
    }
    clock.textContent = text;
  }
  updateLocalClock();
  window.setInterval(updateLocalClock, 1000);

  /* -------------------------------------------------------
     04. HERO PARTICLE CANVAS
     ------------------------------------------------------- */
  const hero = $('#home');
  const canvas = $('#hero-canvas');

  if (canvas && hero) {
    const ctx = canvas.getContext('2d');
    const state = {
      width: 0,
      height: 0,
      dpr: 1,
      particles: [],
      pointer: { x: -9999, y: -9999, active: false },
      raf: 0,
      visible: true
    };

    const palette = [
      'rgba(255, 0, 60, 0.7)',
      'rgba(255, 215, 0, 0.65)',
      'rgba(255, 255, 255, 0.55)',
      'rgba(220, 20, 60, 0.55)'
    ];

    function makeParticle() {
      return {
        x: Math.random() * state.width,
        y: Math.random() * state.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 1.6 + 0.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: Math.random() * 0.45 + 0.2
      };
    }

    function resizeCanvas() {
      const rect = hero.getBoundingClientRect();
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = Math.max(1, rect.width);
      state.height = Math.max(1, rect.height);
      canvas.width = Math.floor(state.width * state.dpr);
      canvas.height = Math.floor(state.height * state.dpr);
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      const count = Math.min(78, Math.max(24, Math.floor(state.width / 20)));
      state.particles = Array.from({ length: count }, makeParticle);
      if (reduceMotion.matches) drawParticles();
    }

    function drawParticles() {
      ctx.clearRect(0, 0, state.width, state.height);
      const particles = state.particles;
      const linkDistance = Math.min(130, state.width / 9);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distance = Math.hypot(dx, dy);
          if (distance < linkDistance) {
            const alpha = (1 - distance / linkDistance) * 0.07;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }

      particles.forEach((p) => {
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    }

    function animateParticles() {
      state.raf = 0;
      if (!state.visible || document.hidden || reduceMotion.matches) {
        if (reduceMotion.matches) drawParticles();
        return;
      }

      ctx.clearRect(0, 0, state.width, state.height);
      const particles = state.particles;
      const linkDistance = Math.min(130, state.width / 9);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (state.pointer.active) {
          const dx = p.x - state.pointer.x;
          const dy = p.y - state.pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 110 && distance > 0.01) {
            const force = (110 - distance) / 110;
            p.x += (dx / distance) * force * 0.85;
            p.y += (dy / distance) * force * 0.85;
          }
        }

        if (p.x < -10) p.x = state.width + 10;
        if (p.x > state.width + 10) p.x = -10;
        if (p.y < -10) p.y = state.height + 10;
        if (p.y > state.height + 10) p.y = -10;
      });

      ctx.clearRect(0, 0, state.width, state.height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const distance = Math.hypot(p.x - q.x, p.y - q.y);
          if (distance < linkDistance) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 215, 0, ${(1 - distance / linkDistance) * 0.07})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }

      particles.forEach((p) => {
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      state.raf = window.requestAnimationFrame(animateParticles);
    }

    function startParticles() {
      if (!state.raf && !reduceMotion.matches) state.raf = window.requestAnimationFrame(animateParticles);
      if (reduceMotion.matches) drawParticles();
    }

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      state.pointer.x = event.clientX - rect.left;
      state.pointer.y = event.clientY - rect.top;
      state.pointer.active = true;
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      state.pointer.active = false;
      state.pointer.x = -9999;
      state.pointer.y = -9999;
    });

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeCanvas();
        startParticles();
      }, 180);
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          state.visible = entry.isIntersecting;
          if (state.visible) {
            startParticles();
          } else if (state.raf) {
            window.cancelAnimationFrame(state.raf);
            state.raf = 0;
          }
        });
      }, { threshold: 0 }).observe(hero);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.raf) {
        window.cancelAnimationFrame(state.raf);
        state.raf = 0;
      } else if (!document.hidden && state.visible) {
        startParticles();
      }
    });

    resizeCanvas();
    startParticles();
  }

  /* -------------------------------------------------------
     05. CURSOR GLOW + HERO TILT
     ------------------------------------------------------- */
  const cursorGlow = $('#cursor-glow');
  if (cursorGlow && finePointer.matches && !reduceMotion.matches) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let glowRaf = 0;

    const moveGlow = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
        glowRaf = window.requestAnimationFrame(moveGlow);
      } else {
        glowRaf = 0;
      }
    };

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      cursorGlow.classList.add('is-visible');
      if (!glowRaf) glowRaf = window.requestAnimationFrame(moveGlow);
    }, { passive: true });

    document.addEventListener('mouseleave', () => cursorGlow.classList.remove('is-visible'));
  }

  const tiltElement = $('[data-tilt]');
  if (tiltElement && finePointer.matches) {
    let tiltRaf = 0;
    let nextX = 0;
    let nextY = 0;

    const applyTilt = () => {
      tiltRaf = 0;
      tiltElement.style.setProperty('--rx', `${nextY.toFixed(3)}deg`);
      tiltElement.style.setProperty('--ry', `${nextX.toFixed(3)}deg`);
    };

    tiltElement.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || reduceMotion.matches) return;
      const rect = tiltElement.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      nextX = px * 7;
      nextY = py * -7;
      if (!tiltRaf) tiltRaf = window.requestAnimationFrame(applyTilt);
    });

    tiltElement.addEventListener('pointerleave', () => {
      tiltElement.style.setProperty('--rx', '0deg');
      tiltElement.style.setProperty('--ry', '0deg');
    });
  }

  /* -------------------------------------------------------
     06. VISUALIZER BARS (project cover)
     ------------------------------------------------------- */
  const vizBars = $$('#viz-bars span');
  vizBars.forEach((bar) => {
    const scale = 0.2 + Math.random() * 0.8;
    const duration = 0.5 + Math.random() * 1.1;
    const delay = -(Math.random() * 1.6);
    bar.style.setProperty('--scale', scale.toFixed(2));
    bar.style.setProperty('--dur', `${duration.toFixed(2)}s`);
    bar.style.setProperty('--delay', `${delay.toFixed(2)}s`);
  });

  /* Project cover mini countdown */
  const loginTimer = $('.login-timer span');
  if (loginTimer) {
    let remaining = 9 * 60 + 59;
    window.setInterval(() => {
      remaining = remaining > 0 ? remaining - 1 : 9 * 60 + 59;
      loginTimer.textContent = `${pad(Math.floor(remaining / 60))}:${pad(remaining % 60)}`;
    }, 1000);
  }

  /* -------------------------------------------------------
     07. TOAST SYSTEM
     ------------------------------------------------------- */
  function ensureToastHost() {
    const stack = $('#toast-stack');
    if (!stack) return;
    const openDialog = document.querySelector('dialog[open]');
    if (openDialog && !openDialog.contains(stack)) {
      openDialog.appendChild(stack);
    } else if (!openDialog && stack.parentElement !== body) {
      body.appendChild(stack);
    }
  }

  function showToast(message, type = 'info', label = '') {
    const stack = $('#toast-stack');
    if (!stack) return;
    ensureToastHost();

    const defaults = {
      success: 'SIGNAL CONFIRMED',
      error: 'TRANSMISSION ERROR',
      info: 'SYSTEM NOTE'
    };
    const icons = { success: 'i-check', error: 'i-close', info: 'i-spark' };

    while (stack.children.length >= 3) {
      stack.firstElementChild?.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast is-${type}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <span class="toast__icon"><svg class="icon" aria-hidden="true"><use href="#${icons[type] || icons.info}"></use></svg></span>
      <div class="toast__body">
        <span class="toast__label"></span>
        <p class="toast__message"></p>
      </div>
      <button class="toast__close" type="button" aria-label="Dismiss notification">
        <svg class="icon" aria-hidden="true"><use href="#i-close"></use></svg>
      </button>
      <span class="toast__bar" aria-hidden="true"></span>
    `;
    toast.querySelector('.toast__label').textContent = label || defaults[type] || defaults.info;
    toast.querySelector('.toast__message').textContent = message;

    let dismissTimer = 0;
    const dismiss = () => {
      if (!toast.isConnected || toast.classList.contains('is-leaving')) return;
      window.clearTimeout(dismissTimer);
      toast.classList.add('is-leaving');
      window.setTimeout(() => toast.remove(), 320);
    };

    toast.querySelector('.toast__close').addEventListener('click', dismiss);
    stack.appendChild(toast);
    dismissTimer = window.setTimeout(dismiss, 4800);
  }

  function syncScrollLock() {
    const menuOpen = $('#mobile-menu')?.classList.contains('is-open');
    const dialogOpen = Boolean(document.querySelector('dialog[open]'));
    body.classList.toggle('no-scroll', Boolean(menuOpen || dialogOpen));
  }

  $$('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      const stack = $('#toast-stack');
      if (stack && stack.parentElement !== body) body.appendChild(stack);
      syncScrollLock();
    });
  });

  /* -------------------------------------------------------
     08. HEADER, SCROLL PROGRESS & ACTIVE NAV
     ------------------------------------------------------- */
  const header = $('#site-header');
  const progressBar = $('#scroll-progress-bar');
  const navLinks = $$('.desktop-nav .nav-link');
  const sections = navLinks
    .map((link) => $(link.getAttribute('href')))
    .filter(Boolean);
  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) header.classList.toggle('is-scrolled', scrollY > 22);

    if (progressBar) {
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      progressBar.style.width = `${(progress * 100).toFixed(2)}%`;
    }

    if (sections.length) {
      const probe = scrollY + window.innerHeight * 0.34;
      let current = sections[0];
      sections.forEach((section) => {
        if (section.offsetTop <= probe) current = section;
      });
      if (window.innerHeight + scrollY >= doc.scrollHeight - 8) {
        current = sections[sections.length - 1];
      }
      navLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${current.id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }
  }

  function requestScrollUI() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI);
  updateScrollUI();

  /* -------------------------------------------------------
     09. MOBILE MENU
     ------------------------------------------------------- */
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  let lastMenuFocus = null;

  function getMenuFocusables() {
    if (!mobileMenu) return [];
    return $$('a[href], button:not([disabled])', mobileMenu).filter((el) => el.offsetParent !== null);
  }

  function closeMenu(restoreFocus = true) {
    if (!mobileMenu || !mobileMenu.classList.contains('is-open')) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle?.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation menu');
    syncScrollLock();
    if (restoreFocus && lastMenuFocus) lastMenuFocus.focus({ preventScroll: true });
  }

  function openMenu() {
    if (!mobileMenu || !menuToggle) return;
    lastMenuFocus = document.activeElement;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation menu');
    syncScrollLock();
    const focusables = getMenuFocusables();
    window.setTimeout(() => focusables[0]?.focus({ preventScroll: true }), 80);
  }

  menuToggle?.addEventListener('click', () => {
    if (mobileMenu?.classList.contains('is-open')) closeMenu();
    else openMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (!mobileMenu?.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      closeMenu();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = getMenuFocusables();
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu(false);
  }, { passive: true });

  /* -------------------------------------------------------
     10. SMOOTH ANCHOR SCROLL
     ------------------------------------------------------- */
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    if (!hash || hash.length < 2) return;
    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    closeMenu(false);
    target.scrollIntoView({
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
      block: 'start'
    });
    try {
      history.replaceState(null, '', hash);
    } catch (error) {
      // history may be unavailable in local file contexts
    }
  });

  /* -------------------------------------------------------
     11. SCROLL REVEAL
     ------------------------------------------------------- */
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('in-view'));
  }

  /* -------------------------------------------------------
     12. PROJECT FILTERS
     ------------------------------------------------------- */
  const filterButtons = $$('.filter-btn');
  const projectCards = $$('.project-card');
  const workCount = $('#work-count');

  function applyProjectFilter(filter) {
    let visible = 0;
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    projectCards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-filtered', !show);
      if (show) {
        visible += 1;
        if (!reduceMotion.matches && typeof card.animate === 'function') {
          card.animate(
            [
              { opacity: 0, transform: 'translateY(10px)' },
              { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        }
      }
    });

    if (workCount) {
      workCount.textContent = `SHOWING ${pad(visible)} / ${pad(projectCards.length)} FILES`;
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyProjectFilter(button.dataset.filter || 'all'));
  });

  /* -------------------------------------------------------
     13. PROJECT CASE FILES
     ------------------------------------------------------- */
  const projectModal = $('#project-modal');
  const projectData = {
    reaction: {
      title: 'Reaction Access Login Portal',
      kicker: 'PRJ—001 // CASE FILE',
      status: 'LIVE',
      accent: 'red',
      tags: ['Access Portal', 'Interaction', 'Real-time Approval'],
      summary: 'A cyber-styled authentication gateway under Tahmid Creation, with flying reaction emojis, a 10-minute countdown and Google Sheets approval in real time.',
      description: 'Part security gate, part performance. The portal turns a plain login request into a themed interaction: reaction emojis fly across the screen, a ten-minute timer creates urgency, and every request is pushed to a Google Sheets approval queue. Admin approval is reflected back to the applicant without a dedicated server.',
      features: [
        'Animated flying reaction emoji layer',
        'Ten-minute live countdown experience',
        'Custom registration and access-request flow',
        'Google Sheets approval dashboard',
        'Status syncing for pending / approved / denied',
        'Fully responsive cyberpunk interface'
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Apps Script', 'Google Sheets'],
      year: '2026',
      role: 'UI design · Interaction design · Build'
    },
    visualizer: {
      title: '120 FPS Neon Audio Beat Visualizer',
      kicker: 'PRJ—002 // CASE FILE',
      status: 'LIVE EXPERIMENT',
      accent: 'violet',
      tags: ['Web Audio', 'Motion', 'Canvas'],
      summary: 'A pitch-black audio playground where every beat becomes multi-colour neon light — built for high-refresh smoothness and pure visual noise.',
      description: 'The visualizer reads live frequency data from the Web Audio API and translates it into neon bar motion on a pitch-black stage. The colour system cycles between crimson, gold and electric violet, while the render loop is tuned for high-refresh displays. It is the lab at its most experimental: sound first, interface second.',
      features: [
        'Web Audio API analyser for live frequency data',
        'Multi-colour neon bar system',
        'High-refresh rendering tuned for 120 FPS',
        'Pitch-black, glow-driven visual stage',
        'Responsive layout that keeps the beat visible',
        'No external visual libraries — just code'
      ],
      stack: ['JavaScript', 'Web Audio API', 'Canvas', 'CSS Animations'],
      year: '2026',
      role: 'Creative direction · Code · Motion'
    },
    eisc: {
      title: 'EISC Panel',
      kicker: 'PRJ—003 // CASE FILE',
      status: 'ACTIVE BUILD',
      accent: 'gold',
      tags: ['Web Directory', 'Community', 'Profiles'],
      summary: 'A themed web directory connecting Educare Ideal School & College peers through personal profiles and photos in one school-wide hub.',
      description: 'A digital home for a school community. EISC Panel organises peers into a searchable, visually consistent directory with profiles and photos. The goal is simple: make it easier to find, recognise and connect with the people around you, without handing the whole experience to a generic social network.',
      features: [
        'Structured peer profile directory',
        'Profile photo presentation',
        'Themed, mobile-friendly interface',
        'School-focused navigation and grouping',
        'Fast static front-end',
        'Designed for easy expansion each batch'
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design'],
      year: '2026',
      role: 'Concept · UI design · Front-end'
    },
    community: {
      title: 'Community Group Discussion App',
      kicker: 'PRJ—004 // CASE FILE',
      status: 'BETA',
      accent: 'red',
      tags: ['Platform', 'Registration', 'Sheets Backend'],
      summary: 'A real-time web discussion platform with custom user registration and a Google Sheets backend — a group space that lives anywhere.',
      description: 'A lightweight community platform for groups that need their own space. Registration is custom-built, messages are stored through Apps Script into Google Sheets, and the interface updates without a traditional database stack. It is a practical experiment in how far a static site plus Google Workspace can go.',
      features: [
        'Custom user registration flow',
        'Real-time group discussion threads',
        'Google Sheets as the data layer',
        'Apps Script API endpoints',
        'Session-aware posting interface',
        'Responsive, themeable front-end'
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Apps Script', 'Google Sheets'],
      year: '2026',
      role: 'Architecture · UI · Build'
    }
  };

  let lastProjectTrigger = null;

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    syncScrollLock();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      syncScrollLock();
    }
  }

  function openProject(key, trigger) {
    const data = projectData[key];
    if (!data || !projectModal) return;
    lastProjectTrigger = trigger || document.activeElement;

    projectModal.dataset.accent = data.accent || 'gold';
    projectModal.dataset.activeProject = key;
    $('#project-modal-kicker').textContent = data.kicker;
    $('#project-modal-status').textContent = data.status;
    $('#project-modal-title').textContent = data.title;
    $('#project-modal-summary').textContent = data.summary;
    $('#project-modal-description').textContent = data.description;
    $('#project-modal-year').textContent = data.year;
    $('#project-modal-role').textContent = data.role;

    const tags = $('#project-modal-tags');
    tags.replaceChildren();
    data.tags.forEach((tag) => {
      const span = document.createElement('span');
      span.textContent = tag;
      tags.appendChild(span);
    });

    const features = $('#project-modal-features');
    features.replaceChildren();
    data.features.forEach((feature) => {
      const li = document.createElement('li');
      li.textContent = feature;
      features.appendChild(li);
    });

    const stack = $('#project-modal-stack');
    stack.replaceChildren();
    data.stack.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      stack.appendChild(li);
    });

    const mail = $('#project-modal-mail');
    if (mail) {
      const subject = `Project enquiry — ${data.title}`;
      const message = `Hi Daniel,\n\nI'd like to know more about "${data.title}" and request a walkthrough.\n\nThanks!`;
      mail.href = gmailCompose(subject, message);
      mail.target = '_blank';
      mail.rel = 'noopener noreferrer';
    }

    openDialog(projectModal);
    projectModal.scrollTop = 0;
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-project-open]');
    if (trigger) {
      event.preventDefault();
      openProject(trigger.dataset.projectOpen, trigger);
    }
  });

  projectModal?.querySelectorAll('[data-modal-close]').forEach((button) => {
    button.addEventListener('click', () => closeDialog(projectModal));
  });

  projectModal?.addEventListener('click', (event) => {
    if (event.target === projectModal) closeDialog(projectModal);
  });

  projectModal?.addEventListener('close', () => {
    syncScrollLock();
    if (lastProjectTrigger && document.contains(lastProjectTrigger)) {
      lastProjectTrigger.focus({ preventScroll: true });
    }
  });

  const demoLink = projectModal?.querySelector('[data-demo-link]');
  demoLink?.addEventListener('click', () => {
    const key = projectModal?.dataset.activeProject;
    const title = key ? projectData[key]?.title : 'This build';
    showToast(
      `${title} is in active QA. Live deployment links are shared privately — ask for a walkthrough and I'll send the build.`,
      'info',
      'LIVE LINK PENDING'
    );
  });

  /* -------------------------------------------------------
     14. PHOTO LIGHTBOX
     ------------------------------------------------------- */
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxCaption = $('#lightbox-caption');
  const lightboxCounter = $('#lightbox-counter');
  const lightboxMedia = lightboxImg?.closest('.media');
  let galleryItems = [];
  let galleryIndex = 0;
  let lastLightboxTrigger = null;

  function getGalleryItems() {
    return $$('.archive-item').filter((item) => item.dataset.full);
  }

  function renderLightbox() {
    if (!lightboxImg || !galleryItems.length) return;
    const item = galleryItems[galleryIndex];
    if (!item) return;
    const sourceImg = item.querySelector('img');
    lightboxMedia?.classList.remove('is-fallback');
    lightboxImg.classList.remove('is-broken');
    lightboxImg.onerror = () => {
      lightboxImg.classList.add('is-broken');
      lightboxMedia?.classList.add('is-fallback');
    };
    lightboxImg.onload = () => {
      lightboxImg.classList.remove('is-broken');
      lightboxMedia?.classList.remove('is-fallback');
    };
    lightboxImg.src = item.dataset.full;
    lightboxImg.alt = sourceImg?.alt || item.dataset.caption || 'Personal photo';
    if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || `FRAME ${pad(galleryIndex + 1)}`;
    if (lightboxCounter) {
      lightboxCounter.textContent = `${pad(galleryIndex + 1)} / ${pad(galleryItems.length)}`;
    }
  }

  function stepLightbox(direction) {
    if (!galleryItems.length) return;
    galleryIndex = (galleryIndex + direction + galleryItems.length) % galleryItems.length;
    renderLightbox();
  }

  function openLightbox(item) {
    if (!lightbox) return;
    lastLightboxTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : item;
    galleryItems = getGalleryItems();
    galleryIndex = Math.max(0, galleryItems.indexOf(item));
    renderLightbox();
    openDialog(lightbox);
  }

  lightbox?.addEventListener('close', () => {
    lastLightboxTrigger?.focus({ preventScroll: true });
    lastLightboxTrigger = null;
  });

  document.addEventListener('click', (event) => {
    const item = event.target.closest('.archive-item');
    if (!item || !item.dataset.full) return;
    event.preventDefault();
    openLightbox(item);
  });

  lightbox?.querySelectorAll('[data-lightbox-close]').forEach((button) => {
    button.addEventListener('click', () => closeDialog(lightbox));
  });
  lightbox?.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => stepLightbox(-1));
  lightbox?.querySelector('[data-lightbox-next]')?.addEventListener('click', () => stepLightbox(1));

  lightbox?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepLightbox(-1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepLightbox(1);
    }
  });

  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeDialog(lightbox);
  });

  /* -------------------------------------------------------
     15. LOCAL PHOTO PICKER / ARCHIVE
     ------------------------------------------------------- */
  const photoInput = $('#photo-input');
  const archiveStrip = $('#archive-strip');
  const archiveAdd = $('#archive-add');
  const archiveReset = $('#archive-reset');
  const archiveDropzone = $('#archive-dropzone');
  const localNote = $('#local-note');
  const heroImg = $('#hero-photo');
  const heroMedia = heroImg?.closest('.media');
  const heroPhotoNote = $('#hero-photo-note');
  const heroDefaultSrc = heroImg?.getAttribute('src') || './images/my-photo.jpg';
  const objectUrls = [];
  let pickerMode = 'gallery';
  let localPhotoNumber = 0;
  const MAX_LOCAL_PHOTOS = 12;
  const MAX_FILE_SIZE = 20 * 1024 * 1024;

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-photo-pick]');
    if (!trigger || !photoInput) return;
    event.preventDefault();
    pickerMode = trigger.dataset.photoPick === 'hero' ? 'hero' : 'gallery';
    photoInput.value = '';
    photoInput.click();
  });

  function markLocalMode() {
    if (archiveReset) archiveReset.hidden = false;
    if (localNote) {
      localNote.classList.add('is-live');
      localNote.innerHTML = '<i></i> LOCAL PREVIEW ACTIVE';
    }
  }

  function createLocalArchiveItem(file) {
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    localPhotoNumber += 1;

    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'archive-item is-local';
    item.dataset.full = url;
    item.dataset.caption = `LOCAL FRAME // ${file.name.replace(/\.[^.]+$/, '')}`;
    item.setAttribute('aria-label', `View local photo: ${file.name}`);

    const img = document.createElement('img');
    img.src = url;
    img.alt = `Local photo preview: ${file.name}`;
    img.width = 900;
    img.height = 1200;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => {
      img.classList.add('is-broken');
      item.classList.add('is-fallback');
    });

    const index = document.createElement('span');
    index.className = 'archive-item__index mono';
    index.textContent = `L${pad(localPhotoNumber)}`;

    const fallback = document.createElement('span');
    fallback.className = 'archive-item__fallback mono';
    fallback.textContent = 'LOCAL IMAGE';

    const caption = document.createElement('span');
    caption.className = 'archive-item__caption mono';
    caption.textContent = `LOCAL // ${file.name.replace(/\.[^.]+$/, '').slice(0, 20).toUpperCase()}`;

    const badge = document.createElement('span');
    badge.className = 'archive-item__local mono';
    badge.textContent = 'LOCAL';

    item.append(img, index, fallback, caption, badge);
    if (archiveStrip && archiveAdd) archiveStrip.insertBefore(item, archiveAdd);
    return item;
  }

  function applyHeroPhoto(file) {
    if (!heroImg) return;
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    heroImg.classList.remove('is-broken');
    heroMedia?.classList.remove('is-fallback');
    heroImg.src = url;
    if (heroPhotoNote) {
      const shortName = file.name.length > 22 ? `${file.name.slice(0, 19)}…` : file.name;
      heroPhotoNote.textContent = `LOCAL // ${shortName.toUpperCase()}`;
      heroPhotoNote.classList.add('is-live');
    }
  }

  function handlePhotoFiles(fileList, mode) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    let rejected = 0;
    const valid = files.filter((file) => {
      const isImage = file.type.startsWith('image/');
      const isSmallEnough = file.size <= MAX_FILE_SIZE;
      if (!isImage || !isSmallEnough) rejected += 1;
      return isImage && isSmallEnough;
    });

    if (!valid.length) {
      showToast('No usable images found. Choose JPG, PNG, WEBP or GIF files under 20MB.', 'error', 'UNSUPPORTED FILES');
      return;
    }

    const existingLocal = $$('.archive-item.is-local').length;
    const slots = Math.max(0, MAX_LOCAL_PHOTOS - existingLocal);
    const accepted = valid.slice(0, slots);

    if (!accepted.length) {
      showToast(`Local preview is capped at ${MAX_LOCAL_PHOTOS} photos. Reset the archive to add more.`, 'info', 'ARCHIVE FULL');
      return;
    }

    if (mode === 'hero') applyHeroPhoto(accepted[0]);
    accepted.forEach((file) => createLocalArchiveItem(file));
    markLocalMode();

    if (archiveStrip) {
      window.setTimeout(() => {
        archiveStrip.scrollTo({ left: archiveStrip.scrollWidth, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }, 60);
    }

    const skipped = (files.length - accepted.length) + rejected;
    if (mode === 'hero') {
      showToast('Profile photo updated for this session and added to the archive. Files never leave your browser.', 'success', 'LOCAL PREVIEW');
    } else {
      showToast(`${accepted.length} photo${accepted.length > 1 ? 's' : ''} added to the local archive. Nothing was uploaded.`, 'success', 'ARCHIVE UPDATED');
    }
    if (skipped > 0) {
      showToast(`${skipped} file${skipped > 1 ? 's were' : ' was'} skipped (unsupported, over 20MB, or archive full).`, 'info', 'SOME FILES SKIPPED');
    }
  }

  photoInput?.addEventListener('change', () => {
    handlePhotoFiles(photoInput.files, pickerMode);
    photoInput.value = '';
  });

  archiveReset?.addEventListener('click', () => {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.length = 0;
    localPhotoNumber = 0;
    $$('.archive-item.is-local').forEach((item) => item.remove());

    if (heroImg) {
      heroImg.src = heroDefaultSrc;
      heroImg.classList.remove('is-broken');
      heroMedia?.classList.remove('is-fallback');
    }
    if (heroPhotoNote) {
      heroPhotoNote.textContent = 'LOCAL PREVIEW ONLY';
      heroPhotoNote.classList.remove('is-live');
    }
    if (archiveReset) archiveReset.hidden = true;
    if (localNote) {
      localNote.classList.remove('is-live');
      localNote.innerHTML = '<i></i> LOCAL PREVIEW MODE';
    }
    if (lightbox?.open) closeDialog(lightbox);
    showToast('Local previews cleared. Built-in archive photos restored.', 'info', 'ARCHIVE RESET');
  });

  if (archiveDropzone) {
    const showDropState = (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
      archiveDropzone.classList.add('is-dragover');
    };

    archiveDropzone.addEventListener('dragenter', showDropState);
    archiveDropzone.addEventListener('dragover', showDropState);
    archiveDropzone.addEventListener('dragleave', (event) => {
      if (!archiveDropzone.contains(event.relatedTarget)) {
        archiveDropzone.classList.remove('is-dragover');
      }
    });
    archiveDropzone.addEventListener('drop', (event) => {
      event.preventDefault();
      event.stopPropagation();
      archiveDropzone.classList.remove('is-dragover');
      const files = event.dataTransfer?.files;
      if (files?.length) handlePhotoFiles(files, 'gallery');
    });
  }

  /* -------------------------------------------------------
     16. COPY-TO-CLIPBOARD
     ------------------------------------------------------- */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      // fall through to legacy method
    }

    try {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.left = '-9999px';
      temp.style.top = '0';
      document.body.appendChild(temp);
      temp.select();
      const success = document.execCommand('copy');
      temp.remove();
      return success;
    } catch (error) {
      return false;
    }
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('.copy-btn');
    if (!button) return;
    const value = button.dataset.copy;
    if (!value) return;

    const success = await copyText(value);
    if (!success) {
      showToast('Clipboard access was blocked by the browser. Please select and copy manually.', 'error', 'COPY FAILED');
      return;
    }

    button.classList.add('is-copied');
    const label = button.querySelector('.copy-btn__label');
    const oldLabel = label?.textContent || 'Copy';
    if (label) label.textContent = 'Copied';
    window.clearTimeout(Number(button.dataset.copyTimer || 0));
    button.dataset.copyTimer = String(window.setTimeout(() => {
      button.classList.remove('is-copied');
      if (label) label.textContent = oldLabel;
    }, 2400));

    const isEmail = value.includes('@');
    const copyLabel = button.dataset.copyLabel || (isEmail ? 'Email address' : 'Phone number');
    showToast(`${copyLabel} copied to clipboard.`, 'success', 'COPIED');
  });

  /* -------------------------------------------------------
     17. SOCIAL PLACEHOLDERS
     ------------------------------------------------------- */
  document.addEventListener('click', (event) => {
    const social = event.target.closest('[data-social]');
    if (!social) return;
    event.preventDefault();
    closeMenu(false);
    const network = social.dataset.social || 'Social';
    showToast(`${network} is coming online soon. Message me directly for the current link.`, 'info', 'SOCIAL LINK PENDING');
  });

  /* -------------------------------------------------------
     18. CONTACT FORM
     ------------------------------------------------------- */
  const contactForm = $('#contact-form');
  if (contactForm) {
    const submitButton = contactForm.querySelector('.btn--submit');
    const submitLabel = submitButton?.querySelector('.btn-label');
    const messageField = $('#message');
    const messageCount = $('#message-count');

    if (messageField) messageField.maxLength = 1200;

    function updateMessageCount() {
      if (!messageField || !messageCount) return;
      messageCount.textContent = `${messageField.value.length} / 1200`;
    }
    updateMessageCount();
    messageField?.addEventListener('input', updateMessageCount);

    const validators = {
      name: (value) => value.trim().length >= 2 || 'Please enter your name (at least 2 characters).',
      email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) || 'Please enter a valid email address.',
      service: (value) => Boolean(value) || 'Please choose the service you need.',
      message: (value) => value.trim().length >= 10 || 'Give me at least 10 characters about the mission.'
    };

    const controls = {
      name: $('#name'),
      email: $('#email'),
      service: $('#service'),
      message: $('#message')
    };

    function setFieldError(name, message) {
      const control = controls[name];
      if (!control) return;
      const field = control.closest('.field');
      const error = document.getElementById(`${name}-error`);
      field?.classList.toggle('has-error', Boolean(message));
      if (error) error.textContent = message || '';
      if (message) control.setAttribute('aria-invalid', 'true');
      else control.removeAttribute('aria-invalid');
    }

    function validateField(name) {
      const control = controls[name];
      if (!control) return true;
      const result = validators[name](control.value);
      if (result === true) {
        setFieldError(name, '');
        return true;
      }
      setFieldError(name, result);
      return false;
    }

    Object.entries(controls).forEach(([name, control]) => {
      if (!control) return;
      control.addEventListener('blur', () => {
        if (control.value || control.tagName === 'SELECT') validateField(name);
      });
      control.addEventListener('input', () => {
        if (control.closest('.field')?.classList.contains('has-error')) validateField(name);
      });
      control.addEventListener('change', () => {
        if (control.tagName === 'SELECT') validateField(name);
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const invalidNames = Object.keys(validators).filter((name) => {
        const control = controls[name];
        if (!control) return true;
        const result = validators[name](control.value);
        setFieldError(name, result === true ? '' : result);
        return result !== true;
      });

      if (invalidNames.length) {
        controls[invalidNames[0]]?.focus({ preventScroll: false });
        showToast('A few fields need attention. Check the highlighted inputs and try again.', 'error', 'CHECK THE BRIEF');
        return;
      }

      const name = controls.name.value.trim();
      const email = controls.email.value.trim();
      const service = controls.service.value;
      const message = controls.message.value.trim();
      const subject = `New ${service} mission — ${name}`;
      const mailBody = [
        `Name: ${name}`,
        `Email: ${email}`,
        `Service: ${service}`,
        '',
        'Mission brief:',
        message,
        '',
        '— Sent from THE DANIEL LAB portfolio'
      ].join('\n');
      const gmailUrl = gmailCompose(subject, mailBody);

      submitButton?.classList.add('is-sending');
      if (submitButton) submitButton.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Transmitting...';
      showToast('Transmission queued. Gmail compose should open in a new tab with the brief prefilled — hit send there.', 'success', 'SIGNAL CONFIRMED');

      const composeLink = document.createElement('a');
      composeLink.href = gmailUrl;
      composeLink.target = '_blank';
      composeLink.rel = 'noopener noreferrer';
      document.body.appendChild(composeLink);
      composeLink.click();
      composeLink.remove();

      window.setTimeout(() => {
        contactForm.reset();
        updateMessageCount();
        submitButton?.classList.remove('is-sending');
        if (submitButton) submitButton.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Transmit Message';
        Object.keys(validators).forEach((key) => setFieldError(key, ''));
      }, 1800);
    });
  }

  /* -------------------------------------------------------
     19. BACK TO TOP
     ------------------------------------------------------- */
  $('#back-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    try {
      history.replaceState(null, '', '#home');
    } catch (error) {
      // ignore
    }
  });

  /* -------------------------------------------------------
     20. FINAL INIT
     ------------------------------------------------------- */
  // Report images that fail after the initial markup pass so fallbacks stay clean.
  $$('img[onerror]').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) {
      img.classList.add('is-broken');
      img.closest('.media')?.classList.add('is-fallback');
      img.closest('.archive-item')?.classList.add('is-fallback');
    }
  });

  // Recalculate scroll UI once fonts and images settle.
  window.addEventListener('load', () => {
    requestScrollUI();
    window.setTimeout(requestScrollUI, 400);
  }, { once: true });

  /* ==END== */



})();
