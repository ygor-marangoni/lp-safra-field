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
    setMenu(false);
    if (destination) {
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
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

const demo = document.querySelector('[data-demo]');
if (demo) {
  const steps = [...demo.querySelectorAll('.demo-step')];
  const stageTitle = demo.querySelector('[data-stage-title]');
  const stageDetail = demo.querySelector('[data-stage-detail]');
  const device = demo.querySelector('.demo-device');
  const caption = demo.querySelector('.demo-caption');
  const status = demo.querySelector('[data-stage-status]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const inlineState = document.createElement('p');
  inlineState.className = 'inline-state';
  let activeIndex = -1;
  let manualPosition = null;
  let frame = 0;

  function showStep(index) {
    if (activeIndex === index) return;
    const step = steps[index];
    const { title, detail } = step.dataset;
    activeIndex = index;
    stageTitle.textContent = title;
    stageDetail.textContent = detail;
    caption.textContent = 'Tela inicial do Safra Field. Etapa ilustrada: ' + title + '.';
    inlineState.textContent = title + ' · ' + detail;
    step.append(inlineState);
    steps.forEach((entry, position) => {
      const button = entry.querySelector('button');
      if (position === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    device.style.setProperty('--stage-offset', index * 9 + 'px');
  }

  steps.forEach((step, index) => {
    const button = step.querySelector('button');
    button.disabled = false;
    button.addEventListener('click', () => {
      manualPosition = window.scrollY;
      showStep(index);
      status.textContent = 'Etapa ' + (index + 1) + ' de ' + steps.length + '. ' + step.dataset.title + '.';
    });
  });
  showStep(0);

  window.addEventListener('scroll', () => {
    if (frame || narrowNav.matches || reducedMotion.matches) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      const bounds = demo.getBoundingClientRect();
      const activationLine = window.innerHeight * .58;
      if (bounds.top > activationLine || bounds.bottom < activationLine) return;
      if (manualPosition !== null && Math.abs(window.scrollY - manualPosition) < 90) return;
      manualPosition = null;
      const next = steps.reduce((last, step, index) =>
        step.getBoundingClientRect().top <= activationLine ? index : last, 0);
      showStep(next);
    });
  }, { passive: true });
}

const featureJourney = document.querySelector('[data-feature-journey]');
if (featureJourney) {
  const featureSteps = [...featureJourney.querySelectorAll('[data-feature-step]')];
  const featurePanels = [...featureJourney.querySelectorAll('[data-feature-panel]')];
  let currentFeature = 0;
  const selectFeature = (index) => {
    if (index === currentFeature && featureSteps[index]?.classList.contains('is-active')) return;
    currentFeature = index;
    featureSteps.forEach((step, position) => {
      const active = position === index;
      step.classList.toggle('is-active', active);
      step.querySelector('button')?.setAttribute('aria-expanded', String(active));
    });
    featurePanels.forEach((panel, position) => {
      const active = position === index;
      panel.hidden = false;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-hidden', String(!active));
    });
  };
  featureSteps.forEach((step, index) => {
    step.querySelector('button')?.addEventListener('click', () => selectFeature(index));
  });
  if ('IntersectionObserver' in window && window.matchMedia('(min-width: 761px)').matches) {
    const featureObserver = new IntersectionObserver((entries) => {
      const centered = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (centered) selectFeature(Number(centered.target.dataset.featureStep));
    }, { rootMargin: '-38% 0px -38% 0px', threshold: [0, .2, .45, .7] });
    featureSteps.forEach((step) => featureObserver.observe(step));
  }
  selectFeature(0);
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
