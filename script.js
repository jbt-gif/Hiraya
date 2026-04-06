/* ═══════════════════════════════════════════════════
   HIRAYA SYSTEMS — Main Script
   Lenis smooth scroll + GSAP ScrollTrigger + interactions
═══════════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* ══════════════════════════════════════════
   LENIS SMOOTH SCROLL
══════════════════════════════════════════ */
const lenis = new Lenis({
  duration:        1.9,
  easing:          t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth:          true,
  mouseMultiplier: 0.72,
  touchMultiplier: 1.4,
  infinite:        false,
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(time => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

/* ══════════════════════════════════════════
   PARTICLE SCROLL PROGRESS
   Writes window.particleProgress (0–1) so
   particles.js can drive the morph state.
══════════════════════════════════════════ */
window.particleProgress = 0;

ScrollTrigger.create({
  trigger: 'body',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: self => {
    window.particleProgress = self.progress;
  },
});

/* ══════════════════════════════════════════
   VIDEO BACKGROUND SWITCHING
   hero-bg → section-bg-a (services/process)
   → section-bg-b (about/contact)
══════════════════════════════════════════ */
const vidHero     = document.getElementById('video-hero');
const vidA        = document.getElementById('video-sections-a');
const vidB        = document.getElementById('video-sections-b');
const allVids     = [vidHero, vidA, vidB];

/* Slow down 3rd video so it feels smooth */
/* playbackRate left at default 1.0 — natural speed */

/* ── Seamless loop crossfade ──
   When each video is within 1.5s of ending,
   fade it out then restart from 0 — hides the
   loop seam without a hard jump.              */
function setupSeamlessLoop(vid) {
  if (!vid) return;
  let looping = false;
  vid.addEventListener('timeupdate', () => {
    if (!vid.duration) return;
    const remaining = vid.duration - vid.currentTime;
    if (remaining < 2.5 && !looping) {
      looping = true;
      vid.style.transition = 'opacity 1.8s ease';
      vid.style.opacity    = '0';
      setTimeout(() => {
        vid.currentTime = 0;
        vid.play();
        vid.style.opacity = '';   /* restore — CSS .active handles this */
        looping = false;
      }, 1800);
    }
  });
}

setupSeamlessLoop(vidHero);
setupSeamlessLoop(vidA);
setupSeamlessLoop(vidB);

function setActiveVideo(vid) {
  allVids.forEach(v => {
    if (!v) return;
    v.classList.remove('active');
    v.style.transition = 'opacity 1.8s ease';
    v.style.opacity = '';
  });
  if (vid) vid.classList.add('active');
}

/* Show hero video immediately */
setActiveVideo(vidHero);

ScrollTrigger.create({
  trigger: '#services',
  start: 'top 60%',
  onEnter:      () => setActiveVideo(vidA),
  onLeaveBack:  () => setActiveVideo(vidHero),
});

ScrollTrigger.create({
  trigger: '#about',
  start: 'top 60%',
  onEnter:      () => setActiveVideo(vidB),
  onLeaveBack:  () => setActiveVideo(vidA),
});

/* ══════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════ */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* Mobile toggle */
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
  navbar.classList.toggle('nav-open');
});
document.querySelectorAll('.nav-links a, .nav-cta').forEach(a => {
  a.addEventListener('click', () => navbar.classList.remove('nav-open'));
});

/* Active nav link — highlight based on scroll position */
const sectionEls  = document.querySelectorAll('section[id]');
const navLinkEls  = document.querySelectorAll('.nav-links a');

ScrollTrigger.create({
  trigger: 'body',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: () => {
    let current = '';
    sectionEls.forEach(s => {
      if (window.scrollY >= s.offsetTop - 180) current = s.id;
    });
    navLinkEls.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  },
});

/* ══════════════════════════════════════════
   HERO ENTRANCE ANIMATION
══════════════════════════════════════════ */
/* Set initial state for hero animated elements */
gsap.set('.hero-anim', { opacity: 0, y: 36 });

const heroTl = gsap.timeline({
  defaults: { ease: 'power4.out' },
  delay: 0.1,
});

heroTl
  .to('.hero-tag.hero-anim',          { opacity: 1, y: 0, duration: 0.7 })
  .to('.h-line.hero-anim',            { opacity: 1, y: 0, duration: 1.1, stagger: 0.13 }, '-=0.35')
  .to('.hero-manifesto.hero-anim',    { opacity: 1, y: 0, duration: 0.85 }, '-=0.3')
  .to('.hero-bottom.hero-anim',       { opacity: 1, y: 0, duration: 0.85 }, '-=0.55')
  .to('.hero-scroll-hint.hero-anim',  { opacity: 1, y: 0, duration: 0.5 }, '-=0.4');

/* ══════════════════════════════════════════
   GENERIC SCROLL REVEAL — .reveal elements
══════════════════════════════════════════ */
gsap.utils.toArray('.reveal').forEach(el => {
  gsap.fromTo(el,
    { opacity: 0, y: 32 },
    {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 87%',
        toggleActions: 'play none none none',
      },
    }
  );
});

/* ══════════════════════════════════════════
   SERVICE LIST — staggered cascade
══════════════════════════════════════════ */
gsap.utils.toArray('.svc-item').forEach((item, i) => {
  gsap.fromTo(item,
    { opacity: 0, y: 24 },
    {
      opacity: 1,
      y: 0,
      duration: 0.65,
      ease: 'power3.out',
      delay: i * 0.065,
      scrollTrigger: {
        trigger: item,
        start: 'top 93%',
        toggleActions: 'play none none none',
      },
    }
  );
});

/* Service item — progress line hover (GSAP controls scaleX) */
gsap.utils.toArray('.svc-item').forEach(item => {
  const bar = item.querySelector('.svc-progress');
  if (!bar) return;
  item.addEventListener('mouseenter', () =>
    gsap.to(bar, { scaleX: 1, duration: 0.4, ease: 'power2.out' })
  );
  item.addEventListener('mouseleave', () =>
    gsap.to(bar, { scaleX: 0, duration: 0.3, ease: 'power2.in' })
  );
});

/* ══════════════════════════════════════════
   SECTION BORDER DRAW-IN
   Animates border-top-color when sections
   enter the viewport.
══════════════════════════════════════════ */
gsap.utils.toArray('section').forEach(section => {
  gsap.fromTo(section,
    { borderTopColor: 'rgba(77,159,255,0)' },
    {
      borderTopColor: 'rgba(77,159,255,0.08)',
      duration: 1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 95%',
        toggleActions: 'play none none none',
      },
    }
  );
});

/* ══════════════════════════════════════════
   SMOOTH ANCHOR SCROLL
══════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, {
      offset:   -72,
      duration: 1.4,
      easing:   t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    navbar.classList.remove('nav-open');
  });
});
