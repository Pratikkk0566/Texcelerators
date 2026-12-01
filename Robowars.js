/* ===============================
   ROBOWARS.JS — Raudra Page
   ===============================
   Sections:
   1. Page Initialization   — boots all modules on DOMContentLoaded
   2. Navigation System     — hamburger, sidebar, scroll-spy
   3. Ambient Ember Particles — blue sparks across the hero canvas
   4. Counter Animation     — animates stat numbers when in view
   5. Scroll Animations     — staggered fade-in on scroll
   6. Aceternity Spotlight  — cursor spotlight effect on cards
   7. Gallery Filter        — category filter + reveal animation
   8. Year Accordion        — collapsible journey timeline
   9. Lightbox              — full-screen gallery viewer
  12. Splash Screen         — system-boot intro + blast doors
  16. Futuristic FX         — HUD, parallax, laser titles, meters, timeline rail
   =============================== */

/* ── 1. BOOT — run everything after the DOM is ready ── */
document.addEventListener('DOMContentLoaded', function () {
  initializeSplash();
  initializeNavigation();
  initializeFireCanvas();
  onBoot(initializeCounters);
  initializeScrollAnimations();
  initializeSpotlight();
  initializeGallery();
  initializeLightbox();
  initializeAccordion();
  initializeCursor();
  initializeBackToTop();
  initializeTypewriter();
  initializeShowcase();
  initializeFX();
});

/* Motion preferences shared by all modules */
var RW_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var RW_TOUCH   = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

/* Run fn once the splash has opened (or immediately if already booted) */
function onBoot(fn) {
  if (document.body.classList.contains('rw-booted')) { fn(); return; }
  document.addEventListener('rw:booted', fn, { once: true });
}

/* ===============================
   2. NAVIGATION SYSTEM
   Handles: hamburger toggle, dropdown menu, smooth scroll,
   sidebar auto-show/hide on scroll, scroll-spy for active link
   =============================== */
function initializeNavigation() {
  const header       = document.getElementById('main-header');
  const sidebar      = document.getElementById('sidebar');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu      = document.getElementById('nav-menu');
  const mainContent  = document.getElementById('main-content');
  const navLinks     = document.querySelectorAll('.nav-link');
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  const sections     = document.querySelectorAll('section[id]');

  let isMenuOpen    = false;
  let lastScrollTop = 0;
  let sidebarActive = false;

  /* Show sidebar (desktop ≥900px only) — offsets main content by 80px */
  function activateSidebar() {
    if (window.innerWidth < 900 || sidebarActive) return;
    sidebarActive = true;
    document.body.classList.add('sidebar-active');
    sidebar.classList.add('active');
    mainContent.style.marginLeft = '80px';
  }

  /* Hide sidebar and reset main content margin */
  function deactivateSidebar() {
    if (!sidebarActive) return;
    sidebarActive = false;
    document.body.classList.remove('sidebar-active');
    sidebar.classList.remove('active');
    mainContent.style.marginLeft = '0';
  }

  /* Hamburger click — toggle dropdown nav with staggered link animation */
  hamburgerBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    isMenuOpen = !isMenuOpen;
    hamburgerBtn.classList.toggle('active', isMenuOpen);
    navMenu.classList.toggle('active', isMenuOpen);

    if (isMenuOpen) {
      navLinks.forEach(function (link, i) {
        link.style.transitionDelay = (i * 0.05) + 's';
        link.style.transform = 'translateY(0)';
        link.style.opacity   = '1';
      });
    }
  });

  /* Click outside nav → close the dropdown */
  document.addEventListener('click', function (e) {
    if (isMenuOpen && !header.contains(e.target)) {
      isMenuOpen = false;
      hamburgerBtn.classList.remove('active');
      navMenu.classList.remove('active');
      navLinks.forEach(function (link) {
        link.style.transform       = 'translateY(-20px)';
        link.style.opacity         = '0';
        link.style.transitionDelay = '0s';
      });
    }
  });

  /* Smooth scroll for all same-page # anchor links */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href   = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      /* Close mobile menu after nav click */
      isMenuOpen = false;
      hamburgerBtn.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });

  const heroSection = document.getElementById('hero');

  window.addEventListener('scroll', function () {
    const scrollY = window.scrollY;

    /* Auto-show sidebar once past the hero section bottom */
    if (window.innerWidth >= 900) {
      const heroBottom = heroSection
        ? heroSection.offsetTop + heroSection.offsetHeight
        : 500;
      if (scrollY >= heroBottom - 200) {
        activateSidebar();
      } else {
        deactivateSidebar();
      }
    }

    /* Scroll-spy — mark the sidebar link that matches the visible section */
    sections.forEach(function (section) {
      const top    = section.offsetTop - 150;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');
      if (scrollY >= top && scrollY < bottom) {
        sidebarLinks.forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) link.classList.add('active');
        });
      }
    });

    lastScrollTop = scrollY;
  });

  /* Hide sidebar when viewport shrinks to mobile width */
  window.addEventListener('resize', function () {
    if (window.innerWidth < 900) deactivateSidebar();
  });
}

/* ===============================
   3. AMBIENT EMBER PARTICLES
   110 tiny glowing dots fill the entire hero canvas.
   Each spawns at a random position, drifts gently in a random
   direction with a slight upward bias, wobbles sideways, then
   fades and respawns — creating an atmospheric blue-fire ambience.
   =============================== */
function initializeFireCanvas() {
  const canvas = document.getElementById('raudraFireCanvas');
  if (!canvas) return;

  const ctx  = canvas.getContext('2d');
  const hero = document.querySelector('.rw-hero');

  /* Match canvas size to hero section; re-sync on window resize */
  function resize() {
    canvas.width  = hero.offsetWidth;
    canvas.height = hero.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* ── Ember constructor ── */
  function Ember() { this.spawn(); }

  /* Place ember at a fresh random position across the full canvas */
  Ember.prototype.spawn = function () {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;

    /* Velocity: random direction, slight upward bias */
    var angle = Math.random() * Math.PI * 2;
    var speed = Math.random() * 0.55 + 0.12;
    this.vx   = Math.cos(angle) * speed;
    this.vy   = Math.sin(angle) * speed - 0.3;  // -0.3 tilts upward

    this.wobble     = (Math.random() - 0.5) * 0.035; // side-to-side drift per frame
    this.size       = Math.random() * 2.0 + 0.5;     // 0.5–2.5 px radius
    this.maxOpacity = Math.random() * 0.55 + 0.25;   // individual peak brightness
    this.life       = Math.random();                  // stagger initial life
    this.decay      = Math.random() * 0.005 + 0.002; // slow fade rate

    /* Colour — blue fire palette: electric blue → cyan → white-blue */
    var roll = Math.random();
    if (roll < 0.40) {
      // deep electric blue (inner core feel)
      this.r = 20  + Math.floor(Math.random() * 35);
      this.g = 90  + Math.floor(Math.random() * 75);
      this.b = 225 + Math.floor(Math.random() * 30);
    } else if (roll < 0.72) {
      // bright cyan (mid-flame)
      this.r = 0;
      this.g = 185 + Math.floor(Math.random() * 55);
      this.b = 245 + Math.floor(Math.random() * 10);
    } else if (roll < 0.90) {
      // pale blue-white (outer edge)
      this.r = 155 + Math.floor(Math.random() * 70);
      this.g = 215 + Math.floor(Math.random() * 40);
      this.b = 255;
    } else {
      // near-white hot tip (rare brightest sparks)
      this.r = 210 + Math.floor(Math.random() * 45);
      this.g = 235 + Math.floor(Math.random() * 20);
      this.b = 255;
    }
  };

  /* Move ember one frame, respawn if off-screen or fully faded */
  Ember.prototype.update = function () {
    this.vx  += this.wobble;   // apply side drift
    this.vy  -= 0.002;         // gentle upward pull each frame
    this.x   += this.vx;
    this.y   += this.vy;
    this.life -= this.decay;
    this.size  = Math.max(0, this.size - 0.006);

    if (this.life <= 0 || this.size <= 0 ||
        this.x < -10 || this.x > canvas.width  + 10 ||
        this.y < -10 || this.y > canvas.height + 10) {
      this.spawn(); // recycle
    }
  };

  /* Draw ember as a soft glowing circle */
  Ember.prototype.draw = function () {
    var alpha = Math.max(0, Math.min(1, this.life) * this.maxOpacity);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle   = 'rgb(' + this.r + ',' + this.g + ',' + this.b + ')';
    ctx.shadowBlur  = 7 + this.size * 3;  // glow radius scales with size
    ctx.shadowColor = 'rgba(' + this.r + ',' + this.g + ',' + this.b + ',0.75)';
    ctx.fill();
    ctx.restore();
  };

  /* Create 110 embers with staggered initial life so they don't all sync */
  var MAX    = 110;
  var embers = [];
  for (var i = 0; i < MAX; i++) { embers.push(new Ember()); }

  /* Animation loop — only runs while hero is in the viewport */
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    var heroRect = hero.getBoundingClientRect();
    var inView   = heroRect.bottom > 0 && heroRect.top < window.innerHeight;

    if (inView) {
      for (var j = 0; j < embers.length; j++) {
        embers[j].update();
        embers[j].draw();
      }
    }

    requestAnimationFrame(loop);
  }

  loop();
}

/* ===============================
   4. COUNTER ANIMATION
   Counts up from 0 to data-count when the element enters view.
   Uses IntersectionObserver so it only triggers once per element.
   =============================== */
function initializeCounters() {
  const counters = document.querySelectorAll('.rw-stat-num[data-count]');
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target); // fire once only
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(function (c) { observer.observe(c); });
}

/* Increments el's text from 0 → target over ~1800ms */
function animateCounter(el) {
  const target   = parseInt(el.getAttribute('data-count'), 10);
  const duration = 1800;
  const step     = duration / target;
  let   current  = 0;
  const timer = setInterval(function () {
    current++;
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, step);
}

/* ===============================
   5. SCROLL ANIMATIONS  (staggered reveal)
   Elements with .animate-on-scroll fade up when scrolled into view.
   Card-type children stagger in one-by-one (75ms apart).
   =============================== */
function initializeScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');

  /* Pre-hide all card children so they can animate in (gallery items use the mask reveal in FX) */
  const staggerSel = '.rw-spec-card,.rw-timeline-item,.rw-bts-card,.rw-video-card,.rw-highlight';
  if (RW_REDUCED) {
    elements.forEach(function (el) { el.classList.add('visible'); });
    return;
  }
  document.querySelectorAll(staggerSel).forEach(function (el) {
    var isSpec = el.classList.contains('rw-spec-card');
    el.style.opacity    = '0';
    el.style.transform  = isSpec
      ? 'perspective(900px) translateY(60px) rotateX(-28deg) scale(0.9)'
      : 'translateY(28px)';
    el.style.transition = 'opacity 0.55s ease, transform 0.65s cubic-bezier(0.2, 0.9, 0.25, 1.15)';
  });

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;

      /* Stagger-reveal card children if present */
      const children = entry.target.querySelectorAll(staggerSel);
      if (children.length > 0) {
        children.forEach(function (child, i) {
          setTimeout(function () {
            child.style.opacity   = '1';
            child.style.transform = ''; /* clear so CSS hover transforms keep working */
            child.dispatchEvent(new CustomEvent('rw:revealed'));
            setTimeout(function () {
              child.style.transition = '';
              child.style.opacity    = '';
            }, 700);
          }, i * 85);
        });
      }

      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

  elements.forEach(function (el) { observer.observe(el); });
}

/* ===============================
   6. ACETERNITY SPOTLIGHT ON CARDS
   Tracks mouse position per card via CSS custom properties
   (--mouse-x / --mouse-y). CSS ::before uses those to paint
   a radial gradient highlight that follows the cursor.
   =============================== */
function initializeSpotlight() {
  const sel   = '.rw-spec-card, .rw-timeline-card, .rw-gallery-item, .rw-video-card, .rw-highlight';
  const cards = document.querySelectorAll(sel);

  cards.forEach(function (card) {
    /* Update spotlight position on mouse move */
    card.addEventListener('mousemove', function (e) {
      const rect = card.getBoundingClientRect();
      const x    = ((e.clientX - rect.left) / rect.width)  * 100;
      const y    = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.setProperty('--mouse-x', x + '%');
      card.style.setProperty('--mouse-y', y + '%');
    });

    /* Reset spotlight to card centre on mouse leave */
    card.addEventListener('mouseleave', function () {
      card.style.setProperty('--mouse-x', '50%');
      card.style.setProperty('--mouse-y', '50%');
    });
  });
}

/* ===============================
   7. GALLERY FILTER & REVEAL
   Filter buttons show/hide gallery items by category class.
   Visible items get a quick scale-in animation on filter change.
   =============================== */
function initializeGallery() {
  const filterBtns = document.querySelectorAll('.rw-filter-btn');
  const items      = document.querySelectorAll('.rw-gallery-item');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const filter = this.getAttribute('data-filter');

      /* Mark clicked button as active */
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      this.classList.add('active');

      /* Show/hide items based on category, animate shown ones */
      items.forEach(function (item) {
        if (filter === 'all' || item.classList.contains(filter)) {
          item.classList.remove('hidden');
          item.style.animation = 'galleryReveal 0.38s ease forwards';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  /* Inject the reveal keyframe once if not already present */
  if (!document.getElementById('galleryRevealStyle')) {
    const style = document.createElement('style');
    style.id          = 'galleryRevealStyle';
    style.textContent = '@keyframes galleryReveal { from{opacity:0;transform:scale(0.93)} to{opacity:1;transform:scale(1)} }';
    document.head.appendChild(style);
  }
}

/* ===============================
   8. YEAR ACCORDION (Journey section)
   Each year block toggles open/closed on header click.
   Only one year can be open at a time — clicking a new one
   collapses all others first.
   =============================== */
function initializeAccordion() {
  const headers = document.querySelectorAll('.rw-year-header');

  headers.forEach(function (header) {
    header.addEventListener('click', function () {
      const block  = header.closest('.rw-year-block');
      const body   = block.querySelector('.rw-year-body');
      const isOpen = header.getAttribute('aria-expanded') === 'true';

      /* Close any currently open year */
      document.querySelectorAll('.rw-year-header[aria-expanded="true"]').forEach(function (h) {
        if (h !== header) {
          h.setAttribute('aria-expanded', 'false');
          h.closest('.rw-year-block').querySelector('.rw-year-body').classList.remove('open');
        }
      });

      /* Toggle this year open or closed */
      if (isOpen) {
        header.setAttribute('aria-expanded', 'false');
        body.classList.remove('open');
      } else {
        header.setAttribute('aria-expanded', 'true');
        body.classList.add('open');
      }
    });
  });
}

/* ===============================
   9. LIGHTBOX
   Clicking a gallery item opens a full-screen overlay.
   Supports both images and videos (detected via data-src extension).
   Keyboard (Esc/arrows) and touch swipe navigation preserved.
   =============================== */
function initializeLightbox() {
  var lightbox    = document.getElementById('lightbox');
  var mediaContainer = document.getElementById('lightboxMediaContainer');
  var lbCap       = document.getElementById('lightboxCaption');
  var lbClose     = document.getElementById('lightboxClose');
  var lbPrev      = document.getElementById('lightboxPrev');
  var lbNext      = document.getElementById('lightboxNext');

  /* Bail out gracefully if lightbox HTML is missing */
  if (!lightbox || !mediaContainer) return;

  var galleryItems = [];
  var currentIndex = 0;

  /* ── Helpers ── */

  /* Returns 'video' for .mp4/.webm/.ogg, 'image' for everything else */
  function getMediaType(src) {
    if (!src) return 'image';
    var ext = src.split('.').pop().toLowerCase().split('?')[0];
    return (ext === 'mp4' || ext === 'webm' || ext === 'ogg') ? 'video' : 'image';
  }

  /* Stops and removes any active video to prevent background audio */
  function clearMedia() {
    var existing = mediaContainer.querySelector('video');
    if (existing) {
      existing.pause();
      existing.src = '';
      existing.load();
    }
    mediaContainer.innerHTML = '';
  }

  /* Injects the correct media element and updates the caption */
  function showMedia(idx) {
    var item = galleryItems[idx];
    if (!item) return;

    var src     = item.getAttribute('data-src') || '';
    var caption = item.getAttribute('data-caption') || '';
    var alt     = (item.querySelector('img') || {}).alt || 'Gallery image';

    /* Determine the media type from the file extension */
    var type = getMediaType(src);

    clearMedia(); /* always wipe previous media first */

    if (type === 'video' && src) {
      /* Build a <video> element for mp4/webm/ogg sources */
      var video = document.createElement('video');
      video.controls    = true;
      video.autoplay    = true;
      video.loop        = true;
      video.playsInline = true;
      var source = document.createElement('source');
      source.src  = src;
      source.type = 'video/' + src.split('.').pop().toLowerCase();
      video.appendChild(source);
      mediaContainer.appendChild(video);
    } else if (src) {
      /* Build an <img> element for all other sources */
      var img = document.createElement('img');
      img.src = src;
      img.alt = alt;
      mediaContainer.appendChild(img);
    }
    /* Update caption text */
    lbCap.textContent = caption;
  }

  /* Opens the lightbox at the given index */
  function openLightbox(idx) {
    /* Re-query visible items each open (filter may have changed) */
    galleryItems = Array.from(document.querySelectorAll('.rw-gallery-item:not(.hidden)'));
    currentIndex = idx;
    showMedia(currentIndex);
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden'; /* prevent background scroll */
  }

  function closeLightbox() {
    clearMedia(); /* stop any playing video before hiding */
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  /* ── Event bindings ── */

  /* Click any gallery item to open lightbox */
  document.querySelectorAll('.rw-gallery-item').forEach(function (item) {
    item.addEventListener('click', function () {
      var visible = Array.from(document.querySelectorAll('.rw-gallery-item:not(.hidden)'));
      var idx     = visible.indexOf(item);
      openLightbox(idx >= 0 ? idx : 0);
    });
  });

  /* Close button and clicking the backdrop */
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  /* Prev / Next navigation */
  lbPrev.addEventListener('click', function () {
    currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    showMedia(currentIndex);
  });
  lbNext.addEventListener('click', function () {
    currentIndex = (currentIndex + 1) % galleryItems.length;
    showMedia(currentIndex);
  });

  /* Keyboard — Esc closes, arrow keys navigate */
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape')     { closeLightbox(); }
    if (e.key === 'ArrowLeft')  { currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length; showMedia(currentIndex); }
    if (e.key === 'ArrowRight') { currentIndex = (currentIndex + 1) % galleryItems.length; showMedia(currentIndex); }
  });

  /* Touch swipe — >50px horizontal swipe navigates */
  var touchStartX = 0;
  lightbox.addEventListener('touchstart', function (e) {
    touchStartX = e.changedTouches[0].screenX;
  });
  lightbox.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) {
      currentIndex = dx > 0
        ? (currentIndex - 1 + galleryItems.length) % galleryItems.length
        : (currentIndex + 1) % galleryItems.length;
      showMedia(currentIndex);
    }
  });
}

/* ===============================
   10. CUSTOM CURSOR
   A two-part cursor: a sharp dot that follows instantly,
   and a larger ring that lags behind for a trailing effect.
   Changes size/colour on hover over interactive elements.
   =============================== */
function initializeCursor() {
  var dot  = document.getElementById('rw-cursor-dot');
  var ring = document.getElementById('rw-cursor-ring');

  if (!dot || !ring) return;

  /* Touch devices — bail out, native cursor is better */
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;

  var dotX  = 0, dotY  = 0; /* dot tracks mouse exactly */
  var ringX = 0, ringY = 0; /* ring lags with lerp */

  /* Lerp factor — lower = more lag (0.08–0.15 is a nice feel) */
  var LERP = 0.12;

  /* Move dot instantly to cursor position */
  document.addEventListener('mousemove', function (e) {
    dotX = e.clientX;
    dotY = e.clientY;
    dot.style.left = dotX + 'px';
    dot.style.top  = dotY + 'px';
  });

  /* Animate ring with lag via requestAnimationFrame */
  function animateRing() {
    /* Linear interpolation: ring creeps toward dot each frame */
    ringX += (dotX - ringX) * LERP;
    ringY += (dotY - ringY) * LERP;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  /* Hover state — expand ring on links, buttons, cards */
  var hoverSel = 'a, button, .rw-gallery-item, .rw-spec-card, .rw-video-card, .rw-je-photo-card, .rw-je-video-card, .rw-filter-btn, .rw-btn, .sidebar-link, .nav-link, .rw-highlight';

  document.querySelectorAll(hoverSel).forEach(function (el) {
    el.addEventListener('mouseenter', function () {
      document.body.classList.add('cursor-hover');
    });
    el.addEventListener('mouseleave', function () {
      document.body.classList.remove('cursor-hover');
    });
  });

  /* Hide ring when cursor leaves the window */
  document.addEventListener('mouseleave', function () {
    ring.style.opacity = '0';
    dot.style.opacity  = '0';
  });
  document.addEventListener('mouseenter', function () {
    ring.style.opacity = '1';
    dot.style.opacity  = '1';
  });

  /* Click flash — dot pulses on click */
  document.addEventListener('mousedown', function () {
    dot.style.transform = 'translate(-50%, -50%) scale(0.6)';
  });
  document.addEventListener('mouseup', function () {
    dot.style.transform = 'translate(-50%, -50%) scale(1)';
  });
}

/* ===============================
   11. BACK TO TOP BUTTON
   Appears once the user scrolls past the hero section.
   Smooth-scrolls to the top on click.
   =============================== */
function initializeBackToTop() {
  var btn    = document.getElementById('rw-back-top');
  var hero   = document.getElementById('hero');
  if (!btn) return;

  var ticking = false;

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var threshold = hero
        ? hero.offsetTop + hero.offsetHeight * 0.6
        : 500;
      if (window.scrollY > threshold) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
      ticking = false;
    });
  }, { passive: true });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ===============================
   12. SPLASH SCREEN — SYSTEM BOOT
   HUD frame + scan line + boot log + % counter, RAUDRA scrambles in,
   then the screen splits open like blast doors.
   Full intro on first visit per session, a short one after that.
   =============================== */
function initializeSplash() {
  var splash = document.getElementById('rw-splash');
  var body   = document.body;

  function boot() {
    if (body.classList.contains('rw-booted')) return;
    body.classList.add('rw-booted');
    document.dispatchEvent(new CustomEvent('rw:booted'));
  }

  if (!splash) { boot(); return; }

  /* Reduced motion — skip the intro entirely */
  if (RW_REDUCED) {
    splash.parentNode.removeChild(splash);
    boot();
    return;
  }

  var seen = false;
  try { seen = sessionStorage.getItem('rw-splash-seen') === '1'; } catch (e) {}
  try { sessionStorage.setItem('rw-splash-seen', '1'); } catch (e) {}

  /* Config — edit timings / boot text here */
  var DURATION = seen ? 1500 : 5500; /* ms until the doors open */
  var LOG_LINES = seen
    ? ['RAUDRA ONLINE']
    : ['INITIALISING RAUDRA…', 'CHASSIS 6061-AL ........ OK', 'DRIVE 24V · 950 RPM .... OK',
       'WEAPON SYSTEMS ONLINE', '15KG CLASS · ARMED'];

  var logEl   = document.getElementById('rw-splash-log');
  var barEl   = document.getElementById('rw-splash-bar');
  var pctEl   = document.getElementById('rw-splash-pct');
  var titleEl = document.getElementById('rw-splash-title');
  var skipBtn = document.getElementById('rw-splash-skip');

  body.classList.add('rw-splash-lock');
  if (seen) splash.classList.add('rw-splash-short');

  var opened = false;
  var start  = performance.now();
  var logIdx = 0;

  /* Title scramble */
  if (titleEl) rwScramble(titleEl, seen ? 600 : 2000, seen ? 0 : 400);

  /* Boot log + percentage */
  function tick(now) {
    if (opened) return;
    var p = Math.min(1, (now - start) / DURATION);
    var eased = 1 - Math.pow(1 - p, 2);
    if (barEl) barEl.style.transform = 'scaleX(' + eased + ')';
    if (pctEl) pctEl.textContent = String(Math.round(eased * 100)).padStart(3, '0');

    var due = Math.floor(p * LOG_LINES.length * 1.05);
    while (logEl && logIdx < Math.min(due, LOG_LINES.length)) {
      var line = document.createElement('div');
      line.className = 'rw-log-line';
      line.textContent = '> ' + LOG_LINES[logIdx];
      logEl.appendChild(line);
      if (logEl.children.length > 3) logEl.removeChild(logEl.firstChild);
      logIdx++;
    }
    if (p >= 1) { open(); return; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function open() {
    if (opened) return;
    opened = true;
    if (barEl) barEl.style.transform = 'scaleX(1)';
    if (pctEl) pctEl.textContent = '100';
    if (titleEl) titleEl.classList.add('rw-glitching');
    splash.classList.add('rw-splash-open');
    body.classList.remove('rw-splash-lock');
    setTimeout(boot, 250);
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, 1300);
  }

  if (skipBtn) skipBtn.addEventListener('click', open);
  document.addEventListener('keydown', function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Enter') { open(); document.removeEventListener('keydown', onKey); }
  });
}

/* Unscramble an element's text nodes into place (keeps inner markup) */
function rwScramble(el, duration, delay) {
  var CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$/<>';
  var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
  var nodes = [];
  while (walker.nextNode()) {
    if (walker.currentNode.nodeValue.trim()) nodes.push({ n: walker.currentNode, t: walker.currentNode.nodeValue });
  }
  var total = nodes.reduce(function (a, o) { return a + o.t.length; }, 0);
  if (!total) return;

  setTimeout(function () {
    var t0 = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - t0) / duration);
      var revealed = Math.floor(p * total);
      var count = 0;
      nodes.forEach(function (o) {
        var out = '';
        for (var i = 0; i < o.t.length; i++) {
          var ch = o.t[i];
          out += (count < revealed || ch === ' ' || ch === '\n') ? ch : CHARS[Math.floor(Math.random() * CHARS.length)];
          count++;
        }
        o.n.nodeValue = out;
      });
      if (p < 1) requestAnimationFrame(frame);
      else nodes.forEach(function (o) { o.n.nodeValue = o.t; });
    }
    requestAnimationFrame(frame);
  }, delay || 0);
}

/* ===============================
   14. TYPEWRITER EFFECT — Hero Description
   Waits for the loading screen to finish, then types
   the hero description character by character.
   Speed and delay are tunable via the config at the top.
   =============================== */
function initializeTypewriter() {
  var el     = document.getElementById('rw-typewriter');
  var cursor = document.querySelector('.rw-typewriter-cursor');
  if (!el || !cursor) return;

  var text    = el.getAttribute('data-text') || '';
  var index   = 0;

  /* Config */
  var CHAR_SPEED  = 50;   /* ms per character — lower = faster typing */
  var START_DELAY = 1200;  /* ms after the splash doors open */

  /* Start typing once the splash has opened */
  onBoot(function () { setTimeout(function () {
    var timer = setInterval(function () {

      /* Type next character */
      el.textContent = text.slice(0, index + 1);
      index++;

      /* Typing done — mark cursor for fade-out */
      if (index >= text.length) {
        clearInterval(timer);
        cursor.classList.add('done');
      }

    }, CHAR_SPEED);
  }, START_DELAY); });
}

/* ===============================
   15. AUTO-ROTATING BOT SHOWCASE
   Crossfades through slides in the About section image card.
   Pauses on hover. Dots are clickable to jump to any slide.
   A thin progress bar at the bottom shows time until next slide.
   =============================== */
function initializeShowcase() {
  var wrap    = document.getElementById('rwShowcase');
  var caption = document.getElementById('rwShowcaseCaption');
  var dotsEl  = document.getElementById('rwShowcaseDots');
  if (!wrap) return;

  var slides  = wrap.querySelectorAll('.rw-showcase-slide');
  var dots    = wrap.querySelectorAll('.rw-showcase-dot');
  if (!slides.length) return;

  /* Caption text per slide — order must match the HTML slide order */
  var captions = [
    'Competition Ready',
    'Blueprint & Design',
    'Chassis Prototype',
    'Bot with Bolts',
    'Podium Finish 🏆'
  ];

  var DURATION = 4000;  /* ms between slides — change this to adjust speed */
  var current  = 0;
  var timer    = null;
  var paused   = false;

  /* Switch to a specific slide index */
  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');

    current = (idx + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current].classList.add('active');

    if (caption) {
      caption.style.opacity = '0';
      setTimeout(function () {
        caption.textContent  = captions[current] || '';
        caption.style.opacity = '1';
      }, 200);
    }

    /* Restart progress bar animation */
    wrap.classList.remove('ticking');
    wrap.style.setProperty('--slide-duration', DURATION + 'ms');
    void wrap.offsetWidth; /* force reflow so animation restarts cleanly */
    if (!paused) wrap.classList.add('ticking');
  }

  /* Auto-advance timer */
  function startTimer() {
    clearInterval(timer);
    timer = setInterval(function () {
      if (!paused) goTo(current + 1);
    }, DURATION);
  }

  /* Pause on hover */
  wrap.addEventListener('mouseenter', function () {
    paused = true;
    wrap.classList.remove('ticking');
  });

  wrap.addEventListener('mouseleave', function () {
    paused = false;
    goTo(current); /* restart progress bar from current slide */
    startTimer();
  });

  /* Dot clicks */
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var idx = parseInt(this.getAttribute('data-index'), 10);
      goTo(idx);
      startTimer();
    });
  });

  /* Kick everything off */
  wrap.style.setProperty('--slide-duration', DURATION + 'ms');
  wrap.classList.add('ticking');
  startTimer();
}

/* ===============================
   16. FUTURISTIC FX LAYER
   Hero HUD/parallax, progress bar, laser-wipe titles, spec meters,
   self-drawing journey line, gallery mask reveal + tilt, magnetic buttons.
   Heavy effects are skipped for reduced-motion and touch devices.
   =============================== */
function initializeFX() {
  var hero     = document.getElementById('hero');
  var heroImg  = document.querySelector('.rw-hero-img');
  var heroText = document.querySelector('.rw-hero-content');
  var progress = document.querySelector('#rw-progress span');
  var LITE     = RW_TOUCH || window.innerWidth < 768;

  if (RW_REDUCED) document.body.classList.add('rw-reduced');
  if (LITE) document.body.classList.add('rw-lite');

  splitHeroLetters();
  setupSpecMeters();
  var rail = setupJourneyRail();
  setupTitleWipes();
  setupSectionScan();
  setupGalleryReveal();
  if (!RW_REDUCED && !RW_TOUCH) { setupTilt(); setupMagnetic(); }
  addCursorTargets();

  /* Parallax targets: [element, speed] — positive = moves slower than scroll */
  var parallax = [];
  if (!RW_REDUCED && !LITE) {
    [['.rw-about-visual', -0.06], ['.rw-about-text', 0.04], ['.rw-bts-quote', 0.08],
     ['.rw-upcoming-placeholder', 0.05]].forEach(function (p) {
      document.querySelectorAll(p[0]).forEach(function (el) { parallax.push([el, p[1]]); });
    });
  }

  /* Mouse parallax on hero image */
  var mx = 0, my = 0, cx = 0, cy = 0;
  if (hero && !RW_REDUCED && !RW_TOUCH) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * -28;
      my = ((e.clientY - r.top) / r.height - 0.5) * -18;
    });
    hero.addEventListener('mouseleave', function () { mx = 0; my = 0; });
  }

  /* One rAF loop drives all scroll/mouse-linked effects */
  function loop() {
    var sy = window.scrollY;
    var vh = window.innerHeight;
    var docH = document.documentElement.scrollHeight - vh;

    if (progress) progress.style.transform = 'scaleX(' + (docH > 0 ? sy / docH : 0) + ')';

    if (!RW_REDUCED) {
      cx += (mx - cx) * 0.08;
      cy += (my - cy) * 0.08;
      var heroH = hero ? hero.offsetHeight : vh;
      if (sy < heroH * 1.2) {
        if (heroImg) heroImg.style.translate = cx.toFixed(2) + 'px ' + (cy + sy * 0.35).toFixed(2) + 'px';
        if (heroText && document.body.classList.contains('rw-booted')) {
          heroText.style.translate = '0 ' + (sy * 0.22).toFixed(1) + 'px';
          heroText.style.opacity = Math.max(0, 1 - sy / (heroH * 0.75)).toFixed(3);
        }
      }
      parallax.forEach(function (p) {
        var r = p[0].getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var off = (r.top + r.height / 2 - vh / 2) * p[1];
        p[0].style.translate = '0 ' + off.toFixed(1) + 'px';
      });
    }
    if (rail) rail.update(vh);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

/* "MEET" letters animate in one by one */
function splitHeroLetters() {
  var line = document.querySelector('.rw-title-line');
  if (!line) return;
  var txt = line.textContent;
  line.textContent = '';
  line.setAttribute('aria-label', txt);
  txt.split('').forEach(function (ch, i) {
    var s = document.createElement('span');
    s.className = 'rw-letter';
    s.style.setProperty('--i', i);
    s.setAttribute('aria-hidden', 'true');
    s.textContent = ch;
    line.appendChild(s);
  });
}

/* Spec cards: power meters + number count-up when each card is revealed */
function setupSpecMeters() {
  var LEVELS = [72, 58, 64, 96, 82, 88, 70, 92, 66, 78]; /* meter fill per card, in HTML order */
  document.querySelectorAll('.rw-spec-card').forEach(function (card, i) {
    var meter = document.createElement('div');
    meter.className = 'rw-spec-meter';
    meter.innerHTML = '<i style="--w:' + (LEVELS[i] || 70) + '%"></i>';
    card.appendChild(meter);

    var val  = card.querySelector('.rw-spec-value');
    var node = val && val.firstChild;
    var raw  = node && node.nodeType === 3 ? node.nodeValue.trim() : '';
    var countable = /^\d+$/.test(raw) && raw !== '6061';

    function go() {
      card.classList.add('rw-powered');
      if (!countable || RW_REDUCED) return;
      var target = parseInt(raw, 10), t0 = performance.now(), dur = 1300;
      (function f(now) {
        var p = Math.min(1, (now - t0) / dur);
        node.nodeValue = Math.round(target * (1 - Math.pow(1 - p, 3))) + ' ';
        if (p < 1) requestAnimationFrame(f); else node.nodeValue = raw + ' ';
      })(t0);
    }
    if (RW_REDUCED) { go(); return; }
    if (countable) node.nodeValue = '0 ';
    card.addEventListener('rw:revealed', go, { once: true });
  });
}

/* Journey: glowing line that draws itself; each event lights up when reached */
function setupJourneyRail() {
  var wrap = document.querySelector('#journey .container');
  var blocks = wrap ? wrap.querySelectorAll('.rw-je-block') : [];
  if (!blocks.length) return null;

  wrap.classList.add('rw-has-rail');
  var rail = document.createElement('div');
  rail.className = 'rw-rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = '<div class="rw-rail-fill"><span class="rw-rail-head"></span></div>';
  wrap.appendChild(rail);
  var fill = rail.querySelector('.rw-rail-fill');

  var nodes = Array.prototype.map.call(blocks, function () {
    var n = document.createElement('span');
    n.className = 'rw-rail-node';
    rail.appendChild(n);
    return n;
  });

  function place() {
    var first = blocks[0].offsetTop;
    var last  = blocks[blocks.length - 1];
    rail.style.top    = first + 'px';
    rail.style.height = (last.offsetTop + last.offsetHeight - first) + 'px';
    blocks.forEach(function (b, i) { nodes[i].style.top = (b.offsetTop - first + 34) + 'px'; });
  }
  place();
  window.addEventListener('resize', place);
  window.addEventListener('load', place);

  return {
    update: function (vh) {
      var r = rail.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh * 0.65 - r.top) / r.height));
      fill.style.height = (p * 100).toFixed(2) + '%';
      blocks.forEach(function (b, i) {
        var lit = b.getBoundingClientRect().top < vh * 0.65;
        b.classList.toggle('rw-lit', lit);
        nodes[i].classList.toggle('rw-lit', lit);
      });
    }
  };
}

/* Section titles: laser wipe + text unscramble */
function setupTitleWipes() {
  if (RW_REDUCED) return;
  var titles = document.querySelectorAll('.rw-section-title');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target._rwTitle; /* observe the header: clip-path hides the title from IO */
      t.classList.add('rw-wipe-go');
      rwScramble(t, 750, 120);
      io.unobserve(e.target);
    });
  }, { threshold: 0.5 });
  titles.forEach(function (t) {
    var host = t.parentElement;
    host._rwTitle = t;
    t.classList.add('rw-wipe-ready');
    io.observe(host);
  });
}

/* Quick scan-line flicker when a section comes into view */
function setupSectionScan() {
  if (RW_REDUCED) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.querySelector('.rw-scanfx').classList.add('run');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.rw-section').forEach(function (s) {
    var fx = document.createElement('div');
    fx.className = 'rw-scanfx';
    fx.setAttribute('aria-hidden', 'true');
    s.appendChild(fx);
    io.observe(s);
  });
}

/* Gallery items reveal through a diagonal mask (observes the grid — clip-path hides items from IO) */
function setupGalleryReveal() {
  if (RW_REDUCED) return;
  var grid = document.getElementById('galleryGrid');
  if (!grid) return;
  var items = grid.querySelectorAll('.rw-gallery-item');
  items.forEach(function (it) { it.classList.add('rw-masked'); });
  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    items.forEach(function (it, i) {
      it.style.transitionDelay = (Math.min(i, 8) * 90) + 'ms';
      it.classList.add('rw-unmasked');
      setTimeout(function () { it.style.transitionDelay = ''; it.classList.add('rw-done'); }, 1200 + Math.min(i, 8) * 90);
    });
    io.disconnect();
  }, { threshold: 0.05 });
  io.observe(grid);
}

/* Subtle 3D tilt on gallery and photo cards */
function setupTilt() {
  document.querySelectorAll('.rw-gallery-item, .rw-je-photo-card, .rw-sub-img-card').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
      el.style.setProperty('--rx', (y * -10).toFixed(2) + 'deg');
      el.classList.add('rw-tilting');
    });
    el.addEventListener('mouseleave', function () {
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
      el.classList.remove('rw-tilting');
    });
  });
}

/* Buttons pull slightly toward the cursor */
function setupMagnetic() {
  document.querySelectorAll('.rw-btn, .rw-reticle').forEach(function (btn) {
    btn.addEventListener('mousemove', function (e) {
      var r = btn.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2);
      var dy = e.clientY - (r.top + r.height / 2);
      btn.style.translate = (dx * 0.25).toFixed(1) + 'px ' + (dy * 0.35).toFixed(1) + 'px';
    });
    btn.addEventListener('mouseleave', function () { btn.style.translate = ''; });
  });
}

/* Crosshair cursor over images and the reticle */
function addCursorTargets() {
  document.querySelectorAll('.rw-sub-img-card, .rw-showcase-wrap, .rw-je-photo-card, .rw-gallery-item, .rw-reticle, .rw-splash-skip').forEach(function (el) {
    el.addEventListener('mouseenter', function () { document.body.classList.add('cursor-hover', 'cursor-target'); });
    el.addEventListener('mouseleave', function () { document.body.classList.remove('cursor-hover', 'cursor-target'); });
  });
  document.querySelectorAll('.rw-btn, button').forEach(function (el) {
    el.addEventListener('mouseenter', function () { document.body.classList.add('cursor-target'); });
    el.addEventListener('mouseleave', function () { document.body.classList.remove('cursor-target'); });
  });
}


/* ===============================
   17. 3D MODEL VIEWER
   Interactive Three.js viewer for the combat robot model.
   Supports rotation, zoom, pan, and preset camera views.
   Falls back gracefully if model file is unavailable.
   =============================== */
function initialize3DViewer() {
  // Check if Three.js is loaded
  if (typeof THREE === 'undefined') {
    console.warn('Three.js not loaded - 3D viewer disabled');
    return;
  }

  const container = document.getElementById('rw-3d-canvas-container');
  const canvas = document.getElementById('rw-3d-canvas');
  const loading = document.getElementById('rw-3d-loading');
  const fallback = document.getElementById('rw-3d-fallback');
  const presetBtns = document.querySelectorAll('.rw-3d-preset-btn');

  if (!container || !canvas) return;

  let scene, camera, renderer, controls, model;
  let animationId;

  // Scene setup
  function initScene() {
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1e);
    scene.fog = new THREE.Fog(0x0a0f1e, 10, 50);

    // Create camera
    camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(5, 3, 5);

    // Create renderer
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Add orbit controls
    if (typeof THREE.OrbitControls !== 'undefined') {
      controls = new THREE.OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.minDistance = 2;
      controls.maxDistance = 15;
      controls.maxPolarAngle = Math.PI / 1.8;
      controls.target.set(0, 0.5, 0);
    }

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0x00bfff, 1.2);
    mainLight.position.set(5, 8, 3);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0x7ec8ff, 0.6);
    fillLight.position.set(-5, 3, -3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x1e90ff, 0.8);
    rimLight.position.set(0, 2, -5);
    scene.add(rimLight);

    // Add ground plane
    const groundGeometry = new THREE.CircleGeometry(20, 64);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a2332,
      roughness: 0.8,
      metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    scene.add(ground);

    // Add grid helper
    const gridHelper = new THREE.GridHelper(20, 40, 0x2563eb, 0x1e3a5f);
    gridHelper.material.opacity = 0.3;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);

    // Try to load model
    loadModel();
  }

  // Load 3D model
  function loadModel() {
    // Path to your 3D model file (you'll need to add this)
    const modelPath = 'Assets/models/OverClock v1.glb'; // or .gltf

    if (typeof THREE.GLTFLoader === 'undefined') {
      console.warn('GLTFLoader not available');
      showFallback();
      return;
    }

    const loader = new THREE.GLTFLoader();

    loader.load(
      modelPath,
      function (gltf) {
        model = gltf.scene;

        // Scale and position model
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2 / maxDim;
        model.scale.multiplyScalar(scale);

        model.position.x = -center.x * scale;
        model.position.y = -box.min.y * scale;
        model.position.z = -center.z * scale;

        // Enable shadows
        model.traverse(function (child) {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            
            // Enhance materials
            if (child.material) {
              child.material.metalness = 0.8;
              child.material.roughness = 0.3;
            }
          }
        });

        scene.add(model);
        hideLoading();
        startAnimation();
      },
      function (xhr) {
        // Loading progress
        const percent = (xhr.loaded / xhr.total) * 100;
        console.log(percent + '% loaded');
      },
      function (error) {
        console.error('Error loading model:', error);
        showFallback();
      }
    );
  }

  // Create a simple placeholder cube if model not available
  function createPlaceholder() {
    const geometry = new THREE.BoxGeometry(2, 1, 1.5);
    const material = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.7,
      roughness: 0.3,
      emissive: 0x00bfff,
      emissiveIntensity: 0.2
    });
    model = new THREE.Mesh(geometry, material);
    model.castShadow = true;
    model.receiveShadow = true;
    model.position.y = 0.5;
    scene.add(model);
    
    hideLoading();
    startAnimation();
  }

  // Animation loop
  function animate() {
    animationId = requestAnimationFrame(animate);

    if (controls) {
      controls.update();
    }

    // Gentle auto-rotation when idle
    if (model && controls && !controls.autoRotate) {
      const time = Date.now() * 0.0001;
      model.rotation.y = Math.sin(time) * 0.1;
    }

    renderer.render(scene, camera);
  }

  function startAnimation() {
    animate();
  }

  function stopAnimation() {
    if (animationId) {
      cancelAnimationFrame(animationId);
    }
  }

  // Helper functions
  function hideLoading() {
    if (loading) {
      loading.classList.add('hidden');
      setTimeout(() => {
        loading.style.display = 'none';
      }, 500);
    }
  }

  function showFallback() {
    hideLoading();
    if (fallback) {
      fallback.style.display = 'flex';
    }
    // Create placeholder instead of showing error
    createPlaceholder();
  }

  // Camera preset views
  function setCameraView(view) {
    if (!camera || !controls) return;

    const distance = 5;
    let position, target;

    switch (view) {
      case 'top':
        position = { x: 0, y: 8, z: 0.1 };
        target = { x: 0, y: 0, z: 0 };
        break;
      case 'front':
        position = { x: 0, y: 2, z: distance };
        target = { x: 0, y: 0.5, z: 0 };
        break;
      case 'side':
        position = { x: distance, y: 2, z: 0 };
        target = { x: 0, y: 0.5, z: 0 };
        break;
      default: // 'default'
        position = { x: 5, y: 3, z: 5 };
        target = { x: 0, y: 0.5, z: 0 };
    }

    // Smooth camera transition
    const duration = 1000;
    const startPos = camera.position.clone();
    const startTarget = controls.target.clone();
    const startTime = Date.now();

    function animateCamera() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic

      camera.position.lerpVectors(startPos, new THREE.Vector3(position.x, position.y, position.z), eased);
      controls.target.lerpVectors(startTarget, new THREE.Vector3(target.x, target.y, target.z), eased);
      controls.update();

      if (progress < 1) {
        requestAnimationFrame(animateCamera);
      }
    }

    animateCamera();
  }

  // Event listeners
  presetBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      presetBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const view = this.getAttribute('data-view');
      setCameraView(view);
    });

    // Spotlight effect
    btn.addEventListener('mousemove', function (e) {
      const rect = this.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      this.style.setProperty('--mouse-x', x + '%');
      this.style.setProperty('--mouse-y', y + '%');
    });
  });

  // Handle window resize
  function onWindowResize() {
    if (!camera || !renderer) return;

    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  window.addEventListener('resize', onWindowResize);

  // Cleanup on page unload
  window.addEventListener('beforeunload', function () {
    stopAnimation();
    if (renderer) {
      renderer.dispose();
    }
    if (scene) {
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    }
  });

  // Initialize the scene
  initScene();
}

// Add to boot sequence
document.addEventListener('DOMContentLoaded', function () {
  initializeSplash();
  initializeNavigation();
  initializeFireCanvas();
  onBoot(initializeCounters);
  initializeScrollAnimations();
  initializeSpotlight();
  initializeGallery();
  initializeLightbox();
  initializeAccordion();
  initializeCursor();
  initializeBackToTop();
  initializeTypewriter();
  initializeShowcase();
  initializeFX();
  
  // Initialize 3D viewer after page loads
  setTimeout(initialize3DViewer, 500);
});
