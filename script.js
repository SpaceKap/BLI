(function initThemeToggle() {
  const THEME_KEY = 'blij-theme';
  const root = document.documentElement;
  const nav = document.querySelector('.nav');
  const navToggle = document.querySelector('.nav-toggle');
  const navCta = document.querySelector('.nav-cta');
  const navMenu = document.querySelector('.nav-menu');
  if (!nav) return;

  const getTheme = () => (root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  const setTheme = (theme) => {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    const themeMeta = document.getElementById('theme-color-meta');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'light' ? '#f3ede3' : '#0a0a0b');
    }
    updateToggle();
  };

  const btn = document.createElement('button');
  btn.className = 'theme-toggle';
  btn.type = 'button';
  btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', 'Switch to light mode');
  btn.innerHTML = `
    <svg class="theme-toggle__icon theme-toggle__icon--moon" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.5 5.5 0 0 1-4.4 2.26 5.5 5.5 0 0 1-5.44-6.32A9 9 0 0 0 12 3Z"/>
    </svg>
    <svg class="theme-toggle__icon theme-toggle__icon--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
    </svg>
  `;

  let actions = nav.querySelector('.nav-actions');
  if (!actions) {
    actions = document.createElement('div');
    actions.className = 'nav-actions';
    if (navMenu) {
      navMenu.insertAdjacentElement('afterend', actions);
    } else {
      nav.appendChild(actions);
    }
  }

  actions.append(btn);
  if (navCta && navCta.parentElement !== actions) {
    actions.append(navCta);
  }
  if (navToggle && navToggle.parentElement !== actions) {
    actions.append(navToggle);
  }

  function updateToggle() {
    const isLight = getTheme() === 'light';
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  }

  btn.addEventListener('click', () => {
    setTheme(getTheme() === 'light' ? 'dark' : 'light');
  });

  updateToggle();
})();

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

(function initLocalUrlFallback() {
  const isFileProtocol = location.protocol === 'file:';
  const isLocalHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!isFileProtocol && !isLocalHost) return;

  const STATIC_ROUTES = {
    '/about': 'about.html',
    '/community': 'community.html',
    '/gear': 'gear.html',
    '/terms': 'terms.html',
    '/privacy': 'privacy.html',
    '/thank-you': 'thank-you.html',
    '/process': 'process.html',
    '/inspection': 'inspection.html',
    '/gallery': 'gallery.html',
    '/faq': 'faq.html',
    '/guides': 'guides.html',
    '/reviews': 'reviews.html',
  };

  function resolveLocalHref(href) {
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
      return null;
    }
    if (href.startsWith('#')) return null;

    let url;
    try {
      url = new URL(href, location.href);
    } catch (e) {
      return null;
    }

    if (url.protocol === 'http:' || url.protocol === 'https:') {
      if (!/^(localhost|127\.0\.0\.1)$/.test(url.hostname)) return null;
    }

    let path = decodeURIComponent(url.pathname || '/');
    const siteRootMatch = path.match(/(?:^|\/)blijdm-website\/(.+)$/i);
    if (siteRootMatch) path = `/${siteRootMatch[1]}`;

    const suffix = `${url.search || ''}${url.hash || ''}`;
    const normalizedPath = path.replace(/\/$/, '') || '/';

    if (normalizedPath === '/') return `index.html${suffix}`;

    const guidesMatch = normalizedPath.match(/^\/guides\/([^/]+)$/);
    if (guidesMatch) return `import-${guidesMatch[1]}.html${suffix}`;

    const importMatch = normalizedPath.match(/^\/import\/([^/]+)$/);
    if (importMatch) return `import-${importMatch[1]}.html${suffix}`;

    const blogsMatch = normalizedPath.match(/^\/blogs\/([^/]+)$/);
    if (blogsMatch) return `blog-${blogsMatch[1]}.html${suffix}`;

    if (STATIC_ROUTES[normalizedPath]) return `${STATIC_ROUTES[normalizedPath]}${suffix}`;

    if (normalizedPath.endsWith('.html')) {
      return `${normalizedPath.split('/').pop()}${suffix}`;
    }

    return null;
  }

  function needsLocalRewrite(href) {
    if (isFileProtocol) return true;
    if (href.startsWith('/#')) return true;
    if (!href.startsWith('/') || href.startsWith('//')) return false;
    const pathPart = href.split('#')[0].split('?')[0];
    return pathPart !== '/' && !pathPart.endsWith('.html');
  }

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href]');
    if (!anchor || anchor.target === '_blank') return;
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const href = anchor.getAttribute('href');
    if (!href || !needsLocalRewrite(href)) return;

    const resolved = resolveLocalHref(href);
    if (!resolved) return;

    event.preventDefault();
    window.location.assign(resolved);
  });
})();

function normalizeSitePath(pathname) {
  let path = pathname || '/';
  const siteRootMatch = path.match(/(?:^|\/)blijdm-website\/(.+)$/i);
  if (siteRootMatch) path = `/${siteRootMatch[1]}`;

  path = path.replace(/\/$/, '') || '/';
  const file = path.split('/').pop() || '';

  if (file.endsWith('.html')) {
    if (file === 'index.html') return '/';
    if (file.startsWith('import-')) return `/guides/${file.slice(7, -5)}`;
    if (file.startsWith('blog-')) return `/blogs/${file.slice(5, -5)}`;
    return `/${file.slice(0, -5)}`;
  }

  return path || '/';
}

function normalizeNavHref(href) {
  if (!href) return { path: null, hash: '' };
  if (href.startsWith('#')) return { path: null, hash: href };
  if (href.startsWith('/#')) return { path: '/', hash: href.slice(1) };

  const [pathPart, hashPart = ''] = href.split('#');
  const hash = hashPart ? `#${hashPart}` : '';

  if (/^https?:\/\//i.test(pathPart)) {
    try {
      return { path: normalizeSitePath(new URL(pathPart).pathname), hash };
    } catch (e) {
      return { path: null, hash: '' };
    }
  }

  let path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  path = path.replace(/\/$/, '') || '/';

  if (path.endsWith('.html')) {
    return { path: normalizeSitePath(`/${path.split('/').pop()}`), hash };
  }

  return { path, hash };
}

(function injectWhatsAppIcons() {
  const iconPath = 'M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.8 9.8 0 0 0 12.04 2Zm0 1.8a8.1 8.1 0 0 1 5.74 2.38A8.1 8.1 0 0 1 20.16 12c0 4.47-3.63 8.1-8.12 8.1a8.05 8.05 0 0 1-4.07-1.1l-.29-.17-3.11.82.83-3.03-.19-.3a8.06 8.06 0 0 1-1.27-4.32c0-4.47 3.63-8.1 8.11-8.1Zm-2.27 4.04c-.12 0-.35.04-.53.2-.18.17-.7.68-.7 1.67 0 .98.72 1.93.82 2.07.1.13 1.39 2.22 3.47 3.02.58.2 1.03.32 1.38.41.58.15 1.1.13 1.52.08.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.61.78-.75.94-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.93-1.18-.71-.63-1.2-1.41-1.34-1.65-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.19-.47-.39-.41-.54-.42l-.46-.01Z';

  document.querySelectorAll('.btn-whatsapp').forEach((link) => {
    if (link.querySelector('.btn-whatsapp__icon')) return;

    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'btn-whatsapp__icon');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');

    const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathEl.setAttribute('fill', 'currentColor');
    pathEl.setAttribute('d', iconPath);
    icon.appendChild(pathEl);
    link.insertBefore(icon, link.firstChild);
  });
})();

(function initHeroVideo() {
  const heroVideo = document.querySelector('.hero-video');
  if (!heroVideo) return;

  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  heroVideo.setAttribute('muted', '');
  heroVideo.playsInline = true;
  heroVideo.setAttribute('playsinline', '');
  heroVideo.setAttribute('webkit-playsinline', '');

  const tryPlay = () => {
    if (heroVideo.error) return;
    heroVideo.muted = true;
    const playAttempt = heroVideo.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {});
    }
  };

  ['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough'].forEach((eventName) => {
    heroVideo.addEventListener(eventName, tryPlay);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && heroVideo.paused) tryPlay();
  });

  window.addEventListener('load', tryPlay, { once: true });
  requestAnimationFrame(tryPlay);
  if (heroVideo.readyState >= 2) tryPlay();

  if (location.protocol === 'file:') {
    heroVideo.addEventListener('error', () => {
      console.warn(
        'Hero video cannot load from a local file. Run .\\preview.ps1 and open the localhost URL shown in the terminal.'
      );
    }, { once: true });
  }
})();

function createScrollFrameHandler(fn) {
  let ticking = false;
  return () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      fn();
      ticking = false;
    });
  };
}

const sakuraBg = document.querySelector('.bg-sakura');
const header = document.querySelector('.site-header');

const onScrollFrame = createScrollFrameHandler(() => {
  const y = window.scrollY;

  if (sakuraBg) {
    sakuraBg.style.setProperty('--sakura-scroll-left', `${y * 0.012}px`);
    sakuraBg.style.setProperty('--sakura-scroll-right', `${y * -0.01}px`);
    sakuraBg.style.setProperty('--sakura-scroll-petals', `${y * 0.006}px`);
  }

  if (header) {
    header.classList.toggle('is-scrolled', y > 80);
  }
});

window.addEventListener('scroll', onScrollFrame, { passive: true });
onScrollFrame();

if (sakuraBg) {
  (function initSakuraPetals() {
    let field = sakuraBg.querySelector('.sakura-field');
    if (!field) {
      field = document.createElement('div');
      field.className = 'sakura-field';
      sakuraBg.insertBefore(field, sakuraBg.firstChild);
    }

    const PETAL_COLORS = ['#fad4e4', '#f06b9a', '#d4145a'];
    // Wide end up: V-notch lobes, single convex bow per side tapering to sharp base.
    const PETAL_PATH = 'M9 2 L12 8 L15 2 Q23.5 13 12 27 Q0.5 13 9 2 Z';

    function pickColor() {
      return PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
    }

    function pickType() {
      const roll = Math.random();
      if (roll < 0.12) return 'cluster';
      if (roll < 0.22) return 'dot';
      if (roll < 0.3) return 'sliver';
      return 'petal';
    }

    function sizeForType(type) {
      switch (type) {
        case 'cluster':
          return { w: 22 + Math.random() * 14, h: 22 + Math.random() * 14 };
        case 'dot':
          return { w: 4 + Math.random() * 5, h: 3 + Math.random() * 4 };
        case 'sliver':
          return { w: 14 + Math.random() * 10, h: 5 + Math.random() * 5 };
        default:
          return { w: 14 + Math.random() * 16, h: 20 + Math.random() * 22 };
      }
    }

    function buildPetalMarkup(type, color) {
      const accent = pickColor();
      switch (type) {
        case 'cluster':
          return `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g transform="translate(0,2) rotate(-15 12 15)"><path d="${PETAL_PATH}" fill="${color}"/></g><g transform="translate(9,0) rotate(25 12 15)"><path d="${PETAL_PATH}" fill="${accent}"/></g></svg>`;
        case 'dot':
          return `<svg viewBox="0 0 10 10" aria-hidden="true" focusable="false"><ellipse cx="5" cy="5" rx="4.2" ry="3.1" fill="${color}"/></svg>`;
        case 'sliver':
          return `<svg viewBox="0 0 20 12" aria-hidden="true" focusable="false"><path d="M1,7 Q10,3.5 19,8" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
        default:
          return `<svg viewBox="0 0 24 28" aria-hidden="true" focusable="false"><path d="${PETAL_PATH}" fill="${color}"/></svg>`;
      }
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    const count = reducedMotion ? 18 : isMobile ? 20 : 44;

    for (let i = 0; i < count; i += 1) {
      const type = pickType();
      const color = pickColor();
      const { w, h } = sizeForType(type);
      const petal = document.createElement('span');
      petal.className = `sakura-petal sakura-petal--${type}`;
      petal.style.width = `${w}px`;
      petal.style.height = `${h}px`;
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty('--petal-opacity', `${isMobile ? 0.28 + Math.random() * 0.32 : 0.55 + Math.random() * 0.4}`);
      petal.style.setProperty('--drift-x', `${-90 + Math.random() * 180}px`);
      petal.style.setProperty('--drift-rotate', `${Math.random() * 360}deg`);
      petal.style.animationDuration = `${12 + Math.random() * 18}s`;
      petal.style.animationDelay = `${-Math.random() * 24}s`;
      petal.innerHTML = buildPetalMarkup(type, color);
      field.appendChild(petal);
    }
  })();
}

const modelParam = new URLSearchParams(window.location.search).get('model');
const makeModelField = document.getElementById('make-model');
if (modelParam && makeModelField) {
  makeModelField.value = modelParam;
  const contactForm = document.getElementById('contact-form');
  if (contactForm && (window.location.hash === '#contact-form' || window.location.hash === '#contact')) {
    contactForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    makeModelField.focus({ preventScroll: true });
  }
}

function buildWhatsAppLink(message) {
  return `https://wa.me/12502403220?text=${encodeURIComponent(message)}`;
}

const waModelEl = document.querySelector('[data-wa-model]');
const pageModel = waModelEl?.dataset.waModel;
const inquiryModel = modelParam || pageModel;

const whatsappInquiryMessage = inquiryModel
  ? `Hi, I'm interested in importing a ${inquiryModel} to Canada through Beyond Limits Imports.`
  : "Hi, I'm interested in importing a vehicle through Beyond Limits Imports.";

document.querySelectorAll('[data-wa-inquiry]').forEach(link => {
  link.href = buildWhatsAppLink(whatsappInquiryMessage);
});

const contactFormWa = document.getElementById('contact-form-wa');
const contactFormEl = document.getElementById('contact-form');

function buildFormWhatsAppMessage() {
  if (!contactFormEl) {
    return "Hi, I'm interested in importing a vehicle through Beyond Limits Imports.";
  }

  const firstName = contactFormEl.querySelector('#first-name')?.value.trim();
  const lastName = contactFormEl.querySelector('#last-name')?.value.trim();
  const phone = contactFormEl.querySelector('#phone')?.value.trim();
  const email = contactFormEl.querySelector('#email')?.value.trim();
  const makeModel = contactFormEl.querySelector('#make-model')?.value.trim();
  const budget = contactFormEl.querySelector('#budget');
  const budgetLabel = budget?.selectedOptions[0]?.text?.trim();
  const budgetValue = budget?.value;
  const packageInterest = contactFormEl.querySelector('#package-interest');
  const packageLabel = packageInterest?.selectedOptions[0]?.text?.trim();
  const packageValue = packageInterest?.value;
  const timeline = contactFormEl.querySelector('#timeline');
  const timelineLabel = timeline?.selectedOptions[0]?.text?.trim();
  const timelineValue = timeline?.value;
  const notes = contactFormEl.querySelector('#message')?.value.trim();

  const lines = ["Hi, I'm reaching out through the Beyond Limits Imports website inquiry form."];
  const name = [firstName, lastName].filter(Boolean).join(' ');

  if (name) lines.push(`Name: ${name}`);
  if (phone) lines.push(`Phone: ${phone}`);
  if (email) lines.push(`Email: ${email}`);
  if (makeModel) lines.push(`Make/Model: ${makeModel}`);
  if (budgetValue && budgetLabel && budgetLabel !== 'Select range') {
    lines.push(`Budget: ${budgetLabel}`);
  }
  if (packageValue && packageLabel && packageLabel !== 'Not sure') {
    lines.push(`Package: ${packageLabel}`);
  }
  if (timelineValue && timelineLabel && timelineLabel !== 'Select') {
    lines.push(`Timeline: ${timelineLabel}`);
  }
  if (notes) lines.push(`Notes: ${notes}`);

  return lines.join('\n');
}

if (contactFormWa && contactFormEl) {
  contactFormWa.addEventListener('click', (event) => {
    event.preventDefault();
    window.open(buildWhatsAppLink(buildFormWhatsAppMessage()), '_blank', 'noopener,noreferrer');
  });
  contactFormWa.href = buildWhatsAppLink(buildFormWhatsAppMessage());
}

function enhanceRasterImagesWithWebp() {
  document.querySelectorAll('img[src*="assets/images/"]').forEach(img => {
    const src = img.getAttribute('src') || '';
    if (!/\.png($|\?)/i.test(src) || img.closest('picture')) return;
    if (/logo\.png/i.test(src)) return;
    if (img.id === 'gear-preview-img') return;
    if (/\/inspection\//i.test(src)) return;

    const webpSrc = src.replace(/\.png($|\?)/i, '.webp$1');
    const picture = document.createElement('picture');
    const source = document.createElement('source');
    source.type = 'image/webp';
    source.srcset = webpSrc;

    const parent = img.parentNode;
    if (!parent) return;
    parent.insertBefore(picture, img);
    picture.appendChild(source);
    picture.appendChild(img);
  });
}

enhanceRasterImagesWithWebp();

const toggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('.nav-menu');
const isMobileNav = () => window.matchMedia('(max-width: 900px)').matches;
let mobileNavScrollY = 0;

function closeNavDropdowns() {
  document.querySelectorAll('.nav-item--has-dropdown').forEach(item => {
    item.classList.remove('is-open');
    const dropdownToggle = item.querySelector('.nav-dropdown-toggle');
    if (dropdownToggle) dropdownToggle.setAttribute('aria-expanded', 'false');
  });
}

function setNavCurrent() {
  const currentPath = normalizeSitePath(window.location.pathname);
  const hash = window.location.hash;
  const onHome = currentPath === '/';

  document.querySelectorAll('.nav-menu a').forEach(link => {
    link.removeAttribute('aria-current');
    const href = link.getAttribute('href');
    if (!href) return;

    const { path: linkPath, hash: linkHash } = normalizeNavHref(href);

    if (linkPath === null) {
      if ((onHome || href.startsWith('/#')) && hash === linkHash) {
        link.setAttribute('aria-current', 'page');
      }
      return;
    }

    const pathMatches = linkPath === currentPath || (onHome && linkPath === '/');

    if (pathMatches && (!linkHash || linkHash === hash)) {
      link.setAttribute('aria-current', 'page');
    }
  });

  document.querySelectorAll('.nav-item--has-dropdown').forEach(item => {
    const dropdownToggle = item.querySelector('.nav-dropdown-toggle');
    const dropdownLink = item.querySelector('.nav-dropdown-link');
    if (!dropdownToggle) return;
    const hasCurrentChild = item.querySelector('.nav-dropdown a[aria-current="page"]');
    const linkIsCurrent = dropdownLink?.getAttribute('aria-current') === 'page';
    if (hasCurrentChild || linkIsCurrent) {
      dropdownToggle.setAttribute('aria-current', 'true');
    } else {
      dropdownToggle.removeAttribute('aria-current');
    }
  });
}

document.querySelectorAll('.nav-item--has-dropdown').forEach(item => {
  const dropdownToggle = item.querySelector('.nav-dropdown-toggle');
  const dropdownLink = item.querySelector('.nav-dropdown-link');
  if (!dropdownToggle) return;

  const isDesktopNav = () => window.matchMedia('(min-width: 901px)').matches;
  const prefersHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const dropdownTrigger = item.querySelector('.nav-dropdown-trigger');
  let closeTimer = null;

  function setOpen(open) {
    item.classList.toggle('is-open', open);
    dropdownToggle.setAttribute('aria-expanded', String(open));
  }

  function closeOtherDropdowns() {
    document.querySelectorAll('.nav-item--has-dropdown').forEach(other => {
      if (other === item) return;
      other.classList.remove('is-open');
      const otherToggle = other.querySelector('.nav-dropdown-toggle');
      if (otherToggle) otherToggle.setAttribute('aria-expanded', 'false');
    });
  }

  function toggleOpen() {
    const willOpen = !item.classList.contains('is-open');
    closeOtherDropdowns();
    setOpen(willOpen);
  }

  item.addEventListener('mouseenter', () => {
    if (!isDesktopNav() || !prefersHover()) return;
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    setOpen(true);
  });

  item.addEventListener('mouseleave', () => {
    if (!isDesktopNav() || !prefersHover()) return;
    closeTimer = setTimeout(() => setOpen(false), 120);
  });

  dropdownToggle.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    toggleOpen();
  });

  if (dropdownLink) {
    dropdownLink.addEventListener('click', event => {
      if (isDesktopNav()) return;
      if (!menu?.classList.contains('is-open')) return;
      event.preventDefault();
      event.stopPropagation();
      toggleOpen();
    });
  }

  if (dropdownTrigger) {
    dropdownTrigger.addEventListener('click', event => {
      if (!isMobileNav() || !menu?.classList.contains('is-open')) return;
      if (event.target.closest('.nav-dropdown-toggle') || event.target.closest('.nav-dropdown-link')) return;
      event.preventDefault();
      event.stopPropagation();
      toggleOpen();
    });
  }
});

document.addEventListener('click', event => {
  if (event.target.closest('.nav-toggle')) return;
  if (event.target.closest('.nav-item--has-dropdown')) return;
  closeNavDropdowns();
});

if (toggle && menu) {
  let menuAnchor = null;

  const restoreMenuPosition = () => {
    if (!menuAnchor || menu.parentNode !== document.body) return;
    menuAnchor.parent.insertBefore(menu, menuAnchor.next);
    menuAnchor = null;
  };

  const moveMenuToBody = () => {
    if (!isMobileNav() || menu.parentNode === document.body) return;
    menuAnchor = { parent: menu.parentNode, next: menu.nextSibling };
    document.body.appendChild(menu);
  };

  const setMobileNavOpen = (open) => {
    const root = document.documentElement;

    if (!isMobileNav()) {
      root.classList.remove('nav-menu-open');
      document.body.classList.remove('nav-menu-open');
      root.style.top = '';
      restoreMenuPosition();
      return;
    }

    if (open) {
      mobileNavScrollY = window.scrollY;
      root.style.top = `-${mobileNavScrollY}px`;
      root.classList.add('nav-menu-open');
      document.body.classList.add('nav-menu-open');
      moveMenuToBody();
      return;
    }

    root.classList.remove('nav-menu-open');
    document.body.classList.remove('nav-menu-open');
    root.style.top = '';
    window.scrollTo(0, mobileNavScrollY);
    restoreMenuPosition();
  };

  toggle.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open);
    setMobileNavOpen(open);
    if (!open) closeNavDropdowns();
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', (event) => {
      if (!menu.classList.contains('is-open')) return;

      const inDropdownTrigger = link.closest('.nav-dropdown-trigger');
      const inDropdownMenu = link.closest('.nav-dropdown');
      if (isMobileNav() && inDropdownTrigger && !inDropdownMenu) return;

      if (isMobileNav() && inDropdownMenu) {
        closeNavDropdowns();
      }

      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      setMobileNavOpen(false);
      closeNavDropdowns();
    });
  });

  window.addEventListener('resize', () => {
    if (!isMobileNav()) {
      if (menu.classList.contains('is-open')) {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        setMobileNavOpen(false);
        closeNavDropdowns();
      } else {
        restoreMenuPosition();
      }
      return;
    }

    if (menu.classList.contains('is-open')) {
      moveMenuToBody();
    }
  });
}

setNavCurrent();
window.addEventListener('hashchange', setNavCurrent);

const gearShowcase = document.getElementById('gear-showcase');
const gearPreviewImg = document.getElementById('gear-preview-img');
const gearPreviewLabel = document.getElementById('gear-preview-label');
const gearProductBtns = document.querySelectorAll('.gear-product-btn');
const gearSizeBtns = document.querySelectorAll('[data-size]');
const gearColorBtns = document.querySelectorAll('[data-color]');
const gearColorLabel = document.getElementById('gear-color-label');
const gearApparelOptions = document.getElementById('gear-apparel-options');
const gearColorOptions = document.getElementById('gear-color-options');
const gearOrderNote = document.getElementById('gear-order-note');

function getActiveGearValue(buttons, fallback) {
  const active = Array.from(buttons).find(btn => btn.classList.contains('is-active'));
  return active?.dataset.size || active?.dataset.color || fallback;
}

function setActiveGearButton(buttons, clickedBtn) {
  buttons.forEach(btn => btn.classList.toggle('is-active', btn === clickedBtn));
}

const apparelData = {
  hoodie: { src: 'assets/images/hoodie.webp', name: 'BLI Hoodie' },
  tshirt: { src: 'assets/images/tshirt.webp', name: 'BLI T-Shirt' }
};

function setGearPreviewImage(src, alt) {
  if (!gearPreviewImg) return;

  const picture = gearPreviewImg.closest('picture');
  if (picture?.parentNode) {
    picture.parentNode.insertBefore(gearPreviewImg, picture);
    picture.remove();
  }

  gearPreviewImg.src = src;
  gearPreviewImg.alt = alt;
}

const colorNames = {
  red: 'Red',
  blue: 'Blue',
  purple: 'Purple',
  black: 'Black',
  cherry: 'Cherry Blossom',
  galaxy: 'Galaxy'
};

let activeProduct = 'hoodie';

function updateGearPreview() {
  if (!gearShowcase) return;

  const isApparel = activeProduct === 'hoodie' || activeProduct === 'tshirt';
  const isSticker = activeProduct === 'stickers';
  const isBanner = activeProduct === 'banners';
  const hasColorPicker = isSticker || isBanner;

  if (gearApparelOptions) {
    gearApparelOptions.classList.toggle('hidden', !isApparel);
  }
  if (gearColorOptions) {
    gearColorOptions.classList.toggle('hidden', !hasColorPicker);
  }
  if (gearColorLabel) {
    gearColorLabel.textContent = isBanner ? 'Banner Color' : 'Sticker Color';
  }

  gearProductBtns.forEach(btn => {
    const isActive = btn.dataset.product === activeProduct;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', isActive);
  });

  if (isApparel) {
    const item = apparelData[activeProduct];
    const size = getActiveGearValue(gearSizeBtns, 'M');
    gearShowcase.dataset.style = 'apparel';
    gearShowcase.dataset.product = activeProduct;

    if (gearPreviewImg) {
      setGearPreviewImage(item.src, `${item.name}, size ${size}`);
    }
    if (gearPreviewLabel) {
      gearPreviewLabel.textContent = `${item.name} · Size ${size}`;
    }
    if (gearOrderNote) {
      gearOrderNote.textContent = 'Hoodies and t-shirts come in our Chaser design. Message me on WhatsApp for the fastest reply on sizing, availability, and pickup at local events.';
    }
    return;
  }

  const color = getActiveGearValue(gearColorBtns, 'black');
  const colorName = colorNames[color] || 'Black';
  gearShowcase.dataset.style = color;

  if (isSticker) {
    gearShowcase.dataset.product = 'stickers';

    if (gearPreviewImg) {
      setGearPreviewImage('assets/images/logo.png', `${colorName} BLI sticker`);
    }
    if (gearPreviewLabel) {
      gearPreviewLabel.textContent = `${colorName} Sticker`;
    }
    if (gearOrderNote) {
      gearOrderNote.textContent = 'Stickers available in red, blue, purple, black, cherry blossom, and galaxy. WhatsApp me for pricing and quantities fastest way to get an answer.';
    }
    return;
  }

  gearShowcase.dataset.product = 'banners';

  if (gearPreviewImg) {
    setGearPreviewImage('assets/images/logo.png', `${colorName} BLI banner`);
  }
  if (gearPreviewLabel) {
    gearPreviewLabel.textContent = `${colorName} Banner`;
  }
  if (gearOrderNote) {
    gearOrderNote.textContent = 'Banners available in red, blue, purple, black, cherry blossom, and galaxy. WhatsApp me for sizing and event pickup.';
  }
}

gearProductBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    activeProduct = btn.dataset.product;
    updateGearPreview();
  });
});

gearSizeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setActiveGearButton(gearSizeBtns, btn);
    updateGearPreview();
  });
});

gearColorBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setActiveGearButton(gearColorBtns, btn);
    updateGearPreview();
  });
});

updateGearPreview();

// Beyond Limits Imports on Google Maps
const GOOGLE_REVIEWS_URL = 'https://share.google/HUSuLpDSY5zc53bCH';
const GOOGLE_LEAVE_REVIEW_URL = 'https://g.page/r/CbS_bn1DYRX8EBM/review';

document.querySelectorAll('#google-reviews-leave, [data-leave-google-review]').forEach((link) => {
  link.href = GOOGLE_LEAVE_REVIEW_URL;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});

const BLI_CLIENT_REVIEWS = [
  {
    text: 'Kody was a pleasure to deal with. He made the process super easy.',
    author: 'Jerry'
  },
  {
    text: 'Kody made importing my Lotus seamless. I can\u2019t wait until it arrives.',
    author: 'Brad'
  },
  {
    text: 'He answered every single one of my questions, looked up every car I asked about, and reassured me every step of the way, all without requiring a deposit upfront. He is the sherpa of JDM imports.',
    author: 'Kevin'
  },
  {
    text: 'Kody brought over a Prius for me. Very helpful and quick to respond to my inquiries.',
    author: 'Jesse'
  },
  {
    text: 'Super responsive on WhatsApp and transparent about every cost. No surprises from auction to port.',
    author: 'Marcus'
  },
  {
    text: 'I was nervous about my first import but Kody walked me through auction sheets and helped me pick the right Skyline. Whole thing felt straightforward.',
    author: 'Tyler'
  },
  {
    text: 'Honest advice even when it meant passing on cars I liked. That kind of integrity is rare. Would use Beyond Limits again.',
    author: 'Daniel'
  },
  {
    text: 'Clear updates the whole way through. Car arrived exactly as described. Worth every penny of the flat fee.',
    author: 'Ryan'
  },
  {
    text: 'Started with zero deposit and never felt pushed. Kody helped me find a clean AE86 within my budget and timeline.',
    author: 'Chris'
  },
  {
    text: 'Best communication of any broker I talked to. Fast replies, real answers, and my Silvia landed without a hitch.',
    author: 'Alex'
  }
];

(function initReviewRotator() {
  const readLink = document.getElementById('google-reviews-read');
  const sourceNote = document.getElementById('reviews-source-note');
  const ratingStatEl = document.getElementById('reviews-stat-rating');
  const countStatEl = document.getElementById('reviews-stat-count');

  function setGoogleReadLink(readUrl) {
    if (readLink) readLink.href = readUrl || GOOGLE_REVIEWS_URL;
  }

  setGoogleReadLink(GOOGLE_REVIEWS_URL);

  const root = document.getElementById('review-rotator');
  if (!root) return;

  const viewportEl = root.querySelector('[data-review-viewport]');
  const trackEl = root.querySelector('[data-review-track]');
  if (!viewportEl || !trackEl) return;

  const SCROLL_PX_PER_SEC = 32;
  let reviews = [];
  let layoutBound = false;
  let marqueeVisibilityBound = false;
  let resizeObserver = null;
  let marqueeLayoutRaf = null;

  function scheduleMarqueeLayout() {
    if (marqueeLayoutRaf) return;
    marqueeLayoutRaf = window.requestAnimationFrame(() => {
      marqueeLayoutRaf = null;
      applyMarquee();
    });
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getInitials(name) {
    return String(name || '?')
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?';
  }

  function ensureRotatableReviews(nextReviews) {
    const merged = Array.isArray(nextReviews) ? [...nextReviews] : [];
    if (merged.length >= 2) return merged;

    for (const fallback of BLI_CLIENT_REVIEWS) {
      if (merged.length >= 2) break;
      if (!merged.some((review) => review.author === fallback.author)) {
        merged.push(fallback);
      }
    }

    return merged.length ? merged : BLI_CLIENT_REVIEWS;
  }

  function buildReviewCard(review, cardIndex) {
    const item = document.createElement('li');
    item.className = `review-card review-card--variant-${cardIndex % 3}`;
    item.dataset.reviewIndex = String(cardIndex);
    item.setAttribute('role', 'listitem');
    item.setAttribute('aria-label', `Review by ${review.author}`);

    const subtitle = review.relativeTime
      ? escapeHtml(review.relativeTime)
      : 'Beyond Limits client';

    item.innerHTML = `
      <div class="review-card__top">
        <span class="review-card__badge">Verified on Google</span>
        <span class="review-card__stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
      </div>
      <blockquote class="review-card__quote">
        <p class="review-card__text">${escapeHtml(review.text)}</p>
      </blockquote>
      <span class="review-card__mark" aria-hidden="true">&rdquo;</span>
      <footer class="review-card__footer">
        <span class="review-card__avatar" aria-hidden="true">${escapeHtml(getInitials(review.author))}</span>
        <span class="review-card__meta">
          <cite class="review-card__author">${escapeHtml(review.author)}</cite>
          <span class="review-card__role">${subtitle}</span>
        </span>
      </footer>
    `;

    return item;
  }

  function renderTrack() {
    trackEl.innerHTML = '';
    trackEl.classList.remove('reviews-carousel__track--marquee');
    trackEl.style.transform = '';
    trackEl.style.removeProperty('--marquee-distance');
    trackEl.style.removeProperty('--marquee-start');
    trackEl.style.removeProperty('--marquee-duration');

    const doubled = reviews.length ? [...reviews, ...reviews] : [];
    doubled.forEach((review, i) => {
      trackEl.appendChild(buildReviewCard(review, i % reviews.length));
    });

    bindLayoutOnce();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(applyMarquee);
    });
  }

  function getCards() {
    return Array.from(trackEl.querySelectorAll('.review-card'));
  }

  function applyMarquee() {
    const cards = getCards();
    const setCount = reviews.length;

    if (setCount < 2 || cards.length < setCount * 2) {
      trackEl.classList.remove('reviews-carousel__track--marquee');
      return;
    }

    const distance = cards[setCount].offsetLeft - cards[0].offsetLeft;
    if (distance <= 0) return;

    const start = distance * 0.5;
    const duration = distance / SCROLL_PX_PER_SEC;

    trackEl.style.setProperty('--marquee-distance', `${distance}px`);
    trackEl.style.setProperty('--marquee-start', `${-start}px`);
    trackEl.style.setProperty('--marquee-duration', `${duration}s`);

    if (prefersReducedMotion) {
      trackEl.classList.remove('reviews-carousel__track--marquee');
      trackEl.style.transform = `translateX(${-start}px)`;
      return;
    }

    trackEl.classList.remove('reviews-carousel__track--marquee');
    void trackEl.offsetWidth;
    trackEl.classList.add('reviews-carousel__track--marquee');
  }

  function bindMarqueeVisibility() {
    if (marqueeVisibilityBound || prefersReducedMotion) return;
    marqueeVisibilityBound = true;

    const section = root.closest('.reviews-showcase') || root;
    const observer = new IntersectionObserver(([entry]) => {
      trackEl.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
    }, { threshold: 0, rootMargin: '80px 0px' });
    observer.observe(section);
  }

  function bindLayoutOnce() {
    if (layoutBound) return;
    layoutBound = true;
    bindMarqueeVisibility();

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => scheduleMarqueeLayout());
      resizeObserver.observe(viewportEl);
      resizeObserver.observe(trackEl);
    } else {
      window.addEventListener('resize', scheduleMarqueeLayout);
    }
  }

  function updateStats(meta = {}) {
    if (ratingStatEl) {
      ratingStatEl.textContent = meta.rating ? `${meta.rating.toFixed(1)} / 5` : '5.0 / 5';
    }
    if (countStatEl) {
      countStatEl.textContent = meta.userRatingCount
        ? `${meta.userRatingCount}+ on Google`
        : `${reviews.length} featured`;
    }
  }

  function reviewSourceNote(meta = {}) {
    if (meta.source === 'google') {
      const countLabel = meta.userRatingCount
        ? `${meta.userRatingCount} Google reviews`
        : 'Live from Google';
      return `Verified client reviews from Google. ${countLabel}.`;
    }
    return 'Recent verified client reviews from Google.';
  }

  function applyReviewUpdate(nextReviews, meta = {}) {
    reviews = ensureRotatableReviews(nextReviews);
    renderTrack();
    updateStats(meta);

    if (meta.googleMapsUri) setGoogleReadLink(meta.googleMapsUri);
    else setGoogleReadLink(GOOGLE_REVIEWS_URL);

    if (sourceNote) sourceNote.textContent = reviewSourceNote(meta);
  }

  function mountReviews(nextReviews, meta = {}) {
    reviews = ensureRotatableReviews(nextReviews);
    renderTrack();
    updateStats(meta);

    if (meta.googleMapsUri) setGoogleReadLink(meta.googleMapsUri);
    else setGoogleReadLink(GOOGLE_REVIEWS_URL);

    if (sourceNote) sourceNote.textContent = reviewSourceNote(meta);
  }

  async function loadGoogleReviews() {
    mountReviews(BLI_CLIENT_REVIEWS, { source: 'fallback' });

    const endpoints = [
      '/.netlify/functions/google-reviews',
      '/api/google-reviews'
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
        if (!response.ok) continue;
        const payload = await response.json();
        if (!Array.isArray(payload.reviews) || !payload.reviews.length) continue;
        applyReviewUpdate(payload.reviews, {
          source: payload.source || 'google',
          googleMapsUri: payload.googleMapsUri,
          userRatingCount: payload.userRatingCount,
          rating: payload.rating
        });
        return;
      } catch (_error) {
        // Keep fallback reviews already mounted.
      }
    }
  }

  loadGoogleReviews();
})();

(function initInspectionCardReveal() {
  const grids = document.querySelectorAll('.process-inspection-checklist--reveal');
  if (!grids.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileHScroll = window.matchMedia('(max-width: 1024px)');

  grids.forEach((grid) => {
    const cards = grid.querySelectorAll('li');
    if (!cards.length) return;

    if (prefersReducedMotion || (mobileHScroll.matches && grid.closest('[data-h-scroll]'))) {
      cards.forEach((card) => card.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }
    );

    cards.forEach((card, index) => {
      card.style.setProperty('--reveal-delay', `${index * 45}ms`);
      observer.observe(card);
    });
  });
})();

(function initHomeContentReveal() {
  const grids = document.querySelectorAll('.content-grid--reveal, .content-grid--home');
  if (!grids.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileHScroll = window.matchMedia('(max-width: 1024px)');

  grids.forEach((grid) => {
    const cards = grid.querySelectorAll('.content-card');
    if (!cards.length) return;

    if (prefersReducedMotion || (mobileHScroll.matches && grid.closest('[data-h-scroll]'))) {
      cards.forEach((card) => card.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    cards.forEach((card, index) => {
      card.style.setProperty('--reveal-delay', `${index * 50}ms`);
      observer.observe(card);
    });
  });
})();

(function initReviewsHighlightsReveal() {
  const list = document.querySelector('.reviews-highlights');
  if (!list) return;

  const cards = list.querySelectorAll('.reviews-highlight-card');
  if (!cards.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileHScroll = window.matchMedia('(max-width: 1024px)');

  if (prefersReducedMotion || (mobileHScroll.matches && list.closest('[data-h-scroll]'))) {
    cards.forEach((card) => card.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
  );

  cards.forEach((card, index) => {
    card.style.setProperty('--reveal-delay', `${index * 55}ms`);
    observer.observe(card);
  });
})();

(function initMediaLightboxes() {
  const dialog = document.getElementById('media-lightbox') || document.getElementById('inspection-lightbox');
  if (!dialog || dialog.dataset.lightboxBound === 'true') return;

  const imageEl = dialog.querySelector('.media-lightbox__image');
  const videoEl = dialog.querySelector('.media-lightbox__video');
  const captionEl = dialog.querySelector('.media-lightbox__caption');
  const closeBtn = dialog.querySelector('.media-lightbox__close');
  const prevBtn = dialog.querySelector('.media-lightbox__nav--prev');
  const nextBtn = dialog.querySelector('.media-lightbox__nav--next');
  if (!imageEl || !videoEl || !captionEl || !closeBtn || !prevBtn || !nextBtn) return;

  dialog.dataset.lightboxBound = 'true';

  let items = [];
  let currentIndex = 0;
  let mode = 'image';

  function setNavVisible(visible) {
    prevBtn.hidden = !visible;
    nextBtn.hidden = !visible;
  }

  function showImage(index) {
    const item = items[index];
    if (!item) return;

    mode = 'image';
    currentIndex = index;
    videoEl.hidden = true;
    videoEl.pause();
    imageEl.hidden = false;
    imageEl.src = item.src;
    imageEl.alt = item.alt;
    captionEl.textContent = item.caption;
    setNavVisible(items.length > 1);
  }

  function showVideo(config) {
    mode = 'video';
    if (config.inlineVideo) config.inlineVideo.pause();

    imageEl.hidden = true;
    videoEl.hidden = false;

    if (!videoEl.getAttribute('src') || videoEl.dataset.srcKey !== config.srcKey) {
      videoEl.src = config.src;
      videoEl.dataset.srcKey = config.srcKey;
      if (config.poster) videoEl.poster = config.poster;
    }

    captionEl.textContent = config.caption || '';
    setNavVisible(false);
    videoEl.currentTime = config.startTime || 0;
    videoEl.play().catch(() => {});
  }

  function openDialog() {
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('media-lightbox-open');
  }

  function closeDialog() {
    videoEl.pause();
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    document.body.classList.remove('media-lightbox-open');
  }

  function getCaption(trigger) {
    const figure = trigger.closest('figure, article, .community-home-card');
    const cap = figure?.querySelector('figcaption');
    if (cap) return cap.textContent.trim();
    const heading = figure?.querySelector('.community-home-card__body h3, h2, h3');
    return heading ? heading.textContent.trim() : '';
  }

  function bindGallery(gallery) {
    const galleryItems = [];

    gallery.querySelectorAll('.media-gallery-item__trigger, .process-inspection-photo__trigger').forEach((btn) => {
      const img = btn.querySelector('img');
      if (!img) return;

      const item = {
        src: img.currentSrc || img.src,
        alt: img.alt,
        caption: getCaption(btn)
      };
      galleryItems.push(item);

      const index = galleryItems.length - 1;
      btn.addEventListener('click', () => {
        items = galleryItems;
        showImage(index);
        openDialog();
      });
    });
  }

  document.querySelectorAll('[data-media-gallery]').forEach(bindGallery);

  document.querySelectorAll('.inspection-showcase').forEach((showcase) => {
    const inlineVideo = showcase.querySelector('.process-inspection-video');
    const openVideo = () => {
      const source = inlineVideo?.querySelector('source');
      const src = source ? source.src : (inlineVideo?.currentSrc || inlineVideo?.src || '');
      showVideo({
        inlineVideo,
        src,
        srcKey: src,
        poster: inlineVideo?.poster || '',
        caption: showcase.querySelector('.process-inspection-caption')?.textContent.trim() || '',
        startTime: inlineVideo?.currentTime || 0
      });
      openDialog();
    };

    showcase.querySelector('.process-inspection-video-expand')?.addEventListener('click', (event) => {
      event.stopPropagation();
      openVideo();
    });

    showcase.querySelector('.process-inspection-video-wrap')?.addEventListener('click', (event) => {
      if (event.target.closest('.process-inspection-video-expand, video')) return;
      openVideo();
    });
  });

  closeBtn.addEventListener('click', closeDialog);

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog();
  });

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDialog();
  });

  prevBtn.addEventListener('click', () => {
    showImage((currentIndex - 1 + items.length) % items.length);
  });

  nextBtn.addEventListener('click', () => {
    showImage((currentIndex + 1) % items.length);
  });

  dialog.addEventListener('keydown', (event) => {
    if (mode !== 'image' || items.length < 2) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showImage((currentIndex - 1 + items.length) % items.length);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showImage((currentIndex + 1) % items.length);
    }
  });
})();

(function initHScrollHints() {
  const scrollers = document.querySelectorAll('[data-h-scroll]');
  if (!scrollers.length) return;

  const mq = window.matchMedia('(max-width: 1024px)');

  scrollers.forEach((root) => {
    const viewport = root.querySelector('.h-scroll__viewport');
    const track = root.querySelector('.h-scroll__track');
    if (!viewport || !track) return;

    const update = () => {
      if (!mq.matches) {
        root.classList.remove('is-scrollable', 'is-at-start', 'is-at-end');
        return;
      }

      const scroller = viewport;
      const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      const scrollable = maxScroll > 8;
      root.classList.toggle('is-scrollable', scrollable);

      if (!scrollable) {
        root.classList.add('is-at-start', 'is-at-end');
        return;
      }

      const left = scroller.scrollLeft;
      root.classList.toggle('is-at-start', left <= 8);
      root.classList.toggle('is-at-end', left >= maxScroll - 8);
    };

    viewport.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    mq.addEventListener('change', update);
    window.addEventListener('load', update);

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(viewport);
      ro.observe(track);
      Array.from(track.children).forEach((child) => ro.observe(child));
    }

    update();
  });
})();
