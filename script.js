/**
 * CAFEIN — Main JavaScript
 * more than just coffee.
 * Version: 6.1 — Menu Showcase Adaptation with Click Hints
 */

(function() {
  'use strict';

  // =============================================================
  // DOM REFS
  // =============================================================
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const DOM = {
    preloader: $('#preloader'),
    preloaderCount: $('#preloaderCount'),
    html: document.documentElement,
    themeToggle: $('#themeToggle'),
    beanIconDark: $('#bean-icon-dark'),
    beanIconLight: $('#bean-icon-light'),
    navLogoDark: $('#nav-logo-dark'),
    navLogoLight: $('#nav-logo-light'),
    heroLogoDark: $('#hero-logo-dark'),
    heroLogoLight: $('#hero-logo-light'),
    footerLogoDark: $('#footer-logo-dark'),
    footerLogoLight: $('#footer-logo-light'),
    navbar: $('#navbar'),
    hamburger: $('#hamburger'),
    mobileMenu: $('#mobileMenu'),
    scrollProgress: $('#scroll-progress'),
    scrollTopBtn: $('#scroll-top'),
    heroParticles: $('#heroParticles'),
    heroVideo: $('#heroVideo'),
    vbsLogoDark: $('#vbs-logo-dark'),
    vbsLogoLight: $('#vbs-logo-light'),
    cursor: $('#cursor'),
    cursorRing: $('#cursor-ring'),
  };

  // =============================================================
  // UTILITIES
  // =============================================================
  const Utils = {
    isMobile: () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768,
    isFirefox: () => navigator.userAgent.toLowerCase().indexOf('firefox') > -1,
    debounce: (func, wait) => {
      let timeout;
      return function executedFunction(...args) {
        const later = () => { clearTimeout(timeout); func(...args); };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    }
  };

  // =============================================================
  // PRELOADER
  // =============================================================
  const Preloader = {
    progress: 0,
    frameRequest: null,
    gazeTimer: null,
    completed: false,
    isSplitting: false,
    startedAt: null,
    minimumDuration: 2700,
    fallbackTimer: null,
    videoReady: false,
    fontsReady: false,
    domReady: false,
    stage: null,
    frameLit: null,
    pupil: null,
    progressTrack: null,
    wholeCenter: null,
    lastFrameAt: null,
    razorLine: null,
    curtainTop: null,
    curtainBottom: null,
    curtainTopFragment: null,
    curtainBottomFragment: null,

    init() {
      if (!DOM.preloader) return;
      this.startedAt = performance.now();
      this.videoReady = !DOM.heroVideo || DOM.heroVideo.readyState >= 2;
      this.fontsReady = !document.fonts;
      this.stage = $('#paviconStage');
      this.frameLit = $('#paviconFrameLit');
      this.pupil = $('#paviconPupil');
      this.progressTrack = $('#preloaderProgressTrack');
      this.wholeCenter = $('.preloader-center-whole');
      this.razorLine = $('#horizonRazorLine');
      this.curtainTop = $('#curtainTop');
      this.curtainBottom = $('#curtainBottom');
      this.curtainTopFragment = $('#curtainTopFragment');
      this.curtainBottomFragment = $('#curtainBottomFragment');

      this.alignSplitLine();
      window.addEventListener('resize', () => this.alignSplitLine());
      this.startGaze();

      if (DOM.heroVideo && !this.videoReady) {
        const markVideoReady = () => { this.videoReady = true; };
        DOM.heroVideo.addEventListener('loadeddata', markVideoReady, { once: true });
        DOM.heroVideo.addEventListener('canplaythrough', markVideoReady, { once: true });
        DOM.heroVideo.addEventListener('error', markVideoReady, { once: true });
      }

      const domReady = document.readyState === 'loading'
        ? new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }))
        : Promise.resolve();
      domReady.then(() => {
        this.domReady = true;
        if (document.fonts) {
          Promise.resolve(document.fonts.ready).then(
            () => { this.fontsReady = true; },
            () => { this.fontsReady = true; }
          );
        }
      });

      this.fallbackTimer = setTimeout(() => { this.completed = true; }, 4500);
      this.frameRequest = requestAnimationFrame(timestamp => this.update(timestamp));
    },

    alignSplitLine() {
      if (!this.stage) return;
      const rect = this.stage.getBoundingClientRect();
      // The supplied logo's horizontal needle sits at 48.3% of its height.
      const needleAxisY = rect.top + rect.height * 0.483;
      const viewportHeight = window.innerHeight;

      if (this.razorLine) {
        this.razorLine.style.top = `${needleAxisY}px`;
      }
      if (this.curtainTop && this.curtainBottom) {
        this.curtainTop.style.height = `${needleAxisY}px`;
        this.curtainBottom.style.height = `${viewportHeight - needleAxisY}px`;
      }
      if (this.curtainTopFragment && this.curtainBottomFragment) {
        this.curtainTopFragment.style.height = `${viewportHeight}px`;
        this.curtainTopFragment.style.top = '0px';
        this.curtainBottomFragment.style.height = `${viewportHeight}px`;
        this.curtainBottomFragment.style.top = `${-needleAxisY}px`;
      }
    },

    buildCurtainFragments() {
      if (!this.wholeCenter || !this.curtainTopFragment || !this.curtainBottomFragment) return;

      [this.curtainTopFragment, this.curtainBottomFragment].forEach(container => {
        const fragment = this.wholeCenter.cloneNode(true);
        fragment.classList.remove('preloader-center-whole');
        fragment.classList.add('preloader-center-fragment');
        fragment.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
        container.appendChild(fragment);
      });
    },

    startGaze() {
      if (!this.pupil) return;
      this.pupil.classList.add('is-awake');
      this.gazeTimer = setTimeout(() => this.moveGaze(), 140 + Math.random() * 180);
    },

    moveGaze() {
      if (!this.pupil || this.isSplitting) return;

      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 4.5;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const duration = 120 + Math.random() * 100;
      this.pupil.style.transition = `transform ${duration.toFixed(0)}ms cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease`;
      this.pupil.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(0.95)`;

      this.gazeTimer = setTimeout(() => {
        this.pupil.style.transition = 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease';
        this.pupil.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(0.85)`;
        this.gazeTimer = setTimeout(() => this.moveGaze(), 180 + Math.random() * 470);
      }, duration);
    },

    renderSweep(val) {
      const rounded = Math.floor(val);
      if (DOM.preloaderCount) DOM.preloaderCount.textContent = rounded;

      if (this.frameLit) {
        this.frameLit.style.setProperty('--sweep', val.toFixed(1) + '%');
        this.frameLit.classList.toggle('is-complete', val >= 100);
      }
      if (this.progressTrack) {
        this.progressTrack.style.setProperty('--sweep', val.toFixed(1) + '%');
      }

      if (val >= 84) {
        DOM.preloader?.classList.add('razor-active');
      }
    },

    triggerSplitCurtain() {
      if (this.isSplitting) return;
      this.isSplitting = true;
      clearTimeout(this.gazeTimer);
      clearTimeout(this.fallbackTimer);
      cancelAnimationFrame(this.frameRequest);
      if (this.pupil) {
        this.pupil.style.transition = 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease';
        this.pupil.style.transform = 'translate(0px, 0px) scale(1.06)';
      }
      this.alignSplitLine();
      this.renderSweep(100);

      setTimeout(() => {
        HeroVideo.playVideo();
        DOM.preloader?.classList.add('slash-active');
        setTimeout(() => {
          this.buildCurtainFragments();
          DOM.preloader?.classList.add('severed');
          setTimeout(() => {
            DOM.preloader?.classList.add('rift-widen');
            setTimeout(() => {
              DOM.preloader?.classList.add('curtain-split');
              setTimeout(() => DOM.preloader?.classList.add('hidden'), 600);
            }, 720);
          }, 250);
        }, 350);
      }, 180);
    },

    update(timestamp) {
      const elapsed = this.lastFrameAt === null ? 16 : Math.min(timestamp - this.lastFrameAt, 64);
      this.lastFrameAt = timestamp;
      const elapsedSinceStart = performance.now() - this.startedAt;
      if (DOM.heroVideo && DOM.heroVideo.readyState >= 2) this.videoReady = true;

      if (
        elapsedSinceStart >= this.minimumDuration &&
        this.videoReady &&
        this.fontsReady &&
        this.domReady
      ) {
        this.completed = true;
      }

      if (this.completed) {
        this.progress += (100 - this.progress) * (1 - Math.exp(-elapsed / 70));
        if (100 - this.progress < 0.05) this.progress = 100;
      } else {
        this.progress = Math.max(
          this.progress,
          Math.min(97, elapsedSinceStart / this.minimumDuration * 97)
        );
      }

      this.progress = Math.min(100, this.progress);
      this.renderSweep(this.progress);

      if (this.progress >= 100) {
        this.triggerSplitCurtain();
        return;
      }

      this.frameRequest = requestAnimationFrame(nextTimestamp => this.update(nextTimestamp));
    }
  };

  // =============================================================
  // THEME
  // =============================================================
  const Theme = {
    current: 'dark',

    init() {
      this.current = localStorage.getItem('theme') || 'dark';
      this.apply(this.current);
      DOM.themeToggle?.addEventListener('click', () => this.toggle());
    },

    toggle() {
      this.apply(this.current === 'dark' ? 'light' : 'dark');
    },

    apply(theme) {
      this.current = theme;
      DOM.html.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
      const dark = theme === 'dark';
      const els = [
        DOM.beanIconDark, DOM.beanIconLight,
        DOM.navLogoDark, DOM.navLogoLight,
        DOM.heroLogoDark, DOM.heroLogoLight,
        DOM.vbsLogoDark, DOM.vbsLogoLight,
        DOM.footerLogoDark, DOM.footerLogoLight,
      ];
      els.forEach((el, i) => {
        if (el) el.style.display = (i % 2 === 0) === dark ? 'block' : 'none';
      });
    }
  };

  // =============================================================
  // CUSTOM CURSOR
  // =============================================================
  const Cursor = {
    x: 0, y: 0, rx: 0, ry: 0,

    init() {
      if (Utils.isMobile() || !DOM.cursor) return;
      document.addEventListener('mousemove', e => {
        this.x = e.clientX;
        this.y = e.clientY;
        DOM.cursor.style.left = this.x + 'px';
        DOM.cursor.style.top = this.y + 'px';
      });
      this.animate();
      this.addHovers();
    },

    animate() {
      this.rx += (this.x - this.rx) * 0.11;
      this.ry += (this.y - this.ry) * 0.11;
      if (DOM.cursorRing) {
        DOM.cursorRing.style.left = this.rx + 'px';
        DOM.cursorRing.style.top = this.ry + 'px';
      }
      requestAnimationFrame(() => this.animate());
    },

    addHovers() {
      const targets = 'a, button, .bean-toggle, .hamburger, .vbs-image-stage, .exp-tab, .menu-tab, .showcase-box, .people-card, .journal-card, .role-ribbon-card, .store-filter-btn, .btn-store, .location-map-card a, #footer-back-to-top';
      document.querySelectorAll(targets).forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      });
    }
  };

  // =============================================================
  // SCROLL
  // =============================================================
  const Scroll = {
    init() {
      window.addEventListener('scroll', () => this.handle(), { passive: true });
      DOM.scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    },

    handle() {
      const y = window.scrollY;
      const max = document.body.scrollHeight - window.innerHeight;
      if (DOM.scrollProgress) DOM.scrollProgress.style.width = max > 0 ? (y / max * 100) + '%' : '0%';
      if (DOM.navbar) DOM.navbar.classList.toggle('scrolled', y > 40);
      if (DOM.scrollTopBtn) DOM.scrollTopBtn.classList.toggle('visible', y > 600);
    }
  };

  // =============================================================
  // HERO VIDEO
  // =============================================================
  const HeroVideo = {
    init() {
      if (!DOM.heroVideo) return;
      DOM.heroVideo.preload = 'auto';
    },
    
    playVideo() {
      if (!DOM.heroVideo || !DOM.heroVideo.paused) return;
      const playback = DOM.heroVideo.play();
      if (playback && typeof playback.catch === 'function') {
        playback.catch(error => console.warn('Hero video playback failed:', error));
      }
    }
  };

  // =============================================================
  // PARTICLES
  // =============================================================
  const Particles = {
    init() {
      if (!DOM.heroParticles) return;
      for (let i = 0; i < 14; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.cssText = `
          left: ${10 + Math.random() * 80}%;
          height: ${80 + Math.random() * 120}px;
          --dur: ${7 + Math.random() * 7}s;
          --delay: ${Math.random() * 10}s;
          --drift: ${(Math.random() - 0.5) * 60}px;
          --drift2: ${(Math.random() - 0.5) * 40}px;
        `;
        DOM.heroParticles.appendChild(p);
      }
    }
  };

  // =============================================================
  // REVEAL
  // =============================================================
  const Reveal = {
    observer: null,

    init() {
      this.observer = new IntersectionObserver(
        entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')),
        { threshold: 0.07, rootMargin: '0px 0px -32px 0px' }
      );
      document.querySelectorAll('.reveal').forEach(el => this.observer.observe(el));
      setTimeout(() => document.querySelectorAll('#hero .reveal').forEach(el => el.classList.add('visible')), 200);
    }
  };

  // =============================================================
  // MOBILE MENU
  // =============================================================
  const MobileMenu = {
    open: false,

    init() {
      if (!DOM.hamburger) return;
      DOM.hamburger.addEventListener('click', () => this.toggle());
      document.querySelectorAll('.mobile-menu a').forEach(a => a.addEventListener('click', () => this.close()));
      window.addEventListener('resize', () => window.innerWidth > 768 && this.open && this.close());
    },

    toggle() {
      this.open = !this.open;
      DOM.mobileMenu.classList.toggle('open', this.open);
      DOM.mobileMenu.style.display = this.open ? 'flex' : 'none';
      const s = DOM.hamburger.querySelectorAll('span');
      if (s.length >= 3) {
        s[0].style.transform = this.open ? 'rotate(45deg) translate(4px, 5px)' : '';
        s[1].style.opacity = this.open ? '0' : '';
        s[2].style.transform = this.open ? 'rotate(-45deg) translate(4px, -5px)' : '';
      }
      document.body.style.overflow = this.open ? 'hidden' : '';
    },

    close() {
      if (!this.open) return;
      this.open = false;
      DOM.mobileMenu.classList.remove('open');
      DOM.mobileMenu.style.display = 'none';
      const s = DOM.hamburger.querySelectorAll('span');
      s.forEach(el => { el.style.transform = ''; el.style.opacity = ''; });
      document.body.style.overflow = '';
    }
  };

  // =============================================================
  // DECODE LABELS
  // =============================================================
  const Decode = {
    chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·—',
    observer: null,

    init() {
      this.observer = new IntersectionObserver(
        entries => entries.forEach(e => {
          if (e.isIntersecting) {
            const el = e.target;
            const txt = el.getAttribute('data-original') || el.textContent;
            el.setAttribute('data-original', txt);
            this.run(el, txt);
            this.observer.unobserve(el);
          }
        }),
        { threshold: 0.5 }
      );
      document.querySelectorAll('.section-label').forEach(el => this.observer.observe(el));
    },

    run(el, txt, dur = 900) {
      let start = null;
      const len = txt.length;
      const anim = t => {
        if (!start) start = t;
        const p = Math.min((t - start) / dur, 1);
        const reveal = Math.floor(p * len);
        let out = '';
        for (let i = 0; i < len; i++) {
          if (txt[i] === ' ' || txt[i] === '\n') { out += txt[i]; continue; }
          out += i < reveal ? txt[i] : this.chars[Math.floor(Math.random() * this.chars.length)];
        }
        el.textContent = out;
        if (p < 1) requestAnimationFrame(anim);
        else el.textContent = txt;
      };
      requestAnimationFrame(anim);
    }
  };

  // =============================================================
  // VBS — OFFICIAL LOGO CONSTRUCTION
  // =============================================================
  const VBS = {
    currentStep: 0,

    init() {
      const pills = Array.from(document.querySelectorAll('.vbs-pill'));
      const connectors = Array.from(document.querySelectorAll('.vbs-pill-connector'));
      const philItems = Array.from(document.querySelectorAll('.vbs-phil-item'));
      const imageStage = document.getElementById('vbsImageStage');
      const hint = document.getElementById('vbsMarkHint');
      if (!imageStage || !pills.length) return;

      const stepHints = {
        0: 'step 01 · click "01. the sun" below to construct the mark',
        1: 'the sun awakened · next, click "02. the moon"',
        2: 'crescent & horizon formed · complete the mark with "03. the eye"',
        3: 'cafein mark complete · the eye follows its own quiet rhythm'
      };
      let buildTimer = null;
      let hintTimer = null;

      const goToStep = (targetStep) => {
        this.currentStep = Math.max(0, Math.min(3, targetStep));
        imageStage.classList.toggle('step-1', this.currentStep >= 1);
        imageStage.classList.toggle('step-2', this.currentStep >= 2);
        imageStage.classList.toggle('step-3', this.currentStep >= 3);
        pills.forEach((pill) => {
          const stepNum = Number.parseInt(pill.dataset.step, 10);
          pill.classList.remove('is-completed', 'is-next', 'is-locked');
          pill.setAttribute('aria-pressed', String(stepNum === this.currentStep));
          if (stepNum <= this.currentStep) {
            pill.classList.add('is-completed');
          } else if (stepNum === this.currentStep + 1) {
            pill.classList.add('is-next');
          } else {
            pill.classList.add('is-locked');
          }
        });

        connectors.forEach((connector) => {
          const connectorNum = Number.parseInt(connector.dataset.conn, 10);
          connector.classList.toggle('is-lit', this.currentStep >= connectorNum);
        });

        philItems.forEach((item) => {
          const stepNum = Number.parseInt(item.dataset.philStep, 10);
          item.classList.toggle('is-revealed', this.currentStep >= stepNum);
        });

        if (hint) {
          if (hintTimer !== null) clearTimeout(hintTimer);
          hint.style.opacity = '0';
          hintTimer = setTimeout(() => {
            hint.textContent = stepHints[this.currentStep];
            hint.style.opacity = '0.75';
            hintTimer = null;
          }, 220);
        }
      };

      const stopBuildTimer = () => {
        if (buildTimer !== null) {
          clearInterval(buildTimer);
          buildTimer = null;
        }
      };

      const buildToStep = (targetStep) => {
        stopBuildTimer();
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (targetStep > this.currentStep + 1 && !reducedMotion) {
          let stepRunner = this.currentStep + 1;
          goToStep(stepRunner);
          buildTimer = setInterval(() => {
            stepRunner++;
            goToStep(stepRunner);
            if (stepRunner >= targetStep) stopBuildTimer();
          }, 950);
        } else {
          goToStep(targetStep);
        }
      };

      const advance = () => {
        stopBuildTimer();
        buildToStep(this.currentStep < 3 ? this.currentStep + 1 : 0);
      };

      pills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const stepNum = Number.parseInt(pill.dataset.step, 10);
          if (Number.isInteger(stepNum) && stepNum >= 1 && stepNum <= 3) {
            buildToStep(stepNum);
          }
        });
      });

      imageStage.addEventListener('click', advance);
      imageStage.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          advance();
        }
      });
      goToStep(0);
    }
  };

  // =============================================================
  // EXPERIENCE
  // =============================================================
  function ubahNuansaVisual(waktu) {
    const visualStage = document.getElementById('rhythmVisual');
    if (visualStage) {
      visualStage.setAttribute('data-time', waktu);
    }
    if (typeof window.setCafeinRhythm === 'function') {
      window.setCafeinRhythm(waktu);
    }
  }

  const CosmicVisual = {
    init() {
      const stage = document.getElementById('cosmicStage');
      const svg = document.getElementById('cosmicSvg');
      const spotlight = document.getElementById('cursorSpotlight');
      const sunBody = document.getElementById('sunBody');
      const moonBody = document.getElementById('moonBody');
      const pupilGroup = document.getElementById('eyePupilGroup');

      const centerX = 400;
      const centerY = 260;
      const orbitRadius = 185;
      const rhythmAngles = {
        pagi: 210,
        siang: 270,
        sore: 330,
        malam: 90
      };

      const setOrbitAngle = (degrees) => {
        if (!sunBody || !moonBody) return;

        const radians = (degrees * Math.PI) / 180;
        const sunX = centerX + orbitRadius * Math.cos(radians);
        const sunY = centerY + orbitRadius * Math.sin(radians);
        const moonRadians = ((degrees + 180) * Math.PI) / 180;
        const moonX = centerX + orbitRadius * Math.cos(moonRadians);
        const moonY = centerY + orbitRadius * Math.sin(moonRadians);
        const isNight = sunY > centerY + 30;

        sunBody.style.transform = `translate(${sunX}px, ${sunY}px)`;
        moonBody.style.transform = `translate(${moonX}px, ${moonY}px)`;
        sunBody.style.opacity = isNight ? '0.25' : '1';
        moonBody.style.opacity = isNight ? '1' : '0.45';
      };

      const setRhythm = (rhythmKey) => {
        if (!stage) return;
        stage.setAttribute('data-rhythm', rhythmKey);
        if (rhythmAngles[rhythmKey] !== undefined) {
          setOrbitAngle(rhythmAngles[rhythmKey]);
        }
      };

      window.setCafeinRhythm = setRhythm;
      if (!stage || !svg || !spotlight || !sunBody || !moonBody || !pupilGroup) return;

      setRhythm(stage.dataset.rhythm || 'pagi');

      let activePointerId = null;

      stage.addEventListener('pointermove', (event) => {
        const stageRect = stage.getBoundingClientRect();
        if (!stageRect.width || !stageRect.height) return;

        const mouseX = event.clientX - stageRect.left;
        const mouseY = event.clientY - stageRect.top;
        spotlight.style.left = `${mouseX}px`;
        spotlight.style.top = `${mouseY}px`;

        const normalizedX = (mouseX / stageRect.width - 0.5) * 2;
        const normalizedY = (mouseY / stageRect.height - 0.5) * 2;
        pupilGroup.setAttribute('transform', `translate(${normalizedX * 14}, ${normalizedY * 10})`);

        if (activePointerId !== event.pointerId) return;

        const svgRect = svg.getBoundingClientRect();
        if (!svgRect.width || !svgRect.height) return;
        const svgX = ((event.clientX - svgRect.left) / svgRect.width) * 800;
        const svgY = ((event.clientY - svgRect.top) / svgRect.height) * 520;
        const angleDegrees = (Math.atan2(svgY - centerY, svgX - centerX) * 180) / Math.PI;
        setOrbitAngle(angleDegrees);

        const normalizedAngle = (angleDegrees + 360) % 360;
        if (normalizedAngle >= 180 && normalizedAngle < 245) {
          stage.setAttribute('data-rhythm', 'pagi');
        } else if (normalizedAngle >= 245 && normalizedAngle < 300) {
          stage.setAttribute('data-rhythm', 'siang');
        } else if (normalizedAngle >= 300 || normalizedAngle < 20) {
          stage.setAttribute('data-rhythm', 'sore');
        } else {
          stage.setAttribute('data-rhythm', 'malam');
        }
      });

      sunBody.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch' || event.button !== 0 || !event.isPrimary) return;
        event.preventDefault();
        activePointerId = event.pointerId;
        stage.classList.add('is-dragging');
        sunBody.classList.add('is-dragging');
        moonBody.classList.add('is-dragging');
        sunBody.style.cursor = 'grabbing';
        stage.setPointerCapture(event.pointerId);
      });

      const endDrag = (event) => {
        if (activePointerId !== event.pointerId) return;
        activePointerId = null;
        stage.classList.remove('is-dragging');
        sunBody.classList.remove('is-dragging');
        moonBody.classList.remove('is-dragging');
        sunBody.style.cursor = 'grab';
        if (stage.hasPointerCapture(event.pointerId)) {
          stage.releasePointerCapture(event.pointerId);
        }
      };

      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', endDrag);
      stage.addEventListener('lostpointercapture', endDrag);
      stage.addEventListener('pointerleave', () => {
        if (activePointerId === null) {
          pupilGroup.removeAttribute('transform');
        }
      });
    }
  };

  const Experience = {
    init() {
      const tabs = document.querySelectorAll('.exp-tab');
      if (!tabs.length) return;
      tabs.forEach(t => {
        t.addEventListener('click', () => this.activate(t));
        if (!Utils.isMobile()) t.addEventListener('mouseenter', () => this.activate(t));
      });
    },

    activate(tab) {
      const target = tab.dataset.target;
      ubahNuansaVisual(target);
      document.querySelectorAll('.exp-tab').forEach(t => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });
      document.querySelectorAll('.exp-panel').forEach(p => {
        p.classList.toggle('active', p.dataset.panel === target);
      });
    }
  };

  // =============================================================
  // MENU TABS
  // =============================================================
  const MenuTabs = {
    init() {
      const tabs = document.querySelectorAll('.menu-tab');
      if (!tabs.length) return;
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.menuTarget;
          tabs.forEach(t => t.classList.toggle('active', t === tab));
          document.querySelectorAll('.menu-panel').forEach(p => {
            p.classList.toggle('active', p.dataset.menuPanel === target);
          });
        });
      });
    }
  };

  // =============================================================
  // SHOWCASE MOBILE TAP — Untuk Semua Menu
  // =============================================================
  const ShowcaseMobileTap = {
    init() {
      if (!Utils.isMobile()) return;

      document.querySelectorAll('.showcase-container').forEach((container, containerIndex) => {
        const boxes = container.querySelectorAll('.showcase-box');
        const indicators = container.parentElement.querySelectorAll('.showcase-indicator');
        const hint = container.closest('.menu-panel').querySelector('.showcase-hint-mobile');

        if (!boxes.length) return;

        const hintKey = `cafein-hint-seen-${containerIndex}`;
        const hintSeen = localStorage.getItem(hintKey);
        if (hint && hintSeen) hint.style.opacity = '0.3';

        const syncIndicators = (activeIndex) => {
          indicators.forEach((dot, i) => {
            dot.classList.toggle('active', i === activeIndex);
          });
        };

        const closeAll = () => {
          boxes.forEach(b => b.classList.remove('tapped'));
          syncIndicators(-1);
        };

        boxes.forEach((box, index) => {
          box.addEventListener('click', (e) => {
            const isAlreadyTapped = box.classList.contains('tapped');
            closeAll();
            if (!isAlreadyTapped) {
              box.classList.add('tapped');
              syncIndicators(index);
              if (!hintSeen && hint) {
                hint.textContent = '👆 tap again to close';
                setTimeout(() => {
                  if (hint) {
                    hint.textContent = '👆 tap card to explore';
                    localStorage.setItem(hintKey, '1');
                  }
                }, 2500);
              }
            }
            e.stopPropagation();
          });
        });

        indicators.forEach((dot, index) => {
          dot.addEventListener('click', (e) => {
            const targetBox = boxes[index];
            if (!targetBox) return;
            const isAlreadyTapped = targetBox.classList.contains('tapped');
            closeAll();
            if (!isAlreadyTapped) {
              targetBox.classList.add('tapped');
              syncIndicators(index);
            }
            e.stopPropagation();
          });
        });

        document.addEventListener('click', closeAll);
      });
    }
  };

  // =============================================================
  // FIREFOX FALLBACK
  // =============================================================
  const FirefoxFallback = {
    init() {
      if (!Utils.isFirefox()) return;
      const containers = document.querySelectorAll('.showcase-container');
      containers.forEach(container => {
        const boxes = container.querySelectorAll('.showcase-box');
        if (!boxes.length) return;
        boxes.forEach((box) => {
          box.addEventListener('mouseenter', () => {
            boxes.forEach(b => { b.style.filter = 'grayscale(60%) brightness(0.7) blur(2px)'; });
            box.style.filter = 'grayscale(0%) brightness(1) blur(0px)';
            box.style.transform = 'translateY(0) scale(1.02)';
            box.style.zIndex = '10';
          });
          box.addEventListener('mouseleave', () => {
            boxes.forEach(b => { b.style.filter = ''; b.style.transform = ''; b.style.zIndex = ''; });
          });
        });
        container.addEventListener('mouseleave', () => {
          boxes.forEach(b => { b.style.filter = ''; b.style.transform = ''; b.style.zIndex = ''; });
        });
      });
    }
  };

  // =============================================================
  // PEOPLE
  // =============================================================
  const People = {
    init() {
      const cards = document.querySelectorAll('.people-card');
      cards.forEach(c => {
        c.addEventListener('click', function() {
          const active = this.classList.contains('active');
          cards.forEach(cc => cc.classList.remove('active'));
          if (!active) this.classList.add('active');
        });
        if (!Utils.isMobile()) {
          c.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02)';
            this.style.zIndex = '2';
          });
          c.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.zIndex = '';
          });
        }
      });
    }
  };

  // =============================================================
  // JOURNAL
  // =============================================================
  const Journal = {
    init() {
      if (Utils.isMobile()) return;
      document.querySelectorAll('.journal-card').forEach(c => {
        c.addEventListener('mouseenter', function() {
          this.style.transform = 'translateY(-6px)';
          this.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)';
        });
        c.addEventListener('mouseleave', function() {
          this.style.transform = '';
          this.style.boxShadow = '';
        });
      });
    }
  };

  // =============================================================
  // OPEN ROLES
  // =============================================================
  const RoleRibbon = {
    highlightTimer: null,

    init() {
      const cards = $$('.role-ribbon-card');
      const form = $('#joinForm');
      const roleSelect = $('#joinRole');
      const messageInput = $('#joinMessage');
      if (!cards.length || !form || !roleSelect || !messageInput) return;

      const updateMessage = () => {
        const role = roleSelect.value;
        messageInput.value = role
          ? `Halo CAFEIN, saya tertarik untuk melamar posisi ${role}.`
          : 'Halo CAFEIN, saya tertarik untuk bergabung dengan tim CAFEIN.';
      };

      const focusApplication = (role) => {
        if (!Array.from(roleSelect.options).some(option => option.value === role)) return;

        roleSelect.value = role;
        updateMessage();
        form.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'center'
        });
        roleSelect.focus({ preventScroll: true });
        roleSelect.classList.add('is-highlighted');
        clearTimeout(this.highlightTimer);
        this.highlightTimer = setTimeout(() => {
          roleSelect.classList.remove('is-highlighted');
        }, 1800);
      };

      cards.forEach(card => {
        card.addEventListener('click', () => focusApplication(card.dataset.role));
      });

      roleSelect.addEventListener('change', updateMessage);
      form.addEventListener('submit', updateMessage);
    }
  };

  // =============================================================
  // STORE FILTER
  // =============================================================
  const StoreFilter = {
    init() {
      const buttons = $$('.store-filter-btn');
      const cards = $$('.store-card');
      if (!buttons.length || !cards.length) return;

      buttons.forEach(button => {
        button.addEventListener('click', () => {
          const filter = button.dataset.filter;

          buttons.forEach(item => {
            const isActive = item === button;
            item.classList.toggle('is-active', isActive);
            item.setAttribute('aria-pressed', String(isActive));
          });

          cards.forEach(card => {
            const isVisible = filter === 'all' || card.dataset.category === filter;
            card.classList.toggle('is-hidden', !isVisible);
            card.setAttribute('aria-hidden', String(!isVisible));
          });
        });
      });
    }
  };

  // =============================================================
  // LIVE SPACE STATUS
  // =============================================================
  const SpaceStatus = {
    element: null,
    timer: null,

    init() {
      this.element = $('#liveSpaceStatus');
      if (!this.element) return;

      this.update();
      this.timer = setInterval(() => this.update(), 60000);
      window.addEventListener('focus', () => this.update());
    },

    update() {
      if (!this.element) return;

      const hour = new Date().getHours();
      const isOpen = hour >= 9 && hour < 22;
      let text = 'Resting · Opens daily at 09.00';

      if (hour >= 9 && hour < 12) {
        text = 'Open Now · Pagi (Morning Rhythm)';
      } else if (hour >= 12 && hour < 15) {
        text = 'Open Now · Siang (Midday Rhythm)';
      } else if (hour >= 15 && hour < 18) {
        text = 'Open Now · Sore (Afternoon Rhythm)';
      } else if (hour >= 18 && hour < 22) {
        text = 'Open Now · Malam (Night Rhythm)';
      }

      this.element.classList.toggle('is-open', isOpen);
      this.element.classList.toggle('is-closed', !isOpen);
      const label = $('.location-status-text', this.element);
      if (label) label.textContent = text;
    }
  };

  // =============================================================
  // INIT
  // =============================================================
  function init() {
    Preloader.init();
    Theme.init();
    Scroll.init();
    HeroVideo.init();
    Particles.init();
    Reveal.init();
    MobileMenu.init();
    Decode.init();
    Cursor.init();
    VBS.init();
    Experience.init();
    MenuTabs.init();
    ShowcaseMobileTap.init();
    FirefoxFallback.init();
    People.init();
    Journal.init();
    RoleRibbon.init();
    StoreFilter.init();
    SpaceStatus.init();
    console.log('☕ CAFEIN — Ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.closeMobile = () => MobileMenu.close();

})();