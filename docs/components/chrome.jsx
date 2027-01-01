// ================================================================
// HESTÍA: Chrome (topbar, header, cookies, floating chat, footer)
// ================================================================

const Topbar = ({ lang, setLang }) => (
  <>
    <div className="topbar on-dark">
      <div className="contacts">
        <a href="https://wa.me/34620316370" className={`topbar-link${lang === 'es' ? ' tl-active' : ''}`} target="_blank" rel="noopener" aria-label="Alex, Español, WhatsApp +34 620 316 370">
          <span className={`tl-dot${lang === 'es' ? ' tl-dot--on' : ''}`}/>
          <span className="tl-who hide-mobile">Alex</span>
          <span className="tl-mode hide-mobile">Español</span>
          <span className="tl-num">+34 620 316 370</span>
        </a>
        <span className="sep">·</span>
        <a href="https://wa.me/34654138251" className={`topbar-link${lang === 'en' ? ' tl-active' : ''}`} target="_blank" rel="noopener" aria-label="Fran, English, WhatsApp +34 654 138 251">
          <span className={`tl-dot${lang === 'en' ? ' tl-dot--on' : ''}`}/>
          <span className="tl-who hide-mobile">Fran</span>
          <span className="tl-mode hide-mobile">English</span>
          <span className="tl-num">+34 654 138 251</span>
        </a>
        <span className="sep hide-mobile">·</span>
        <a href="mailto:info@hestiayourhome.com" className="topbar-link email hide-mobile">
          info@hestiayourhome.com
        </a>
      </div>
      <div className="lang" role="group" aria-label="Language">
        <button
          className={lang === 'es' ? 'active' : ''}
          onClick={() => { if (window.__hestiaSwitchLang) window.__hestiaSwitchLang('es'); setLang('es'); }}
          aria-pressed={lang === 'es'}
          aria-label="Español"
        >
          <span className="lang-full" aria-hidden="true">Español</span>
          <span className="lang-abbr" aria-hidden="true">ES</span>
        </button>
        <span className="divider" aria-hidden="true">/</span>
        <button
          className={lang === 'en' ? 'active' : ''}
          onClick={() => { if (window.__hestiaSwitchLang) window.__hestiaSwitchLang('en'); setLang('en'); }}
          aria-pressed={lang === 'en'}
          aria-label="English"
        >
          <span className="lang-full" aria-hidden="true">English</span>
          <span className="lang-abbr" aria-hidden="true">EN</span>
        </button>
      </div>
    </div>
    <div className="topbar-corner-fill" aria-hidden="true" />
  </>
);

const IconHamburger = () => (
  <svg width="22" height="16" viewBox="0 0 22 16" fill="currentColor" aria-hidden="true">
    <rect width="22" height="2" rx="1"/>
    <rect y="7" width="22" height="2" rx="1"/>
    <rect y="14" width="22" height="2" rx="1"/>
  </svg>
);

const IconClose = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <line x1="4" y1="4" x2="16" y2="16"/>
    <line x1="16" y1="4" x2="4" y2="16"/>
  </svg>
);

const IconChat = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const NAV_PAGES = {
  mar:              'mar.html',
  thalassa:         'thalassa.html',
  salinas:          'salinas.html',
  nosotros:         'nosotros.html',
  porqueHestia:     'nosotros.html#por-que-hestia',
  opiniones:        'opiniones.html',
  noticias:         'noticias.html',
  contacto:         'contacto.html',
  reservas:         'reservas.html',
  ventajas:         'reservas.html#ventajas',
  estanciasLargas:  'estancias-largas.html',
  empresas:         'empresas.html',
  guiaZona:         '/guia-vera/',
};

const isActive = (href) => {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  return current === href;
};

const CTA_CYCLE_DURATION = 80; // 8 colors × 10s

const Header = ({ mode, scrolled, lang }) => {
  const t = COPY[lang];
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [accessOpen, setAccessOpen] = React.useState(false);
  const close = () => setMobileOpen(false);
  const [soundOnMenu, setSoundOnMenu] = React.useState(false);
  React.useEffect(() => {
    if (mobileOpen) { try { setSoundOnMenu(localStorage.getItem('hestia-sound') === 'on'); } catch (_) {} }
  }, [mobileOpen]);
  const toggleSoundFromMenu = () => {
    window.dispatchEvent(new Event('hestia-toggle-sound'));
    setSoundOnMenu(v => !v);
  };
  React.useEffect(() => { close(); }, [lang]);
  React.useEffect(() => {
    const open = () => setMobileOpen(true);
    window.addEventListener('hestia-open-menu', open);
    return () => window.removeEventListener('hestia-open-menu', open);
  }, []);

  // Enlace directo desde fuera de la app React (el extracto estático de la
  // guía en /guia-vera/) con ?acceso=huesped: abre el modal solo, sin tener
  // que explicar dónde está el botón.
  React.useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get('acceso') === 'huesped') setAccessOpen(true);
    } catch (_) {}
  }, []);

  // vitMin: se lee de sessionStorage para funcionar en cualquier página.
  // Fuera de Navidad arranca minimizado (el dibujo de la H, con posición fija
  // pensada para el hero de la home, tapa el H1 y los CTA en otras páginas).
  // En Navidad la esquina lleva la felicitación en vídeo (Año Nuevo) y arranca maximizada,
  // también en móvil; se minimiza con el menos y queda como "+" sobre el logo.
  const navidad = !!(window.isNavidad && window.isNavidad());
  const readVitMin = () => {
    try {
      const stored = sessionStorage.getItem('hestia-vit-min');
      return stored === null ? !navidad : stored !== '0';
    } catch (_) { return !navidad; }
  };
  const [vitMin, setVitMin] = React.useState(readVitMin);
  React.useEffect(() => {
    const sync = () => setVitMin(readVitMin());
    window.addEventListener('hestia-vit-change', sync);
    return () => window.removeEventListener('hestia-vit-change', sync);
  }, []);

  const toggleVit = () => {
    const next = !vitMin;
    setVitMin(next);
    try { sessionStorage.setItem('hestia-vit-min', next ? '1' : '0'); } catch (_) {}
    window.dispatchEvent(new CustomEvent('hestia-vit-change'));
  };
  const expandVit = () => {
    setVitMin(false);
    try { sessionStorage.setItem('hestia-vit-min', '0'); } catch (_) {}
    window.dispatchEvent(new CustomEvent('hestia-vit-change'));
  };
  const [heroVisible, setHeroVisible] = React.useState(true);
  React.useEffect(() => {
    const hero = document.querySelector('.hero');
    if (!hero || !window.IntersectionObserver) return;
    const obs = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(hero);
    return () => obs.disconnect();
  }, []);
  const vitHidden = !heroVisible;

  // Vitruvio: al terminar de dibujarse la H, mantenemos el último fotograma
  // 10 s antes de reiniciar (en vez de loop instantáneo).
  const vitVidRef = React.useRef(null);
  const vitTimer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(vitTimer.current), []);
  const onVitEnded = () => {
    clearTimeout(vitTimer.current);
    vitTimer.current = setTimeout(() => {
      const v = vitVidRef.current;
      if (v) { v.currentTime = 0; v.play().catch(() => {}); }
    }, 10000);
  };

  // El dibujo de la H no se muestra mientras el aviso de cookies esté pendiente:
  // aparece al aceptar o rechazar (evento que lanza <Cookies/>).
  const [cookiesPending, setCookiesPending] = React.useState(() => {
    try { return !localStorage.getItem('hestia-cookies'); } catch (_) { return false; }
  });
  React.useEffect(() => {
    const sync = () => {
      try { setCookiesPending(!localStorage.getItem('hestia-cookies')); } catch (_) {}
    };
    window.addEventListener('hestia:cookies-change', sync);
    return () => window.removeEventListener('hestia:cookies-change', sync);
  }, []);

  const vitruvio = !vitMin && !cookiesPending ? ReactDOM.createPortal(
    <div className={`hero-vitruvio${navidad ? ' hv-navidad' : ''}${vitHidden ? ' hv-offhero' : ''}`}>
      <div className="hv-inner">
        <div className="hv-box">
          {navidad ? (
            <video ref={vitVidRef} autoPlay muted playsInline controls preload="auto" poster="assets/felicitacion-ano-nuevo-poster.jpg"
              aria-label={lang === 'es' ? 'Felicitación de Año Nuevo de Hestía' : 'Hestía New Year greeting'}>
              <source src="assets/felicitacion-ano-nuevo.mp4" type="video/mp4"/>
            </video>
          ) : (
            <>
              <video ref={vitVidRef} autoPlay muted playsInline preload="auto" onEnded={onVitEnded} aria-hidden="true">
                <source src="assets/hestia-vitruvio.mp4" type="video/mp4"/>
              </video>
              <a href={NAV_PAGES.porqueHestia} className="hv-box-link">
                {lang === 'es' ? 'Nuestra marca' : 'Our brand'}
              </a>
            </>
          )}
        </div>
      </div>
      <button
        type="button"
        className="hv-toggle"
        onClick={toggleVit}
        aria-label={lang === 'es' ? 'Minimizar' : 'Minimise'}
      >
        -
      </button>
    </div>,
    document.body
  ) : null;

  // Sync animation across page navigations using absolute time
  React.useEffect(() => {
    const elapsed = (Date.now() / 1000) % CTA_CYCLE_DURATION;
    document.querySelectorAll('.header nav .cta').forEach(el => {
      el.style.animationDelay = `-${elapsed}s`;
    });
  }, []);

  // Scroll-driven radial glow: update --hdr-scroll (0→1) on the header element
  const headerRef = React.useRef(null);
  React.useEffect(() => {
    const onScroll = () => {
      const ratio = Math.min(window.scrollY / (window.innerHeight * 0.55), 1);
      headerRef.current?.style.setProperty('--hdr-scroll', ratio.toFixed(3));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Magnetic CTA, el botón RESERVA del header atrae el cursor cuando está
  // cerca (radio 80 px). El texto interior desliza max 12 px hacia el
  // cursor, el botón entero 6 px. Spring suave vía transition CSS.
  // Solo en desktop con hover real, off en reduced-motion.
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const btn = headerRef.current?.querySelector('nav .cta');
    if (!btn) return;
    const inner = btn.querySelector('.cta-text');
    let raf = 0;
    const onMove = (e) => {
      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const radius = Math.max(r.width, r.height) + 60;
      if (dist > radius) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          btn.style.setProperty('--mag-x', '0px');
          btn.style.setProperty('--mag-y', '0px');
          if (inner) {
            inner.style.setProperty('--mag-tx', '0px');
            inner.style.setProperty('--mag-ty', '0px');
          }
        });
        return;
      }
      const strength = 1 - dist / radius;       // 0 lejos → 1 cerca
      const maxBtn = 6;
      const maxTxt = 12;
      const btnX = (dx / radius) * maxBtn * strength;
      const btnY = (dy / radius) * maxBtn * strength;
      const txtX = (dx / radius) * maxTxt * strength;
      const txtY = (dy / radius) * maxTxt * strength;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        btn.style.setProperty('--mag-x', `${btnX.toFixed(2)}px`);
        btn.style.setProperty('--mag-y', `${btnY.toFixed(2)}px`);
        if (inner) {
          inner.style.setProperty('--mag-tx', `${txtX.toFixed(2)}px`);
          inner.style.setProperty('--mag-ty', `${txtY.toFixed(2)}px`);
        }
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      btn.style.setProperty('--mag-x', '0px');
      btn.style.setProperty('--mag-y', '0px');
      if (inner) {
        inner.style.setProperty('--mag-tx', '0px');
        inner.style.setProperty('--mag-ty', '0px');
      }
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('blur', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('blur', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const NavLink = ({ href, children, className = '' }) => (
    <a href={href} className={`${className} ${isActive(href) ? 'active-page' : ''}`} onClick={close}>
      {children}
    </a>
  );

  return (
    <>
      <IconSprite />
      <header ref={headerRef} className={`header ${mode} ${scrolled ? 'scrolled' : ''}`}>
        <nav className="desktop-nav nav-left">
          <NavLink href={NAV_PAGES.mar}><span className="apt-dot" data-apt="vm" aria-hidden="true"/>{t.nav[1]}</NavLink>
          <NavLink href={NAV_PAGES.thalassa}><span className="apt-dot" data-apt="vt" aria-hidden="true"/>{t.nav[2]}</NavLink>
          <NavLink href={NAV_PAGES.salinas}><span className="apt-dot" data-apt="vs" aria-hidden="true"/>{t.nav[3]}</NavLink>
          <NavLink href={NAV_PAGES.estanciasLargas}>{t.nav[9]}</NavLink>
          <NavLink href={NAV_PAGES.empresas}>{lang === 'es' ? 'Para empresas' : 'For business'}</NavLink>
        </nav>
        <div className="brand-center">
          <a href="/" className="brand-lockup" aria-label={lang === 'es' ? 'Hestía, your home, inicio' : 'Hestía, your home, homepage'}>
            <span className="hestia-logo-mark" aria-hidden="true">
              <span className="hl-stack">
                <img decoding="async" src="assets/logo-teal-transparent.png" alt="" className="hestia-logo hl hl-1" width="600" height="600"/>
                <img decoding="async" src="assets/logo-berenjena-160.png" alt="" className="hestia-logo hl hl-2 hl-ber" width="160" height="160"/>
                <img decoding="async" src="assets/logo-blanco-160.png" alt="" className="hestia-logo hl hl-2 hl-wht" width="160" height="160"/>
                <img decoding="async" src="assets/logo-thalassa-160.png" alt="" className="hestia-logo hl hl-3" width="160" height="160"/>
                <img decoding="async" src="assets/logo-salinas-160.png" alt="" className="hestia-logo hl hl-4" width="160" height="160"/>
                <img decoding="async" src="assets/logo-mar-160.png" alt="" className="hestia-logo hl hl-5" width="160" height="160"/>
              </span>
              {window.isNavidad && window.isNavidad() && <span className="hl-destello"/>}
            </span>
            <span className="wordmark">HESTÍA</span>
            <span className="your-home">your home!</span>
          </a>
          {vitMin && (
            <button type="button" className={`hv-logo-btn${navidad ? ' hv-logo-navidad' : ''}`} onClick={expandVit}
              aria-label={navidad ? (lang === 'es' ? 'Ver la felicitación de Año Nuevo' : 'Watch the New Year greeting') : (lang === 'es' ? 'Expandir animación Vitruvio' : 'Expand Vitruvio animation')}>
              +
            </button>
          )}
        </div>
        <div className="header-sol"><SolChip lang={lang} compact /></div>
        <div className="nav-right-area">
          <nav className="desktop-nav nav-right">
            <NavLink href={NAV_PAGES.nosotros}>{t.nav[4]}</NavLink>
            <NavLink href={NAV_PAGES.opiniones}>{t.nav[5]}</NavLink>
            <NavLink href={NAV_PAGES.noticias}>{t.nav[7]}</NavLink>
            <NavLink href={lang === 'es' ? NAV_PAGES.guiaZona : '/guia-vera/en/'}>{lang === 'es' ? 'Extracto Guía' : 'Guide extract'}</NavLink>
            <NavLink href={NAV_PAGES.reservas} className="cta"><span className="cta-border" aria-hidden="true"/><span className="cta-text">{t.cta_nav}</span></NavLink>
          </nav>
          <button
            className={`hamburger-btn ${mobileOpen ? 'open' : ''}`}
            onClick={() => setMobileOpen(o => !o)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <IconClose /> : <IconHamburger />}
          </button>
        </div>
      </header>
      {vitruvio}
      <div className={`mobile-menu on-dark ${mobileOpen ? 'open' : ''}`} aria-hidden={!mobileOpen}>
        <nav className="mobile-nav">
          <div className="mn-apts">
            <div className="mn-apt-card mn-vm">
              <NavLink href={NAV_PAGES.mar} className="mn-apt-link">
                <span className="mn-apt-num">01</span>
                <span className="mn-apt-name">Hestía <em>Mar</em></span>
                <span className="mn-apt-arrow">→</span>
              </NavLink>
            </div>
            <div className="mn-apt-card mn-vt">
              <NavLink href={NAV_PAGES.thalassa} className="mn-apt-link">
                <span className="mn-apt-num">02</span>
                <span className="mn-apt-name">Hestía <em>Thalassa</em></span>
                <span className="mn-apt-arrow">→</span>
              </NavLink>
            </div>
            <div className="mn-apt-card mn-vs">
              <NavLink href={NAV_PAGES.salinas} className="mn-apt-link">
                <span className="mn-apt-num">03</span>
                <span className="mn-apt-name">Hestía <em>Salinas</em></span>
                <span className="mn-apt-arrow">→</span>
              </NavLink>
            </div>
          </div>
          <div className="mn-links">
            <NavLink href={NAV_PAGES.nosotros} className="mn-link">{t.nav[4]}</NavLink>
            <NavLink href={NAV_PAGES.opiniones} className="mn-link">{t.nav[5]}</NavLink>
            <NavLink href={NAV_PAGES.noticias} className="mn-link">{t.nav[7]}</NavLink>
            <NavLink href={lang === 'es' ? NAV_PAGES.guiaZona : '/guia-vera/en/'} className="mn-link">{lang === 'es' ? 'Extracto Guía' : 'Guide extract'}</NavLink>
            <NavLink href={NAV_PAGES.estanciasLargas} className="mn-link">{t.nav[9]}</NavLink>
            <NavLink href={NAV_PAGES.empresas} className="mn-link">{lang === 'es' ? 'Para empresas' : 'For business'}</NavLink>
            <NavLink href={NAV_PAGES.ventajas} className="mn-link"><HiIcon name="check" size="1em" /> {lang === 'es' ? 'Ventajas reserva directa' : 'Direct booking perks'}</NavLink>
          </div>
          <div className="mn-actions">
            <NavLink href={NAV_PAGES.reservas} className="mn-cta-primary">{t.cta_nav} →</NavLink>
            <button
              type="button"
              className="mn-cta-secondary"
              onClick={() => { close(); setAccessOpen(true); }}
            >
              <span className="mn-cta-ico" aria-hidden="true"><HiIcon name="spark" size="1em" /></span>
              {lang === 'es' ? 'Rincón del huésped' : 'Guest corner'}
            </button>
          </div>
          {document.body.classList.contains('has-mtab') && (
            <button type="button" className="mn-sound" onClick={toggleSoundFromMenu} aria-pressed={soundOnMenu}>
              <HiIcon name={soundOnMenu ? 'sound' : 'mute'} size={18} />
              {lang === 'es' ? (soundOnMenu ? 'Silenciar sonido de mar' : 'Activar sonido de mar') : (soundOnMenu ? 'Mute sea sound' : 'Play sea sound')}
            </button>
          )}
          <div className="mn-contacts">
            <a href="https://wa.me/34620316370" target="_blank" rel="noopener">
              <span className="tl-dot"/>Alex · +34 620 316 370
            </a>
            <a href="https://wa.me/34654138251" target="_blank" rel="noopener">
              <span className="tl-dot"/>Fran · +34 654 138 251
            </a>
          </div>
        </nav>
      </div>
      {accessOpen && typeof GuestAccessModal !== 'undefined' && ReactDOM.createPortal(
        <GuestAccessModal lang={lang} onClose={() => setAccessOpen(false)} />,
        document.body
      )}
    </>
  );
};


// Barra inferior solo en móvil (CSS la oculta desde 768px). "Más" abre el menú del Header por evento.
// Páginas con barra inferior: la home y las de contenido. Las fichas y reservas llevan
// su propia barra fija de reserva, y pago, registro y 3D son flujos aparte.
const MTAB_PAGES = ['about', 'nosotros', 'porque-hestia', 'opiniones', 'estancias-largas', 'empresas', 'contacto', 'contact', 'normas', 'noticias', 'escribir-opinion'];
const MobileTabBar = ({ lang }) => {
  const es = lang === 'es';
  const path = window.location.pathname;
  const isHome = /^\/(en\/)?(index\.html)?$/.test(path);
  const slug = (path.split('/').pop() || '').replace(/\.html$/, '');
  const show = isHome || MTAB_PAGES.includes(slug);
  const href = (u) => (window.__hestiaHref || String)(u);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [active, setActive] = React.useState('top');
  React.useEffect(() => {
    if (!show) return;
    document.body.classList.add('has-mtab');
    return () => document.body.classList.remove('has-mtab');
  }, [show]);
  React.useEffect(() => {
    if (!show) return;
    const mo = new MutationObserver(() => setMenuOpen(!!document.querySelector('.mobile-menu.open')));
    const m = document.querySelector('.mobile-menu');
    if (m) mo.observe(m, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  React.useEffect(() => {
    if (!show || !isHome) return;
    const ids = ['apartamentos', 'buscar'];
    const els = ids.map(id => document.getElementById(id)).filter(Boolean);
    if (!els.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-40% 0px -50% 0px' });
    els.forEach(el => io.observe(el));
    const onScroll = () => { if (window.scrollY < 200) setActive('top'); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, []);
  const go = (id) => (e) => {
    e.preventDefault();
    const el = id === 'top' ? null : document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const tab = (id, label, icon) => (
    <a href={isHome ? (id === 'top' ? '#main-content' : '#' + id) : href(id === 'top' ? 'index.html' : 'index.html#' + id)}
       className={isHome && active === id ? 'on' : ''} onClick={isHome ? go(id) : undefined}
       aria-current={isHome && active === id ? 'true' : undefined}>
      <HiIcon name={icon} size={22} />{label}
    </a>
  );
  if (!show) return null;
  return (
    <nav className={`mtab${menuOpen ? ' mtab--hidden' : ''}`} aria-label={es ? 'Navegación principal' : 'Main navigation'}>
      {tab('top', es ? 'Inicio' : 'Home', 'home')}
      {tab('apartamentos', es ? 'Hestías' : 'Places', 'bed')}
      <a href={isHome ? '#buscar' : href('reservas.html')} className={`mid${isHome && active === 'buscar' ? ' on' : ''}`} onClick={isHome ? go('buscar') : undefined}>
        <span><HiIcon name="cal" size={24} /></span>{es ? 'Fechas' : 'Dates'}
      </a>
      <a href={es ? '/guia-vera/' : '/guia-vera/en/'}><HiIcon name="book" size={22} />{es ? 'Guía' : 'Guide'}</a>
      <button type="button" onClick={() => window.dispatchEvent(new Event('hestia-open-menu'))}>
        <IconHamburger />{es ? 'Más' : 'More'}
      </button>
    </nav>
  );
};

const FloatingChat = ({ lang }) => {
  // _useExclusiveOpen (shared.jsx): abrir chat o regalo cierra cualquier
  // otro panel flotante abierto (incluido el del tiempo en móvil), en vez
  // de acumular pops uno encima de otro.
  const [open, setOpen] = window._useExclusiveOpen('chat');
  const [giftOpen, setGiftOpen] = window._useExclusiveOpen('gift');
  const WaIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
  const TelIcon = () => (
    <HiIcon name="phone" size={15} />
  );
  const page = (window.location.pathname.split('/').pop() || 'index.html');
  const WA_MSGS = {
    es: {
      'index.html':           'Hola, me interesa saber más sobre los apartamentos Hestía en Vera Playa.',
      'mar.html':             'Hola, me interesa el apartamento Hestía Mar. ¿Podéis darme más información?',
      'thalassa.html':        'Hola, me interesa el apartamento Hestía Thalassa. ¿Podéis darme más información?',
      'salinas.html':         'Hola, me interesa el apartamento Hestía Salinas. ¿Podéis darme más información?',
      'reservas.html':        'Hola, quiero hacer una reserva en Hestía. ¿Me podéis ayudar?',
      'estancias-largas.html':'Hola, me interesa una estancia larga en Hestía. ¿Podéis darme más información?',
      'contacto.html':        'Hola, me pongo en contacto desde la web de Hestía.',
    },
    en: {
      'index.html':           'Hi, I\'d like to know more about Hestía apartments in Vera Playa.',
      'mar.html':             'Hi, I\'m interested in Hestía Mar. Can you tell me more?',
      'thalassa.html':        'Hi, I\'m interested in Hestía Thalassa. Can you tell me more?',
      'salinas.html':         'Hi, I\'m interested in Hestía Salinas. Can you tell me more?',
      'reservas.html':        'Hi, I\'d like to book at Hestía. Can you help me?',
      'estancias-largas.html':'Hi, I\'m interested in a long stay at Hestía. Can you tell me more?',
      'contacto.html':        'Hi, I\'m reaching out from the Hestía website.',
    },
  };
  const waMsg = (WA_MSGS[lang][page] || (lang === 'es' ? 'Hola, me interesa Hestía Your Home.' : 'Hi, I\'d like to know more about Hestía Your Home.'));
  const waText = encodeURIComponent(waMsg);
  const giftWaText = encodeURIComponent(lang === 'es'
    ? 'Hola, me gustaría regalar una experiencia Hestía (luna de miel, cumpleaños, aniversario, reunión especial...). Os cuento mi caso (la ocasión, fechas aproximadas y para quién). ¿Me contáis opciones, incluido el cupón o bono digital? '
    : 'Hi, I would like to gift a Hestía experience (honeymoon, birthday, anniversary, special gathering...). Here is my case (the occasion, approximate dates and who it is for). Could you tell me the options, including the digital voucher? ');
  const giftSubject = encodeURIComponent(lang === 'es' ? 'Regalar una experiencia Hestía' : 'Gifting a Hestía experience');
  const giftBody = encodeURIComponent(lang === 'es'
    ? 'Hola Alex y Fran,\n\nMe gustaría regalar una experiencia Hestía (luna de miel, cumpleaños, aniversario, reunión especial...). Os cuento mi caso:\n\n- Ocasión: \n- Fechas aproximadas: \n- Para quién / nº de personas: \n- ¿Lo prefieres como cupón o bono digital?: \n- Algo más que deba saber: \n\nGracias.'
    : 'Hi Alex and Fran,\n\nI would like to gift a Hestía experience (honeymoon, birthday, anniversary, special gathering...). Here is my case:\n\n- Occasion: \n- Approximate dates: \n- Who it is for / number of guests: \n- Prefer it as a digital voucher?: \n- Anything else: \n\nThank you.');
  const persons = [
    {
      id: 'alex',
      name: 'Alex',
      photo: 'assets/photo-alex.jpg',
      photoW: 1195, photoH: 1600,
      imgClass: 'avatar-img-alex',
      langLbl: 'Español',
      tel: '+34 620 316 370',
      telHref: 'tel:+34620316370',
      waHref: `https://wa.me/34620316370?text=${waText}`,
    },
    {
      id: 'fran',
      name: 'Fran',
      photo: 'assets/photo-fran.jpg',
      photoW: 711, photoH: 1600,
      imgClass: 'avatar-img-fran',
      langLbl: 'English',
      tel: '+34 654 138 251',
      telHref: 'tel:+34654138251',
      waHref: `https://wa.me/34654138251?text=${waText}`,
    },
  ];
  return (
    <>
    <MobileTabBar lang={lang} />
    <div className={`float-chat ${open ? 'open' : ''}${giftOpen ? ' gift-open' : ''}`}>
      <div className="gift-panel" role="dialog" aria-hidden={!giftOpen} aria-labelledby="gift-panel-title">
        <h4 id="gift-panel-title">{lang === 'es' ? 'Regala Hestía' : 'Gift Hestía'}</h4>
        <p className="small gift-lead">
          {lang === 'es'
            ? 'Regala una experiencia Hestía y te ayudamos a prepararla en aquello que podamos.'
            : 'Gift a Hestía experience and we help you prepare it however we can.'}
        </p>
        <ul className="gift-occasions">
          <li><HiIcon name="heart" size={13} className="gift-occ-ic" /> {lang === 'es' ? 'Lunas de miel' : 'Honeymoons'}</li>
          <li><HiIcon name="spark" size={13} className="gift-occ-ic" /> {lang === 'es' ? 'Cumpleaños' : 'Birthdays'}</li>
          <li><HiIcon name="star-fill" size={13} className="gift-occ-ic" /> {lang === 'es' ? 'Aniversarios' : 'Anniversaries'}</li>
          <li><HiIcon name="cocktail" size={13} className="gift-occ-ic" /> {lang === 'es' ? 'Reuniones especiales' : 'Special gatherings'}</li>
        </ul>
        <p className="small gift-bono">
          <HiIcon name="ticket" size={15} className="gift-bono-ic" />
          {lang === 'es'
            ? 'Si quieres, te lo enviamos como cupón o bono digital, equivalente a una estancia.'
            : 'If you like, we send it as a digital voucher, equal to a stay.'}
        </p>
        <p className="small gift-indalo">
          <HiIcon name="indalo" size={17} className="gift-indalo-ic" />
          {lang === 'es'
            ? 'El Indalo, amuleto de Almería, dicen que solo trae suerte si te lo regalan.'
            : 'The Indalo, Almería\'s good-luck charm, is said to work only when given as a gift.'}
        </p>
        <p className="small gift-cta-line">{lang === 'es' ? 'Cuéntanos y te contamos. Sin compromiso.' : 'Tell us and we will tell you. No obligation.'}</p>
        <div className="gift-actions">
          <a className="cp-btn cp-btn-wa" href={`https://wa.me/34620316370?text=${giftWaText}`} target="_blank" rel="noopener">
            <WaIcon/> {lang === 'es' ? 'Cuéntanos por WhatsApp' : 'Tell us on WhatsApp'}
          </a>
          <a className="cp-btn cp-btn-tel" href={`mailto:info@hestiayourhome.com?subject=${giftSubject}&body=${giftBody}`}>
            {lang === 'es' ? 'Por email' : 'By email'}
          </a>
        </div>
      </div>
      <button className="gift-fab" onClick={() => setGiftOpen(!giftOpen)}
              aria-expanded={giftOpen} aria-label={lang === 'es' ? 'Regala Hestía' : 'Gift Hestía'}>
        <HiIcon name="gift" size={22} /> <span>{lang === 'es' ? 'Regala Hestía' : 'Gift Hestía'}</span>
      </button>
      <div className="bubble-panel" role="dialog" aria-hidden={!open} aria-labelledby="float-chat-title">
        <h4 id="float-chat-title">{lang === 'es' ? 'Hablemos.' : 'Let\'s talk.'}</h4>
        <p className="small">
          {lang === 'es'
            ? 'Te responde una persona real. En minutos, no en días.'
            : 'A real person replies. In minutes, not days.'}
        </p>
        {persons.map(p => (
          <div className="contact-person" key={p.id}>
            <div className="avatar avatar-photo">
              <img src={p.photo} alt="" loading="lazy" width={p.photoW} height={p.photoH} className={`avatar-img ${p.imgClass}`}/>
            </div>
            <div className="cp-body">
              <div className="cp-head">
                <span className="cp-name">{p.name}</span>
                <span className="cp-lang">{p.langLbl}</span>
              </div>
              <div className="cp-tel">{p.tel}</div>
              <div className="cp-actions">
                <a className="cp-btn cp-btn-wa" href={p.waHref} target="_blank" rel="noopener"
                   aria-label={`WhatsApp ${p.name}`}>
                  <WaIcon/> WhatsApp
                </a>
                <a className="cp-btn cp-btn-tel" href={p.telHref}
                   aria-label={`${lang === 'es' ? 'Llamar a' : 'Call'} ${p.name}`}>
                  <TelIcon/> {lang === 'es' ? 'Llamar' : 'Call'}
                </a>
              </div>
            </div>
          </div>
        ))}
        <button type="button" className="contact-row contact-gift" onClick={() => { setOpen(false); setGiftOpen(true); }}>
          <div className="avatar" style={{background: 'var(--arena)', color: 'var(--ber)'}}><HiIcon name="gift" size={18} /></div>
          <div className="info">
            <div className="name">{lang === 'es' ? 'Regala Hestía' : 'Gift Hestía'}</div>
            <div className="sub">{lang === 'es' ? 'Una estancia como regalo' : 'A stay as a gift'}</div>
          </div>
        </button>
        <a className="contact-row contact-email" href="mailto:info@hestiayourhome.com">
          <div className="avatar" style={{background: 'var(--arena)', color: 'var(--ber)'}}>@</div>
          <div className="info">
            <div className="name">Email</div>
            <div className="sub">info@hestiayourhome.com</div>
          </div>
        </a>
      </div>
      <button className="bubble-btn" onClick={() => setOpen(!open)} aria-label={open ? (lang === 'es' ? 'Cerrar chat' : 'Close chat') : (lang === 'es' ? 'Abrir chat' : 'Open chat')}>
        {open ? <IconClose /> : <IconChat />}
      </button>
    </div>
    </>
  );
};

const Cookies = ({ lang }) => {
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    const k = localStorage.getItem('hestia-cookies');
    if (!k) {
      const t = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(t);
    }
  }, []);
  // Permite re-abrir el banner desde cualquier sitio (footer, /cookies.html…)
  // disparando un evento global. Usuario puede revisar/cambiar el consentimiento
  // sin tener que limpiar el localStorage a mano, RGPD-compliant.
  React.useEffect(() => {
    const reopen = () => {
      localStorage.removeItem('hestia-cookies');
      window.dispatchEvent(new CustomEvent('hestia:cookies-change'));
      setVisible(true);
    };
    window.addEventListener('hestia:cookies-reopen', reopen);
    return () => window.removeEventListener('hestia:cookies-reopen', reopen);
  }, []);
  const loadBeacon = () => {
    if (document.querySelector('script[data-cf-beacon]')) return;
    const s = document.createElement('script');
    s.defer = true;
    // Proxy propio para evitar ad-blockers (cloudflareinsights.com está bloqueado).
    // Worker: workers/analytics-proxy, desplegado en hestia-analytics.hestia-vera-almeria.workers.dev
    s.src = 'https://hestia-analytics.hestia-vera-almeria.workers.dev/s.js';
    s.setAttribute('data-cf-beacon',
      '{"token":"770c05669c6b45ea8f1026576fe7dcce",' +
      '"endpoint":"https://hestia-analytics.hestia-vera-almeria.workers.dev/r",' +
      '"spa":true}');
    document.head.appendChild(s);
  };
  // CF Web Analytics es cookieless (sin IPs ni datos personales) → carga siempre,
  // sin esperar consentimiento de cookies.
  React.useEffect(() => { loadBeacon(); }, []);
  const close = (mode) => {
    localStorage.setItem('hestia-cookies', mode);
    window.dispatchEvent(new CustomEvent('hestia:cookies-change'));
    setVisible(false);
  };
  return (
    <div className={`cookies ${visible ? 'show' : ''}`}>
      <p className="cookies-title">{lang === 'es' ? 'Cookies necesarias' : 'Essential cookies'}</p>
      <p>
        {lang === 'es'
          ? <>Usamos una cookie de preferencia (idioma). Las visitas se miden de forma anónima y sin cookies. <a href="cookies.html">Más info</a>.</>
          : <>We use a preference cookie (language). Visits are measured anonymously and without cookies. <a href="cookies.html">More info</a>.</>}
      </p>
      <div className="cookies-btns">
        <button className="essential" onClick={() => close('essential')}>
          {lang === 'es' ? 'Solo esenciales' : 'Only essential'}
        </button>
        <button className="accept" onClick={() => close('accept')}>
          {lang === 'es' ? 'Aceptar' : 'Accept'}
        </button>
      </div>
    </div>
  );
};

// ── Franja del Indalo: el mismo amuleto, diez técnicas gráficas ────────────
// El Indalo real se ha reinterpretado durante décadas en soportes muy
// distintos: pintura rupestre (su origen, en la Cueva de los Letreros,
// Vélez-Blanco, ~7500 años), azulejo, forja de balcones, joyería, bordado
// de jarapa, mosaico y grafismo moderno. Nos hemos fijado en esa variedad
// real para diseñar un abanico propio mucho más amplio, pero cada trazo de
// aquí es dibujo nuestro (mismas coordenadas que IndaloShape, la marca de
// Hestía), no la ilustración de ningún tercero. Por eso no lleva firma de
// "diseñador" externo, solo el nombre de la técnica.
// El Indalo "real" no tiene una única postura: unas versiones cierran el
// arco en bucle sobre la cabeza, otras lo abren en cúpula ancha, otras lo
// quitan y dejan solo la figura con los brazos en cruz, otras corren con
// las piernas asimétricas. Cada postura de aquí abajo es dibujo propio,
// pero la variedad de posturas está inspirada en esa diversidad real
// (búsqueda de imágenes: amuletos en madera, forja, cerámica, mural,
// pictograma), no en calcar ninguna en concreto.
const IND_ARCH = 'M4.5 13C4.5 5.5 19.5 5.5 19.5 13';
const IND_BODY = 'M12 6.8V15';
const IND_ARMS = 'M12 11 4.5 13M12 11 19.5 13';
const IND_LEGS = 'M12 15l-3.2 5M12 15l3.2 5';

// Postura "sin arco": persona en cruz simple, cabeza redonda rellena,
// sin el elemento de arco/arcoíris. Como el pictograma más reducido.
const IND2_HEAD = 'M12 5m-1.8 0a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0';
const IND2_BODY = 'M12 6.8V14';
const IND2_ARMS = 'M12 9.3 4.8 9.3M12 9.3 19.2 9.3';
const IND2_LEGS = 'M12 14 6.8 20.3M12 14 17.2 20.3';

// Postura "redonda": cabeza y cuerpo con más volumen, brazos horizontales
// y una cúpula amplia por encima (como las tallas en madera de recuerdo).
const IND3_HEAD = 'M12 5.3m-1.9 0a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0';
const IND3_BODY = 'M12 7.2V14.3';
const IND3_ARMS = 'M12 9.4 5.3 9.4M12 9.4 18.7 9.4';
const IND3_ARCH = 'M5.3 9.4C5.3 3 18.7 3 18.7 9.4';
const IND3_LEGS = 'M12 14.3 6.3 20.4M12 14.3 17.7 20.4';

// Postura "en marcha": el arco se cierra en un aro sobre una mano, la otra
// mitad del cuerpo va inclinada, las piernas quedan asimétricas a media
// zancada. Como la silueta corriendo de las verjas de forja.
const IND4_LOOP = 'M13 4.3m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0';
const IND4_TORSO = 'M13 6.8 11.3 15';
const IND4_ARM_UP = 'M13 6.8 10.7 5.1';
const IND4_ARM_DN = 'M12.1 9.6 18.9 7.7';
const IND4_LEG_BACK = 'M11.3 15 6.2 21';
const IND4_LEG_FWD = 'M11.3 15 16.4 17.7';

const IndaloRupestreMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="22" height="22" rx="3" fill="#8B7355" opacity="0.22"/>
    <circle cx="6" cy="5" r="0.4" fill="#6B5637" opacity="0.4"/>
    <circle cx="18.5" cy="18" r="0.5" fill="#6B5637" opacity="0.35"/>
    <circle cx="19" cy="4.5" r="0.3" fill="#6B5637" opacity="0.4"/>
    <g stroke="#A0522D" strokeLinecap="round" strokeLinejoin="round" opacity="0.9">
      <path d={IND_ARCH} strokeWidth="1.9"/>
      <path d="M12 6.9V14.9" strokeWidth="1.7"/>
      <path d="M12.1 11 4.6 13.1M11.9 10.9 19.4 12.9" strokeWidth="1.6"/>
      <path d="M12 15l-3.1 4.9M12 15l3.3 4.8" strokeWidth="1.6"/>
    </g>
  </svg>
);
const IndaloClassicMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={IND_ARCH} stroke="var(--vs)" strokeWidth="1.2" strokeLinecap="round"/>
    <path d={IND_BODY} stroke="var(--vs)" strokeWidth="1.2" strokeLinecap="round"/>
    <path d={IND_ARMS} stroke="var(--vs)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={IND_LEGS} stroke="var(--vs)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const IndaloGrabadoMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <g opacity="0.28" transform="translate(0.5 0.35)" stroke="var(--ber-dk)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d={IND2_HEAD} fill="var(--ber-dk)" stroke="none"/>
      <path d={IND2_BODY}/><path d={IND2_ARMS}/><path d={IND2_LEGS}/>
    </g>
    <g stroke="var(--vt-dk)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d={IND2_HEAD} fill="var(--vt-dk)" stroke="none"/>
      <path d={IND2_BODY}/><path d={IND2_ARMS}/><path d={IND2_LEGS}/>
    </g>
  </svg>
);
const IndaloTrencadisMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <g stroke="var(--vm)" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="0.05 3.15" strokeDashoffset="0">
      <path d={IND_ARCH}/><path d={IND_BODY}/><path d={IND_ARMS}/><path d={IND_LEGS}/>
    </g>
    <g stroke="var(--vt)" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="0.05 3.15" strokeDashoffset="1.07">
      <path d={IND_ARCH}/><path d={IND_BODY}/><path d={IND_ARMS}/><path d={IND_LEGS}/>
    </g>
    <g stroke="var(--vs)" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="0.05 3.15" strokeDashoffset="2.13">
      <path d={IND_ARCH}/><path d={IND_BODY}/><path d={IND_ARMS}/><path d={IND_LEGS}/>
    </g>
  </svg>
);
const IndaloAcuarelaMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="var(--vm2)" opacity="0.22"/>
    <g stroke="var(--vm2)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.6">
      <path d="M4.7 13.3C4.9 6 19.7 5.2 19.4 12.8"/>
      <path d="M11.85 6.6V14.7"/>
      <path d="M12.1 11 4.4 13.4M11.9 10.9 19.7 12.7"/>
      <path d="M11.85 14.7l-2.3 4.1M12 14.7l4.3 5.4"/>
    </g>
    <g stroke="var(--vm2)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.9">
      <path d="M4.3 12.8C4.6 5.3 19.3 5.9 19.6 13.2"/>
      <path d="M12.15 7V14.5"/>
      <path d="M11.9 11.1 4.6 12.7M12.05 11 19.4 13.3"/>
      <path d="M11.9 14.5l-2 4M12.1 14.5l4.5 5.2"/>
    </g>
  </svg>
);
const IndaloAzulejoMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="22" height="22" rx="3" fill="#EFF6F8" opacity="0.18"/>
    <rect x="1.5" y="1.5" width="21" height="21" rx="1" fill="none" stroke="#5B9BC4" strokeWidth="0.4" opacity="0.4"/>
    <g stroke="#5B9BC4" strokeWidth="2.1" strokeLinecap="butt" strokeDasharray="0.9 0.55">
      <path d={IND3_HEAD}/><path d={IND3_ARCH}/><path d={IND3_BODY}/><path d={IND3_ARMS}/><path d={IND3_LEGS}/>
    </g>
    <g stroke="#F0CE7A" strokeWidth="0.75" strokeLinecap="butt" strokeDasharray="0.9 0.55" strokeDashoffset="0.7">
      <path d={IND3_HEAD}/><path d={IND3_ARCH}/><path d={IND3_BODY}/><path d={IND3_ARMS}/><path d={IND3_LEGS}/>
    </g>
  </svg>
);
const IndaloForjaMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="22" height="22" rx="3" fill="#C9C2B4" opacity="0.24"/>
    <g stroke="#3A3A3A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={IND4_LOOP}/>
      <path d={IND4_TORSO}/><path d={IND4_ARM_UP}/><path d={IND4_ARM_DN}/>
      <path d={IND4_LEG_BACK}/><path d={IND4_LEG_FWD}/>
    </g>
    <g fill="#3A3A3A">
      <circle cx="11.3" cy="15" r="0.55"/>
      <circle cx="13" cy="6.8" r="0.5"/>
      <circle cx="18.9" cy="7.7" r="0.5"/>
      <circle cx="6.2" cy="21" r="0.5"/>
      <circle cx="16.4" cy="17.7" r="0.5"/>
    </g>
  </svg>
);
const IndaloNeonMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10.5" fill="#1a0f1e"/>
    <g stroke="#3AAABB" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.35">
      <path d={IND_ARCH}/><path d={IND_BODY}/><path d={IND_ARMS}/><path d={IND_LEGS}/>
    </g>
    <g stroke="#7FE0EC" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={IND_ARCH}/><path d={IND_BODY}/><path d={IND_ARMS}/><path d={IND_LEGS}/>
    </g>
  </svg>
);
const IndaloBordadoMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="22" height="22" rx="2" fill="#E0DDD7" opacity="0.14"/>
    <g stroke="#B86A3C" strokeWidth="1.4" strokeLinecap="butt" strokeDasharray="0.7 0.5">
      <path d={IND_ARCH}/><path d={IND_BODY}/><path d={IND_ARMS}/><path d={IND_LEGS}/>
    </g>
    <g stroke="#8A4A24" strokeWidth="0.5" strokeLinecap="butt" strokeDasharray="0.35 0.85" strokeDashoffset="0.2">
      <path d={IND_ARCH}/><path d={IND_BODY}/><path d={IND_ARMS}/><path d={IND_LEGS}/>
    </g>
  </svg>
);
const IndaloJoyaMark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10.5" fill="#1a0f1e"/>
    <circle cx="12" cy="12" r="9.2" fill="none" stroke="#F0CE7A" strokeWidth="0.25" opacity="0.5"/>
    <g stroke="#F0CE7A" strokeWidth="0.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 11.5C6.5 6.5 17.5 6.5 17.5 11.5"/>
      <path d="M12 8V14.5"/>
      <path d="M12 10.8 6.5 11.5M12 10.8 17.5 11.5"/>
      <path d="M12 14.5 9.8 19M12 14.5 14.2 19"/>
    </g>
    <g fill="#F0CE7A">
      <circle cx="12" cy="8" r="0.5"/>
      <circle cx="6.5" cy="11.5" r="0.5"/>
      <circle cx="17.5" cy="11.5" r="0.5"/>
      <circle cx="9.8" cy="19" r="0.45"/>
      <circle cx="14.2" cy="19" r="0.45"/>
    </g>
  </svg>
);
const INDALO_STYLES = [
  { id: 'rupestre',  Mark: IndaloRupestreMark,  es: 'Rupestre',   en: 'Cave art' },
  { id: 'clasico',   Mark: IndaloClassicMark,   es: 'Trazo clásico', en: 'Classic line' },
  { id: 'grabado',   Mark: IndaloGrabadoMark,   es: 'Grabado',    en: 'Block print' },
  { id: 'trencadis', Mark: IndaloTrencadisMark, es: 'Trencadís',  en: 'Broken-tile mosaic' },
  { id: 'acuarela',  Mark: IndaloAcuarelaMark,  es: 'Acuarela',   en: 'Watercolour' },
  { id: 'azulejo',   Mark: IndaloAzulejoMark,   es: 'Azulejo',    en: 'Ceramic tile' },
  { id: 'forja',     Mark: IndaloForjaMark,     es: 'Forja',      en: 'Wrought iron' },
  { id: 'neon',      Mark: IndaloNeonMark,      es: 'Neón',       en: 'Neon' },
  { id: 'bordado',   Mark: IndaloBordadoMark,   es: 'Bordado',    en: 'Embroidery' },
  { id: 'joya',      Mark: IndaloJoyaMark,      es: 'Joyería',    en: 'Jewellery' },
];
const IndaloGallery = ({ lang }) => (
  <div className="footer-indalo-gallery">
    <span className="fig-eyebrow">
      {lang === 'es' ? 'El Indalo, nuestro amuleto' : 'The Indalo, our charm'}
    </span>
    <p className="fig-intro">
      {lang === 'es'
        ? 'El mismo trazo, dibujado de diez maneras. Obra original de Hestía: nada tomado de otro sitio.'
        : 'The same figure, drawn ten ways. Original Hestía artwork: nothing borrowed from anywhere else.'}
    </p>
    <div className="fig-marquee" role="list" aria-label={lang === 'es' ? 'Variaciones del Indalo' : 'Indalo variations'}>
      <div className="fig-marquee-track">
        {[...INDALO_STYLES, ...INDALO_STYLES].map((s, i) => (
          <div className="fig-card" key={s.id + i} role="listitem" aria-hidden={i >= INDALO_STYLES.length}>
            <div className="fig-mark"><s.Mark/></div>
            <span className="fig-label">{lang === 'es' ? s.es : s.en}</span>
          </div>
        ))}
      </div>
    </div>
    <span className="fig-credit">Hestía Your Home</span>
  </div>
);

const Footer = ({ lang }) => {
  const t = COPY[lang];
  const ftVid = React.useRef(null);
  React.useEffect(() => {
    const v = ftVid.current;
    if (!v) return;
    const tryPlay = () => { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    // No lo cargamos al montar (footer va bajo el fondo): solo cuando entra en
    // viewport, para no competir con el vídeo del hero en la carga inicial.
    let io;
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) tryPlay(); }); }, { threshold: 0.01 });
      io.observe(v);
    } else {
      tryPlay();
    }
    const onVis = () => { if (!document.hidden) tryPlay(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); if (io) io.disconnect(); };
  }, []);
  return (
    <footer className="on-dark">
      <video ref={ftVid} className="footer-bg-video" muted loop playsInline preload="none" poster="assets/footer-bg-poster-hestia.jpg" aria-hidden="true">
        <source src="assets/footer-bg-hestia.mp4" type="video/mp4"/>
      </video>
      <div className="footer-bg-wash" aria-hidden="true"/>
      <IndaloWatermark className="footer-indalo-wm" />
      <div className="footer-grid">
        <div className="col footer-brand">
          <span className="hl-stack">
            <img decoding="async" src="assets/logo-teal-transparent.png" alt="Hestía" className="hestia-logo hl hl-1" loading="lazy" width="600" height="600"/>
            <img decoding="async" src="assets/logo-blanco-160.png" alt="" className="hestia-logo hl hl-2" loading="lazy" width="160" height="160"/>
            <img decoding="async" src="assets/logo-thalassa-160.png" alt="" className="hestia-logo hl hl-3" loading="lazy" width="160" height="160"/>
            <img decoding="async" src="assets/logo-salinas-160.png" alt="" className="hestia-logo hl hl-4" loading="lazy" width="160" height="160"/>
            <img decoding="async" src="assets/logo-mar-160.png" alt="" className="hestia-logo hl hl-5" loading="lazy" width="160" height="160"/>
          </span>
          <div className="wordmark" style={{fontSize: 13, marginBottom: 4}}>HESTÍA</div>
          <div className="your-home" style={{fontSize: 11, marginBottom: 16}}>your home!</div>
          <div className="tagline">
            {lang === 'es'
              ? '« Tu hogar lejos de tu casa. »'
              : '« Your home away from home. »'}
          </div>
          <div className="addr">
            Calle Islas Canarias 7<br/>
            04621 Vera Playa, Almería<br/>
            España
          </div>
          <div className="footer-social">
            <a href="https://www.facebook.com/hestiayourhome" target="_blank" rel="noopener" aria-label="Facebook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
              </svg>
            </a>
            <a href="https://www.instagram.com/hestiayourhome" target="_blank" rel="noopener" aria-label="Instagram">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
              </svg>
            </a>
          </div>
          <div className="footer-social-cta">
            {lang === 'es'
              ? 'Ven a Hestía. Síguenos en redes.'
              : 'Come to Hestía. Follow us.'}
          </div>
          <div className="footer-amuleto">
            <IndaloShape className="indalo-seal" width="26" height="26" />
            <span>
              {lang === 'es'
                ? 'Hestía, tu amuleto de hogar en Vera Playa.'
                : 'Hestía, your home charm in Vera Playa.'}
            </span>
          </div>
        </div>
        <div className="col">
          <h3>{t.footer_apts}</h3>
          <ul>
            <li><a href="mar.html"><span className="apt-dot" data-apt="vm" aria-hidden="true"/>Hestía Mar</a></li>
            <li><a href="thalassa.html"><span className="apt-dot" data-apt="vt" aria-hidden="true"/>Hestía Thalassa</a></li>
            <li><a href="salinas.html"><span className="apt-dot" data-apt="vs" aria-hidden="true"/>Hestía Salinas</a></li>
            <li><a href="reservas.html">{t.cta_nav}</a></li>
            <li><a href="estancias-largas.html">{t.nav[9]}</a></li>
            <li><a href="empresas.html">{lang === 'es' ? 'Para empresas' : 'For business'}</a></li>
            <li><a href={lang === 'es' ? '/vera-playa/apartamentos-con-mascotas/' : '/vera-playa/en/pet-friendly-apartments/'}>{lang === 'es' ? 'Con mascotas' : 'Pet-friendly'}</a></li>
            <li><a href={lang === 'es' ? '/vera-playa/apartamentos-cerca-de-la-playa/' : '/vera-playa/en/apartments-near-the-beach/'}>{lang === 'es' ? 'Cerca de la playa' : 'Near the beach'}</a></li>
            <li><a href={lang === 'es' ? '/vera-playa/apartamentos-con-piscina/' : '/vera-playa/en/apartments-with-pool/'}>{lang === 'es' ? 'Con piscina' : 'With a pool'}</a></li>
            <li><a href={lang === 'es' ? '/vera-playa/invierno-en-vera-playa/' : '/vera-playa/en/winter-in-vera-playa/'}>{lang === 'es' ? 'Invierno en Vera Playa' : 'Winter in Vera Playa'}</a></li>
            <li><a href={lang === 'es' ? '/vera-playa/apartamentos-para-familias/' : '/vera-playa/en/family-apartments/'}>{lang === 'es' ? 'Para familias' : 'For families'}</a></li>
            <li><a href={lang === 'es' ? '/vera-playa/apartamentos-con-padel-y-tenis/' : '/vera-playa/en/apartments-with-padel-and-tennis/'}>{lang === 'es' ? 'Con pádel y tenis' : 'With padel and tennis'}</a></li>
            <li><a href={lang === 'es' ? '/vera-playa/teletrabajo-en-vera-playa/' : '/vera-playa/en/remote-work-in-vera-playa/'}>{lang === 'es' ? 'Teletrabajo' : 'Remote work'}</a></li>
            <li><a href={lang === 'es' ? '/vera-playa/vera-playa-en-primavera-y-otono/' : '/vera-playa/en/vera-playa-in-spring-and-autumn/'}>{lang === 'es' ? 'Primavera y otoño' : 'Spring and autumn'}</a></li>
          </ul>
        </div>
        <div className="col">
          <h3>{t.footer_hestia}</h3>
          <ul>
            <li><a href="nosotros.html">{t.nav[4]}</a></li>
            <li><a href="opiniones.html">{t.nav[5]}</a></li>
            <li><a href="noticias.html">{t.nav[7]}</a></li>
            <li><a href={lang === 'es' ? '/guia-vera/' : '/guia-vera/en/'}>{lang === 'es' ? 'Extracto Guía' : 'Guide extract'}</a></li>
          </ul>
        </div>
        <div className="col">
          <h3>{t.footer_legal}</h3>
          <ul>
            <li><a href="privacidad.html">{lang === 'es' ? 'Privacidad' : 'Privacy'}</a></li>
            <li><a href="cookies.html">Cookies</a></li>
            <li><a href="mapa.html">{lang === 'es' ? 'Mapa web' : 'Site map'}</a></li>
            <li>
              <button
                type="button"
                className="footer-linklike"
                onClick={() => window.dispatchEvent(new Event('hestia:cookies-reopen'))}
              >
                {lang === 'es' ? 'Revisar consentimiento' : 'Review consent'}
              </button>
            </li>
          </ul>
        </div>
        <div className="col">
          <h3>{t.footer_contacto}</h3>
          <ul>
            <li><a href="contacto.html">{t.nav[6]}</a></li>
            <li><a href="https://wa.me/34620316370">Alex · WhatsApp</a></li>
            <li><a href="https://wa.me/34654138251">Fran · WhatsApp</a></li>
            <li><a href="mailto:info@hestiayourhome.com">info@hestiayourhome.com</a></li>
          </ul>
        </div>
      </div>
      <IndaloGallery lang={lang} />
      <FooterNewsletter lang={lang} />
      <div className="footer-bottom">
        <div>© {new Date().getFullYear()} HESTÍA YOUR HOME · Alex Berruezo & Fran Moral</div>
        <div className="licences">VFT/AL/01580 · VFT/AL/05535 · VFT/AL/07056</div>
        <a className="footer-owner-link" href="p-edit.html">
          {lang === 'es' ? 'Acceso propietarios' : 'Owner access'}
        </a>
      </div>
    </footer>
  );
};

const FooterNewsletter = ({ lang }) => {
  const [email, setEmail] = React.useState('');
  const [state, setState] = React.useState('idle');
  const [err, setErr] = React.useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const raw = email.trim();
    if (!raw.includes('@') || !raw.includes('.')) {
      setErr(lang === 'es' ? 'Escribe un email válido, como tu@email.com.' : 'Enter a valid email, like your@email.com.');
      return;
    }
    setErr(null);
    setState('sending');
    try {
      const fd = new FormData();
      fd.append('access_key', '95a86784-6d6a-496f-9830-15759c0a3cff');
      fd.append('subject', `Hestía · Newsletter · ${raw}`);
      fd.append('from_name', raw);
      fd.append('email', raw);
      fd.append('message', `Nueva suscripción al newsletter.\nEmail: ${raw}`);
      await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd });
      setState('sent');
    } catch (_) {
      setState('idle');
    }
  };

  return (
    <div className="footer-newsletter" aria-live="polite">
      <span className="footer-nl-label eyebrow">
        {lang === 'es' ? 'Ofertas directas · sin intermediarios' : 'Direct offers · no middleman'}
      </span>
      {state === 'sent' ? (
        <p className="footer-nl-ok">
          {lang === 'es' ? 'Te avisamos. Gracias.' : 'You\'re on the list. Thanks.'}
        </p>
      ) : (
        <form className="footer-nl-form" onSubmit={handleSubmit} noValidate>
          <input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            className="footer-nl-input"
            placeholder={lang === 'es' ? 'tu@email.com' : 'your@email.com'}
            value={email}
            onChange={e => { setEmail(e.target.value); if (err) setErr(null); }}
            required
            maxLength={120}
            aria-label={lang === 'es' ? 'Email para newsletter' : 'Newsletter email'}
            aria-invalid={err ? true : undefined}
            spellCheck={false}
          />
          <button type="submit" className="footer-nl-btn" disabled={state === 'sending'}>
            {state === 'sending' ? (lang === 'es' ? 'Enviando…' : 'Sending…') : (lang === 'es' ? 'Suscribir' : 'Subscribe')}
          </button>
        </form>
      )}
      {err && <p className="footer-nl-err" role="alert">{err}</p>}
    </div>
  );
};

Object.assign(window, { Topbar, Header, FloatingChat, Cookies, Footer, MobileTabBar });
