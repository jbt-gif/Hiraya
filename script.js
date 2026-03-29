/* ═══════════════════════════════════════════════════
   HIRAYA SYSTEMS — Animations & Interactions
   GSAP 3 + ScrollTrigger + ScrollToPlugin
═══════════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* ══════════════════════════════════════════
   PRELOADER
══════════════════════════════════════════ */
const preloader = document.getElementById('preloader');
const plFill    = document.querySelector('.pl-fill');
const plLabel   = document.querySelector('.pl-label');

let progress = 0;
const tick = setInterval(() => {
  progress += Math.random() * 18;
  if (progress >= 100) {
    progress = 100;
    clearInterval(tick);
    plLabel.textContent = 'Ready';
    setTimeout(dismissPreloader, 300);
  }
  plFill.style.width = progress + '%';
}, 80);

function dismissPreloader() {
  gsap.to(preloader, {
    yPercent: -100,
    duration: 0.9,
    ease: 'power4.inOut',
    onComplete: () => { preloader.remove(); }
  });
}

/* ══════════════════════════════════════════
   LENIS SMOOTH SCROLL
══════════════════════════════════════════ */
const lenis = new Lenis({
  duration: 1.2,
  easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add(time => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);


/* ══════════════════════════════════════════
   DIRECTIONAL HOVER — primary buttons
══════════════════════════════════════════ */
document.querySelectorAll('.btn-primary').forEach(btn => {
  // inject fill element
  const fill = document.createElement('span');
  fill.className = 'btn-fill';
  btn.appendChild(fill);

  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    fill.style.setProperty('--fx', (e.clientX - r.left) + 'px');
    fill.style.setProperty('--fy', (e.clientY - r.top)  + 'px');
  });
});


/* ══════════════════════════════════════════
   NAVBAR + ACTIVE SECTION
══════════════════════════════════════════ */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// Mobile toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
  navbar.classList.toggle('nav-open');
});
document.querySelectorAll('.nav-links a, .nav-cta').forEach(a => {
  a.addEventListener('click', () => navbar.classList.remove('nav-open'));
});

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

ScrollTrigger.create({
  trigger: 'body',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 160) current = s.id;
    });
    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  }
});

/* ══════════════════════════════════════════
   HERO: entrance animation
══════════════════════════════════════════ */
const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

heroTl
  .to('.hero-meta',    { opacity: 1, y: 0, duration: 0.7, delay: 0.2 })
  .to('.h-line',       { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, '-=0.3')
  .to('.hero-bottom',  { opacity: 1, y: 0, duration: 0.8 }, '-=0.5')
  .to('.hero-scroll',  { opacity: 1, duration: 0.6 }, '-=0.3');

/* Parallax on the decorative bg word */
gsap.to('.hero-bg-word', {
  yPercent: 15,
  ease: 'none',
  scrollTrigger: {
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1.5,
  }
});

/* ══════════════════════════════════════════
   SCROLL REVEAL — generic .reveal elements
══════════════════════════════════════════ */
gsap.utils.toArray('.reveal').forEach(el => {
  gsap.to(el, {
    opacity: 1, y: 0,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: el,
      start: 'top 87%',
      toggleActions: 'play none none none',
    }
  });
});

/* ══════════════════════════════════════════
   SERVICE LIST — staggered reveal
══════════════════════════════════════════ */
gsap.utils.toArray('.svc-item').forEach((item, i) => {
  gsap.fromTo(item,
    { opacity: 0, y: 20 },
    {
      opacity: 1, y: 0,
      duration: 0.6,
      ease: 'power3.out',
      delay: i * 0.06,
      scrollTrigger: {
        trigger: item,
        start: 'top 93%',
        toggleActions: 'play none none none',
      }
    }
  );
});

/* ══════════════════════════════════════════
   STAT NUMBERS — count-up
══════════════════════════════════════════ */
document.querySelectorAll('.stat-n').forEach(el => {
  const raw = el.textContent.trim();
  if (isNaN(parseFloat(raw))) return;
  const target = parseFloat(raw);
  const obj = { v: 0 };

  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.to(obj, {
        v: target, duration: 1.8, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(obj.v); }
      });
    }
  });
});

/* ══════════════════════════════════════════
   ABOUT SECTION — split headline chars
══════════════════════════════════════════ */
const aboutHeadline = document.querySelector('.about-headline');
if (aboutHeadline) {
  // Wrap words in spans for word-level animation
  const words = aboutHeadline.innerHTML.split(' ');
  aboutHeadline.innerHTML = words
    .map(w => `<span class="word-wrap" style="display:inline-block;overflow:hidden;"><span class="word" style="display:inline-block;">${w}</span></span>`)
    .join(' ');

  ScrollTrigger.create({
    trigger: aboutHeadline,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.fromTo('.word',
        { y: '110%', opacity: 0 },
        { y: '0%', opacity: 1, duration: 0.7, stagger: 0.05, ease: 'power3.out' }
      );
    }
  });
}


/* ══════════════════════════════════════════
   CTA BAND — horizontal shimmer on headline
══════════════════════════════════════════ */
ScrollTrigger.create({
  trigger: '#cta-band',
  start: 'top 80%',
  once: true,
  onEnter: () => {
    gsap.fromTo('#cta-band h2',
      { backgroundSize: '0% 2px' },
      { backgroundSize: '100% 2px', duration: 1.2, ease: 'power2.inOut' }
    );
  }
});

/* ══════════════════════════════════════════
   SMOOTH ANCHOR SCROLL
══════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    gsap.to(window, {
      scrollTo: { y: target, offsetY: 72 },
      duration: 1.1,
      ease: 'power3.inOut'
    });
  });
});

/* ══════════════════════════════════════════
   CONTACT FORM — feedback
══════════════════════════════════════════ */
const form = document.getElementById('contactForm');
form?.addEventListener('submit', e => {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');
  const text = btn.querySelector('.btn-text');
  gsap.to(btn, { scale: 0.97, duration: 0.1, yoyo: true, repeat: 1 });
  text.textContent = 'Message Sent ✓';
  btn.style.background = '#22c55e';
  btn.disabled = true;
  setTimeout(() => {
    text.textContent = 'Send Message';
    btn.style.background = '';
    btn.disabled = false;
    form.reset();
  }, 3500);
});

/* ══════════════════════════════════════════
   SECTION DIVIDER LINES — draw in on scroll
══════════════════════════════════════════ */
gsap.utils.toArray('section').forEach(section => {
  gsap.fromTo(section,
    { borderTopColor: 'rgba(255,255,255,0)' },
    {
      borderTopColor: 'rgba(255,255,255,0.06)',
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 95%',
        toggleActions: 'play none none none',
      }
    }
  );
});
