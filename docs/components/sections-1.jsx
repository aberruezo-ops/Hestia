// ================================================================
// HESTÍA, Secciones de la home
// ================================================================

// --- HERO · galería rotatoria de vídeos de fondo ----------------
// Cada visita a la home elige un vídeo al azar de esta lista. La
// clase `mood-*` modula el "velo" (gradientes de .hero::before) para
// que combine con la luz del clip. Para añadir uno nuevo basta con:
//   1. Subir el .mp4 a docs/assets/
//   2. Añadir aquí un objeto { src, poster, mood, alt } (+ pos opcional:
//      object-position del recorte, p. ej. 'center 15%' en clips verticales)
//      · mood ∈ 'violet' | 'teal' | 'warm' | 'night'
//       : violet: velo morado (atmósfera nocturna, marina suave)
//       : teal:   azul mediterráneo (día, agua clara)
//       : warm:   bermellón cálido (atardecer, dorado)
//       : night:  azul profundo (noche cerrada, estrellas)
// Para crear un mood nuevo: añade ::before override en styles.css.
// Todos llevan el look Hestía (sufijo -hestia: saturación contenida, baño
// berenjena/crema, negros mate, grano y viñeta); los originales se conservan.
// Los .mp4 viven en docs/assets/Videoshome/ y todos vienen procesados
// con grading + sharpening y loop circular (xfade end→start) para que
// el bucle sea imperceptible.
// VIDEO_V se añade como query string al src para cache-bust cuando
// re-grading o re-encode: bump cuando cambies los .mp4.
const VIDEO_V = '2026-06-20';
const HERO_VIDEOS = [
  { src: 'assets/Videoshome/hero-playa-almeria-hestia.mp4',
    poster: 'assets/hero-poster-playa-almeria-hestia.jpg',
    mood: 'violet',
    alt: 'Costa aérea · turquesa' },
  { src: 'assets/Videoshome/hero-cabo-gata-mediodia-hestia.mp4',
    poster: 'assets/hero-poster-cabo-gata-mediodia-hestia.jpg',
    mood: 'teal',
    alt: 'Cabo de Gata · mediodía' },
  { src: 'assets/Videoshome/hero-atardecer-aereo-hestia.mp4',
    poster: 'assets/hero-poster-atardecer-aereo-hestia.jpg',
    mood: 'warm',
    alt: 'Atardecer aéreo sobre la playa' },
  { src: 'assets/Videoshome/hero-cala-rocosa-hestia.mp4',
    poster: 'assets/hero-poster-cala-rocosa-hestia.jpg',
    mood: 'night',
    alt: 'Cala rocosa con agua cristalina · cenital' },
  { src: 'assets/Videoshome/hero-playa-aerea-hestia.mp4',
    poster: 'assets/hero-poster-playa-aerea-hestia.jpg',
    mood: 'teal',
    alt: 'Playa aérea · arena dorada y agua turquesa' },
  { src: 'assets/Videoshome/hero-atardecer-cielo.mp4',
    poster: 'assets/hero-poster-atardecer-cielo.jpg',
    mood: 'warm',
    alt: 'Atardecer sobre el mar · cielo encendido y espuma' },
  { src: 'assets/Videoshome/hero-olas-acantilado-hestia.mp4',
    poster: 'assets/hero-poster-olas-acantilado-hestia.jpg',
    mood: 'night',
    alt: 'Olas rompiendo en acantilado rocoso' },
  { src: 'assets/Videoshome/hero-cala-aerea-hestia.mp4',
    poster: 'assets/hero-poster-cala-aerea-hestia.jpg',
    mood: 'teal',
    alt: 'Cala aérea · arena dorada y agua azul intenso' },
  { src: 'assets/Videoshome/hero-rompeolas-hestia.mp4',
    poster: 'assets/hero-poster-rompeolas-hestia.jpg',
    mood: 'night',
    alt: 'Olas rompiendo en el rompeolas · espuma y mar abierto' },
  { src: 'assets/Videoshome/hero-atardecer-orilla-hestia.mp4',
    poster: 'assets/hero-poster-atardecer-orilla-hestia.jpg',
    mood: 'warm',
    alt: 'Atardecer en la orilla · olas y reflejo dorado en la arena' },
  { src: 'assets/Videoshome/hero-atardecer-morado-hestia.mp4',
    poster: 'assets/hero-poster-atardecer-morado-hestia.jpg',
    mood: 'violet',
    // Vertical: en escritorio el recorte centrado dejaba el sol fuera de cuadro.
    pos: 'center 8%',
    alt: 'Atardecer morado en la orilla · espuma y reflejo del sol' },
  // Para añadir un vídeo: súbelo a docs/assets/Videoshome/ y añade
  // una entrada con la misma forma. El poster es un fotograma propio del
  // clip (ver docs/assets/hero-poster-*.jpg), nunca el genérico de otro
  // vídeo: si no coincide con el contenido, se nota un salto al cargar.
  // Para hacerlo circular, procesa con ffmpeg crossfade end→start (ver
  // scripts/build-pdf.mjs para el comando exacto que usamos).
  // Moods: violet | teal | warm | night.
];

const HERO_MOODS_FASE = { alba: ['violet'], dia: ['teal'], ocaso: ['warm', 'violet'], noche: ['night'] };

// Reparte un texto en <span> por palabra, con --word-index para el stagger
// en cascada (ver .word-reveal en styles.css). Preserva los espacios como
// nodos de texto sueltos, no como parte del span, para que la selección y
// el lector de pantalla lean la frase normal (el <span> padre lleva
// aria-label con el texto completo y cada palabra queda aria-hidden).
const wordSpans = (text, startIndex) => {
  const parts = text.split(/(\s+)/);
  let i = startIndex;
  return parts.map((part, pi) => {
    if (!part.trim()) return part;
    const idx = i++;
    return <span key={pi} className="word-reveal__word" style={{ '--word-index': idx }} aria-hidden="true">{part}</span>;
  });
};
const WordReveal = ({ lines, reducedMotion, as: Tag = 'h1', className = '' }) => {
  const ref = React.useRef(null);
  const label = lines.map(l => (typeof l === 'string' ? l : l.text)).join(' ');
  React.useEffect(() => {
    if (reducedMotion || !ref.current) return;
    const raf = requestAnimationFrame(() => ref.current && ref.current.classList.add('is-visible'));
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);
  let idx = 0;
  const rendered = lines.map((line, li) => {
    const text = typeof line === 'string' ? line : line.text;
    const lineClass = typeof line === 'string' ? undefined : line.className;
    // asWord: la línea entera es UN solo nodo de texto, no palabra a palabra.
    // Necesario para .it (shimmer con -webkit-background-clip: text): ese
    // recorte exige que el propio elemento tenga el texto en directo, no en
    // spans hijos, o el degradado no tiene nada que recortar y el texto
    // hereda -webkit-text-fill-color: transparent sin su propio fondo.
    let content;
    if (typeof line === 'object' && line.asWord) {
      content = (
        <span className={`word-reveal__word${lineClass ? ' ' + lineClass : ''}`} style={{ '--word-index': idx }} aria-hidden="true">
          {text}
        </span>
      );
      idx += 1;
    } else {
      const spans = wordSpans(text, idx);
      idx += text.split(/\s+/).filter(Boolean).length;
      content = lineClass ? <span className={lineClass}>{spans}</span> : spans;
    }
    return <React.Fragment key={li}>{li > 0 && <br/>}{content}</React.Fragment>;
  });
  return (
    <Tag ref={ref} className={`word-reveal ${className}${reducedMotion ? ' is-visible' : ''}`} aria-label={label}>
      {rendered}
    </Tag>
  );
};

// --- HERO cinematográfico ---
// Luces cálidas de Navidad en el borde superior del hero, solo del 1 de diciembre al 7 de enero.
// Decoración pura: sin texto, quieta con prefers-reduced-motion. ?navidad=1 / ?navidad=0 fuerza o quita.
function _isNavidad() {
  const q = new URLSearchParams(window.location.search).get('navidad');
  if (q === '1') return true;
  if (q === '0') return false;
  const d = new Date();
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7);
}
function NavidadLuces() {
  if (!_isNavidad()) return null;
  return (
    <div className="navidad-luces" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => <span key={i} className="nl-arco"><i/><i/><i/></span>)}
    </div>
  );
}

const Hero = ({ lang, onScrollDown }) => {
  const t = COPY[lang];
  const bgVideoRef = React.useRef(null);

  // Mini-buscador del hero: dos campos de fecha que llevan a /reservas.
  // Por defecto entrada = mañana, salida = +1 semana; al cambiar la entrada,
  // la salida salta a +1 semana.
  const _heroAdd = (ds, n) => {
    const d = new Date(ds + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const heroToday    = new Date().toISOString().slice(0, 10);
  const heroTomorrow = _heroAdd(heroToday, 1);
  const [hcIn,  setHcIn ] = React.useState(heroTomorrow);
  const [hcOut, setHcOut] = React.useState(_heroAdd(heroTomorrow, 7));
  // El buscador de HomeSearch, más abajo en esta misma página, arrancaba
  // siempre vacío aunque el visitante ya hubiera elegido fechas aquí en
  // el hero: parecía un selector roto o un segundo paso desconectado.
  // Arrancan con el mismo valor por defecto (sin necesitar sincronizarse:
  // los dos calculan tomorrow/+7 igual) y, si el visitante cambia las
  // fechas del hero, este evento avisa a HomeSearch para que las iguale.
  React.useEffect(() => {
    window.dispatchEvent(new CustomEvent('hestia:hero-dates', { detail: { checkin: hcIn, checkout: hcOut } }));
  }, [hcIn, hcOut]);
  // Antes, un rango inválido hacía que el formulario no hiciera nada al
  // pulsar el botón, sin ningún aviso: el usuario no podía saber si había
  // funcionado, fallado o estaba cargando. El date input ya limita el
  // mínimo de salida vía `min`, pero sigue siendo posible teclear una
  // fecha inválida a mano en algunos navegadores/SO, así que se avisa.
  const [hcError, setHcError] = React.useState(false);
  const goReservas = (e) => {
    e.preventDefault();
    if (!hcIn || !hcOut || hcOut <= hcIn) { setHcError(true); return; }
    setHcError(false);
    // Sin apartamento (cualquier Hestía) y 4 huéspedes por defecto: /reservas
    // mostrará la disponibilidad de los 3 Hestías para esas fechas + opciones.
    const p = new URLSearchParams({ checkin: hcIn, checkout: hcOut, guests: '4' });
    window.location.href = (window.__hestiaHref || String)('reservas.html?' + p.toString());
  };

  // Playlist aleatoria: mezcla Fisher-Yates una vez por sesión (useMemo
  // se ejecuta solo en el montaje, es decir, una vez por carga de página).
  // El orden cambia en cada sesión sin necesidad de sessionStorage.
  // Cada clip lleva su mood; la fase del sol en Vera (vera-sol.js) decide cuáles
  // se muestran: alba violeta, día turquesa, ocaso cálido y noche azul profundo.
  const { st: sol } = useVeraSol();
  const fase = sol ? sol.fase : 'dia';
  const playlist = React.useMemo(() => {
    const moods = HERO_MOODS_FASE[fase];
    const base = HERO_VIDEOS.filter(v => moods.includes(v.mood));
    const a = base.length ? [...base] : [...HERO_VIDEOS];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }, [fase]);
  const [vidIdx, setVidIdx] = React.useState(0);
  React.useEffect(() => { setVidIdx(0); }, [fase]);
  // Móvil o ahorro de datos: versión de 540 p (de 1 a 2 MB en vez de 3 a 5 MB).
  const narrow = React.useMemo(() => !!((window.matchMedia && window.matchMedia('(max-width: 768px)').matches) || (navigator.connection && navigator.connection.saveData)), []);
  const pick = playlist[vidIdx];

  // prefers-reduced-motion: se queda con el poster fijo, sin autoplay ni reintentos.
  const prefersReducedMotion = React.useMemo(
    () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);

  // Arranca reproducción al montar y al cambiar de clip (key remonta el <video>)
  React.useEffect(() => {
    if (prefersReducedMotion) return;
    const el = bgVideoRef.current;
    if (el) { el.muted = true; el.play().catch(() => {}); }
  }, [vidIdx, prefersReducedMotion]);

  // Reanuda el vídeo al volver a la pestaña/app. En iOS, volver de otra app no
  // cuenta como gesto y play() puede rechazarse, dejando el vídeo congelado; en ese
  // caso reanudamos al primer toque. También escuchamos pageshow (bfcache de Safari).
  React.useEffect(() => {
    if (prefersReducedMotion) return;
    let armed = false;
    const evs = ['pointerdown', 'touchstart', 'click', 'keydown'];
    const cleanup = () => evs.forEach(ev => window.removeEventListener(ev, onGesture, true));
    const onGesture = () => { armed = false; cleanup(); resume(); };
    const resume = () => {
      const el = bgVideoRef.current;
      if (!el) return;
      el.muted = true;
      const p = el.play();
      if (p && p.catch) p.catch(() => {
        if (armed) return;
        armed = true;
        evs.forEach(ev => window.addEventListener(ev, onGesture, { once: true, capture: true, passive: true }));
      });
    };
    const onVisible = () => { if (!document.hidden) resume(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', resume);
    window.addEventListener('focus', resume);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', resume);
      window.removeEventListener('focus', resume);
      cleanup();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="top"
      className={`hero on-dark mood-${pick.mood}`}
      data-screen-label="01 Hero"
      data-hero-video={pick.src}
    >
      {/* Vídeo de fondo: playlist aleatoria, avanza al siguiente al terminar.
          Con prefers-reduced-motion, se queda fijo en el poster (sin autoplay). */}
      <video
        ref={bgVideoRef}
        className="hero-bg-video"
        autoPlay={!prefersReducedMotion} muted playsInline
        preload="metadata"
        poster={pick.poster}
        aria-label={pick.alt}
        key={pick.src}
        style={pick.pos ? { objectPosition: pick.pos } : undefined}
        onEnded={() => setVidIdx(i => (i + 1) % playlist.length)}
      >
        <source src={`${narrow ? pick.src.replace('.mp4', '-m.mp4') : pick.src}?v=${VIDEO_V}`} type="video/mp4"/>
      </video>
      <div className="hero-sol-sky" aria-hidden="true"/>
      <NavidadLuces/>
      <div className="hero-sol-wrap"><SolChip lang={lang} /></div>
      <div className="hero-content">
        <WordReveal
          as="h1"
          className="hero-title"
          reducedMotion={prefersReducedMotion}
          lines={[t.hero_title_1, { text: t.hero_title_2, className: 'it', asWord: true }]}
        />
        <div className="hero-sub">{t.hero_sub}</div>
        <form className="hero-availform" onSubmit={goReservas} noValidate>
          <div className="hero-af-field">
            <label htmlFor="hero-cin">{lang === 'es' ? 'Entrada' : 'Check-in'}</label>
            <input id="hero-cin" type="date" value={hcIn} min={heroTomorrow} required
              aria-invalid={hcError} aria-describedby={hcError ? 'hero-af-error' : undefined}
              onChange={e => { setHcIn(e.target.value); setHcError(false); if (e.target.value) setHcOut(_heroAdd(e.target.value, 7)); }} />
          </div>
          <div className="hero-af-field">
            <label htmlFor="hero-cout">{lang === 'es' ? 'Salida' : 'Check-out'}</label>
            <input id="hero-cout" type="date" value={hcOut} min={_heroAdd(hcIn || heroTomorrow, 1)} required
              aria-invalid={hcError} aria-describedby={hcError ? 'hero-af-error' : undefined}
              onChange={e => { setHcOut(e.target.value); setHcError(false); }} />
          </div>
          <button type="submit" className="btn btn-primary hero-af-btn">
            {lang === 'es' ? 'Comprobar disponibilidad' : 'Check availability'} <span className="arrow">→</span>
          </button>
          {hcError && (
            <p id="hero-af-error" className="hero-af-error" role="alert">
              {lang === 'es'
                ? 'La fecha de salida debe ser posterior a la de entrada.'
                : 'Check-out must be after check-in.'}
            </p>
          )}
        </form>
        {/* Miniaturas de apartamento, justo debajo del buscador de fechas:
            única vía secundaria (el buscador es la acción principal del
            hero, sin un botón "Descubre cada Hestía" compitiendo con ella). */}
        <div className="hero-discover-group">
          <nav className="hero-apts-quick" aria-label={lang === 'es' ? 'Ir directamente a un apartamento' : 'Jump to an apartment'}>
            {APARTMENTS.map(a => (
              <a key={a.id} href={`${a.slug}.html`} className={`haq-item ${a.id}`}>
                <span className="haq-thumb">
                  <picture>
                    <source srcSet={a.img.replace(/^assets\//, 'assets/thumb/').replace(/\.(jpg|jpeg|png)$/i, '.webp')} type="image/webp"/>
                    <img decoding="async" loading="lazy" src={a.img} alt="" width="72" height="72"/>
                  </picture>
                </span>
                <span className="haq-label">{a.name.replace('Hestía ', '')}</span>
                <span className="haq-rating"><HiIcon name="star-fill" size={10} className="haq-rating-star" /> {a.rating}</span>
              </a>
            ))}
          </nav>
        </div>
        {/* La valoración de cada Hestía ya va en su miniatura de arriba
            (nombre + ★): aquí solo la línea agregada, sin repetir nombres,
            para no duplicar información y ahorrar espacio en móvil. */}
        <p className="hero-proof-platform-solo">
          {lang === 'es' ? 'Media en Booking · Airbnb · web, +630 familias desde 2016' : 'Average across Booking · Airbnb · site, 630+ families since 2016'}
        </p>
        {(() => {
          const prices = typeof HESTIA_PRICES !== 'undefined' ? HESTIA_PRICES : null;
          if (!prices) return null;
          const mins = ['vm','vt','vs'].map(id => {
            const tbl = prices[id]; if (!tbl) return null;
            return Math.min(...tbl.base.slice(1));
          }).filter(Boolean);
          if (!mins.length) return null;
          const from = Math.min(...mins);
          return (
            <div className="hero-price-line">
              {lang === 'es'
                ? <><span className="hpl-from">desde </span><strong className="hpl-price">{from}€</strong><span className="hpl-per">/noche · precio directo</span></>
                : <><span className="hpl-from">from </span><strong className="hpl-price">{from}€</strong><span className="hpl-per">/night · direct price</span></>}
            </div>
          );
        })()}
      </div>
      <div className="hero-meta">
        <span className="hero-meta-coords">37°11′N · 1°50′W</span>
        <div className="hero-meta-facts">
          <span>Alt. 5 m</span>
          <span className="hm-dot" aria-hidden="true">·</span>
          <span>{lang === 'es' ? '320+ días de sol' : '320+ sunny days'}</span>
          <span className="hm-dot" aria-hidden="true">·</span>
          <span>Mar Mediterráneo</span>
        </div>
        <span className="hide-mobile hero-meta-province">Almería · Andalucía</span>
      </div>
    </section>
  );
};

// --- APARTAMENTOS (scroll horizontal) ---
const APARTMENTS = [
  { id: 'vm', num: '01', name: 'Hestía Mar',      slug: 'mar',      license: 'VFT/AL/01580', concept: 'apt_01_concept',
    img: 'assets/apt-vm-gallery-26.jpg', imgW: 1280, imgH: 1600, rating: null },
  { id: 'vt', num: '02', name: 'Hestía Thalassa', slug: 'thalassa', license: 'VFT/AL/05535', concept: 'apt_02_concept',
    img: 'assets/apt-vt-gallery-33.jpg', imgW: 1280, imgH: 1600, rating: null },
  { id: 'vs', num: '03', name: 'Hestía Salinas',  slug: 'salinas',  license: 'VFT/AL/07056', concept: 'apt_03_concept',
    img: 'assets/apt-vs-gallery-33.jpg', imgW: 1280, imgH: 1600, rating: null },
];
// Nota de cada Hestía: fuente única (ratingScore/fmtRating, shared.jsx),
// 'global' porque es la cifra que se presenta como LA nota de ese Hestía,
// igual que en el TrustStrip de su propia página, para que nunca se
// desincronicen. Se recalcula aquí, una vez, en vez de hardcodear un número
// que haya que acordarse de actualizar a mano.
(() => {
  const all = (window.REVIEWS && Array.isArray(window.REVIEWS.items)) ? window.REVIEWS.items : [];
  APARTMENTS.forEach(a => {
    const own = all.filter(r => r.status === 'published' && (r.apt === a.id || r.apt === 'all') && typeof r.rating === 'number');
    a.rating = fmtRating(ratingScore(own, 'global'));
  });
})();

// Fotos de cada tarjeta de la portada. La primera es siempre el dormitorio
// principal, la foto que identifica a cada Hestía; luego terraza, salón y piscina.
const APT_SHOWCASE = {
  vm: ['apt-vm-gallery-26', 'apt-vm-gallery-14', 'apt-vm-gallery-1', 'apt-vm-gallery-4', 'apt-vm-gallery-9'],
  vt: ['apt-vt-gallery-33', 'apt-vt-gallery-34', 'apt-vt-gallery-01', 'apt-vt-gallery-17', 'apt-vt-gallery-30'],
  vs: ['apt-vs-gallery-33', 'apt-vs-gallery-20', 'apt-vs-gallery-4', 'apt-vs-gallery-32', 'apt-vs-gallery-13'],
};
// Vista previa de la terraza de cada Hestía pasando de día a noche (recreación, 5 s).
const APT_PREVIEW = { vm: 'assets/preview/vm.mp4', vt: 'assets/preview/vt.mp4', vs: 'assets/preview/vs.mp4' };
// Las tres fotos del dormitorio principal se encuadran distinto. Zoom (s) y
// desplazamiento (% del lado de la tarjeta) por foto para que, juntas, tengan
// la parte alta de las lámparas y el borde de los cojines a la misma altura.
const APT_COVER_FIT = {
  vm: { s: 1.124,  x: -6.2,  y: -4.2 },
  vt: { s: 1.0741, x: -3.7,  y: -2.24 },
  vs: { s: 1.0545, x: -2.73, y: -3.36 },
};
const APT_HIGHLIGHTS = {
  vm: { es: [['wave', 'Playa a 300 m'], ['bed', '6 + bebé · 2 hab.'], ['pool', 'Piscina y jacuzzi'], ['baby', 'Parque infantil']],
        en: [['wave', 'Beach 300 m'], ['bed', '6 + baby · 2 bed.'], ['pool', 'Pool & jacuzzi'], ['baby', 'Playground']] },
  vt: { es: [['sun', 'Ático con vistas'], ['bed', '6 + bebé · 2 hab.'], ['sauna', 'SPA comunitario'], ['tennis', 'Pádel y tenis']],
        en: [['sun', 'Penthouse views'], ['bed', '6 + baby · 2 bed.'], ['sauna', 'Shared spa'], ['tennis', 'Padel & tennis']] },
  vs: { es: [['home', '87 m² · el mayor'], ['bed', '6 + bebé · 2 hab.'], ['olive', 'Grandes jardines'], ['tennis', 'Pádel y tenis']],
        en: [['home', '87 m² · the largest'], ['bed', '6 + baby · 2 bed.'], ['olive', 'Large gardens'], ['tennis', 'Padel & tennis']] },
};

// Fotos deslizables de una tarjeta. En móvil se arrastra; en escritorio,
// flechas al pasar el ratón. El contador sigue al scroll real.
const AptShowcaseMedia = ({ apt, lang }) => {
  const ref = React.useRef(null);
  const [idx, setIdx] = React.useState(0);
  const photos = APT_SHOWCASE[apt.id] || [];
  const mediaRef = React.useRef(null);
  const vidRef = React.useRef(null);
  const wantRef = React.useRef(false);
  const [on, setOn] = React.useState(false);
  const canPreview = React.useMemo(() => !((window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || (navigator.connection && navigator.connection.saveData)), []);
  const play = () => {
    const v = vidRef.current;
    if (!v || !canPreview) return;
    wantRef.current = true;
    if (!v.getAttribute('src')) v.src = APT_PREVIEW[apt.id];
    v.currentTime = 0;
    const r = v.play();
    if (r && r.catch) r.catch(() => setOn(false));
    setOn(true);
  };
  const halt = () => {
    wantRef.current = false;
    setOn(false);
    setTimeout(() => { const v = vidRef.current; if (v && !wantRef.current) v.pause(); }, 700);
  };
  // En táctil no hay ratón: la vista previa arranca cuando la tarjeta queda a la vista.
  React.useEffect(() => {
    const el = mediaRef.current;
    const coarse = window.matchMedia && window.matchMedia('(hover: none)').matches;
    if (!el || !canPreview || !coarse || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); else halt(); }, { threshold: 0.75 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const onScroll = () => {
    const el = ref.current;
    if (el) setIdx(Math.round(el.scrollLeft / el.clientWidth));
  };
  const go = (d) => {
    const el = ref.current;
    if (!el) return;
    const n = Math.max(0, Math.min(photos.length - 1, idx + d));
    el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' });
  };
  return (
    <div className={'as-media' + (on ? ' is-previewing' : '')} ref={mediaRef}
         onMouseEnter={() => { if (window.matchMedia && window.matchMedia('(hover: hover)').matches) play(); }} onMouseLeave={halt}>
      <div className="as-track" ref={ref} onScroll={onScroll}>
        {photos.map((f, i) => (
          <a key={f} className="as-slide" href={`${apt.slug}.html`} tabIndex={i === 0 ? 0 : -1}
             aria-label={i === 0 ? (lang === 'es' ? `Ver ${apt.name}` : `See ${apt.name}`) : undefined}>
            <picture>
              <source srcSet={`assets/card/${f}.webp`} type="image/webp"/>
              <img src={`assets/${f}.jpg`} alt={i === 0 ? apt.name : ''} decoding="async"
                   loading={i === 0 ? 'eager' : 'lazy'} draggable="false"
                   style={i === 0 && APT_COVER_FIT[apt.id] ? { transformOrigin: '0 0', transform: `translate(${APT_COVER_FIT[apt.id].x}%, ${APT_COVER_FIT[apt.id].y}%) scale(${APT_COVER_FIT[apt.id].s})` } : undefined}/>
            </picture>
          </a>
        ))}
      </div>
      <video ref={vidRef} className="as-preview" muted playsInline preload="none" aria-hidden="true" tabIndex={-1} onEnded={halt}/>
      <span className="as-preview-note" aria-hidden="true">{lang === 'es' ? 'Recreación' : 'Recreation'}</span>
      <button type="button" className="as-nav as-prev" onClick={() => go(-1)} disabled={idx === 0}
              aria-label={lang === 'es' ? 'Foto anterior' : 'Previous photo'}>‹</button>
      <button type="button" className="as-nav as-next" onClick={() => go(1)} disabled={idx >= photos.length - 1}
              aria-label={lang === 'es' ? 'Foto siguiente' : 'Next photo'}>›</button>
      <div className="as-dots" aria-hidden="true">
        {photos.map((f, i) => <span key={f} className={i === idx ? 'on' : ''}/>)}
      </div>
    </div>
  );
};

const Apartments = ({ lang }) => {
  const t = COPY[lang];
  const [aptAvail, setAptAvail] = React.useState({});
  const gridRef = React.useRef(null);
  const [cardIdx, setCardIdx] = React.useState(0);

  React.useEffect(() => {
    fetch('assets/availability.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        const result = {};
        for (const apt of APARTMENTS) result[apt.id] = _aptNextFree(data, apt.id);
        setAptAvail(result);
      })
      .catch(() => {});
  }, []);

  // Fila deslizable en móvil: qué tarjeta se ve y salto a otra desde el indicador.
  const onGridScroll = () => {
    const el = gridRef.current;
    if (!el) return;
    const cards = [...el.children];
    let best = 0, bestD = Infinity;
    cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft - el.scrollLeft - el.offsetLeft); if (d < bestD) { bestD = d; best = i; } });
    setCardIdx(best);
  };
  const goCard = (i) => {
    const el = gridRef.current;
    const c = el && el.children[i];
    if (c) el.scrollTo({ left: c.offsetLeft - el.offsetLeft - (parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0), behavior: 'smooth' });
  };

  // "Desde" = base más baja de prices.json (lo que el admin ve en /p-edit),
  // sin el directDiscount: ese descuento vive en el desglose de /reservas.
  const aptMinPrice = (aptId) => {
    const tbl = HESTIA_PRICES[aptId];
    if (!tbl) return null;
    return Math.min(...tbl.base.slice(1));
  };

  const months = lang === 'es'
    ? ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
    : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fmtDay = d => { const [, mm, dd] = d.split('-'); return `${parseInt(dd)} ${months[parseInt(mm) - 1]}`; };
  const addD = (ds, n) => { const d = new Date(ds + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="apt-showcase" id="apartamentos" data-screen-label="03 Hestías">
      <div className="apartments-intro">
        <div className="eyebrow">{t.apts_eyebrow}</div>
        <h2>{t.apts_title}</h2>
        <p>{t.apts_sub}</p>
      </div>
      <div className="as-grid" ref={gridRef} onScroll={onGridScroll}>
        {APARTMENTS.map(a => {
          const minPrice = aptMinPrice(a.id);
          // "Reservar" lleva a /reservas con el apartamento, 2 huéspedes y el
          // primer hueco libre preseleccionado (todo modificable allí). Para
          // huecos abiertos o largos, una semana por defecto desde la entrada.
          const av = aptAvail[a.id];
          let bookUrl = `reservas.html?apt=${a.id}&guests=2`;
          if (av && av.checkin) {
            const co = (av.checkout && av.nights && av.nights <= 14) ? av.checkout : addD(av.checkin, 7);
            bookUrl = `reservas.html?apt=${a.id}&checkin=${av.checkin}&checkout=${co}&guests=2`;
          }
          return (
            <article key={a.id} id={`apt-${a.id}`} className={`as-card ${a.id}`}>
              <div className="as-media-wrap">
                <AptShowcaseMedia apt={a} lang={lang} />
                <div className="as-badges">
                  {a.rating && (
                    <span className="as-rating">
                      <HiIcon name="star-fill" size="1em" /> {a.rating}<small>/10</small>
                    </span>
                  )}
                  {av && (
                    <span className="as-avail">
                      <span className="as-avail-dot" aria-hidden="true"/>
                      {av.checkin <= today
                        ? (lang === 'es' ? 'Libre ahora' : 'Free now')
                        : `${lang === 'es' ? 'Libre' : 'Free'} ${fmtDay(av.checkin)}`}
                    </span>
                  )}
                </div>
              </div>
              <div className="as-body">
                <div className="as-head">
                  <h3 className="as-name"><span className="as-name-small">Hestía</span> {a.name.replace('Hestía ', '')}</h3>
                  <span className="as-num">{a.num}</span>
                </div>
                <p className="as-concept">{t[a.concept]}</p>
                <ul className="as-hl">
                  {(APT_HIGHLIGHTS[a.id] || {})[lang].map(([ic, txt]) => (
                    <li key={txt}><HiIcon name={ic} size={18} /> {txt}</li>
                  ))}
                </ul>
                <div className="as-foot">
                  {minPrice && (
                    <div className="as-price">
                      <span className="as-price-from">{lang === 'es' ? 'desde' : 'from'}</span>
                      <span className="as-price-n">{minPrice}€</span>
                      <span className="as-price-per">{lang === 'es' ? '/noche' : '/night'}</span>
                      <span className="as-price-perk">
                        {lang === 'es' ? 'Directo: hasta un 10% aprox. menos que en plataformas' : 'Direct: up to ~10% less than platforms'}
                      </span>
                    </div>
                  )}
                  <div className="as-ctas">
                    <a href={`${a.slug}.html`} className="as-link">{t.apt_cta}</a>
                    <a href={bookUrl} className="as-book">{lang === 'es' ? 'Reservar' : 'Book'} <span aria-hidden="true">→</span></a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="as-pager">
        {APARTMENTS.map((a, i) => (
          <button key={a.id} type="button" className={`as-pager-btn${i === cardIdx ? ' on' : ''}`} onClick={() => goCard(i)}
                  aria-label={a.name} aria-current={i === cardIdx ? 'true' : undefined}>
            <span className="apt-dot" data-apt={a.id} aria-hidden="true"/>{a.name.replace('Hestía ', '')}
          </button>
        ))}
      </div>
      <p className="as-pets"><HiIcon name="paw" size={16} /> {t.apts_pets}</p>
    </section>
  );
};

// --- COMPARADOR ---
const Compare = ({ lang }) => {
  // Misma nota que la miniatura del hero y el TrustStrip de cada ficha
  // (APARTMENTS.rating, patchado una única vez desde ratingScore/fmtRating).
  const _apRating = Object.fromEntries(APARTMENTS.map(a => [a.id, a.rating]));
  const rows = lang === 'es' ? [
    { label: 'Concepto',      vm: 'Entre el mar y el desierto', vt: 'Ático · mar y Salar de los Canos', vs: 'Amanecer cerca de las salinas' },
    { label: 'Carácter',      vm: 'El más cercano a la playa · un agradable paseo', vt: 'El más alto · dominas toda la vista', vs: 'El más grande · desconexión · base para explorar la zona' },
    { label: 'Plazas',        vm: '6 + bebé · 2 hab.', vt: '6 + bebé · 2 hab.', vs: '6 + bebé · 2 hab.' },
    { label: 'Terraza',       vm: 'Esquina 20m² · mar', vt: 'Panorámica · mar + salar', vs: 'Dos terrazas' },
    { label: 'Piscina',       vm: 'Comunitaria + jacuzzi', vt: '2 exteriores + climatizada', vs: 'Comunitaria + pistas de pádel y tenis' },
    { label: 'Streaming',     vm: 'SkyShowtime · HBO Max · Prime · Disney+', vt: 'SkyShowtime · HBO Max · Prime · Netflix · Movistar Plus · Disney+', vs: 'SkyShowtime · HBO Max · Prime · Movistar Plus' },
    { label: 'Extra',       vm: 'Parque infantil', vt: 'SPA comunitario · sauna · gimnasio · pádel y tenis', vs: 'Grandes jardines con riachuelos · Parque Natural Salinas' },
    { label: 'Playa',         vm: '300 m', vt: '1,5 km', vs: '900 m' },
    { label: 'Mascotas',      vm: 'Sí · petición + suplem.', vt: 'Sí · petición + suplem.', vs: 'Sí · petición + suplem.' },
    { label: 'Ideal para',    vm: 'Practicidad · todo a mano', vt: 'Vistas panorámicas', vs: 'Paz · jardines · naturaleza' },
    { label: 'Superguía',     vm: '✓ Incluida', vt: '✓ Incluida', vs: '✓ Incluida' },
    { label: 'Trato',         vm: '✓ Personalizado', vt: '✓ Personalizado', vs: '✓ Personalizado' },
    { label: 'Valoración',    vm: <>{_apRating.vm} <span className="rate-sub">/10</span></>, vt: <>{_apRating.vt} <span className="rate-sub">/10</span></>, vs: <>{_apRating.vs} <span className="rate-sub">/10</span></>, rate: true },
  ] : [
    { label: 'Concept',       vm: 'Between the sea and the desert', vt: 'Penthouse · sea & Salar de los Canos', vs: 'Sunrise near the salt flats' },
    { label: 'Character',     vm: 'Closest to the beach · a short, pleasant walk', vt: 'The highest · you command the whole view', vs: 'The largest · disconnection · a base to explore the area' },
    { label: 'Guests',        vm: '6 + baby · 2 bed.', vt: '6 + baby · 2 bed.', vs: '6 + baby · 2 bed.' },
    { label: 'Terrace',       vm: 'Corner 20m² · sea', vt: 'Panoramic · sea + salt flats', vs: 'Two terraces' },
    { label: 'Pool',          vm: 'Shared + jacuzzi', vt: '2 outdoor + heated', vs: 'Shared + padel and tennis courts' },
    { label: 'Streaming',     vm: 'SkyShowtime · HBO Max · Prime · Disney+', vt: 'SkyShowtime · HBO Max · Prime · Netflix · Movistar Plus · Disney+', vs: 'SkyShowtime · HBO Max · Prime · Movistar Plus' },
    { label: 'Extra',       vm: 'Playground', vt: 'Shared spa · sauna · gym · padel and tennis', vs: 'Large gardens with streams · salt-flat nature park' },
    { label: 'Beach',         vm: '300 m', vt: '1.5 km', vs: '900 m' },
    { label: 'Pets',          vm: 'Yes · request + suppl.', vt: 'Yes · request + suppl.', vs: 'Yes · request + suppl.' },
    { label: 'Ideal for',     vm: 'Practicality · everything close', vt: 'Best views in the complex', vs: 'Peace · gardens · nature' },
    { label: 'Guide',         vm: '✓ Included', vt: '✓ Included', vs: '✓ Included' },
    { label: 'Care',          vm: '✓ Personal service', vt: '✓ Personal service', vs: '✓ Personal service' },
    { label: 'Rating',        vm: <>{_apRating.vm} <span className="rate-sub">/10</span></>, vt: <>{_apRating.vt} <span className="rate-sub">/10</span></>, vs: <>{_apRating.vs} <span className="rate-sub">/10</span></>, rate: true },
  ];
  // '✓ Incluida' en los datos de la tabla se pinta con el icono de marca.
  const cmpCell = v => typeof v === 'string' && v.startsWith('✓ ') ? <><HiIcon name="check" size="1em" /> {v.slice(2)}</> : v;
  const t = COPY[lang];

  return (
    <section className="compare section-cream" data-screen-label="04 Comparador">
      <div className="container">
        <div className="eyebrow">{t.compare_eyebrow}</div>
        <h2 style={{marginTop: 14}}>{t.compare_title}</h2>
        <div className="compare-grid" role="table" aria-label={lang === 'es' ? 'Comparativa de los tres Hestía' : 'Comparison of the three Hestías'}>
          <div role="row" style={{ display: 'contents' }}>
            <div className="label" role="columnheader"> </div>
            <div className="head vm" role="columnheader">
              <span className="apt-tag">01 · Hestía</span>
              <span>Mar</span>
              <span className="apt-concept">« {t.apt_01_concept} »</span>
            </div>
            <div className="head vt" role="columnheader">
              <span className="apt-tag">02 · Hestía</span>
              <span>Thalassa</span>
              <span className="apt-concept">« {t.apt_02_concept} »</span>
            </div>
            <div className="head vs" role="columnheader">
              <span className="apt-tag">03 · Hestía</span>
              <span>Salinas</span>
              <span className="apt-concept">« {t.apt_03_concept} »</span>
            </div>
          </div>
          {rows.map((r, i) => (
            <div key={i} role="row" style={{ display: 'contents' }}>
              <div className="label" role="rowheader">{r.label}</div>
              <div className={`cell ${r.rate ? 'rate' : ''}`} role="cell">{cmpCell(r.vm)}</div>
              <div className={`cell ${r.rate ? 'rate' : ''}`} role="cell">{cmpCell(r.vt)}</div>
              <div className={`cell ${r.rate ? 'rate' : ''}`} role="cell">{cmpCell(r.vs)}</div>
            </div>
          ))}
        </div>

        {/* Mobile: swipeable cards (one per apartment) */}
        <div className="compare-cards-mobile">
          {[
            { key: 'vm', num: '01', name: 'Mar',      aptKey: 'apt_01_concept' },
            { key: 'vt', num: '02', name: 'Thalassa', aptKey: 'apt_02_concept' },
            { key: 'vs', num: '03', name: 'Salinas',  aptKey: 'apt_03_concept' },
          ].map(a => (
            <div key={a.key} className={`cc-card cc-${a.key}`}>
              <div className="cc-card-head">
                <span className="apt-tag">{a.num} · Hestía</span>
                <span className="cc-card-name">{a.name}</span>
                <span className="apt-concept">« {t[a.aptKey]} »</span>
              </div>
              {rows.map((row, i) => (
                <div key={i} className="cc-row">
                  <span className="cc-lbl">{row.label}</span>
                  <span className={`cc-val${row.rate ? ' rate' : ''}`}>{cmpCell(row[a.key])}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ================================================================
// LAST MINUTE STRIP, huecos disponibles en los próximos 45 días
// ================================================================
const LastMinuteStrip = ({ lang, embedded = false }) => {
  const [slots, setSlots] = React.useState([]);

  const _loadSlots = React.useCallback(() => {
    fetch('assets/availability.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        const todayStr = new Date().toISOString().slice(0, 10);
        const horizon = new Date();
        horizon.setDate(horizon.getDate() + 90);
        const horizonStr = horizon.toISOString().slice(0, 10);

        const manualBlocks = (window.PRICES_V2 && window.PRICES_V2.manual_blocks) || {};
        const mergeRanges = (a, b) => {
          const all = [...a, ...b].sort((x, y) => x.start.localeCompare(y.start));
          const m = [];
          for (const r of all) {
            if (m.length && r.start <= m[m.length-1].end) {
              if (r.end > m[m.length-1].end) m[m.length-1] = { ...m[m.length-1], end: r.end };
            } else { m.push({ ...r }); }
          }
          return m;
        };
        // Devuelve true si el rango [checkin, checkout) se solapa con temporada crítica.
        const overlapsCritica = (checkin, checkout) => {
          const v2 = window.PRICES_V2;
          if (!v2 || !v2.calendar) return false;
          const years = [...new Set([checkin.slice(0, 4), checkout.slice(0, 4)])];
          for (const yr of years) {
            const ranges = v2.calendar[yr]?.seasons?.critica || [];
            for (const [s, e] of ranges) {
              if (checkin < e && checkout > s) return true;
            }
          }
          return false;
        };
        const found = [];
        for (const apt of APARTMENTS) {
          const avBlocked = data[apt.id]?.blocked || [];
          const blocked = mergeRanges(avBlocked, manualBlocks[apt.id] || []);
          const sorted = blocked
            .filter(b => b.end > todayStr)
            .sort((a, b) => a.start.localeCompare(b.start));

          let cursor = todayStr;
          for (const block of sorted) {
            if (cursor >= horizonStr) break;
            if (block.start > cursor) {
              const nights = Math.round(
                (new Date(block.start + 'T12:00:00Z') - new Date(cursor + 'T12:00:00Z')) / 86400000
              );
              const critica = overlapsCritica(cursor, block.start);
              const ok = critica ? (nights >= 2 && nights < 6) : (nights >= 2 && nights <= 28);
              if (ok) found.push({ apt, checkin: cursor, checkout: block.start, nights });
            }
            if (block.end > cursor) cursor = block.end;
          }
          if (cursor < horizonStr) {
            const nights = Math.round(
              (new Date(horizonStr + 'T12:00:00Z') - new Date(cursor + 'T12:00:00Z')) / 86400000
            );
            const critica = overlapsCritica(cursor, horizonStr);
            const ok = critica ? (nights >= 2 && nights < 6) : (nights >= 2 && nights <= 28);
            if (ok) found.push({ apt, checkin: cursor, checkout: horizonStr, nights });
          }
        }
        found.sort((a, b) => a.checkin.localeCompare(b.checkin));
        const seen = {};
        const filtered = [];
        for (const s of found) {
          const id = s.apt.id;
          if ((seen[id] || 0) < 4) { filtered.push(s); seen[id] = (seen[id] || 0) + 1; }
          if (filtered.length >= 9) break;
        }
        setSlots(filtered);
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    _loadSlots();
    const iv = setInterval(_loadSlots, 4 * 60 * 60 * 1000);
    return () => clearInterval(iv);
  }, [_loadSlots]);

  // Marquee con auto-scroll por JS (rAF) que ADEMÁS se puede arrastrar con dedo
  // (móvil/iPad) o ratón (PC) en ambos sentidos. El contenido va duplicado, así
  // que basta con envolver el offset en [-setW, 0] para un bucle continuo.
  const wrapRef = React.useRef(null);
  const trackRef = React.useRef(null);
  React.useEffect(() => {
    const wrap = wrapRef.current, track = trackRef.current;
    if (!wrap || !track) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let setW = track.scrollWidth / 2;
    const durSec = Math.max(10, slots.length * 5);
    const speed = setW > 0 ? setW / (durSec * 1000) : 0; // px por ms (igual que la animación CSS previa)
    let offset = 0, raf = 0, last = performance.now();
    let dragging = false, hovering = false, lastX = 0, moved = 0, captured = false, pid = null;
    const DRAG_THRESHOLD = 8;
    const wrapOffset = () => { if (setW <= 0) return; while (offset <= -setW) offset += setW; while (offset > 0) offset -= setW; };
    const apply = () => { track.style.transform = `translateX(${offset}px)`; };
    const frame = (now) => {
      const dt = Math.min(now - last, 50); last = now;
      if (!dragging && !hovering && !reduce) { offset -= speed * dt; wrapOffset(); apply(); }
      raf = requestAnimationFrame(frame);
    };
    // Solo capturamos el puntero cuando hay arrastre real (moved > umbral). Si se
    // captura ya en pointerdown, el navegador no dispara el click en los <a> y las
    // tarjetas dejan de abrir su enlace (reservas / estancias largas).
    const onDown = (e) => { dragging = true; moved = 0; captured = false; pid = e.pointerId; lastX = e.clientX; };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      offset += dx; wrapOffset(); apply();
      if (!captured && moved > DRAG_THRESHOLD) {
        captured = true; wrap.classList.add('lm-dragging');
        try { wrap.setPointerCapture(pid); } catch (_) {}
      }
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (captured) { wrap.classList.remove('lm-dragging'); try { wrap.releasePointerCapture(pid); } catch (_) {} }
      captured = false;
    };
    const onClick = (e) => { if (moved > DRAG_THRESHOLD) { e.preventDefault(); e.stopPropagation(); } };
    const onEnter = (e) => { if (e.pointerType === 'mouse') hovering = true; };
    const onLeave = (e) => { if (e.pointerType === 'mouse') hovering = false; };
    const onResize = () => { setW = track.scrollWidth / 2; };
    setW = track.scrollWidth / 2; apply();
    raf = requestAnimationFrame(frame);
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);
    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointerleave', onLeave);
    wrap.addEventListener('click', onClick, true);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      wrap.removeEventListener('pointerdown', onDown);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerup', onUp);
      wrap.removeEventListener('pointercancel', onUp);
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('click', onClick, true);
      window.removeEventListener('resize', onResize);
    };
  }, [slots]);

  if (!slots.length) return null;

  const fmtDate = (ds) => {
    if (!ds) return '';
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
      day: '2-digit', month: '2-digit', year: '2-digit'
    }).format(new Date(ds + 'T12:00:00Z'));
  };

  const APT_COLOR = { vm: '#0B7D5E', vt: '#B86A3C', vs: '#D4A84A' };

  const getStayPrice = (aptId, checkin, checkout) => {
    try {
      // Para huecos largos, calculamos precio sobre los primeros 7 días para no mostrar
      // el total de toda la temporada (ej. 41 noches de verano = precio disparatado).
      const gapNights = Math.round(
        (new Date(checkout + 'T12:00:00Z') - new Date(checkin + 'T12:00:00Z')) / 86400000
      );
      const sampleNights = Math.min(gapNights, 7);
      const sampleDate = new Date(checkin + 'T12:00:00Z');
      sampleDate.setUTCDate(sampleDate.getUTCDate() + sampleNights);
      const sampleCheckout = sampleDate.toISOString().slice(0, 10);
      const r = _calcStay(checkin, sampleCheckout, aptId, false, 2);
      if (!r || !r.directTotal || !r.nights) return null;
      return { total: Math.round(r.directTotal), perNight: Math.round(r.directTotal / r.nights), gapNights };
    } catch (_) { return null; }
  };

  const renderCard = (slot, key) => {
    const price = getStayPrice(slot.apt.id, slot.checkin, slot.checkout);
    const color = APT_COLOR[slot.apt.id];
    const url = `reservas.html?apt=${slot.apt.id}&checkin=${slot.checkin}&checkout=${slot.checkout}`;
    const aptShort = slot.apt.name.replace('Hestía ', '').toUpperCase();
    return (
      <a key={key} href={url} className="lm-card" style={{ '--lm-color': color }}>
        <span className="lm-card-apt">{aptShort}</span>
        <span className="lm-card-dates">
          <span className="lm-card-d1">{fmtDate(slot.checkin)}</span>
          <span className="lm-card-sep">→</span>
          <span className="lm-card-d2">{fmtDate(slot.checkout)}</span>
        </span>
        <span className="lm-card-meta">
          {slot.nights <= 21 ? slot.nights : `${slot.nights}+`} {lang === 'es' ? 'noches' : 'nights'}
          {price && <span className="lm-card-ppn"> · desde {price.perNight}€/n</span>}
        </span>
        {price && slot.nights <= 14 && <span className="lm-card-total">~{price.total.toLocaleString('es-ES')}€</span>}
      </a>
    );
  };

  const renderLongStayCard = (key) => {
    const minRate = _lsMinMonthly();
    return (
      <a key={key} href="estancias-largas.html" className="lm-card lm-card--longstay">
        <span className="lm-card-apt lm-card-apt--longstay">
          {lang === 'es' ? 'ESTANCIA LARGA' : 'LONG STAY'}
        </span>
        <span className="lm-card-meta">
          {lang === 'es' ? '29+ noches · descuento especial' : '29+ nights · special discount'}
          {minRate != null && <span className="lm-card-ppn"> · {lang === 'es' ? `desde ${minRate.toLocaleString('es-ES')}€/mes` : `from €${minRate.toLocaleString('en-US')}/mo`}</span>}
        </span>
        <span className="lm-card-total lm-longstay-cta">
          {lang === 'es' ? 'Ver condiciones →' : 'See conditions →'}
        </span>
      </a>
    );
  };

  return (
    <section className={`lm-strip on-dark${embedded ? ' lm-strip--embedded' : ''}`} aria-label={lang === 'es' ? 'Huecos disponibles' : 'Last-minute availability'}>
      <div className="lm-inner">
        {!embedded && (
          <span className="lm-eyebrow eyebrow">
            {lang === 'es' ? 'Huecos disponibles ahora:' : 'Available now:'}
          </span>
        )}
        <div className="lm-marquee-wrap" ref={wrapRef}>
          <div className="lm-marquee-track" ref={trackRef}>
            {slots.map((slot, i) => renderCard(slot, i))}
            {renderLongStayCard('ls1')}
            {slots.map((slot, i) => renderCard(slot, `d${i}`))}
            {renderLongStayCard('ls2')}
          </div>
        </div>
        {!embedded && (
          <a href="reservas.html" className="lm-cta">
            {lang === 'es' ? 'Ver disponibilidad completa →' : 'See full availability →'}
          </a>
        )}
      </div>
    </section>
  );
};

const LongStayStrip = ({ lang }) => {
  const es = lang === 'es';
  const v2 = window.PRICES_V2;
  const bases = v2?.apts ? Object.values(v2.apts).map(a => a.base).filter(Boolean) : [];
  // Misma cifra "desde" que el modal de ventajas y la tarjeta de huecos: _lsMinMonthly (shared).
  const nightlyMonthly = bases.length ? Math.min(...bases) * 30 : null;
  const lsRate = _lsMinMonthly();
  const savings = _lsSavingsPct();
  return (
    <section className="lss-strip on-dark" aria-label={es ? 'Estancias largas' : 'Long stays'}>
      <div className="lss-inner">
        <div className="lss-text">
          <p className="eyebrow lss-eyebrow">{es ? 'Más de un mes en Vera Playa' : 'More than a month in Vera Playa'}</p>
          <h2 className="lss-title">
            {es ? <>Teletrabajo, empresa<br/>o temporada larga.</> : <>Remote work, business<br/>or an extended stay.</>}
          </h2>
          <p className="lss-sub">
            {es
              ? 'Apartamentos totalmente equipados de septiembre a junio. Precio fijo mensual, sin intermediarios, con contrato.'
              : 'Fully equipped apartments from September to June. Fixed monthly price, no middlemen, formal contract.'}
          </p>
        </div>
        <div className="lss-right">
          <div className="lss-pills">
            <span className="lss-pill">{es ? '29+ noches' : '29+ nights'}</span>
            {lsRate != null && savings != null && nightlyMonthly != null && <span className="lss-pill lss-pill-compare">
              <span className="lss-pill-reg">~{nightlyMonthly.toLocaleString('es-ES')}€/mes</span>
              <span className="lss-pill-arrow">→</span>
              <span className="lss-pill-ls">{es ? `desde ${lsRate.toLocaleString('es-ES')}€/mes` : `from €${lsRate.toLocaleString('en-US')}/mo`}</span>
              <span className="lss-pill-save">−{savings}%</span>
            </span>}
            <span className="lss-pill">WiFi fibra</span>
            <span className="lss-pill">{es ? 'Contrato formal' : 'Formal contract'}</span>
          </div>
          <a href="estancias-largas.html" className="lss-cta">
            {es ? 'Ver condiciones y precios →' : 'See conditions and pricing →'}
          </a>
        </div>
      </div>
    </section>
  );
};

Object.assign(window, { Hero, Apartments, Compare, APARTMENTS, LastMinuteStrip, LongStayStrip });
