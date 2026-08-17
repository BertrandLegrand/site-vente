/* ============================================
   PACSSA FOOD — Interactions & animations
   ============================================ */

(() => {
  'use strict';

  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* -----------------------------------------
     0. Reduced motion respect
  ----------------------------------------- */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------
     1. Preloader animation
  ----------------------------------------- */
  const preloader = qs('#preloader');
  const preloaderBar = qs('#preloaderBar');
  const preloaderLetters = qsa('.preloader__letter');

  function runPreloader() {
    if (prefersReduced) {
      preloader?.classList.add('is-hidden');
      return;
    }
    const tl = gsap.timeline({
      onComplete: () => {
        preloader.classList.add('is-hidden');
        setTimeout(() => preloader.remove(), 600);
      }
    });
    tl.to(preloaderLetters, {
      y: 0,
      opacity: 1,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.06
    });
    tl.to(preloaderBar, {
      width: '100%',
      duration: 1.2,
      ease: 'power2.inOut'
    }, '<0.2');
    tl.to(preloaderBar, {
      width: '100%',
      duration: 0.3
    });
  }

  /* -----------------------------------------
     2. Custom cursor (desktop only)
  ----------------------------------------- */
  const cursor = qs('#cursor');
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (cursor && !isTouch) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.classList.add('is-visible');
      gsap.to(cursor.querySelector('.cursor__dot'), {
        x: mouseX,
        y: mouseY,
        duration: 0.1,
        ease: 'power3.out'
      });
    });

    const tick = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      const ring = cursor.querySelector('.cursor__ring');
      if (ring) {
        ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    qsa('a, button, .chip, .dish-card, .gallery__item, .spec-card, .t-btn, input, textarea, select').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  }

  /* -----------------------------------------
     3. Navigation — scroll transform + active link + mobile
  ----------------------------------------- */
  const nav = qs('#nav');
  const navBurger = qs('#navBurger');
  const navMenu = qs('.nav__menu');
  const navLinks = qsa('.nav__menu a[data-link]');

  const onScrollNav = () => {
    if (window.scrollY > 60) nav?.classList.add('is-scrolled');
    else nav?.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  if (navBurger) {
    navBurger.addEventListener('click', () => {
      const open = navMenu.classList.toggle('is-open');
      navBurger.setAttribute('aria-expanded', String(open));
    });
    navMenu?.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navMenu.classList.remove('is-open');
        navBurger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active section tracking for nav
  const sections = qsa('main section[id]');
  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            const target = link.getAttribute('href');
            link.classList.toggle('is-active', target === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }

  /* -----------------------------------------
     4. Magnetic buttons
  ----------------------------------------- */
  qsa('.magnetic').forEach(el => {
    if (prefersReduced || isTouch) return;
    const strength = 0.3;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      gsap.to(el, { x: x * strength, y: y * strength, duration: 0.4, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    });
  });

  /* -----------------------------------------
     5. Hero animation (title reveal, parallax, shapes)
  ----------------------------------------- */
  function animateHero() {
    if (prefersReduced) return;

    const tl = gsap.timeline({ delay: 0.2 });
    tl.from('.hero__eyebrow', { y: 20, opacity: 0, duration: 0.7, ease: 'power3.out' })
      .to('.hero__title .line > span', {
        y: 0,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.12
      }, '-=0.4')
      .from('.hero__lead', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out' }, '-=0.6')
      .from('.hero__actions .btn', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1 }, '-=0.5')
      .from('.hero__meta-item', { y: 20, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, '-=0.4');

    // Floating shapes — gentle continuous animation
    gsap.to('.shape--1', { y: -40, duration: 8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.shape--2', { y: -30, duration: 10, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1 });
    gsap.to('.shape--3', { y: -20, rotation: 360, duration: 18, ease: 'none', repeat: -1 });
    gsap.to('.shape--4', { y: -25, rotation: -180, duration: 14, ease: 'none', repeat: -1 });
    gsap.to('.shape--5', { y: -15, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });

    // Parallax background on scroll
    gsap.to('.hero__bg-image', {
      yPercent: 20,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  /* -----------------------------------------
     6. Section title word-by-word reveal
  ----------------------------------------- */
  function revealSectionTitles() {
    qsa('.section__title .word').forEach(group => {
      const inner = group.querySelector('span');
      if (!inner) return;
      gsap.fromTo(inner,
        { y: '110%' },
        {
          y: '0%',
          duration: 1.1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: group,
            start: 'top 90%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    });
  }

  /* -----------------------------------------
     7. Stats counters
  ----------------------------------------- */
  function animateCounters() {
    qsa('[data-counter]').forEach(el => {
      const span = el.querySelector('[data-count]');
      if (!span) return;
      const target = parseInt(span.dataset.count, 10);
      gsap.fromTo(span,
        { textContent: 0 },
        {
          textContent: target,
          duration: 2.2,
          ease: 'power2.out',
          snap: { textContent: 1 },
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            once: true
          }
        }
      );
    });
  }

  /* -----------------------------------------
     8. About reveal (words + images)
  ----------------------------------------- */
  function animateAbout() {
    if (prefersReduced) return;

    // Reveal about lead words
    gsap.to('.about .reveal-word', {
      opacity: 1,
      duration: 0.5,
      ease: 'power2.out',
      stagger: 0.04,
      scrollTrigger: {
        trigger: '.about__lead',
        start: 'top 80%',
        once: true
      }
    });

    // About media entrance
    gsap.from('.about__media-img--1', {
      clipPath: 'inset(100% 0 0 0)',
      duration: 1.2,
      ease: 'power4.out',
      scrollTrigger: { trigger: '.about__media', start: 'top 75%' }
    });
    gsap.from('.about__media-img--2', {
      clipPath: 'inset(0 0 100% 0)',
      duration: 1.0,
      ease: 'power4.out',
      delay: 0.2,
      scrollTrigger: { trigger: '.about__media', start: 'top 75%' }
    });
    gsap.from('.about__seal', {
      scale: 0,
      rotation: -180,
      opacity: 0,
      duration: 1.2,
      ease: 'back.out(1.7)',
      delay: 0.6,
      scrollTrigger: { trigger: '.about__media', start: 'top 75%' }
    });
  }

  /* -----------------------------------------
     9. Menu — data + filter + entrance
  ----------------------------------------- */
  const menuData = [
    { name: 'Ndolè', category: 'main', price: '6 500 FCFA', tag: 'Phare', tagClass: 'dish-card__tag--green', img: 'assets/images/Ndole.webp', desc: 'Feuilles de ndolè mijotées à l\'arachide, viande boucanée, plantain frit.', rating: '4.8' },
    { name: 'Eru Forestier', category: 'main', price: '6 800 FCFA', tag: 'Sud-Ouest', tagClass: 'dish-card__tag--green', img: 'https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&w=800&q=80', desc: 'Feuilles d\'eru, waterfufu, poisson fumé et bœuf séché.', rating: '4.7' },
    { name: 'Poulet DG', category: 'main', price: '8 500 FCFA', tag: 'Signature', tagClass: '', img: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=800&q=80', desc: 'Poulet fermier sauté au plantain mûr, légumes croquants, sauce maison.', rating: '4.9' },
    { name: 'Sanga — Sauce Graine', category: 'main', price: '7 200 FCFA', tag: 'Incontournable', tagClass: 'dish-card__tag--green', img: 'assets/images/sanga.jfif', desc: 'Sauce onctueuse aux graines de palme, riz parfumé, poisson fumé.', rating: '4.9' },
    { name: 'Mbongo Tchobi', category: 'main', price: '7 500 FCFA', tag: 'Tradition', tagClass: 'dish-card__tag--green', img: 'assets/images/Mbongo Tchobi.jfif', desc: 'Sauce noire épicée à base d\'écorces, poisson ou viande, plantain.', rating: '4.7' },
    { name: 'Riz Sauté Pacssa', category: 'main', price: '5 800 FCFA', tag: 'Maison', tagClass: 'dish-card__tag--yellow', img: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80', desc: 'Riz sauté aux légumes, crevettes et morceaux de bœuf, œuf miroir.', rating: '4.6' },
    { name: 'Koki revisité', category: 'starter', price: '3 500 FCFA', tag: 'Entrée', tagClass: '', img: 'assets/images/Koki revisité.jfif', desc: 'Notre interprétation du koki, sauce miel de forêt, fruits exotiques.', rating: '4.8' },
    { name: 'Beignets Soufflés', category: 'starter', price: '2 500 FCFA', tag: 'Entrée', tagClass: '', img: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=800&q=80', desc: 'Beignets dorés à la fleur de jasmin, servis tièdes avec sauce piment doux.', rating: '4.7' },
    { name: 'Plantains Frits', category: 'starter', price: '2 200 FCFA', tag: 'Entrée', tagClass: '', img: 'assets/images/Plantains Frits.jfif', desc: 'Bananes plantains mûres, frites à l\'huile rouge, sauce piquante maison.', rating: '4.6' },
    { name: 'Salade Tropicale', category: 'starter', price: '3 800 FCFA', tag: 'Entrée', tagClass: '', img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80', desc: 'Mangue, papaye, avocat, vinaigrette aux fruits de la passion.', rating: '4.5' },
    { name: 'Beignets Sucrés', category: 'dessert', price: '2 800 FCFA', tag: 'Dessert', tagClass: 'dish-card__tag--yellow', img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80', desc: 'Beignets moelleux saupoudrés de sucre vanillé et noix de coco.', rating: '4.8' },
    { name: 'Bouillie de Mil', category: 'dessert', price: '2 200 FCFA', tag: 'Dessert', tagClass: 'dish-card__tag--yellow', img: 'https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?auto=format&fit=crop&w=800&q=80', desc: 'Bouillie de mil onctueuse, lait, sucre de canne, beurre de karité.', rating: '4.6' },
    { name: 'Fruits de Saison', category: 'dessert', price: '3 200 FCFA', tag: 'Dessert', tagClass: 'dish-card__tag--yellow', img: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80', desc: 'Sélection de fruits mûrs à point, sorbet mangue-passion.', rating: '4.5' },
    { name: 'Bissap Glacé', category: 'drink', price: '2 000 FCFA', tag: 'Boisson', tagClass: '', img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80', desc: 'Infusion de fleurs d\'hibiscus, gingembre, menthe fraîche et glaçons.', rating: '4.9' },
    { name: 'Jus de Gingembre', category: 'drink', price: '2 000 FCFA', tag: 'Boisson', tagClass: '', img: 'https://images.unsplash.com/photo-1546171753-97d7676e4602?auto=format&fit=crop&w=800&q=80', desc: 'Jus de gingembre frais, citron, miel — piquant et désaltérant.', rating: '4.8' },
    { name: 'Folere — Jus de Folere', category: 'drink', price: '2 500 FCFA', tag: 'Boisson', tagClass: '', img: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=800&q=80', desc: 'Jus de fleurs d\'hibiscus sauvage, note acidulée et parfum unique.', rating: '4.7' }
  ];

  function renderMenu() {
    const grid = qs('#menuGrid');
    if (!grid) return;
    const counts = { all: menuData.length };
    menuData.forEach(d => { counts[d.category] = (counts[d.category] || 0) + 1; });

    grid.innerHTML = menuData.map(d => `
      <article class="dish-card" data-category="${d.category}">
        <div class="dish-card__media" style="background-image:url('${d.img}')">
          <span class="dish-card__tag ${d.tagClass}">${d.tag}</span>
        </div>
        <div class="dish-card__body">
          <div class="dish-card__head">
            <h3 class="dish-card__title">${d.name}</h3>
            <span class="dish-card__price">${d.price}</span>
          </div>
          <p class="dish-card__desc">${d.desc}</p>
          <div class="dish-card__meta">
            <span>${categoryLabel(d.category)}</span>
            <span class="dish-card__rating">★ ${d.rating}</span>
          </div>
        </div>
      </article>
    `).join('');

    const countAll = qs('[data-count-all]');
    if (countAll) countAll.textContent = `(${counts.all})`;

    qsa('.chip').forEach(c => {
      const f = c.dataset.filter;
      const span = document.createElement('span');
      span.className = 'chip__count';
      span.textContent = counts[f] ? `(${counts[f]})` : '';
      if (!c.querySelector('.chip__count')) c.appendChild(span);
    });
  }

  function categoryLabel(c) {
    return { main: 'Plat principal', starter: 'Entrée', dessert: 'Dessert', drink: 'Boisson' }[c] || c;
  }

  function filterMenu(filter) {
    const cards = qsa('.dish-card');
    cards.forEach(card => {
      const cat = card.dataset.category;
      const show = filter === 'all' || cat === filter;
      if (show) {
        card.classList.remove('is-hidden');
        gsap.fromTo(card, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
      } else {
        gsap.to(card, {
          opacity: 0,
          y: -16,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: () => card.classList.add('is-hidden')
        });
      }
    });
  }

  function animateMenuEntrance() {
    if (prefersReduced) return;
    gsap.from('.menu__filters .chip', {
      opacity: 0,
      y: 20,
      duration: 0.6,
      stagger: 0.06,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.menu__filters', start: 'top 85%' }
    });
    gsap.from('.dish-card', {
      opacity: 0,
      y: 40,
      duration: 0.7,
      stagger: 0.06,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.menu__grid', start: 'top 85%' }
    });
  }

  /* -----------------------------------------
     10. Specialties — horizontal scroll + reveal
  ----------------------------------------- */
  function animateSpecialties() {
    if (prefersReduced) return;

    gsap.from('.spec-card', {
      opacity: 0,
      y: 60,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.specialties__rail', start: 'top 80%' }
    });

    // Subtle parallax on each card image while scrolling horizontally
    qsa('.spec-card').forEach(card => {
      const media = card.querySelector('.spec-card__media');
      gsap.to(media, {
        backgroundPosition: '50% 70%',
        ease: 'none',
        scrollTrigger: {
          trigger: card,
          containerAnimation: undefined,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });
  }

  /* -----------------------------------------
     11. Gallery — clip-path reveal
  ----------------------------------------- */
  function animateGallery() {
    if (prefersReduced) return;
    qsa('.gallery__item').forEach((item, i) => {
      gsap.from(item, {
        clipPath: 'inset(100% 0% 0% 0%)',
        opacity: 0,
        duration: 1.1,
        ease: 'power4.out',
        delay: (i % 4) * 0.08,
        scrollTrigger: { trigger: item, start: 'top 85%' }
      });
    });
  }

  /* -----------------------------------------
     12. Testimonials — slider
  ----------------------------------------- */
  function initTestimonials() {
    const track = qs('#testimonialsTrack');
    const prevBtn = qs('#tPrev');
    const nextBtn = qs('#tNext');
    const dotsContainer = qs('#tDots');
    if (!track) return;

    const cards = qsa('.t-card', track);
    const total = cards.length;
    let current = 0;

    // Per-view calculation
    let perView = 3;
    const computePerView = () => {
      if (window.innerWidth <= 720) perView = 1;
      else if (window.innerWidth <= 1024) perView = 2;
      else perView = 3;
    };
    computePerView();

    const maxIndex = Math.max(0, total - perView);

    // Build dots
    const buildDots = () => {
      dotsContainer.innerHTML = '';
      for (let i = 0; i <= maxIndex; i++) {
        const b = document.createElement('button');
        b.setAttribute('aria-label', `Avis ${i + 1}`);
        b.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(b);
      }
      updateDots();
    };

    const updateDots = () => {
      qsa('button', dotsContainer).forEach((b, i) => b.classList.toggle('is-active', i === current));
    };

    const goTo = (i) => {
      current = Math.max(0, Math.min(maxIndex, i));
      const gap = 32;
      const cardWidth = cards[0].getBoundingClientRect().width + gap;
      track.style.transform = `translateX(-${current * cardWidth}px)`;
      updateDots();
    };

    prevBtn?.addEventListener('click', () => goTo(current - 1));
    nextBtn?.addEventListener('click', () => goTo(current + 1));

    window.addEventListener('resize', () => {
      computePerView();
      buildDots();
      goTo(Math.min(current, Math.max(0, total - perView)));
    });

    buildDots();

    // Auto-advance
    let auto = setInterval(() => {
      const next = current >= maxIndex ? 0 : current + 1;
      goTo(next);
    }, 6000);

    track.parentElement.addEventListener('mouseenter', () => clearInterval(auto));
    track.parentElement.addEventListener('mouseleave', () => {
      auto = setInterval(() => {
        const next = current >= maxIndex ? 0 : current + 1;
        goTo(next);
      }, 6000);
    });

    // Reveal on scroll
    if (!prefersReduced && window.gsap) {
      gsap.from(cards, {
        opacity: 0,
        y: 30,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.testimonials', start: 'top 80%' }
      });
    }
  }

  /* -----------------------------------------
     13. Reservation form — validation
  ----------------------------------------- */
  function initReservation() {
    const form = qs('#reservationForm');
    if (!form) return;

    const success = qs('#reservationSuccess');

    const setError = (name, msg) => {
      const input = form.querySelector(`[name="${name}"]`);
      const field = input?.closest('.field');
      const errEl = form.querySelector(`[data-error-for="${name}"]`);
      if (msg) {
        field?.classList.add('has-error');
        if (errEl) errEl.textContent = msg;
      } else {
        field?.classList.remove('has-error');
        if (errEl) errEl.textContent = '';
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const data = new FormData(form);

      const name = (data.get('name') || '').toString().trim();
      if (name.length < 2) { setError('name', 'Veuillez indiquer votre nom complet.'); valid = false; } else setError('name', '');

      const date = (data.get('date') || '').toString();
      if (!date) { setError('date', 'Date requise.'); valid = false; }
      else {
        const chosen = new Date(date);
        const today = new Date(); today.setHours(0, 0, 0, 0);
        if (chosen < today) { setError('date', 'La date doit être aujourd\'hui ou plus tard.'); valid = false; }
        else setError('date', '');
      }

      const time = (data.get('time') || '').toString();
      if (!time) { setError('time', 'Heure requise.'); valid = false; } else setError('time', '');

      const guests = (data.get('guests') || '').toString();
      if (!guests) { setError('guests', 'Sélectionnez le nombre de convives.'); valid = false; } else setError('guests', '');

      const phone = (data.get('phone') || '').toString().trim();
      if (phone.length < 7) { setError('phone', 'Numéro de téléphone invalide.'); valid = false; } else setError('phone', '');

      const email = (data.get('email') || '').toString().trim();
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(email)) { setError('email', 'Email invalide.'); valid = false; } else setError('email', '');

      if (valid) {
        success.hidden = false;
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        form.reset();
        setTimeout(() => { success.hidden = true; }, 7000);
      }
    });

    // Live clear errors on input
    form.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => {
        const f = el.closest('.field');
        f?.classList.remove('has-error');
        const name = el.getAttribute('name');
        const errEl = form.querySelector(`[data-error-for="${name}"]`);
        if (errEl) errEl.textContent = '';
      });
    });
  }

  /* -----------------------------------------
     14. Newsletter form
  ----------------------------------------- */
  function initNewsletter() {
    const form = qs('#newsletterForm');
    const msg = qs('#newsletterMsg');
    if (!form || !msg) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.querySelector('input').value.trim();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.hidden = false;
        form.reset();
        setTimeout(() => { msg.hidden = true; }, 5000);
      }
    });
  }

  /* -----------------------------------------
     15. Generic scroll reveals
  ----------------------------------------- */
  function genericReveals() {
    if (prefersReduced || !window.gsap || !window.ScrollTrigger) return;

    qsa('.reservation__copy, .contact__info, .contact__map').forEach(el => {
      gsap.from(el, {
        opacity: 0,
        y: 40,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    qsa('.stat').forEach((el, i) => {
      gsap.from(el, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        delay: i * 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.about__stats', start: 'top 85%' }
      });
    });

    qsa('.footer__col, .footer__brand').forEach((el, i) => {
      gsap.from(el, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        delay: i * 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.footer', start: 'top 90%' }
      });
    });
  }

  /* -----------------------------------------
     16. Smooth anchor scrolling (offset for fixed nav)
  ----------------------------------------- */
  function initSmoothScroll() {
    qsa('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const target = qs(href);
        if (!target) return;
        e.preventDefault();
        const offset = nav?.offsetHeight || 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset + 1;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* -----------------------------------------
     17. Boot
  ----------------------------------------- */
  function boot() {
    if (!window.gsap) {
      // GSAP failed to load — degrade gracefully
      runPreloader();
      renderMenu();
      initReservation();
      initNewsletter();
      initSmoothScroll();
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    renderMenu();
    initSmoothScroll();

    // Menu filters
    qsa('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        qsa('.chip').forEach(c => {
          c.classList.remove('is-active');
          c.setAttribute('aria-selected', 'false');
        });
        chip.classList.add('is-active');
        chip.setAttribute('aria-selected', 'true');
        filterMenu(chip.dataset.filter);
      });
    });

    runPreloader();
    animateHero();
    revealSectionTitles();
    animateCounters();
    animateAbout();
    animateMenuEntrance();
    animateSpecialties();
    animateGallery();
    initTestimonials();
    initReservation();
    initNewsletter();
    genericReveals();

    ScrollTrigger.refresh();
  }

  // Wait for everything (defer + onload)
  window.addEventListener('load', boot);
})();
