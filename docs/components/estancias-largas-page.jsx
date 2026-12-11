// Estancias largas, página dedicada a reservas de 31+ noches
// Sep–Jun, para teletrabajadores, empresas y estancias prolongadas.

const LS_COPY = {
  es: {
    title:        'Tu base en Vera Playa',
    subtitle:     'Un mes, una temporada, lo que necesites.',
    sub2:         'Tres apartamentos totalmente equipados para estancias prolongadas para teletrabajadores, empresas o simplemente porque te apetece vivir una temporada en un lugar especial con un tiempo, naturaleza y cultura privilegiados.\n\nDisponibles de septiembre a junio.',
    who_title:    'Para quién es Hestía larga estancia',
    who_1_title:  'Teletrabajador · Nómada digital',
    who_1_body:   'WiFi de fibra de 300 a 600 Mbps, mesa de trabajo bajo petición, silencio y el Mediterráneo a 300–400 metros. Vera Playa es un destino asequible con 320 días de sol al año.',
    who_2_title:  'Empresa · Equipo de proyecto',
    who_2_body:   'Auditores, consultores, equipos desplazados. Apartamento completo más económico y cómodo que un hotel durante semanas.',
    who_3_title:  'Temporada larga · Nueva vida',
    who_3_body:   'Invierno en el sur, primera temporada fuera de casa o simplemente vivir un tiempo junto al mar antes de decidir.',
    includes_title: 'Qué incluye',
    includes: [
      'WiFi fibra · de 300 a 600 Mbps',
      'Mesa de trabajo bajo petición',
      'Cocina completamente equipada',
      'Ropa de cama y toallas incluidas',
      'Terraza privada o con vistas',
      'Aire acondicionado y calefacción',
      'Parking',
      'Sin gastos de agencia · trato directo',
      'Contrato de arrendamiento formal',
      'Señal de ~20% al firmar el contrato, resto a la llegada',
      'Te respondemos enseguida',
    ],
    prices_title: 'Tarifa mensual',
    prices_note:  'Precio por apartamento completo. Navidad (23 dic–6 ene) y Semana Santa llevan suplemento. El importe exacto depende de las fechas y del Hestía: pregúntanos y te lo cerramos.',
    prices_ask:   'Pregúntanos por tus fechas',
    min_note:    'Estancia mínima: 31 noches. Sin disponibilidad en julio y agosto.',
    apts_title:  'Los tres Hestías',
    apts_cta:    'Ver apartamento',
    faq_title:   'Preguntas frecuentes',
    faqs: [
      { q: '¿Cuántas noches es el mínimo?', a: 'El mínimo considerado son 31 noches. No hay máximo: si quieres quedarte más tiempo, lo acordamos.' },
      { q: '¿Hay contrato?', a: 'Sí. Firmamos un contrato de arrendamiento de temporada con los datos de todos los huéspedes. Recibirás el contrato antes de pagar la señal.' },
      { q: '¿Cómo se reserva?', a: <>Escríbenos por WhatsApp o email con las fechas y el apartamento que te interesa. Te respondemos enseguida (normalmente en minutos) para confirmar disponibilidad y enviarte el contrato. <DirectVideoLink lang="es" /></> },
      { q: '¿Hay que pagar todo al reservar?', a: 'Una señal de ~20% al firmar el contrato; el resto, a la llegada.' },
      { q: '¿Está disponible en verano?', a: 'No. Los apartamentos están en máxima demanda en julio y agosto. La larga estancia está disponible de septiembre a junio.' },
      { q: '¿Se pueden registrar varias personas?', a: 'Sí, hasta 6 personas más bebé en cualquiera de los tres Hestías. Todos los huéspedes que pernocten deben estar en el contrato y se registran en el parte de entrada del SES.' },
      { q: '¿Puedo pedir servicios extra durante la estancia?', a: 'Sí, bajo un pequeño cargo: limpieza a mitad de mes, recepción de paquetería o renovar mes a mes. Si teletrabajas, te llevamos una mesa de trabajo al apartamento. Dinos qué necesitas y lo organizamos.' },
    ],
    cta_title:   'Escríbenos con tus fechas',
    cta_body:    'Escríbenos con tus fechas y te enviamos disponibilidad y contrato enseguida.',
    cta_wa:      'WhatsApp Alex',
    cta_mail:    'info@hestiayourhome.com',
  },
  en: {
    title:        'Your base in Vera Playa',
    subtitle:     'One month, one season, as long as you need.',
    sub2:         'Three fully equipped apartments for extended stays: for remote workers, businesses, or simply because you want to spend time in a special place with exceptional weather. Available September to June.',
    who_title:    'Who is Hestía long stay for?',
    who_1_title:  'Remote worker · Digital nomad',
    who_1_body:   'Fibre WiFi from 300 to 600 Mbps, a work table on request, silence and the Mediterranean 300–400 metres away. Vera Playa is an affordable destination with 320 sunny days a year.',
    who_2_title:  'Business · Project team',
    who_2_body:   'Auditors, consultants, relocated teams. A full apartment, more economical and comfortable than a hotel for weeks.',
    who_3_title:  'Long season · New chapter',
    who_3_body:   'Wintering in the south, a first time living abroad or simply spending time by the sea before deciding.',
    includes_title: "What's included",
    includes: [
      'Fibre WiFi · from 300 to 600 Mbps',
      'Work table on request',
      'Fully equipped kitchen',
      'Bed linen and towels included',
      'Private terrace or sea views',
      'Air conditioning and heating',
      'Parking',
      'No agency fees · direct deal',
      'Formal rental contract',
      '~20% deposit on signing, the rest on arrival',
      'We reply right away',
    ],
    prices_title: 'Monthly rate',
    prices_note:  'Full apartment price. Christmas (Dec 23–Jan 6) and Easter carry a supplement. The exact amount depends on your dates and the Hestía: ask us and we will confirm it.',
    prices_ask:   'Ask us about your dates',
    min_note:    'Minimum stay: 31 nights. July and August not available.',
    apts_title:  'The three Hestías',
    apts_cta:    'View apartment',
    faq_title:   'Frequently asked questions',
    faqs: [
      { q: 'What is the minimum stay?', a: 'The minimum considered is 31 nights. There is no maximum: if you want to stay longer, we arrange it.' },
      { q: 'Is there a contract?', a: "Yes. We sign a seasonal rental agreement with all guests' details. You receive the contract before paying the deposit." },
      { q: 'How do I book?', a: <>Message us on WhatsApp or email with your dates and chosen apartment. We reply right away (usually within minutes) to confirm availability and send the contract. <DirectVideoLink lang="en" /></> },
      { q: 'Do I pay everything upfront?', a: 'A ~20% deposit on signing the contract; the rest on arrival.' },
      { q: 'Available in summer?', a: 'No. The apartments are in peak demand in July and August. Long stays are available September to June.' },
      { q: 'Can several people stay?', a: 'Yes, up to 6 people plus a baby in any of the three Hestías. All overnight guests must appear on the contract and be registered on the SES entry form.' },
      { q: 'Can I request extra services during my stay?', a: 'Yes, for a small charge: mid-month cleaning, parcel reception or month-to-month renewal. If you work remotely, we bring a work table to your apartment. Tell us what you need and we sort it out.' },
    ],
    cta_title:   'Write to us with your dates',
    cta_body:    'Message us with your dates and we will send availability and contract right away.',
    cta_wa:      'WhatsApp Alex',
    cta_mail:    'info@hestiayourhome.com',
  },
};

const LS_APTS = [
  { id: 'vm', name: 'Mar',      slug: 'mar',      accent: '#0B7D5E', ink: 'var(--vm-dk)', img: 'assets/apt-vm-gallery-26.jpg',   concept_es: 'El campo de olivos llega al mar', concept_en: 'Where the olive grove meets the sea' },
  { id: 'vt', name: 'Thalassa', slug: 'thalassa', accent: '#B86A3C', ink: 'var(--vt-dk)', img: 'assets/apt-vt-gallery-33.jpg', concept_es: 'El ático sobre el Mediterráneo', concept_en: 'The penthouse above the Mediterranean' },
  { id: 'vs', name: 'Salinas',  slug: 'salinas',  accent: '#D4A84A', ink: 'var(--vs-dk)', img: 'assets/apt-vs-gallery-33.jpg',   concept_es: 'El amarillo albero del amanecer', concept_en: 'The golden dawn above the salt flats' },
];

// Tarifas de estancia larga: SIEMPRE desde prices.json (window.PRICES_V2),
// para que coincidan con el panel admin. Sin números hardcodeados en la web.
const _fmtRate  = (n, lang) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'es' ? '.' : ',');

const LsHero = ({ lang }) => {
  const t = LS_COPY[lang];
  const prefersReducedMotion = React.useMemo(
    () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  const narrow = React.useMemo(
    () => !!((window.matchMedia && window.matchMedia('(max-width: 768px)').matches) || (navigator.connection && navigator.connection.saveData)), []);
  return (
    <section className="lsl-hero on-dark">
      <video
        className="lsl-hero-video"
        autoPlay={!prefersReducedMotion} muted loop={!prefersReducedMotion} playsInline
        preload="metadata" poster="assets/Videoshome/hero-rompeolas-poster.jpg"
        aria-hidden="true"
      >
        <source src={narrow ? 'assets/Videoshome/hero-rompeolas-m.mp4' : 'assets/Videoshome/hero-rompeolas.mp4'} type="video/mp4"/>
      </video>
      <div className="lsl-hero-wash"/>
      <div className="lsl-hero-inner">
        <p className="eyebrow lsl-eyebrow">
          {lang === 'es' ? 'Estancias largas · Hestía Your Home' : 'Long stays · Hestía Your Home'}
        </p>
        <h1 className="lsl-h1">{t.title}<br/><em>{t.subtitle}</em></h1>
        {t.sub2.split('\n\n').map((para, i) => (
          <p key={i} className="lsl-hero-sub">{para}</p>
        ))}
        <div className="lsl-hero-pills">
          <span className="lsl-pill">31+ {lang === 'es' ? 'noches' : 'nights'}</span>
          <span className="lsl-pill">{lang === 'es' ? 'Sep – Jun' : 'Sep – Jun'}</span>
          {_lsMinMonthly() != null && <span className="lsl-pill">{lang === 'es' ? `desde ${_fmtRate(_lsMinMonthly(), 'es')}€/mes` : `from €${_fmtRate(_lsMinMonthly(), 'en')}/month`}</span>}
          <span className="lsl-pill">{lang === 'es' ? 'Sin intermediarios' : 'No middlemen'}</span>
        </div>
        <div className="lsl-hero-ctas">
          <button className="lsl-btn-primary"
            onClick={() => document.getElementById('buscar')?.scrollIntoView({ behavior: 'smooth' })}>
            {lang === 'es' ? 'Comprobar disponibilidad ↓' : 'Check availability ↓'}
          </button>
        </div>
      </div>
    </section>
  );
};

const LsWho = ({ lang }) => {
  const t = LS_COPY[lang];
  const cards = [
    { title: t.who_1_title, body: t.who_1_body, icon: '💻' },
    { title: t.who_2_title, body: t.who_2_body, icon: '🏢' },
    { title: t.who_3_title, body: t.who_3_body, icon: '🌊' },
  ];
  return (
    <section className="lsl-section lsl-who">
      <div className="lsl-inner">
        <h2 className="lsl-h2">{t.who_title}</h2>
        <div className="lsl-who-grid">
          {cards.map(c => (
            <div key={c.title} className="lsl-who-card">
              <span className="lsl-who-icon"><EmojiIcon emoji={c.icon} size={22} /></span>
              <h3 className="lsl-who-title">{c.title}</h3>
              <p className="lsl-who-body">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const LsIncludes = ({ lang }) => {
  const t = LS_COPY[lang];
  return (
    <section className="lsl-section lsl-includes">
      <div className="lsl-inner lsl-includes-inner">
        <h2 className="lsl-h2">{t.includes_title}</h2>
        <ul className="lsl-includes-list">
          {t.includes.map(item => (
            <li key={item} className="lsl-includes-item">
              <HiIcon name="check" size={18} />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

const LsPrices = ({ lang }) => {
  const t = LS_COPY[lang];
  const min = _lsMinMonthly();
  if (min == null) return null;
  return (
    <section className="lsl-section lsl-prices">
      <div className="lsl-inner">
        <h2 className="lsl-h2">{t.prices_title}</h2>
        <div className="lsl-prices-table">
          <div className="lsl-pt-row">
            <span className="lsl-pt-period">{lang === 'es' ? 'Septiembre a junio' : 'September to June'}</span>
            <span className="lsl-pt-rate"><span className="lsl-pt-desde">{lang === 'es' ? 'desde ' : 'from '}</span>{_fmtRate(min, lang)}<span className="lsl-pt-unit">{lang === 'es' ? '€/mes' : '€/month'}</span></span>
          </div>
        </div>
        <p className="lsl-prices-note">{t.prices_note}</p>
        <a href="https://wa.me/34620316370" className="lsl-btn-primary" target="_blank" rel="noopener">{t.prices_ask} →</a>
        <p className="lsl-prices-min">{t.min_note}</p>
      </div>
    </section>
  );
};

const LsSearch = ({ lang }) => {
  const [checkin,   setCheckin  ] = React.useState('');
  const [checkout,  setCheckout ] = React.useState('');
  const [guests,    setGuests   ] = React.useState(1);
  const [avail,     setAvail    ] = React.useState(null);
  const [availData, setAvailData] = React.useState(null);
  const es = lang === 'es';
  const nights = checkin && checkout ? _drDiff(checkin, checkout) : 0;
  // Una noche en julio o agosto deja la estancia fuera de la tarifa larga (_calcLsTotal no la cotiza).
  const crossesSummer = React.useMemo(() => {
    if (!checkin || !checkout || nights < 29) return false;
    for (let d = checkin, i = 0; d < checkout && i < 400; d = _drAdj(d, 1), i++) {
      const m = +d.slice(5, 7);
      if (m === 7 || m === 8) return true;
    }
    return false;
  }, [checkin, checkout, nights]);

  React.useEffect(() => {
    fetch('assets/availability.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(d => setAvailData(d))
      .catch(() => {});
  }, []);

  // Mezcla los bloqueos de availability.json (iCal, cada 4h) con manual_blocks de
  // prices.json (reservas directas de p-edit, instantáneas), igual que el
  // calendario, para que cualquier reserva/cancelación afecte ya a la estancia larga.
  // El calendario marca una noche como NO disponible solo si está ocupada en LOS
  // TRES apartamentos (intersección). Una estancia larga necesita un único Hestía
  // libre, así que una fecha con al menos uno libre debe poder seleccionarse, el
  // panel de resultados dice luego qué apartamento(s) hay para esas fechas.
  const _mblk = (aptId) => (window.PRICES_V2?.manual_blocks?.[aptId]) || [];
  const blockedAll = React.useMemo(() => {
    if (!availData) return [];
    const nightSet = (aptId) => {
      const s = new Set();
      [...((availData[aptId]?.blocked) || []), ..._mblk(aptId)].forEach(({ start, end }) => {
        if (!start || !end) return;
        let d = start, guard = 0;
        while (d < end && guard++ < 1200) { s.add(d); d = _drAdj(d, 1); }
      });
      return s;
    };
    const sets = LS_APTS.map(a => nightSet(a.id));
    if (!sets.length) return [];
    const [first, ...rest] = sets;
    const inter = [...first].filter(d => rest.every(s => s.has(d))).sort();
    const ranges = [];
    for (const d of inter) {
      const last = ranges[ranges.length - 1];
      if (last && last.end === d) last.end = _drAdj(d, 1);
      else ranges.push({ start: d, end: _drAdj(d, 1) });
    }
    return ranges;
  }, [availData]);

  // Precio de estancia larga: SIEMPRE _calcLsTotal (shared.jsx), fuente única
  // compartida con el motor de precios del resto del sitio. No se recalcula
  // aquí aparte, para que un cambio de tarifas no pueda desincronizar esta
  // página del resto (ver las reglas de negocio de estancias largas).

  React.useEffect(() => {
    if (checkin && checkout && nights >= 31) {
      const mo = +checkin.slice(5, 7);
      if (mo === 7 || mo === 8 || crossesSummer) { setAvail(null); return; }
      setAvail(LS_APTS.map(apt => {
        const isAvail = _drAvail(checkin, checkout, [...((availData?.[apt.id]?.blocked) || []), ..._mblk(apt.id)]);
        const regCalc = isAvail ? _calcStay(checkin, checkout, apt.id, false, guests) : null;
        const regTotal = regCalc ? regCalc.directTotal : 0;
        const lsCalc = _calcLsTotal(checkin, checkout, guests, false, apt.id);
        const lsTotal = lsCalc ? lsCalc.total : 0;
        return { apt, nights, lsTotal, regTotal, available: isAvail };
      }));
    } else {
      setAvail(null);
    }
  }, [checkin, checkout, guests]);

  const julAugWarning = checkin && ([7,8].includes(+checkin.slice(5,7)));
  const summerEndWarning = !julAugWarning && crossesSummer;

  return (
    <section className="lsl-search-dark on-dark" id="buscar" data-avail-checker>
      <div className="lsl-inner">
        <h2 className="lsl-h2 lsl-h2--ondk">{es ? 'Comprobar disponibilidad' : 'Check availability'}</h2>

        <div className="lsl-sd-card">
          <div className="lsl-picker-wrap">
            <DateRangePicker
              checkin={checkin}
              checkout={checkout}
              setCheckin={(d) => { setCheckin(d); setAvail(null); }}
              setCheckout={(d) => { setCheckout(d); setAvail(null); }}
              blocked={blockedAll}
              lang={lang}
              accent="var(--ber, #3D1A35)"
              minNightsOverride={29}
            />
          </div>

          <div className="lsl-search-footer">
            <div className="lsl-search-field lsl-search-field--sm">
              <label className="lsl-search-lbl" htmlFor="lsl-guests-sel">{es ? 'Personas' : 'Guests'}</label>
              <select id="lsl-guests-sel" className="lsl-search-input" value={guests}
                onChange={e => setGuests(Number(e.target.value))}>
                {[1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            {julAugWarning && (
              <p className="lsl-search-error">{es ? 'No disponible en julio ni agosto.' : 'Not available in July or August.'}</p>
            )}
            {summerEndWarning && (
              <p className="lsl-search-error">{es ? 'La estancia larga termina el 30 de junio: elige una salida hasta el 1 de julio.' : 'Long stays end on 30 June: choose a check-out up to 1 July.'}</p>
            )}
            {checkin && checkout && nights > 0 && nights < 29 && (
              <p className="lsl-search-error">
                {es ? `Mínimo 31 noches. Has seleccionado ${nights}.` : `Minimum 31 nights. You selected ${nights}.`}
              </p>
            )}
          </div>
        </div>

        {avail && (
          <div className="lsl-results">
            {avail.map(({ apt, available, lsTotal, regTotal, nights: n }) => (
              <div key={apt.id} className={`lsl-result${available ? '' : ' lsl-result--unavail'}`}
                   style={{ '--lsl-accent': apt.accent, '--lsl-ink': apt.ink }}>
                <div className="lsl-result-apt">
                  <img src={apt.img} alt="" width="34" height="34" loading="lazy" className="lsl-result-thumb"/>
                  HESTÍA <strong>{apt.name.toUpperCase()}</strong>
                </div>
                {available ? (
                  <>
                    <div className="lsl-result-prices">
                      {regTotal > lsTotal && (
                        <span className="lsl-result-reg">{regTotal.toLocaleString('es-ES')} €</span>
                      )}
                      <span className="lsl-result-ls">{lsTotal.toLocaleString('es-ES')} €</span>
                      <span className="lsl-result-nights">{n} {es ? 'noches' : 'nights'}</span>
                    </div>
                    {regTotal > lsTotal && (
                      <div className="lsl-result-saving">
                        {es ? `Ahorras ${(regTotal - lsTotal).toLocaleString('es-ES')} €` : `Save ${(regTotal - lsTotal).toLocaleString('es-ES')} €`}
                      </div>
                    )}
                    <a href={`reservas.html?apt=${apt.id}&checkin=${checkin}&checkout=${checkout}&guests=${guests}`}
                       className="lsl-result-btn">
                      {es ? 'Avanzar con la reserva →' : 'Book now →'}
                    </a>
                  </>
                ) : (
                  <span className="lsl-result-unavail-msg">{es ? 'No disponible' : 'Not available'}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const LsApts = ({ lang }) => {
  const t = LS_COPY[lang];
  return (
    <section className="lsl-section lsl-apts">
      <div className="lsl-inner">
        <h2 className="lsl-h2">{t.apts_title}</h2>
        <div className="lsl-apts-grid">
          {LS_APTS.map(apt => (
            <a key={apt.id} href={`${apt.slug}.html`} className="lsl-apt-card" style={{ '--lsl-accent': apt.accent }}>
              <img src={apt.img} alt="" width="320" height="140" loading="lazy" className="lsl-apt-thumb"/>
              <div className="lsl-apt-dot"/>
              <div className="lsl-apt-name">HESTÍA <strong>{apt.name.toUpperCase()}</strong></div>
              <div className="lsl-apt-concept">{lang === 'es' ? apt.concept_es : apt.concept_en}</div>
              <span className="lsl-apt-cta">{t.apts_cta} →</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

const LsFaq = ({ lang }) => {
  const t = LS_COPY[lang];
  const [open, setOpen] = React.useState(null);
  return (
    <section className="lsl-section lsl-faq">
      <div className="lsl-inner lsl-faq-inner">
        <h2 className="lsl-h2">{t.faq_title}</h2>
        <div className="lsl-faq-list">
          {t.faqs.map((item, i) => (
            <div key={i} className={`lsl-faq-item${open === i ? ' open' : ''}`}>
              <button type="button" className="lsl-faq-q" onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i} aria-controls={`lsl-faq-a-${i}`}>
                <span>{item.q}</span>
                <span className="lsl-faq-chev" aria-hidden="true">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && <p className="lsl-faq-a" id={`lsl-faq-a-${i}`}>{item.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const LsCta = ({ lang }) => {
  const t = LS_COPY[lang];
  return (
    <section className="lsl-section lsl-cta">
      <div className="lsl-inner lsl-cta-inner">
        <h2 className="lsl-h2">{t.cta_title}</h2>
        <p className="lsl-cta-body">{t.cta_body}</p>
        <div className="lsl-cta-btns">
          <a href="https://wa.me/34620316370" className="lsl-btn-primary" target="_blank" rel="noopener">
            {t.cta_wa} →
          </a>
          <a href={`mailto:${t.cta_mail}`} className="lsl-btn-ghost">{t.cta_mail}</a>
        </div>
      </div>
    </section>
  );
};

const EstanciasLargasPageApp = () => {
  const [lang, setLang] = React.useState(() => window.__HESTIA_LANG__ || localStorage.getItem('hestia-lang') || 'es');
  const { mode, scrolled } = useScrollMode();
  useReveal();

  React.useEffect(() => {
    localStorage.setItem('hestia-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <>
      <Topbar lang={lang} setLang={setLang} />
      <Header mode={mode} scrolled={scrolled} lang={lang} />
      <main id="main-content" tabIndex={-1}>
        <LsHero     lang={lang} />
        <LsWho      lang={lang} />
        <PageVideo
          src={lang === 'es' ? 'assets/estancias-largas-video.mp4' : 'assets/estancias-largas-video-en.mp4'}
          poster={lang === 'es' ? 'assets/estancias-largas-video-poster.jpg' : 'assets/estancias-largas-video-en-poster.jpg'}
          transcript={lang === 'es'
            ? 'El vídeo muestra una terraza al atardecer y varias estancias de los apartamentos. De septiembre a junio, desde 31 noches. Tu base en Vera Playa: un mes, una temporada, lo que necesites. Apartamento completo, con cocina equipada, ropa de cama y toallas incluidas. Mesa de trabajo bajo petición y fibra de 300 a 600 Mbps. Terraza privada o con vistas, para cuando acaba la jornada. Escríbenos con tus fechas: contrato formal y respuesta enseguida.'
            : 'The video shows a terrace at sunset and several rooms of the apartments. From September to June, from 31 nights. Your base in Vera Playa: one month, one season, as long as you need. A full apartment, with an equipped kitchen, bed linen and towels included. Work table on request and fibre from 300 to 600 Mbps. Private terrace or with views, for when the working day ends. Write to us with your dates: formal contract and a reply right away.'}
          chapters={(lang === 'es' ? ['Tu base en Vera Playa', 'Apartamento completo', 'Mesa de trabajo bajo petición', 'Terraza privada o con vistas', 'Escríbenos con tus fechas'] : ['Your base in Vera Playa', 'A full apartment', 'Work table on request', 'Private terrace or with views', 'Write to us with your dates']).map((label, i) => ({ t: [0, 7.2, 12.8, 18, 23.6][i], label }))}
          eyebrow={lang === 'es' ? 'En 28 segundos' : 'In 28 seconds'}
          title={lang === 'es' ? 'Tu base en Vera Playa, de septiembre a junio' : 'Your base in Vera Playa, September to June'}
          text={lang === 'es' ? 'Estancias desde 31 noches, con fibra de 300 a 600 Mbps y mesa de trabajo bajo petición.' : 'Stays from 31 nights, with fibre from 300 to 600 Mbps and a work table on request.'}
          label={lang === 'es' ? 'Vídeo: así son las estancias largas en Hestía' : 'Video: what a long stay at Hestía is like'}
          note={lang === 'es' ? 'Clips animados con IA a partir de fotos reales de los apartamentos; la luz y el movimiento son generados.' : 'Clips animated with AI from real photos of the apartments; the light and the movement are generated.'} />
        <LsIncludes lang={lang} />
        <LsPrices   lang={lang} />
        <LsSearch   lang={lang} />
        <LsApts     lang={lang} />
        <LsFaq      lang={lang} />
        <LsCta      lang={lang} />
      </main>
      <Footer lang={lang} />
      <WidgetStack    lang={lang} />
      <FloatingChat   lang={lang} />
      <Cookies        lang={lang} />
    </>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<EstanciasLargasPageApp/>);
