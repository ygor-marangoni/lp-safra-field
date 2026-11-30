const navShell = document.querySelector('.nav-shell');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navegacao');
const menuPanel = document.querySelector('.mobile-menu');
const narrowNav = window.matchMedia('(max-width: 1050px)');

if (navShell && menu && nav && menuPanel) {
  let lockedScrollY = 0;
  let previousBodyPosition = '';
  let previousBodyTop = '';
  let previousBodyLeft = '';
  let previousBodyRight = '';
  let previousBodyWidth = '';
  function setMenu(open, restoreFocus = false) {
    const wasOpen = menu.getAttribute('aria-expanded') === 'true';
    const isOpen = narrowNav.matches && Boolean(open);
    if (isOpen && !wasOpen) {
      lockedScrollY = window.scrollY;
      previousBodyPosition = document.body.style.position;
      previousBodyTop = document.body.style.top;
      previousBodyLeft = document.body.style.left;
      previousBodyRight = document.body.style.right;
      previousBodyWidth = document.body.style.width;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${lockedScrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
    }
    menu.setAttribute('aria-expanded', String(isOpen));
    menu.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', isOpen);
    menuPanel.classList.toggle('is-open', isOpen);
    nav.setAttribute('aria-hidden', String(narrowNav.matches && !isOpen));
    nav.inert = narrowNav.matches && !isOpen;
    navShell.classList.toggle('menu-open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
    if (!isOpen && wasOpen) {
      document.body.style.position = previousBodyPosition;
      document.body.style.top = previousBodyTop;
      document.body.style.left = previousBodyLeft;
      document.body.style.right = previousBodyRight;
      document.body.style.width = previousBodyWidth;
      const previousScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, lockedScrollY);
      requestAnimationFrame(() => {
        document.documentElement.style.scrollBehavior = previousScrollBehavior;
      });
    }
    if (restoreFocus) menu.focus({ preventScroll: true });
  }

  function syncMenu() {
    const wasOpen = menu.getAttribute('aria-expanded') === 'true';
    menu.hidden = !narrowNav.matches;
    setMenu(false);
    if (wasOpen && !narrowNav.matches) nav.querySelector('a')?.focus({ preventScroll: true });
  }

  syncMenu();
  narrowNav.addEventListener('change', syncMenu);
  menu.addEventListener('click', () => {
    const opening = menu.getAttribute('aria-expanded') !== 'true';
    setMenu(opening);
    if (opening) window.requestAnimationFrame(() => nav.querySelector('a')?.focus({ preventScroll: true }));
  });
  menuPanel.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !narrowNav.matches) return;
    const destination = document.getElementById(link.hash.slice(1));
    if (!destination) return;
    event.preventDefault();
    setMenu(false);
    history.pushState(null, '', link.hash);
    destination.setAttribute('tabindex', '-1');
    destination.focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      destination.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
      });
    }));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    if (event.key === 'Tab' && menu.getAttribute('aria-expanded') === 'true') {
      const focusable = [menu, ...menuPanel.querySelectorAll('a[href]')].filter((element) => !element.hidden);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (narrowNav.matches && menu.getAttribute('aria-expanded') === 'true' &&
      !menuPanel.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
}

const demo = document.querySelector('#como-funciona.demo');
if (demo) {
  const timeline = demo.querySelector('[data-demo]');
  const steps = [...demo.querySelectorAll('[data-demo-step]')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    demo.classList.add('motion-ready');
    const introObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        demo.classList.add('is-visible');
        observer.disconnect();
      }
    }, { threshold: 0.62, rootMargin: '0px 0px -12% 0px' });
    introObserver.observe(demo.querySelector('.demo-intro'));

    const cardObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.48, rootMargin: '0px 0px -12% 0px' });
    steps.forEach((step) => cardObserver.observe(step));
  }
  const updateTimeline = () => {
    frame = 0;
    const bounds = timeline.getBoundingClientRect();
    const anchor = window.innerHeight * .52;
    const progress = Math.max(0, Math.min(1, (anchor - bounds.top) / Math.max(bounds.height, 1)));
    timeline.style.setProperty('--demo-progress', String(progress));
    let activeIndex = 0;
    steps.forEach((step, index) => {
      if (step.getBoundingClientRect().top <= anchor) activeIndex = index;
    });
    steps.forEach((step, index) => {
      const active = index === activeIndex;
      step.classList.toggle('is-active', active);
      if (active) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
  };
  const scheduleUpdate = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      updateTimeline();
    });
  };
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  updateTimeline();
}

const featureJourney = document.querySelector('[data-feature-journey]');
if (featureJourney) {
  const featureSteps = [...featureJourney.querySelectorAll('[data-feature-step]')];
  const featurePanels = [...featureJourney.querySelectorAll('[data-feature-panel]')];
  const featureScene = featureJourney.querySelector('.feature-journey__scene');
  const stickyHeader = document.querySelector('.site-header');
  let activeFeature = -1;
  let featureFrame = 0;
  const selectFeature = (index) => {
    if (index === activeFeature) return;
    activeFeature = index;
    featureSteps.forEach((step, position) => {
      const active = position === index;
      step.classList.toggle('is-active', active);
      if (active) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    featurePanels.forEach((panel, position) => {
      const active = position === index;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-hidden', String(!active));
    });
  };
  const updateStickyPosition = () => {
    if (!featureScene || window.matchMedia('(max-width: 760px)').matches) return;
    const viewportHeight = window.innerHeight;
    const headerHeight = stickyHeader?.getBoundingClientRect().height ?? 88;
    const clearance = Math.min(headerHeight, viewportHeight * .22);
    const maxSceneHeight = window.matchMedia('(max-width: 1050px)').matches ? 540 : 620;
    const sceneHeight = Math.max(280, Math.min(maxSceneHeight, viewportHeight - clearance - 32));
    const stickyTop = clearance + Math.max((viewportHeight - clearance - sceneHeight) / 2, 16);
    featureJourney.style.setProperty('--resources-sticky-height', `${sceneHeight}px`);
    featureJourney.style.setProperty('--resources-sticky-top', `${stickyTop}px`);
  };
  const updateActiveFeature = () => {
    featureFrame = 0;
    const viewportHeight = window.innerHeight;
    const headerHeight = stickyHeader?.getBoundingClientRect().height ?? 0;
    const readerTop = Math.min(headerHeight, viewportHeight * .22);
    const readerCenter = readerTop + (viewportHeight - readerTop) / 2;
    const centers = featureSteps.map((step) => {
      const bounds = step.getBoundingClientRect();
      return bounds.top + bounds.height / 2;
    });
    const distances = centers.map((center) => Math.abs(center - readerCenter));
    const nextFeature = distances.indexOf(Math.min(...distances));
    if (nextFeature === activeFeature) return;
    selectFeature(nextFeature);
  };
  const scheduleFeatureUpdate = () => {
    if (featureFrame) return;
    featureFrame = window.requestAnimationFrame(updateActiveFeature);
  };
  const handleFeatureResize = () => {
    updateStickyPosition();
    scheduleFeatureUpdate();
  };
  updateStickyPosition();
  selectFeature(0);
  updateActiveFeature();
  window.addEventListener('scroll', scheduleFeatureUpdate, { passive: true });
  window.addEventListener('resize', handleFeatureResize, { passive: true });
}

const resourcesSection = document.querySelector('.resources');
if (resourcesSection && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  resourcesSection.classList.add('resources-motion-ready');
  const sectionRevealObserver = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      resourcesSection.classList.add('is-visible');
      observer.disconnect();
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
  sectionRevealObserver.observe(resourcesSection);

  const resourceScene = resourcesSection.querySelector('.feature-journey__scene');
  if (resourceScene) {
    const resourceSceneObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        resourceScene.classList.add('is-revealed');
        observer.disconnect();
      }
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
    resourceSceneObserver.observe(resourceScene);
  }

  const resourceStepRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  resourcesSection.querySelectorAll('.feature-step').forEach((step) => resourceStepRevealObserver.observe(step));
}

const benefitsSection = document.querySelector('.section.modules');
if (benefitsSection && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const benefitsIntro = benefitsSection.querySelector('.modules-intro');
  const benefitCards = [...benefitsSection.querySelectorAll('.benefit-card')];
  const benefitsRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (entry.target === benefitsIntro) benefitsSection.classList.add('benefits-is-visible');
      else entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

  if (benefitsIntro) benefitsRevealObserver.observe(benefitsIntro);
  benefitCards.forEach((card) => benefitsRevealObserver.observe(card));
}

const plansSection = document.querySelector('.plans');
if (plansSection && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const plansHeader = plansSection.querySelector('.plans-head');
  if (plansHeader) {
    const plansHeaderObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        plansSection.classList.add('is-visible');
        observer.disconnect();
      }
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
    plansHeaderObserver.observe(plansHeader);
  }
  const planCardObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  plansSection.querySelectorAll('.plan-card').forEach((card) => planCardObserver.observe(card));
}

const heroForTexture = document.querySelector('.hero');
if (heroForTexture) {
  let textureFrame = 0;
  const updateHeroTextureHeight = () => {
    textureFrame = 0;
    const contentEdge = window.matchMedia('(min-width: 851px)').matches
      ? Math.max(
          heroForTexture.querySelector('.hero-hand')?.getBoundingClientRect().bottom ?? 0,
          heroForTexture.querySelector('.hero-copy')?.getBoundingClientRect().bottom ?? 0
        )
      : heroForTexture.getBoundingClientRect().bottom;
    document.documentElement.style.setProperty('--hero-texture-height', `${Math.ceil(contentEdge + window.scrollY)}px`);
  };
  const scheduleHeroTextureHeight = () => {
    if (!textureFrame) textureFrame = requestAnimationFrame(updateHeroTextureHeight);
  };
  scheduleHeroTextureHeight();
  window.addEventListener('resize', scheduleHeroTextureHeight, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(scheduleHeroTextureHeight).observe(heroForTexture);
  window.addEventListener('load', scheduleHeroTextureHeight, { once: true });
}

const heroTitle = document.querySelector('.hero h1');
if (heroTitle && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const mobileHeroMotion = window.matchMedia('(max-width: 850px)').matches;
  const characterDelay = mobileHeroMotion ? 20 : 13;
  const maximumCharacterDelay = mobileHeroMotion ? 800 : 780;
  let characterIndex = 0;
  const walker = document.createTreeWalker(heroTitle, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach((textNode) => {
    const fragment = document.createDocumentFragment();
    textNode.nodeValue.split(/(\s+)/u).filter(Boolean).forEach((token) => {
      if (/^\s+$/u.test(token)) {
        fragment.append(document.createTextNode(token));
        return;
      }
      const word = document.createElement('span');
      word.className = 'hero-word';
      Array.from(token).forEach((character) => {
        const span = document.createElement('span');
        span.className = 'hero-char';
        span.textContent = character;
        span.style.animationDelay = `${Math.min(characterIndex * characterDelay, maximumCharacterDelay)}ms`;
        characterIndex += 1;
        word.append(span);
      });
      fragment.append(word);
    });
    textNode.replaceWith(fragment);
  });
  heroTitle.setAttribute('aria-label', 'Sua visita fica registrada. Mesmo sem sinal.');
  document.documentElement.classList.add('hero-motion-ready');
}

const problemSection = document.querySelector('.problem-section');
if (problemSection && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  problemSection.classList.add('motion-pending');
  const problemObserver = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      problemSection.classList.add('is-visible');
      problemSection.classList.remove('motion-pending');
      observer.disconnect();
    }
  }, { threshold: 0.12 });
  problemObserver.observe(problemSection);
}

const lowerPageReveals = document.querySelectorAll('.below-plans-reveal');
if (lowerPageReveals.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lowerPageRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

  lowerPageReveals.forEach((element) => lowerPageRevealObserver.observe(element));
}

const safraContactForm = document.querySelector('#safra-contact-form');
if (safraContactForm) {
  const submitButton = safraContactForm.querySelector('.contact-form-submit');
  const status = safraContactForm.querySelector('.contact-status');

  safraContactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!safraContactForm.reportValidity() || safraContactForm.dataset.submitting === 'true') return;

    const fields = new FormData(safraContactForm);
    const payload = Object.fromEntries(['name', 'phone', 'city', 'interest', 'message'].map((key) => [key, String(fields.get(key) || '').trim()]));

    safraContactForm.dataset.submitting = 'true';
    safraContactForm.setAttribute('aria-busy', 'true');
    if (submitButton) submitButton.disabled = true;
    if (status) { status.removeAttribute('data-error'); status.textContent = 'Enviando sua mensagem...'; }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Contact submission failed');

      safraContactForm.reset();
      if (status) { status.removeAttribute('data-error'); status.textContent = 'Mensagem enviada com sucesso. A equipe Safra entrar\u00e1 em contato.'; }
    } catch {
      if (status) { status.dataset.error = 'true'; status.textContent = 'N\u00e3o foi poss\u00edvel enviar agora. Tente novamente em instantes.'; }
    } finally {
      delete safraContactForm.dataset.submitting;
      safraContactForm.removeAttribute('aria-busy');
      if (submitButton) submitButton.disabled = false;
    }
  });
}
