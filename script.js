// =====================================================
// BronchFlow — Site interactions
// =====================================================

(function () {
  'use strict';

  // ---- Mobile nav toggle ----
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('siteNav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // ---- Active link on scroll ----
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const setActive = () => {
    const y = window.scrollY + 120;
    let current = '';
    sections.forEach(s => {
      if (s.offsetTop <= y) current = s.id;
    });
    navLinks.forEach(l => {
      l.classList.toggle('is-active', l.getAttribute('href') === '#' + current);
    });
  };
  window.addEventListener('scroll', setActive, { passive: true });
  setActive();

  // ---- Reveal on scroll ----
  const revealTargets = document.querySelectorAll(
    '.section-head, .stat-card, .why-card, .feature-card, .tech-card, ' +
    '.care-card, .timeline-card, .strip-item, .mv-card, .ci-item, ' +
    '.value-pill, .story-copy, .meet-copy, .future-item, .future-line'
  );
  revealTargets.forEach(el => el.classList.add('reveal'));

  // Add reveal variants based on element type for more variety
  revealTargets.forEach((el) => {
    if (el.classList.contains('feature-card') ||
      el.classList.contains('why-card') ||
      el.classList.contains('tech-card') ||
      el.classList.contains('care-card')) {
      el.classList.add('reveal-tilt');
    } else if (el.classList.contains('stat-card') ||
      el.classList.contains('mv-card')) {
      el.classList.add('reveal-scale');
    } else if (el.classList.contains('section-head') ||
      el.classList.contains('meet-copy') ||
      el.classList.contains('story-copy')) {
      el.classList.add('reveal-up');
    }
  });

  // Stagger index for children of grids
  document.querySelectorAll(
    '.features-grid, .why-grid, .tech-grid, .care-grid, .stats-grid, ' +
    '.hero-strip, .timeline-cards, .mv-grid, .contact-info, .values-grid, ' +
    '.future-line, .hero-features, .check-list'
  ).forEach((parent) => {
    parent.classList.add('stagger');
    Array.from(parent.children).forEach((child, i) => child.style.setProperty('--i', i));
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(el => io.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('is-in'));
  }

  // ---- Animated stat counters ----
  const counters = document.querySelectorAll('.stat-num');
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count || '0');
    const isFloat = target % 1 !== 0;
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = target * eased;
      el.textContent = isFloat ? v.toFixed(1) : Math.round(v);
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        el.classList.add('stat-burst-complete');
      }
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCount(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => cio.observe(c));
  } else {
    counters.forEach(animateCount);
  }

  // ---- Timeline step auto-highlight ----
  const tlSteps = document.querySelectorAll('.timeline-step');
  const tlCards = document.querySelectorAll('.timeline-card');

  // Determine how many steps are actually visible (CSS hides some on mobile)
  const visibleStepCount = () => {
    let count = 0;
    tlSteps.forEach(s => { if (s.offsetParent !== null) count++; });
    return count || tlSteps.length;
  };

  const setStep = (idx) => {
    // Clamp to the range of visible steps so we never activate a hidden one
    const maxIdx = visibleStepCount() - 1;
    const clamped = Math.min(idx, maxIdx);
    tlSteps.forEach((s, i) => s.classList.toggle('is-active', i === clamped));
    tlCards.forEach((c, i) => c.style.outline = i === idx ? '2px solid rgba(31,63,163,0.15)' : 'none');
  };

  if (tlSteps.length && tlCards.length) {
    let scrollIdx = 0; // the index driven by scroll/observer
    let isInTimeline = false; // true while pointer is anywhere in the timeline area

    const clearSteps = () => {
      tlSteps.forEach(s => s.classList.remove('is-active'));
      tlCards.forEach(c => c.style.outline = 'none');
    };

    setStep(0);

    // Track which cards are currently visible
    const visibleCards = new Set();
    const tlio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        const idx = Array.from(tlCards).indexOf(e.target);
        if (idx < 0) return;
        if (e.isIntersecting) visibleCards.add(idx);
        else visibleCards.delete(idx);
      });
      // Activate the lowest-index visible card (natural reading order)
      if (visibleCards.size > 0) {
        scrollIdx = Math.min(...visibleCards);
        if (!isInTimeline) setStep(scrollIdx);
      }
    }, { threshold: 0.4 });
    tlCards.forEach(c => tlio.observe(c));

    // ---- Pointer enters/leaves the whole timeline area ----
    const timelineWrap = document.querySelector('.timeline');
    if (timelineWrap) {
      timelineWrap.addEventListener('mouseenter', () => {
        isInTimeline = true;
        clearSteps(); // clear until user hovers a specific card
      });
      timelineWrap.addEventListener('mouseleave', () => {
        isInTimeline = false;
        setStep(scrollIdx); // restore scroll-based highlight
      });
    }

    // ---- Hover on cards → highlight matching step ----
    tlCards.forEach((card, i) => {
      card.addEventListener('mouseenter', () => {
        setStep(i);
      });
      card.addEventListener('mouseleave', () => {
        clearSteps(); // no step active when pointer is between cards
      });
    });

    // ---- Click on step → highlight matching card ----
    tlSteps.forEach((step, i) => {
      step.style.cursor = 'pointer';
      step.addEventListener('click', () => {
        setStep(i);
        scrollIdx = i;
        // Scroll the matching card into view
        if (tlCards[i]) {
          tlCards[i].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    // ---- S-Curve path scroll animation ----
    const sCurvePath = document.querySelector('.s-curve-path');
    if (sCurvePath) {
      const pathLength = sCurvePath.getTotalLength();
      sCurvePath.style.strokeDasharray = pathLength;
      sCurvePath.style.strokeDashoffset = pathLength;
      
      window.addEventListener('scroll', () => {
        const rect = timelineWrap.getBoundingClientRect();
        // Calculate scroll progress through timeline
        const scrollPercent = (window.innerHeight / 1.5 - rect.top) / rect.height;
        let drawLength = pathLength * scrollPercent;
        
        if (drawLength < 0) drawLength = 0;
        if (drawLength > pathLength) drawLength = pathLength;
        
        sCurvePath.style.strokeDashoffset = pathLength - drawLength;
      });
    }
  }

  // ---- 3D Tilt on hover (mouse-tracking for cards & images) ----
  const tiltEls = document.querySelectorAll(
    '.stat-card, .feature-card, .tech-card, .why-card, .timeline-card, ' +
    '.care-card, .mv-card, .hero-image, .meet-image img, .story-image img, .why-image-wrap img'
  );
  tiltEls.forEach((el) => {
    el.classList.add('tilt-3d');
    let rect = null;
    let rafId = null;
    let target = { rx: 0, ry: 0, tz: 0, sx: 1, sy: 1 };
    let current = { rx: 0, ry: 0, tz: 0, sx: 1, sy: 1 };

    const apply = () => {
      current.rx += (target.rx - current.rx) * 0.15;
      current.ry += (target.ry - current.ry) * 0.15;
      current.tz += (target.tz - current.tz) * 0.15;
      current.sx += (target.sx - current.sx) * 0.15;
      current.sy += (target.sy - current.sy) * 0.15;
      const baseTransform = el.dataset.base || '';
      el.style.transform =
        baseTransform +
        ` translate3d(0,0,${current.tz.toFixed(1)}px)` +
        ` rotateX(${current.rx.toFixed(2)}deg)` +
        ` rotateY(${current.ry.toFixed(2)}deg)` +
        ` scale(${current.sx.toFixed(3)}, ${current.sy.toFixed(3)})`;
      if (
        Math.abs(target.rx - current.rx) > 0.05 ||
        Math.abs(target.ry - current.ry) > 0.05 ||
        Math.abs(target.tz - current.tz) > 0.05
      ) {
        rafId = requestAnimationFrame(apply);
      } else {
        rafId = null;
      }
    };

    const onEnter = () => { rect = el.getBoundingClientRect(); };
    const onMove = (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const maxTilt = el.classList.contains('hero-image') ? 8 : 7;
      target.ry = (x - 0.5) * (maxTilt * 2);
      target.rx = -(y - 0.5) * (maxTilt * 2);
      target.tz = el.classList.contains('hero-image') ? 30 : 18;
      target.sx = 1.02;
      target.sy = 1.02;
      if (!rafId) rafId = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      rect = null;
      target.rx = 0; target.ry = 0; target.tz = 0;
      target.sx = 1; target.sy = 1;
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
  });

  // ---- Hero parallax (mouse-driven) ----
  const heroVisual = document.querySelector('.hero-visual');
  if (heroVisual) {
    const heroImg = heroVisual.querySelector('.hero-image');
    const orbs = heroVisual.querySelectorAll('.orb');
    heroVisual.addEventListener('mousemove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      if (heroImg) {
        heroImg.style.transform =
          `translate3d(${(-x * 14).toFixed(1)}px, ${(-y * 14).toFixed(1)}px, 0) rotateX(${(-y * 4).toFixed(1)}deg) rotateY(${(x * 4).toFixed(1)}deg)`;
      }
      orbs.forEach((orb, i) => {
        const depth = (i + 1) * 10;
        orb.style.transform = `translate(${(x * depth).toFixed(1)}px, ${(y * depth).toFixed(1)}px)`;
      });
    });
    heroVisual.addEventListener('mouseleave', () => {
      if (heroImg) heroImg.style.transform = '';
      orbs.forEach((orb) => { orb.style.transform = ''; });
    });
  }

  // ---- Scroll progress bar ----
  const progressBar = document.getElementById('scrollProgress');
  const header = document.querySelector('.site-header');
  if (progressBar) {
    const updateProgress = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? (window.scrollY / total) * 100 : 0;
      progressBar.style.width = pct + '%';
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  } else if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  // ---- Smooth-scroll easing for in-page anchors (subtle) ----
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ---- Contact form (demo only) ----
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        status.style.color = '#dc2626';
        status.textContent = 'Please complete the required fields.';
        return;
      }
      
      status.style.color = 'var(--c-text)';
      status.textContent = 'Sending message...';

      try {
        const formData = new FormData(form);
        const object = Object.fromEntries(formData);
        const json = JSON.stringify(object);

        const response = await fetch(form.action, {
          method: 'POST',
          body: json,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });

        const data = await response.json();

        if (data.success) {
          status.style.color = '#0e8c75';
          status.textContent = 'Thanks! Your message has been sent securely.';
          form.reset();
        } else {
          status.style.color = '#dc2626';
          status.textContent = 'Something went wrong. Please try again.';
        }
      } catch (error) {
        status.style.color = '#dc2626';
        status.textContent = 'Network error. Please check your connection.';
      }
    });
  }

  // ---- 2026 TRENDY INTERACTIVE CURSOR SPOTLIGHT ON CARDS ----
  const spotlightCards = document.querySelectorAll(
    '.why-card, .feature-card, .tech-card, .stat-card, .timeline-card, .care-card, .mv-card'
  );
  spotlightCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // ---- MAGNETIC BUTTON HOVER EFFECT ----
  const magneticBtns = document.querySelectorAll('.btn-primary, .btn-secondary');
  magneticBtns.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) * 0.25;
      const y = (e.clientY - (rect.top + rect.height / 2)) * 0.25;
      btn.style.transform = `translate(${x}px, ${y}px) scale(1.02)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // ---- INTERACTIVE CLICK RIPPLE ON BUTTONS & CARDS ----
  const rippleElements = document.querySelectorAll('.btn, .why-card, .feature-card, .tech-card, .stat-card, .care-card');
  rippleElements.forEach((el) => {
    el.classList.add('ripple-container');
    el.addEventListener('click', (e) => {
      const rect = el.getBoundingClientRect();
      const circle = document.createElement('span');
      const diameter = Math.max(rect.width, rect.height);
      const radius = diameter / 2;
      circle.className = 'click-ripple';
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      el.appendChild(circle);
      setTimeout(() => circle.remove(), 700);
    });
  });

  // ---- BIO-RESPIRATORY FLOATING PARTICLE ENGINE (HERO CANVAS) ----
  const canvas = document.getElementById('breathCanvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.parentElement ? canvas.parentElement.offsetWidth : window.innerWidth;
    let height = canvas.height = canvas.parentElement ? canvas.parentElement.offsetHeight : 700;

    window.addEventListener('resize', () => {
      if (canvas.parentElement) {
        width = canvas.width = canvas.parentElement.offsetWidth;
        height = canvas.height = canvas.parentElement.offsetHeight;
      }
    }, { passive: true });

    const particleCount = 42;
    const particles = [];
    const colors = [
      'rgba(26, 188, 156, ',
      'rgba(59, 130, 246, ',
      'rgba(6, 182, 212, ',
      'rgba(139, 92, 246, '
    ];

    let mouse = { x: -1000, y: -1000 };
    if (canvas.parentElement) {
      canvas.parentElement.addEventListener('mousemove', (e) => {
        const rect = canvas.parentElement.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });
      canvas.parentElement.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
      });
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 4.5 + 1.5,
        baseAlpha: Math.random() * 0.4 + 0.15,
        colorPrefix: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 0.6,
        vy: -(Math.random() * 0.8 + 0.3),
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.03 + 0.01
      });
    }

    const animateParticles = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        // Floating respiratory movement
        p.x += p.vx + Math.sin(p.phase) * 0.3;
        p.y += p.vy;
        p.phase += p.speed;

        // Interactive deflection from mouse pointer
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 && dist > 0) {
          const force = (120 - dist) / 120;
          p.x += (dx / dist) * force * 3;
          p.y += (dy / dist) * force * 3;
        }

        // Loop around edges
        if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        // Breathing opacity and radius pulsation
        const currentAlpha = p.baseAlpha + Math.sin(p.phase * 1.5) * 0.15;
        const pulseRadius = Math.max(0.5, p.radius + Math.sin(p.phase) * 0.7);

        ctx.beginPath();
        ctx.arc(p.x, p.y, pulseRadius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.colorPrefix}${Math.max(0.05, Math.min(1, currentAlpha))})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `${p.colorPrefix}0.5)`;
        ctx.fill();
      });
      ctx.shadowBlur = 0;
      requestAnimationFrame(animateParticles);
    };
    requestAnimationFrame(animateParticles);
  }

  // ---- ICONIC HIGH-CONTRAST BLACK & WHITE ARROW POINTER ENGINE ----
  const pointer = document.getElementById('customPointer');
  if (pointer) {
    let isVisible = false;

    window.addEventListener('mousemove', (e) => {
      if (!isVisible && e.clientX > 5 && e.clientY > 5 && e.clientX < window.innerWidth - 5 && e.clientY < window.innerHeight - 5) {
        isVisible = true;
        pointer.style.opacity = '1';
      }
      // Instantaneous zero-latency coordinates for perfect accuracy
      pointer.style.left = `${e.clientX}px`;
      pointer.style.top = `${e.clientY}px`;
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      isVisible = false;
      pointer.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      isVisible = true;
      pointer.style.opacity = '1';
    });

    window.addEventListener('mousedown', () => pointer.classList.add('is-clicking'));
    window.addEventListener('mouseup', () => pointer.classList.remove('is-clicking'));

    const interactives = document.querySelectorAll(
      'a:not(.brand), button, input, textarea, .btn, .nav-link, .nav-toggle'
    );
    interactives.forEach((el) => {
      el.addEventListener('mouseenter', () => pointer.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => pointer.classList.remove('is-hover'));
    });
  }

  // ---- ANIMATED FLUID VERTICAL SCROLLBAR ENGINE ----
  const scrollTrack = document.getElementById('customScrollTrack');
  const scrollThumb = document.getElementById('customScrollThumb');
  if (scrollTrack && scrollThumb) {
    let isDragging = false;
    let startY = 0;
    let startScrollTop = 0;
    let hideScrollTimeout;
    let isMouseNear = false;

    // Smart Auto-Hide Logic
    const showScrollbar = () => {
      scrollTrack.classList.add('is-visible');
      clearTimeout(hideScrollTimeout);
      if (!isDragging && !isMouseNear) {
        hideScrollTimeout = setTimeout(() => {
          scrollTrack.classList.remove('is-visible');
        }, 1200); // Gracefully fade away 1.2s after activity stops!
      }
    };

    // Edge Proximity Sensor
    window.addEventListener('mousemove', (e) => {
      // Reveal scrollbar if mouse is within 140px of right screen edge
      if (window.innerWidth - e.clientX <= 140) {
        isMouseNear = true;
        scrollTrack.classList.add('is-visible');
        clearTimeout(hideScrollTimeout);
      } else {
        isMouseNear = false;
        if (!isDragging) {
          showScrollbar(); // Trigger the fade countdown if not dragging
        }
      }
    }, { passive: true });

    const updateScrollbar = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const trackHeight = scrollTrack.clientHeight;
      const ratio = window.innerHeight / document.documentElement.scrollHeight;
      const thumbHeight = Math.max(50, trackHeight * ratio);
      scrollThumb.style.height = `${thumbHeight}px`;

      if (docHeight > 0) {
        const scrollRatio = window.scrollY / docHeight;
        const maxTop = trackHeight - thumbHeight;
        scrollThumb.style.top = `${scrollRatio * maxTop}px`;
      }
      showScrollbar(); // Dynamically reveal when page is scrolled!
    };

    window.addEventListener('scroll', updateScrollbar, { passive: true });
    window.addEventListener('resize', updateScrollbar, { passive: true });
    
    // Initial geometric calculation
    updateScrollbar();
    setTimeout(updateScrollbar, 200);

    scrollThumb.addEventListener('mousedown', (e) => {
      isDragging = true;
      startY = e.clientY;
      startScrollTop = window.scrollY;
      scrollTrack.classList.add('is-dragging');
      document.body.style.userSelect = 'none';
      e.stopPropagation();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      showScrollbar(); // Keep track visible and glowing while dragging
      const deltaY = e.clientY - startY;
      const trackHeight = scrollTrack.clientHeight;
      const thumbHeight = parseFloat(scrollThumb.style.height || 50);
      const maxTop = trackHeight - thumbHeight;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (maxTop > 0) {
        const scrollDelta = (deltaY / maxTop) * docHeight;
        window.scrollTo(0, startScrollTop + scrollDelta);
      }
    });

    document.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        scrollTrack.classList.remove('is-dragging');
        document.body.style.userSelect = '';
        showScrollbar(); // Start fade countdown after release
      }
    });

    scrollTrack.addEventListener('click', (e) => {
      if (e.target === scrollThumb) return;
      const rect = scrollTrack.getBoundingClientRect();
      const clickY = e.clientY - rect.top;
      const trackHeight = scrollTrack.clientHeight;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const targetRatio = clickY / trackHeight;
      window.scrollTo({ top: targetRatio * docHeight, behavior: 'smooth' });
    });
  }

  // ---- Future S-Curve path scroll animation ----
  const futureSCurvePath = document.querySelector('.future-s-curve-path');
  const timelineFuture = document.querySelector('.timeline-future');
  if (futureSCurvePath && timelineFuture) {
    const pathLength = futureSCurvePath.getTotalLength();
    futureSCurvePath.style.strokeDasharray = pathLength;
    futureSCurvePath.style.strokeDashoffset = pathLength;
    
    window.addEventListener('scroll', () => {
      const rect = timelineFuture.getBoundingClientRect();
      const scrollPercent = (window.innerHeight / 1.5 - rect.top) / rect.height;
      let drawLength = pathLength * scrollPercent;
      
      if (drawLength < 0) drawLength = 0;
      if (drawLength > pathLength) drawLength = pathLength;
      
      futureSCurvePath.style.strokeDashoffset = pathLength - drawLength;
    });
  }

})();
