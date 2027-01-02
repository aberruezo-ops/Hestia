// ================================================================
// HESTÍA, Guía interactiva del huésped (web rebuild de los PDFs)
// Acceso protegido con PIN: HVM2016 (Mar) / HVT2019 (Thalassa) / HVS2021 (Salinas)
// El contenido proviene de los PDFs originales en docs/assets/*Hestia*Guia*
// ================================================================

const APT_GUIDE_PIN = { vm: 'HVM2016', vt: 'HVT2019', vs: 'HVS2021' };

// ----- Mapeo: galería de cada Hestía → estancia -----
// Fotos de cada estancia de la guía: salen de la galería de la ficha
// (apt.gallery_imgs) según el título de cada foto en español, la parte antes
// de " · ". Antes eran índices escritos a mano y se descolocaban cada vez que
// cambiaba el orden de la galería. Devuelve { estancia: [índices] }.
const ROOM_ZONES = [
  ['dormitorios',  t => /^Dormitorio/.test(t)],
  ['banos',        t => /^Baño/.test(t)],
  ['cocina',       t => /^Cocina/.test(t)],
  ['terraza',      t => /terraza/i.test(t)],
  ['salon',        t => /^(Salón|Comedor|Entrada|Detalle|Sofá)/.test(t)],
  ['urbanizacion', () => true],
];
function roomPhotoMap(apt) {
  const caps = (apt && apt.es && apt.es.gallery_captions) || [];
  const out = {};
  caps.forEach((c, i) => {
    const head = (c || '').split(' · ')[0];
    const zone = ROOM_ZONES.find(([, test]) => test(head))[0];
    (out[zone] = out[zone] || []).push(i);
  });
  return out;
}

// Fotos extraídas del PDF SIN el logo verde antiguo, usadas como fallback
// cuando no hay foto de galería para esa estancia (típicamente urbanización).
const URB_FALLBACK = {
  vm: ['assets/guides/vm/urb-1.jpg', 'assets/guides/vm/urb-2.jpg'],
  vt: ['assets/guides/vt/urb-1.jpg', 'assets/guides/vt/urb-2.jpg'],
  vs: ['assets/guides/vs/urb-1.jpg'],
};

// Secciones del nav lateral, en orden de aparición
const GUIDE_SECTIONS = [
  { id: 'bienvenida',   es: 'Gracias por tu reserva', en: 'Thank you for your booking' },
  { id: 'equipo',       es: 'El equipo Hestía', en: 'The Hestía team' },
  { id: 'registro',     es: 'Registro de viajeros', en: 'Traveller registration' },
  { id: 'previaje',     es: 'Información sobre dónde está Hestía', en: 'Information about where Hestía is located' },
  { id: 'tiempo',       es: 'El tiempo que te espera', en: 'The weather that awaits you' },
  { id: 'expectativas', es: 'Qué puedes esperar de Hestía', en: 'What you can expect from Hestía' },
  { id: 'llegada',      es: 'Comienza tu viaje hasta Hestía', en: 'Your journey to Hestía begins' },
  { id: 'wifi',         es: 'Tu WiFi',          en: 'Your WiFi' },
  { id: 'limpieza',     es: 'Limpieza',         en: 'Cleaning' },
  { id: 'normas',       es: 'Normas de Hestía', en: 'Hestía house rules' },
  { id: 'mascotas',     es: 'Viajar con mascota', en: 'Travelling with a pet' },
  { id: 'salon',        es: 'Tu salón',         en: 'Your living room' },
  { id: 'cocina',       es: 'Tu cocina',        en: 'Your kitchen' },
  { id: 'dormitorios',  es: 'Tus dormitorios',  en: 'Your bedrooms' },
  { id: 'banos',        es: 'Tus baños',        en: 'Your bathrooms' },
  { id: 'terraza',      es: 'Tu terraza',       en: 'Your terrace' },
  { id: 'urbanizacion', es: 'Tu urbanización',  en: 'Your complex' },
  { id: 'alrededores',  es: 'Alrededores',      en: 'Surroundings' },
  { id: 'lugares',         es: 'Lugares de interés',  en: 'Places of interest' },
  { id: 'supermercados',   es: 'Supermercados',       en: 'Supermarkets' },
  { id: 'sabores',         es: 'Sabores',             en: 'Tastes' },
  { id: 'pueblos',      es: 'Pueblos y cultura', en: 'Towns & culture' },
  { id: 'mar-playas',   es: 'Mar y playas',     en: 'Sea & beaches' },
  { id: 'planes',       es: 'Planes y excursiones', en: 'Things to do' },
  { id: 'mercados',     es: 'Mercados y compras', en: 'Markets & shops' },
  { id: 'salud',        es: 'Salud',              en: 'Health' },
  { id: 'movilidad',    es: 'Gasolineras y carga eléctrica', en: 'Fuel & EV charging' },
  { id: 'telefonos',    es: 'Teléfonos',        en: 'Useful phones' },
  { id: 'descuentos',   es: 'Recomendados con descuento', en: 'Recommended, with a discount' },
  { id: 'feedback',     es: 'Tu salida de Hestía', en: 'Your departure from Hestía' },
];

// Agrupación temática del índice: en vez de una lista plana de capítulos
// (que abruma), se presentan en partes con un orden de lectura natural.
// Los ids deben ir en el mismo orden que GUIDE_SECTIONS para que la numeración
// del índice y del cuerpo coincidan.
const GUIDE_GROUPS = [
  { es: 'Primeros pasos en tu reserva', en: 'First steps in your booking',
    descEs: 'Quiénes somos y quién hay detrás de tu estancia.',
    descEn: 'Who we are and who is behind your stay.',
    ids: ['bienvenida', 'equipo'] },
  { es: 'Antes de tu estancia', en: 'Before your stay',
    descEs: 'El registro obligatorio, qué esperar del viaje y cómo llegar hasta la puerta.',
    descEn: 'Mandatory registration, what to expect from the trip and how to get to the door.',
    ids: ['registro', 'previaje', 'tiempo', 'expectativas', 'llegada'] },
  { es: 'Tu Hestía',         en: 'Your Hestía',
    descEs: 'El WiFi y cómo funciona cada rincón de tu casa, estancia a estancia.',
    descEn: 'The WiFi and how every corner of your home works, room by room.',
    ids: ['wifi', 'limpieza', 'normas', 'mascotas', 'salon', 'cocina', 'dormitorios', 'banos', 'terraza', 'urbanizacion'] },
  { es: 'Cosas para disfrutar la zona', en: 'Things to enjoy around the area',
    descEs: 'Lo que tienes a un paso, y lo que merece una salida: orientarte, comprar, comer bien, pueblos, playas y planes.',
    descEn: 'What is a step away, and what is worth a trip out: getting oriented, shopping, eating well, towns, beaches and plans.',
    ids: ['alrededores', 'lugares', 'supermercados', 'sabores', 'pueblos', 'mar-playas', 'planes'] },
  { es: 'Otros servicios y ayuda', en: 'Other services & help',
    descEs: 'Mercados, salud, repostaje y teléfonos, por si acaso.',
    descEn: 'Markets, health, fuel and phones, just in case.',
    ids: ['mercados', 'salud', 'movilidad', 'telefonos', 'descuentos'] },
  { es: 'Tu salida de Hestía', en: 'Your departure from Hestía',
    descEs: 'Cómo dejarlo todo, cómo te ayudamos hasta el final y por qué tu valoración nos importa.',
    descEn: 'How to leave everything, how we help you right to the end, and why your rating matters to us.',
    ids: ['feedback'] },
];

// Atajos de la guía en móvil: botones grandes que saltan directos al capítulo.
const GUIDE_SHORTCUTS = [
  { es: 'Lo esencial', en: 'The essentials', items: [
    { id: 'registro',    icon: 'doc',     es: 'Registro de viajeros', en: 'Traveller registration' },
    { id: 'llegada',     icon: 'car',     es: 'Cómo llegar',          en: 'Getting here' },
    { id: 'wifi',        icon: 'wifi',    es: 'WiFi',                 en: 'WiFi' },
    { id: 'normas',      icon: 'clipboard', es: 'Normas',             en: 'House rules' },
    { id: 'telefonos',   icon: 'phone',   es: 'Teléfonos',            en: 'Useful phones' },
    { id: 'feedback',    icon: 'luggage', es: 'Tu salida',            en: 'Your departure' },
  ] },
  { es: 'Tu casa', en: 'Your home', items: [
    { id: 'salon',        icon: 'sofa',    es: 'Salón',        en: 'Living room' },
    { id: 'cocina',       icon: 'cooktop', es: 'Cocina',       en: 'Kitchen' },
    { id: 'dormitorios',  icon: 'bed',     es: 'Dormitorios',  en: 'Bedrooms' },
    { id: 'banos',        icon: 'bath',    es: 'Baños',        en: 'Bathrooms' },
    { id: 'terraza',      icon: 'sun',     es: 'Terraza',      en: 'Terrace' },
    { id: 'urbanizacion', icon: 'pool',    es: 'Urbanización', en: 'Complex' },
  ] },
  { es: 'La zona', en: 'The area', items: [
    { id: 'lugares',        icon: 'pin',      es: 'Lugares de interés',   en: 'Places of interest' },
    { id: 'sabores',        icon: 'fork',     es: 'Dónde comer',          en: 'Where to eat' },
    { id: 'mar-playas',     icon: 'umbrella', es: 'Playas',               en: 'Beaches' },
    { id: 'planes',         icon: 'ticket',   es: 'Planes y excursiones', en: 'Things to do' },
    { id: 'supermercados',  icon: 'cart',     es: 'Supermercados',        en: 'Supermarkets' },
    { id: 'salud',          icon: 'cross',    es: 'Salud',                en: 'Health' },
  ] },
];

// Fuente única de la numeración parte.capítulo (ej. "03.01"): se calcula
// una sola vez a partir de GUIDE_GROUPS, para que el índice lateral y la
// miga de pan (guideCrumb) muestren siempre el mismo número que el
// contador CSS del cuerpo (.ag-section-num), sin dos fuentes de verdad
// que se puedan desincronizar.
const GUIDE_SECTION_NUM = {};
GUIDE_GROUPS.forEach((g, gi) => {
  g.ids.forEach((id, idx) => {
    GUIDE_SECTION_NUM[id] = `${String(gi + 1).padStart(2, '0')}.${String(idx + 1).padStart(2, '0')}`;
  });
});

// ── El tiempo en la guía: previsión a 14 días + clima medio de los próximos
// 12 meses. _WMO_SKY, _VERA_LAT/_VERA_LON viven en shared.jsx (mismo origen
// que el widget "Hoy en Vera Playa" de la Home): un único punto de verdad
// para el mapeo de códigos de tiempo y las coordenadas.
const GuideWeather14d = ({ lang }) => {
  const [days, setDays] = React.useState(null);   // null=cargando, false=falló
  React.useEffect(() => {
    let alive = true;
    const CACHE_KEY = 'hestia-guide-forecast14-v1';
    const CACHE_MS = 60 * 60 * 1000;
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (cached && (Date.now() - cached.t) < CACHE_MS) { setDays(cached.v); return; }
    } catch (_) {}
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${_VERA_LAT}&longitude=${_VERA_LON}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Europe%2FMadrid&forecast_days=14`;
    fetch(url).then(r => r.ok ? r.json() : null).then(j => {
      if (!alive) return;
      if (!j || !j.daily || !Array.isArray(j.daily.time)) { setDays(false); return; }
      const v = j.daily.time.map((d, i) => ({
        date: d,
        max: Math.round(j.daily.temperature_2m_max[i]),
        min: Math.round(j.daily.temperature_2m_min[i]),
        code: j.daily.weather_code[i],
      }));
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), v })); } catch (_) {}
      setDays(v);
    }).catch(() => { if (alive) setDays(false); });
    return () => { alive = false; };
  }, []);

  if (days === false) return null;
  const DOW = lang === 'es' ? ['D','L','M','X','J','V','S'] : ['S','M','T','W','T','F','S'];
  return (
    <div className="ag-wthr14">
      <span className="ag-cat-label">{lang === 'es' ? 'El tiempo estos días' : 'Weather these days'}</span>
      {days === null ? (
        <p className="ag-para">{lang === 'es' ? 'Consultando la previsión…' : 'Checking the forecast…'}</p>
      ) : (
        <div className="ag-wthr14-scroll">
          {days.map((d) => {
            const sky = _WMO_SKY(d.code);
            const dow = DOW[new Date(d.date + 'T12:00:00Z').getUTCDay()];
            const dnum = +d.date.slice(8, 10);
            return (
              <div key={d.date} className="ag-wthr14-day">
                <span className="ag-wthr14-dow">{dow}</span>
                <span className="ag-wthr14-num">{dnum}</span>
                <HiIcon name={sky.icon} size={20} />
                <span className="ag-wthr14-temps"><strong>{d.max}°</strong> {d.min}°</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Carrusel de clima: media histórica orientativa de cada uno de los próximos
// 12 meses (empezando por el mes actual), leída de data/climate-monthly.json.
// No es una previsión real a un año (nadie la tiene): es "qué suele hacer"
// cada mes que viene, útil para hacerse una idea al planear la maleta.
const GuideClimateChart = ({ lang }) => {
  const [clim, setClim] = React.useState(null);
  React.useEffect(() => {
    fetch('data/climate-monthly.json').then(r => r.ok ? r.json() : null)
      .then(j => setClim(j && Array.isArray(j.months) ? j : false))
      .catch(() => setClim(false));
  }, []);
  if (!clim) return null;
  const MONTH_ES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const MONTH_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const MONTHS = lang === 'es' ? MONTH_ES : MONTH_EN;
  const nowM = new Date().getUTCMonth();   // 0-11
  const order = Array.from({ length: 12 }, (_, i) => (nowM + i) % 12);
  const maxAvg = Math.max(...clim.months.map(m => m.avg));
  return (
    <div className="ag-climate">
      <span className="ag-cat-label">{lang === 'es' ? 'Cómo suele estar el tiempo, mes a mes' : 'What the weather is usually like, month by month'}</span>
      <div className="ag-climate-scroll">
        {order.map((mi, i) => {
          const m = clim.months.find(x => x.m === mi + 1);
          if (!m) return null;
          const h = Math.max(18, Math.round((m.avg / maxAvg) * 100));
          return (
            <div key={mi} className={`ag-climate-bar${i === 0 ? ' is-now' : ''}`}>
              <span className="ag-climate-avg">{Math.round(m.avg)}°</span>
              <span className="ag-climate-col" style={{ height: `${h}px` }} />
              <span className="ag-climate-lbl">{MONTHS[mi]}</span>
            </div>
          );
        })}
      </div>
      <p className="ag-climate-note">
        {lang === 'es'
          ? 'Media orientativa por temporada, no una previsión exacta: sirve para hacerte una idea de qué ropa meter en la maleta.'
          : 'A seasonal average, not an exact forecast: useful to get a feel for what to pack.'}
      </p>
    </div>
  );
};

// Dónde comer/cenar cuando faltan entre 3 y 1 hora para Vera Playa, por
// carretera de acceso. Los enlaces abren una búsqueda en vivo de Google Maps.
const ARRIVAL_EATS = {
  es: {
    title: 'De camino a casa: dónde parar cuando ya falta poco',
    intro: 'El viaje también es parte de Hestía. En el último tramo, cuando os quedan entre tres y una hora, aquí tenéis dónde comer algo rico, ver un sitio que merezca la pena o comprar producto típico, según por dónde vengáis. Para que lleguéis a casa con el viaje ya disfrutado.',
    closer: 'Y al terminar la última curva, Hestía os espera. El viaje acaba justo donde empieza vuestro descanso.',
    eatLabel: 'Para comer',
    breakLabel: 'Paradas cortas',
    kinds: { ver: 'Ver', comprar: 'Comprar', descansar: 'Descansar' },
    routes: [
      { road: 'Por el norte y Levante (A-7, desde Alicante/Murcia)',
        stops: [
          { name: 'Arrocería El Grano de Oro', town: 'Albatera (Alicante) · a ~2 h', note: 'Arroces al horno y paellas a la brasa de sarmiento. Pide el arroz con conejo.', q: 'Arrocería El Grano de Oro Albatera' },
          { name: 'Tapeo en el centro', town: 'Murcia · a ~1 h', note: 'Plaza de las Flores y Santo Domingo: marinera, zarangollo y michirones.', q: 'Plaza de las Flores Murcia tapas' },
          { name: 'La Cofradía', town: 'Lorca · a ~50 min', note: 'Taberna típica murciana con producto local. Última parada grande antes de Vera.', q: 'La Cofradía taberna típica Lorca' },
        ],
        breaks: [
          { kind: 'ver', name: 'Castillo de Lorca (Fortaleza del Sol)', town: 'Lorca · a ~50 min', note: 'Una vuelta corta por la fortaleza y el casco barroco, con buenas vistas del valle.', q: 'Castillo de Lorca Fortaleza del Sol' },
          { kind: 'comprar', name: 'Dulces de convento y obradores', town: 'Lorca · a ~50 min', note: 'Repostería artesana del centro (yemas, mantecados, suspiros) para llevar.', q: 'pastelería tradicional centro Lorca' },
          { kind: 'ver', name: 'Geoda gigante de Pulpí', town: 'Pulpí · a ~35 min', note: 'Una de las geodas visitables más grandes del mundo. Visita guiada corta, reserva antes de ir. Perfecta para estirar las piernas casi llegando.', q: 'Geoda de Pulpí entradas' },
        ] },
      { road: 'Por el oeste e interior (A-92, desde Granada)',
        stops: [
          { name: 'Mesón Granadul I', town: 'Guadix · a ~1 h 40', note: 'Jamón y quesos de la zona, cocina mediterránea; también venden producto para llevar.', q: 'Mesón Granadul Guadix A-92' },
          { name: 'Los Cántaros / La Parra', town: 'Baza · a ~1 h 10', note: 'Tapeo granadino en el centro histórico: huevos rotos, presa ibérica.', q: 'restaurante Los Cántaros Baza Granada' },
        ],
        breaks: [
          { kind: 'ver', name: 'Barrio de cuevas y catedral', town: 'Guadix · a ~1 h 40', note: 'Casas cueva habitadas y mirador del Cerro de la Bola; una parada corta con mucho encanto.', q: 'barrio de cuevas Guadix mirador Cerro de la Bola' },
          { kind: 'comprar', name: 'Cerámica de Guadix', town: 'Guadix · a ~1 h 40', note: 'Alfarería accitana de barro vidriado, muy típica de la zona, para llevaros una pieza.', q: 'cerámica alfarería Guadix' },
          { kind: 'descansar', name: 'Casco histórico de Baza', town: 'Baza · a ~1 h 10', note: 'Plaza Mayor, baños árabes y sitios de tapeo para un respiro a media tarde.', q: 'casco histórico Baza plaza mayor' },
        ] },
      { road: 'Por la costa (A-7, desde Almería/Málaga o el aeropuerto)',
        stops: [
          { name: 'Akalá', town: 'Almería capital · a ~1 h', note: 'Arrocería en el paseo marítimo: arroz del señorito, meloso con bogavante.', q: 'Akalá arrocería Almería' },
          { name: 'La Encina', town: 'Almería capital · a ~1 h', note: 'De lo mejor para tapear en Almería, junto a la Alcazaba; cocina almeriense de solera.', q: 'La Encina Almería tapas Alcazaba' },
        ],
        breaks: [
          { kind: 'ver', name: 'Alcazaba de Almería', town: 'Almería capital · a ~1 h', note: 'La segunda fortaleza musulmana más grande de España, con entrada gratuita y vistas al mar. Visita corta muy rentable.', q: 'Alcazaba de Almería' },
          { kind: 'comprar', name: 'Cerámica y jarapas de Níjar', town: 'Níjar · a ~45 min', note: 'El producto más típico de la zona: alfombras de trapo (jarapas) y cerámica pintada a mano. Pueblo bonito para un paseo corto.', q: 'cerámica jarapas Níjar' },
          { kind: 'comprar', name: 'Mercado Central de Almería', town: 'Almería capital · a ~1 h', note: 'Edificio de hierro de 1893: pescado, gamba roja y verduras de la huerta para llevar, con bares para picar algo.', q: 'Mercado Central Almería' },
        ] },
    ],
  },
  en: {
    title: 'On the way home: where to stop as you get close',
    intro: 'The journey is part of Hestía too. On the final stretch, when you are between three and one hour away, here is where to eat something good, see somewhere worthwhile or buy a typical local product, depending on your route. So you arrive home having already enjoyed the trip.',
    closer: 'And as you round the last bend, Hestía is waiting. The journey ends exactly where your rest begins.',
    eatLabel: 'To eat',
    breakLabel: 'Short stops',
    kinds: { ver: 'See', comprar: 'Buy', descansar: 'Rest' },
    routes: [
      { road: 'From the north & Levante (A-7, from Alicante/Murcia)',
        stops: [
          { name: 'Arrocería El Grano de Oro', town: 'Albatera (Alicante) · ~2 h away', note: 'Oven-baked rice and wood-fired paellas. Try the rice with rabbit.', q: 'Arrocería El Grano de Oro Albatera' },
          { name: 'Tapas in the old town', town: 'Murcia · ~1 h away', note: 'Plaza de las Flores and Santo Domingo: marinera, zarangollo and michirones.', q: 'Plaza de las Flores Murcia tapas' },
          { name: 'La Cofradía', town: 'Lorca · ~50 min away', note: 'Traditional Murcian tavern with local produce. Last big stop before Vera.', q: 'La Cofradía taberna típica Lorca' },
        ],
        breaks: [
          { kind: 'ver', name: 'Lorca Castle (Fortaleza del Sol)', town: 'Lorca · ~50 min away', note: 'A short walk around the fortress and the baroque old town, with good views over the valley.', q: 'Castillo de Lorca Fortaleza del Sol' },
          { kind: 'comprar', name: 'Convent sweets & bakeries', town: 'Lorca · ~50 min away', note: 'Handmade pastries in the centre (yemas, mantecados, suspiros) to take with you.', q: 'pastelería tradicional centro Lorca' },
          { kind: 'ver', name: 'Giant Geode of Pulpí', town: 'Pulpí · ~35 min away', note: 'One of the largest visitable geodes in the world. Short guided visit, book ahead. Perfect to stretch your legs almost there.', q: 'Geoda de Pulpí entradas' },
        ] },
      { road: 'From the west & inland (A-92, from Granada)',
        stops: [
          { name: 'Mesón Granadul I', town: 'Guadix · ~1 h 40 away', note: 'Local ham and cheese, Mediterranean cooking; they also sell produce to take away.', q: 'Mesón Granadul Guadix A-92' },
          { name: 'Los Cántaros / La Parra', town: 'Baza · ~1 h 10 away', note: 'Granada-style tapas in the old town: huevos rotos, Iberian pork.', q: 'restaurante Los Cántaros Baza Granada' },
        ],
        breaks: [
          { kind: 'ver', name: 'Cave quarter & cathedral', town: 'Guadix · ~1 h 40 away', note: 'Inhabited cave houses and the Cerro de la Bola viewpoint; a short, charming stop.', q: 'barrio de cuevas Guadix mirador Cerro de la Bola' },
          { kind: 'comprar', name: 'Guadix pottery', town: 'Guadix · ~1 h 40 away', note: 'Local glazed earthenware, very typical of the area, to take a piece home.', q: 'cerámica alfarería Guadix' },
          { kind: 'descansar', name: 'Baza old town', town: 'Baza · ~1 h 10 away', note: 'Plaza Mayor, Arab baths and tapas spots for a mid-afternoon break.', q: 'casco histórico Baza plaza mayor' },
        ] },
      { road: 'Along the coast (A-7, from Almería/Málaga or the airport)',
        stops: [
          { name: 'Akalá', town: 'Almería city · ~1 h away', note: 'Seafront rice restaurant: arroz del señorito, soupy rice with lobster.', q: 'Akalá arrocería Almería' },
          { name: 'La Encina', town: 'Almería city · ~1 h away', note: 'Some of the best tapas in Almería, by the Alcazaba; classic Almería cooking.', q: 'La Encina Almería tapas Alcazaba' },
        ],
        breaks: [
          { kind: 'ver', name: 'Alcazaba of Almería', town: 'Almería city · ~1 h away', note: 'The second-largest Muslim fortress in Spain, free entry and sea views. A short, rewarding visit.', q: 'Alcazaba de Almería' },
          { kind: 'comprar', name: 'Níjar pottery & jarapas', town: 'Níjar · ~45 min away', note: 'The most typical craft around here: rag rugs (jarapas) and hand-painted ceramics. A pretty village for a short walk.', q: 'cerámica jarapas Níjar' },
          { kind: 'comprar', name: 'Almería Central Market', town: 'Almería city · ~1 h away', note: '1893 ironwork hall: fish, red prawns and garden vegetables to take away, with bars for a bite.', q: 'Mercado Central Almería' },
        ] },
    ],
  },
};

// Primeros auxilios básicos ante los percances más típicos de una estancia
// de playa/verano en Vera. No sustituye asistencia médica: siempre que haya
// duda real, se llama al 112. Contenido orientativo, no un protocolo clínico.
const EMERGENCY_CARDS = [
  {
    id: 'medusa',
    icon: 'wave',
    es: {
      title: 'Picadura de medusa',
      steps: [
        'Sal del agua y no frotes la zona.',
        'Retira los restos de tentáculo con el borde de una tarjeta o unas pinzas, nunca con la mano desnuda.',
        'Enjuaga con agua de mar (nunca con agua dulce ni con orina, un mito que no funciona y puede empeorarlo).',
        'Si tienes agua caliente a mano (no quemando, unos 40°), sumerge la zona 20-30 min: alivia bastante el dolor.',
      ],
      escalate: 'Llama al 112 si cuesta respirar, hay hinchazón que se extiende, mareo, o la picadura afecta a cara, ojos o una zona muy amplia.',
    },
    en: {
      title: 'Jellyfish sting',
      steps: [
        'Get out of the water and avoid rubbing the area.',
        'Remove any tentacle remains with the edge of a card or tweezers, never with your bare hand.',
        'Rinse with seawater (never fresh water or urine, a myth that does not work and can make it worse).',
        'If you have warm water at hand (warm, not scalding, around 40°), soak the area 20-30 min: it eases the pain a lot.',
      ],
      escalate: 'Call 112 if breathing feels difficult, the swelling is spreading, you feel dizzy, or the sting affects the face, eyes or a large area.',
    },
  },
  {
    id: 'picadura',
    icon: 'cross',
    es: {
      title: 'Picadura de avispa, abeja o araña',
      steps: [
        'Si ha quedado el aguijón, retíralo raspando con una tarjeta (no lo aprietes con los dedos, inyecta más veneno).',
        'Lava con agua y jabón y aplica frío local (hielo envuelto en un paño) para bajar la hinchazón y el picor.',
        'Un antihistamínico oral, si tenéis, ayuda con la reacción local.',
        'Las arañas realmente peligrosas son muy raras por aquí: lo habitual es escozor local que pasa en un día o dos.',
      ],
      escalate: 'Llama al 112 si la hinchazón avanza rápido más allá de la zona picada, cuesta respirar o tragar, hay mareo, o aparece urticaria por todo el cuerpo (puede ser una reacción alérgica grave).',
    },
    en: {
      title: 'Wasp, bee or spider bite',
      steps: [
        'If the stinger is still in, scrape it out with a card (do not pinch it out, that injects more venom).',
        'Wash with soap and water and apply local cold (ice wrapped in a cloth) to bring down swelling and itching.',
        'An oral antihistamine, if you have one, helps with the local reaction.',
        'Genuinely dangerous spiders are very rare around here: the usual outcome is local soreness that fades in a day or two.',
      ],
      escalate: 'Call 112 if the swelling spreads fast beyond the bite area, breathing or swallowing feels difficult, you feel dizzy, or hives break out all over the body (can be a serious allergic reaction).',
    },
  },
  {
    id: 'calor',
    icon: 'thermometer',
    es: {
      title: 'Insolación y golpe de calor',
      steps: [
        'Con dolor de cabeza, mareo, sudoración intensa o náuseas: es agotamiento por calor. Lleva a la persona a la sombra o a un sitio fresco, afloja la ropa y ofrece agua a sorbos.',
        'Paños húmedos y fríos en cuello, nuca, muñecas e ingles ayudan a bajar la temperatura más rápido.',
        'El golpe de calor es distinto y más grave: piel muy caliente pero seca (deja de sudar), confusión o desorientación.',
      ],
      escalate: 'Si hay confusión, la piel está seca y muy caliente, o pierde el conocimiento: llama al 112 ya mismo y empieza a enfriar activamente (agua fría, ventilador, hielo en cuello y axilas) mientras llega ayuda. No des líquidos si la persona no está consciente.',
    },
    en: {
      title: 'Sunstroke and heatstroke',
      steps: [
        'Headache, dizziness, heavy sweating or nausea: that is heat exhaustion. Move the person to shade or somewhere cool, loosen clothing and offer small sips of water.',
        'Cool, damp cloths on the neck, wrists and groin help bring the temperature down faster.',
        'Heatstroke is different and more serious: skin that is very hot but dry (sweating stops), confusion or disorientation.',
      ],
      escalate: 'If there is confusion, dry and very hot skin, or loss of consciousness: call 112 right away and start active cooling (cold water, a fan, ice on the neck and armpits) while help arrives. Do not give fluids if the person is not conscious.',
    },
  },
  {
    id: 'lipotimia',
    icon: 'heart',
    es: {
      title: 'Mareo y lipotimia (desmayo)',
      steps: [
        'Si alguien nota que se marea y va a desmayarse, siéntalo con la cabeza entre las rodillas o túmbalo con las piernas elevadas.',
        'Afloja ropa ajustada (cuello, cinturón) y dale aire.',
        'Si se recupera sola en segundos, sin golpe en la caída y sin otros síntomas, no suele ser grave: que descanse y beba agua.',
      ],
      escalate: 'Llama al 112 si no recupera la consciencia en uno o dos minutos, se ha golpeado la cabeza al caer, hay dolor en el pecho o falta de aire, o se repiten los desmayos.',
    },
    en: {
      title: 'Dizziness and fainting',
      steps: [
        'If someone feels faint and about to pass out, sit them down with their head between their knees, or lay them down with legs raised.',
        'Loosen tight clothing (collar, belt) and let them get some air.',
        'If they come round on their own within seconds, did not hit their head falling and have no other symptoms, it is usually not serious: let them rest and drink water.',
      ],
      escalate: 'Call 112 if consciousness does not return within one or two minutes, they hit their head falling, there is chest pain or shortness of breath, or fainting happens repeatedly.',
    },
  },
];

// Mapeo de qué categorías van en cada sección temática.
// El bloque 'alrededores' queda solo con intro/mapa/fuentes oficiales.
const SECTION_CATS = {
  supermercados: ['super'],
  sabores:     ['michelin', 'restaurant', 'bar', 'fish', 'celiac'],
  pueblos:     ['town', 'bookshop'],
  'mar-playas':['beach', 'beach-hard', 'beach-srvc', 'beach-nude', 'beach-dog'],
  planes:      ['gem', 'water', 'adventure', 'trek', 'leisure', 'bodega'],
  mercados:    ['abasto', 'market'],
  salud:       ['health', 'vet', 'pet-board', 'pet-shop', 'physio', 'pharmacy', 'coworking', 'laundry', 'atm'],
  movilidad:   ['fuel', 'ev-charge'],
};
const CAT_TO_SECTION = Object.fromEntries(
  Object.entries(SECTION_CATS).flatMap(([sec, cats]) => cats.map(cat => [cat, sec]))
);

// ----- Categorías de lugares (icono + color brand + etiqueta bilingüe) -----
// Color: 1 token de la paleta corporativa por categoría. Icono: emoji
// neutro que ya forma parte del set Unicode (sin assets externos).
const CATEGORIES = [
  { id: 'home',        es: 'Hestía',                 en: 'Hestía',                color: 'var(--ber-dk)',  icon: '🏠' },
  { id: 'restaurant',  es: 'Restaurantes',           en: 'Restaurants',           color: 'var(--vt)',      icon: '🍽️' },
  { id: 'michelin',    es: 'Guía Michelin 2025',     en: 'Michelin Guide 2025',   color: 'var(--vs)',      icon: '⭐' },
  { id: 'celiac',      es: 'Restaurantes celíacos',  en: 'Gluten-free dining',    color: 'var(--vt2)',     icon: '🌾' },
  { id: 'bar',         es: 'Copas y chiringuitos',   en: 'Bars & beach bars',     color: 'var(--vs)',      icon: '🍹' },
  { id: 'beach',       es: 'Playas',                 en: 'Beaches',               color: 'var(--sol)',     icon: '🏖️' },
  { id: 'beach-dog',   es: 'Playas para perros',     en: 'Dog-friendly beaches',  color: 'var(--vm)',      icon: '🐕' },
  { id: 'beach-nude',  es: 'Playas naturistas',      en: 'Naturist beaches',      color: 'var(--bug)',     icon: '🌞' },
  { id: 'beach-srvc',  es: 'Playas con servicios',   en: 'Beaches with services', color: 'var(--tur)',     icon: '🛟' },
  { id: 'beach-hard',  es: 'Playas de difícil acceso', en: 'Hard-access beaches', color: 'var(--vio)',     icon: '🧗' },
  { id: 'super',       es: 'Supermercados',          en: 'Supermarkets',          color: 'var(--vm2)',     icon: '🛒' },
  { id: 'fish',        es: 'Producto fresco · pescado, carne, pan',  en: 'Fresh produce · fish, meat, bread', color: 'var(--sol-text)', icon: '🐟' },
  { id: 'pharmacy',    es: 'Farmacias',              en: 'Pharmacies',            color: 'var(--alb)',     icon: '💊' },
  { id: 'health',      es: 'Centros de salud y urgencias', en: 'Health centres & ER', color: 'var(--err)',  icon: '🏥' },
  { id: 'vet',         es: 'Veterinarios',           en: 'Vets',                  color: 'var(--vm)',      icon: '🩺' },
  { id: 'physio',      es: 'Fisioterapia',           en: 'Physiotherapy',         color: 'var(--vio)',     icon: '💆' },
  { id: 'pet-board',   es: 'Guarderías y residencias de animales', en: 'Pet boarding & daycare', color: 'var(--vt2)', icon: '🐾' },
  { id: 'pet-shop',    es: 'Tiendas de animales',    en: 'Pet shops',             color: 'var(--vs2)',     icon: '🛍️' },
  { id: 'gem',       es: 'Visitas únicas',      en: 'Unique visits',     color: 'var(--sol)',    icon: '🗺️' },
  { id: 'water',     es: 'Agua y costa',        en: 'Water & coast',     color: 'var(--tur)',    icon: '🌊' },
  { id: 'adventure', es: 'Aventura',            en: 'Adventure',         color: 'var(--err)',    icon: '⚡' },
  { id: 'trek',      es: 'Rutas y senderismo',  en: 'Hiking & trails',   color: 'var(--vm2)',    icon: '🥾' },
  { id: 'leisure',   es: 'Ocio y familia',      en: 'Leisure & family',  color: 'var(--vs2)',    icon: '🎭' },
  { id: 'bodega',      es: 'Bodegas y enoturismo',   en: 'Wineries & wine tours', color: 'var(--ber)',     icon: '🍷' },
  { id: 'town',        es: 'Pueblos',                en: 'Towns',                 color: 'var(--vt-dk)',   icon: '🏘️' },
  { id: 'bookshop',    es: 'Librerías',              en: 'Bookshops',             color: 'var(--sie)',     icon: '📚' },
  { id: 'abasto',      es: 'Mercados de abastos',    en: 'Covered markets',       color: 'var(--vt-dk)',   icon: '🏪' },
  { id: 'market',      es: 'Mercadillos',            en: 'Street markets',        color: 'var(--vs-dk)',   icon: '🧺' },
  { id: 'fuel',        es: 'Gasolineras',            en: 'Petrol stations',       color: 'var(--ber-lt)',  icon: '⛽' },
  { id: 'ev-charge',   es: 'Puntos de carga eléctrica', en: 'EV charging points', color: 'var(--teal-dk)', icon: '🔌' },
  { id: 'coworking',   es: 'Coworking y teletrabajo', en: 'Coworking & remote work', color: 'var(--vt-dk)', icon: '💻' },
  { id: 'laundry',     es: 'Lavanderías y tintorerías', en: 'Laundry & dry cleaning', color: 'var(--vt2)',  icon: '👕' },
  { id: 'atm',         es: 'Cajeros y bancos',       en: 'ATMs & banks',          color: 'var(--vs-dk)',   icon: '🏧' },
];

// Icono propio de marca por categoría (set Hestía). Sustituye al emoji.
const GUIDE_CAT_HI = {
  home: 'home', restaurant: 'fork', michelin: 'award', celiac: 'wheat',
  bar: 'cocktail', beach: 'umbrella', 'beach-dog': 'paw', 'beach-nude': 'sun',
  'beach-srvc': 'lifebuoy', 'beach-hard': 'mountain', super: 'cart', fish: 'fish',
  pharmacy: 'pill', health: 'cross', vet: 'stethoscope', physio: 'heart',
  'pet-board': 'paw', 'pet-shop': 'cart', gem: 'gem', water: 'wave', adventure: 'spark', trek: 'boot',
  leisure: 'ticket', bodega: 'wine', town: 'buildings', bookshop: 'book',
  abasto: 'shop', market: 'basket', fuel: 'fuel', 'ev-charge': 'plug',
  coworking: 'laptop', laundry: 'shirt', atm: 'card',
};
CATEGORIES.forEach(c => { c.hi = GUIDE_CAT_HI[c.id] || 'pin'; });

// Mapa maestro emoji→icono de marca para texto de la guía (servicios de playa,
// accesos, cómo llegar, platos, normas, temas). La clave normaliza el variation
// selector (U+FE0F). Los platos comparten icono (fork): el nombre los distingue.
const GUIDE_EMOJI_HI = {
  '🚗': 'car', '🚶': 'walk', '🚌': 'bus', '🚆': 'train', '✈': 'plane', '🚲': 'bike', '⛵': 'boat',
  '🚿': 'shower', '🛟': 'lifebuoy', '🍹': 'cocktail', '🛏': 'bed', '🚻': 'toilet', '♿': 'accessible',
  '🏊': 'pool', '🪑': 'chair', '🚪': 'door', '🛎': 'bell', '🕒': 'clock', '🤫': 'mute', '🚭': 'nosmoking',
  '🌬': 'wind', '🧹': 'broom', '👙': 'umbrella', '🧳': 'luggage', '📞': 'phone', '📍': 'pin',
  '🧗': 'mountain', '🥾': 'boot', '⭐': 'star-fill', '🌿': 'olive', '🍴': 'fork', '🍽': 'fork', '🏛': 'buildings',
  '📜': 'doc', '📝': 'doc', '✦': 'spark', '⛰': 'mountain', '☕': 'coffee', '🏖': 'umbrella', '🛒': 'cart',
  '🐾': 'paw', '🐕': 'paw', '🧺': 'basket', '🐟': 'fish', '🎭': 'ticket', '🏰': 'shield', '🏯': 'shield',
  '🌊': 'wave', '🌾': 'wheat', '💊': 'pill', '🏥': 'cross', '🩺': 'stethoscope', '💆': 'heart',
  '🗺': 'pin', '⚡': 'spark', '🍷': 'wine', '🏘': 'buildings', '📚': 'book', '🏪': 'shop', '🛍': 'bag', '⛽': 'fuel',
  '🔌': 'plug', '💻': 'laptop', '👕': 'shirt', '🏧': 'card', '🌞': 'sun', '🌅': 'sun', '☀': 'sun',
  '🍝': 'fork', '🍲': 'fork', '🥘': 'fork', '🦐': 'fish', '🍤': 'fish', '🍋': 'fork', '🥖': 'fork',
  '🥧': 'fork', '🍞': 'fork', '🌶': 'fork', '🥬': 'fork', '🥣': 'fork', '🍵': 'coffee', '🐐': 'fork',
  '🐙': 'fish', '🍳': 'fork', '🥗': 'fork', '🐌': 'fork', '🥞': 'fork',
  '💶': 'euro', '🚼': 'baby', '👨‍👩‍👧': 'baby',
};
// Incluye ‍ (ZWJ) para que las familias emoji compuestas (👨‍👩‍👧, varios
// codepoints unidos) casen como UNA sola clave, no persona a persona.
const GUIDE_EMOJI_RE = /[\p{Extended_Pictographic}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]️?(?:‍[\p{Extended_Pictographic}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]️?)*/gu;
// Convierte una cadena con emojis a nodos React, sustituyendo cada emoji conocido
// por su icono de marca y dejando intacto el texto (y los emojis sin mapear).
const iconifyText = (text, size = 14) => {
  if (!text || typeof text !== 'string') return text;
  const out = [];
  let last = 0, m, k = 0;
  GUIDE_EMOJI_RE.lastIndex = 0;
  while ((m = GUIDE_EMOJI_RE.exec(text))) {
    const name = GUIDE_EMOJI_HI[m[0].replace(/️/g, '')];
    if (!name) continue;
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<HiIcon key={`i${k++}`} name={name} size={size} style={{ verticalAlign: '-2px' }} />);
    last = m.index + m[0].length;
  }
  if (!out.length) return text;
  if (last < text.length) out.push(text.slice(last));
  return out;
};

// ----- Lugares: nombre, categoría, descripción opcional, coords aproximadas, URL -----
// Las coordenadas son aproximadas (centroides de pueblos cuando no hay punto exacto).
// Cuando un goo.gl link está disponible, va en .url para el detalle.
//
// featured: true (✦ "Imperdible") NO se decide solo por la nota. Un sitio a
// cinco minutos con 4,3 le sirve más al huésped que uno a cien kilómetros con
// 4,7, y los chiringuitos de playa rara vez pasan de 4,4 en Google aunque se
// coma bien. El listón sube con la distancia a Hestía:
//   · hasta ~6 km (el día a día, se va andando o en cinco minutos): desde 4,3
//   · de 6 a 30 km: desde 4,5
//   · más de 30 km (excursión, cuesta medio día): desde 4,6
// Lo que sabemos por los huéspedes manda sobre la nota de Google: si nos
// dicen que se come bien, va marcado aunque la nota pública no acompañe.
// Los clásicos con historia también entran por derecho propio, aunque la
// nota se quede corta: Casa Puga (Almería, 1870) es imperdible por lo que
// es, no por su 4,5.
// Excepción sin matices: los servicios de utilidad (super, gasolinera, cajero,
// lavandería, farmacia, veterinario, centro de salud) nunca son imperdibles.
// Se usan por necesidad y ya tienen su propia categoría en la guía.
const PLACES = [
  // Hestía (centro del mapa), los 3 en Vera Playa
  // Coordenadas exactas extraídas de los Plus Codes que el usuario
  // pegó desde Google Maps (decodificadas a lat/lng centradas en cada
  // pin). Direcciones postales:
  //   · Mar     , C. Islas Canarias 7, Bloque 3 · 65HW+J3 Vera
  //   · Thalassa, C. Tomillo 2                  · 65MG+8C Playas de Vera
  //   · Salinas , Avda. Alcazaba 115, Pueblo Salinas Fase II · 65JJ+9P Playas de Vera
  { id: 'hestia-mar',     name: 'Hestía Vera Mar',      cat: 'home',  lat: 37.22883, lng: -1.80385 },
  { id: 'hestia-thalassa',name: 'Hestía Vera Thalassa', cat: 'home',  lat: 37.23336, lng: -1.82415 },
  { id: 'hestia-salinas', name: 'Hestía Vera Salinas',  cat: 'home',  lat: 37.23094, lng: -1.81860 },

  // Supermercados
  { id: 'coviran',        name: 'Covirán', desc: 'El más cercano (pequeño, andando), junto al hotel Vera Playa. Para básicos sin coger el coche.', cat: 'super', lat: 37.2230, lng: -1.8082 },
  { id: 'consum',         name: 'Consum (Vera Playa)', desc: 'Supermercado mediano a 5 min en coche. Sorpresa: tiene un buen surtido de productos británicos (cereales, salsas, té, alubias Heinz) por la afluencia inglesa de la zona.', specialty: 'estantería de productos UK: Marmite, Yorkshire Tea, baked beans, salsas Branston, mince pies en Navidad.', cat: 'super', url: 'https://goo.gl/maps/h6UvnBe3ATHpsPXbA', lat: 37.2197, lng: -1.8083 },
  { id: 'mercadona',      name: 'Mercadona Vera Playa', desc: 'Mercadona estándar a 5 min en coche. El más completo de la zona.', cat: 'super', url: 'https://goo.gl/maps/axi9Lb9xLp8yuVUR8', lat: 37.2137, lng: -1.8339 },
  { id: 'super-vera',     name: 'Vera pueblo (Dia · Lidl · Mercadona)', desc: 'Supermercados grandes en Vera pueblo, a 10 min en coche.', cat: 'super', lat: 37.2491, lng: -1.8639 },
  // Supermercados británicos / internacionales, para huéspedes UK que echen de menos lo de casa
  { id: 'iceland-vera',   name: 'Iceland Overseas (Vera Playa)', desc: 'Supermercado británico junto al complejo Vera Natura. Productos congelados, ready meals, té, salsas y dulces típicos de UK.', specialty: 'fish & chips congelados, Yorkshire puddings, scotch eggs, productos M&S y Tesco.', tip: 'Imprescindible para huéspedes ingleses con nostalgia. Hablan inglés en caja.', cat: 'super', lat: 37.2396, lng: -1.8564 },
  { id: 'quicksave',      name: 'Quicksave Britannia (Mojácar)', desc: 'Supermercado británico clásico de la Costa Almería. Surtido amplio de marcas UK que no encuentras en supermercado español.', specialty: 'embutidos ingleses (sausages, bacon Wiltshire), pasteles, panes especiales, repostería casera.', cat: 'super', lat: 37.1450, lng: -1.8540 },
  { id: 'thefoodco-vera', name: 'The Food Co. (British Supermarket) - Vera', desc: 'Supermercado británico junto a Iceland Overseas, cerca del complejo Vera Natura. Muy bien valorado (4,0★, 864 reseñas). Los compradores destacan la excelente carnicería española que hay dentro del propio establecimiento.', specialty: 'productos británicos importados junto a una carnicería española de calidad, poco habitual en un supermercado de este tipo.', cat: 'super', rating: 4.0, url: 'https://www.google.com/maps/search/?api=1&query=The+Food+Co.+British+Supermarket+Vera', lat: 37.2393, lng: -1.8564 },
  { id: 'aldi-vera',      name: 'Aldi (Vera pueblo)', desc: 'Cadena alemana low-cost. En Vera pueblo, a unos 10 min en coche desde Vera Playa.', specialty: 'productos alemanes (cerveza, embutidos, dulces) y precios bajos en básicos.', cat: 'super', lat: 37.2491, lng: -1.8639 },

  // Librerías
  { id: 'nobel',          name: 'Nobel', desc: 'Librería en Vera.', cat: 'bookshop', lat: 37.2491, lng: -1.8639 , featured: true },
  { id: 'macondo',        name: 'Macondo', desc: 'Librería en Mojácar.', cat: 'bookshop', lat: 37.1377, lng: -1.8523 , featured: true },

  // Restaurantes
  { id: 'riad-cabrera',   name: 'Riad Cabrera',     desc: 'Marroquí en Sierra Cabrera. Carretera de montaña, pero merece muchísimo la pena.', desc_en: 'Moroccan, in the Sierra Cabrera hills. A mountain road, but well worth it.', specialty: 'tagine de cordero con ciruelas, pastilla de pichón y té con menta en la terraza al atardecer.', tip: 'Reserva con tiempo y sube con luz: las curvas tienen su gracia, pero de noche cuestan.', tier: '€€€', cat: 'restaurant', rating: 4.6, lat: 37.1550, lng: -1.8700 , featured: true },
  { id: 'juan-moreno',    name: 'Juan Moreno',       desc: 'Sofisticado. Cocina de autor en Vera pueblo.', desc_en: 'Upscale. Chef-driven cooking in Vera village.', specialty: 'menú degustación con producto local, atún rojo de almadraba y arroces secos.', tier: '€€€', cat: 'restaurant', rating: 4.5, lat: 37.2495, lng: -1.8623 , featured: true },
  { id: 'terraza-carmona',name: 'Terraza Carmona',   desc: 'Cocina española moderna en Vera pueblo. Casa con historia.', desc_en: 'Modern Spanish cooking in Vera village. A house with history.', specialty: 'gurullos con conejo y caldero de pescado; postres caseros.', tier: '€€',  cat: 'restaurant', rating: 4.5, lat: 37.2486, lng: -1.8635 },
  { id: 'gateway-india',  name: 'Gateway to India',  desc: 'Hindú. Bueno y barato.', desc_en: 'Indian. Good and cheap.',                   specialty: 'cordero rogan josh, pollo tikka masala y pan naan de ajo.', tier: '€',   cat: 'restaurant', rating: 4.2, lat: 37.2195, lng: -1.8060 },
  { id: 'pomodoro',       name: 'Pizzería Pomodoro', desc: 'A pie de playa.', desc_en: 'Right on the beach.',                          specialty: 'pizza al horno de leña, la diavola y la quattro formaggi salen siempre.', tier: '€€',  cat: 'restaurant', rating: 4.3, lat: 37.2190, lng: -1.8045 },
  { id: 'trattoria',      name: 'La Trattoria da Marco', desc: 'Garrucha. Las pizzas están geniales.', desc_en: 'Garrucha. The pizzas are excellent.', specialty: 'pizza calzone, pasta a la carbonara auténtica y tiramisú.', tier: '€',   cat: 'restaurant', rating: 4.4, lat: 37.1810, lng: -1.8218 },
  { id: 'lua',            name: 'Lúa',               desc: 'Sofisticado. Mejor para cena o copa.', desc_en: 'Upscale. Better for dinner or a drink.',     specialty: 'tartar de atún rojo, croquetas de gamba roja y carrillera al PX.', tip: 'Reserva mesa fuera al atardecer; la carta de cócteles está a la altura.', tier: '€€€', cat: 'restaurant', rating: 4.5, lat: 37.2310, lng: -1.7935 , featured: true },
  { id: 'bistro',         name: 'The Bistro',        desc: 'Bastante bien.', desc_en: 'Pretty solid.',                            specialty: 'entrecot a la parrilla y ensalada de burrata.', tier: '€€',  cat: 'restaurant', rating: 4.3, lat: 37.2310, lng: -1.7945 },
  { id: 'koa',            name: 'Resto Bar Koa',     desc: 'Frente a Hestía Vera Mar. Bocados pensados, ambiente cercano.', desc_en: 'Facing Hestía Vera Mar. Thoughtful small plates, easy-going atmosphere.', specialty: 'bao de panceta, ceviche del día y poke bowl.', tier: '€€',  cat: 'restaurant', rating: 4.5, lat: 37.2280, lng: -1.8010, featured: true },
  { id: 'bbme-rest',      name: 'Restaurante Bbme Palomares', desc: 'En plena playa, a 10 min a pie.', desc_en: 'Right on the beach, a 10-minute walk.',  specialty: 'arroz negro con sepia y all i oli, sardinas a la espalda.', tier: '€€',  cat: 'restaurant', rating: 4.4, lat: 37.2340, lng: -1.8000 },
  { id: 'playa-azul',     name: 'Hostal Playa Azul', desc: 'Villaricos. Excelente paella con bogavante.', desc_en: 'Villaricos. Excellent lobster paella.', specialty: 'paella con bogavante (encargar al reservar), gambas blancas de Garrucha.', tip: 'Pide la paella al hacer la reserva, la preparan al momento.', tier: '€€', cat: 'restaurant', rating: 4.5, lat: 37.2470, lng: -1.7730 , featured: true },
  { id: 'tadeo',          name: 'Tadeo',             desc: 'Villaricos. Cocina de mar con producto del día.', desc_en: 'Villaricos. Seafood cooking with the day\'s catch.', specialty: 'arroz con bogavante, tostas de ahumados y pulpo a la brasa.', tier: '€€', cat: 'restaurant', rating: 4.4, lat: 37.2480, lng: -1.7730, featured: true },
  { id: 'tango-empanadas', name: 'Tango Empanadas Argentinas', desc: 'Zona Villaricos-Palomares. Empanadas argentinas para llevar o en su terraza.', desc_en: 'Villaricos-Palomares area. Argentine empanadas to take away or on their terrace.', specialty: 'más de 20 tipos de empanadas (la de cebolla caramelizada es la más pedida) y media luna de dulce de leche para desayunar.', tip: 'Cómetelas en su terraza con un tercio bien frío.', tier: '€', cat: 'restaurant', rating: 5.0, lat: 37.2460, lng: -1.7750, featured: true },
  { id: 'rincon-puerto',  name: 'Rincón del Puerto (Garrucha)', desc: 'Junto a la lonja de Garrucha. Marisco fresquísimo y ambiente de pueblo pesquero.', desc_en: 'Next to Garrucha\'s fish market. Ultra-fresh seafood and a fishing-village feel.', specialty: 'camarones crudos de Garrucha (imprescindibles), gamba roja a la plancha y quisquilla viva.', tip: 'Pide los camarones crudos según vienen del barco, no hay nada igual en la zona.', tier: '€€€', cat: 'restaurant', lat: 37.1818, lng: -1.8235, featured: true },
  { id: 'almadraba',      name: 'La Almadraba (Garrucha)', desc: 'Garrucha. Vista al puerto, especializado en pescado de la lonja.', desc_en: 'Garrucha. Harbour views, focused on fish straight from the market.', specialty: 'gamba roja de Garrucha, lubina a la sal y arroz caldoso de marisco.', tier: '€€€', cat: 'restaurant', lat: 37.1822, lng: -1.8232 },
  { id: 'rosado',         name: 'Freiduría Bar Rosado', desc: 'Buenas referencias.', desc_en: 'Good reviews.',                    specialty: 'fritura mixta de pescado y boquerones rebozados.', tier: '€€',  cat: 'restaurant', rating: 4.3, lat: 37.2210, lng: -1.8070 },
  { id: 'av-alicante',    name: 'Av. Ciudad de Alicante', desc: 'Detrás del Consum: pubs, comida rápida y más.', desc_en: 'Behind the Consum supermarket: pubs, fast food and more.',     cat: 'restaurant', lat: 37.2196, lng: -1.8082 },
  { id: 'valentino',      name: 'Ristorante di Valentino', desc: 'Mojácar.',                            specialty: 'pasta fresca casera, los ravioli de espinacas y la lasagna.', tier: '€€',  cat: 'restaurant', rating: 4.3, lat: 37.1377, lng: -1.8523 },
  { id: 'cabo-norte',     name: 'Cabo Norte',        desc: 'Mojácar. Buena materia prima a buen precio.', specialty: 'gambas al ajillo (imprescindibles), chuletón de vaca madurada, pulpo a la gallega y croquetas caseras.', tier: '€€',cat: 'restaurant', rating: 4.5, lat: 37.1370, lng: -1.8530 },
  { id: 'neptuno',        name: 'Restaurante Neptuno', desc: 'Mojácar. Buen pescado.',                  specialty: 'pescado del día a la sal, fideuá y arroz caldoso.', tier: '€€',  cat: 'restaurant', rating: 4.3, lat: 37.1360, lng: -1.8520 },
  { id: 'martin-fierro',  name: 'Asador Martín Fierro', desc: 'Las Negras. Asador argentino dentro del Parque Natural.', desc_en: 'Las Negras. Argentine grill inside the Natural Park.', specialty: 'parrillada argentina, entraña, mollejas, empanadas criollas y el bife de chorizo: los cortes son espectaculares.', tip: 'Pide el bife de chorizo y, de postre, el panqueque con dulce de leche. Mesa fuera en primavera/otoño, el cielo de Cabo de Gata vale por sí solo.', tier: '€€€', cat: 'restaurant', rating: 4.6, lat: 36.8797, lng: -2.0033 , featured: true },
  { id: 'oro-luz',        name: 'Oro y Luz',         desc: 'Rodalquilar. Cocina creativa con producto del Parque.', specialty: 'menú degustación de temporada con verduras del huerto y pescado de Carboneras.', tier: '€€€', cat: 'restaurant', rating: 4.5, lat: 36.8480, lng: -2.0400 },
  { id: 'maruja',         name: 'Chiringuito Maruja', desc: 'Vera Playa. A pie de arena, ambiente sin pretensiones.', desc_en: 'Vera Playa. Right on the sand, no-frills atmosphere.', specialty: 'pescaíto frito, ensaladilla de la casa y sardinas al espeto en verano.', tier: '€€', cat: 'restaurant', rating: 4.3, lat: 37.2310, lng: -1.7930 },

  // ── Top-rated por Google en la zona (≥4.5 estrellas) ─────────
  // Mojácar
  { id: 'titos-mojacar',  name: "Tito's (Mojácar)",  desc: 'Mojácar Pueblo. Tapas y carta tradicional con producto local. Imprescindible.', desc_en: 'Mojácar village. Tapas and a traditional menu with local produce. A must.', specialty: 'rabo de toro, croquetas de jamón y atún encebollado.', tip: 'Reserva con días de antelación en verano, siempre llena.', tier: '€€', rating: 4.6, cat: 'restaurant', lat: 37.1380, lng: -1.8523, featured: true },
  { id: 'acebuche',       name: 'El Acebuche (Mojácar)', desc: 'Recomendado por Guía Repsol y Bib Gourmand. Cocina almeriense actualizada.', desc_en: 'Recommended by Guía Repsol and Bib Gourmand. Updated Almería cooking.', specialty: 'menú degustación con producto de proximidad, pescados de Garrucha y verduras del huerto.', tier: '€€€', rating: 4.7, cat: 'restaurant', lat: 37.1373, lng: -1.8519, featured: true },
  { id: 'almirez',        name: 'El Almirez (Mojácar)', desc: 'Mojácar Pueblo. Cocina mediterránea elegante con terraza con vistas.', desc_en: 'Mojácar village. Elegant Mediterranean cooking with a terrace with views.', specialty: 'arroz meloso de bogavante y solomillo a la brasa.', tier: '€€€', rating: 4.6, cat: 'restaurant', lat: 37.1378, lng: -1.8525, featured: true },
  // Vera pueblo
  { id: 'casa-egea',      name: 'Casa Egea (Vera)',  desc: 'Vera pueblo. Cocina tradicional con producto del Levante almeriense.', desc_en: 'Vera village. Traditional cooking with Almería Levante produce.', specialty: 'fritura de pescaíto, arroz a banda y postres caseros.', tier: '€€', rating: 4.6, cat: 'restaurant', lat: 37.2494, lng: -1.8631 },
  { id: 'regio-restaurante', name: 'Regio (Vera)',   desc: 'Vera pueblo. Casa de comidas con platos de cuchara y arroces.', desc_en: 'Vera village. Home-style cooking, stews and rice dishes.', specialty: 'olla de trigo, gurullos con conejo y arroz caldoso.', tier: '€€', rating: 4.5, cat: 'restaurant', lat: 37.2487, lng: -1.8637 },
  // Garrucha
  { id: 'almejero',       name: 'El Almejero (Garrucha)', desc: 'Garrucha. Frente al puerto, especialista en marisco y arroces. Bib Gourmand.', desc_en: 'Garrucha. Facing the harbour, specialist in shellfish and rice dishes. Bib Gourmand.', specialty: 'arroz caldoso con bogavante, gamba roja a la plancha y almejas a la marinera.', tip: 'Mejor a mediodía con la luz del puerto.', tier: '€€€', rating: 4.6, cat: 'restaurant', lat: 37.1820, lng: -1.8222, featured: true },
  // Cabo de Gata · San José y alrededores
  { id: 'gallineta',      name: 'La Gallineta (Pozo de los Frailes)', desc: 'Pozo de los Frailes. Uno de los más reputados del Parque Natural. Reserva imprescindible.', desc_en: 'Pozo de los Frailes. One of the most respected in the Natural Park. Booking essential.', specialty: 'menú degustación de pescado del día y atún rojo de almadraba.', tip: 'Reserva con 1-2 semanas de antelación en temporada.', tier: '€€€', rating: 4.7, cat: 'restaurant', lat: 36.7860, lng: -2.0900, featured: true },
  { id: '4nudos',         name: '4 Nudos (San José)', desc: 'San José. Cocina creativa con producto del mar de Cabo de Gata.', desc_en: 'San José. Creative cooking with seafood from Cabo de Gata.', specialty: 'tartar de atún, ceviche de corvina y arroz negro.', tier: '€€€', rating: 4.6, cat: 'restaurant', lat: 36.7670, lng: -2.1080, featured: true },
  { id: 'casa-miguel-sj', name: 'Casa Miguel (San José)', desc: 'San José. Clásico de pescado y marisco a buen precio.', specialty: 'fritura de pescaíto, arroz marinero y gamba roja.', tier: '€€', rating: 4.5, cat: 'restaurant', lat: 36.7665, lng: -2.1075 },
  // Carboneras / Agua Amarga
  { id: 'chumbera',       name: 'Asador La Chumbera (Sopalmo)', desc: 'Entre Mojácar y Agua Amarga. Cocina al fuego con vistas espectaculares al mar.', desc_en: 'Between Mojácar and Agua Amarga. Fire-cooked food with spectacular sea views.', specialty: 'cordero al horno de leña, lubina a la sal y chuletón de ternera.', tip: 'Atardecer en la terraza, una de las mejores panorámicas de la costa.', tier: '€€€', rating: 4.6, cat: 'restaurant', lat: 37.0410, lng: -1.8810, featured: true },
  // ── Guía Michelin 2025 ── Almería ──────────────────────────────
  { id: 'mich-vivo',       name: 'Vivo Gourmet',                   cat: 'michelin', tier: '€€€',  rating: 4.7, lat: 36.8395, lng: -2.4655, featured: true,
    desc: 'Almería capital. Cocina en movimiento: menú cambiante según el producto de temporada de proximidad.', desc_en: 'Almería city. Cooking in motion: a menu that changes with the season\'s local produce.',
    specialty: 'carnes a la brasa con materia prima de kilómetro cero. El nombre "Vivo" refleja su filosofía de cocina siempre en evolución.' },
  { id: 'mich-tinta-negra', name: 'Asador Marino Tinta Negra',     cat: 'michelin', tier: '€€€',  rating: 4.6, lat: 36.8406, lng: -2.4688, featured: true,
    desc: 'Almería capital, casco viejo. Segunda vida de un antiguo asador: salones de esencia castellana renovados, con un gran mural de pulpo monocromático.', desc_en: 'Almería city, old town. A former grill house reborn: renovated Castilian-style rooms, with a large monochrome octopus mural.',
    specialty: 'pescados y mariscos del día a la parrilla, no solo carnes. Propuesta tradicional actualizada.' },
  { id: 'mich-gines',      name: 'Ginés Peregrín',                  cat: 'michelin', tier: '€€€',  rating: 4.7, lat: 36.8380, lng: -2.4618, featured: true,
    desc: 'Almería capital. "Amor por la cocina", vocación desde la infancia del chef. Base mediterránea con matices de Japón, México, Perú y Holanda.', desc_en: 'Almería city. "Love for cooking", a vocation since the chef\'s childhood. Mediterranean base with touches of Japan, Mexico, Peru and Holland.',
    specialty: 'menú degustación sorpresa de 5 o 7 pases. Servicio a la carta también disponible.' },
  { id: 'mich-travieso',   name: 'Travieso',                        cat: 'michelin', tier: '€€€',  rating: 4.6, lat: 36.8368, lng: -2.4605, featured: true,
    desc: 'Almería capital, zona residencial. Chef Dani Muñoz: cocina contemporánea creativa con producto de temporada y proximidad.', desc_en: 'Almería city, residential area. Chef Dani Muñoz: creative contemporary cooking with seasonal, local produce.',
    specialty: 'sashimi de presa ibérica "Joselito", salmonete de roca, costillar ibérico glaseado. Primer apartado de tapas informales en la carta.' },
  { id: 'mich-tony',       name: 'Tony García Espacio Gastronómico', cat: 'michelin', tier: '€€€', rating: 4.6, lat: 36.8388, lng: -2.4631,
    desc: 'Almería capital. Gastrobar informal + comedor. Fusión entre cocina tradicional y actual con producto de Almería como bandera.',
    specialty: 'cocina de mercado almeriense con toques contemporáneos.' },
  { id: 'mich-lavilla',    name: 'La Villa',                        cat: 'michelin', tier: '€€€',  rating: 4.6, lat: 36.9380, lng: -1.9680, featured: true,
    desc: 'Agua Amarga, Níjar. Villa con varios comedores mediterráneos y terraza con piscina. Carta de gusto actual con protagonismo de la brasa.', desc_en: 'Agua Amarga, Níjar. A villa with several Mediterranean dining rooms and a terrace with a pool. Contemporary menu built around the grill.',
    specialty: 'platos a la brasa con producto de la zona costera.' },
  { id: 'mich-barra-jose', name: 'Barra de José Álvarez',           cat: 'michelin', tier: '€€€',  rating: 4.7, lat: 36.8393, lng: -2.4643, featured: true,
    desc: 'Almería capital. Comparte cocina y bodega con La Costa (Estrella Michelin). Barra + mesas sin mantel, platos actuales en medias raciones.', desc_en: 'Almería city. Shares kitchen and cellar with La Costa (Michelin Star). Bar plus tableclothless tables, contemporary dishes in half portions.',
    specialty: 'buenos pescados, mariscos y carnes. Postre icónico: el Nuestro Flan, super cremoso de vainilla.' },

  // ── Guía Michelin 2025 ── Murcia ───────────────────────────────
  { id: 'mich-cabana-buenavista', name: 'Cabaña Buenavista',         cat: 'michelin', tier: '€€€€', rating: 4.9, lat: 37.9425, lng: -1.0705, featured: true,
    desc: 'El Palmar (Murcia). Dos Estrellas Michelin, única en la región. Chef Pablo González-Conejero.', desc_en: 'El Palmar (Murcia). Two Michelin Stars, the only one in the region. Chef Pablo González-Conejero.',
    specialty: 'variedades autóctonas de frutas y verduras murcianas en vías de extinción. Menús Olivo y Experience. Varios platos terminados en mesa.',
    url: 'https://restaurantecabanabuenavista.com' },
  { id: 'mich-almo',             name: 'Almo',                       cat: 'michelin', tier: '€€€€', rating: 4.8, lat: 37.9838, lng: -1.1305, featured: true,
    desc: 'Murcia capital. Estrella Michelin. Chef Juan Guillamón. Cocina mediterránea de mercado en dos plantas con ventanales de suelo a techo.', desc_en: 'Murcia city. Michelin Star. Chef Juan Guillamón. Mediterranean market cooking over two floors with floor-to-ceiling windows.',
    specialty: 'carpaccio de vaca madurada con alioli negro, parpatana de atún rojo. Menú degustación disponible.',
    url: 'https://almorestaurante.com' },
  { id: 'mich-frases',           name: 'Frases',                     cat: 'michelin', tier: '€€€€', rating: 4.8, lat: 37.9843, lng: -1.1285, featured: true,
    desc: 'Murcia capital. Estrella Michelin (nueva en 2025). Chefs Marco Antonio Iniesta y María Egea. Cada plato es una "frase" que narra una historia local.', desc_en: 'Murcia city. Michelin Star (new in 2025). Chefs Marco Antonio Iniesta and María Egea. Every dish is a "sentence" telling a local story.',
    specialty: 'menús Origen y Tierra. Plato icónico "El Jamón" (sabores de cocido) y "Chato murciano" (terrina de carrillera y papada).' },
  { id: 'mich-barahonda',        name: 'Barahonda',                  cat: 'michelin', tier: '€€€€', rating: 4.8, lat: 38.6199, lng: -1.1168, featured: true,
    desc: 'Yecla. Estrella Michelin (nueva en 2025, primera para Yecla). Chef Alejandro Ibáñez. Cocina de terruño en viñedos de Señorío de Barahonda.', desc_en: 'Yecla. Michelin Star (new in 2025, Yecla\'s first). Chef Alejandro Ibáñez. Terroir cooking amid the Señorío de Barahonda vineyards.',
    specialty: 'menús Caliza y Arcilla con ingredientes del entorno: huerta propia, carne, aceite, quesos y vinos de la finca.',
    url: 'https://barahonda.com/en/restaurant/' },
  { id: 'mich-tandem',           name: 'Tándem',                     cat: 'michelin', tier: '€€€',  rating: 4.6, lat: 37.9832, lng: -1.1313,
    desc: 'Murcia capital. Bib Gourmand. Pequeño y acogedor. Cocina mediterránea con producto de primera, carta viva que cambia con la temporada.',
    specialty: 'platos en medias raciones para compartir. Anchoa con mantequilla fermentada y compota de higos.' },
  { id: 'mich-perro-limon',      name: 'Perro Limón',                cat: 'michelin', tier: '€€',   rating: 4.5, lat: 37.9854, lng: -1.1292,
    desc: 'Murcia capital, Plaza de San Juan. Bib Gourmand. Bistró de fusión mundial: India, Marruecos, Francia, Japón. Puerta amarilla característica.',
    specialty: 'Chili Crab con rollitos de primavera, "Bocados del Mundo" para compartir.' },

  // ── Guía Michelin 2025 ── Granada ──────────────────────────────
  { id: 'mich-la-finca',         name: 'La Finca (Loja)',            cat: 'michelin', tier: '€€€€', rating: 4.8, lat: 37.1668, lng: -4.1493, featured: true,
    desc: 'Loja (Granada/Málaga). Estrella Michelin. Chef Fernando Arjona. Resort Barceló La Bobadilla, en plena sierra.', desc_en: 'Loja (Granada/Málaga). Michelin Star. Chef Fernando Arjona. Barceló La Bobadilla resort, deep in the mountains.',
    specialty: 'cocina andaluza con toques modernos: aceite de oliva local, caviar de Riofrío, productos ibéricos. Comedor de estilo masía rural.' },
  { id: 'mich-farala',           name: 'Faralá',                     cat: 'michelin', tier: '€€€',  rating: 4.8, lat: 37.1752, lng: -3.5900, featured: true,
    desc: 'Granada capital, Cuesta de Gomérez (a los pies de la Alhambra). Recomendado 2025 · Estrella Michelin 2026. Chef Cristina Jiménez.', desc_en: 'Granada city, Cuesta de Gomérez (at the foot of the Alhambra). Recommended 2025 · Michelin Star 2026. Chef Cristina Jiménez.',
    specialty: 'tres menús degustación de cocina granadina actualizada. El edificio combina restaurante, wine bar y exhibiciones de flamenco.',
    url: 'https://restaurantefarala.com' },
  { id: 'mich-maria-de-la-o',    name: 'María de la O',              cat: 'michelin', tier: '€€€',  rating: 4.7, lat: 37.1803, lng: -3.5912, featured: true,
    desc: 'Granada capital, palacete del siglo XIX. Bib Gourmand. Chef Chechu González. Cocina moderna granadina centrada en salsas, acidez y temporada.', desc_en: 'Granada city, a 19th-century mansion. Bib Gourmand. Chef Chechu González. Modern Granada cooking built on sauces, acidity and seasonality.',
    specialty: 'menús degustación de 10 o 13 pases (78€/93€). Cocina abierta al comedor con protagonismo de caldos, fondos y escabeches.' },
  { id: 'mich-atelier',          name: 'Atelier Casa de Comidas',    cat: 'michelin', tier: '€€€',  rating: 4.6, lat: 37.1773, lng: -3.6092,
    desc: 'Granada capital. Recomendado. Chef Raúl Sierra. Filosofía de "casa de comidas" contemporánea, cocina a la vista detrás de la barra.',
    specialty: 'croissant relleno de rabo de toro con salsa Bearnesa, menú degustación estacional. Cocina andaluza actualizada.',
    url: 'https://ateliercasadecomidas.com' },
  { id: 'mich-arriaga',          name: 'Arriaga',                    cat: 'michelin', tier: '€€€',  rating: 4.7, lat: 37.1801, lng: -3.6155,
    desc: 'Granada capital, Torre del Centro Cultural CajaGranada (55m de altura). Recomendado. Chef Álvaro Arriaga (origen vasco).',
    specialty: 'cocina de autor con vistas panorámicas a la Vega y Sierra Nevada. Dos menús degustación.',
    url: 'https://www.restaurantearriaga.com' },
  { id: 'mich-cala',             name: 'Cala',                       cat: 'michelin', tier: '€€€',  rating: 4.7, lat: 37.1684, lng: -3.6142,
    desc: 'Granada capital, zona Parque de las Ciencias. Recomendado. Chef Samuel Hernández. Solo cuatro mesas, restaurante íntimo.',
    specialty: 'cocina de temporada con influencias francesas, portuguesas y españolas. Carta renovada dos veces al año + menú degustación estacional.',
    url: 'https://restaurantecalagranada.es' },
  { id: 'mich-albidaya',         name: 'Albidaya',                   cat: 'michelin', tier: '€€€',  rating: 4.6, lat: 37.1783, lng: -3.5983,
    desc: 'Granada capital. Recomendado 2025 · Bib Gourmand 2026. Fusión de cocina andaluza con sabores árabes y marroquíes.',
    specialty: 'menú degustación semanal cambiante con producto de temporada, sin carta fija. Fundado en 2023.',
    url: 'https://www.albidayarestaurante.com' },
  { id: 'mich-fm',               name: 'FM (Bar FM)',                cat: 'michelin', tier: '€€€',  rating: 4.7, lat: 37.1790, lng: -3.5993, featured: true,
    desc: 'Granada capital. Recomendado. Desde 1985. Francisco Martín: barra de mariscos con conexión directa a la lonja de Motril.', desc_en: 'Granada city. Recommended. Since 1985. Francisco Martín: a seafood bar with a direct line to the Motril fish market.',
    specialty: 'gambas de Motril, ensaladilla rusa con gamba blanca, selección de vinos y champagnes. Producto excepción directamente del mar.',
    url: 'https://barfm.es' },
  { id: 'mich-le-bistro',        name: 'Le Bistró by El Conjuro',    cat: 'michelin', tier: '€€€',  rating: 4.5, lat: 37.1762, lng: -3.6054,
    desc: 'Granada capital. Recomendado. Bistró informal con personalidad propia y jornadas especiales de despojos.',
    specialty: 'platos de raíz ibérica sin interpretación clásica. Torta real con sorbete de mandarina. Guiños a la cocina de Motril.' },
  { id: 'mich-el-conjuro',       name: 'El Conjuro',                 cat: 'michelin', tier: '€€€',  rating: 4.6, lat: 36.7178, lng: -3.4620, featured: true,
    desc: 'Calahonda (Gualchos, Granada, costa). Recomendado. Antonio y Daniel Lorenzo. Comedor gastronómico + taberna para raciones.', desc_en: 'Calahonda (Gualchos, Granada coast). Recommended. Antonio and Daniel Lorenzo. A fine-dining room plus a tavern for small plates.',
    specialty: 'frituras de ortiguillas y puntillas, brasas (chipirón, presa ibérica), canelón de pularda, arroces. Recetario andaluz de raíz.',
    url: 'https://elconjurorestaurante.com' },
  { id: 'mich-ruta-veleta',      name: 'Ruta del Veleta',            cat: 'michelin', tier: '€€€',  rating: 4.6, lat: 37.1252, lng: -3.5648,
    desc: 'Cenes de la Vega (a las puertas de Sierra Nevada). Recomendado. Institución granadina desde 1976, familia Pedraza.',
    specialty: 'cocina andaluza con toques creativos. Comedor con más de 3.000 jarras granadinas en el techo. Bodega excepcional.',
    url: 'https://www.rutadelveleta.com' },

  // Almería capital desc: 'Cocina vasca-mediterránea de autor. Recomendado por Guía Michelin.', specialty: 'menú degustación con producto de mercado, pescados a la brasa.', tier: '€€€€', rating: 4.7, cat: 'restaurant', lat: 36.8395, lng: -2.4635, featured: true },
  { id: 'casa-puga',      name: 'Casa Puga (Almería capital)', desc: 'Histórica taberna fundada en 1870. Templo de la tapa almeriense.', desc_en: 'Historic tavern founded in 1870. A temple of the Almería tapa.', specialty: 'tapas tradicionales: caracoles, ensaladilla y tortilla del Sacromonte.', tip: 'Sin reservas, llega antes de las 13:30 o sobre las 20:00 para evitar cola.', tier: '€€', rating: 4.5, cat: 'restaurant', lat: 36.8395, lng: -2.4633, featured: true },
  { id: 'tetería',        name: 'Tetería Almedina (Almería capital)', desc: 'Barrio Almedina. Cocina marroquí auténtica en el casco antiguo.', specialty: 'tagine de cordero, cuscús casero y té con menta.', tier: '€€', rating: 4.6, cat: 'restaurant', lat: 36.8400, lng: -2.4690 },
  { id: 'torreluz-med',   name: 'Torreluz Mediterráneo (Almería capital)', desc: 'En Plaza Flores. Cocina mediterránea con producto de mercado.', specialty: 'arroces marineros, atún rojo y carrillera de ternera.', tier: '€€€', rating: 4.5, cat: 'restaurant', lat: 36.8392, lng: -2.4625 },
  { id: 'salmantice',     name: 'Salmantice (Almería capital)', desc: 'Asador castellano-leonés. Carnes a la brasa de primera.', specialty: 'chuletón de buey, lechazo asado y embutidos ibéricos.', tier: '€€€', rating: 4.5, cat: 'restaurant', lat: 36.8378, lng: -2.4602 },
  // Murcia · Cartagena, Lorca, Águilas
  { id: 'magoga',         name: 'Magoga (Cartagena)', desc: 'Cartagena. Estrella Michelin. Cocina murciana de alta gama.', desc_en: 'Cartagena. Michelin Star. High-end Murcian cooking.', specialty: 'menú degustación con producto del Mar Menor y huerta murciana.', tip: 'Reserva con 3-4 semanas, es de lo mejor del Sureste.', tier: '€€€€', rating: 4.7, cat: 'restaurant', lat: 37.6017, lng: -0.9886, featured: true },
  { id: 'marquesita',     name: 'La Marquesita (Cartagena)', desc: 'Cartagena. Clásico imprescindible junto al teatro romano.', specialty: 'caldero del Mar Menor, dorada a la sal y arroz con bogavante.', tier: '€€€', rating: 4.5, cat: 'restaurant', lat: 37.6030, lng: -0.9870 },
  { id: 'san-roque',      name: 'El Barrio de San Roque (Cartagena)', desc: 'Cartagena. Cocina tradicional con producto de la lonja.', specialty: 'michirones, marineras y arroz caldero.', tier: '€€', rating: 4.5, cat: 'restaurant', lat: 37.6042, lng: -0.9905 },
  { id: 'el-faro-aguilas',name: 'El Faro (Águilas)', desc: 'Águilas. A pie de puerto. Famoso por el arroz caldero murciano.', desc_en: 'Águilas. Right by the harbour. Famous for Murcian caldero rice.', specialty: 'arroz caldero, salmonete y dorada a la sal.', tier: '€€€', rating: 4.6, cat: 'restaurant', lat: 37.4070, lng: -1.5790, featured: true },
  { id: 'juan-mari',      name: 'Juan Mari (Águilas)', desc: 'Águilas. Cocina marinera con producto del día.', specialty: 'lubina al horno, arroces y mariscada.', tier: '€€€', rating: 4.5, cat: 'restaurant', lat: 37.4065, lng: -1.5810 },
  { id: 'casino-lorca',   name: 'Asador Casino de Lorca', desc: 'Lorca. Comedor histórico dentro del Casino. Cocina murciana actualizada.', specialty: 'arroces secos, cordero segureño y verduras de la huerta.', tier: '€€€', rating: 4.5, cat: 'restaurant', lat: 37.6770, lng: -1.7000 },

  // Restaurantes celíacos (con menú o platos sin gluten certificados)
  { id: 'celiac-near',    name: 'Cerca de Hestía: Lúa, Chiringuito Maruja, Pizzería Memoli', desc: 'Andando o en 5 min en coche.', desc_en: 'Walking distance, or 5 min by car.', specialty: 'En Memoli pizza con base sin gluten; en Lúa el tartar y los pescados de la pizarra.', tip: 'Avisa al reservar, preparan utensilios separados.', cat: 'celiac', lat: 37.2240, lng: -1.7980, featured: true },
  { id: 'boracay',        name: 'Boracay (Garrucha)', desc: 'Mediterráneo a pie del puerto.', specialty: 'arroces y pescados de la lonja sin gluten.', cat: 'celiac', lat: 37.1731, lng: -1.8228 },
  { id: 'kontiki',        name: 'Mojácar: Cabo Norte, Neptuno, Kontiki', desc: 'Tres opciones seguras en el paseo de Mojácar.', desc_en: 'Three safe bets on Mojácar\'s seafront.', specialty: 'Kontiki tiene carta sin gluten amplia; Neptuno controla muy bien el pescado.', cat: 'celiac', lat: 37.1377, lng: -1.8523, featured: true },
  { id: 'regio',          name: 'Vera pueblo: Juan Moreno, Terraza Carmona, Regio', desc: 'En el centro de Vera: tres clásicos con opciones sin gluten.', desc_en: 'Central Vera: three reliable spots with gluten-free options.', specialty: 'En Regio los gurullos y la olla de trigo; en Juan Moreno menú degustación adaptado bajo aviso.', tip: 'Reserva avisando, la cocina los prepara con cubiertos limpios.', cat: 'celiac', lat: 37.2491, lng: -1.8639, featured: true },
  { id: 'celiac-asoc',    name: 'Asociación de Celíacos de Almería', desc: 'Listado actualizado de restaurantes y obradores certificados.', cat: 'celiac', url: 'https://celiacosalmeria.es', lat: 36.8350, lng: -2.4630 },

  // Copas y chiringuitos
  { id: 'turquesa',       name: 'Chiringuito Playa Turquesa', desc: 'Andando desde casa. Ambiente familiar de día, copas al atardecer.', desc_en: 'Walking distance from home. Family atmosphere by day, drinks at sunset.', specialty: 'mojito de menta del huerto y tabla de quesos al sol.', cat: 'bar', rating: 4.3, lat: 37.2260, lng: -1.7950, featured: true },
  { id: 'paraiso',        name: 'Paraíso Vera Beach', desc: 'Andando desde casa. Música chill desde media tarde.', desc_en: 'Walking distance from home. Chill music from mid-afternoon.',         specialty: 'gin tonics premium y picoteo de tapeo mediterráneo.', cat: 'bar', rating: 4.3, lat: 37.2300, lng: -1.7940 },
  { id: 'chumbo',         name: 'Chiringuito El Chumbo', desc: 'Andando desde casa. El más relajado del paseo.', desc_en: 'Walking distance from home. The most laid-back spot on the promenade.',      specialty: 'sangría de cava, sardinas al espeto en verano y arroz del día.', cat: 'bar', rating: 4.2, lat: 37.2100, lng: -1.7970 },
  { id: 'marau',          name: 'Marau Beach Club',  desc: 'Beach club con DJ y zona de hamacas vista mar.', desc_en: 'Beach club with DJ and a sea-view sunbed area.',                                          specialty: 'cócteles de autor y carta asiática (poke, bao, tartar).', tip: 'Mejor reservar hamaca en julio-agosto; los atardeceres con DJ valen la pena.', cat: 'bar', rating: 4.4, lat: 37.2100, lng: -1.8098, featured: true },
  { id: 'mar-arena',      name: 'Chiringuito Mar y Arena', desc: 'Pequeño y muy local, a pie de arena.', desc_en: 'Small and very local, right on the sand.',                                    specialty: 'caña fría, paella los domingos y boquerones en vinagre.', cat: 'bar', rating: 4.2, lat: 37.2335, lng: -1.7940 },
  { id: 'bbme-palomares', name: 'Bbme Palomares', desc: 'En plena playa, a 10 min a pie. Vistas amplias al Mediterráneo.', desc_en: 'Right on the beach, a 10-minute walk. Wide Mediterranean views.',     specialty: 'spritz al atardecer, ostras y tapeo gourmet.', tip: 'Vete andando por la orilla al atardecer y vuelve en taxi: la luz vale la caminata.', cat: 'bar', rating: 4.4, lat: 37.2340, lng: -1.8000, featured: true  },
  { id: 'lebreros',       name: 'Los Lebreros (Garrucha puerto)', desc: 'Caña, marisco y vista al puerto pesquero.', desc_en: 'Beer, shellfish and a view of the fishing harbour.', specialty: 'gambas blancas, quisquilla viva y conchas finas.', tip: 'Ir sobre las 19:00 cuando atracan los barcos.', cat: 'bar', rating: 4.4, lat: 37.1820, lng: -1.8235, featured: true },
  { id: 'pralex-maricielo', name: 'Pralex Heladeros Artesanos Maricielo', desc: 'Puerto Rey. Heladería artesana con terraza vista al mar; también café y desayunos.', desc_en: 'Puerto Rey. Artisan ice cream shop with a sea-view terrace; also serves coffee and breakfast.', specialty: 'helados artesanos, café y desayunos con vistas al mar.', cat: 'bar', rating: 4.6, lat: 37.2030, lng: -1.8090, featured: true },
  { id: 'chiringuito-manaca', name: 'Chiringuito Manaca (Playa del Sombrerico)', desc: 'Entre Mojácar y Carboneras. Chiringuito apartado a pie de una cala virgen, ideal para copas al atardecer o para comer, famoso por su paella.', desc_en: 'Between Mojácar and Carboneras. A secluded beach bar on an unspoiled cove, good for sunset drinks or a meal, famous for its paella.', specialty: 'paella (mejor encargarla al reservar), pescado a la parrilla y copas al atardecer.', tip: 'Se llega por una pista de tierra desde el parking de Macenas; reserva con antelación en verano.', cat: 'bar', rating: 4.3, lat: 37.0575, lng: -1.8574, featured: true },
  // ── Bares top-rated por Google ───────────────────────────────
  // Mojácar pueblo
  { id: 'cantares',       name: 'Cantares (Mojácar Pueblo)', desc: 'Plaza Nueva. Terraza con vistas al valle, ambiente bohemio.', desc_en: 'Plaza Nueva. Terrace with valley views, bohemian atmosphere.', specialty: 'vermut con tapa, tabla ibérica y cócteles al atardecer.', tip: 'Reserva mesa con vistas al valle, el atardecer es brutal.', rating: 4.5, cat: 'bar', lat: 37.1380, lng: -1.8525, featured: true },
  { id: 'mandala',        name: 'Mandala (Mojácar Pueblo)', desc: 'Coctelería de autor en el casco antiguo.', specialty: 'gin tonics premium y mezcales mexicanos.', rating: 4.5, cat: 'bar', lat: 37.1378, lng: -1.8522 },
  // Vera
  { id: 'cafe-bahia',     name: 'Café Bahía (Vera pueblo)', desc: 'Plaza Mayor. Aperitivo clásico con tapa.', desc_en: 'Plaza Mayor. A classic aperitif with tapas.', specialty: 'caña con tapa de jamón ibérico de la zona.', rating: 4.4, cat: 'bar', lat: 37.2491, lng: -1.8639 },
  // San José
  { id: 'sahara-sj',      name: 'Bar Sahara (San José)', desc: 'San José. Música en vivo y ambiente de Cabo de Gata.', specialty: 'cervezas artesanas locales y tapas marineras.', rating: 4.5, cat: 'bar', lat: 36.7665, lng: -2.1080 },
  // Almería capital
  { id: 'la-mala',        name: 'La Mala (Almería capital)', desc: 'Centro histórico. Coctelería referente de la capital.', desc_en: 'Historic centre. The capital\'s go-to cocktail bar.', specialty: 'cócteles de autor: Negroni clarificado, Old Fashioned con PX.', tip: 'Mejor a partir de las 22:00; antes está más tranquilo.', rating: 4.7, cat: 'bar', lat: 36.8395, lng: -2.4625, featured: true },
  { id: 'tetería-cap',    name: 'Tetería La Almedina Cafés (Almería)', desc: 'Casco antiguo. Té marroquí y dulces árabes.', specialty: 'té con menta, pastelería árabe y cuscús dulce.', rating: 4.6, cat: 'bar', lat: 36.8398, lng: -2.4688 },
  { id: 'jovellanos',     name: 'Jovellanos 16 (Almería capital)', desc: 'Tapeo de calidad en el centro. Producto y elaboración.', specialty: 'croquetas líquidas, atún rojo crujiente y bao de cochinita.', rating: 4.6, cat: 'bar', lat: 36.8380, lng: -2.4615 },
  // Murcia · Cartagena
  { id: 'columbares',     name: 'Columbares (Cartagena)', desc: 'Plaza San Sebastián. Tapas creativas y vermuts.', desc_en: 'Plaza San Sebastián. Creative tapas and vermouth.', specialty: 'marinera, michirón y zarangollo.', rating: 4.6, cat: 'bar', lat: 37.6020, lng: -0.9885, featured: true },
  { id: 'el-zorro',       name: 'El Zorro Pub (Cartagena)', desc: 'Coctelería junto al puerto. Carta extensa.', specialty: 'gin tonics de autor y combinados premium.', rating: 4.5, cat: 'bar', lat: 37.5995, lng: -0.9810 },
  // Águilas
  { id: 'mar-menuda',     name: 'La Mar Menuda (Águilas)', desc: 'Águilas. Coctelería frente al mar.', specialty: 'mojitos, vermut casero y tapeo marinero.', rating: 4.5, cat: 'bar', lat: 37.4080, lng: -1.5785 },

  // Pescaderías y lonja
  { id: 'lonja-garrucha', name: 'Lonja de Garrucha (subasta)', desc: 'Una de las lonjas más activas del Mediterráneo español. Subasta diaria de marisco y pescado de barco, se puede ver el espectáculo desde la cristalera.', specialty: 'gamba roja de Garrucha (la mejor del Mediterráneo), quisquilla, conchas finas, gallineta.', tip: 'La subasta es a las 17:00 los días laborables. Llega con tiempo y compra después en las pescaderías de al lado.', cat: 'fish', lat: 37.1810, lng: -1.8225, featured: true },
  { id: 'mercado-vera',   name: 'Mercado de abastos (Vera pueblo)', desc: 'Mercado tradicional cubierto con frutería, carnicería, pescadería y charcutería. Producto local del día.', specialty: 'producto fresco de la huerta de Almería, carne de la sierra, pescado de la lonja.', tip: 'Sábado por la mañana es cuando más vida tiene, combínalo con el mercadillo exterior.', cat: 'abasto', url: 'https://goo.gl/maps/PaEerwZNxAK1kNTS8', lat: 37.2486, lng: -1.8625, featured: true },
  { id: 'el-mero',        name: 'Pescadería El Mero (Garrucha)', desc: 'Junto a la lonja. Una de las pescaderías de referencia de Garrucha.', specialty: 'gamba roja recién subastada, lubinas y doradas salvajes, mariscos del día.', cat: 'fish', url: 'https://goo.gl/maps/AdJz6SEyGRvLeToDA', lat: 37.1815, lng: -1.8235, featured: true },
  { id: 'isabel',         name: 'Pescados y Mariscos Isabel (Garrucha)', desc: 'Pescadería pequeña pero con mucho oficio.', specialty: 'pescado para horno (besugo, dorada), pulpo cocido y conserva casera de mojama.', cat: 'fish', url: 'https://goo.gl/maps/RHCieMNkgo3FL8m5A', lat: 37.1820, lng: -1.8240 },
  { id: 'pescados-online',name: 'Pescados Garrucha (online)', desc: 'Servicio de pescado y marisco online, entrega en Vera Playa el mismo día.', specialty: 'gamba roja de Garrucha empacada en hielo, lista para comer o congelar.', tip: 'Útil si quieres llevarte producto a casa al final de la estancia.', cat: 'fish', url: 'https://pescadosgarrucha.es/', lat: 37.1815, lng: -1.8230 },
  { id: 'pescaderia-vera',name: 'Pescadería Hermanos Quintana (Vera pueblo)', desc: 'Tradicional, de las pescaderías de toda la vida en Vera. Producto fresco diario.', specialty: 'pescado del día y marisco a precio razonable.', cat: 'fish', lat: 37.2493, lng: -1.8633 },
  // Carnicerías, charcuterías y producto de calidad
  { id: 'carniceria-rey', name: 'Carnicería Rey (Vera pueblo)', desc: 'Carnicería de confianza con carne de la Sierra de los Filabres y cordero segureño.', specialty: 'cordero segureño (IGP), chuletón de vaca madurada, embutidos artesanos.', tip: 'Pide con un día de antelación si quieres cordero entero o piezas grandes.', cat: 'fish', lat: 37.2490, lng: -1.8635, featured: true },
  { id: 'carniceria-garrucha', name: 'Carnicería Hermanos López (Garrucha)', desc: 'Carnicería con producto local y embutidos curados en la sierra.', specialty: 'morcilla de Vera, jamón ibérico de Las Alpujarras, chorizo casero.', cat: 'fish', lat: 37.1818, lng: -1.8233 },
  { id: 'jamoneria-vera', name: 'Jamonería Sierra Almería (Vera)', desc: 'Especialista en ibéricos y jamones de toda España. Cortan al momento.', specialty: 'jamón ibérico de bellota, lomo embuchado, chorizo cular y caña de lomo.', tip: 'Se puede comprar jamón cortado a cuchillo y envasado al vacío para llevar a casa.', cat: 'fish', lat: 37.2495, lng: -1.8636 },
  { id: 'panaderia-vera', name: 'Panadería La Viña (Vera pueblo)', desc: 'Panadería tradicional con horno de leña.', specialty: 'pan de Cuevas, mollete almeriense, ensaimadas y empanadillas saladas.', tip: 'Llega antes de las 11:00, el pan de Cuevas se acaba pronto.', cat: 'fish', lat: 37.2491, lng: -1.8637 },
  { id: 'fruteria-vera',  name: 'Frutería del Mercado (Vera)', desc: 'Frutería y verdulería de la huerta de Almería en el mercado de abastos.', specialty: 'tomates raf, pimientos asar, melones de huerta, naranjas valencianas.', cat: 'abasto', lat: 37.2486, lng: -1.8625 },
  { id: 'mercado-garrucha', name: 'Mercado municipal de Garrucha', desc: 'Mercado cubierto pequeño pero animado, a dos pasos de la lonja. Pescado del día directamente del barco, verduras de la huerta levantina y carnicería local.', specialty: 'pescado fresco de la subasta de la lonja, gambas y quisquilla de Garrucha.', tip: 'Mejor a primera hora de la mañana cuando llega el género de la lonja.', cat: 'abasto', lat: 37.1818, lng: -1.8238 },
  { id: 'mercado-cuevas',  name: 'Mercado de abastos (Cuevas del Almanzora)', desc: 'Mercado cubierto del pueblo. Frutas y verduras del valle del Almanzora, carnicería con cordero de la sierra y charcutería local.', specialty: 'naranja del valle del Almanzora, pimiento morrón seco y embutidos serranos.', tip: 'Se celebra también feria de productores los sábados en la plaza del castillo.', cat: 'abasto', lat: 37.2980, lng: -1.8828 },
  { id: 'mercado-almeria', name: 'Mercado Central (Almería capital)', desc: 'Mercado modernista de 1892 en pleno centro de Almería. Una de las visitas imprescindibles de la capital: dos plantas llenas de puestos de pescado, marisco, fruta, especias y charcutería.', specialty: 'atún rojo de almadraba, gambas blancas de Almería, especias del norte de África, aceitunas aliñadas.', tip: 'En el piso de arriba hay una galería de bares donde desayunar con los lugareños. Cierra a las 14:00, llega por la mañana.', cat: 'abasto', url: 'https://www.google.com/maps/search/?api=1&query=36.8393,-2.4637', lat: 36.8393, lng: -2.4637, featured: true },
  { id: 'queseria-velez', name: 'Quesería Los Vélez', desc: 'Quesos artesanos de cabra y oveja de la Sierra de María-Los Vélez.', specialty: 'queso de cabra al romero, oveja semicurado y manchego de los Vélez.', tip: 'Pídelo en queserías de Vera o ve directamente al obrador en Vélez-Rubio.', cat: 'fish', lat: 37.6520, lng: -2.0760 },

  // Farmacias y salud
  { id: 'farmacia-1',     name: 'Farmacia (junto Consum)', cat: 'pharmacy', url: 'https://goo.gl/maps/bGMV1sjwUqrRTNzk6', lat: 37.2197, lng: -1.8083 },
  { id: 'farmacia-2',     name: 'Farmacia Vera Playa',     cat: 'pharmacy', url: 'https://goo.gl/maps/GaRHGscDhErp9kBG7', lat: 37.2200, lng: -1.8080 },

  // ==========================================================
  // CENTROS DE SALUD Y URGENCIAS, verificados mayo 2026 vía
  // sspa.juntadeandalucia.es. El Área de Gestión Sanitaria Norte
  // de Almería cubre Vera, Garrucha, Mojácar y comarca; hospital
  // de referencia en Huércal-Overa. La base 061 de Vera Playa
  // funciona como urgencias de zona.
  // ==========================================================
  { id: 'cs-vera',        name: 'Centro de Salud de Vera (base 061)',
    desc: 'Centro de salud y base de urgencias 061 que cubre Vera, Garrucha, Mojácar, Turre, Pulpí, Los Gallardos y Cuevas del Almanzora. Es la primera referencia ante cualquier urgencia que no requiera hospital.',
    tip: 'Teléfono de cita previa: 902 505 060. Urgencias 24h: 061 (gratuito desde móvil).',
    cat: 'health', url: 'https://goo.gl/maps/ei7cMoTYLmWLnWZj7',
    lat: 37.2473, lng: -1.8612, featuredOrder: 1 },
  { id: 'cs-garrucha',    name: 'Centro de Salud de Garrucha',
    desc: 'Consultorio principal de Garrucha. Atención primaria. Para urgencias fuera de horario derivan al centro de Vera o al 061.',
    cat: 'health', url: 'https://www.google.com/maps/search/?api=1&query=Centro+de+Salud+Garrucha',
    lat: 37.1815, lng: -1.8240 },
  { id: 'cs-mojacar-playa', name: 'Centro de Salud de Mojácar Playa',
    desc: 'Consultorio en Mojácar Playa. Atención primaria en horario diurno.',
    cat: 'health', url: 'https://www.google.com/maps/search/?api=1&query=Centro+de+Salud+Mojacar+Playa',
    lat: 37.1340, lng: -1.8510 },
  { id: 'hospital-huercal', name: 'Hospital La Inmaculada (Huércal-Overa)',
    desc: 'Hospital comarcal de referencia. Urgencias 24h, ingreso y especialidades. Distancia: ~30 min en coche desde Vera Playa por la A-7.',
    tip: 'Urgencias: 950 17 53 06. Centralita: 950 02 91 00.',
    cat: 'health', url: 'https://www.google.com/maps/search/?api=1&query=Hospital+La+Inmaculada+Huercal+Overa',
    lat: 37.3870, lng: -1.9450, featuredOrder: 2 },

  // ==========================================================
  // VETERINARIOS, verificados mayo 2026.
  // ==========================================================
  { id: 'vet-garrucha',   name: 'Clínica Veterinaria Garrucha (24h)',
    desc: 'Servicio de urgencias 24 h. Equipos de radiología, ecografía, endoscopia. La opción más rápida desde Vera Playa.',
    tip: 'Urgencias 24h: 619 23 60 59. Centralita: 950 13 22 00. Paseo del Malecón 204.',
    cat: 'vet', url: 'https://www.google.com/maps/search/?api=1&query=Clinica+Veterinaria+Garrucha+Malecon',
    lat: 37.1815, lng: -1.8225, featuredOrder: 1, rating: 4.6 },
  { id: 'vet-vera-plaza', name: 'Vet Care Vera Plaza',
    desc: 'Clínica veterinaria en Vera Playa con horario regular de lunes a sábado.',
    cat: 'vet', url: 'https://www.vetcareveraplaza.com/',
    lat: 37.2197, lng: -1.8083 },
  { id: 'vet-mojacar',    name: 'Clínica Veterinaria Costa Índalo (Mojácar)',
    desc: 'Servicio de urgencias 24h (nocturno y festivos). Cirugía de urgencias y múltiples especialidades.',
    cat: 'vet', url: 'https://www.google.com/maps/search/?api=1&query=Clinica+Veterinaria+Costa+Indalo+Mojacar',
    lat: 37.1380, lng: -1.8500 },

  // ==========================================================
  // GUARDERIAS / RESIDENCIAS PARA ANIMALES, verificados mayo 2026.
  // Si vas a hacer una excursión que no admite mascotas (parques
  // naturales con restricciones, museos, restaurantes pijos),
  // estas tres son las opciones cercanas.
  // ==========================================================
  { id: 'pet-vera',       name: 'Hotel Residencia Canina-Felina Vera (Llanos de Rosa)',
    desc: 'Más de 35 años cuidando perros y gatos. Parcelas individuales, paseos diarios, atención personalizada según el carácter de cada animal. También educación canina a domicilio.',
    tip: 'Llama con 1-2 días de antelación en temporada alta. Reserva mínima 1 noche; aceptan estancia de día.',
    cat: 'pet-board', url: 'https://www.hotelcaninovera.es/',
    lat: 37.2480, lng: -1.8400, featured: true, featuredOrder: 1, rating: 4.7 },
  { id: 'pet-mojacar',    name: 'Residencia Canina Mojácar',
    desc: 'Más de 15 años. Tres parcelas amplias para que los perros corran y socialicen. Especializada en estancias cortas (un día de excursión) y largas (vacaciones).',
    cat: 'pet-board', url: 'https://www.residenciacaninamojacar.com/',
    lat: 37.1350, lng: -1.8550, rating: 4.6 },
  { id: 'pet-garrucha',   name: 'Centro Canino Loma de Vera (Garrucha)',
    desc: 'Residencia, hotel y guardería de día. Acoge incluso perros con problemas de salud. Trato cercano, recomendado en los foros locales.',
    cat: 'pet-board', url: 'https://www.bydeperros.com/residencias/residencia-centro-canino-loma-de-vera-1048.html',
    lat: 37.1810, lng: -1.8290, rating: 4.5 },

  // ==========================================================
  // TIENDAS DE ANIMALES, verificadas agosto 2026.
  // Pienso, accesorios e higiene. Happy Pets está en la propia
  // carretera de Playas de Vera; Tucano Mascotas, en Vera pueblo,
  // suma peluquería canina y veterinario en el mismo sitio.
  // ==========================================================
  { id: 'pet-shop-happy', name: 'Happy Pets Garrucha',
    desc: 'Pienso, accesorios, juguetes e higiene para todo tipo de mascotas, más peluquería canina. En la carretera que une Playas de Vera con Garrucha.',
    cat: 'pet-shop', url: 'https://www.google.com/maps/search/?api=1&query=Happy+Pets+Garrucha+Carretera+de+Garrucha+Playas+de+Vera',
    lat: 37.1950, lng: -1.8200, featuredOrder: 1 },
  { id: 'pet-shop-tucano', name: 'Tucano Mascotas (Vera)',
    desc: 'Tienda de animales, peluquería canina y clínica veterinaria en el mismo local, en el centro de Vera.',
    cat: 'pet-shop', url: 'https://www.google.com/maps/search/?api=1&query=Tucano+Mascotas+Vera+Almeria',
    lat: 37.2467, lng: -1.8631 },

  // ==========================================================
  // FISIOTERAPIA, verificados mayo 2026.
  // ==========================================================
  { id: 'fisio-vera-salud', name: 'Centro de Fisioterapia Vera Salud (Garrucha)',
    desc: 'Centro especializado desde 2003. Fisioterapia, osteopatía, terapia manual y nutrición ortomolecular. Una de las referencias del Levante almeriense.',
    tip: 'Teléfono: 950 13 27 65. C/ del Mar 4, urbanización La Solana, Garrucha.',
    cat: 'physio', url: 'https://www.verasaludosteopatia.com/',
    lat: 37.1820, lng: -1.8240, featuredOrder: 1, rating: 4.7 },
  { id: 'fisio-vitea',    name: 'Vitea Fisioterapia (Vera)',
    desc: 'Centro de fisioterapia en Vera con 5/5 en valoraciones. Holistic Center.',
    tip: 'Teléfono: 663 024 255. Pje. Saturno 9, Vera pueblo.',
    cat: 'physio', url: 'https://holisticcenter.es/vitea-fisioterapia/',
    lat: 37.2495, lng: -1.8625, rating: 5.0 },
  { id: 'fisio-vane',     name: 'Clínica de Fisioterapia Vane (Garrucha)',
    desc: 'Fisioterapia en Garrucha. 5/5 en valoraciones.',
    cat: 'physio', url: 'https://www.google.com/maps/search/?api=1&query=Clinica+Fisioterapia+Vane+Garrucha+Moratin',
    lat: 37.1810, lng: -1.8235, rating: 5.0 },
  { id: 'fisio-rehab-vera', name: 'Centro de Rehabilitación Vera',
    desc: 'Centro de rehabilitación con fisioterapia en Vera pueblo.',
    cat: 'physio', url: 'https://www.google.com/maps/search/?api=1&query=Centro+Rehabilitacion+Vera+Villar',
    lat: 37.2490, lng: -1.8635 },

  // ==========================================================
  // BODEGAS Y ENOTURISMO, verificados mayo 2026 vía
  // bodegasierraalmagrera.com y enoturismospain.com.
  // ==========================================================
  { id: 'bodega-sierra-almagrera', name: 'Bodega Sierra Almagrera',
    desc: 'La única bodega del Levante almeriense con visitas. En Burjulú (Cuevas del Almanzora), a 350 m de altitud, rodeada por la Sierra de Almagrera. Hacen tintos y blancos en una zona donde la cultura argárica ya producía vino hace 4.000 años. Distancia: ~25 min en coche desde Vera Playa.',
    specialty: 'Visita guiada al viñedo + bodega + cata de 3-4 vinos (sus referencias destacadas son monovarietales de Syrah, Cabernet y Moscatel).',
    tip: 'Reserva imprescindible. Cierran agosto algunos días, confirma. Combínalo con visita a Cuevas del Almanzora pueblo y al castillo del Marqués de los Vélez.',
    cat: 'bodega', url: 'https://bodegasierraalmagrera.com/',
    lat: 37.3680, lng: -1.8120, featured: true, featuredOrder: 1, rating: 4.7 },
  { id: 'bodega-cortijo-el-cura', name: 'Cortijo El Cura Eco-Bodega (Laujar de Andarax)',
    desc: 'La bodega más antigua de Almería y la primera de la provincia en hacer vino ecológico certificado, desde 1998. Está a unos 1.000 m de altitud, en plena Alpujarra almeriense, entre Sierra Nevada y la Sierra de Gádor. Viñedo propio de 25 hectáreas, con cepas viejas de más de 40 años. Distancia: ~1 h 50 en coche desde Vera Playa, así que es plan de día entero.',
    specialty: 'Visita guiada a la finca y la bodega, museo de aperos antiguos, parral del que se prueban hasta 52 variedades de uva fresca según temporada, y cata de 5 vinos ecológicos con aperitivos de la zona.',
    tip: 'Reserva previa obligatoria, las visitas salen a las 11:00 todos los días (950 51 35 62). Está en la carretera de Laujar a Órgiva, km 4, paraje de Ojancos: el punto del mapa es orientativo, guíate por la carretera. Súbete el día entero y come en Laujar.',
    cat: 'bodega', url: 'https://cortijoelcura.com/',
    lat: 36.9850, lng: -2.9350 },
  { id: 'virgen-alcazar', name: 'Virgen del Alcázar', desc: 'Privado.',     cat: 'health', url: 'https://goo.gl/maps/AXJ74Goy1ESTtBVy7', lat: 37.6850, lng: -1.7060 },

  // Coworking y teletrabajo. El enlace abre una búsqueda en vivo en Maps,
  // así sigue siendo correcto aunque cambien los negocios concretos.
  { id: 'cw-biblio-vera', name: 'Biblioteca Pública de Vera', cat: 'coworking',
    desc: 'Sala silenciosa y climatizada con WiFi gratis: opción cómoda y sin coste para un par de horas de trabajo concentrado cerca de Hestía.',
    desc_en: 'Quiet, air-conditioned room with free WiFi: a comfy, no-cost option for a couple of hours of focused work near Hestía.',
    url: 'https://www.google.com/maps/search/?api=1&query=Biblioteca+P%C3%BAblica+Vera+Almer%C3%ADa', lat: 37.2473, lng: -1.8612 },
  { id: 'cw-cafes-garrucha', name: 'Cafeterías para teletrabajar (Garrucha y Mojácar)', cat: 'coworking',
    desc: 'Varias cafeterías del paseo de Garrucha y de Mojácar Playa tienen WiFi y enchufes, y no les importa que te quedes con el portátil fuera de las horas punta. Pide algo, elige mesa con sombra y a trabajar.',
    desc_en: 'Several cafés along the Garrucha promenade and Mojácar Playa have WiFi and plug sockets, and do not mind you settling in with a laptop outside peak hours. Order something, pick a shaded table and get to work.',
    url: 'https://www.google.com/maps/search/?api=1&query=cafeter%C3%ADa+wifi+Garrucha', lat: 37.1815, lng: -1.8235 },
  { id: 'cw-almeria', name: 'Coworking en Almería capital', cat: 'coworking',
    desc: 'Para quien necesite un puesto fijo con salas de reuniones, impresora y fibra simétrica, la oferta de coworking está en Almería capital, a unos 45 min. Busca y reserva el que mejor te encaje.',
    desc_en: 'If you need a fixed desk with meeting rooms, a printer and symmetric fibre, the coworking options are in the city of Almería, about 45 min away. Search and book whichever suits you best.',
    url: 'https://www.google.com/maps/search/?api=1&query=coworking+Almer%C3%ADa', lat: 36.8381, lng: -2.4597 },

  // Lavanderías y tintorerías
  { id: 'ln-veraplaya', name: 'Lavandería autoservicio (Vera Playa)', cat: 'laundry',
    desc: 'Lavadoras y secadoras de autoservicio en la zona de Vera Playa, útiles en estancias largas o para una colada rápida sin esperar al día de limpieza.',
    desc_en: 'Self-service washers and dryers in the Vera Playa area, handy for longer stays or a quick wash without waiting for cleaning day.',
    url: 'https://www.google.com/maps/search/?api=1&query=lavander%C3%ADa+autoservicio+Vera+Playa', lat: 37.2220, lng: -1.8090 },
  { id: 'ln-mojacar', name: 'Lavandería y tintorería en Mojácar', cat: 'laundry',
    desc: 'Lavado, secado y también tintorería y planchado en Mojácar Playa, para cuando necesites algo más que la lavadora del apartamento.',
    desc_en: 'Wash, dry and also dry cleaning and ironing in Mojácar Playa, for when you need more than the apartment washing machine.',
    url: 'https://www.google.com/maps/search/?api=1&query=lavander%C3%ADa+tintorer%C3%ADa+Moj%C3%A1car', lat: 37.1377, lng: -1.8523 },

  // Cajeros y bancos
  { id: 'atm-vera', name: 'Cajeros y bancos en Vera pueblo', cat: 'atm',
    desc: 'En el casco de Vera están las principales entidades (CaixaBank, Santander, BBVA, Unicaja y Cajamar) con sus cajeros, a unos 10 min en coche. Es donde más opciones juntas encontrarás.',
    desc_en: 'Vera town centre has the main banks (CaixaBank, Santander, BBVA, Unicaja and Cajamar) and their ATMs, about 10 min by car. It is where you will find the most options together.',
    url: 'https://www.google.com/maps/search/?api=1&query=cajeros+bancos+Vera+Almer%C3%ADa', lat: 37.2473, lng: -1.8612 },
  { id: 'atm-veraplaya', name: 'Cajero en Vera Playa', cat: 'atm',
    desc: 'En la zona comercial de Vera Playa hay cajeros para sacar efectivo sin bajar al pueblo. Comprueba la comisión en pantalla antes de aceptar, sobre todo en los cajeros independientes.',
    desc_en: 'The Vera Playa commercial area has ATMs to withdraw cash without driving to town. Check the on-screen fee before accepting, especially at independent ATMs.',
    url: 'https://www.google.com/maps/search/?api=1&query=cajero+Vera+Playa', lat: 37.2220, lng: -1.8090 },
  { id: 'atm-garrucha', name: 'Cajeros en Garrucha', cat: 'atm',
    desc: 'El paseo y el centro de Garrucha concentran varias entidades y cajeros, prácticos si estás de playa o de cena por la zona.',
    desc_en: 'The Garrucha promenade and centre have several banks and ATMs, handy if you are at the beach or out for dinner nearby.',
    url: 'https://www.google.com/maps/search/?api=1&query=cajeros+Garrucha+Almer%C3%ADa', lat: 37.1815, lng: -1.8235 },

  // Mercadillos (los mejores de la zona, ordenados por día)
  { id: 'm-vera-sab',     name: 'Mercadillo de Vera (sábado mañana)', desc: 'El más grande de la comarca. Frutas y verduras de la huerta, ropa, calzado, artesanía.', best: 'queso fresco de cabra y aceite local en la zona de productores.', tip: 'Llega sobre las 10:00, a la una empieza a recoger.', cat: 'market', lat: 37.2491, lng: -1.8639, featured: true },
  { id: 'm-mojacar-mie',  name: 'Mercadillo de Mojácar (miércoles mañana)', desc: 'En el Parque Comercial. Mezcla de productos frescos y artículos locales.', best: 'aceitunas aliñadas y especias de la sierra.', cat: 'market', lat: 37.1377, lng: -1.8523, featured: true },
  { id: 'm-garrucha-vie', name: 'Mercadillo de Garrucha (viernes mañana)', desc: 'Pequeño pero con muy buen pescado de la lonja al lado.', best: 'gamba roja de Garrucha al precio del día, pasa antes por la lonja.', tip: 'Combínalo con la subasta del puerto a las 17:00.', cat: 'market', lat: 37.1815, lng: -1.8235, featured: true },
  { id: 'm-pulpi-mie',    name: 'Mercadillo de Pulpí (miércoles mañana)', desc: 'En el centro del pueblo, ambiente local sin turistas.', best: 'higos chumbos en agosto y melones de huerta.', cat: 'market', lat: 37.4055, lng: -1.7635 },
  { id: 'm-cuevas-sab',   name: 'Mercadillo de Cuevas del Almanzora (sábado mañana)', desc: 'Junto al castillo. Frutas, verduras y ropa.', best: 'productos del valle del Almanzora.', cat: 'market', lat: 37.2980, lng: -1.8830 },
  { id: 'm-mercadillos',  name: 'Calendario semanal completo', desc: 'Todos los mercadillos de Almería por día y municipio.', cat: 'market', url: 'https://www.mercadillosemanal.com/en.almeria', lat: 37.2491, lng: -1.8639 },
  { id: 'm-artesanal-mojacar', name: 'Mercado artesanal de Mojácar Pueblo (verano)', desc: 'Plaza Nueva al atardecer en julio y agosto. Bisutería, cuero, cerámica.', best: 'artesanía local, perfecto para regalos.', tip: 'Empieza sobre las 20:00, cuando baja el sol.', cat: 'market', lat: 37.1380, lng: -1.8525 },

  // Actividades: más tranquilas, aptas para todas las edades.
  { id: 'aquavera',       name: 'Parque acuático Aquavera',
    desc: 'Toboganes, piscinas y zona infantil. A 5 min en coche dentro de la propia Vera Playa.',
    level: 'Fácil · todas las edades · zona infantil supervisada',
    cat: 'leisure', url: 'https://www.aquavera.com/', lat: 37.2280, lng: -1.8080, featured: true, featuredOrder: 1 },
  { id: 'rumboalcabo',    name: 'Paseos en barco · Rumbo al Cabo',
    desc: 'Salidas desde Garrucha con visita a calas accesibles solo por mar. Embarcación cómoda.', desc_en: 'Departures from Garrucha with visits to coves reachable only by sea. A comfortable boat.',
    level: 'Fácil · todas las edades · chalecos a bordo',
    cat: 'water', url: 'http://www.rumboalcabo.com/', lat: 37.1815, lng: -1.8235 },
  { id: 'caboafondo',     name: 'Paseos en barco · El Cabo a Fondo',
    desc: 'Excursiones marítimas por Cabo de Gata desde San José. Avistamiento de delfines algunos días.',
    level: 'Fácil · todas las edades',
    cat: 'water', url: 'https://elcaboafondo.es', lat: 36.7605, lng: -2.1075 },
  { id: 'cabogata',       name: 'Paseos en barco · Cabo de Gata',
    desc: 'Travesía por las calas vírgenes del parque natural.',
    level: 'Fácil · todas las edades',
    cat: 'water', url: 'https://www.cabogataalmeria.com', lat: 36.7605, lng: -2.1075 },
  { id: 'los-barqueros',  name: 'Los Barqueros · Paseos en barco desde Las Negras',
    desc: 'Salidas desde Las Negras, el rincón más salvaje del Parque Natural de Cabo de Gata. Paseos y rutas en barco por las calas vírgenes del parque, accesibles únicamente desde el mar. La zona de Las Negras–San Pedro guarda algunas de las aguas más transparentes de toda la costa mediterránea. Distancia: ~45 min desde Vera Playa por carretera.', desc_en: 'Departures from Las Negras, the wildest corner of Cabo de Gata Natural Park. Boat trips along the Park\'s unspoilt coves, reachable only from the sea. The Las Negras-San Pedro area holds some of the clearest water on the whole Mediterranean coast. Distance: ~45 min from Vera Playa by road.',
    specialty: 'Calas totalmente vírgenes sin acceso terrestre · fondo marino intacto · paisaje volcánico único.',
    level: 'Fácil · todas las edades · reserva previa recomendada',
    phone: '642 026 020',
    cat: 'water', url: 'https://losbarqueros.com', lat: 36.8720, lng: -2.0150, featured: true, featuredOrder: 4 },
  { id: 'mojacar-fiesta', name: 'Mojácar Fiesta · actividades',
    desc: 'Catálogo amplio de planes en Mojácar (kayak, paddle surf, paseos, alquiler de barcos).',
    level: 'Variable · cada actividad indica su exigencia',
    cat: 'leisure', url: 'https://mojacarfiesta.com/actividades/', lat: 37.1377, lng: -1.8523 },
  { id: 'biplaza',        name: 'Vuelo en biplaza (Vera-Palomares)',
    desc: 'Vuelos en ultraligero biplaza desde el aeródromo de Palomares. Vistas de costa, salinas y desierto.',
    level: 'Fácil · 8+ años · sin movilidad reducida (acceso al avión)',
    cat: 'leisure', url: 'https://aeronomadas.com/es/vuelos-biplaza', lat: 37.2320, lng: -1.8070 },
  { id: 'turismo-ind',    name: 'Turismo industrial y científico',
    desc: 'Visitas guiadas a invernaderos, plantas solares y observatorios de Almería.',
    level: 'Fácil · todas las edades',
    cat: 'leisure', url: 'https://myalmeria.com/turismo-industrial-y-cientifico-en-almeria', lat: 36.8400, lng: -2.4600 },

  // ==========================================================
  // DEPORTE Y AVENTURA, actividades más exigentes con prerrequisitos.
  // Cada una incluye dificultad, edad mínima y notas de aptitud
  // (saber nadar, movilidad, equipo). Verificadas mayo 2026 vía
  // Garrucha Adventure Sports, Mojácar Tour, Deep Emotion,
  // Wikiloc y la red de senderos de Almería.
  // ==========================================================
  { id: 'lunar-cable',    name: 'Lunar Cable Park (wakeboard · ski náutico)',
    desc: 'Cable ski sobre el antiguo canal de remo de los Juegos Mediterráneos 2005, junto al embalse de Cuevas del Almanzora. Reinaugurado en 2019 como Lunar Cable Park. Sin barco, sin olas, el cable te arrastra. Distancia: ~20 km / 24 min desde Vera Playa por carretera local pasando por Vera y Cuevas del Almanzora.', desc_en: 'Cable ski on the former rowing canal of the 2005 Mediterranean Games, next to the Cuevas del Almanzora reservoir. Reopened in 2019 as Lunar Cable Park. No boat, no wake, the cable pulls you along. Distance: ~20 km / 24 min from Vera Playa by local road via Vera and Cuevas del Almanzora.',
    specialty: 'Sistema de 5 torres para wakeboard, ski náutico y kneeboard. Además: circuito hinchable acuático (el mayor del sur de España), kayak, paddle surf, mini-rampa de skate y gimnasio outdoor. Sesiones de iniciación con instructor.',
    level: 'Medio · 8+ años en cable infantil · 12+ años en cable principal · Saber nadar bien · Forma física básica',
    tip: 'Reserva online con 24 h en julio-agosto. Llévate crema solar, gorra y agua, el sol pega fuerte sobre el embalse. La primera caída es a los 5 minutos; al final del día acabas tirado en la hamaca con muy buena cara. Avísanos antes de ir: hay mucho personal y es necesario avisar antes a la dueña para que el descuento funcione sin líos.',
    cat: 'adventure', url: 'https://lunarcablepark.com/', lat: 37.3970, lng: -1.7320, featured: true, featuredOrder: 1, rating: 4.7,
    discount_es: '10% de descuento para huéspedes de Hestía: enséñales tu reserva al llegar.',
    discount_en: '10% discount for Hestía guests: show them your booking on arrival.' },
  { id: 'sport-garrucha-adventure', name: 'Garrucha Adventure Sports · pesca y alquiler de barcos',
    desc: 'Empresa especializada en pesca recreativa con embarcación Menorquina 500 (4 personas). Salidas desde el puerto de Garrucha. También alquilan barcos sin patrón y con patrón. Distancia: ~10 min en coche desde Vera Playa (~7 km).', desc_en: 'A company specialising in recreational fishing aboard a 4-person Menorquina 500 boat. Departures from Garrucha harbour. Also rents boats with or without a skipper. Distance: ~10 min by car from Vera Playa (~7 km).',
    specialty: 'Pesca privada de 4 h o día completo · alquiler de barcos por horas o jornada · paseos guiados.',
    level: 'Fácil · 6+ años con adulto · No apto si te marea el barco con facilidad',
    tip: 'Reserva con días de antelación, sobre todo en julio-agosto. Si vais 4, sale más a cuenta el privado que el compartido. Patrón profesional incluido en el privado.',
    cat: 'water', url: 'https://garruchaadventuresports.com/', lat: 37.1810, lng: -1.8210, featured: true, featuredOrder: 2, rating: 4.8 },
  { id: 'sport-mojacar-tour-snorkel', name: 'Snorkel Cabo de Gata · Mojácar Tour',
    desc: 'Excursión guiada en barco a las calas vírgenes de Cabo de Gata (Cala de Enmedio, San Pedro, Plomo). Recogida en Vera Playa o Garrucha. Día completo 9:00-18:00. Equipo y picnic incluidos.', desc_en: 'Guided boat trip to the unspoilt coves of Cabo de Gata (Cala de Enmedio, San Pedro, Plomo). Pick-up in Vera Playa or Garrucha. Full day, 9am-6pm. Equipment and picnic included.',
    specialty: 'Para por Mesa Roldán (escenario de Juego de Tronos) y permite snorkel en aguas cristalinas con peces y posidonia.',
    level: 'Fácil-Medio · 8+ años · Saber nadar · Hacer snorkel básico',
    tip: 'Llévate calzado de agua o sandalias antideslizantes, algunas calas tienen piedras al entrar. La crema solar tiene que ser biodegradable (Cabo de Gata es parque protegido).',
    cat: 'water', url: 'https://mojacartour.com/', lat: 37.1377, lng: -1.8523, featured: true, featuredOrder: 3 },
  { id: 'sport-deep-emotion', name: 'Snorkel y buceo · Deep Emotion (Mojácar)',
    desc: 'Centro de buceo en Mojácar con salidas diarias a Cabo de Gata. Snorkel guiado 60 €/persona (incluye traslado, equipo, guía, fotos y picnic). Buceo PADI desde bautismo a Open Water.',
    specialty: 'Inmersiones de 2 h con guía profesional. Bautismo de buceo para no certificados.',
    level: 'Snorkel: Medio · 8+ años · Saber nadar. · Buceo: Alto · 10+ años · Examen médico simple',
    tip: 'Salida temprana (8:00), pero compensa: el mar está plano y la luz para fotos es perfecta.',
    cat: 'water', url: 'https://deepemotiondiving.com/', lat: 37.1380, lng: -1.8520 },
  { id: 'buceo-tortuga',  name: 'Buceo · Tortuga (Vera Playa)',
    desc: 'Centro de buceo cercano, con bautismos y cursos PADI completos.', desc_en: 'Nearby dive centre, with try-dives and full PADI courses.',
    level: 'Bautismo: Medio · 10+ años · Buena salud cardiopulmonar. · Cursos PADI: Alto · 12+ años con autorización',
    cat: 'water', url: 'https://www.buceotortuga.com', lat: 37.2280, lng: -1.8030 },
  { id: 'buceo-villaricos', name: 'Buceo · Villaricos Sub',
    desc: 'Inmersiones en los pecios y arrecifes de Villaricos. Equipo completo en alquiler.', desc_en: 'Dives on the wrecks and reefs of Villaricos. Full equipment rental.',
    level: 'Medio-Alto · titulación PADI Open Water o equivalente · 14+ años',
    cat: 'water', url: 'https://www.villaricosub.com', lat: 37.2470, lng: -1.7730 },
  { id: 'buceo-mojacar',  name: 'Buceo · Mojácar',
    desc: 'Centro tradicional de buceo en Mojácar.',
    level: 'Bautismo: Medio · 10+ años. · Inmersiones: depende del nivel certificado',
    cat: 'water', url: 'https://www.buceomojacar.com', lat: 37.1380, lng: -1.8520 },
  { id: 'aquamundo',      name: 'Motos de agua · Aquamundo (sin titulación)',
    desc: 'Alquiler de motos de agua en Vera Playa, sin necesidad de licencia. Sesiones de 15-30 min en zona acotada.', desc_en: 'Jet ski rental in Vera Playa, no licence required. 15-30 min sessions in a marked-off area.',
    level: 'Medio · 16+ años (carnet de identidad obligatorio) · Saber nadar · No apto embarazadas ni problemas de espalda',
    tip: 'Casco y chaleco incluidos. Lleva ropa que se pueda mojar, terminas calado.',
    cat: 'water', url: 'https://www.aquamundo.es', lat: 37.2300, lng: -1.7960 },
  { id: 'jetski-island',  name: 'Motos de agua · Desert Island (Carboneras)',
    desc: 'Salidas guiadas en moto de agua por la costa de Cabo de Gata desde Carboneras. Recorridos hasta calas a las que no llegan los barcos.',
    level: 'Medio-Alto · 18+ años con DNI · Saber nadar · No apto embarazadas',
    tip: 'Distancia: 50 min en coche desde Vera Playa. Reserva por Instagram.',
    cat: 'water', url: 'https://instagram.com/desertislandjetskiclub', lat: 36.9990, lng: -1.9010 },
  { id: 'karting',        name: 'Karting Garrucha',
    desc: 'Pista de karting outdoor en Garrucha. Karts adultos y karts infantiles separados. Distancia: ~10 min en coche desde Vera Playa.', desc_en: 'Outdoor karting track in Garrucha. Separate adult and children\'s karts. Distance: ~10 min by car from Vera Playa.',
    level: 'Fácil-Medio · adultos en kart grande · niños 8+ años con karts pequeños · No apto problemas cervicales',
    cat: 'adventure', url: 'https://kartinggarrucha.es/', lat: 37.1810, lng: -1.8230 },
  { id: 'buggy',          name: 'Buggy en el desierto de Tabernas',
    desc: 'Rutas en buggy 4×4 por el desierto de Tabernas (escenario de los spaghetti westerns). Ruta corta 1 h o larga 3 h con paradas. Distancia: ~1 h en coche desde Vera Playa (~70 km).',
    level: 'Medio · 18+ años para conducir · 6+ años de copiloto con adulto · No apto embarazadas ni problemas de espalda · Polvo y vibración alta',
    tip: 'Llévate gafas de sol, pañuelo o buff para la boca y agua. Acabas blanco de polvo, es parte de la experiencia.',
    cat: 'adventure', url: 'https://buggy-almeria.com/', lat: 37.0540, lng: -2.3880 },
  { id: 'vera-surfing',   name: 'Vera Surfing · clases de surf',
    desc: 'Clases de surf y SUP en la propia Playa de Vera. Material en alquiler.', desc_en: 'Surf and SUP lessons right on Vera beach. Equipment rental.',
    level: 'Fácil · 6+ años con instructor · Saber nadar',
    cat: 'water', url: 'https://cambiatugesto.vera.es/turismo/index.php?page=directorio_view&id=1498', lat: 37.2240, lng: -1.7950 },
  { id: 'vela-almeria',   name: 'Vela Almería · iniciación a la vela',
    desc: 'Cursos de iniciación a la vela en el puerto de Almería. Salidas en velero ligero y crucero.',
    level: 'Medio · 10+ años con autorización · Saber nadar',
    cat: 'water', url: 'https://www.velaalmeria.es', lat: 36.8350, lng: -2.4630 },

  // Trekking, rutas verificadas en wikiloc / senderosdealmeria.es
  // ── Cabo de Gata ──────────────────────────────────────────────
  { id: 'trek-genoveses-monsul', name: 'San José → Los Genoveses → Mónsul (PR-A 47)',
    desc: 'La ruta costera más espectacular del Parque Natural. Pasa por la bahía abierta de Los Genoveses y acaba en Mónsul, con sus rocas volcánicas negras y olas que moldean la arena como dunas. Patrimonio UNESCO.', desc_en: 'The Natural Park\'s most spectacular coastal route. Passes through the open bay of Los Genoveses and ends at Mónsul, with its black volcanic rocks and dune-sculpting waves. UNESCO World Heritage.',
    specialty: '~8 km ida · 3 h · desnivel 250 m · señalizada PR-A 47.',
    level: 'Medio · 12+ años · Sin sombra, imprescindible 2 L agua/persona en verano.',
    tip: 'En julio-agosto, Los Genoveses solo es accesible a pie o en bus lanzadera desde San José (coche no pasa). Llega antes de las 9 h o verás cola. En mayo o septiembre lo tienes casi solo.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Playa+Los+Genoveses+San+Jose+Almeria', lat: 36.7617, lng: -2.1050, featured: true, featuredOrder: 11 },
  { id: 'trek-negras-san-pedro', name: 'Las Negras → Cala de San Pedro',
    desc: 'Senda costera por acantilados hasta una cala remota con un castillo nazarí del s.XV y agua cristalina. Al llegar encuentras una pequeña comunidad autosuficiente que vende café y fruta. Sin carretera de acceso.', desc_en: 'Coastal trail along cliffs to a remote cove with a 15th-century Nasrid castle and crystal-clear water. On arrival you\'ll find a small self-sufficient community selling coffee and fruit. No road access.',
    specialty: '~4 km ida · 1h15 · 150 m desnivel · sendero de tierra, algo expuesto en un tramo.',
    level: 'Fácil-Medio · 10+ años · Calzado de trekking.',
    tip: 'Una de las calas más bonitas de España, con muy pocos turistas por el acceso. Lleva comida, en verano el sendero tiene 1 h de vuelta con calor. Madruga.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Cala+San+Pedro+Las+Negras+Almeria', lat: 36.8800, lng: -2.0164, featured: true, featuredOrder: 12 },
  { id: 'trek-isleta-escullos', name: 'Isleta del Moro → Los Escullos (Cabo de Gata)',
    desc: 'Senda litoral entre dos de los pueblos más pintorescos del parque. Acantilados volcánicos, calas pequeñas sin nombre, vistas a La Polacra (roca vertical en el mar) y al Castillo de Los Escullos.',
    specialty: '~5 km · 1h45 · 180 m desnivel acumulado.',
    level: 'Fácil-Medio · Todas las edades con calzado cerrado.',
    tip: 'Empieza en Isleta del Moro (aparcar en el pueblo) y termina en Los Escullos. Desayuna en el bar de Isleta antes de salir.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Isleta+del+Moro+sendero+Los+Escullos', lat: 36.8964, lng: -1.9837 },
  { id: 'trek-rodalquilar-albaricoques', name: 'Rodalquilar → Los Albaricoques → Pozo de los Frailes',
    desc: 'Ruta interior por el corazón volcánico del Cabo de Gata. Pasa por el antiguo pueblo minero de Los Albaricoques (escenario de spaghetti-westerns en los 60), campos de chumberas y taray, y el pozo de piedra volcánica del s.XVI.',
    specialty: '~12 km circular · 3h30 · 300 m desnivel.',
    level: 'Medio · 12+ años · Ruta señalizada pero con tramos sin sombra.',
    tip: 'El bar de Los Albaricoques (Bar Tito) sirve bocadillos legendarios, ideal para el descanso a mitad de ruta. Cierra en agosto: lleva tu comida.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Rodalquilar+Almeria+senderismo', lat: 36.8533, lng: -2.0497 },
  { id: 'trek-faro-cabo-gata', name: 'Circuito Faro de Cabo de Gata – Las Amoladeras',
    desc: 'Ruta fácil que rodea el extremo sur del parque natural. Pasa junto a la laguna de El Charco (flamencos rosados de octubre a marzo), la playa de Las Amoladeras y el faro. Paisaje desértico y marino al mismo tiempo.',
    specialty: '~9 km circular · 2h30 · desnivel mínimo · apto para familia.',
    level: 'Fácil · Todas las edades · Parte del trayecto por pista de arena.',
    tip: 'En otoño-invierno puedes ver flamencos, cigüeñuelas y avoceetas en la laguna. Lleva prismáticos. El chiringuito del faro abre de Semana Santa a septiembre.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Faro+Cabo+de+Gata+senderismo', lat: 36.7269, lng: -2.1898 },
  // ── Sierra Cabrera ─────────────────────────────────────────────
  { id: 'trek-sierra-cabrera-cumbre', name: 'Cumbre de Sierra Cabrera (Punta Entinas)',
    desc: 'Ascenso a la cima de la Sierra Cabrera (~470 m) por la cara norte. Vistas de 360°: mar Mediterráneo, el delta del Almanzora, Mojácar y en días claros las cumbres nevadas de Sierra Nevada.',
    specialty: '~8 km circular · 3 h · 420 m desnivel.',
    level: 'Medio-Alto · 14+ años · Tramos sin sendero marcado, útil GPS o wikiloc.',
    tip: 'Solo en temporada fría (oct-abr). En verano el calor y el riesgo de incendio lo hacen inviable. Arrancar desde Turre por la pista del cementerio.',
    cat: 'trek', url: 'https://www.wikiloc.com/wikiloc/find.do?act=trail&sport=9&lat=37.1550&lon=-1.8700&page=1', lat: 37.1550, lng: -1.8700 },
  { id: 'trek-cabrera-turre-bedar', name: 'Turre → Bédar por la Sierra Cabrera',
    desc: 'Travesía de pueblo a pueblo cruzando la sierra. Sale de Turre y sube al collado con vistas a la costa y el valle del Aguas; baja a Bédar, pueblo fortaleza sobre un cerro con iglesia del s.XVI.',
    specialty: '~11 km lineales · 3h30 · 500 m desnivel ascenso.',
    level: 'Medio · 12+ años · Requiere transporte de vuelta (taxi o dos coches).',
    tip: 'Bédar tiene un par de bares. Llama antes para confirmar horario (pueblo pequeño, cierran sin previo aviso en días entre semana).',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Sendero+Turre+Bedar+Sierra+Cabrera', lat: 37.1600, lng: -1.8900 },
  // ── Desde Vera Playa (saliendo desde los apartamentos) ────────
  { id: 'trek-vera-garrucha', name: 'Vera Playa → Garrucha (paseo litoral)',
    desc: 'Paseo llano por la orilla del mar desde Vera Playa hasta el puerto pesquero de Garrucha. Sin desnivel, apta para carrito o personas mayores. Al llegar, el puerto tiene freidurías con el mejor pescado de la zona.', desc_en: 'Flat walk along the shore from Vera Playa to Garrucha\'s fishing harbour. No incline, buggy or elderly-friendly. At the harbour, fried-fish restaurants serve the area\'s best catch.',
    specialty: '~4 km · 55 min · completamente plano · arena y paseo marítimo.',
    level: 'Muy fácil · Todas las edades · Carrito de bebé posible.',
    tip: 'Sale de la playa frente a los apartamentos hacia el sur. Llega a Garrucha a la hora de comer: la Lonja, El Ancla o El Cid están a metros del puerto.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Paseo+maritimo+Vera+Playa+Garrucha', lat: 37.2270, lng: -1.7965, featured: true, featuredOrder: 13 },
  { id: 'trek-vera-villaricos', name: 'Vera Playa → Villaricos (ruinas romanas)',
    desc: 'Paseo hacia el norte por la playa y los acantilados bajos hasta llegar a Villaricos, donde hay restos de una colonia fenicia y romana del s.III a.C. Termina en el Parque Arqueológico con vistas al delta del Almanzora.', desc_en: 'Walk north along the beach and low cliffs to Villaricos, where remains of a 3rd-century BC Phoenician and Roman colony stand. Ends at the Archaeological Park with views over the Almanzora delta.',
    specialty: '~5 km · 1h15 · plano · arena y camino de tierra junto al acantilado.',
    level: 'Muy fácil · Todas las edades.',
    tip: 'Villaricos tiene un par de bares al lado del chiringuito de la playa. El Parque Arqueológico es visita libre y gratuita (señalizada junto al merendero).',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Villaricos+Parque+Arqueologico+Almeria', lat: 37.2340, lng: -1.7910 },
  { id: 'trek-vera-pueblo', name: 'Vera Playa → Vera pueblo (por el barranquillo)',
    desc: 'Paseo de unos 40 minutos hacia el interior subiendo suavemente por la carretera vieja y el camino rural hasta el casco histórico de Vera. Acaba en la Catedral-fortaleza (s.XVI) construida para resistir ataques berberiscos.', desc_en: 'A roughly 40-minute walk inland, climbing gently along the old road and rural track to Vera\'s historic centre. Ends at the 16th-century fortress-cathedral, built to withstand Berber raids.',
    specialty: '~3,5 km · 40 min · 80 m desnivel · camino mixto asfalto/tierra.',
    level: 'Fácil · 8+ años · Subida suave.',
    tip: 'Vera pueblo tiene una plaza mayor tranquila con buenos bares de tapas. Coge el autobús de vuelta o llama a un taxi desde la plaza (5 min, ~8 €).',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Vera+Almeria+casco+historico+Catedral', lat: 37.2491, lng: -1.8639 },
  // ── Rutas entre pueblos ────────────────────────────────────────
  { id: 'trek-mojacar-garrucha', name: 'Paseo costero Mojácar Playa – Garrucha',
    desc: 'Ruta de paseo (no técnica) por el Paseo del Mediterráneo de Mojácar Playa hasta el puerto pesquero de Garrucha. Sin desnivel, perfecta con niños. La llegada al puerto con las barcas de pesca y las freidurías lo convierte en plan completo.', desc_en: 'An easy walk (no technical difficulty) along Mojácar Playa\'s Paseo del Mediterráneo to Garrucha\'s fishing harbour. No incline, great with kids. Arriving at the harbour with the fishing boats and fried-fish spots makes it a complete plan.',
    specialty: '~5 km · 1h15 · plano · asfalto y paseo marítimo.',
    level: 'Muy fácil · Todas las edades · Carrito de bebé posible.',
    tip: 'Llega a Garrucha a mediodía y come pescado recién descargado en la Lonja o en el Bar El Puerto.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Paseo+Maritimo+Mojacar+Garrucha', lat: 37.1800, lng: -1.8280 },
  // ── Rutas existentes ───────────────────────────────────────────
  { id: 'trek-la-mena',   name: 'Sendero La Mena – Macenas (PR-A 96)',
    desc: 'Ruta lineal junto al mar entre los acantilados de Mojácar y la playa de Macenas. Pasa por la Torre del Pirulico (s.XVI) y miradores.', desc_en: 'Linear coastal route between the cliffs of Mojácar and Macenas beach. Passes the 16th-century Torre del Pirulico watchtower and several viewpoints.',
    specialty: '~6 km · 2 h · desnivel mínimo · señalizada PR-A 96.',
    level: 'Fácil · todas las edades (con cuidado en tramos cerca del acantilado) · Apta para mayores con buena movilidad',
    tip: 'Mejor por la mañana o al atardecer, sin sombra. Lleva 1,5 L agua/persona en verano.',
    cat: 'trek', url: 'https://senderosdealmeria.es/otras-zonas/la-mena-macenas-pr-a-96/', lat: 37.1130, lng: -1.8500, featured: true, featuredOrder: 5 },
  { id: 'trek-marina-mojacar', name: 'Marina de la Torre → Mojácar Pueblo',
    desc: 'Subida desde la costa hasta el casco antiguo de Mojácar. ~7 km ida y vuelta, baja dificultad.',
    level: 'Fácil-Medio · 10+ años · Subida sostenida pero corta',
    tip: 'Combínalo con desayuno o comida en la Plaza Nueva de Mojácar arriba.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Marina+de+la+Torre+Mojacar+sendero', lat: 37.1100, lng: -1.8395 },
  { id: 'trek-rambla-sopalmo', name: 'Rambla del Sopalmo',
    desc: 'Sendero por la rambla del Sopalmo (Sierra Cabrera). Descenso suave de ~90 min.',
    level: 'Fácil · todas las edades · Calzado cerrado',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Rambla+Sopalmo+Sierra+Cabrera', lat: 37.1400, lng: -1.8800 },
  { id: 'trek-jali',      name: 'El Jalí – Sierra Cabrera (Turre)',
    desc: 'Ruta circular exigente con ascenso pronunciado y vistas del valle del Aguas y la Sierra Cabrera. ~12 km · 4 h · desnivel ~700 m.',
    level: 'Alto · 14+ años con experiencia · Buena forma física · No apto principiantes ni con problemas de rodilla',
    tip: 'Sólo en otoño-invierno-primavera: en verano hace demasiado calor para subir. Lleva 2 L agua, comida y bastones.',
    cat: 'trek', url: 'https://www.wikiloc.com/hiking-trails/cortijo-cabrera-turre-mojacar-6347444', lat: 37.1550, lng: -1.8700 },
  // ── Excursión de día completo, fuera de Almería ────────────────
  { id: 'trek-castril',   name: 'Cerrada de Utrero (Sierra de Castril, Granada)',
    desc: 'Cañón kárstico en el extremo norte de Granada, con el río Castril naciendo entre paredes de piedra caliza, cascadas y pasarelas de madera sobre el agua. Parque Natural.', desc_en: 'Karst canyon at the northern tip of Granada province, with the Castril river rising between limestone walls, waterfalls and wooden walkways over the water. Natural Park.',
    specialty: '~2,5 km ida y vuelta · 1h30 · desnivel suave · pasarelas y sendero de tierra.',
    level: 'Fácil · todas las edades con calzado cerrado · tramos con roca húmeda.',
    tip: 'Aparca en el área habilitada antes del cañón, la pista final no es apta para todos los coches. Combínalo con el pueblo de Castril, colgado sobre su propio barranco.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Cerrada+de+Utrero+Castril+Granada', lat: 37.8047, lng: -2.7729, featured: true },
  { id: 'trek-espuna',    name: 'Sendero de Las Cámaras (Sierra Espuña, Murcia)',
    desc: 'El mayor espacio natural de Murcia: pinares de repoblación centenarios y la vía ferrata y sendero de Las Cámaras hasta el Morrón de Totana, con cabras montesas casi seguras.', desc_en: 'Murcia\'s largest natural area: century-old reforested pine woods and the Las Cámaras via ferrata and trail up to the Morrón de Totana, with Spanish ibex sightings almost guaranteed.',
    specialty: '~7 km circular · 3 h · desnivel 400 m · tramo final con pasamanos.',
    level: 'Medio · 12+ años con calzado de trekking · el tramo de Las Cámaras exige algo de cabeza para las alturas.',
    tip: 'El Centro de Visitantes de El Berro tiene mapas de todas las rutas y el estado de las pistas. En primavera hay más agua en las fuentes.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Sierra+Espuna+Centro+de+Visitantes+El+Berro', lat: 37.8580, lng: -1.5550, featured: true },
  { id: 'trek-gebas',     name: 'Barrancos de Gebas (Alhama de Murcia)',
    desc: 'Paisaje de cárcavas y badlands formado por la erosión de margas y arcillas, con cañones estrechos y formaciones que parecen de otro planeta. Muy distinto a todo lo que hay en la costa.', desc_en: 'A landscape of gullies and badlands shaped by the erosion of marl and clay, with narrow canyons and formations that look like another planet. Quite unlike anything on the coast.',
    specialty: '~4 km circular · 1h30 · desnivel mínimo · sendero de tierra sin sombra.',
    level: 'Fácil · todas las edades · evitar en pleno verano por la falta de sombra.',
    tip: 'Mejor con luz rasante, al atardecer o a primera hora de la mañana: el color de la tierra cambia por completo.',
    cat: 'trek', url: 'https://www.google.com/maps/search/?api=1&query=Barrancos+de+Gebas+Alhama+de+Murcia', lat: 37.8280, lng: -1.4230, featured: true },
  { id: 'club-nautico',   name: 'Club Náutico Almanzora', cat: 'water', url: 'https://maps.app.goo.gl/kgT5rYortJ2s5oPN8', lat: 37.2530, lng: -1.7720 },
  { id: 'bicis',          name: 'Alquiler de bicicletas (Vera Playa)', cat: 'leisure', url: 'https://maps.app.goo.gl/yPqqBXpwgcZyu6568', lat: 37.2270, lng: -1.7965 },
  { id: 'bicis-villaricos',name: 'Bicis Villaricos', desc: 'Tel. 627 139 092', cat: 'leisure', lat: 37.2470, lng: -1.7730 },

  // Pueblos
  // Pueblos: cada uno con atractivos, recomendaciones y eventos clave.
  // El campo `events` es una lista de fiestas/festivales con su mes.
  { id: 't-mojacar',      name: 'Mojácar',                desc: 'El pueblo blanco más fotografiado de Almería, colgado sobre un cerro a 175 m. Herencia árabe en cada calle estrecha encalada.', desc_en: 'Almería\'s most photographed white village, perched on a hill at 175 m. Moorish heritage in every whitewashed narrow street.', best: 'Plaza del Frontón al atardecer (mirador), Fuente Mora, Iglesia de Santa María (fortaleza-iglesia), Puerta de la Ciudad y el símbolo del Indalo.', tip: 'Aparca en el parking de la entrada y sube andando. Mejor a última hora, la luz dora las fachadas y bajan las temperaturas.', events: [
      { name: 'Moros y Cristianos', when: '2.ª semana de junio', d: 'Tres días de desfiles, embajadas y batallas históricas en homenaje a la Reconquista de 1488.' },
      { name: 'Fiestas patronales de San Agustín', when: '28-29 de agosto', d: 'Procesión del Indalo, conciertos en Plaza Nueva y verbenas en la playa.' },
      { name: 'Carnaval de Mojácar', when: 'mediados de febrero', d: 'Desfile por la calle de Mojácar Playa, gratuito. En 2026 fue del 13 al 18 de febrero. Confirma el programa en el ayuntamiento.' },
      { name: 'Noche de los Museos', when: 'mayo', d: 'Visitas nocturnas gratuitas a museos y galerías del casco antiguo.' },
      { name: 'Cabalgata de Reyes Magos', when: '5 de enero', d: 'Los Reyes Magos recorren el casco antiguo; buen plan de invierno para ir con niños.' },
      { name: 'Encendido de las luces de Navidad y Disney Day', when: 'finales de noviembre', d: 'Personajes Disney por el casco antiguo y encendido de las luces a las 19:00. Confirma el programa en el ayuntamiento.' },
    ], cat: 'town', lat: 37.1377, lng: -1.8523, featured: true },
  { id: 't-vera',         name: 'Vera pueblo',            desc: 'Cabecera comarcal. Plaza Mayor con palmeras, iglesia-fortaleza del s. XVI, ayuntamiento del s. XVIII y restos de la muralla.', desc_en: 'The comarca\'s main town. Palm-lined Plaza Mayor, a 16th-century fortress-church, an 18th-century town hall and remains of the old wall.', best: 'Iglesia de la Encarnación (sólo fortaleza de iglesia conservada en Andalucía con cuatro torres), Plaza Mayor, Mercado de Abastos y Museo Histórico Municipal.', tip: 'Aprovecha la mañana de sábado para el mercadillo grande y queda a comer en Juan Moreno o Terraza Carmona.', events: [
      { name: 'Feria y Fiestas de Vera (San Cleofás)', when: '24-29 de septiembre', d: 'Feria patronal con caseta municipal, conciertos, toros y procesión de San Cleofás.' },
      { name: 'Romería de la Virgen de las Angustias', when: 'último domingo de abril', d: 'Romería al santuario de Cabrera con caballos y carretas engalanadas.' },
      { name: 'Festival de Cante Flamenco', when: 'agosto', d: 'Uno de los festivales flamencos veteranos del Levante almeriense.' },
      { name: 'Belén monumental y ruta de belenes', when: 'diciembre, hasta el 6 de enero', d: 'Belén monumental con más de 2.000 figuras artesanales y ruta de belenes por el pueblo. Confirma el programa en el ayuntamiento.' },
    ], cat: 'town', lat: 37.2491, lng: -1.8639, featured: true },
  { id: 't-velez',        name: 'Vélez-Rubio',            desc: 'Puerta de la Comarca de los Vélez, al norte de la provincia. Imponente arquitectura barroca y casas señoriales.', best: 'Iglesia de la Encarnación (catedral barroca del s. XVIII), Museo Comarcal Velezano y Casa de los Arrieros.', tip: 'Combina con Vélez-Blanco y la Cueva de los Letreros (arte rupestre Patrimonio UNESCO). Un día perfecto desde Vera.', events: [
      { name: 'Fiestas patronales en honor a la Virgen del Carmen', when: '15-16 de julio', d: 'Procesión nocturna y verbena en la plaza.' },
      { name: 'Romería de la Virgen de la Cabeza', when: 'último domingo de abril', d: 'Una de las romerías más arraigadas de la sierra.' },
    ], cat: 'town', lat: 37.6520, lng: -2.0760 },
  { id: 't-velez-blanco', name: 'Vélez-Blanco',           desc: 'Pueblo encalado coronado por uno de los castillos renacentistas más bellos de España. Su patio original está hoy en el Metropolitan de Nueva York.', desc_en: 'Whitewashed village crowned by one of the finest Renaissance castles in Spain. Its original courtyard is now in New York\'s Metropolitan Museum.', best: 'Castillo del Marqués de los Vélez (s. XVI), Cueva de los Letreros (arte rupestre, Indalo original), Iglesia de Santiago.', tip: 'La Cueva de los Letreros exige visita guiada (reserva en oficina de turismo). En el castillo, no te pierdas el Cubo del Marqués.', events: [
      { name: 'Festival Internacional de Música y Patrimonio', when: 'segunda quincena de julio', d: 'Conciertos de música clásica y jazz en el patio del castillo.' },
      { name: 'Fiestas de San Roque', when: '16 de agosto', d: 'Procesión, danzas tradicionales de los moros y cristianos del Marqués.' },
      { name: 'Festival Drácula', when: 'última semana de octubre', d: 'Recreaciones góticas en el castillo, pintoresco y único.' },
    ], cat: 'town', lat: 37.6905, lng: -2.0998, featured: true },
  { id: 't-castillo',     name: 'Castillo Marqués de los Vélez', desc: 'Dentro de Vélez-Blanco. Fortaleza renacentista del s. XVI, una de las cumbres del Renacimiento andaluz.', best: 'Vista desde la Torre del Homenaje, la galería con vistas al valle y la reproducción del patio renacentista (el original está en el MET).', tip: 'Entrada económica (~5 €). Combínalo con la Cueva de los Letreros y comida en Vélez-Rubio.', cat: 'town', lat: 37.6905, lng: -2.0998 },
  { id: 't-sorbas',       name: 'Sorbas',                  desc: 'Pueblo de casas colgadas sobre el barranco. Su entorno es el Paraje Natural Karst en Yesos, único en Europa.', desc_en: 'Village of houses hanging over the ravine. Surrounded by the Karst en Yesos nature reserve, unique in Europe.', best: 'Mirador de las casas colgadas, Cuevas de Sorbas (visita guiada en yeso natural), alfarería tradicional (talleres abiertos), Iglesia de Santa María.', tip: 'Las cuevas se visitan con guía obligatorio (3 niveles de dificultad). Reserva en cuevasdesorbas.com.', events: [
      { name: 'Fiestas en honor a la Virgen de las Nieves', when: '5-8 de agosto', d: 'Patrona con procesión, verbena y degustación de productos típicos.' },
      { name: 'Festival Alfarería de Sorbas', when: 'octubre', d: 'Demostraciones de los últimos alfareros tradicionales.' },
    ], cat: 'town', lat: 37.0920, lng: -2.0770, featured: true },
  { id: 't-nijar',        name: 'Níjar',                  desc: 'Pueblo blanco al pie de Sierra Alhamilla, puerta natural al Parque de Cabo de Gata. Cuna de la cerámica andaluza más reputada y de la jarapa (alfombra tradicional).', desc_en: 'White village at the foot of Sierra Alhamilla, the natural gateway to Cabo de Gata Natural Park. Home to Andalusia\'s most respected pottery and traditional jarapa rugs.', best: 'Calle de las Tiendas (alfarerías centenarias: La Tienda de los Milagros, El Oficio), Iglesia de Santa María (s. XVI), Plaza La Glorieta.', tip: 'Las jarapas y la cerámica de Níjar son uno de los mejores recuerdos posibles de Almería. Pregunta por el taller de Matilde Sánchez.', events: [
      { name: 'Fiestas patronales de San Antonio Abad', when: '17 de enero', d: 'Hogueras (luminarias) y bendición de animales.' },
      { name: 'Fiestas del Cristo de la Salud', when: 'segunda semana de septiembre', d: 'Feria, conciertos y verbena en la plaza.' },
      { name: 'Feria de la Cerámica', when: 'julio', d: 'Encuentro de alfareros tradicionales con talleres abiertos al público.' },
    ], cat: 'town', lat: 36.9663, lng: -2.2056, featured: true },
  { id: 't-gergal',       name: 'Gérgal',                  desc: 'Pueblo blanco a los pies de la Sierra de los Filabres. Punto de partida natural para el Observatorio Astronómico de Calar Alto (uno de los más importantes de Europa).', best: 'Castillo de Gérgal (s. XV, vistas), Observatorio de Calar Alto (visitas guiadas a 2.168 m), senderismo en los Filabres.', tip: 'Para Calar Alto, reserva con antelación en calaralto.es. Las visitas nocturnas con observación de estrellas son experiencias únicas.', events: [
      { name: 'Fiestas patronales de la Virgen de la Cabeza', when: 'último fin de semana de abril', d: 'Romería a la ermita y procesión por el pueblo.' },
    ], cat: 'town', lat: 37.1110, lng: -2.5430 },
  { id: 't-cuevas',       name: 'Cuevas del Almanzora',   desc: 'Capital del valle del Almanzora, dominada por un castillo del s. XV restaurado.', best: 'Castillo del Marqués (museo arqueológico y de arte), Cueva del Tesoro, ruta del Almanzora (paseos al río).', tip: 'Si vas con niños, el museo del castillo tiene yacimientos del Argar (Edad del Bronce) muy didácticos.', events: [
      { name: 'Fiestas de San Diego', when: '12-13 de noviembre', d: 'Procesión, conciertos y verbena.' },
      { name: 'Feria de Cuevas', when: 'mediados de agosto', d: 'Feria veraniega con caseta municipal y conciertos.' },
      { name: 'La Invernal (Motorbeach)', when: '26 de febrero–1 de marzo de 2027', d: 'Primera edición invernal del festival en la playa de Quitapellejos: motos, música en directo y camping junto al mar.' },
    ], cat: 'town', lat: 37.2978, lng: -1.8814 },
  { id: 't-garrucha',     name: 'Garrucha',                desc: 'Pueblo pesquero a 10 min de Hestía. Su lonja es de las más importantes del Mediterráneo (famosa la gamba roja).', desc_en: 'Fishing village 10 min from Hestía. Its fish market is one of the most important on the Mediterranean (famous for red prawns).', best: 'Subasta de pescado (17:00 días laborables), Paseo Marítimo, Castillo de Jesús Nazareno (s. XVIII), Plaza del Pueblo.', tip: 'Llega al puerto sobre las 19:00 para ver descargar el día y comer al lado en Rincón del Puerto o El Almejero.', events: [
      { name: 'Fiestas patronales de la Virgen del Carmen', when: '15-16 de julio', d: 'Procesión marítima de la Virgen por el puerto, la más emotiva de la zona.' },
      { name: 'Fiestas de San Joaquín', when: '20-22 de agosto', d: 'Feria con conciertos en el paseo marítimo y fuegos artificiales sobre el mar.' },
      { name: 'Festival de la Gamba Roja', when: 'último fin de semana de octubre', d: 'Degustaciones y showcookings de gamba roja junto al puerto, con cocineros de la provincia y vino de la zona.' },
      { name: 'Cabalgata de Reyes Magos', when: '5 de enero', d: 'Desfile de los Reyes Magos por el pueblo, por la tarde.' },
    ], cat: 'town', lat: 37.1815, lng: -1.8225, featured: true },
  { id: 't-san-jose',     name: 'San José',                desc: 'Capital del Parque Natural de Cabo de Gata. Pueblo blanco junto al mar, base perfecta para explorar playas vírgenes.', best: 'Paseo del puerto deportivo, Centro de Visitantes Las Amoladeras, playas de Genoveses y Mónsul a 5-10 min.', tip: 'En julio-agosto el acceso a Genoveses/Mónsul se restringe, llega temprano o usa el bus lanzadera desde el pueblo.', events: [
      { name: 'Fiestas de la Virgen del Carmen', when: '15-16 de julio', d: 'Procesión marítima con barcas pesqueras engalanadas.' },
      { name: 'Festival Mar de Cabo de Gata', when: 'agosto', d: 'Conciertos de música mediterránea al atardecer en el puerto.' },
    ], cat: 'town', lat: 36.7665, lng: -2.1083 },
  { id: 't-almeria',      name: 'Almería capital',         desc: 'Capital de la provincia, a 1 h 15 min. Mezcla única de Alcazaba musulmana, Catedral-fortaleza y barrios marineros.', desc_en: 'The provincial capital, 1h15 away. A unique mix of a Moorish Alcazaba, a fortress-cathedral and old fishing quarters.', best: 'Alcazaba (segunda más grande de España tras la Alhambra), Catedral de la Encarnación (con planta de fortaleza), Refugios de la Guerra Civil, barrio de La Chanca, Cable Inglés (mirador al puerto), Aljibes Árabes.', tip: 'Empieza por la Alcazaba al abrir, baja al casco antiguo a tomar tapas (en Almería con cada caña traen una gratis), y termina en el Paseo Marítimo al atardecer.', events: [
      { name: 'Semana Santa de Almería', when: 'marzo o abril', d: 'Declarada de Interés Turístico Nacional. Hermandades por el casco antiguo.' },
      { name: 'Feria de Almería en honor a la Virgen del Mar', when: 'última semana de agosto', d: 'Feria principal, con casetas en el recinto ferial y procesión marítima de la Patrona.' },
      { name: 'Festival de Flamenco y Música Tradicional', when: 'octubre', d: 'En diferentes localizaciones del casco histórico.' },
      { name: 'Almerijazz', when: 'finales de octubre a principios de noviembre', d: 'Festival de jazz de referencia en Andalucía, con conciertos en el Teatro Apolo y la Plaza Vieja del casco histórico.' },
      { name: 'Cabalgata de Reyes Magos', when: '5 de enero', d: 'Desfile de los Reyes Magos por el centro de la ciudad.' },
      { name: 'Mercadillo navideño de la Rambla', when: 'del 1 de diciembre al 7 de enero', d: 'Unas 70 casetas de madera en la Rambla Federico García Lorca. Confirma el programa en el ayuntamiento.' },
      { name: 'Carnaval de Almería', when: 'febrero', d: 'Carnaval infantil, cabalgata y Entierro de la Sardina (en 2026, del 14 al 22 de febrero; en 2027 caerá en las semanas previas al Miércoles de Ceniza, el 10 de febrero). Confirma el programa.' },
    ], cat: 'town', lat: 36.8350, lng: -2.4630, featured: true },
  { id: 't-lorca',        name: 'Lorca (Murcia)',          desc: 'Ciudad barroca declarada Conjunto Histórico-Artístico. Conocida como "la Ciudad del Sol" y por una de las Semanas Santas más espectaculares de España.', desc_en: 'Baroque city declared a Historic-Artistic Site. Known as "the City of the Sun" and for one of the most spectacular Holy Weeks in Spain.', best: 'Castillo de Lorca (Fortaleza del Sol: visita guiada con teatralización), Colegiata de San Patricio, Palacio de Guevara, Museo MASS (bordados de la Semana Santa Blancos y Azules), Plaza de España.', tip: 'Sube al castillo en el ferrocarril turístico desde el centro. Si vas en Semana Santa, reserva alojamiento y entradas con meses de antelación.', events: [
      { name: 'Semana Santa de Lorca', when: 'marzo o abril', d: '⭐ Fiesta de Interés Turístico Internacional. La rivalidad histórica entre la Hermandad Blanca y la Azul produce procesiones únicas: cabalgatas con caballos y vestuario bordado en oro y seda.' },
      { name: 'Feria y Fiestas de Lorca', when: '6-21 de septiembre', d: 'Feria veraniega con conciertos, festejos taurinos y verbenas.' },
      { name: 'Noche de los Museos', when: 'mayo', d: 'Visitas nocturnas gratuitas a museos y monumentos.' },
    ], cat: 'town', lat: 37.6770, lng: -1.7000, featured: true },
  { id: 't-aledo',        name: 'Aledo (Murcia)',          desc: 'Pueblo amurallado sobre un cerro junto a Sierra Espuña, con el recinto defensivo del s. XIII casi intacto. Uno de los conjuntos históricos mejor conservados de la Región de Murcia.', desc_en: 'Walled village on a hill next to Sierra Espuña, with its 13th-century defensive perimeter almost intact. One of the best-preserved historic sites in the Region of Murcia.', best: 'Muralla y castillo (recinto amurallado completo), Iglesia de El Salvador, mirador sobre Sierra Espuña y el valle del Guadalentín.', tip: 'Combínalo con Sierra Espuña, están a 10 min en coche: sube al pueblo a media mañana y baja a hacer ruta por el parque.', cat: 'town', lat: 37.8163, lng: -1.5001, featured: true },
  { id: 't-aguilas',      name: 'Águilas (Murcia)',       desc: 'Pueblo costero murciano a 30 min al norte. Famoso por su Carnaval, declarado de Interés Turístico Internacional.', desc_en: 'Murcian coastal town, 30 min north. Famous for its Carnival, declared of International Tourist Interest.', best: 'Castillo de San Juan (mirador), Plaza de España, Embarcadero del Hornillo (antigua estación ferroviaria inglesa), Cuatro Calas (sur), Cala Cerrada.', tip: 'En invierno (febrero) es imprescindible el Carnaval: uno de los más auténticos de España, con la Musa del Carnaval y comparsas todo el año preparándose.', events: [
      { name: 'Carnaval de Águilas', when: 'finales de enero a febrero', d: '⭐ Fiesta de Interés Turístico Internacional. Comparsas, batalla de flores y entierro de la sardina. En 2027 está anunciado del 30 de enero al 13 de febrero. Confirma el programa.' },
      { name: 'Fiestas patronales de la Virgen de los Dolores', when: 'segunda semana de septiembre', d: 'Procesión marítima y verbena en el paseo.' },
      { name: 'Festival Trovero Marín', when: 'agosto', d: 'Festival de cante de trovo, género único de la cultura murciana.' },
    ], cat: 'town', lat: 37.4060, lng: -1.5840, featured: true },
  { id: 't-cartagena',    name: 'Cartagena (Murcia)',      desc: 'Ciudad portuaria con 3.000 años de historia. Romana, modernista y militar, única en el Mediterráneo. A 1 h 30 min.', desc_en: 'Port city with 3,000 years of history. Roman, modernist and military, unlike anywhere else on the Mediterranean. 1h30 away.', best: 'Teatro Romano (descubierto en 1988, en perfecta conservación), Calle Mayor modernista, Museo del Foro Romano, Submarino Peral, Castillo de la Concepción (mirador), barrio del Molinete, Casa Cervantes.', tip: 'El bono "Puerto de Culturas" da acceso a todos los monumentos por ~25 €. Sube al castillo al atardecer.', events: [
      { name: 'Carthagineses y Romanos', when: '2.ª quincena de septiembre', d: '⭐ Fiesta de Interés Turístico Internacional. 10 días de recreación histórica de la conquista romana: campamentos, batallas, mercado romano.' },
      { name: 'La Mar de Músicas', when: 'julio', d: 'Festival internacional de músicas del mundo. Conciertos en el Auditorio del Parque Torres con vista al puerto.' },
      { name: 'Semana Santa de Cartagena', when: 'marzo o abril', d: 'Fiesta de Interés Turístico Internacional. Procesiones nocturnas únicas en sus tronos iluminados con cera.' },
    ], cat: 'town', lat: 37.6040, lng: -0.9870, featured: true },
  // ── Pueblos adicionales (la Comarca, Murcia y conexiones) ─────
  { id: 't-carboneras',   name: 'Carboneras',              desc: 'Pueblo pesquero al norte del Cabo de Gata. Punto de partida hacia Playa de los Muertos y Mesa Roldán.', desc_en: 'Fishing village north of Cabo de Gata. Starting point for Playa de los Muertos and Mesa Roldán.', best: 'Castillo de San Andrés (s. XVI, escenario de Juego de Tronos), Mesa Roldán y su faro, playa del Algarrobico (polémica icónica), puerto pesquero al atardecer.', tip: 'Sube a Mesa Roldán al amanecer o al atardecer, vistas a las mejores calas vírgenes de la zona.', events: [
      { name: 'Fiestas de la Virgen del Carmen', when: '16 de julio', d: 'Procesión marítima de la patrona de los pescadores: la imagen embarca seguida por una flota de barcas engalanadas.' },
      { name: 'Moros y Cristianos de Carboneras', when: 'primera quincena de septiembre', d: 'Embajadas y desembarcos en la playa, una de las recreaciones más vistosas del Levante.' },
      { name: 'Fiestas patronales de San Antonio de Padua', when: '13 de junio', d: 'Procesión por las calles del puerto y verbena.' },
    ], cat: 'town', lat: 36.9963, lng: -1.8966, featured: true },
  { id: 't-pulpi',        name: 'Pulpí',                   desc: 'Pueblo del Levante almeriense, último al norte. Famoso mundialmente por la Geoda gigante (8 m de altura).', desc_en: 'Village in the Almería Levante, the northernmost. World-famous for its giant Geode (8 m tall).', best: 'Geoda de Pulpí (visita guiada en mina, segunda más grande del mundo), Playa de los Cocedores, Castillo de San Juan de los Terreros.', tip: 'La visita a la Geoda requiere reserva con semanas de antelación en geodapulpi.es. Grupos de 8 personas máx, en pozo a 50 m.', events: [
      { name: 'Fiestas de San Juan', when: '23-24 de junio', d: 'Hogueras en la playa, baño nocturno y verbena junto al mar.' },
      { name: 'Fiestas patronales de San Miguel', when: '29 de septiembre', d: 'Feria, conciertos y degustación gastronómica.' },
    ], cat: 'town', lat: 37.4055, lng: -1.7635, featured: true },
  { id: 't-tabernas',     name: 'Tabernas',                desc: 'Pueblo blanco en medio del único desierto de Europa. Escenario de más de 500 películas (El bueno, el feo y el malo).', desc_en: 'White village in the middle of Europe\'s only desert. The setting for over 500 films (The Good, the Bad and the Ugly).', best: 'Desierto de Tabernas, Mini Hollywood (Oasys), Fort Bravo (poblado del Oeste), Castillo de Tabernas, ruta de localizaciones de cine.', tip: 'En verano hace mucho calor, ve por la mañana temprano. Mini Hollywood y Fort Bravo tienen espectáculos con dobles, ideal con niños.', events: [
      { name: 'Almería Western Film Festival', when: 'octubre', d: 'Festival internacional dedicado al género western, con proyecciones en el desierto.' },
      { name: 'Fiestas de la Virgen de las Angustias', when: 'segunda semana de septiembre', d: 'Verbena y procesión por el casco antiguo.' },
    ], cat: 'town', lat: 37.0420, lng: -2.3890, featured: true },
  { id: 't-roquetas',     name: 'Roquetas de Mar',         desc: 'Capital turística del sur de la provincia, a 1 h 30 min. Playas largas, marismas con flamencos y el Aquarium más grande de la costa.', best: 'Castillo de Santa Ana, Aquarium Costa de Almería, Marismas de las Salinas Viejas (flamencos), playas de Bajadilla y Aguadulce.', tip: 'El Aquarium es perfecto para días nublados o con niños. Combínalo con el paseo por el puerto deportivo y el Castillo.', events: [
      { name: 'Festival Internacional Roquetas Flamenca', when: 'julio', d: 'Espectáculos al aire libre en el Castillo de Santa Ana.' },
      { name: 'Fiestas patronales de la Virgen del Rosario', when: 'primera quincena de octubre', d: 'Feria local, conciertos y procesión marinera.' },
    ], cat: 'town', lat: 36.7641, lng: -2.6094 },
  { id: 't-turre',        name: 'Turre',                   desc: 'Pueblo blanco al pie de la Sierra Cabrera, a 15 min de Hestía. Auténtico y poco turistificado, con buenos olivares y almazaras.', best: 'Almazara de aceite (visitas con cata), senderismo en Sierra Cabrera, mirador hacia Mojácar y la costa, Iglesia de la Encarnación.', tip: 'Combínalo con una comida en Riad Cabrera (a 10 min, en la sierra). El aceite local es excepcional.', events: [
      { name: 'Fiestas patronales de San Francisco Javier', when: '3 de diciembre', d: 'Procesión y verbena en la plaza.' },
      { name: 'Feria de Turre', when: 'agosto', d: 'Feria veraniega con caseta municipal.' },
    ], cat: 'town', lat: 37.1530, lng: -1.8870 },
  { id: 't-bedar',        name: 'Bédar',                   desc: 'Pueblo blanco serrano con pasado minero, encaramado a 600 m. Vistas espectaculares al Levante almeriense.', best: 'Ruta minera (antiguos cargaderos y túneles), Iglesia de Santa María (s. XVI), mirador del pueblo, fuentes naturales.', tip: 'En verano es 5-7 °C más fresco que la costa, escapada perfecta para el calor. Combínalo con tapas en Bédar centro.', events: [
      { name: 'Fiestas patronales de San Gregorio', when: 'segunda quincena de mayo', d: 'Procesión, danzas tradicionales y degustación de migas.' },
    ], cat: 'town', lat: 37.1860, lng: -1.9610 },
  { id: 't-macael',       name: 'Macael',                  desc: 'Capital mundial del mármol blanco: el mismo de la Alhambra, el Patio de los Leones y el Vaticano. A 50 min.', desc_en: 'The world capital of white marble: the same marble as the Alhambra, the Court of the Lions and the Vatican. 50 min away.', best: 'Centro de Interpretación del Mármol, ruta de los talleres artesanales, canteras (con visita guiada), Iglesia de Santa María (toda de mármol).', tip: 'El Centro de Interpretación explica 5.000 años de historia del mármol macaelero. Combínalo con Cantoria y Olula (Museo Pérez Siquier).', events: [
      { name: 'Fiestas patronales en honor a la Virgen del Rosario', when: 'primera semana de octubre', d: 'Procesión, conciertos y feria del mármol.' },
      { name: 'Feria del Mármol', when: 'mayo (bienal)', d: 'Encuentro internacional con escultores y empresas del sector.' },
    ], cat: 'town', lat: 37.3850, lng: -2.2780, featured: true },
  { id: 't-olula',        name: 'Olula del Río',           desc: 'Pueblo del valle del Almanzora, sede del Museo Pérez Siquier (uno de los mejores museos de fotografía contemporánea de España).', best: 'Museo Carmen Pérez Siquier (gratuito), Plaza Mayor, mercado los miércoles.', tip: 'Imperdible para amantes del arte. El museo está abierto de mié a dom, comprueba horarios.', cat: 'town', lat: 37.3680, lng: -2.2785 },
  { id: 't-albox',        name: 'Albox',                   desc: 'Capital del valle del Almanzora. Mercados al aire libre con producto local y artesanía marroquí.', best: 'Mercadillo de los sábados (uno de los más grandes de Almería), Iglesia de Santa María, paseo del Llano.', tip: 'El mercadillo es famoso por sus precios, perfecto para producto fresco si te quedas más de una semana.', events: [
      { name: 'Fiestas patronales del Saliente', when: 'primera semana de septiembre', d: 'Romería al Santuario del Saliente, una de las más concurridas de Almería.' },
    ], cat: 'town', lat: 37.3870, lng: -2.1490 },
  { id: 't-antas',        name: 'Antas',                   desc: 'Pueblo cercano a Hestía con yacimiento argárico (Edad del Bronce) de El Argar, el más importante de la Península.', desc_en: 'Village near Hestía with the El Argar Bronze Age site, the most important on the Iberian Peninsula.', best: 'Yacimiento de El Argar, Centro de Interpretación, Cabezo de Yerba, Iglesia de Santa María.', tip: 'El yacimiento explica una de las primeras civilizaciones urbanas de Europa (3.000 a.C.). Visita guiada gratis los fines de semana.', events: [
      { name: 'Fiestas patronales del Cristo de la Salud', when: '14 de septiembre', d: 'Procesión y verbena.' },
    ], cat: 'town', lat: 37.2440, lng: -1.8920 },
  { id: 't-los-gallardos', name: 'Los Gallardos',          desc: 'Pueblo tranquilo a 15 min de Hestía, a los pies de Sierra Cabrera, con una comunidad internacional muy viva. Buena base para senderismo y rutas del aceite.', best: 'Plaza del pueblo y sus bares, senderos de Sierra Cabrera con vistas a la costa, almazaras de la zona.', tip: 'Si coincide con su Mercado Medieval, no te lo pierdas: es de los de mejor ambiente del Levante. Los miércoles hay mercadillo.', events: [
      { name: 'Fiestas patronales', when: '16-17 de julio', d: 'Verbena, actividades y procesión en honor a la patrona, en torno a la Virgen del Carmen.' },
      { name: 'Mercado Medieval de Los Gallardos', when: 'varias fechas al año', d: 'Recreación con puestos de artesanía, gastronomía y espectáculos por todo el pueblo.' },
    ], cat: 'town', lat: 37.2107, lng: -1.9293 },
  { id: 't-zurgena',      name: 'Zurgena',                 desc: 'Pueblo del valle del Almanzora a orillas del río, rodeado de cítricos y con una nutrida comunidad internacional. Ambiente tranquilo y auténtico.', best: 'Paseo del río Almanzora, ermita de San Ramón, naranjos y limoneros del valle, miradores hacia la sierra.', tip: 'Combínalo con Albox (mercadillo de los sábados) y una comida con productos de la huerta del Almanzora.', cat: 'town', lat: 37.3517, lng: -2.0470 },
  { id: 't-huercal-overa', name: 'Huércal-Overa',          desc: 'Cabecera del Almanzora a 30 min, con una de las Semanas Santas más reconocidas de Almería (la rivalidad de los "Coloraos" y los "Verdes"). Buen comercio y gastronomía de comarca.', best: 'Iglesia de la Asunción, Convento de las Mercedarias, Teatro Rapallo, casco histórico y plaza del pueblo.', tip: 'Si vienes en Semana Santa, reserva con tiempo: las procesiones y la rivalidad entre cofradías llenan el pueblo.', events: [
      { name: 'Semana Santa de Huércal-Overa', when: 'marzo o abril', d: 'De las más reconocidas de Almería. La rivalidad entre los Coloraos y los Verdes llena las calles de tambores y tronos.' },
      { name: 'Feria y Fiestas patronales', when: '16-20 de octubre', d: 'Feria principal con caseta municipal, conciertos y procesión.' },
      { name: 'Día del Villazgo', when: '3 de marzo', d: 'Conmemora la independencia de Lorca en 1668, con actos y mercado.' },
    ], cat: 'town', lat: 37.3897, lng: -1.9441 },
  { id: 't-mazarron',     name: 'Mazarrón (Murcia)',       desc: 'Pueblo costero murciano con pasado minero romano. Playas vírgenes y aguas turquesas a 1 h 15 min.', best: 'Playa de Bolnuevo y sus erosiones geológicas (Las Gredas), Playa de la Carolina, Castillo de los Vélez, Museo Arqueológico.', tip: 'Las Gredas de Bolnuevo son formaciones erosionadas únicas, visítalas al atardecer para la mejor luz.', events: [
      { name: 'Fiestas patronales de la Purísima Concepción', when: '8 de diciembre', d: 'Procesión, hogueras y verbena.' },
      { name: 'Carnaval de Mazarrón', when: 'febrero', d: 'Comparsas y desfiles por el paseo marítimo.' },
    ], cat: 'town', lat: 37.5970, lng: -1.3170 },
  { id: 't-murcia',       name: 'Murcia capital',          desc: 'Capital de la Región a 1 h 50 min. Catedral barroca, casino del s. XIX, jardines y la huerta más fértil de Europa. Cuna del Bando de la Huerta.', desc_en: 'The region\'s capital, 1h50 away. Baroque cathedral, a 19th-century casino, gardens and Europe\'s most fertile market-garden land. Birthplace of the Bando de la Huerta festival.', best: 'Catedral de Santa María (fachada barroca + torre con vistas), Casino de Murcia (s. XIX, joya ecléctica), Real Casino, Museo Salzillo (imaginería barroca), Plaza de las Flores, Plaza Cardenal Belluga.', tip: 'En Plaza de las Flores y Plaza de San Juan, todas las terrazas sirven marineras y matrimonios. Pide siempre una caña + tapa por 2 €.', events: [
      { name: 'Bando de la Huerta', when: 'martes tras Semana Santa', d: '⭐ Fiesta de Interés Turístico Internacional. La huerta entera "invade" la ciudad: peñas en traje regional, paellas en la calle, música y baile desde el amanecer.' },
      { name: 'Entierro de la Sardina', when: 'sábado tras Semana Santa', d: '⭐ Fiesta de Interés Turístico Internacional. Cabalgata nocturna mitológica con carrozas y juguetes lanzados al público. Cierra las Fiestas de Primavera.' },
      { name: 'Semana Santa de Murcia', when: 'marzo o abril', d: 'Fiesta de Interés Turístico Internacional. Procesiones con imaginería barroca de Salzillo, tallas del s. XVIII únicas en España.' },
      { name: 'Feria de Septiembre', when: 'primera semana de septiembre', d: 'Feria patronal con conciertos, mercado medieval, fuegos artificiales y feria taurina.' },
    ], cat: 'town', lat: 37.9836, lng: -1.1280, featured: true },
  { id: 't-caravaca',     name: 'Caravaca de la Cruz (Murcia)', desc: 'Ciudad Santa, una de las cinco del mundo cristiano con jubileo perpetuo cada 7 años. A 2 h 15 min, sierras del noroeste murciano.', desc_en: 'A Holy City, one of only five in the Christian world with a perpetual jubilee every 7 years. 2h15 away, in the mountains of northwest Murcia.', best: 'Real Basílica de la Vera Cruz (s. XVII, con la reliquia de la Vera Cruz), Castillo de Caravaca, Museo de la Fiesta, casco antiguo medieval.', tip: 'El Año Jubilar (cada 7 años: próximo 2024 y luego 2031) atrae miles de peregrinos. Fuera de Año Jubilar, mucho más tranquila.', events: [
      { name: 'Caballos del Vino', when: '1-3 de mayo', d: '⭐ Patrimonio Inmaterial de la Humanidad UNESCO + Fiesta de Interés Turístico Internacional. Caballos enjaezados con sedas bordadas suben al castillo a galope tendido. Único en el mundo.' },
      { name: 'Moros y Cristianos de Caravaca', when: '1-5 de mayo', d: 'Recreación histórica con desfiles, embajadas y la conquista cristiana del castillo. Coincide con Caballos del Vino.' },
    ], cat: 'town', lat: 38.1083, lng: -1.8617, featured: true },
  { id: 't-san-pedro',    name: 'San Pedro del Pinatar (Murcia)', desc: 'Pueblo costero del Mar Menor a 1 h 20 min. Salinas, baños de lodo terapéuticos y el sabor del caldero murciano.', best: 'Salinas y arenales de San Pedro (parque regional, flamencos), playas de Lo Pagán, baños de lodo (terapéuticos, gratuitos), puerto pesquero.', tip: 'Los baños de lodo en las charcas de Las Salinas son una experiencia única: embárrate, deja secar al sol y enjuaga en el mar.', events: [
      { name: 'Fiestas patronales del Carmen', when: '16 de julio', d: 'Procesión marinera de la Virgen del Carmen con flota pesquera engalanada saliendo del puerto.' },
      { name: 'Festival Internacional de Cante de las Minas', when: 'primera semana de agosto', d: 'En La Unión (a 15 min), pero la zona se vuelca. Cante flamenco minero, el más importante del mundo.' },
    ], cat: 'town', lat: 37.8200, lng: -0.7800 },
  { id: 't-yecla',        name: 'Yecla (Murcia)',          desc: 'Pueblo del interior vinícola murciano a 2 h 40 min. Capital del vino DOP Yecla (monastrell). Conjunto histórico de iglesias barrocas.', best: 'Basílica de la Purísima Concepción, Iglesia Vieja, Museo del Vino, bodegas DOP Yecla (Castaño, Barahonda).', tip: 'Combina Yecla con Jumilla (a 30 min) para una ruta del vino monastrell murciano, los tintos más potentes y golosos del Sureste.', events: [
      { name: 'Moros y Cristianos de Yecla', when: '5-10 de diciembre', d: 'Fiesta de Interés Turístico Nacional. La fiesta más importante de Yecla: desfiles, embajadas, fuegos y "Bajada de la Virgen" desde el santuario.' },
    ], cat: 'town', lat: 38.6125, lng: -1.1170 },
  { id: 't-cuevas-velez', name: 'Cuevas de los Letreros (Vélez-Blanco)', desc: 'Abrigo rupestre con pinturas neolíticas. Aquí se descubrió el Indalo, símbolo de Almería.', best: 'Las pinturas rupestres (4.000-7.000 a.C.) Patrimonio de la Humanidad UNESCO: antílopes, brujos y el Indalo original.', tip: 'Visita guiada obligatoria. Reserva en la Oficina de Turismo de Vélez-Blanco (teléfono 950 415 354).', cat: 'town', lat: 37.6920, lng: -2.0960 },

  // Visitas únicas (gem), en sección Planes y excursiones
  { id: 'g-salinas',      name: 'Salinas de Cabo de Gata',
    cat: 'gem', featured: true,
    desc: 'Laguna rosa con cientos de flamencos al atardecer. El reflejo del cielo sobre la sal es irreal, la foto más sorprendente de Almería.', desc_en: 'Pink lagoon with hundreds of flamingos at sunset. The sky reflected in the salt is surreal, Almería\'s most surprising shot.',
    desc_en: 'Pink lagoon with hundreds of flamingos at sunset. The sky reflected in the salt is surreal, Almería\'s most surprising shot.',
    dist: '55 km · 45 min', icon: '🦩',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.7780,-2.2100',
    web: 'https://www.juntadeandalucia.es/medioambiente/portal/landing-page-mapa-espacios-naturales/_blank/15006',
    lat: 36.7780, lng: -2.2100 },
  { id: 'g-arrecife',     name: 'Arrecife de las Sirenas',
    cat: 'gem', featured: true,
    desc: 'Escollos volcánicos negros emergiendo del Mediterráneo turquesa, junto al faro de Cabo de Gata. La imagen más icónica de la costa almeriense.', desc_en: 'Black volcanic rocks rising from the turquoise Mediterranean, beside the Cabo de Gata lighthouse. The most iconic image of the Almería coast.',
    desc_en: 'Black volcanic rocks rising from turquoise sea beside Cabo de Gata lighthouse. The most iconic image of the Almería coast.',
    dist: '55 km · 45 min', icon: '🌋',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.7280,-2.1890',
    web: 'https://www.parquenaturalcabodegata.com/lugares/faro-de-cabo-de-gata/',
    lat: 36.7280, lng: -2.1890 },
  { id: 'g-cortijo-fraile', name: 'Cortijo del Fraile',
    cat: 'gem', featured: true,
    desc: 'Ruinas del cortijo donde ocurrió el crimen real que inspiró "Bodas de Sangre" de Lorca. Silencio absoluto, muros de adobe y una historia que eriza la piel.', desc_en: 'Ruins of the farmhouse where the real crime that inspired Lorca\'s "Blood Wedding" took place. Total silence, adobe walls and a story that raises goosebumps.',
    desc_en: 'Ruins of the farmhouse where the real crime inspiring Lorca\'s "Blood Wedding" took place. Adobe walls, silence and a story that raises goosebumps.',
    dist: '50 km · 40 min', icon: '🎭',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.8830,-2.0800',
    web: 'https://www.tugasa.com/ficha-enclave/cortijo-del-fraile/',
    lat: 36.8830, lng: -2.0800 },
  { id: 'g-isleta',       name: 'La Isleta del Moro',
    cat: 'gem', featured: true,
    desc: 'El pueblo pesquero más auténtico y fotogénico del Parque. Casas encaladas, barcas de colores y silencio. Una postal que todavía existe de verdad.', desc_en: 'The Park\'s most authentic and photogenic fishing village. Whitewashed houses, coloured boats and silence. A real postcard that still exists.',
    desc_en: 'The most authentic and photogenic fishing village in the Park. Whitewashed houses, coloured boats and silence. A real postcard that still exists.',
    dist: '60 km · 50 min', icon: '🎣',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.9060,-2.0250',
    web: 'https://www.parquenaturalcabodegata.com/pueblos/la-isleta-del-moro/',
    lat: 36.9060, lng: -2.0250 },
  { id: 'g-rodalquilar',  name: 'Minas de Oro de Rodalquilar',
    cat: 'gem',
    desc: 'Minas de oro decimonónicas abandonadas en pleno Parque Natural. Edificios industriales art-decó oxidados por el salitre. Perturbadoras y espectaculares.',
    desc_en: '19th-century gold mines abandoned inside the Natural Park. Art Deco industrial buildings eaten by salt air. Haunting and spectacular.',
    dist: '65 km · 55 min', icon: '⛏️',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.8470,-2.0360',
    web: 'https://www.parquenaturalcabodegata.com/lugares/minas-de-rodalquilar/',
    lat: 36.8470, lng: -2.0360 },
  { id: 'g-escullos',     name: 'Castillo de Los Escullos',
    cat: 'gem',
    desc: 'Fortaleza costera del s. XVIII en una cala volcánica casi virgen. El castillo emerge del agua como sacado de una novela de piratas.',
    desc_en: '18th-century coastal fortress on a near-virgin volcanic cove. The castle rises from the water like something from a pirate novel.',
    dist: '55 km · 45 min', icon: '🏰',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.8810,-2.0600',
    lat: 36.8810, lng: -2.0600 },
  { id: 'g-villaricos',   name: 'Baria · Villaricos',
    cat: 'gem', featured: true,
    desc: 'Ciudad fenicio-romana (s. VI a.C.) a pie de playa, a 10 minutos de Hestía. Hay murallas, factorías de garum y una necrópolis. Casi sin señalizar, busca los carteles verdes.', desc_en: 'Phoenician-Roman city (6th c. BC) right by the beach, 10 minutes from Hestía. Walls, garum factories and a necropolis remain. Barely signposted, look for the green signs.',
    desc_en: 'Phoenician-Roman city (6th c. BC) right by the beach, 10 min from Hestía. Walls, garum factories and a necropolis remain. Barely signposted, look for the green signs.',
    dist: '10 km · 12 min', icon: '⚱️',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.2440,-1.8920',
    web: 'https://www.museoarqueologicoalmeria.com/',
    lat: 37.2440, lng: -1.8920 },
  { id: 'g-pozo-frailes', name: 'El Pozo de los Frailes',
    cat: 'gem',
    desc: 'Noria morisca, aljibe y el único molino de viento en funcionamiento del Cabo de Gata. Bucólico, fuera del circuito turístico y sin ningún cartel de bienvenida.',
    desc_en: 'Moorish waterwheel, cistern and the only working windmill in Cabo de Gata. Bucolic, off the tourist circuit and with no welcome sign.',
    dist: '55 km · 45 min', icon: '💨',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.8290,-2.1430',
    lat: 36.8290, lng: -2.1430 },
  { id: 'g-molinos',      name: 'Molinos del Río Aguas',
    cat: 'gem',
    desc: 'Molinos medievales en un cañón kárstico donde el río Aguas brota en pleno desierto. Palmitos, cañas, silencio y la sensación de estar en otro tiempo.',
    desc_en: 'Medieval mills in a karst canyon where the Río Aguas springs from the desert. Dwarf palms, reeds, silence and the feeling of being in another era.',
    dist: '80 km · 1h', icon: '🌿',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.0690,-2.0780',
    lat: 37.0690, lng: -2.0780 },
  { id: 'g-vera-historica', name: 'Vera histórica',
    cat: 'gem',
    desc: 'Pueblo rehecho en el s. XV tras el terremoto de 1518. La Colegiata, las plazas adoquinadas y la vida andaluza tranquila a 10 minutos de la playa.', desc_en: 'Village rebuilt in the 15th century after the 1518 earthquake. The Collegiate Church, cobbled squares and quiet Andalusian life 10 minutes from the beach.',
    desc_en: 'Town rebuilt in the 15th c. after the 1518 earthquake. The Collegiate Church, cobbled squares and quiet Andalusian life just 10 minutes from the beach.',
    dist: '5 km · 8 min', icon: '🏯',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.2530,-1.8640',
    lat: 37.2530, lng: -1.8640 },
  { id: 'g-starlight',    name: 'Cielo oscuro · Reserva Starlight',
    cat: 'gem',
    desc: 'La comarca es Reserva Starlight. El interior de Mojácar (Turre, Bédar, Cabrera) ofrece noches sin contaminación lumínica, la Vía Láctea a simple vista.',
    desc_en: 'The area holds Starlight Reserve status. Inland Mojácar (Turre, Bédar, Cabrera) gives unpolluted nights, the Milky Way visible to the naked eye.',
    dist: '20 km · 20 min', icon: '🔭',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.1130,-1.9510',
    web: 'https://www.fundacion-starlight.org/',
    lat: 37.1130, lng: -1.9510 },
  { id: 'g-entinas',      name: 'Punta Entinas-Sabinal',
    cat: 'gem',
    desc: 'Dunas fósiles, pinar y laguna con flamencos en el punto más al sur de la provincia de Granada. El fin del mundo en el buen sentido.',
    desc_en: 'Fossil dunes, pine forest and flamingo lagoon at the southernmost tip of Granada province. The end of the world in the best sense.',
    dist: '120 km · 1h 20min', icon: '🌊',
    url: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.6750,-2.9820',
    web: 'https://www.juntadeandalucia.es/medioambiente/portal/landing-page-mapa-espacios-naturales/_blank/85760',
    lat: 36.6750, lng: -2.9820 },

  // Lugares de interés, dist desde Vera Playa · gmaps: cómo llegar · web: info externa
  { id: 'laguna',         name: 'Laguna de Puerto Rey',
    cat: 'culture',
    dist: '~3 km', how: '🚗 o 🚶 · 5 min',
    note: 'Flamencos, aves acuáticas y sendero de ribera.',
    guideAnchor: '#ag-alrededores',
    gmaps: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.2110,-1.7770',
    web: 'https://www.juntadeandalucia.es/medioambiente/portal/landing-page-mapa-espacios-naturales/_blank/57800',
    lat: 37.2260, lng: -1.8330 },
  { id: 'el-argar',       name: 'Yacimiento El Argar',
    cat: 'culture',
    dist: '~25 km', how: '🚗 · 25 min',
    note: 'Antas. Cultura argárica (2200–1550 a.C.).',
    guideAnchor: '#ag-pueblos', guideNote: 'Cuevas del Almanzora',
    gmaps: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.2440,-1.8920',
    web: 'https://www.museoarqueologicoalmeria.com/',
    lat: 37.2440, lng: -1.8920 },
  { id: 'geoda-pulpi',    name: 'Geoda de Pulpí',
    cat: 'culture',
    dist: '~60 km', how: '🚗 · 45 min',
    note: '2ª geoda más grande del mundo. Visita guiada, grupos de 8.',
    guideAnchor: '#ag-pueblos', guideNote: 'Pulpí', planId: 'plan-geoda-pulpi',
    gmaps: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.4083,-1.7635',
    web: 'https://www.geodapulpi.es',
    lat: 37.4083, lng: -1.7635 },
  { id: 'cuevas-sorbas',  name: 'Cuevas de Sorbas',
    cat: 'culture',
    dist: '~75 km', how: '🚗 · 55 min',
    note: 'Karst en yeso único en Europa. 3 niveles de dificultad.',
    guideAnchor: '#ag-pueblos', guideNote: 'Sorbas', planId: 'plan-vera-sorbas-tabernas',
    gmaps: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.1070,-2.0820',
    web: 'https://www.cuevasdesorbas.com/',
    lat: 37.1070, lng: -2.0820 },
  { id: 'tabernas',       name: 'Desierto de Tabernas',
    cat: 'culture',
    dist: '~110 km', how: '🚗 · 1h 15min',
    note: 'Único desierto de Europa. 500+ películas rodadas aquí.',
    guideAnchor: '#ag-pueblos', guideNote: 'Tabernas', planId: 'plan-vera-sorbas-tabernas',
    gmaps: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.0410,-2.3890',
    web: 'https://www.juntadeandalucia.es/medioambiente/portal/areas-tematicas/parques-naturales/sierra-nevada',
    lat: 37.0410, lng: -2.3890 },
  { id: 'minihollywood',  name: 'MiniHollywood · Oasys',
    cat: 'culture',
    dist: '~115 km', how: '🚗 · 1h 20min',
    note: 'Parque temático del Oeste, zoo safari. Ideal con niños.',
    guideAnchor: '#ag-planes', guideNote: 'Itinerario día completo', planId: 'plan-mini-hollywood',
    gmaps: 'https://www.google.com/maps/dir/Vera+Playa,Almería/37.0050,-2.4750',
    web: 'https://www.oasysparquetematico.com/',
    lat: 37.0050, lng: -2.4750 },
  { id: 'aquarium',       name: 'Aquarium Costa de Almería',
    cat: 'culture',
    dist: '~110 km', how: '🚗 · 1h 15min',
    note: 'Roquetas de Mar. 4.000 ejemplares de 300 especies.',
    guideAnchor: '#ag-pueblos', guideNote: 'Roquetas de Mar',
    gmaps: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.7674,-2.6094',
    web: 'https://www.aquariumcostadealmeria.com/',
    lat: 36.7674, lng: -2.6094 },
  { id: 'mariposario',    name: 'Mariposario de Almería',
    cat: 'culture',
    dist: '~110 km', how: '🚗 · 1h 15min',
    note: 'Almería. Mariposas tropicales en vuelo libre.',
    guideAnchor: '#ag-pueblos', guideNote: 'Almería capital',
    gmaps: 'https://www.google.com/maps/dir/Vera+Playa,Almería/36.7641,-2.6109',
    web: 'https://www.google.com/maps/search/?api=1&query=Mariposario+Almería',
    lat: 36.7641, lng: -2.6109 },

  // Playas (orden geográfico: norte → Vera → Cabo de Gata → Almería → Adra).
  // Cada entrada lleva rating (estrellas Google), services (qué tiene)
  // y access (cómo se llega: 🚗 coche · 🚌 bus · 🚶 a pie · ⛵ barca).
  // ── HACIA EL NORTE (camino a Murcia)
  { id: 'p-cocedores',    name: 'Playa de los Cocedores',        desc: 'San Juan de los Terreros (Pulpí). Última cala almeriense antes de Murcia. Aguas turquesas y rocas de arenisca con cuevas naturales.', best: 'las cuevas labradas por el viento al sur de la cala, fotos icónicas.', tip: 'Mejor a primera hora; el parking es pequeño y se llena en agosto.', cat: 'beach', rating: 4.5, services: '🛏️ 🚻 ♿', access: '🚗 parking pequeño · pista corta', url: 'https://goo.gl/maps/pCTJ8y5mt4y4VYkE8', lat: 37.3790, lng: -1.6260 },
  { id: 'p-carolina',     name: 'Playa de la Carolina',          desc: 'San Juan de los Terreros. Larga, dorada, tranquila. Familiar.', best: 'arena fina para niños y aguas poco profundas.', cat: 'beach', rating: 4.4, services: '🚿 🛟 🍹 🛏️ 🚻 ♿', access: '🚗 parking abundante', lat: 37.3550, lng: -1.6510 },
  { id: 'p-calabardina',  name: 'Playa de Calabardina (Águilas)', desc: 'Murcia. Pueblo costero íntimo. Cala protegida, agua transparente. 35 min.', best: 'snorkel en el extremo rocoso, buena visibilidad.', cat: 'beach', rating: 4.5, services: '🚿 🍹 🛏️ 🚻', access: '🚗 parking en pueblo', lat: 37.4020, lng: -1.5840 },
  { id: 'p-hornillo',     name: 'Playa del Hornillo (Águilas)',  desc: 'Murcia. Cala urbana de aguas tranquilas, junto a la antigua estación inglesa.', best: 'la silueta de la estación inglesa al fondo, foto de postal.', cat: 'beach', rating: 4.5, services: '🚿 🛟 🍹 🛏️ 🚻', access: '🚗 · 🚌 línea Águilas', lat: 37.4080, lng: -1.5780 },
  { id: 'p-calnegre',     name: 'Playas de Calnegre',            desc: 'Lorca-Mazarrón (Murcia). Parque regional protegido, calas vírgenes y áridas. 50 min.', best: 'soledad absoluta y fondos rocosos para snorkel.', tip: 'Lleva agua, sombra y zapatos, no hay nada en kilómetros.', cat: 'beach-hard', rating: 4.6, services: 'sin servicios', access: '🚗 pista de tierra · 🚶 corto', lat: 37.4730, lng: -1.4250 },

  // ── VERA PLAYA Y ALREDEDORES INMEDIATOS
  { id: 'p-vera',         name: 'Playa de Vera (sector textil)', desc: 'Justo al lado de Hestía. Larga, fina, agua templada. La playa de cabecera.', desc_en: 'Right next to Hestía. Long, fine sand, warm water. Our default beach.', best: 'el atardecer caminando por la orilla hacia Garrucha.', cat: 'beach', rating: 4.4, services: '🚿 🛟 🍹 🛏️ 🚻 ♿ 🏊 Bandera Azul', access: '🚶 desde Hestía · 🚗 parking en calle', access_en: '🚶 from Hestía · 🚗 street parking', lat: 37.2275, lng: -1.7935 },
  { id: 'p-garrucha',     name: 'Playa de Garrucha',             desc: 'Pueblo pesquero a 10 min. Buena lonja de pescado. Paseo agradable.', desc_en: 'Fishing village 10 min away. Good fish market. A pleasant stroll.', best: 'tomar algo en el puerto al atardecer cuando llegan los barcos.', cat: 'beach', rating: 4.4, services: '🚿 🛟 🍹 🛏️ 🚻 ♿', access: '🚗 parking en pueblo', access_en: '🚗 village parking', lat: 37.1810, lng: -1.8230 },
  { id: 'p-macenas',      name: 'Playa de Macenas (Mojácar)',    desc: 'Sur de Mojácar. Mezcla de calas vírgenes y arena dorada. Castillo del s. XVIII al fondo.', best: 'la torre vigía y las calas pequeñas al sur, casi vírgenes.', cat: 'beach', rating: 4.5, services: '🍹 🛏️ parcial', access: '🚗 acceso por carretera', lat: 37.0830, lng: -1.8350 },
  { id: 'p-piedras',      name: 'Piedras de Molino (Carboneras)', desc: 'Cala icónica al lado del Algarrobico. Aguas cristalinas, fondo rocoso para snorkel.', best: 'snorkel entre las rocas, pulpos y meros si tienes suerte.', tip: 'Lleva calzado de agua: el acceso es por piedras.', cat: 'beach', rating: 4.5, services: 'sin servicios', access: '🚗 parking pequeño · 🚶 5 min', url: 'https://goo.gl/maps/eySnjWJp1YcjkSiu9', lat: 37.0200, lng: -1.8730 },

  // ── HACIA EL SUR (Cabo de Gata)
  { id: 'p-mesa-roldan',  name: 'Mesa Roldán (Carboneras)',      desc: 'Domo volcánico con faro y fortaleza. Mirador con vistas a la Playa de los Muertos. Sale en Juego de Tronos.', best: 'subir al atardecer, mirador 360° sobre el Mediterráneo.', tip: 'Aparca antes del último tramo y sube andando: la pista no siempre está bien.', cat: 'beach', rating: 4.7, services: 'mirador · sin baño', access: '🚗 hasta el faro · 🚶 corto', lat: 36.9620, lng: -1.9080 },
  { id: 'p-muertos',      name: 'Playa de los Muertos',          desc: 'Carboneras. Una de las mejores playas de España. Aguas cristalinas, cantos rodados grandes. Sin un solo servicio.', desc_en: 'Carboneras. One of the best beaches in Spain. Crystal-clear water, large pebbles. Not a single service.', best: 'el azul del agua, el contraste con las paredes blancas es irreal.', tip: 'En julio-agosto ve a primera hora (antes de las 10) o última (a partir de las 18), al mediodía el sol pega a plomo y el sendero quema.', cat: 'beach-hard', rating: 4.6, services: 'virgen · sin servicios', access: '🚗 parking de pago en verano · 🚶 15 min sendero pedregoso, fuerte pendiente', access_en: '🚗 paid parking in summer · 🚶 15-min stony trail, steep slope', url: 'https://goo.gl/maps/uh1baJWHPp1uan81A', lat: 37.0050, lng: -1.8800, featured: true, featuredOrder: 1 },
  { id: 'p-enmedio',      name: 'Cala de Enmedio',               desc: 'Agua Amarga. Nuestra favorita. Arena fina blanca enmarcada por roca esculpida. Casi virgen porque exige caminar.', desc_en: 'Agua Amarga. Our favourite. Fine white sand framed by sculpted rock. Almost untouched because it takes a walk to reach.', best: 'las roca esculpidas por el viento al fondo, escenario de cuento.', tip: 'En verano, primera hora del día: la luz al amanecer sobre la roca blanca es magia, y a mediodía no hay sombra.', cat: 'beach-hard', rating: 4.7, services: 'virgen · sin servicios', access: '🚗 hasta Agua Amarga · 🚶 30 min campo a través', access_en: '🚗 to Agua Amarga · 🚶 30-min walk across country', url: 'https://goo.gl/maps/i72YXUhFgBzi7vhf6', lat: 36.9540, lng: -1.9740, featured: true, featuredOrder: 4 },
  { id: 'p-plomo',        name: 'Cala del Plomo',                desc: 'Agua Amarga. Cala virgen de arena oscura. Aguas cristalinas, snorkel.', best: 'snorkel en el extremo norte, la roca volcánica esconde mucha vida.', tip: 'Lleva nevera y sombra: no hay un solo árbol.', cat: 'beach-hard', rating: 4.6, services: 'virgen · sin servicios', access: '🚗 pista corta · 🚶 30 min a pie', lat: 36.9460, lng: -1.9690 },
  { id: 'p-aguamarga',    name: 'Playa de Agua Amarga',          desc: 'Pueblo blanco con encanto, calas pequeñas y restaurantes a pie de arena.', best: 'cenar en La Villa o en Asador La Chumbera con los pies en la arena.', cat: 'beach', rating: 4.5, services: '🚿 🍹 🛏️ 🚻', access: '🚗 parking en pueblo', lat: 36.9395, lng: -2.0000 },
  { id: 'p-raja',         name: 'Cala Rajá',                     desc: 'Entre Agua Amarga y Las Negras. Cala brava de piedra volcánica y agua esmeralda. Una de las más solitarias del parque.', best: 'la pared volcánica negra a pico sobre el agua esmeralda, sin rastro de civilización.', tip: 'Solo para excursionistas en forma: el camino no está señalizado, es largo y sin sombra. Lleva agua, GPS y mucha protección solar.', cat: 'beach-hard', rating: 4.5, services: 'virgen · sin servicios', access: '🚗 hasta Agua Amarga o Las Negras · 🚶 60–90 min por pista / campo a través', lat: 36.9050, lng: -1.9860 },
  { id: 'p-negras',       name: 'Playa de Las Negras',           desc: 'Pueblo bohemio con cantos rodados negros y agua cristalina. Punto de salida hacia la Cala de San Pedro.', best: 'tomar una caña en La Caleta viendo las barcas pesqueras.', cat: 'beach', rating: 4.4, services: '🚿 🍹 🚻', access: '🚗 parking a la entrada del pueblo · ⛵ taxi-barca a San Pedro', lat: 36.8770, lng: -2.0030 },
  { id: 'p-carbon',       name: 'Cala Carbón',                   desc: 'Las Negras. Cala de roca volcánica negra y agua cristalina. Solo accesible a pie desde Las Negras por el sendero costero sur.', best: 'el agua turquesa sobre la piedra negra volcánica, uno de los contrastes más fotogénicos del parque.', tip: 'Se encadena bien con Cala del Cuervo: sigue el sendero costero y llegas a las dos en el mismo día.', cat: 'beach-hard', rating: 4.4, services: 'virgen · sin servicios', access: '🚶 45 min desde Las Negras por sendero costero hacia el sur', lat: 36.8680, lng: -2.0050 },
  { id: 'p-cuervo',       name: 'Cala del Cuervo',               desc: 'Las Negras. Ensenada de roca volcánica entre Las Negras y La Isleta. Aguas salvajes, muy poca gente.', best: 'la soledad absoluta a pocos kilómetros del pueblo, parece el fin del mundo.', tip: 'Lleva calzado de trekking: el litoral es irregular. Algo más al sur que Cala Carbón.', cat: 'beach-hard', rating: 4.3, services: 'virgen · sin servicios', access: '🚶 60 min desde Las Negras por sendero costero hacia el sur', lat: 36.8610, lng: -2.0100 },
  { id: 'p-san-pedro',    name: 'Cala de San Pedro',             desc: 'Comunidad hippie estable, fuente de agua dulce, sin servicios. Solo accesible a pie o por barca.', best: 'la mezcla irrepetible: ruinas, fuente natural y comunidad alternativa.', tip: 'En verano coge el taxi-barca desde Las Negras (15 min); el sendero costero exige forma física y son 90 min al sol.', cat: 'beach-hard', rating: 4.7, services: 'virgen · fuente natural', access: '🚶 90 min desde Las Negras (sendero costero) · ⛵ taxi-barca en verano', lat: 36.8540, lng: -1.9890 },
  { id: 'p-playazo',      name: 'El Playazo de Rodalquilar',     desc: 'Cabo de Gata. De fácil acceso, larga, rocas en los extremos. Castillo de San Ramón al sur.', best: 'subir al Castillo de San Ramón al final del día, vistas perfectas.', tip: 'En julio-agosto el parking se llena: ve antes de las 10:30 o después de las 18:00.', cat: 'beach', rating: 4.6, services: '🚻 mínimos · sin chiringuito', access: '🚗 hasta el aparcamiento al pie de la playa', url: 'https://goo.gl/maps/bu6fEsoT1mHC9j2w6', lat: 36.8470, lng: -2.0230 },
  { id: 'p-escullos',     name: 'Playa de los Escullos',         desc: 'Los Escullos, Cabo de Gata. Amplia ensenada de arena gris oscura con el Castillo de San Felipe (s. XVIII) al fondo. La más accesible de esta zona del parque.', best: 'el castillo volcánico sobre el acantilado visto desde el agua, pura postal.', tip: 'El Camping Los Escullos está al lado del parking: tienen chiringuito y aseos aunque no te alojes allí.', cat: 'beach', rating: 4.4, services: '🚻 · 🍹 restaurante camping · mínimos en verano', access: '🚗 parking al pie de la playa', url: 'https://www.google.com/maps/search/?api=1&query=Playa+Los+Escullos+Cabo+de+Gata+Almeria', lat: 36.8742, lng: -2.0048 },
  { id: 'p-isleta',       name: 'La Isleta del Moro',            desc: 'Pueblo pesquero diminuto con calas. Snorkel y comer en La Ola junto al mar.', best: 'comer pescado fresco en La Ola con las barcas detrás.', tip: 'La cala del Peñón Blanco es la mejor para snorkel; ve con gafas.', cat: 'beach', rating: 4.5, services: '🍹 🚻', access: '🚗 parking en pueblo · 🚶 corto', url: 'https://maps.google.com?q=Playa+del+Penon+Blanco', lat: 36.7970, lng: -2.0630 },
  { id: 'p-arena',        name: 'Cala Arena',                    desc: 'San José. Pequeña cala de arena volcánica oscura entre Los Escullos y San José. Virgen, agua transparente, pocas personas.', best: 'la arena oscura volcánica en contraste con el agua turquesa, un rincón muy fotogénico.', tip: 'Poca sombra: ve a primera hora o lleva algo para cubrirte. Se encadena bien con Cala del Bergantín en el mismo sendero.', cat: 'beach-hard', rating: 4.3, services: 'virgen · sin servicios', access: '🚶 40 min desde San José por sendero norte · 🚗 sin acceso a coche', lat: 36.8020, lng: -2.0690 },
  { id: 'p-bergantin',    name: 'Cala del Bergantín',            desc: 'San José. Cala virgen de roca volcánica a 25 min al norte del pueblo. Agua cristalina, buena para snorkel, muy poca gente.', best: 'el snorkel entre las rocas volcánicas, la posidonia está bien conservada y la fauna marina es abundante.', tip: 'Se llega en 25–30 min andando desde el parking de San José por el sendero norte. Lleva calzado apropiado y gafas de snorkel.', cat: 'beach-hard', rating: 4.4, services: 'virgen · sin servicios', access: '🚶 25–30 min desde San José por sendero norte · 🚗 sin parking al pie', lat: 36.7870, lng: -2.0940 },
  { id: 'p-higuera',      name: 'Cala Higuera',                  desc: 'San José. Cala de piedra y arena virgen a 15 min del pueblo. Agua muy limpia, snorkel entre roca volcánica. De las más fáciles de llegar sin servicios.', best: 'el agua en calma y transparente, perfecta para nadar y hacer snorkel cerca del pueblo.', tip: 'Lleva calzado de agua: la entrada al mar es por roca. Llega antes de las 10 h en verano.', cat: 'beach-hard', rating: 4.4, services: 'virgen · sin servicios', access: '🚶 15 min desde San José por sendero costero', lat: 36.7820, lng: -2.0840 },
  { id: 'p-san-jose',     name: 'Playa de San José',             desc: 'La playa del pueblo de San José: arena fina, aguas tranquilas y protegidas por el dique. La mejor opción para el primer día o para familias con niños.', best: 'bañarse por la mañana y luego desayunar en el paseo del puerto antes de que llegue el calor del mediodía.', tip: 'En temporada alta, llega antes de las 10:30 para sitio. Fuera de julio-agosto casi la tendrás para ti.', cat: 'beach', rating: 4.3, services: '🚿 🛟 🍹 🛏️ 🚻 ♿', access: '🚗 parking de pago en el pueblo en verano · 🚶 desde el centro del pueblo', lat: 36.7730, lng: -2.1115 },
  { id: 'p-genoveses',    name: 'Playa de los Genoveses',        desc: 'San José. Bahía perfecta de medio km, dunas con sabinas. Sin servicios para preservar el paraje.', desc_en: 'San José. A perfect half-kilometre bay, dunes with juniper scrub. No services, to preserve the setting.', best: 'la bahía vista desde la duna sur, postal de Cabo de Gata.', tip: 'En julio-agosto, primera hora (7:30-10) o última (18:30 hasta puesta de sol). El acceso al coche está restringido, coge el bus o la bici desde San José.', cat: 'beach', rating: 4.7, services: 'virgen · 🛟 verano', access: '🚌 bus desde San José en verano (acceso restringido al coche) · 🚲 carril bici · 🚶 25 min desde San José', access_en: '🚌 bus from San José in summer (car access restricted) · 🚲 cycle lane · 🚶 25 min from San José', lat: 36.7610, lng: -2.0890, featured: true, featuredOrder: 3 },
  { id: 'p-monsul',       name: 'Playa de Mónsul',               desc: 'San José. Famosa por la duna y la roca volcánica. Sale en El bueno, el feo y el malo y en Indiana Jones.', desc_en: 'San José. Famous for its dune and volcanic rock. Featured in The Good, the Bad and the Ugly and Indiana Jones.', best: 'la roca volcánica del centro y la duna gigante al oeste.', tip: 'Atardecer en julio-agosto: la roca se enciende en naranja sobre las 20:30 y se vacía la playa. A primera hora también es mágica y sin gente.', cat: 'beach', rating: 4.7, services: '🚻 🛟 verano · sin chiringuito', access: '🚌 bus desde San José en verano (acceso restringido al coche) · 🚲 carril bici', access_en: '🚌 bus from San José in summer (car access restricted) · 🚲 cycle lane', lat: 36.7460, lng: -2.1130, featured: true, featuredOrder: 2 },
  { id: 'p-barronal',     name: 'Playa del Barronal',            desc: 'San José. Más virgen que Mónsul. Detrás de las dunas de la pista. Una de nuestras favoritas.', desc_en: 'San José. Wilder than Mónsul. Behind the dunes off the track. One of our favourites.', best: 'caminar entre dunas hasta llegar y encontrar la cala vacía.', tip: 'En verano ve temprano o al final del día, sin sombra y con calor extremo.', cat: 'beach', rating: 4.6, services: 'virgen · sin servicios', access: '🚌 bus + 🚶 10 min andando entre dunas', access_en: '🚌 bus + 🚶 10-min walk through the dunes', url: 'https://goo.gl/maps/sF2xaKDPrHEgjpxv6', lat: 36.7430, lng: -2.1180, featured: true, featuredOrder: 5 },
  { id: 'p-medialuna',    name: 'Cala de la Media Luna',         desc: 'San José. Pequeña, simétrica, mar transparente. Se llega andando desde el Barronal.', best: 'su forma perfecta de media luna, solo se ve desde el sendero costero.', tip: 'Combínala con el Barronal: 10 min andando entre las dos.', cat: 'beach-hard', rating: 4.6, services: 'virgen', access: '🚶 desde el Barronal por sendero costero', url: 'https://goo.gl/maps/ngDbWgoBfAdH5x4S8', lat: 36.7415, lng: -2.1195 },
  { id: 'p-cabogata',     name: 'Las Salinas (Cabo de Gata pueblo)', desc: 'Frente a las salinas con flamencos. Faro al fondo. Atardecer espectacular.', best: 'los flamencos en las salinas al amanecer o atardecer.', tip: 'Atardecer del lado del Faro de Cabo de Gata es uno de los más fotografiados de la provincia.', cat: 'beach', rating: 4.5, services: '🚿 🍹 🛏️ 🚻 ♿', access: '🚗 parking gratuito · 🚌 línea M-100', lat: 36.7530, lng: -2.2250 },
  { id: 'p-fabriquilla',  name: 'La Fabriquilla / El Corralete', desc: 'Última cala antes del Faro de Cabo de Gata. Roca volcánica, agua transparente. Punto más al sur.', best: 'el faro y el Arrecife de las Sirenas justo después.', tip: 'Encadena con el mirador del Arrecife de las Sirenas al atardecer.', cat: 'beach', rating: 4.5, services: 'mínimos', access: '🚗 hasta el faro', lat: 36.7270, lng: -2.1950 },

  // ── ALMERÍA CAPITAL (paso intermedio hacia Adra)
  { id: 'p-zapillo',      name: 'Playa del Zapillo (Almería)',   desc: 'Capital. Bandera Azul. Paseo, hamacas, chiringuitos, paddle.', cat: 'beach', rating: 4.3, services: '🚿 🛟 🍹 🛏️ 🚻 ♿ 🏊 Bandera Azul', access: '🚗 · 🚌 bus urbano', lat: 36.8290, lng: -2.4380 },
  { id: 'p-nueva-almeria', name: 'Playa Nueva Almería / Térmica', desc: 'Capital. Paralela al Zapillo, 1,5 km de arena con todos los servicios.', cat: 'beach', rating: 4.3, services: '🚿 🛟 🍹 🛏️ 🚻 ♿', access: '🚗 · 🚌 bus urbano', lat: 36.8270, lng: -2.4540 },
  { id: 'p-costacabana',  name: 'Playa de Costacabana',          desc: 'Almería. Larga, urbana, con un paseo amplio. Buena para familias.', cat: 'beach', rating: 4.2, services: '🚿 🛟 🍹 🛏️ 🚻', access: '🚗 · 🚌 bus M-2', lat: 36.8200, lng: -2.4040 },
  { id: 'p-almeria',      name: 'Playa de El Palmer (Almería)',  desc: 'Capital. Paseo, hamacas, chiringuitos. 1 h 15 min en coche.', cat: 'beach', rating: 4.2, services: '🚿 🛟 🍹 🛏️ 🚻', access: '🚗 · 🚌 bus urbano', lat: 36.8230, lng: -2.4140 },
  { id: 'p-aguadulce',    name: 'Playa de Aguadulce (Roquetas)', desc: 'Roquetas de Mar. Larga, urbana, amplia. Buena para familia.', cat: 'beach', rating: 4.3, services: '🚿 🛟 🍹 🛏️ 🚻 ♿ 🏊 Bandera Azul', access: '🚗 parking · 🚌 línea M-302', lat: 36.8070, lng: -2.5680 },
  { id: 'p-toyo',         name: 'Playa del Toyo (Retamar)',      desc: 'Retamar / El Ejido. Limita con el Parque Natural. Arena fina y tranquila.', cat: 'beach', rating: 4.4, services: '🚿 🛟 🍹 🛏️ 🚻 ♿', access: '🚗 parking', lat: 36.8100, lng: -2.3640 },
  { id: 'p-almerimar',    name: 'Playa de Almerimar (El Ejido)',  desc: 'Junto al puerto deportivo. 1 h 30 min de Vera. Aguas tranquilas.', cat: 'beach', rating: 4.3, services: '🚿 🛟 🍹 🛏️ 🚻 ♿ 🏊 Bandera Azul', access: '🚗 parking', lat: 36.7050, lng: -2.7920 },
  { id: 'p-balerma',      name: 'Playa de Balerma (El Ejido)',    desc: 'La playa más larga de la zona. Arena gruesa, casi virgen en algunos tramos.', cat: 'beach', rating: 4.2, services: '🚿 🛟 🍹 🛏️ 🚻', access: '🚗 parking abundante', lat: 36.7430, lng: -2.8870 },
  { id: 'p-adra',         name: 'Playa de San Nicolás (Adra)',    desc: 'Adra. Última playa antes de Granada. 1 h 50 min en coche.', cat: 'beach', rating: 4.2, services: '🚿 🛟 🍹 🛏️ 🚻', access: '🚗 parking', lat: 36.7430, lng: -3.0220 },


  // Playas para perros
  { id: 'p-mijo',         name: 'Cala de Mijo',         cat: 'beach-dog', url: 'https://goo.gl/maps/bH2xyYdjNCdHvGy19', lat: 37.0440, lng: -1.8910 },
  { id: 'p-canada',       name: 'Playa de la Cañada del Negro', cat: 'beach-dog', url: 'https://goo.gl/maps/9iQMPzR1YWpPGjNc6', lat: 37.0220, lng: -1.8770 },
  { id: 'playeros',       name: 'Playeros.es · directorio', cat: 'beach-dog', url: 'http://www.playeros.es', lat: 37.1100, lng: -1.8395 },

  // Playas naturistas (Vera Playa es la mayor zona naturista de España)
  { id: 'p-naturista-vera', name: 'Vera Playa naturista', desc: 'Frente al complejo naturista. La mayor zona naturista de España.', desc_en: 'Facing the naturist complex. Spain\'s largest naturist stretch of coast.', cat: 'beach-nude', lat: 37.2425, lng: -1.7880 },
  { id: 'p-naturista-almanzora', name: 'Playa del Almanzora (zona naturista)', desc: 'Tramo norte de la playa, junto a la desembocadura del Almanzora.', desc_en: 'Northern stretch of the beach, by the mouth of the Almanzora river.', cat: 'beach-nude', lat: 37.2530, lng: -1.7720 },
  { id: 'p-naturista-marina', name: 'Playa de la Marina de la Torre (Mojácar)', desc: 'Zona naturista en su tramo sur.', cat: 'beach-nude', lat: 37.1075, lng: -1.8395 },

  // Playas con servicios (sombrillas, hamacas, chiringuitos)
  { id: 'p-srvc-vera',    name: 'Playa de Vera (sector textil)', desc: 'Sombrillas, hamacas y chiringuitos.', desc_en: 'Sunbeds, umbrellas and beach bars.', cat: 'beach-srvc', lat: 37.2275, lng: -1.7935 },
  { id: 'p-srvc-mojacar', name: 'Mojácar Playa',           desc: 'Hamacas, sombrillas y chiringuitos a lo largo del paseo.', cat: 'beach-srvc', lat: 37.1100, lng: -1.8395 },
  { id: 'p-srvc-garrucha',name: 'Playa de Garrucha',       desc: 'Servicios de playa y paseo marítimo.', desc_en: 'Beach services and a seafront promenade.', cat: 'beach-srvc', lat: 37.1815, lng: -1.8210 },
  { id: 'p-srvc-quitapellejos', name: 'Playa Quitapellejos (Palomares)', desc: 'Hamacas, sombrillas y chiringuitos cerca de Hestía.', desc_en: 'Sunbeds, umbrellas and beach bars near Hestía.', cat: 'beach-srvc', lat: 37.2050, lng: -1.7980 },

  // ==========================================================
  // GASOLINERAS, verificadas en mayo 2026 vía repsol.es, Cepsa,
  // Plenoil y observatorio de precios. Horarios y precios pueden
  // cambiar; el link de Google Maps siempre apunta al lugar real
  // por búsqueda directa, así que aunque el listado se quede
  // viejo, el navegador llega al sitio correcto.
  // ==========================================================
  { id: 'gas-repsol-vera',    name: 'Repsol Vera (C/ Ancha)',
    desc: 'La estación de servicio más conveniente desde Vera Playa. Justo en la entrada de Vera pueblo viniendo desde la playa. Distancia: ~7 min en coche (5,5 km).',
    specialty: 'Marca: Repsol · Servicios: tienda, café, aseos, parking.',
    tip: 'Horario habitual: 6:30 – 22:30 todos los días. Por la noche queda fuera de servicio: para repostar de madrugada, usa Plenoil o BARAZA+.',
    cat: 'fuel', url: 'https://www.google.com/maps/search/?api=1&query=Repsol+Vera+Calle+Ancha+Almeria',
    lat: 37.2462, lng: -1.8645, featuredOrder: 1 },
  { id: 'gas-plenoil-vera',   name: 'Plenoil Vera (Crta. de Cuevas)',
    desc: 'Gasolinera low-cost, automática, abierta 24 h sin personal. Suele ser de las más baratas de la zona (1,53 € gasolina 95, 1,85 € diésel en mayo 2026). Distancia: ~9 min en coche (7 km).',
    specialty: 'Marca: Plenoil · Solo surtidor (sin tienda) · Pago con tarjeta o app.',
    tip: 'Útil para repostar barato y para horario nocturno. No hay aseos ni café.',
    cat: 'fuel', url: 'https://www.google.com/maps/search/?api=1&query=Plenoil+Vera+Carretera+Cuevas',
    lat: 37.2540, lng: -1.8580, featuredOrder: 2 },
  { id: 'gas-baraza-vera',    name: 'BARAZA+ (N-340A km 533)',
    desc: 'En la nacional N-340A, salida natural si vas hacia Murcia/Cartagena por la antigua. Abierta 24 horas. Distancia: ~8 min en coche (6,5 km).',
    specialty: 'Marca: independiente · Servicios: tienda 24 h, aseos, café automático.',
    tip: 'Sirve también para coger la N-340 sin volver al pueblo.',
    cat: 'fuel', url: 'https://www.google.com/maps/search/?api=1&query=BARAZA+gasolinera+N-340A+Vera',
    lat: 37.2490, lng: -1.8970 },
  { id: 'gas-vera-diesel',    name: 'Vera Diesel (Ctra. de Ronda)',
    desc: 'Estación local con buena reputación. Distancia: ~7 min en coche (5,5 km).',
    specialty: 'Marca: independiente · Servicios: tienda, lavadero de coches.',
    tip: 'Horario: 7:00 – 22:00 todos los días. Teléfono: 950 39 34 76.',
    cat: 'fuel', url: 'https://www.google.com/maps/search/?api=1&query=Vera+Diesel+Carretera+Ronda+Vera+Almeria',
    lat: 37.2475, lng: -1.8620 },
  { id: 'gas-repsol-garrucha',name: 'Repsol Garrucha (Puerto)',
    desc: 'Junto al puerto pesquero de Garrucha. Ideal si vas a comer pescado o pasear por el paseo marítimo. Distancia: ~10 min en coche (5,5 km).',
    specialty: 'Marca: Repsol · Servicios: tienda, aseos.',
    tip: 'Horario: 7:00 – 22:00 aprox. Teléfono: 950 46 01 01. Cierra de madrugada.',
    cat: 'fuel', url: 'https://www.google.com/maps/search/?api=1&query=Repsol+Garrucha+Puerto',
    lat: 37.1808, lng: -1.8210 },
  { id: 'gas-cepsa-garrucha', name: 'Cepsa La Garrucha (AL-152 Garrucha-Turre)',
    desc: 'En la carretera entre Garrucha y Turre. Útil si vienes/vas hacia Mojácar o Sierra Cabrera. Distancia aproximada: ~15 min en coche (~15 km) desde Vera Playa.',
    specialty: 'Marca: Cepsa (grupo Moeve) · Servicios: tienda, café, aseos.',
    tip: 'Horario habitual: 7:00 – 22:00.',
    cat: 'fuel', url: 'https://www.google.com/maps/search/?api=1&query=Cepsa+La+Garrucha+AL-152+Turre',
    lat: 37.1700, lng: -1.8650 },
  { id: 'gas-repsol-mojacar', name: 'Repsol Mojácar (AL-118 km 0,6)',
    desc: 'En la carretera entre Mojácar pueblo y Mojácar Playa. Si haces excursión a Mojácar, repostar a la vuelta sale de paso. Distancia aproximada: ~15-18 min en coche (~14-15 km) desde Vera Playa.',
    specialty: 'Marca: Repsol · Servicios: tienda, café, aseos.',
    tip: 'Horario habitual: 6:30 – 22:30.',
    cat: 'fuel', url: 'https://www.google.com/maps/search/?api=1&query=Repsol+Mojacar+AL-118',
    lat: 37.1380, lng: -1.8475 },
  { id: 'gas-repsol-palomares',name: 'Repsol Palomares (ALP-118)',
    desc: 'En la carretera hacia Palomares/Cuevas del Almanzora, paso natural si vas al norte (Aguilas, Mar Menor). Distancia aproximada: ~7 min en coche (~6 km) desde Vera Playa.',
    specialty: 'Marca: Repsol · Servicios: tienda básica, aseos.',
    tip: 'Horario habitual: 7:00 – 21:00.',
    cat: 'fuel', url: 'https://www.google.com/maps/search/?api=1&query=Repsol+Palomares+Almeria',
    lat: 37.2340, lng: -1.8070 },

  // ==========================================================
  // PUNTOS DE CARGA ELÉCTRICA, verificados mayo 2026 vía
  // Electromaps, MiCarburante e Iberdrola. La red cambia rápido;
  // siempre comprueba disponibilidad en la app antes de salir.
  // ==========================================================
  { id: 'ev-mercadona-vera-mz', name: 'Mercadona Vera (Av. Medina Azahara)',
    desc: 'Punto de carga en el parking subterráneo del Mercadona de Vera Playa. 2 conectores AC tipo 2 (hasta 22 kW). Gratuito mientras compras. Distancia aproximada: ~5 min en coche (~3 km) desde Vera Playa.',
    specialty: 'Tipo: AC (carga lenta-rápida) · Conector: Type 2 · Hasta 22 kW.',
    tip: 'Horario igual que la tienda: lunes-sábado 9:00 – 21:30, domingos cerrado. Pensado para 1-2 h durante la compra; no es carga rápida.',
    cat: 'ev-charge', url: 'https://www.google.com/maps/search/?api=1&query=Mercadona+Vera+Medina+Azahara',
    lat: 37.2210, lng: -1.8110, featuredOrder: 1 },
  { id: 'ev-mercadona-vera-pueblo', name: 'Mercadona Vera Pueblo (C/ Baza)',
    desc: 'Segunda ubicación de Mercadona en Vera pueblo, con 2 conectores AC tipo 2. Gratuito para clientes. Distancia aproximada: ~10 min en coche (~6 km) desde Vera Playa.',
    specialty: 'Tipo: AC · Conector: Type 2 · Hasta 22 kW (la potencia real entregada varía 4-22 kW según la hora).',
    tip: 'Horario: lunes-sábado 9:00 – 21:30. Aparcamiento accesible. Combina con la compra para sacarle partido.',
    cat: 'ev-charge', url: 'https://www.google.com/maps/search/?api=1&query=Mercadona+Vera+Pueblo+Calle+Baza',
    lat: 37.2491, lng: -1.8639 },
  { id: 'ev-lidl-albox',      name: 'Lidl Albox (ruta hacia interior)',
    desc: 'Punto de carga rápida del programa público de Lidl. CCS, CHAdeMO y Type 2. Primeros 30 min gratis. Distancia: ~35 min en coche (35 km) hacia el interior por la A-334.',
    specialty: 'Tipo: DC rápida · Conectores: CCS · CHAdeMO · Type 2 · Hasta 150 kW.',
    tip: 'Es la mejor opción de carga rápida real cerca de Vera. Si vas a Mojácar/Almería y necesitas potencia, mejor desviarte aquí.',
    cat: 'ev-charge', url: 'https://www.google.com/maps/search/?api=1&query=Lidl+Albox+puntos+recarga+coche+electrico',
    lat: 37.3893, lng: -2.1424, featuredOrder: 2 },
  { id: 'ev-electromaps',     name: 'Mapa completo (Electromaps)',
    desc: 'Mapa actualizado con todos los puntos de carga públicos de Vera y alrededores. Incluye estado en tiempo real (libre/ocupado), precios y reseñas de otros conductores.',
    specialty: 'Es la fuente más fiable para EV en España.',
    tip: 'Recomendamos descargar la app antes de venir: planifica con tu coche y autonomía real.',
    cat: 'ev-charge', url: 'https://www.electromaps.com/en/charging-stations/spain/almeria/vera',
    lat: 37.2491, lng: -1.8639 },
];

// Contenido COMPARTIDO entre las 3 guías (carta de bienvenida, marca, etc.)
const _petLsMonth = (((window.PRICES_V2 || {}).longStayConfig) || {}).petPerMonth;

const GUIDE_SHARED = {
  es: {
    pretrip: {
      title: 'Información sobre dónde está Hestía',
      intro: 'Vera Playa no es una ciudad ni una zona de discotecas: es un pueblo costero tranquilo del Levante almeriense. Antes de venir, estas líneas te ayudan a saber exactamente qué te vas a encontrar, para que tu estancia empiece bien desde el primer día.',
      items: [
        { icon: '🏘', t: 'Un pueblo, no una ciudad',
          d: 'Vera Playa es una urbanización costera de chalets y apartamentos, con supermercados, restaurantes y playas a un paseo, pero sin el ambiente de una ciudad. La vida nocturna es tranquila: más chiringuito que discoteca.' },
        { icon: '🚗', t: 'Necesitarás coche',
          d: 'El transporte público es escaso. Para explorar la zona (pueblos, calas, senderos) y llegar a muchos supermercados o restaurantes, el coche es casi imprescindible. Detalles de alquiler y aeropuertos en el capítulo Comienza tu viaje hasta Hestía.' },
        { icon: '☀', t: 'Calor húmedo de costa, paisaje de desierto',
          d: 'En la costa, junto al mar, el clima es húmedo: mucho sol, calor húmedo en verano, inviernos suaves. La provincia sí es de las más secas de Europa, y el paisaje del interior lo demuestra: ramblas, cárcavas y tonos ocres muy distintos al verde que se suele asociar a unas vacaciones de costa, la misma estampa que hizo célebres los spaghetti western rodados en el cercano desierto de Tabernas, el único desierto de Europa continental. Es un paisaje precioso y pintoresco, pero poco convencional: mejor saberlo antes de venir que llevarte una sorpresa al llegar. Más detalle, mes a mes, en el capítulo Alrededores.' },
        { icon: '🍹', t: 'Hay ambiente, sobre todo en verano',
          d: 'Vera Playa tiene ocio y ambiente, especialmente en temporada estival. Si buscas más marcha, Garrucha, Mojácar y Vera pueblo están a un paseo, y Almería o Murcia a poco más. Lo que de verdad destaca la zona es la buena gastronomía y las playas de los alrededores: más detalle en los capítulos Sabores y Mar y playas.' },
        { icon: '📍', t: 'Dónde está exactamente',
          d: 'Los tres Hestía están en Vera Playa (Almería), a menos de 2 km entre sí. El aeropuerto más cercano es Almería, a una hora en coche; hay otros cuatro en un radio razonable. Todos los detalles en el capítulo Comienza tu viaje hasta Hestía.' },
      ],
    },
    tiempo: {
      title: 'El tiempo que te espera',
    },
    expectativas: {
      title: 'Qué puedes esperar de Hestía',
      paras: [
        'Nosotros nos hacemos responsables de que Hestía esté impecable, funcione todo y estés bien atendido durante tu estancia. Lo que ocurre fuera del apartamento (el tiempo, el ambiente de la zona, la oferta de ocio, cómo de concurridas están las playas) no depende de nosotros. Si esta descripción encaja con lo que buscas, te va a encantar. Si tenías en mente otra cosa, mejor saberlo ahora que al llegar.',
        'Por favor, ten en cuenta que cualquier cosa puede romperse, estropearse, fallar… Lo que te garantizamos es que estaremos pendientes y que haremos todo lo que esté en nuestra mano para solucionarlo lo antes posible.',
        'Nos gustaría que nos valoraras por todo esto y no por aquello que sabes de antemano que no tiene el alojamiento o que no depende de lo que está en nuestra mano o en los servicios que podemos prestar. Pero siempre siempre vamos a intentar ayudarte.',
      ],
    },
    welcome: {
      title: 'Gracias por tu reserva',
      paras: [
        'Si lees esto, tu reserva está más que confirmada, y no sabes la ilusión que nos hace tenerte aquí.',
        'Hestía no es lujo. Tampoco es un alquiler vacacional al uso. Es nuestro hogar, y durante los próximos días queremos que también sea el tuyo. Por eso hemos puesto cariño en cada detalle de esta casa: porque es exactamente lo que a nosotros nos gusta encontrar cuando viajamos.',
        'Ya estés preparando el viaje, viviendo tus días aquí, o de vuelta a casa con la maleta a medio deshacer: todo lo que esté en nuestra mano, antes, durante o después de tu estancia, lo haremos. Sin dudarlo. Para eso estamos.',
        'Ahora descansa, relájate y siéntete en tu hogar lejos de casa.',
      ],
      sign: 'Con cariño,',
      signer: 'Fran y Alex',
    },
    equipo: {
      title: 'El equipo Hestía',
      intro: 'Quién está detrás de tu estancia, y qué hace cada uno.',
      members: [
        { name: 'Alex', role: 'Tu reserva', body: 'Gestiona tu reserva y todo lo relacionado con ella: fechas, pagos, contrato y cualquier cambio antes de llegar.' },
        { name: 'Fran', role: 'Tu estancia', body: 'Gestiona tu estancia una vez confirmada: cualquier imprevisto, recomendación o necesidad, desde antes de llegar para tenerlo todo preparado.' },
      ],
      pdNote: 'Si te interesa la historia completa: de dónde viene el nombre, por qué empezamos este proyecto, qué buscamos cuando viajamos nosotros, la contamos con detalle en la web:',
      pdLinkLabel: 'Por qué creamos Hestía',
      pdLinkHref: 'https://www.hestiayourhome.com/nosotros.html#por-que-hestia',
    },
    registro: {
      title: 'Registro de viajeros',
      intro: 'La Guardia Civil exige registrar a todas las personas que pernoctan (RD 933/2021), sin excepción: es obligatorio para cada huésped, no solo para quien hace la reserva. Tarda un par de minutos y puedes hacerlo antes de llegar; así el check-in es más rápido.',
      cta: 'Rellenar mis datos',
    },
    checkin: {
      title: 'Comienza tu viaje hasta Hestía',
      arrivalNotice: {
        title: 'Imprescindible: dinos con días de antelación a qué hora llegas',
        body: 'La llegada es autónoma por defecto y puedes entrar a partir de las 15:00, también después de las 19:00. La llegada presencial solo es posible entre las 15:00 y las 19:00 y si lo acordamos antes: avisa a Fran con antelación. Necesitamos tu hora aproximada de llegada con días de antelación, para tener el apartamento preparado para esa hora, y tu hora lo más exacta posible el mismo día. Si llegas de forma autónoma, no pasa nada si te retrasas, pero nos gusta estar pendientes de ti para saber cuándo llegas, llamarte y darte toda la información y el soporte que necesites. Si tu llegada es presencial y no sabemos tu hora exacta, no podemos garantizar que no tengas que esperar. Por eso es imprescindible que mantengas contacto con Fran el día de la llegada.',
        contacts: 'Fran: +34 654 138 251',
      },
      intro: 'Lo tienes todo cubierto: Fran te escribirá unos días antes de tu llegada para cerrar la hora y compartirte los detalles. Llegues como llegues: en avión, bus o coche propio, te mandamos las indicaciones exactas para llegar en coche hasta la puerta de Hestía y te acompañamos a distancia hasta que estés dentro. No tienes que preocuparte de nada, solo dile a Fran a qué hora llegas.',
      beforeTitle: 'Antes de tu llegada',
      beforeIntro: 'Cuanto antes hablemos, más fácil te lo ponemos. Con estos detalles resueltos, llegas sin pensar en nada.',
      beforeItems: [
        'Dinos tu hora aproximada de llegada con días de antelación, para tener el apartamento listo a esa hora, y mantén contacto con Fran el día de la llegada con tu hora lo más exacta posible: Fran te escribe unos días antes para cerrar los detalles.',
        'Cuéntanos cómo vienes (avión, autobús, tren o coche) y te mandamos las indicaciones exactas hasta la puerta.',
        '¿Vienes con mascota, bebé o necesitas algo concreto? Pídelo con antelación y lo dejamos listo.',
        'Tu llegada es autónoma por defecto: entras a tu ritmo desde las 15:00, también después de las 19:00. Si necesitas que te recibamos en persona, solo es posible entre las 15:00 y las 19:00: avisa a Fran con antelación.',
      ],
      packLightTitle: 'Viaja ligero: pregúntanos antes de hacer la maleta',
      packLightBody: 'Muchas cosas ya están en tu Hestía: secador, plancha y tabla, menaje de cocina, toallas (solo para dentro del apartamento, no para piscina ni playa), ropa de cama y wifi. Cuna o trona, bajo petición. Dinos qué necesitas y te confirmamos qué hay, para que no cargues con lo que ya te espera en casa.',
      airportsTitle: 'Aeropuertos cercanos',
      airportsIntro: 'Vera Playa tiene cinco aeropuertos en su radio razonable. El más cómodo depende de tu vuelo y tu paciencia con la carretera. Tiempos aproximados en coche por la AP-7 / A-7:',
      airports: [
        { name: 'Almería',         code: 'LEI', km: 95,  time: '1 h',       notes: 'El más cercano. Vuelos sobre todo Madrid, Barcelona, UK y centro Europa. Pista corta.' },
        { name: 'Murcia · Corvera',code: 'RMU', km: 130, time: '1 h 25',    notes: 'Murcia (sustituyó a San Javier en 2019). Mucha conexión con Reino Unido (TUI, Ryanair).' },
        { name: 'Alicante · Elche',code: 'ALC', km: 175, time: '1 h 50',    notes: 'El más conectado del Mediterráneo: 100+ destinos. Si no hay vuelo a Almería, suele ser la mejor opción.' },
        { name: 'Granada · F. García Lorca', code: 'GRX', km: 215, time: '2 h 30', notes: 'Útil si combinas con visita a Granada (Alhambra). Pocas conexiones internacionales.' },
        { name: 'Málaga · Costa del Sol',   code: 'AGP', km: 295, time: '3 h 15', notes: 'El mejor conectado de Andalucía (Lufthansa, KLM, vuelos largos). Solo lo eligen si los demás no encajan en horario.' },
      ],
      airportsTip: 'Coche de alquiler: lo más práctico desde cualquiera de los cinco. Si llegas a Almería sin coche, hay autobús ALSA Almería → Vera (~2 h con paradas) o taxi/VTC (~80 €). Pregúntanos antes y te orientamos según tu caso.',
      stationsTitle: 'Estaciones de autobús y tren',
      stationsIntro: 'Si vienes en transporte público, estas son las opciones reales. La estación de autobús de Vera está a 5-10 min en taxi desde Hestía; el tren obliga a hacer transbordo en Almería capital o Murcia.',
      stations: [
        { type: 'BUS', name: 'Estación de Autobuses de Vera',     km: 4,  time: '5-10 min', notes: 'Ctra. de Águilas, s/n · ALSA. Líneas a Almería, Murcia, Cuevas del Almanzora, Mojácar y Águilas. Tel. 950 39 09 25.' },
        { type: 'BUS', name: 'Estación de Autobuses de Almería',  km: 95, time: '1 h',      notes: 'Estación Intermodal Almería (Plaza de la Estación). ALSA y compañías locales. Conexión con el aeropuerto LEI vía línea 30 (Surbus).' },
        { type: 'BUS', name: 'Estación de Autobuses de Murcia',   km: 145,time: '1 h 30',   notes: 'Plaza de la Industria. ALSA con conexiones a toda la costa levantina y al aeropuerto RMU.' },
        { type: 'TRN', name: 'Estación de tren de Almería',       km: 95, time: '1 h',      notes: 'Estación Intermodal (comparte edificio con la de buses). Cercanías y media distancia a Granada, Sevilla, Madrid (Talgo nocturno). Sin AVE todavía.' },
        { type: 'TRN', name: 'Estación de tren de Murcia · Carmen', km: 145, time: '1 h 30', notes: 'AVE Murcia ↔ Madrid (en obras desde 2022; tramo Murcia-Almería en ejecución). Combinable con Renfe Cercanías al aeropuerto RMU.' },
      ],
      stationsAveTitle: '¿Sabías? · La futura estación AVE Vera-Almanzora',
      stationsAve: 'Adif Alta Velocidad está construyendo una estación de AVE al sur del término municipal de Vera, parte del corredor Mediterráneo Murcia-Almería. Cuando entre en servicio (previsto para 2028), Vera quedará a menos de 1 hora de Murcia y conectada por alta velocidad con Madrid y el resto del corredor mediterráneo. Estamos a 5-10 minutos en coche.',
      carTitle: 'Y por supuesto, en coche · hasta la puerta',
      carText: 'Si conduces, llegas directamente a la puerta de Hestía. Te enviamos la mejor ruta según tu origen, el código de acceso a la urbanización y la plaza de garaje cubierta exacta. No improvisas nada.',
      carAccompany: 'Sea cual sea tu forma de llegar, te acompañamos a distancia desde que confirmas la reserva: WhatsApp, llamada o email, en tu idioma, hasta que estás dentro y cómodo. Y durante toda la estancia.',
      modalitiesTitle: 'Dos modalidades de llegada',
      modalities: [
        { tag: 'Llegada autónoma', body: 'Es la llegada por defecto. Puedes entrar a partir de las 15:00, también después de las 19:00. Llegas y entras directamente, a tu ritmo, sin que nadie tenga que esperarte. Te pasamos por mensaje el código de la urbanización, el acceso a la caja-llaves y las instrucciones paso a paso. Si llegas tarde, no pasa nada.' },
        { tag: 'Llegada presencial', body: 'Solo entre las 15:00 y las 19:00, y si lo acordamos antes: avisa a Fran con antelación. Te recibe alguien de nuestro equipo, te enseña la casa y te resuelve cualquier duda en el momento. Sin coste. Necesitamos tu hora exacta de llegada para planificarla.' },
      ],
      garageTitle: 'Plaza de garaje',
      garageIntro: 'Todos los apartamentos llevan plaza de garaje incluida en la urbanización Pueblo Salinas. La plaza que te corresponde según tu Hestía es:',
      garageNote: 'A confirmar con Fran antes de tu llegada: alguna semana puede haber rotación por mantenimiento.',
    },
    name: null,
    why: null,
    cleaning: {
      title: 'Protocolo de limpieza',
      intro: 'Puedes estar tranquilo. Nuestros protocolos de limpieza garantizan la desinfección y la higiene tanto de las superficies como de la ropa de hogar.',
      note: 'Es posible que algunos cojines que viste en nuestra web no estén: estarán en cuarentena o en limpieza profunda.',
      recs: [
        'Por favor respeta los textiles y mobiliario de Hestía.',
        'Avísanos si quieres servicio opcional de limpieza o de textil.',
        'Las toallas, úsalas solo en Hestía.',
      ],
    },
    rules: window.HESTIA_RULES.es,
    pets: {
      title: 'Viajar con mascota',
      intro: 'En los tres Hestía las mascotas son bienvenidas: nunca las vetamos ni cobramos tarifas abusivas por traerlas. Solo pedimos que nos lo digáis antes, para tenerlo todo listo.',
      items: [
        { icon: '📝', t: 'Avisad antes de llegar, o al reservar',
          d: 'Las mascotas solo están permitidas si nos lo pedís explícitamente y lo aprobamos. Escribidnos por WhatsApp con el tipo de mascota, tamaño y cuántas venís.' },
        { icon: '💶', t: window.petSuppLabel('es') ? `Suplemento: ${window.petSuppLabel('es')}` : 'Suplemento por mascota',
          d: `Al llegar al tope no sube más.${_petLsMonth != null ? ` En estancias largas, tarifa plana de ${_petLsMonth} € al mes.` : ''}` },
        { icon: '🧹', t: 'No sueltos en zonas comunes',
          d: 'En jardines, pasillos, ascensor y demás zonas comunes, la mascota no puede ir suelta. Limpiad lo que ensucie y, ante cualquier deterioro, la responsabilidad es del huésped (ver Normas de Hestía).' },
        { icon: '🐕', t: 'Playas para perros cerca',
          d: 'Cala de Mijo y la Cañada del Negro, a poca distancia. Más detalle en el capítulo Mar y playas.' },
        { icon: '🏥', t: 'Veterinarios, guarderías y tiendas de animales',
          d: 'Incluidos veterinarios de urgencias 24h, residencias caninas y tiendas de pienso y accesorios. El listado completo, con dirección y valoración, está en el capítulo Salud.' },
        { icon: '📜', t: 'Requisitos oficiales para viajar con mascota',
          d: 'Si venís de fuera de España: microchip, pasaporte europeo de animal de compañía y vacuna de la rabia en vigor son obligatorios. Guía oficial del Ministerio de Agricultura, Pesca y Alimentación.',
          href: 'https://www.mapa.gob.es/es/ganaderia/temas/comercio-exterior-ganadero/desplazamiento-animales-compania/viajar-perros-gatos-hurones' },
      ],
    },
    surroundings: {
      title: 'Alrededores y recomendaciones',
      intro: 'Un catálogo completo de recomendaciones de los alrededores de Hestía sería infinito. Para empezar a explorar te recomendamos estas fuentes:',
      disclaimer_title: 'Sobre lo que leerás a continuación',
      disclaimer: [
        'Distancias y tiempos en coche calculados desde Vera Playa, punto común a las tres Hestías (a menos de 2 km entre sí). Comprueba la ruta exacta en Google Maps antes de salir, especialmente en verano cuando el tráfico se carga.',
        'Los horarios de bares, restaurantes y comercios cambian con la temporada y pueden alterarse sin previo aviso: llama o consulta su web antes de ir.',
        'Las valoraciones (estrellas) y los "best" que destacamos son recomendaciones personales que dependen del momento: un sitio brillante en mayo puede estar saturado en agosto, y el aforo o el tiempo cambian la experiencia. Tómalo como guía de salida, no como verdad absoluta.',
      ],
      sources: [
        'Pregúntanos. Te ayudaremos con mucho gusto según nuestra experiencia y la de huéspedes como tú. A continuación tienes una pequeña muestra…',
      ],
      sites: {
        title: 'Sitios web de recomendación turística',
        groups: [
          { title: 'Vera y pueblos del Levante almeriense', links: [
            { label: 'Turismo de Vera', url: 'https://www.vera.es/turismo/'},
            { label: 'Ayuntamiento de Vera', url: 'https://www.vera.es/' },
            { label: 'Mojácar Turismo', url: 'https://mojacar.es/turismo/' },
            { label: 'Garrucha Turismo', url: 'https://www.garrucha.es/' },
            { label: 'Turismo de Cuevas del Almanzora', url: 'https://turismo.cuevasdelalmanzora.es/'},
            { label: 'Pulpí Turismo (Geoda)', url: 'https://www.geodapulpi.es/'},
            { label: 'Carboneras Turismo', url: 'https://www.turismocarboneras.es/'},
          ]},
          { title: 'Almería capital y provincia', links: [
            { label: 'Turismo de Almería · provincia', url: 'https://www.turismodealmeria.org/' },
            { label: 'Almería Capital · turismo', url: 'https://www.turismodealmeria.org/'},
            { label: 'Cabo de Gata · Níjar', url: 'https://www.cabogataalmeria.com/' },
            { label: 'Junta de Andalucía · turismo', url: 'https://www.andalucia.org/' },
            { label: 'Geoparque de Cabo de Gata', url: 'https://www.cabogataalmeria.com/informacion-parque-natural/'},
            { label: 'Gourmet Almería · gastronomía', url: 'https://gourmetalmeria.com/' },
            { label: 'TripAdvisor Almería', url: 'https://www.tripadvisor.es/Tourism-g315912-Province_of_Almeria_Andalucia-Vacations.html' },
          ]},
          { title: 'Murcia occidental (Lorca, Águilas, Mazarrón)', links: [
            { label: 'Turismo Región de Murcia', url: 'https://www.murciaturistica.es/' },
            { label: 'Lorca Turismo', url: 'https://www.lorcaturismo.es/' },
            { label: 'Águilas Turismo', url: 'https://www.aguilas.es/turismo' },
            { label: 'Mazarrón Turismo', url: 'https://www.visitamazarron.com/'},
            { label: 'Cartagena · Puerto de Culturas', url: 'https://turismo.cartagena.es/'},
            { label: 'Calasparra Turismo', url: 'https://www.turismocalasparra.es/'},
          ]},
        ],
      },
      categories: [
        { title: 'Supermercados', items: [
          'En Vera Playa, Consum y Mercadona, a menos de 3 km.',
          'En Vera, Dia, Lidl, Mercadona y otros más pequeños, así como mercados y mercadillos.',
        ]},
        { title: 'Farmacia', items: [
          'La más cercana, junto al Consum de Vera Playa.',
          'En Vera, Garrucha y Mojácar, hay varias.',
        ]},
        { title: 'Librerías', items: [
          'En Vera: Nobel.',
          'En Mojácar: Macondo.',
        ]},
        { title: 'Actividades', items: [
          'Parque acuático Aquavera: aquavera.com',
          'Paseos en barco: elcaboafondo.es · cabogataalmeria.com',
          'Buceo y snorkel: buceotortuga.com · villaricosub.com · buceomojacar.com',
          'En Mojácar: mojacarfiesta.com/actividades/',
          'Motos de agua sin titulación: aquamundo.es',
          'Karting Garrucha: kartinggarrucha.es',
          'Alquiler de bicis en Villaricos: 627 139 092',
          'Naturismo: gran oferta de playas, locales y zonas naturistas de Vera.',
          'Golf. En Vera y Mojácar tienes para elegir.',
          'Actividades de aventura: lunarcablepark.com',
        ]},
      ],
      restaurants_title: 'Nuestro TOP 10 restaurantes (a menos de 30 minutos)',
      restaurants: [
        'Riad Cabrera. Marroquí en Sierra Cabrera. Aunque es por carretera de montaña, merece la pena. €€€',
        'Juan Moreno. Sofisticado. Cocina de autor. €€€',
        'Gateway to India. Comida india. Agradable. €',
        'The Bistro. Bastante bueno. €€',
        'Lúa. Sofisticado. Mejor para cena/copa. €€€',
        'Freiduría Bar Rosado. Buenas referencias. €€',
        'Restaurante-Hostal Playa Azul (Villaricos). Excelente paella con bogavante. €€',
        'Yaho. Cocina oriental (china, japonesa) en Puerto Rey. Muy recomendable. €',
        'Pizzería La Trattoria da Marco (Garrucha). Buena pizza. €',
        'Marau Beach Club. A pie de playa. €€',
      ],
    },
    wifi: {
      title: 'Tu WiFi',
      intro: 'Conéctate sin pedir permiso, el WiFi de Hestía está abierto a sus huéspedes.',
      ssidLabel: 'Red',
      ssidValue: 'Hestía',
      passLabel: 'Contraseña',
      passValue: 'Hestiavera',
      note: 'Si la contraseña no funciona, la actualizada está en una pegatina pegada al router. El router suele estar cerca del sofá, escondido en algún hueco o al lado de la tele. Avísanos si no lo encuentras y te lo decimos.',
    },
    phones: {
      title: 'Teléfonos y datos de utilidad',
      list: [
        { label: 'Bomberos', value: '080' },
        { label: 'Emergencias', value: '112' },
        { label: 'Ambulancias', value: '061' },
        { label: 'Policía local', value: '092' },
        { label: 'Policía de Vera', value: '950 39 00 10' },
        { label: 'Policía nacional', value: '091' },
        { label: 'Guardia Civil', value: '062' },
        { label: 'Guardia costera', value: '900 202 202' },
        { label: 'Taxi', value: '950 39 21 00' },
        { label: 'Cerrajero', value: '607 800 900' },
      ],
    },
    feedback: {
      title: 'Tu salida de Hestía',
      checkoutTitle: 'Check-out',
      checkoutBody: 'La salida es siempre antes de las 11:00. Deja las llaves donde Fran te indique (caja-llaves o entrega presencial, según hayas entrado). Las toallas y sábanas las puedes dejar sobre la cama; del resto se encarga el equipo de limpieza.',
      garbageTitle: 'Basura y reciclaje',
      garbageBody: 'Por normativa municipal, los contenedores de basura y reciclaje están SIEMPRE fuera de la urbanización (no dentro). Te recomendamos bajar las bolsas al salir al día siguiente, o en cualquier viaje en coche, y tirarlas de paso. Te agradeceríamos enormemente que no las dejes en los descansillos del edificio ni dentro de Hestía: atraen bichos y el equipo de limpieza no las recoge.',
      careTitle: 'Hasta el último minuto',
      careBody: 'El día de la salida seguimos pendientes de ti: si surge cualquier duda o necesitas ayuda o instrucciones para el check-out, escríbenos y te respondemos.',
      subtitle: 'Ayúdanos a mejorar',
      paras: [
        'Al valorarnos, ten en cuenta lo que depende de nosotros: que Hestía esté impecable, que todo funcione y que te sientas bien atendido. Que algo se rompa o falle alguna vez no está al 100% en nuestra mano, pero intentar solucionarlo y ayudarte sí lo está siempre.',
        'Tu experiencia importa más que ninguna palabra que podamos escribir aquí. Si algo no ha estado a la altura, dínoslo antes de irte y lo solucionamos.',
        'Al terminar tu estancia te pediremos que nos evalúes: si te gustó tu Hestía, una reseña honesta en Booking, Airbnb o Google Maps nos ayuda muchísimo a seguir mejorando.',
        'Nos encantaría que volvieras, y que nos recomendaras a quien quieras: creemos en el boca a boca más que en cualquier otra forma de publicidad.',
      ],
    },
  },
  en: {
    pretrip: {
      title: 'Before you pack',
      intro: 'Vera Playa is not a city and not a nightlife destination: it is a quiet coastal village in the Levante of Almería. Before you come, these lines help you know exactly what you will find, so your stay starts well from day one.',
      items: [
        { icon: '🏘', t: 'A village, not a city',
          d: 'Vera Playa is a coastal development of villas and apartments, with supermarkets, restaurants and beaches within walking distance, but without a city atmosphere. Nightlife is low-key: more beach bar than nightclub.' },
        { icon: '🚗', t: 'You will need a car',
          d: 'Public transport is limited. To explore the area (towns, coves, trails) and reach many supermarkets or restaurants, a car is almost essential. Car hire and airport details are in the Your journey to Hestía begins chapter.' },
        { icon: '☀', t: 'Humid coastal heat, desert landscape',
          d: 'Right on the coast, by the sea, the climate is humid: plenty of sun, humid heat in summer, mild winters. The province itself is among the driest in Europe, and the inland landscape shows it: ravines, badlands and ochre tones far from the green most people picture for a coastal holiday, the same backdrop that made the spaghetti westerns filmed in the nearby Tabernas desert famous, continental Europe\'s only desert. It is a beautiful, picturesque landscape, but an unconventional one: better to know that before you arrive than be surprised once you do. More detail, month by month, in the Surroundings chapter.' },
        { icon: '🍹', t: 'There is a scene, especially in summer',
          d: 'Vera Playa does have leisure and nightlife, especially in high season. If you want more of a scene, Garrucha, Mojácar and Vera village are a short drive away, and Almería or Murcia a little further. What the area really stands out for is great food and the beaches nearby: more detail in the Tastes and Sea & beaches chapters.' },
        { icon: '📍', t: 'Exactly where it is',
          d: 'All three Hestías are in Vera Playa (Almería), less than 2 km apart. The nearest airport is Almería, about an hour by car; four more are within a reasonable range. Full details in the Your journey to Hestía begins chapter.' },
      ],
    },
    tiempo: {
      title: 'The weather that awaits you',
    },
    expectativas: {
      title: 'What you can expect from Hestía',
      paras: [
        'We take responsibility for Hestía being spotless, everything working and you being well looked after during your stay. What happens outside the apartment (the weather, the mood of the area, what there is to do, how busy the beaches are) is not up to us. If this description matches what you are after, you will love it here. If you had something else in mind, better to know now than on arrival.',
        'Please bear in mind that anything can break, wear out or fail... What we guarantee is that we will stay on top of it and do everything in our hands to fix it as soon as possible.',
        'We would like you to rate us on all of this, not on anything you already know in advance is not part of the property, or is not up to us or the services we can offer. But we will always, always try to help.',
      ],
    },
    checkin: {
      title: 'Your journey to Hestía begins',
      arrivalNotice: {
        title: 'Essential: tell us days ahead when you will arrive',
        body: 'Your arrival is self check-in by default and you can come in from 15:00, also after 19:00. In-person arrival is only possible between 15:00 and 19:00 and if we agree it beforehand: tell Fran in advance. We need your approximate arrival time days ahead, so we can have the apartment ready for that time, and your arrival time as exact as possible on the day itself. If you arrive on your own, it does not matter if you run late, but we like to keep an eye out for you so we know when you arrive, call you and give you all the information and support you need. If your arrival is in person and we do not know your exact time, we cannot guarantee that you will not have to wait. That is why it is essential that you stay in touch with Fran on the day of your arrival.',
        contacts: 'Fran: +34 654 138 251',
      },
      intro: 'You are covered: Fran will message you a few days before your arrival to settle the time and share the specifics. However you travel: by plane, bus or car, we send you exact directions to drive right to the front door and we are with you every step of the way until you are in. Nothing to worry about, just let Fran know what time you arrive.',
      beforeTitle: 'Before you arrive',
      beforeIntro: 'The sooner we talk, the easier we make it. With these details sorted, you arrive without a thing to think about.',
      beforeItems: [
        'Tell us your approximate arrival time days ahead, so we have the apartment ready for that time, and stay in touch with Fran on the day of your arrival with your time as exact as possible: Fran writes to you a few days before to settle the details.',
        'Let us know how you are coming (plane, bus, train or car) and we send you the exact directions to the door.',
        'Travelling with a pet, a baby or need something specific? Ask in advance and we leave it ready.',
        'Your arrival is self check-in by default: you come in at your own pace from 15:00, also after 19:00. If you need to be greeted in person, that is only possible between 15:00 and 19:00: tell Fran in advance.',
      ],
      packLightTitle: 'Travel light: ask us before you pack',
      packLightBody: 'Many things are already in your Hestía: hairdryer, iron and board, kitchenware, towels (for indoor use only, not for the pool or beach), bed linen and wifi. Cot or high chair, on request. Tell us what you need and we confirm what is there, so you do not carry what is already waiting for you at home.',
      airportsTitle: 'Nearest airports',
      airportsIntro: 'Vera Playa has five airports within reasonable range. Which one is best depends on your flight options and how much road you want to drive. Approximate driving times via AP-7 / A-7:',
      airports: [
        { name: 'Almería',         code: 'LEI', km: 95,  time: '1 h',       notes: 'The closest. Flights mostly Madrid, Barcelona, UK and central Europe. Short runway.' },
        { name: 'Murcia · Corvera',code: 'RMU', km: 130, time: '1 h 25',    notes: 'Murcia (replaced San Javier in 2019). Lots of UK connections (TUI, Ryanair).' },
        { name: 'Alicante · Elche',code: 'ALC', km: 175, time: '1 h 50',    notes: 'Best-connected on the Mediterranean: 100+ destinations. If no Almería flight, usually the best alternative.' },
        { name: 'Granada · F. García Lorca', code: 'GRX', km: 215, time: '2 h 30', notes: 'Worth it if you combine with visiting Granada (Alhambra). Few international connections.' },
        { name: 'Málaga · Costa del Sol',   code: 'AGP', km: 295, time: '3 h 15', notes: 'Best-connected in Andalusia (Lufthansa, KLM, long-haul). Only worth it if others do not fit your schedule.' },
      ],
      airportsTip: 'Rental car: most practical from any of the five. If you land in Almería without a car, there is an ALSA bus Almería → Vera (~2 h with stops) or taxi/VTC (~€80). Ask us beforehand and we will help you plan based on your case.',
      stationsTitle: 'Bus and train stations',
      stationsIntro: 'If you arrive by public transport, these are the real options. Vera bus station is a 5-10 min taxi from Hestía; the train requires a transfer at Almería city or Murcia.',
      stations: [
        { type: 'BUS', name: 'Vera bus station',         km: 4,   time: '5-10 min', notes: 'Ctra. de Águilas, s/n · ALSA. Routes to Almería, Murcia, Cuevas del Almanzora, Mojácar and Águilas. Tel. +34 950 39 09 25.' },
        { type: 'BUS', name: 'Almería bus station',      km: 95,  time: '1 h',      notes: 'Almería Intermodal Station (Plaza de la Estación). ALSA and local operators. Connects with LEI airport via line 30 (Surbus).' },
        { type: 'BUS', name: 'Murcia bus station',       km: 145, time: '1 h 30',   notes: 'Plaza de la Industria. ALSA with connections along the Levante coast and to RMU airport.' },
        { type: 'TRN', name: 'Almería train station',    km: 95,  time: '1 h',      notes: 'Intermodal Station (shared with the bus terminal). Cercanías and medium-distance services to Granada, Seville and Madrid (overnight Talgo). No AVE service yet.' },
        { type: 'TRN', name: 'Murcia · Carmen train station', km: 145, time: '1 h 30', notes: 'AVE Murcia ↔ Madrid (under construction since 2022; the Murcia-Almería leg is in progress). Combine with Renfe Cercanías to RMU airport.' },
      ],
      stationsAveTitle: 'Did you know? · The future Vera-Almanzora AVE station',
      stationsAve: 'Adif Alta Velocidad is building an AVE high-speed station south of Vera, as part of the Murcia-Almería Mediterranean corridor. Once in service (expected to open in 2028), Vera will be less than an hour from Murcia and connected via high-speed rail to Madrid and the entire Mediterranean corridor. We are a 5-10 min drive away.',
      carTitle: 'And of course, by car · door-to-door',
      carText: 'If you drive, you arrive straight at Hestía\'s door. We send you the best route from your starting point, the gated-community access code and the exact covered garage spot. Nothing left to chance.',
      carAccompany: 'However you arrive, we are with you from the moment you confirm your booking: WhatsApp, call or email, in your language, until you are inside and comfortable. And throughout the whole stay.',
      modalitiesTitle: 'Two check-in options',
      modalities: [
        { tag: 'Self check-in', body: 'This is the default. You can come in from 15:00, also after 19:00. You arrive and let yourself in, at your own pace, with nobody having to wait for you. We send you the gate code, the lockbox access and step-by-step instructions by message. If you arrive late, it does not matter.' },
        { tag: 'In-person check-in', body: 'Only between 15:00 and 19:00, and if we agree it beforehand: tell Fran in advance. Someone from our team greets you, shows you around and answers anything on the spot. Free. We need your exact arrival time to plan it.' },
      ],
      garageTitle: 'Garage spot',
      garageIntro: 'Every apartment comes with an included garage spot in the Pueblo Salinas complex. The spot assigned to your Hestía is:',
      garageNote: 'Confirm with Fran before arrival: some weeks the spot rotates for maintenance.',
    },
    welcome: {
      title: 'Thank you for your booking',
      paras: [
        'If you\'re reading this, your booking is more than confirmed, and we couldn\'t be more thrilled to have you with us.',
        'Hestía is not luxury. It is not a standard holiday rental either. It is our home, and over the coming days we want it to be yours too. That is why we have put care into every detail of this place: because it is exactly what we like to find when we travel ourselves.',
        'Whether you\'re still planning the trip, living your days here, or back home with a half-unpacked suitcase: anything in our hands, before, during or after your stay, we\'ll do it. No hesitation. That\'s what we\'re here for.',
        'Now rest, relax, and settle into your home away from home.',
      ],
      sign: 'With love,',
      signer: 'Fran & Alex',
    },
    equipo: {
      title: 'The Hestía team',
      intro: 'Who is behind your stay, and what each of us does.',
      members: [
        { name: 'Alex', role: 'Your booking', body: 'Handles your booking and everything related to it: dates, payment, contract and any change before you arrive.' },
        { name: 'Fran', role: 'Your stay', body: 'Handles your stay once confirmed: any hiccup, recommendation or need, from before you arrive so everything is ready.' },
      ],
      pdNote: 'If you would like the full story: where the name comes from, why we started this project, what we look for when we travel ourselves, we tell it in detail on the website:',
      pdLinkLabel: 'Why we created Hestía',
      pdLinkHref: 'https://www.hestiayourhome.com/nosotros.html#por-que-hestia',
    },
    registro: {
      title: 'Traveller registration',
      intro: 'The Guardia Civil requires registering everyone who stays overnight (RD 933/2021), with no exceptions: it is mandatory for every guest, not only the person who booked. It takes a couple of minutes and you can do it before arrival, so check-in is quicker.',
      cta: 'Fill in my details',
    },
    name: null,
    why: null,
    cleaning: {
      title: 'Cleaning protocol',
      intro: 'You can rest easy. Our cleaning protocols guarantee the disinfection and hygiene of every surface and all home textiles.',
      note: 'Some cushions you may have seen on our website might be missing: they will be in quarantine or deep cleaning.',
      recs: [
        'Please take care of Hestía\'s textiles and furniture.',
        'Ask us if you want optional cleaning or extra textile services.',
        'Use towels only inside Hestía.',
      ],
    },
    rules: window.HESTIA_RULES.en,
    pets: {
      title: 'Travelling with a pet',
      intro: 'Pets are welcome at all three Hestías: we never ban them or charge unfair fees for bringing one. We just ask you to tell us beforehand, so we can have everything ready.',
      items: [
        { icon: '📝', t: 'Tell us before you arrive, or when booking',
          d: 'Pets are only allowed if you ask us explicitly and we approve it. Message us on WhatsApp with the type of pet, size and how many are coming.' },
        { icon: '💶', t: window.petSuppLabel('en') ? `Supplement: ${window.petSuppLabel('en')}` : 'Pet supplement',
          d: `Once it reaches the cap it does not go up further.${_petLsMonth != null ? ` For long stays, a flat €${_petLsMonth}/month.` : ''}` },
        { icon: '🧹', t: 'Keep them leashed in shared areas',
          d: 'In gardens, corridors, the lift and other shared areas, pets must not be left off the leash. Clean up after them, and for any damage, responsibility lies with the guest (see Hestía house rules).' },
        { icon: '🐕', t: 'Dog-friendly beaches nearby',
          d: 'Cala de Mijo and Cañada del Negro, a short drive away. More detail in the Sea & beaches chapter.' },
        { icon: '🏥', t: 'Vets, boarding and pet shops',
          d: 'Including 24h emergency vets, dog boarding and pet food & supply shops. The full list, with address and rating, is in the Health chapter.' },
        { icon: '📜', t: 'Official pet-travel requirements',
          d: 'If you are coming from outside Spain: a microchip, an EU pet passport and an up-to-date rabies vaccination are mandatory. Official guide from Spain\'s Ministry of Agriculture, Fisheries and Food.',
          href: 'https://www.mapa.gob.es/en/ganaderia/temas/comercio-exterior-ganadero/desplazamiento-animales-compania/viajar-perros-gatos-hurones' },
      ],
    },
    surroundings: {
      title: 'Surroundings and recommendations',
      intro: 'A complete catalogue of recommendations for the area around Hestía would be endless. To start exploring, we suggest these sources:',
      disclaimer_title: 'About what you are about to read',
      disclaimer: [
        'All distances and drive times are approximate and measured from the Vera Playa complex as a common reference for the three Hestías (which sit within 2 km of each other). Check the exact route on Google Maps before heading out, especially in summer when traffic builds up.',
        'Opening hours for bars, restaurants and shops change with the season and may be altered without notice: when in doubt, phone ahead or check their website.',
        'Star ratings and "best" picks are personal recommendations and depend on the moment: a place that shines in May can be saturated in August, an impeccable beach shack in season may close in winter, and crowd or weather change the experience. Take this as a starting guide, not gospel.',
      ],
      sources: [
        'Just ask us. We are happy to help based on our experience and that of guests like you. A small sample below…',
      ],
      sites: {
        title: 'Tourist information websites',
        groups: [
          { title: 'Vera and Levante Almeriense villages', links: [
            { label: 'Vera Tourism', url: 'https://www.vera.es/turismo/'},
            { label: 'Vera Town Hall', url: 'https://www.vera.es/' },
            { label: 'Mojácar Tourism', url: 'https://mojacar.es/turismo/' },
            { label: 'Garrucha Tourism', url: 'https://www.garrucha.es/' },
            { label: 'Cuevas del Almanzora Tourism', url: 'https://turismo.cuevasdelalmanzora.es/'},
            { label: 'Pulpí Tourism (Geode)', url: 'https://www.geodapulpi.es/'},
            { label: 'Carboneras Tourism', url: 'https://www.turismocarboneras.es/'},
          ]},
          { title: 'Almería city and province', links: [
            { label: 'Almería Province · tourism', url: 'https://www.turismodealmeria.org/' },
            { label: 'Almería City · tourism', url: 'https://www.turismodealmeria.org/'},
            { label: 'Cabo de Gata · Níjar', url: 'https://www.cabogataalmeria.com/' },
            { label: 'Andalusia · tourism', url: 'https://www.andalucia.org/' },
            { label: 'Cabo de Gata Geopark', url: 'https://www.cabogataalmeria.com/informacion-parque-natural/'},
            { label: 'Gourmet Almería · food', url: 'https://gourmetalmeria.com/' },
            { label: 'TripAdvisor Almería', url: 'https://www.tripadvisor.com/Tourism-g315912-Province_of_Almeria_Andalucia-Vacations.html' },
          ]},
          { title: 'Western Murcia (Lorca, Águilas, Mazarrón)', links: [
            { label: 'Region of Murcia · tourism', url: 'https://www.murciaturistica.es/' },
            { label: 'Lorca Tourism', url: 'https://www.lorcaturismo.es/' },
            { label: 'Águilas Tourism', url: 'https://www.aguilas.es/turismo' },
            { label: 'Mazarrón Tourism', url: 'https://www.visitamazarron.com/'},
            { label: 'Cartagena · Port of Cultures', url: 'https://turismo.cartagena.es/'},
            { label: 'Calasparra Tourism', url: 'https://www.turismocalasparra.es/'},
          ]},
        ],
      },
      categories: [
        { title: 'Supermarkets', items: [
          'Vera Playa: Consum and Mercadona, less than 3 km away.',
          'Vera: Dia, Lidl, Mercadona and smaller shops, plus markets and street markets.',
        ]},
        { title: 'Pharmacy', items: [
          'The closest is next to Consum in Vera Playa.',
          'Several in Vera, Garrucha and Mojácar.',
        ]},
        { title: 'Bookshops', items: [
          'In Vera: Nobel.',
          'In Mojácar: Macondo.',
        ]},
        { title: 'Activities', items: [
          'Aquavera water park: aquavera.com',
          'Boat trips: elcaboafondo.es · cabogataalmeria.com',
          'Diving and snorkelling: buceotortuga.com · villaricosub.com · buceomojacar.com',
          'In Mojácar: mojacarfiesta.com/actividades/',
          'Jet skis (no licence): aquamundo.es',
          'Karting Garrucha: kartinggarrucha.es',
          'Bike rental in Villaricos: 627 139 092',
          'Nudism: many beaches, venues and naturist areas in Vera.',
          'Golf, choices in Vera and Mojácar.',
          'Adventure activities: lunarcablepark.com',
        ]},
      ],
      restaurants_title: 'Our TOP 10 restaurants (less than 30 min)',
      restaurants: [
        'Riad Cabrera. Moroccan, in Sierra Cabrera. The mountain road is worth it. €€€',
        'Juan Moreno. Sophisticated signature cuisine. €€€',
        'Gateway to India. Indian food. Pleasant. €',
        'The Bistro. Quite good. €€',
        'Lúa. Sophisticated. Better for dinner / drinks. €€€',
        'Freiduría Bar Rosado. Good references. €€',
        'Restaurante-Hostal Playa Azul (Villaricos). Excellent lobster paella. €€',
        'Yaho. Asian (Chinese, Japanese) in Puerto Rey. Highly recommended. €',
        'Pizzería La Trattoria da Marco (Garrucha). Good pizza. €',
        'Marau Beach Club. On the beach. €€',
      ],
    },
    wifi: {
      title: 'Your WiFi',
      intro: 'Connect without asking, Hestía\'s WiFi is open to its guests.',
      ssidLabel: 'Network',
      ssidValue: 'Hestía',
      passLabel: 'Password',
      passValue: 'Hestiavera',
      note: 'If the password does not work, the current one is on a sticker attached to the router. The router is usually near the sofa, tucked into a nook, or next to the TV. Let us know if you cannot find it and we will tell you where.',
    },
    phones: {
      title: 'Useful data and phone numbers',
      list: [
        { label: 'Firefighters', value: '080' },
        { label: 'Emergencies', value: '112' },
        { label: 'Ambulance', value: '061' },
        { label: 'Local police', value: '092' },
        { label: 'Local police Vera', value: '950 39 00 10' },
        { label: 'National police', value: '091' },
        { label: 'Civil Guard', value: '062' },
        { label: 'Coast Guard', value: '900 202 202' },
        { label: 'Taxi', value: '950 39 21 00' },
        { label: 'Locksmith', value: '607 800 900' },
      ],
    },
    feedback: {
      title: 'Your departure from Hestía',
      checkoutTitle: 'Check-out',
      checkoutBody: 'Check-out is always before 11:00. Leave the keys wherever Fran tells you (lockbox or in-person, depending on how you arrived). Towels and sheets can go on the bed; the cleaning team handles the rest.',
      garbageTitle: 'Rubbish & recycling',
      garbageBody: 'By local regulation, rubbish and recycling bins are ALWAYS outside the complex (never inside). We recommend dropping off bin bags on your way out the next day, or on any car trip. We would really appreciate it if you do not leave them on the building landings or inside Hestía: they attract pests and the cleaning team will not collect them.',
      careTitle: 'Right up to the last minute',
      careBody: 'On the day you leave we are still here for you: if anything comes up or you need help or instructions for check-out, message us and we will get back to you.',
      subtitle: 'Help us improve',
      paras: [
        'When you rate us, judge us on what is actually in our hands: Hestía being spotless, everything working, and you feeling well looked after. Something breaking or going wrong now and then is not 100% avoidable, but trying to fix it and help you always is.',
        'Your experience matters more than anything we can write here. If something isn\'t up to scratch, tell us before you leave and we\'ll fix it.',
        'At the end of your stay we will ask you to rate us: and if you loved your Hestía, an honest review on Booking, Airbnb or Google Maps really helps us keep improving.',
        'We would love for you to come back, and to recommend us to the people you care about: we believe in word of mouth more than any other kind of advertising.',
      ],
    },
  },
};

// Contenido específico por Hestía (extraído de los PDFs originales)
const GUIDE_BY_APT = {
  // Hestía Vera Mar
  vm: {
    pdf: 'downloads/Hestia-Mar-Guia.pdf',
    garageSpot: '160',
    selfCheckinVideo: 'https://www.hestiayourhome.com/assets/llegada-autonoma-mar.mp4',
    es: {
      cover_tagline: 'El campo de olivos llega al mar. Donde el descanso encuentra su raíz.',
      rooms: [
        { id: 'salon', title: 'Tu salón', body: 'Tu sofá-cama y tu televisión plana son el rincón perfecto para una tarde de sofá. No es lo principal de la estancia, pero SkyShowtime, HBO Max, Prime Video y Disney+ están siempre activas, además de apps gratuitas. La temperatura la controlas tú con el cuadro del aire acondicionado centralizado.', recs: [
          'No dejes el aire acondicionado encendido con las puertas abiertas o cuando no estés en Hestía.',
          'Echa un vistazo a las Normas de uso de Hestía, junto a la puerta de entrada.',
          'Amolda a tu gusto el color y tonalidad de la lámpara de mesa con el mando junto al cuadro del A/C.',
          'Dispones de extintor en el pasillo exterior a Hestía.',
        ]},
        { id: 'cocina', title: 'Tu cocina', body: 'Tu cocina tiene todo lo que necesitas para sentirte como en casa: mobiliario de calidad, electrodomésticos de alta gama y un set completo de pequeños electrodomésticos y detalles.', recs: [
          'Los libros de instrucciones de los electrodomésticos se encuentran en los cajones bajo la vitrocerámica.',
          'Evita el ciclo económico en lavadora y lavavajillas. Si bien ahorra agua, la duración es excesiva.',
          'El agua es potable, aunque quizás prefieras agua embotellada.',
        ]},
        { id: 'dormitorios', title: 'Tus dormitorios', body: 'Tu dormitorio principal mira al mar y tiene sábanas suaves y rellenos nórdicos de plumas o sintéticos. Colchones de alta calidad y almohadas de diferentes durezas. En el armario te espera la sombrilla de playa.', recs: [
          'Las cremas bronceadoras pueden estropear sábanas, toallas y tapicerías.',
          'Cuidado con el aire acondicionado por la noche y las corrientes de aire.',
          'Ponte el despertador un día no muy nublado para ver el amanecer.',
        ]},
        { id: 'banos', title: 'Tus baños', body: 'Tus dos baños: uno con columna de hidroterapia y espejo de cromoterapia, y otro con ducha. Productos básicos para tus primeros días: aromas, velas, secador, botiquín y más.', recs: [
          'Haz un uso prudente y responsable del agua. El agua es vida.',
          'Las toallas del baño no son para la playa ni para la piscina.',
          'Cuidado con las cremas y maquillaje. Estropean los textiles del hogar.',
          'Usa la cromoterapia del espejo para crear ambiente: relajante de noche, vibrante por la mañana.',
        ]},
        { id: 'terraza', title: 'Tu terraza', body: 'Tu terraza tiene dos ambientes para cada momento de las vacaciones: desayunar al sol de día, cenar al fresco al volver de la playa.', recs: [
          'Disfruta de la tranquilidad y permite que tus vecinos también la disfruten.',
          'Mientras estés en la terraza apaga o reduce el A/C.',
          'Recoge el toldo y los cojines cuando sople aire, llueva o vayas a salir.',
          'Usa velas para crear el ambiente perfecto.',
        ]},
        { id: 'urbanizacion', title: 'Tu urbanización', body: 'Tu urbanización es textil. Tu plaza subterránea es la nº 160, en la planta -2. También dispones de zona de parking exterior y portal de acceso peatonal (nº 14, 1.A) en planta 0. En la planta -2 tienes además piscina y jacuzzi, con un atajo peatonal de salida hacia la playa y zonas verdes.', recs: [
          'Para ir a la piscina o playa baja en el ascensor a la planta -2, atraviesa el parking y baja hasta la planta a nivel del suelo del bloque de enfrente. Allí encontrarás la zona de aguas.',
          'Junto a la piscina tienes un atajo para ir y volver de la playa.',
          'Respeta las zonas comunes y las normas de la urbanización.',
          'Respeta a los vecinos.',
          'No utilices en la piscina las toallas de casa.',
        ]},
      ],
      wifi: { ssidValue: 'Acaciopohone_1DAC', passValue: 'pEF7jRCE' },
      checkin: { garageIntro: 'Tu plaza de garaje en Hestía Mar es:' },
    },
    en: {
      cover_tagline: 'Where the olive grove meets the sea. Rest, with its roots in place.',
      rooms: [
        { id: 'salon', title: 'Your living room', body: 'Your sofa-bed and flat-screen TV are the perfect spot for a lazy afternoon. It is not the point of the stay, but SkyShowtime, HBO Max, Prime Video and Disney+ are always active, plus free apps. You control the temperature with the centralised A/C panel.', recs: [
          'Do not leave the air conditioner running with doors open or while you are away from Hestía.',
          'Take a look at Hestía\'s usage guidelines, next to the entrance door.',
          'Adjust colour and tonality of the table lamp with the remote next to the A/C panel.',
          'A fire extinguisher is in the corridor outside Hestía.',
        ]},
        { id: 'cocina', title: 'Your kitchen', body: 'Your kitchen has everything you need to feel at home: quality furniture, premium appliances and a full set of small appliances and details.', recs: [
          'Appliance manuals are in the drawers under the hob.',
          'Avoid the eco cycle on the washer and dishwasher, water-saving but excessively long.',
          'Tap water is drinkable, but you may prefer bottled.',
        ]},
        { id: 'dormitorios', title: 'Your bedrooms', body: 'Your master bedroom faces the sea and has soft sheets and feather or synthetic duvets. Quality mattresses and pillows of different firmness. Your beach umbrella waits in the closet.', recs: [
          'Tanning creams can ruin sheets, towels and upholstery.',
          'Watch out for night-time A/C and drafts.',
          'Set the alarm one clear morning to catch the sunrise.',
        ]},
        { id: 'banos', title: 'Your bathrooms', body: 'Your two bathrooms: one with a hydrotherapy column and chromotherapy mirror, the other with a shower. Basic products for your first days: scents, candles, hairdryer, first-aid kit and more.', recs: [
          'Use water responsibly. Water is life.',
          'Bathroom towels are not for the beach or the pool.',
          'Be careful with creams and make-up, they damage textiles.',
          'Use the chromotherapy mirror to set the mood: relaxing at night, vibrant in the morning.',
        ]},
        { id: 'terraza', title: 'Your terrace', body: 'Your terrace has two set-ups for every moment of your holiday: breakfast in the sun by day, dinner outside after the beach.', recs: [
          'Enjoy the quiet, and let your neighbours enjoy it too.',
          'Turn off or reduce the A/C while you are on the terrace.',
          'Roll up the awning and put away cushions when it\'s windy, raining, or you go out.',
          'Use candles to create the perfect atmosphere.',
        ]},
        { id: 'urbanizacion', title: 'Your complex', body: 'Your complex is textile-only. Your underground parking space is nº 160, on floor -2. You also have outdoor parking and a pedestrian entrance (nº 14, 1.A) on ground floor. Floor -2 also has the pool and jacuzzi, with a pedestrian shortcut out to the beach and green areas.', recs: [
          'To reach the pool or beach: take the elevator down to floor -2, cross the car park, then go down to the ground level of the block opposite. Pool area is in the middle of the complex.',
          'Next to the pool you have a shortcut to and from the beach.',
          'Respect the common areas and the complex rules.',
          'Respect the neighbours.',
          'Do not take house towels to the pool.',
        ]},
      ],
      wifi: { ssidValue: 'Acaciopohone_1DAC', passValue: 'pEF7jRCE' },
      checkin: { garageIntro: 'Your garage spot at Hestía Mar is:' },
    },
  },

  // Hestía Vera Thalassa
  vt: {
    pdf: 'downloads/Hestia-Thalassa-Guia.pdf',
    garageSpot: '163',
    selfCheckinVideo: 'https://www.hestiayourhome.com/assets/llegada-autonoma-thalassa.mp4',
    es: {
      cover_tagline: 'Ático sobre el mar y el Salar de los Canos. Donde el horizonte se ensancha.',
      rooms: [
        { id: 'salon', title: 'Tu salón', body: 'Tu sofá-cama y tu televisión plana son el sitio perfecto para una sesión de cine en casa. No es lo principal de la estancia, pero SkyShowtime, HBO Max, Prime Video, Netflix, Movistar Plus y Disney+ están siempre activas, además de apps gratuitas. La temperatura la controlas tú con el cuadro del aire acondicionado centralizado.', recs: [
          'No dejes el aire acondicionado encendido con las puertas abiertas o cuando no estés en casa.',
          'Echa un vistazo a las Normas de uso de Hestía, junto a la puerta de entrada.',
          'Amolda a tu gusto el color y tonalidad de la lámpara de pie con el mando junto al cuadro del A/C.',
          'Si necesitas usar la chimenea eléctrica, que sea mientras estés en Hestía.',
        ]},
        { id: 'cocina', title: 'Tu cocina', body: 'Tu cocina tiene todo lo que necesitas para sentirte como en casa: mobiliario de calidad, electrodomésticos de alta gama y un set completo de pequeños electrodomésticos y detalles.', recs: [
          'Los libros de instrucciones de los electrodomésticos se encuentran en los cajones bajo la vitrocerámica.',
          'Evita el ciclo económico en lavadora y lavavajillas. Si bien ahorra agua, la duración es excesiva.',
          'El agua es potable, aunque quizás prefieras agua embotellada.',
        ]},
        { id: 'dormitorios', title: 'Tus dormitorios', body: 'Tu dormitorio principal mira al mar y a las palmeras de la urbanización. Colchones de alta calidad y almohadas de diferentes durezas. Sábanas suaves y rellenos nórdicos de plumas o sintéticos.', recs: [
          'Las cremas bronceadoras pueden estropear sábanas, toallas y tapicerías.',
          'Cuidado con el aire acondicionado por la noche y las corrientes de aire.',
          'Si tienes la suerte de ver un amanecer despejado desde la terraza, te recordará por qué viniste.',
        ]},
        { id: 'banos', title: 'Tus baños', body: 'Tus dos baños, uno con bañera y otro con ducha, los dos con hidromasaje y aromaterapia. Productos básicos para tus primeros días: secador, botiquín y más.', recs: [
          'Haz un uso prudente y responsable del agua. El agua es vida.',
          'Las toallas del baño no son para la playa ni para la piscina.',
          'Cuidado con las cremas y maquillaje. Estropean los textiles del hogar.',
        ]},
        { id: 'terraza', title: 'Tu terraza', body: 'Tu terraza panorámica de 18 m² mira al mar y al Salar de los Canos. El sitio del ático donde ver el día entero, del amanecer al atardecer.', recs: [
          'Disfruta de la tranquilidad y permite que tus vecinos también la disfruten.',
          'Mientras estés en la terraza apaga o reduce el A/C.',
          'Recoge el toldo y los cojines cuando sople aire, llueva o vayas a salir.',
          'Usa velas para crear el ambiente perfecto al atardecer.',
        ]},
        { id: 'urbanizacion', title: 'Tu urbanización', body: 'Tu urbanización, Al Andalus Thalassa, tiene dos piscinas exteriores (norte y sur), jardines, parques, pistas de pádel y tenis y un SPA comunitario con piscina climatizada, jacuzzi, sauna, pediluvio, gimnasio y zona de relax. El SPA está abierto en otoño, invierno y primavera; en verano solo el gimnasio. Tu plaza subterránea te espera junto a las escaleras.', recs: [
          'El SPA es comunitario y de uso por turnos, pregúntanos por la disponibilidad.',
          'Las pistas de pádel y tenis se reservan a través de la conserjería de la urbanización. Si las necesitas, pídenos el teléfono y te lo pasamos al momento.',
          'Respeta las zonas comunes y las normas de la urbanización.',
          'No utilices en la piscina las toallas de casa.',
        ]},
      ],
      checkin: {
        carText: 'Si conduces, llegas directamente a la puerta de Hestía. Te enviamos la mejor ruta según tu origen y la plaza de garaje cubierta exacta. No improvisas nada.',
        modalities: [
          { tag: 'Llegada autónoma', body: 'Es la llegada por defecto. Puedes entrar a partir de las 15:00, también después de las 19:00. Llegas y entras directamente, a tu ritmo, sin que nadie tenga que esperarte. Te pasamos por mensaje el acceso a la caja-llaves y las instrucciones paso a paso. Si llegas tarde, no pasa nada.' },
          { tag: 'Llegada presencial', body: 'Solo entre las 15:00 y las 19:00, y si lo acordamos antes: avisa a Fran con antelación. Te recibe alguien de nuestro equipo, te enseña la casa y te resuelve cualquier duda en el momento. Sin coste. Necesitamos tu hora exacta de llegada para planificarla.' },
        ],
        garageIntro: 'Tu plaza de garaje en Hestía Thalassa es:',
      },
    },
    en: {
      cover_tagline: 'Penthouse over the sea and the Salar de los Canos. Where the horizon widens.',
      rooms: [
        { id: 'salon', title: 'Your living room', body: 'Your sofa-bed and flat-screen TV are the perfect spot for a movie night in. It is not the point of the stay, but SkyShowtime, HBO Max, Prime Video, Netflix, Movistar Plus and Disney+ are always active, plus free apps. You control the temperature with the centralised A/C panel.', recs: [
          'Do not leave the A/C on with doors open or while you are away from home.',
          'Take a look at Hestía\'s usage guidelines, next to the entrance door.',
          'Adjust colour and tonality of the floor lamp with the remote next to the A/C panel.',
          'Use the electric fireplace only while you are at home.',
        ]},
        { id: 'cocina', title: 'Your kitchen', body: 'Your kitchen has everything you need to feel at home: quality furniture, premium appliances and a full set of small appliances and details.', recs: [
          'Appliance manuals are in the drawers under the hob.',
          'Avoid the eco cycle on the washer and dishwasher, water-saving but excessively long.',
          'Tap water is drinkable, but you may prefer bottled.',
        ]},
        { id: 'dormitorios', title: 'Your bedrooms', body: 'Your master bedroom looks out to the sea and the complex palm trees. Quality mattresses and pillows of different firmness. Soft sheets and feather or synthetic duvets.', recs: [
          'Tanning creams can ruin sheets, towels and upholstery.',
          'Watch out for night-time A/C and drafts.',
          'If you catch a clear sunrise from the terrace, it\'ll remind you why you came.',
        ]},
        { id: 'banos', title: 'Your bathrooms', body: 'Your two bathrooms, one with a bathtub and one with a shower, both with hydromassage and aromatherapy. Basic products for your first days: hairdryer, first-aid kit and more.', recs: [
          'Use water responsibly. Water is life.',
          'Bathroom towels are not for the beach or the pool.',
          'Be careful with creams and make-up, they damage textiles.',
        ]},
        { id: 'terraza', title: 'Your terrace', body: 'Your 18 m² panoramic terrace looks out to the sea and the Salar de los Canos. The spot in the penthouse to watch the whole day go by, sunrise to sunset.', recs: [
          'Enjoy the quiet, and let your neighbours enjoy it too.',
          'Turn off or reduce the A/C while you are on the terrace.',
          'Roll up the awning and put away cushions when it\'s windy, raining, or you go out.',
          'Use candles to create the perfect sunset atmosphere.',
        ]},
        { id: 'urbanizacion', title: 'Your complex', body: 'Your complex, Al Andalus Thalassa, has two outdoor pools (north and south), gardens, parks, padel and tennis courts and a shared SPA with heated pool, jacuzzi, sauna, footbath, gym and relaxation area. The SPA opens in autumn, winter and spring; only the gym stays open in summer. Your underground parking space is next to the stairs.', recs: [
          'The SPA is shared and works in time slots, ask us for availability.',
          'Padel and tennis courts are booked through the complex concierge desk. If you need one, ask us and we will pass you the phone number right away.',
          'Respect the common areas and the complex rules.',
          'Do not take house towels to the pool.',
        ]},
      ],
      checkin: {
        carText: 'If you drive, you arrive straight at Hestía\'s door. We send you the best route from your starting point and the exact covered garage spot. Nothing left to chance.',
        modalities: [
          { tag: 'Self check-in', body: 'This is the default. You can come in from 15:00, also after 19:00. You arrive and let yourself in, at your own pace, with nobody having to wait for you. We send you the lockbox access and step-by-step instructions by message. If you arrive late, it does not matter.' },
          { tag: 'In-person check-in', body: 'Only between 15:00 and 19:00, and if we agree it beforehand: tell Fran in advance. Someone from our team greets you, shows you around and answers anything on the spot. Free. We need your exact arrival time to plan it.' },
        ],
        garageIntro: 'Your garage spot at Hestía Thalassa is:',
      },
    },
  },

  // Hestía Vera Salinas
  vs: {
    pdf: 'downloads/Hestia-Salinas-Guia.pdf',
    garageSpot: '290',
    selfCheckinVideo: 'https://www.hestiayourhome.com/assets/llegada-autonoma-salinas.mp4',
    es: {
      cover_tagline: 'Cerca de las salinas. Donde la luz se queda más tiempo.',
      rooms: [
        { id: 'salon', title: 'Tu salón', body: 'Tu sofá-cama y tu televisión con ambilight son el rincón perfecto para una tarde de cine. No es lo principal de la estancia, pero SkyShowtime, HBO Max, Prime Video y Movistar Plus están siempre activas, además de apps gratuitas. La temperatura la controlas tú con el cuadro del aire acondicionado centralizado.', recs: [
          'No dejes el aire acondicionado encendido con las puertas abiertas o cuando no estés en Hestía.',
          'Echa un vistazo a las Normas de uso de Hestía, al final de esta misma guía.',
          'Amolda a tu gusto el color y tonalidad de la lámpara de mesa con su mando.',
        ]},
        { id: 'cocina', title: 'Tu cocina', body: 'Tu cocina tiene todo lo que necesitas para sentirte como en casa: mobiliario de calidad, electrodomésticos de alta gama y un set completo de pequeños electrodomésticos y detalles.', recs: [
          'Los libros de instrucciones de los electrodomésticos se encuentran en los cajones bajo la vitrocerámica.',
          'Si tienes prisa, evita el ciclo económico en lavadora y lavavajillas. Si bien ahorra agua, la duración es excesiva.',
          'El agua es potable, aunque quizás prefieras agua embotellada.',
        ]},
        { id: 'dormitorios', title: 'Tus dormitorios', body: 'Tus dormitorios tienen sábanas suaves y rellenos nórdicos de plumas. Colchones de alta calidad y almohadas de viscoelástica. En el armario te espera la sombrilla de playa.', recs: [
          'Las cremas bronceadoras pueden estropear sábanas, toallas y tapicerías.',
          'Cuidado con el aire acondicionado por la noche y las corrientes de aire.',
          'Ponte el despertador un día no muy nublado para ver el amanecer.',
        ]},
        { id: 'banos', title: 'Tus baños', body: 'Tus dos baños: uno con bañera de hidromasaje, otro con ducha hidromasaje. Productos básicos para tus primeros días: aromas, velas, secador, botiquín y más.', recs: [
          'Haz un uso prudente y responsable del agua. El agua es vida.',
          'Las toallas del baño no son para la playa ni para la piscina.',
          'Cuidado con las cremas y maquillaje. Estropean los textiles del hogar.',
        ]},
        { id: 'terraza', title: 'Tu terraza', body: 'Tu terraza tiene dos ambientes para cada momento de las vacaciones: mañanas tranquilas al sol y sobremesas largas cuando cae la luz.', recs: [
          'Disfruta de la tranquilidad y permite que tus vecinos también la disfruten.',
          'Mientras estés en la terraza apaga o reduce el A/C.',
          'Recoge los cojines cuando sople aire o llueva.',
          'Usa velas para crear el ambiente perfecto.',
        ]},
        { id: 'urbanizacion', title: 'Tu urbanización', body: 'Tu urbanización, Pueblo Salinas, es textil, por lo que está prohibido el nudismo. Tu plaza de garaje es la nº 290. Tienes entrada y salida controladas por código, acceso/barrera a la zona 2 (donde está Hestía), acceso peatonal desde la urbanización, piscina y pistas de pádel y tenis. Hestía Vera Salinas está en el bloque 22, planta 1, puerta 7.',
          points: [
            'Entrada y salida a la urbanización controlada por código.',
            'Acceso/barrera a la zona 2, donde está Hestía.',
            'Plaza de garaje de Hestía. Número 290.',
            'Acceso peatonal a Hestía desde la urbanización.',
            'Hestía Vera Salinas. Bloque 22, planta 1, apartamento 7.',
            'Piscina.',
            'Pistas de pádel y tenis.',
          ],
          recs: [
          'Merece la pena recorrer la urbanización: jardines, riachuelos, aves y otros pequeños animales, con el desierto alrededor. Y toda la tranquilidad de un recinto cerrado, sobre todo si vas con niños.',
          'Cuida las plantas y la limpieza de la urbanización.',
          'Respeta las zonas comunes y las normas de la urbanización.',
          'Respeta a los vecinos.',
          'Las pistas de pádel y tenis se reservan a través de la conserjería de la urbanización. Si las necesitas, pídenos el teléfono y te lo pasamos al momento.',
          'Llama a Conserjería para reservar cualquier espacio común.',
        ]},
      ],
      checkin: {
        carText: 'Si conduces, llegas directamente a la puerta de Hestía. Te enviamos la mejor ruta según tu origen y la plaza de garaje cubierta exacta. No improvisas nada.',
        modalities: [
          { tag: 'Llegada autónoma', body: 'Es la llegada por defecto. Puedes entrar a partir de las 15:00, también después de las 19:00. Llegas y entras directamente, a tu ritmo, sin que nadie tenga que esperarte. Te pasamos por mensaje el acceso a la caja-llaves y las instrucciones paso a paso. Si llegas tarde, no pasa nada.' },
          { tag: 'Llegada presencial', body: 'Solo entre las 15:00 y las 19:00, y si lo acordamos antes: avisa a Fran con antelación. Te recibe alguien de nuestro equipo, te enseña la casa y te resuelve cualquier duda en el momento. Sin coste. Necesitamos tu hora exacta de llegada para planificarla.' },
        ],
        garageIntro: 'Tu plaza de garaje en Hestía Salinas es:',
      },
    },
    en: {
      cover_tagline: 'Near the salt flats. Where light lingers longer.',
      rooms: [
        { id: 'salon', title: 'Your living room', body: 'Your sofa-bed and ambilight smart TV are the perfect spot for a movie evening. It is not the point of the stay, but SkyShowtime, HBO Max, Prime Video and Movistar Plus are always active, plus free apps. You control the temperature with the centralised air-conditioning panel.', recs: [
          'Do not leave the air conditioner running with doors open or while you are away from Hestía.',
          'Take a look at Hestía\'s usage guidelines, at the end of this guide.',
          'Adjust colour and tonality of the table lamp with its remote.',
        ]},
        { id: 'cocina', title: 'Your kitchen', body: 'Your kitchen has everything you need to feel at home: quality furniture, premium appliances and a full set of small appliances and details.', recs: [
          'Appliance manuals are in the drawers under the hob.',
          'In a hurry? Avoid the eco cycle on washer and dishwasher, water-saving but excessively long.',
          'Tap water is drinkable, but you may prefer bottled.',
        ]},
        { id: 'dormitorios', title: 'Your bedrooms', body: 'Your bedrooms have soft sheets and feather duvets. Quality mattresses and memory-foam pillows. Your beach umbrella waits in the closet.', recs: [
          'Tanning creams can ruin sheets, towels and upholstery.',
          'Watch out for night-time A/C and drafts.',
          'Set the alarm one clear morning to see the sunrise.',
        ]},
        { id: 'banos', title: 'Your bathrooms', body: 'Your two bathrooms: one with a hydromassage bathtub, the other with a hydromassage shower. Basic products for your first days: scents, candles, hairdryer, first-aid kit and more.', recs: [
          'Use water responsibly. Water is life.',
          'Bathroom towels are not for the beach or the pool.',
          'Be careful with creams and make-up, they damage textiles.',
        ]},
        { id: 'terraza', title: 'Your terrace', body: 'Your terrace has two set-ups for every moment of your holiday: quiet mornings in the sun and long after-dinner evenings as the light fades.', recs: [
          'Enjoy the quiet, and let your neighbours enjoy it too.',
          'Turn off or reduce the A/C while you are on the terrace.',
          'Put away cushions when it\'s windy or raining.',
          'Use candles to create the perfect atmosphere.',
        ]},
        { id: 'urbanizacion', title: 'Your complex', body: 'Your complex, Pueblo Salinas, is textile-only, so nudism is not permitted. Your garage space is nº 290. Code-controlled entrance, barrier to zone 2 (where Hestía is), pedestrian access from the complex, swimming pool and padel and tennis courts. Hestía Vera Salinas is at block 22, floor 1, unit 7.',
          points: [
            'Entrance and exit to the complex controlled by code.',
            'Access/barrier to zone 2, where Hestía is.',
            'Hestía parking space. Number 290.',
            'Pedestrian access to Hestía from the complex.',
            'Hestía Vera Salinas. Block 22, floor 1, apartment 7.',
            'Swimming pool.',
            'Padel and tennis courts.',
          ],
          recs: [
          'The complex is worth exploring: gardens, streams, birds and small animals, with the desert all around. And all the calm of a gated community, especially if you come with children.',
          'Take care of the plants and the cleanliness of the complex.',
          'Respect the common areas and the complex rules.',
          'Respect the neighbours.',
          'Padel and tennis courts are booked through the complex concierge desk. If you need one, ask us and we will pass you the phone number right away.',
          'Call the concierge to reserve any common space.',
        ]},
      ],
      checkin: {
        carText: 'If you drive, you arrive straight at Hestía\'s door. We send you the best route from your starting point and the exact covered garage spot. Nothing left to chance.',
        modalities: [
          { tag: 'Self check-in', body: 'This is the default. You can come in from 15:00, also after 19:00. You arrive and let yourself in, at your own pace, with nobody having to wait for you. We send you the lockbox access and step-by-step instructions by message. If you arrive late, it does not matter.' },
          { tag: 'In-person check-in', body: 'Only between 15:00 and 19:00, and if we agree it beforehand: tell Fran in advance. Someone from our team greets you, shows you around and answers anything on the spot. Free. We need your exact arrival time to plan it.' },
        ],
        garageIntro: 'Your garage spot at Hestía Salinas is:',
      },
    },
  },
};

// Hex colors for Leaflet markers (CSS vars don't resolve in SVG/canvas context)
const GUIDE_MAP_COLORS = {
  home:         { fill: '#2A0F2E', border: '#3AAABB' },
  restaurant:   { fill: '#B86A3C', border: '#8A4A24' },
  michelin:     { fill: '#D4A84A', border: '#7A5E1A' },
  celiac:       { fill: '#D08B5A', border: '#B86A3C' },
  bar:          { fill: '#D4A84A', border: '#7A5E1A' },
  beach:        { fill: '#3AAABB', border: '#2A8E9E' },
  'beach-dog':  { fill: '#0B7D5E', border: '#075A43' },
  'beach-nude': { fill: '#9B7FDB', border: '#7060A8' },
  'beach-srvc': { fill: '#4ABBD4', border: '#2A8E9E' },
  'beach-hard': { fill: '#A070D0', border: '#7B50B0' },
  super:        { fill: '#3CC596', border: '#075A43' },
  fish:         { fill: '#176E80', border: '#0A4A55' },
  pharmacy:     { fill: '#C49A3A', border: '#8A6A1A' },
  health:       { fill: '#B8246E', border: '#8A1A50' },
  vet:          { fill: '#0B7D5E', border: '#075A43' },
  physio:       { fill: '#A070D0', border: '#7B50B0' },
  'pet-board':  { fill: '#D08B5A', border: '#B86A3C' },
  'pet-shop':   { fill: '#E8C476', border: '#7A5E1A' },
  gem:          { fill: '#3AAABB', border: '#2A8E9E' },
  water:        { fill: '#4ABBD4', border: '#2A8E9E' },
  adventure:    { fill: '#B8246E', border: '#8A1A50' },
  trek:         { fill: '#3CC596', border: '#075A43' },
  leisure:      { fill: '#E8C476', border: '#C49A3A' },
  bodega:       { fill: '#3D1A35', border: '#2A0F2E' },
  town:         { fill: '#8A4A24', border: '#6A2A04' },
  bookshop:     { fill: '#8B7A6A', border: '#6B5A4A' },
  abasto:       { fill: '#8A4A24', border: '#6A2A04' },
  market:       { fill: '#7A5E1A', border: '#5A3E0A' },
  fuel:         { fill: '#4E2446', border: '#2A0F2E' },
  'ev-charge':  { fill: '#1A6060', border: '#0A4040' },
  coworking:    { fill: '#8A4A24', border: '#6A2A04' },
  laundry:      { fill: '#D08B5A', border: '#B86A3C' },
  atm:          { fill: '#7A5E1A', border: '#5A3E0A' },
};

// Icono de marca como string SVG (los popups de Leaflet se renderizan fuera de React).
// Referencia el sprite #hi-… ya montado en el DOM; hereda color del contenedor.
function hiSvg(name, size) {
  if (!name) return '';
  return `<svg class="hi" width="${size}" height="${size}" aria-hidden="true" style="vertical-align:-2px"><use href="#hi-${name}"/></svg>`;
}

function buildGuidePopup(p, col, ci, section, lang) {
  if (p.cat === 'home') {
    return `<div class="hgp"><div class="hgp-home">${hiSvg(ci.hi, 15)} ${p.name}</div></div>`;
  }
  const catLabel = ci[lang] || ci.es || '';
  const sLink = section ? `#ag-${section}` : '#ag-lugares';
  const sLabel = lang === 'es' ? 'Ver en la guía' : 'See in guide';
  const sd = p.desc ? (p.desc.length > 90 ? p.desc.slice(0, 90) + '…' : p.desc) : '';
  return `<div class="hgp">`
    + `<div class="hgp-tag" style="background:${col.fill}">${hiSvg(ci.hi, 12)} ${catLabel}</div>`
    + `<strong class="hgp-name">${p.name}</strong>`
    + (sd ? `<span class="hgp-desc">${sd}</span>` : '')
    + `<a href="${sLink}" class="hgp-link" style="color:${col.fill}">${sLabel} →</a>`
    + `</div>`;
}

// ================================================================
// GuideMap — mapa Leaflet interactivo con todos los lugares de la guía.
// Leaflet 1.9.4 + OpenStreetMap. Sin API key, carga dinámica.
// ================================================================
const GuideMap = ({ lang, apt }) => {
  const mapRef = React.useRef(null);
  const mapInst = React.useRef(null);
  const [leafletOk, setLeafletOk] = React.useState(!!(window.L));
  const aptSlug = apt ? apt.slug : null;

  React.useEffect(() => {
    if (window.L) { setLeafletOk(true); return; }
    const lnk = document.createElement('link');
    lnk.rel = 'stylesheet';
    lnk.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    // Fallback local si el CDN cae (igual que React): el mapa no se queda sin estilos.
    lnk.onerror = () => { lnk.onerror = null; lnk.href = 'assets/leaflet.css'; };
    document.head.appendChild(lnk);
    const sc = document.createElement('script');
    sc.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    sc.onload = () => setLeafletOk(true);
    // Fallback local: sin esto, si unpkg cae el mapa moría en silencio.
    sc.onerror = () => {
      sc.onerror = null;
      const local = document.createElement('script');
      local.src = 'assets/leaflet.js';
      local.onload = () => setLeafletOk(true);
      document.head.appendChild(local);
    };
    document.head.appendChild(sc);
  }, []);

  React.useEffect(() => {
    if (!leafletOk || !mapRef.current) return;
    if (mapInst.current) { mapInst.current.remove(); mapInst.current = null; }

    const catLookup = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
    const home = PLACES.find(p => p.id === `hestia-${aptSlug}`);
    const center = home ? [home.lat, home.lng] : [37.228, -1.806];
    const zoom = home ? 12 : 11;

    const map = window.L.map(mapRef.current, { scrollWheelZoom: false }).setView(center, zoom);
    mapInst.current = map;

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dist = p => home ? Math.hypot(p.lat - home.lat, (p.lng - home.lng) * 0.8) : 0;
    const entradas = [];
    const L = window.L;
    const estilo = (p) => {
      const isHome = p.cat === 'home';
      const col = GUIDE_MAP_COLORS[p.cat] || { fill: '#3AAABB', border: '#2A8E9E' };
      return {
        isHome, col,
        fill: isHome ? 1 : (p.featured ? 0.9 : 0.75),
        opts: {
          radius: isHome ? 10 : (p.featured ? 8 : 6),
          fillColor: col.fill, color: col.border, weight: isHome ? 2.5 : 1.5,
        },
      };
    };
    const popupDe = (p, col) => buildGuidePopup(p, col, catLookup[p.cat] || {}, CAT_TO_SECTION[p.cat], lang);
    const pinSolo = (p, latlng, animado) => {
      const e = estilo(p);
      return { e, m: L.circleMarker(latlng, {
        ...e.opts, className: 'ag-map-pin-in', bubblingMouseEvents: false,
        opacity: animado && !quieto ? 0 : 1, fillOpacity: animado && !quieto ? 0 : e.fill,
      }).bindPopup(popupDe(p, e.col), { maxWidth: 220 }).addTo(map) };
    };

    // Lugares a menos de 60 m comparten un pin con contador: el punto exacto de un pueblo
    // no es el de cada local, y apilados solo se veía uno. Al pulsarlo se abren en abanico.
    const metros = (a, b) => Math.hypot((a.lat - b.lat) * 111320, (a.lng - b.lng) * 88700);
    const grupos = [];
    const lugares = PLACES.filter(p => p.lat && p.lng);
    lugares.filter(p => p.cat === 'home').forEach(p => grupos.push({ c: p, ps: [p] }));
    lugares.filter(p => p.cat !== 'home').forEach(p => {
      const g = grupos.find(g => g.ps[0].cat !== 'home' && metros(g.c, p) < 60);
      if (g) g.ps.push(p); else grupos.push({ c: p, ps: [p] });
    });

    let abierto = null;
    const cerrar = () => { if (abierto) { map.removeLayer(abierto); abierto = null; } };
    const abrir = (g) => {
      cerrar();
      const capa = L.layerGroup().addTo(map);
      abierto = capa;
      const centro = map.latLngToLayerPoint([g.c.lat, g.c.lng]);
      // Anillos concéntricos (8, 14, 20…) para que un grupo grande no se salga del mapa.
      const anillos = [];
      for (let k = 0, resto = g.ps.length, cap = 8; resto > 0; k++, cap += 6) { anillos.push(Math.min(cap, resto)); resto -= cap; }
      g.ps.forEach((p, i) => {
        let k = 0, acc = 0;
        while (i >= acc + anillos[k]) { acc += anillos[k]; k++; }
        const ang = (2 * Math.PI * (i - acc)) / anillos[k] - Math.PI / 2 + k * 0.4;
        const r = 36 + k * 30;
        const ll = map.layerPointToLatLng(centro.add([Math.cos(ang) * r, Math.sin(ang) * r]));
        L.polyline([[g.c.lat, g.c.lng], ll], { className: 'ag-map-pata', color: '#2A0F2E', weight: 1, opacity: 0.45, interactive: false }).addTo(capa);
        const e = estilo(p);
        L.circleMarker(ll, { ...e.opts, radius: 8, bubblingMouseEvents: false, opacity: 1, fillOpacity: 1 })
          .bindPopup(popupDe(p, e.col), { maxWidth: 220 }).bindTooltip(p.name, { direction: 'top', offset: [0, -6] }).addTo(capa);
      });
    };
    map.on('click zoomstart', cerrar);

    grupos.forEach(g => {
      const d = dist(g.c);
      if (g.ps.length === 1) {
        const { e, m } = pinSolo(g.ps[0], [g.c.lat, g.c.lng], true);
        entradas.push({ d, show: () => m.setStyle({ opacity: 1, fillOpacity: e.fill }) });
      } else {
        const m = L.marker([g.c.lat, g.c.lng], {
          icon: L.divIcon({ className: 'ag-map-marker', html: `<span class="ag-map-cluster">${g.ps.length}</span>`, iconSize: [28, 28] }),
          title: lang === 'es' ? `${g.ps.length} lugares aquí` : `${g.ps.length} places here`,
          opacity: quieto ? 1 : 0, bubblingMouseEvents: false,
        }).addTo(map);
        m.on('click', () => abrir(g));
        entradas.push({ d, show: () => m.setOpacity(1) });
      }
    });

    const playas = PLACES.filter(p => p.lat && p.lng && p.cat === 'beach');
    const playa = home && playas.length ? playas.reduce((a, b) => (dist(b) < dist(a) ? b : a)) : null;
    const ruta = playa ? window.L.polyline([[home.lat, home.lng], [playa.lat, playa.lng]], {
      className: 'ag-map-ruta', color: '#3AAABB', weight: 2.5, dashArray: '2 7', opacity: quieto ? 0.9 : 0, interactive: false,
    }).addTo(map) : null;

    let timers = [];
    const entrar = () => {
      const paso = Math.min(22, 1600 / entradas.length);
      entradas.sort((a, b) => a.d - b.d).forEach((e, i) => {
        timers.push(setTimeout(e.show, 120 + i * paso));
      });
      if (ruta) timers.push(setTimeout(() => ruta.setStyle({ opacity: 0.9 }), 120 + entradas.length * paso));
    };
    let io = null;
    if (!quieto) {
      io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); entrar(); } }, { threshold: 0.35 });
      io.observe(mapRef.current);
    }

    return () => { if (io) io.disconnect(); timers.forEach(clearTimeout); map.off('click zoomstart', cerrar); if (mapInst.current) { mapInst.current.remove(); mapInst.current = null; } };
  }, [leafletOk, lang, aptSlug]);

  const withCoords = PLACES.filter(p => p.lat && p.lng).length;
  return (
    <div className="ag-map-block no-print">
      <div ref={mapRef} className="ag-map ag-map-leaflet" />
      <div className="ag-map-note">
        {lang === 'es'
          ? `Mapa interactivo con ${withCoords} lugares de la guía. Toca cualquier pin para ver el detalle y navegar a esa sección.`
          : `Interactive map with ${withCoords} guide places. Tap any pin for details and a direct link to its section.`}
      </div>
      <div className="ag-map-note ag-map-note-wip">
        <HiIcon name="alert" size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
        {lang === 'es'
          ? 'Mapa en construcción: algunos pines pueden no coincidir con la ubicación exacta del lugar.'
          : 'Map under construction: some pins may not match the exact location of the place.'}
      </div>
    </div>
  );
};

// ================================================================
// CompactPlaceItem, versión reducida del lugar (no-featured).
// Muestra solo headline (nombre + tier + rating). Click para
// expandir descripción/specialty/tip/events si los tiene.
// ================================================================
const CompactPlaceItem = ({ p, lang }) => {
  const [open, setOpen] = React.useState(false);
  const hasDetails = p.desc || p.specialty || p.best || p.tip ||
                     p.services || p.access || p.level || p.url ||
                     p.discount_es || p.discount_en ||
                     (Array.isArray(p.events) && p.events.length > 0);
  const mapHref = p.url
    || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' Almería')}`;
  return (
    <li className={`ag-place ag-place-compact${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="ag-place-compact-head"
        onClick={() => hasDetails && setOpen(o => !o)}
        aria-expanded={open}
        disabled={!hasDetails}>
        <span className="ag-place-name">{p.name}</span>
        {p.tier && <span className="ag-place-tier">{p.tier}</span>}
        {typeof p.rating === 'number' && (
          <span className="ag-place-rating"><HiIcon name="star-fill" size={13} style={{ verticalAlign: '-2px', marginRight: 2 }} /> {p.rating.toFixed(1)}</span>
        )}
        {(lang === 'es' ? p.discount_es : p.discount_en) && (
          <span className="ag-place-discount"><HiIcon name="ticket" size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />{lang === 'es' ? 'Descuento huésped' : 'Guest discount'}</span>
        )}
        {hasDetails && (
          <span className={`ag-place-compact-chev ${open ? 'open' : ''}`} aria-hidden="true">↓</span>
        )}
      </button>
      {open && (
        <div className="ag-place-compact-body">
          {(lang === 'es' ? p.discount_es : p.discount_en) && (
            <span className="ag-place-discount-detail">
              <HiIcon name="ticket" size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {lang === 'es' ? p.discount_es : p.discount_en}
            </span>
          )}
          {p.desc && <span className="ag-place-desc">{iconifyText(p.desc)}</span>}
          {p.specialty && (
            <span className="ag-place-specialty">
              <span className="ag-place-specialty-tag">{lang === 'es' ? 'Pide:' : 'Order:'}</span>
              {' '}{p.specialty}
            </span>
          )}
          {p.best && (
            <span className="ag-place-best">
              <span className="ag-place-best-tag">{lang === 'es' ? 'Lo mejor:' : 'Highlight:'}</span>
              {' '}{p.best}
            </span>
          )}
          {p.tip && (
            <span className="ag-place-tip">
              <span className="ag-place-tip-tag">{lang === 'es' ? 'Tip:' : 'Tip:'}</span>
              {' '}{p.tip}
            </span>
          )}
          {Array.isArray(p.events) && p.events.length > 0 && (
            <div className="ag-place-events">
              <span className="ag-place-events-tag">
                {lang === 'es' ? 'Fiestas y eventos' : 'Festivals & events'}
              </span>
              <ul className="ag-place-events-list">
                {p.events.map((e, i) => (
                  <li key={i} className="ag-place-event">
                    <span className="ag-place-event-name">{e.name}</span>
                    {e.when && <span className="ag-place-event-when"> · {e.when}</span>}
                    {e.d && <span className="ag-place-event-desc">, {e.d}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {p.services && <span className="ag-place-services">{iconifyText(p.services)}</span>}
          {p.access && <span className="ag-place-access">{iconifyText(p.access)}</span>}
          {p.level && (
            <span className="ag-place-level">
              <span className="ag-place-level-tag">{lang === 'es' ? 'Dificultad:' : 'Level:'}</span>
              {' '}{p.level}
            </span>
          )}
          {p.phone && (
            <a className="ag-place-phone" href={`tel:${p.phone.replace(/\s/g,'')}`}>
              <HiIcon name="phone" size="1em" /> {p.phone}
            </a>
          )}
          <a className="ag-place-link" href={mapHref} target="_blank" rel="noopener">
            {lang === 'es' ? 'Cómo llegar' : 'Directions'} <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </li>
  );
};

// ================================================================
// CatGroup, una categoría plegable de la sección "Alrededores".
// Click en el head abre/cierra. Animación max-height suave.
// ================================================================
// ================================================================
// DishesGuide, platos típicos al inicio de Sabores. Tarjeta por
// plato: icono + nombre + región + descripción + tip + sitios para
// probarlo. Los sitios son chips clicables que enlazan a la anchor
// del lugar dentro de la guía (PLACES tiene id) o a Google Maps.
// ================================================================
const DishesGuide = ({ lang }) => {
  if (!Array.isArray(ICONIC_DISHES) || ICONIC_DISHES.length === 0) return null;
  const [open, setOpen] = React.useState(false);
  const placeById = id => PLACES.find(p => p.id === id);
  return (
    <div className={`ag-cat-group${open ? ' is-open' : ''}`} style={{ marginBottom: '8px' }}>
      <button type="button" className="ag-cat-h" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="ag-cat-dot" style={{ background: 'var(--apt-accent)' }} aria-hidden="true">
          <span className="ag-cat-icon"><HiIcon name="fork" size={16} /></span>
        </span>
        <span className="ag-cat-label">{lang === 'es' ? 'Platos típicos' : 'Iconic dishes'}</span>
        <span className="ag-cat-count">{ICONIC_DISHES.length}</span>
        <span className={`ag-cat-chev${open ? ' open' : ''}`} aria-hidden="true">↓</span>
      </button>
      <div className="ag-cat-body" aria-hidden={!open}>
      <div className="ag-dishes-grid">
        {ICONIC_DISHES.map(d => {
          const name = lang === 'es' ? d.name_es : d.name_en;
          const region = lang === 'es' ? d.region_es : d.region_en;
          const desc = lang === 'es' ? d.desc_es : d.desc_en;
          const tip = lang === 'es' ? d.tip_es : d.tip_en;
          const whereText = lang === 'es' ? d.where_es : d.where_en;
          const refs = (d.placeIds || []).map(placeById).filter(Boolean);
          return (
            <article key={d.id} className="ag-dish-card">
              <div className="ag-dish-head">
                <span className="ag-dish-icon" aria-hidden="true">{iconifyText(d.icon, 16)}</span>
                <div className="ag-dish-titles">
                  <h4 className="ag-dish-name">{name}</h4>
                  <span className="ag-dish-region">{region}</span>
                </div>
              </div>
              <p className="ag-dish-desc">{desc}</p>
              {tip && (
                <p className="ag-dish-tip">
                  <span className="ag-dish-tip-tag">{lang === 'es' ? 'Tip:' : 'Tip:'}</span> {tip}
                </p>
              )}
              {refs.length > 0 && (
                <div className="ag-dish-where">
                  <span className="ag-dish-where-tag">{lang === 'es' ? 'Dónde:' : 'Where:'}</span>
                  <span className="ag-dish-chips">
                    {refs.map(p => (
                      <a key={p.id} className="ag-dish-chip"
                         href={p.url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' Almería')}`}
                         target="_blank" rel="noopener">
                        {p.name} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </span>
                </div>
              )}
              {refs.length === 0 && whereText && (
                <p className="ag-dish-where ag-dish-where-text">
                  <span className="ag-dish-where-tag">{lang === 'es' ? 'Dónde:' : 'Where:'}</span> {whereText}
                  {d.extLink && (
                    <> <a className="ag-dish-extlink" href={d.extLink} target="_blank" rel="noopener">
                      {lang === 'es' ? 'mapa' : 'map'} <span aria-hidden="true">↗</span>
                    </a></>
                  )}
                </p>
              )}
            </article>
          );
        })}
      </div>
      </div>
    </div>
  );
};

// ================================================================
// TapasRoutes, rutas de tapas por localidad. Acordeón por ciudad.
// Se renderiza en Sabores después de DishesGuide.
// ================================================================
const TapasRoutes = ({ lang }) => {
  if (!Array.isArray(TAPAS_ROUTES) || TAPAS_ROUTES.length === 0) return null;
  const [openId, setOpenId] = React.useState(null);
  const toggle = id => setOpenId(prev => prev === id ? null : id);
  return (
    <div className="ag-cat-group" style={{ marginBottom: '8px' }}>
      <div className="ag-cat-h ag-cat-h--static">
        <span className="ag-cat-dot" style={{ background: 'var(--apt-accent)' }} aria-hidden="true">
          <span className="ag-cat-icon"><HiIcon name="pin" size={16} /></span>
        </span>
        <span className="ag-cat-label">{lang === 'es' ? 'Rutas de tapas' : 'Tapas routes'}</span>
        <span className="ag-cat-count">{TAPAS_ROUTES.length}</span>
      </div>
      <div className="ag-tapas-routes">
        {TAPAS_ROUTES.map(route => {
          const isOpen = openId === route.id;
          const city = lang === 'es' ? route.city_es : route.city_en;
          const intro = lang === 'es' ? route.intro_es : route.intro_en;
          const tip = lang === 'es' ? route.tip_es : route.tip_en;
          return (
            <div key={route.id} className={`ag-tapas-route${isOpen ? ' is-open' : ''}`}>
              <button type="button" className="ag-tapas-route-btn" onClick={() => toggle(route.id)} aria-expanded={isOpen}>
                <span className="ag-tapas-route-city">{city}</span>
                <span className={`ag-cat-chev${isOpen ? ' open' : ''}`} aria-hidden="true">↓</span>
              </button>
              {isOpen && (
                <div className="ag-tapas-route-body">
                  <p className="ag-tapas-intro">{intro}</p>
                  <ol className="ag-tapas-stops">
                    {route.stops.map((stop, i) => (
                      <li key={i} className="ag-tapas-stop">
                        <span className="ag-tapas-stop-name">{stop.name}</span>
                        <span className="ag-tapas-stop-what">{lang === 'es' ? stop.what_es : stop.what_en}</span>
                      </li>
                    ))}
                  </ol>
                  {tip && (
                    <p className="ag-tapas-tip">
                      <span className="ag-dish-tip-tag">{lang === 'es' ? 'Tip:' : 'Tip:'}</span> {tip}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ================================================================
// EventsCalendar, calendario consolidado de fiestas patronales y
// eventos por mes. Escanea PLACES (filtra los que tienen events[])
// y agrupa por mes detectado en el string 'when' (libre, p.ej.
// "2.ª semana de junio", "28-29 de agosto", "última semana de
// abril", "carnaval febrero"). Renderiza como grid 12 meses.
// ================================================================
const MONTHS_ES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function monthIndexFromWhen(when) {
  if (!when) return -1;
  const lower = when.toLowerCase();
  for (let i = 0; i < MONTHS_ES.length; i++) {
    if (lower.includes(MONTHS_ES[i])) return i;
  }
  // detectar formato numérico "DD/MM" o "DD-MM"
  const m = lower.match(/(\d{1,2})[\/\-](\d{1,2})/);
  if (m) {
    const mo = parseInt(m[2], 10);
    if (mo >= 1 && mo <= 12) return mo - 1;
  }
  return -1;
}

const EventMonthGroup = ({ monthIdx, events, lang, defaultOpen }) => {
  const [open, setOpen] = React.useState(defaultOpen);
  const MONTHS = lang === 'es' ? MONTHS_ES : MONTHS_EN;
  const name = MONTHS[monthIdx];
  const label = name.charAt(0).toUpperCase() + name.slice(1);
  const regionOf = (place) => /Murcia/i.test(place) ? 'murcia' : 'almeria';
  return (
    <div className={`ag-cal-month${open ? ' is-open' : ''}${defaultOpen ? ' is-current-month' : ''}`}>
      <button type="button" className="ag-cal-month-btn" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="ag-cal-month-name">{label}</span>
        <span className="ag-cal-month-count">{events.length}</span>
        <span className={`ag-cal-month-chev${open ? ' open' : ''}`} aria-hidden="true">↓</span>
      </button>
      <div className="ag-cal-month-body" aria-hidden={!open}>
        <div className="ag-cal-cards">
          {events.map((e, i) => {
            const isStar = /⭐/.test(e.d || '');
            const region = regionOf(e.place);
            return (
              <article key={i} className={`ag-cal-card${isStar ? ' is-star' : ''}`} data-region={region}>
                <header className="ag-cal-card-head">
                  <span className="ag-cal-card-when">{e.when}</span>
                  {isStar && <span className="ag-cal-card-star" title={lang === 'es' ? 'Interés turístico internacional' : 'International tourist interest'}><HiIcon name="star-fill" size={14} /></span>}
                </header>
                <h4 className="ag-cal-card-name">{e.name}</h4>
                <div className="ag-cal-card-place">{e.place}</div>
                {e.d && <p className="ag-cal-card-desc">{e.d.replace(/^⭐\s*/, '')}</p>}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const EventsCalendar = ({ lang }) => {
  const all = [];
  PLACES.forEach(p => {
    if (Array.isArray(p.events)) {
      p.events.forEach(e => {
        const mi = monthIndexFromWhen(e.when);
        if (mi >= 0) all.push({ ...e, place: p.name, placeId: p.id, monthIdx: mi });
      });
    }
  });
  if (all.length === 0) return null;
  const currentMonth = new Date().getMonth();
  const byMonth = {};
  all.forEach(e => {
    if (!byMonth[e.monthIdx]) byMonth[e.monthIdx] = [];
    byMonth[e.monthIdx].push(e);
  });
  const monthKeys = Object.keys(byMonth).map(Number).sort((a, b) => a - b);
  return (
    <div className="ag-calendar">
      <h3 className="ag-h3">
        {lang === 'es' ? 'Eventos y fiestas patronales · año a vista de pájaro' : 'Events & patron-saint festivals · year at a glance'}
      </h3>
      <p className="ag-para">
        {lang === 'es'
          ? 'Todas las fiestas y eventos de los pueblos del entorno (Almería + Murcia) en un solo calendario. El mes actual aparece desplegado; el resto se abre al pinchar.'
          : 'All the festivals and events from the surrounding villages (Almería + Murcia) in one calendar. The current month is open by default; click any other to expand.'}
      </p>
      <div className="ag-cal-months">
        {monthKeys.map(mi => (
          <EventMonthGroup
            key={mi}
            monthIdx={mi}
            events={byMonth[mi]}
            lang={lang}
            defaultOpen={mi === currentMonth}
          />
        ))}
      </div>
    </div>
  );
};

// ================================================================
// PlaceFinder · buscador de lenguaje libre sobre PLACES.
// Sin IA ni backend: interpreta la consulta con reglas (categoría,
// zona conocida, cercanía a Hestía) y filtra los sitios que YA están
// curados en esta guía. No consulta internet en directo.
// ================================================================
const _finderNorm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const FINDER_STOPWORDS = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'en', 'y', 'o', 'que', 'para', 'con',
  'algo', 'alguna', 'alguno', 'cosa', 'dame', 'dime', 'quiero', 'busco', 'necesito', 'recomienda', 'recomiendame',
  'sin', 'por', 'muy', 'mas', 'ya', 'no', 'si', 'su', 'sus', 'como', 'tambien', 'solo', 'este', 'esta', 'esa',
  'ese', 'eso', 'esto', 'hay', 'estan', 'pero', 'sea', 'sera', 'este',
  'the', 'a', 'an', 'of', 'in', 'and', 'or', 'for', 'me', 'want', 'looking', 'give', 'something', 'anything', 'find', 'need',
  'is', 'are', 'be', 'it', 'on', 'at', 'to', 'with', 'without', 'very', 'also', 'that', 'this', 'these', 'those',
]);

const FINDER_PROXIMITY_TERMS = [
  'cerca de una hestia', 'cerca de la hestia', 'cerca de hestia', 'cerca de mi hestia',
  'near hestia', 'close to hestia', 'walking distance', 'a pie desde hestia', 'andando desde hestia',
];

const FINDER_REGION_TERMS = [
  'almeria capital', 'san juan de los terreros', 'cuevas del almanzora', 'sierra cabrera',
  'vera playa', 'villaricos', 'mojacar', 'garrucha', 'palomares', 'cartagena', 'aguilas',
  'mazarron', 'roquetas', 'nijar', 'tabernas', 'lorca', 'murcia', 'almeria', 'vera',
];

// Orden importa: los términos más específicos van antes que los genéricos,
// para que p.ej. "sombrillas" seleccione beach-srvc y no el "beach" genérico.
const FINDER_CAT_MAP = [
  { ids: ['beach-dog'], terms: ['playa para perros', 'playa perros', 'playas para perros', 'dog beach', 'dog friendly beach'] },
  { ids: ['beach-nude'], terms: ['playa nudista', 'playa naturista', 'playas naturistas', 'nude beach', 'naturist beach'] },
  { ids: ['beach-srvc'], terms: ['sombrilla', 'sombrillas', 'hamaca', 'hamacas', 'tumbona', 'tumbonas', 'socorrista', 'lifeguard', 'sunbed', 'sunbeds', 'umbrella', 'umbrellas'] },
  { ids: ['beach-hard'], terms: ['dificil acceso', 'cala escondida', 'cala dificil', 'hard to reach', 'hard access beach'] },
  { ids: ['beach', 'beach-dog', 'beach-nude', 'beach-srvc', 'beach-hard'], terms: ['playa', 'playas', 'beach', 'beaches', 'cala', 'calas', 'cove', 'coves'] },
  { ids: ['michelin'], terms: ['michelin', 'estrella michelin'] },
  { ids: ['celiac'], terms: ['celiaco', 'celiaca', 'sin gluten', 'gluten free', 'celiac'] },
  { ids: ['restaurant'], terms: ['restaurante', 'restaurantes', 'restaurant', 'restaurants', 'comer', 'cena', 'cenar', 'comida', 'food', 'dinner', 'lunch'] },
  { ids: ['bar'], terms: ['bar', 'bares', 'copas', 'chiringuito', 'tapas', 'tapear', 'pub', 'drinks', 'cerveza'] },
  { ids: ['pet-board'], terms: ['guarderia mascota', 'residencia canina', 'residencia mascota', 'pet boarding', 'kennel', 'dog daycare'] },
  { ids: ['pet-shop'], terms: ['tienda de animales', 'tienda mascotas', 'pienso', 'pet shop'] },
  { ids: ['vet'], terms: ['veterinario', 'veterinaria', 'vet', 'veterinary'] },
  { ids: ['super'], terms: ['supermercado', 'super', 'comprar comida', 'grocery', 'supermarket', 'groceries'] },
  { ids: ['fish'], terms: ['pescaderia', 'carniceria', 'panaderia', 'fishmonger', 'butcher', 'bakery'] },
  { ids: ['pharmacy'], terms: ['farmacia', 'pharmacy'] },
  { ids: ['health'], terms: ['urgencias', 'hospital', 'centro de salud', 'emergency', 'clinic'] },
  { ids: ['physio'], terms: ['fisioterapia', 'fisio', 'physiotherapy', 'physio'] },
  { ids: ['gem'], terms: ['imprescindible', 'must see', 'visita unica'] },
  { ids: ['water'], terms: ['buceo', 'kayak', 'paddel', 'paddle surf', 'vela', 'snorkel'] },
  { ids: ['adventure'], terms: ['aventura', 'adrenalina', 'adventure'] },
  { ids: ['trek'], terms: ['ruta', 'rutas', 'senderismo', 'sendero', 'hiking', 'trail', 'trekking'] },
  { ids: ['leisure'], terms: ['parque', 'ocio', 'niños', 'ninos', 'kids', 'family fun'] },
  { ids: ['bodega'], terms: ['bodega', 'bodegas', 'vino', 'vinos', 'enoturismo', 'winery', 'wine'] },
  { ids: ['town'], terms: ['pueblo', 'pueblos', 'town', 'village'] },
  { ids: ['bookshop'], terms: ['libreria', 'libros', 'bookshop', 'books'] },
  { ids: ['abasto'], terms: ['mercado de abastos', 'mercado cubierto', 'covered market'] },
  { ids: ['market'], terms: ['mercadillo', 'mercadillos', 'street market'] },
  { ids: ['fuel'], terms: ['gasolinera', 'gasolina', 'petrol', 'gas station'] },
  { ids: ['ev-charge'], terms: ['carga electrica', 'punto de carga', 'ev charging', 'electric car charge'] },
  { ids: ['coworking'], terms: ['coworking', 'teletrabajo', 'remote work'] },
  { ids: ['laundry'], terms: ['lavanderia', 'tintoreria', 'laundry', 'dry cleaning'] },
  { ids: ['atm'], terms: ['cajero', 'banco', 'atm', 'bank'] },
];

const _finderDist = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

function findGuidePlaces(rawQuery) {
  const q = _finderNorm(rawQuery);
  if (!q) return { results: [], matchedCatIds: null, matchedRegion: null, usedProximity: false };

  let matchedCatIds = null;
  for (const entry of FINDER_CAT_MAP) {
    if (entry.terms.some(t => q.includes(t))) { matchedCatIds = entry.ids; break; }
  }

  let matchedRegion = null;
  for (const term of FINDER_REGION_TERMS) {
    if (q.includes(term)) { matchedRegion = term; break; }
  }

  const usedProximity = FINDER_PROXIMITY_TERMS.some(t => q.includes(t)) || (q.includes('cerca') && !matchedRegion);

  let pool = PLACES.filter(p => p.cat !== 'home');
  if (matchedCatIds) pool = pool.filter(p => matchedCatIds.includes(p.cat));
  if (matchedRegion) {
    const inRegion = pool.filter(p => _finderNorm(`${p.name} ${p.desc || ''} ${p.desc_en || ''}`).includes(matchedRegion));
    if (inRegion.length) pool = inRegion;
  }

  const tokens = q.split(/\s+/).filter(t => t.length > 2 && !FINDER_STOPWORDS.has(t));
  let scored = pool.map(p => {
    const words = new Set(_finderNorm(`${p.name} ${p.desc || ''} ${p.desc_en || ''} ${p.specialty || ''} ${p.tip || ''}`).split(/[^a-z0-9]+/).filter(Boolean));
    const tokenScore = tokens.reduce((n, t) => n + (words.has(t) ? 1 : 0), 0);
    const bonus = (p.featured ? 0.5 : 0) + (typeof p.rating === 'number' ? p.rating / 20 : 0);
    return { p, tokenScore, score: tokenScore + bonus };
  });

  // Sin categoría ni zona detectada, exigimos coincidencia de palabra real.
  // Con una sola palabra de consulta basta un acierto; con más, exigimos al
  // menos dos, para que una única palabra común no rescate una consulta sin
  // sentido y enseñe un sitio al azar.
  if (!matchedCatIds && !matchedRegion) {
    const minHits = tokens.length <= 1 ? 1 : 2;
    scored = scored.filter(s => s.tokenScore >= minHits);
  }

  if (usedProximity) {
    const hestias = PLACES.filter(p => p.cat === 'home');
    scored.forEach(s => { s.dist = Math.min(...hestias.map(h => _finderDist(h.lat, h.lng, s.p.lat, s.p.lng))); });
    scored.sort((a, b) => a.dist - b.dist);
  } else {
    scored.sort((a, b) => b.score - a.score);
  }

  return { results: scored.slice(0, 6).map(s => s.p), matchedCatIds, matchedRegion, usedProximity };
}

const PlaceFinder = ({ lang }) => {
  const [query, setQuery] = React.useState('');
  const [result, setResult] = React.useState(null);

  const onSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    setResult(q ? findGuidePlaces(q) : null);
  };

  const placeholder = lang === 'es'
    ? 'Ej. un restaurante cerca de una Hestía, algo en Murcia, una playa con sombrillas…'
    : 'E.g. a restaurant near a Hestía, something in Murcia, a beach with sunbeds…';

  return (
    <div className="ag-finder">
      <h3 className="ag-h3">{lang === 'es' ? 'Busca algo concreto' : 'Search for something specific'}</h3>
      <p className="ag-finder-note">
        {lang === 'es'
          ? 'Escribe lo que buscas con tus palabras. Buscamos entre los sitios que ya conocemos y recomendamos en esta guía, no en internet en tiempo real: si no encuentras justo lo que necesitas, o quieres confirmar un dato, escríbenos.'
          : 'Type what you are looking for in your own words. We search among the places we already know and recommend in this guide, not live on the internet: if you cannot find exactly what you need, or want to confirm a detail, message us.'}
      </p>
      <form className="ag-finder-form" onSubmit={onSubmit}>
        <input
          type="text"
          className="ag-finder-input"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={lang === 'es' ? 'Buscar en la guía' : 'Search the guide'}
        />
        <button type="submit" className="ag-finder-submit">
          {lang === 'es' ? 'Buscar' : 'Search'}
        </button>
      </form>

      {result && (
        result.results.length > 0 ? (
          <>
            <p className="ag-finder-summary">
              {lang === 'es'
                ? `${result.results.length} resultado${result.results.length === 1 ? '' : 's'}${result.usedProximity ? ', ordenados por cercanía a Hestía' : ''}:`
                : `${result.results.length} result${result.results.length === 1 ? '' : 's'}${result.usedProximity ? ', sorted by distance from Hestía' : ''}:`}
            </p>
            <ul className="ag-places ag-places-compact ag-finder-results">
              {result.results.map(p => <CompactPlaceItem key={p.id} p={p} lang={lang} />)}
            </ul>
          </>
        ) : (
          <p className="ag-finder-empty">
            {lang === 'es'
              ? 'No hemos encontrado nada claro con esas palabras en esta guía. Prueba con otros términos, o pregúntanos directamente por el chat.'
              : 'We could not find a clear match for that in this guide. Try different words, or ask us directly through the chat.'}
          </p>
        )
      )}
    </div>
  );
};

// ================================================================
// PLACES_OF_INTEREST · atlas estructurado por sub-categoría
// ================================================================
// Cada entrada es UNA LÍNEA: nombre, distancia, cómo llegar muy breve,
// link externo (web oficial preferible) y opcionalmente `anchor` a
// otra sección de la guía donde el lugar se describe a fondo.
//
// La idea: este atlas es el ÍNDICE. El detalle vive en pueblos /
// actividades / mar-playas, donde el lugar forma parte de un
// itinerario o se describe en contexto.
const PLACES_OF_INTEREST = [
  // --- Yacimientos arqueológicos ---
  { subcat: 'yacimientos', name_es: 'Los Millares', name_en: 'Los Millares',
    km: 110, comoLlegar_es: 'AP-7 hasta Almería, salida 460 → A-92 dirección Guadix → salida Santa Fe de Mondújar.', comoLlegar_en: 'AP-7 to Almería, exit 460 → A-92 towards Guadix → Santa Fe de Mondújar exit.',
    url: 'https://www.juntadeandalucia.es/aaiicc/enclaves/enclave-arqueologico-de-los-millares',
    desc_es: 'Poblado calcolítico (3200-2200 a.C.), uno de los más importantes de Europa.',
    desc_en: 'Chalcolithic settlement (3200-2200 BC), one of the most important in Europe.' },
  { subcat: 'yacimientos', name_es: 'Yacimiento de El Argar', name_en: 'El Argar archaeological site',
    km: 12, comoLlegar_es: 'AP-7 salida 545 Antas; el cerro de El Argar está a las afueras del pueblo.', comoLlegar_en: 'AP-7 exit 545 Antas; the El Argar hill is on the outskirts of the village.',
    desc_es: 'Yacimiento epónimo de la Cultura del Argar (Edad del Bronce, 2200-1550 a.C.).',
    desc_en: 'Eponymous site of the Argaric culture (Bronze Age, 2200-1550 BC).' },
  { subcat: 'yacimientos', name_es: 'Villaricos (Baria fenicio-romana)', name_en: 'Villaricos (Phoenician-Roman Baria)',
    km: 18, comoLlegar_es: 'A-332 hacia Cuevas del Almanzora y desvío a Villaricos en la costa.', comoLlegar_en: 'A-332 towards Cuevas del Almanzora and turn-off to Villaricos on the coast.',
    url: 'https://www.museosdeandalucia.es/web/museodealmeria/informacion-general',
    desc_es: 'Antigua colonia fenicia y ciudad romana de Baria, con necrópolis púnica visitable.',
    desc_en: 'Former Phoenician colony and Roman city of Baria, with a visitable Punic necropolis.' },
  { subcat: 'yacimientos', name_es: 'Yacimiento de Tagilis (Tíjola)', name_en: 'Tagilis archaeological site (Tíjola)',
    km: 90, comoLlegar_es: 'AP-7 + A-334 dirección Baza-Tíjola; el yacimiento está junto a la pedanía de Tíjola la Vieja.', comoLlegar_en: 'AP-7 + A-334 towards Baza-Tíjola; the site is next to the hamlet of Tíjola la Vieja.',
    desc_es: 'Ciudad ibero-romana en el Almanzora medio, con muralla y restos de termas.',
    desc_en: 'Ibero-Roman town in the middle Almanzora valley, with walls and bath remains.' },
  { subcat: 'yacimientos', name_es: 'Necrópolis megalítica de Gorafe', name_en: 'Gorafe megalithic necropolis',
    km: 160, comoLlegar_es: 'AP-7 + A-92 dirección Guadix, salida Gorafe; pistas señalizadas hacia los dólmenes.', comoLlegar_en: 'AP-7 + A-92 towards Guadix, Gorafe exit; signposted tracks to the dolmens.',
    desc_es: 'Más de 240 dólmenes neolíticos en el Geoparque de Granada.',
    desc_en: 'Over 240 Neolithic dolmens in the Granada Geopark.' },
  { subcat: 'yacimientos', name_es: 'Cerro de Montecristo (Adra)', name_en: 'Cerro de Montecristo (Adra)',
    km: 160, comoLlegar_es: 'AP-7 dirección Málaga, salida Adra; yacimiento en el casco urbano.', comoLlegar_en: 'AP-7 towards Málaga, Adra exit; site in the town centre.',
    desc_es: 'Restos de la antigua Abdera fenicia y romana, junto al mar de Adra.',
    desc_en: 'Remains of the ancient Phoenician and Roman Abdera, by the sea at Adra.' },
  { subcat: 'yacimientos', name_es: 'Castellón Alto (Galera)', name_en: 'Castellón Alto (Galera)',
    km: 145, comoLlegar_es: 'A-7 hasta Huércal-Overa + A-334/A-92N dirección Baza y Puebla de Don Fadrique, desvío a Galera.', comoLlegar_en: 'A-7 to Huércal-Overa + A-334/A-92N towards Baza and Puebla de Don Fadrique, turn-off to Galera.',
    desc_es: 'Poblado argárico de la Edad del Bronce reconstruido junto a Galera, con dieciséis viviendas y el ajuar funerario original en el museo comarcal.',
    desc_en: 'Reconstructed Bronze Age Argaric settlement next to Galera, with sixteen dwellings and the original grave goods in the local museum.' },
  { subcat: 'yacimientos', name_es: 'Orce, cuna del primer europeo', name_en: 'Orce, cradle of the first European',
    km: 155, comoLlegar_es: 'A-7 hasta Huércal-Overa + A-334/A-92N dirección Baza; Orce está a 15 min de Galera.', comoLlegar_en: 'A-7 to Huércal-Overa + A-334/A-92N towards Baza; Orce is 15 min from Galera.',
    desc_es: 'El castillo de Orce alberga el fragmento craneal de 1,4 millones de años, el resto humano más antiguo hallado en Europa. Los yacimientos de Fuente Nueva-3 y Barranco León abren al público en jornadas señaladas.',
    desc_en: 'Orce castle houses a 1.4-million-year-old skull fragment, the oldest human remains found in Europe. The Fuente Nueva-3 and Barranco León dig sites open to visitors on set dates.' },

  // --- Castillos y fortalezas ---
  { subcat: 'castillos', name_es: 'Castillo de San Juan de los Terreros', name_en: 'San Juan de los Terreros Castle',
    km: 25, comoLlegar_es: 'AP-7 salida 537 Pulpí, hacia la costa por AL-7107.', comoLlegar_en: 'AP-7 exit 537 Pulpí, towards the coast via AL-7107.',
    url: 'https://www.pulpi.es/',
    desc_es: 'Fortaleza costera del s. XVIII frente a las islas de Terreros y Negra.',
    desc_en: '18th-century coastal fort facing Terreros and Negra islands.' },
  { subcat: 'castillos', name_es: 'Castillo-fortaleza de Vera', name_en: 'Vera Castle-fortress',
    km: 9, comoLlegar_es: 'AP-7 salida 540 Vera; en el casco histórico de Vera pueblo.', comoLlegar_en: 'AP-7 exit 540 Vera; in the old town of Vera village.',
    url: 'https://www.vera.es/',
    desc_es: 'Restos del castillo medieval y la iglesia-fortaleza tras el terremoto de 1518.',
    desc_en: 'Remains of the medieval castle and fortress-church after the 1518 earthquake.', anchor: 'ag-pueblos' },
  { subcat: 'castillos', name_es: 'Castillo del Marqués de los Vélez (Cuevas del Almanzora)', name_en: 'Marqués de los Vélez Castle (Cuevas del Almanzora)',
    km: 22, comoLlegar_es: 'A-332 hacia Cuevas del Almanzora; está en el centro del pueblo.', comoLlegar_en: 'A-332 towards Cuevas del Almanzora; in the centre of the village.',
    url: 'https://www.cuevasdelalmanzora.es/',
    desc_es: 'Castillo renacentista del s. XVI, hoy museo y biblioteca municipal.',
    desc_en: '16th-century Renaissance castle, now a municipal museum and library.', anchor: 'ag-pueblos' },
  { subcat: 'castillos', name_es: 'Castillo de San Juan de las Águilas', name_en: 'San Juan Castle (Águilas)',
    km: 40, comoLlegar_es: 'AP-7 dirección Murcia, salida Águilas; sobre el cerro que domina la bahía.', comoLlegar_en: 'AP-7 towards Murcia, Águilas exit; on the hill overlooking the bay.',
    url: 'https://www.aguilas.es/',
    desc_es: 'Fortín del s. XVIII sobre el puerto de Águilas, con vistas a la bahía.',
    desc_en: '18th-century fort above Águilas harbour, with views over the bay.', anchor: 'ag-pueblos' },
  { subcat: 'castillos', name_es: 'Castillo de Vélez-Blanco', name_en: 'Vélez-Blanco Castle',
    km: 110, comoLlegar_es: 'AP-7 + A-7 + A-317 dirección Vélez-Rubio/Vélez-Blanco (zona norte de Almería).', comoLlegar_en: 'AP-7 + A-7 + A-317 towards Vélez-Rubio/Vélez-Blanco (northern Almería).',
    url: 'https://www.velezblanco.es/',
    desc_es: 'Castillo renacentista del s. XVI, joya del primer Renacimiento español.',
    desc_en: '16th-century Renaissance castle, a jewel of early Spanish Renaissance.', anchor: 'ag-pueblos' },
  { subcat: 'castillos', name_es: 'Fortaleza del Sol (Castillo de Lorca)', name_en: 'Fortress of the Sun (Lorca Castle)',
    km: 75, comoLlegar_es: 'AP-7 dirección Murcia, salida Lorca centro; subida señalizada al castillo.', comoLlegar_en: 'AP-7 towards Murcia, Lorca centre exit; signposted climb to the castle.',
    url: 'https://lorcatallerdeltiempo.com/',
    desc_es: 'Gran castillo medieval con torres del Espolón y Alfonsina, hoy parque temático.',
    desc_en: 'Large medieval castle with Espolón and Alfonsina towers, now a heritage park.', anchor: 'ag-pueblos' },
  { subcat: 'castillos', name_es: 'Castillo de la Concepción (Cartagena)', name_en: 'Concepción Castle (Cartagena)',
    km: 115, comoLlegar_es: 'AP-7 dirección Murcia y Cartagena; en lo alto del casco histórico, con ascensor panorámico.', comoLlegar_en: 'AP-7 towards Murcia and Cartagena; atop the old town, with a panoramic lift.',
    url: 'https://puertodeculturas.cartagena.es/',
    desc_es: 'Castillo medieval sobre Cartagena, con centro de interpretación de la ciudad.',
    desc_en: 'Medieval castle above Cartagena, with the city interpretation centre.', anchor: 'ag-pueblos' },
  { subcat: 'castillos', name_es: 'Castillo de Tabernas', name_en: 'Tabernas Castle',
    km: 95, comoLlegar_es: 'AP-7 hasta Almería + A-92 dirección Guadix, salida Tabernas.', comoLlegar_en: 'AP-7 to Almería + A-92 towards Guadix, Tabernas exit.',
    desc_es: 'Castillo nazarí del s. XI sobre un cerro en pleno desierto de Tabernas.',
    desc_en: '11th-century Nasrid castle on a hill in the heart of the Tabernas desert.' },
  { subcat: 'castillos', name_es: 'Castillo de Gérgal', name_en: 'Gérgal Castle',
    km: 110, comoLlegar_es: 'AP-7 + A-92 dirección Guadix, salida Gérgal.', comoLlegar_en: 'AP-7 + A-92 towards Guadix, Gérgal exit.',
    desc_es: 'Castillo del s. XVI restaurado, de propiedad privada, perfil muy fotogénico.',
    desc_en: 'Restored 16th-century privately owned castle with a very photogenic profile.' },
  { subcat: 'castillos', name_es: 'Castillo de Mojácar la Vieja', name_en: 'Mojácar la Vieja castle hill',
    km: 18, comoLlegar_es: 'AP-7 salida 555 Mojácar/Turre; sendero desde el cruce de Mojácar.', comoLlegar_en: 'AP-7 exit 555 Mojácar/Turre; trail from the Mojácar junction.',
    desc_es: 'Restos del primitivo asentamiento andalusí sobre el cerro frente a Mojácar pueblo.',
    desc_en: 'Remains of the original Andalusi settlement on the hill facing Mojácar village.' },

  // --- Patrimonio islámico ---
  { subcat: 'islamico', name_es: 'Alcazaba de Almería', name_en: 'Alcazaba of Almería',
    km: 90, comoLlegar_es: 'AP-7 hasta Almería capital, salida 460; en el casco histórico.', comoLlegar_en: 'AP-7 to Almería city, exit 460; in the old town.',
    url: 'https://www.museosdeandalucia.es/web/conjuntomonumentallaalcazabaalmeria/informacion-general',
    desc_es: 'Segunda mayor fortaleza musulmana de España, fundada en el s. X por Abderramán III.',
    desc_en: 'Second largest Muslim fortress in Spain, founded in the 10th c. by Abd al-Rahman III.', anchor: 'ag-pueblos' },
  { subcat: 'islamico', name_es: 'Aljibes árabes de Jayrán (Almería)', name_en: 'Jayrán Arab cisterns (Almería)',
    km: 90, comoLlegar_es: 'Almería capital, calle Tenor Iribarne, junto al Centro Andaluz de Flamenco.', comoLlegar_en: 'Almería city, Tenor Iribarne street, next to the Centro Andaluz de Flamenco.',
    desc_es: 'Aljibes del s. XI que abastecían a la medina almeriense, hoy peña flamenca visitable.',
    desc_en: '11th-century cisterns that supplied the medina, now a visitable flamenco hall.' },
  { subcat: 'islamico', name_es: 'Murallas de Jayrán (Almería)', name_en: 'Walls of Jayrán (Almería)',
    km: 90, comoLlegar_es: 'Almería capital, suben desde la Alcazaba por el cerro de San Cristóbal.', comoLlegar_en: 'Almería city, climb from the Alcazaba up San Cristóbal hill.',
    desc_es: 'Lienzo de muralla del s. XI mandado construir por el rey taifa Jayrán.',
    desc_en: '11th-century wall section commissioned by the Taifa king Jayrán.' },
  { subcat: 'islamico', name_es: 'Baños árabes de Alhama de Almería', name_en: 'Arab baths of Alhama de Almería',
    km: 110, comoLlegar_es: 'AP-7 + A-92 dirección Guadix, salida Alhama de Almería.', comoLlegar_en: 'AP-7 + A-92 towards Guadix, Alhama de Almería exit.',
    desc_es: 'Baños del s. XII conservados bajo el balneario actual.',
    desc_en: '12th-century baths preserved beneath the current spa.' },

  // --- Patrimonio romano ---
  { subcat: 'romano', name_es: 'Teatro Romano de Cartagena', name_en: 'Roman Theatre of Cartagena',
    km: 115, comoLlegar_es: 'AP-7 dirección Murcia/Cartagena; museo junto al Ayuntamiento.', comoLlegar_en: 'AP-7 towards Murcia/Cartagena; museum next to the Town Hall.',
    url: 'https://teatroromano.cartagena.es/',
    desc_es: 'Teatro romano del s. I a.C. con museo diseñado por Rafael Moneo.',
    desc_en: '1st-century BC Roman theatre with a museum designed by Rafael Moneo.', anchor: 'ag-pueblos' },
  { subcat: 'romano', name_es: 'Barrio del Foro Romano (Molinete)', name_en: 'Roman Forum Quarter (Molinete)',
    km: 115, comoLlegar_es: 'Cartagena, cerro del Molinete en pleno casco histórico.', comoLlegar_en: 'Cartagena, Molinete hill in the heart of the old town.',
    url: 'https://puertodeculturas.cartagena.es/',
    desc_es: 'Conjunto arqueológico con foro, curia y termas romanas musealizadas.',
    desc_en: 'Archaeological site with forum, curia and Roman baths under cover.' },
  { subcat: 'romano', name_es: 'Decumano Romano de Cartagena', name_en: 'Roman Decumanus of Cartagena',
    km: 115, comoLlegar_es: 'Cartagena, calle Honda, en el casco histórico.', comoLlegar_en: 'Cartagena, Honda street, in the old town.',
    url: 'https://puertodeculturas.cartagena.es/',
    desc_es: 'Tramo de la calzada principal romana y termas asociadas.',
    desc_en: 'Section of the main Roman road and associated baths.' },
  { subcat: 'romano', name_es: 'Anfiteatro Romano de Cartagena', name_en: 'Roman Amphitheatre of Cartagena',
    km: 115, comoLlegar_es: 'Cartagena, junto a la plaza de toros, sobre el cerro de la Concepción.', comoLlegar_en: 'Cartagena, next to the bullring, on Concepción hill.',
    desc_es: 'Anfiteatro del s. I parcialmente visible bajo la plaza de toros del s. XIX.',
    desc_en: '1st-century amphitheatre partially visible beneath the 19th-century bullring.' },
  { subcat: 'romano', name_es: 'Casa de la Fortuna (Cartagena)', name_en: 'House of Fortune (Cartagena)',
    km: 115, comoLlegar_es: 'Cartagena, Plaza Risueño, en el casco histórico.', comoLlegar_en: 'Cartagena, Plaza Risueño, in the old town.',
    url: 'https://puertodeculturas.cartagena.es/',
    desc_es: 'Domus romana del s. I a.C. con pinturas murales y pavimentos originales.',
    desc_en: '1st-century BC Roman domus with original wall paintings and floors.' },
  { subcat: 'romano', name_es: 'Yacimiento romano de Villaricos', name_en: 'Roman site of Villaricos',
    km: 18, comoLlegar_es: 'A-332 a Cuevas del Almanzora y desvío a Villaricos.', comoLlegar_en: 'A-332 to Cuevas del Almanzora and turn-off to Villaricos.',
    desc_es: 'Restos de la Baria romana sobre la fenicia: factoría de salazones y necrópolis.',
    desc_en: 'Roman Baria over the Phoenician town: salting factory and necropolis.' },

  // --- Cuevas y geología ---
  { subcat: 'cuevas', name_es: 'Geoda Gigante de Pulpí', name_en: 'Giant Geode of Pulpí',
    km: 30, comoLlegar_es: 'AP-7 salida 537 Pulpí; mina Rica señalizada desde Pilar de Jaravía.', comoLlegar_en: 'AP-7 exit 537 Pulpí; Rica mine signposted from Pilar de Jaravía.',
    url: 'https://geodapulpi.es/',
    desc_es: 'Geoda de cristales de yeso de 8 m, la mayor de Europa visitable.',
    desc_en: '8-metre gypsum crystal geode, the largest visitable in Europe.', anchor: 'ag-actividades' },
  { subcat: 'cuevas', name_es: 'Karst en Yesos de Sorbas (Cuevas)', name_en: 'Sorbas Gypsum Karst (caves)',
    km: 50, comoLlegar_es: 'AP-7 salida 494 Sorbas; centro de visitantes en Cariatiz.', comoLlegar_en: 'AP-7 exit 494 Sorbas; visitor centre in Cariatiz.',
    url: 'https://www.cuevasdesorbas.com/',
    desc_es: 'Paraje natural con cuevas y formaciones de yeso únicas, con visitas guiadas.',
    desc_en: 'Natural reserve with unique gypsum caves and formations, with guided tours.', anchor: 'ag-actividades' },
  { subcat: 'cuevas', name_es: 'Cueva de los Letreros (Vélez-Blanco)', name_en: 'Cave of Los Letreros (Vélez-Blanco)',
    km: 105, comoLlegar_es: 'AP-7 + A-7 + A-317 a Vélez-Blanco; visita con guía desde el pueblo.', comoLlegar_en: 'AP-7 + A-7 + A-317 to Vélez-Blanco; guided visit from the village.',
    desc_es: 'Abrigo con pinturas rupestres Patrimonio Mundial, incluyendo el Indalo.',
    desc_en: 'Rock shelter with World Heritage cave paintings, including the Indalo figure.' },
  { subcat: 'cuevas', name_es: 'Cuevas de Almanzora (casas-cueva)', name_en: 'Almanzora cave dwellings',
    km: 22, comoLlegar_es: 'A-332 a Cuevas del Almanzora; barrio de cuevas en el casco urbano.', comoLlegar_en: 'A-332 to Cuevas del Almanzora; cave district in the town centre.',
    desc_es: 'Barrio histórico de viviendas excavadas en la roca, algunas habitadas.',
    desc_en: 'Historic district of rock-cut dwellings, some still inhabited.' },
  { subcat: 'cuevas', name_es: 'Mesa Roldán (Carboneras)', name_en: 'Mesa Roldán (Carboneras)',
    km: 50, comoLlegar_es: 'AP-7 salida 494 + AL-5106 a Carboneras; pista al faro y a la mesa.', comoLlegar_en: 'AP-7 exit 494 + AL-5106 to Carboneras; track to the lighthouse and the mesa.',
    desc_es: 'Volcán fósil de cima plana con vistas a la playa de los Muertos.',
    desc_en: 'Flat-topped fossil volcano with views over Playa de los Muertos.' },
  { subcat: 'cuevas', name_es: 'Gredas de Bolnuevo (Mazarrón)', name_en: 'Bolnuevo erosions (Mazarrón)',
    km: 80, comoLlegar_es: 'AP-7 dirección Murcia, salida Mazarrón; junto a la playa de Bolnuevo.', comoLlegar_en: 'AP-7 towards Murcia, Mazarrón exit; next to Bolnuevo beach.',
    desc_es: 'Formaciones de arenisca esculpidas por la erosión, paisaje lunar junto al mar.',
    desc_en: 'Wind-sculpted sandstone formations, a lunar landscape by the sea.', anchor: 'ag-pueblos' },
  { subcat: 'cuevas', name_es: 'Desierto de Tabernas', name_en: 'Tabernas Desert',
    km: 95, comoLlegar_es: 'AP-7 + A-92 dirección Guadix; miradores en la N-340A.', comoLlegar_en: 'AP-7 + A-92 towards Guadix; viewpoints on the N-340A.',
    desc_es: 'Único desierto semiárido de Europa continental, paisaje de westerns.',
    desc_en: 'The only semi-arid desert in mainland Europe, a western film landscape.', anchor: 'ag-actividades' },

  // --- Faros y miradores ---
  { subcat: 'faros', name_es: 'Faro de Mesa Roldán (Carboneras)', name_en: 'Mesa Roldán Lighthouse (Carboneras)',
    km: 50, comoLlegar_es: 'AP-7 salida 494 a Carboneras; pista hasta el faro sobre la mesa volcánica.', comoLlegar_en: 'AP-7 exit 494 to Carboneras; track to the lighthouse atop the volcanic mesa.',
    desc_es: 'Faro de 1863 sobre acantilado, escenario de Juego de Tronos.',
    desc_en: '1863 lighthouse on a cliff, a Game of Thrones filming location.' },
  { subcat: 'faros', name_es: 'Faro de Cabo de Gata', name_en: 'Cabo de Gata Lighthouse',
    km: 100, comoLlegar_es: 'AP-7 salida 467 + AL-3115 atravesando las salinas hasta el cabo.', comoLlegar_en: 'AP-7 exit 467 + AL-3115 across the salt flats to the cape.',
    desc_es: 'Faro en el extremo sureste peninsular, junto al Arrecife de las Sirenas.',
    desc_en: 'Lighthouse at the southeasternmost tip of the peninsula, next to the Mermaids Reef.', anchor: 'ag-mar-playas' },
  { subcat: 'faros', name_es: 'Faro de la Polacra (Cabo de Gata)', name_en: 'La Polacra Lighthouse (Cabo de Gata)',
    km: 80, comoLlegar_es: 'AP-7 + A-7 a Níjar; pista desde Rodalquilar/La Isleta del Moro.', comoLlegar_en: 'AP-7 + A-7 to Níjar; track from Rodalquilar/La Isleta del Moro.',
    desc_es: 'Faro a 281 m sobre el mar, uno de los más altos de España.',
    desc_en: 'Lighthouse 281 m above the sea, one of the tallest in Spain.' },
  { subcat: 'faros', name_es: 'Faro de Garrucha', name_en: 'Garrucha Lighthouse',
    km: 10, comoLlegar_es: 'AL-7107 dirección Garrucha; en el extremo sur del puerto.', comoLlegar_en: 'AL-7107 towards Garrucha; at the southern end of the port.',
    desc_es: 'Faro decimonónico junto al puerto pesquero de Garrucha.',
    desc_en: '19th-century lighthouse next to Garrucha fishing port.' },
  { subcat: 'faros', name_es: 'Mirador de la Amatista (Cabo de Gata)', name_en: 'La Amatista Viewpoint (Cabo de Gata)',
    km: 75, comoLlegar_es: 'A-7 a Carboneras y carretera de la costa AL-5106 hacia La Isleta.', comoLlegar_en: 'A-7 to Carboneras and coast road AL-5106 towards La Isleta.',
    desc_es: 'Mirador sobre acantilados volcánicos con vistas a la costa de Níjar.',
    desc_en: 'Cliff-top viewpoint over volcanic coast facing Níjar shoreline.' },
  { subcat: 'faros', name_es: 'Mirador del Arrecife de las Sirenas', name_en: 'Mermaids Reef Viewpoint',
    km: 100, comoLlegar_es: 'Junto al Faro de Cabo de Gata, al final de la AL-3115.', comoLlegar_en: 'Next to the Cabo de Gata lighthouse, at the end of the AL-3115.',
    desc_es: 'Mirador sobre rocas volcánicas donde según la leyenda cantaban las sirenas.',
    desc_en: 'Viewpoint over volcanic rocks where legend says the mermaids sang.', anchor: 'ag-mar-playas' },
  { subcat: 'faros', name_es: 'Mirador de la Granatilla (Carboneras)', name_en: 'La Granatilla Viewpoint (Carboneras)',
    km: 45, comoLlegar_es: 'AP-7 salida 494 a Carboneras; pista costera al sur del pueblo.', comoLlegar_en: 'AP-7 exit 494 to Carboneras; coastal track south of the village.',
    desc_es: 'Mirador sobre la costa virgen entre Carboneras y Mesa Roldán.',
    desc_en: 'Viewpoint over the unspoilt coast between Carboneras and Mesa Roldán.' },

  // --- Naturaleza singular ---
  { subcat: 'naturaleza', name_es: 'Salinas de Cabo de Gata', name_en: 'Cabo de Gata Salt Pans',
    km: 95, comoLlegar_es: 'AP-7 salida 467 + AL-3115 dirección Cabo de Gata; observatorios señalizados.', comoLlegar_en: 'AP-7 exit 467 + AL-3115 towards Cabo de Gata; signposted observatories.',
    url: 'https://www.juntadeandalucia.es/medioambiente/portal/areas-tematicas/espacios-protegidos/legislacion-autonomica-nacional/parques-naturales/parque-natural-cabo-de-gata-nijar',
    desc_es: 'Humedal con flamencos rosas y más de 100 especies de aves.',
    desc_en: 'Wetland with pink flamingos and over 100 bird species.', anchor: 'ag-mar-playas' },
  { subcat: 'naturaleza', name_es: 'Punta Entinas-Sabinar', name_en: 'Punta Entinas-Sabinar Reserve',
    km: 165, comoLlegar_es: 'AP-7 + A-7 dirección Roquetas/El Ejido, salida Almerimar.', comoLlegar_en: 'AP-7 + A-7 towards Roquetas/El Ejido, Almerimar exit.',
    desc_es: 'Paraje natural con dunas, salinas y avifauna entre Roquetas y Almerimar.',
    desc_en: 'Natural reserve with dunes, salt pans and birdlife between Roquetas and Almerimar.' },
  { subcat: 'naturaleza', name_es: 'Observatorio de Calar Alto (Gérgal)', name_en: 'Calar Alto Observatory (Gérgal)',
    km: 130, comoLlegar_es: 'AP-7 + A-92 salida Gérgal; pista de montaña a 2168 m.', comoLlegar_en: 'AP-7 + A-92 Gérgal exit; mountain track at 2,168 m.',
    url: 'https://www.caha.es/',
    desc_es: 'Observatorio hispano-alemán con visitas guiadas, el mayor del continente europeo.',
    desc_en: 'Spanish-German observatory with guided tours, the largest in continental Europe.', anchor: 'ag-actividades' },
  { subcat: 'naturaleza', name_es: 'Sierra Cabrera', name_en: 'Sierra Cabrera',
    km: 15, comoLlegar_es: 'AP-7 salida 555 hacia Turre; pistas hacia Cortijo Cabrera.', comoLlegar_en: 'AP-7 exit 555 towards Turre; tracks towards Cortijo Cabrera.',
    desc_es: 'Sierra litoral entre Mojácar y Turre, con senderos y miradores al mar.',
    desc_en: 'Coastal mountains between Mojácar and Turre, with trails and sea viewpoints.', anchor: 'ag-actividades' },
  { subcat: 'naturaleza', name_es: 'Playa de los Muertos (Carboneras)', name_en: 'Playa de los Muertos (Carboneras)',
    km: 50, comoLlegar_es: 'AP-7 salida 494 a Carboneras; aparcamiento sobre el acantilado, bajada a pie 20 min.', comoLlegar_en: 'AP-7 exit 494 to Carboneras; clifftop car park, 20-min walk down.',
    desc_es: 'Cala de cantos blancos y agua turquesa, considerada de las mejores de España.',
    desc_en: 'White pebble cove with turquoise water, often ranked among Spain\'s best beaches.', anchor: 'ag-mar-playas' },
  { subcat: 'naturaleza', name_es: 'Parque Natural Sierra María-Los Vélez', name_en: 'Sierra María-Los Vélez Natural Park',
    km: 110, comoLlegar_es: 'AP-7 + A-7 + A-317 hasta Vélez-Blanco/María.', comoLlegar_en: 'AP-7 + A-7 + A-317 to Vélez-Blanco/María.',
    url: 'https://www.juntadeandalucia.es/medioambiente/portal/areas-tematicas/espacios-protegidos/legislacion-autonomica-nacional/parques-naturales/parque-natural-sierra-maria-los-velez',
    desc_es: 'Sierra de montaña media con bosques de pino laricio y rapaces.',
    desc_en: 'Mid-mountain range with black pine forests and raptors.' },
  { subcat: 'naturaleza', name_es: 'Isla de Terreros y Negra (Pulpí)', name_en: 'Terreros and Negra Islands (Pulpí)',
    km: 25, comoLlegar_es: 'AP-7 salida 537 Pulpí, hasta San Juan de los Terreros; visibles desde la playa.', comoLlegar_en: 'AP-7 exit 537 Pulpí, to San Juan de los Terreros; visible from the beach.',
    desc_es: 'Pequeños islotes volcánicos frente a San Juan de los Terreros.',
    desc_en: 'Small volcanic islets off San Juan de los Terreros beach.' },

  // --- Atracciones familiares ---
  { subcat: 'familia', name_es: 'Oasys MiniHollywood (Tabernas)', name_en: 'Oasys MiniHollywood (Tabernas)',
    km: 90, comoLlegar_es: 'AP-7 + A-92 salida 376, sobre la N-340A en pleno desierto.', comoLlegar_en: 'AP-7 + A-92 exit 376, on the N-340A in the middle of the desert.',
    url: 'https://www.oasysparquetematico.com/',
    desc_es: 'Poblado del oeste con espectáculos, reserva zoológica y piscinas.',
    desc_en: 'Western town with shows, zoo reserve and swimming pools.', anchor: 'ag-actividades' },
  { subcat: 'familia', name_es: 'Fort Bravo / Texas Hollywood (Tabernas)', name_en: 'Fort Bravo / Texas Hollywood (Tabernas)',
    km: 90, comoLlegar_es: 'AP-7 + A-92 salida Tabernas; señalizado desde la N-340A.', comoLlegar_en: 'AP-7 + A-92 Tabernas exit; signposted from the N-340A.',
    url: 'https://fortbravo.org/',
    desc_es: 'Set de cine con poblado mexicano, fuerte y campamento indio.',
    desc_en: 'Film set with Mexican village, fort and Native American camp.', anchor: 'ag-actividades' },
  { subcat: 'familia', name_es: 'Western Leone (Tabernas)', name_en: 'Western Leone (Tabernas)',
    km: 90, comoLlegar_es: 'AP-7 + A-92 dirección Guadix; señalizado en la N-340A.', comoLlegar_en: 'AP-7 + A-92 towards Guadix; signposted on the N-340A.',
    desc_es: 'Set de rodaje de "Hasta que llegó su hora" de Sergio Leone.',
    desc_en: 'Original set of Sergio Leone\'s "Once Upon a Time in the West".' },
  { subcat: 'familia', name_es: 'Aquarium Costa de Almería (Roquetas)', name_en: 'Aquarium Costa de Almería (Roquetas)',
    km: 165, comoLlegar_es: 'AP-7 + A-7 dirección Roquetas de Mar.', comoLlegar_en: 'AP-7 + A-7 towards Roquetas de Mar.',
    url: 'https://www.aquariumcostadealmeria.com/',
    desc_es: 'Acuario con tiburones, mantarrayas y tanques mediterráneos.',
    desc_en: 'Aquarium with sharks, rays and Mediterranean tanks.' },
  { subcat: 'familia', name_es: 'Mariposario de Vícar', name_en: 'Vícar Butterfly Park',
    km: 155, comoLlegar_es: 'AP-7 + A-7 dirección El Ejido, salida Vícar.', comoLlegar_en: 'AP-7 + A-7 towards El Ejido, Vícar exit.',
    desc_es: 'Mariposario tropical con cientos de especies en vuelo libre.',
    desc_en: 'Tropical butterfly park with hundreds of free-flying species.' },
  { subcat: 'familia', name_es: 'Parque de las Familias (Almería capital)', name_en: 'Parque de las Familias (Almería)',
    km: 90, comoLlegar_es: 'AP-7 salida 460 a Almería; junto al paseo marítimo del Zapillo.', comoLlegar_en: 'AP-7 exit 460 to Almería; next to the Zapillo seafront promenade.',
    desc_es: 'Gran parque urbano frente al mar con zonas de juegos y patinaje.',
    desc_en: 'Large seafront urban park with play areas and skating zones.' },
  { subcat: 'familia', name_es: 'Refugios de la Guerra Civil (Almería capital)', name_en: 'Spanish Civil War Shelters (Almería)',
    km: 90, comoLlegar_es: 'Almería centro, Plaza Manuel Pérez García; visita guiada con reserva.', comoLlegar_en: 'Almería centre, Plaza Manuel Pérez García; guided visit by reservation.',
    url: 'https://www.turismodealmeria.org/',
    desc_es: 'Más de 4 km de túneles subterráneos visitables de la Guerra Civil.',
    desc_en: 'Over 4 km of visitable Civil War underground tunnels.' },
  { subcat: 'familia', name_es: 'Museo ARQUA (Cartagena)', name_en: 'ARQUA Museum (Cartagena)',
    km: 115, comoLlegar_es: 'AP-7 dirección Cartagena; junto al puerto, frente al edificio del Ayuntamiento.', comoLlegar_en: 'AP-7 towards Cartagena; next to the port, opposite the Town Hall building.',
    url: 'https://www.cultura.gob.es/mnarqua/home.html',
    desc_es: 'Museo Nacional de Arqueología Subacuática con el tesoro de la fragata Mercedes.',
    desc_en: 'National Museum of Underwater Archaeology with the Mercedes frigate treasure.' },
  { subcat: 'familia', name_es: 'Terra Natura Murcia', name_en: 'Terra Natura Murcia',
    km: 140, comoLlegar_es: 'AP-7 dirección Murcia capital; zona oeste de la ciudad.', comoLlegar_en: 'AP-7 towards Murcia city; western part of the city.',
    url: 'https://murcia.terranatura.com/',
    desc_es: 'Parque zoológico con más de 300 animales en hábitats naturalizados.',
    desc_en: 'Zoological park with over 300 animals in naturalised habitats.' },
];

const SUBCATS = [
  { id: 'yacimientos', es: 'Yacimientos arqueológicos', en: 'Archaeological sites', icon: '🏺', hi: 'indalo' },
  { id: 'castillos',   es: 'Castillos y fortalezas',     en: 'Castles & fortresses', icon: '🏰', hi: 'shield' },
  { id: 'islamico',    es: 'Patrimonio islámico',        en: 'Islamic heritage',     icon: '☪', hi: 'star' },
  { id: 'romano',      es: 'Patrimonio romano',          en: 'Roman heritage',       icon: '🏛️', hi: 'buildings' },
  { id: 'cuevas',      es: 'Cuevas y geología',          en: 'Caves & geology',      icon: '🕳️', hi: 'mountain' },
  { id: 'faros',       es: 'Faros y miradores',          en: 'Lighthouses & viewpoints', icon: '🗼', hi: 'pin' },
  { id: 'naturaleza',  es: 'Naturaleza singular',        en: 'Singular nature',      icon: '🌿', hi: 'olive' },
  { id: 'familia',     es: 'Atracciones familiares',     en: 'Family attractions',   icon: '🎢', hi: 'ticket' },
];

const PlacesOfInterestAtlas = ({ lang }) => {
  if (!PLACES_OF_INTEREST || PLACES_OF_INTEREST.length === 0) {
    return <p className="ag-para ag-para-note">{lang === 'es' ? 'Atlas en preparación, estamos curando la lista. Disponible muy pronto.' : 'Atlas in preparation, we are curating the list. Available very soon.'}</p>;
  }
  return (
    <div className="ag-poi-atlas">
      {SUBCATS.map(sc => {
        const items = PLACES_OF_INTEREST.filter(p => p.subcat === sc.id);
        if (items.length === 0) return null;
        return (
          <div key={sc.id} className="ag-poi-cat">
            <h3 className="ag-poi-cat-title">
              <span className="ag-poi-cat-icon" aria-hidden="true"><HiIcon name={sc.hi} size={18} /></span>
              <span>{lang === 'es' ? sc.es : sc.en}</span>
              <span className="ag-poi-cat-count">{items.length}</span>
            </h3>
            <ul className="ag-poi-grid">
              {items.slice().sort((x, y) => (Number(x.km) || 0) - (Number(y.km) || 0)).map((p, i) => {
                const name = lang === 'es' ? p.name_es : (p.name_en || p.name_es);
                const desc = lang === 'es' ? p.desc_es : (p.desc_en || p.desc_es);
                const url = p.url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
                const how = lang === 'es' ? (p.comoLlegar_es || p.comoLlegar_en) : (p.comoLlegar_en || p.comoLlegar_es);
                return (
                  <li key={i} className="ag-poi-card">
                    <div className="ag-poi-card-head">
                      <a className="ag-poi-name" href={url} target="_blank" rel="noopener noreferrer">{name}</a>
                      <span className="ag-poi-km">{p.km} km</span>
                    </div>
                    {desc && <p className="ag-poi-desc">{desc}</p>}
                    {how && (
                      <p className="ag-poi-how">
                        <span className="ag-poi-how-tag">{lang === 'es' ? 'Cómo llegar' : 'Getting there'}</span>
                        {iconifyText(how)}
                      </p>
                    )}
                    {p.anchor && (
                      <a className="ag-poi-anchor" href={`#${p.anchor}`}>{lang === 'es' ? 'ver en la guía' : 'see in the guide'} ↓</a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
};

const CatGroup = ({ cat, places, lang }) => {
  const [open, setOpen] = React.useState(false);
  const featured = places
    .filter(p => p.featured)
    .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));
  const rest = places.filter(p => !p.featured);
  const renderPlace = (p) => {
    const mapHref = p.url
      || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' Almería')}`;
    return (
      <li key={p.id} className={`ag-place${p.featured ? ' is-featured' : ''}`}>
        <div className="ag-place-main">
          {p.featured && <span className="ag-place-star" title={lang === 'es' ? 'Imperdible' : 'Must-see'} aria-hidden="true"><HiIcon name="spark" size="1em" /></span>}
          <span className="ag-place-name">{p.name}</span>
          {p.tier && <span className="ag-place-tier">{p.tier}</span>}
          {typeof p.rating === 'number' && (
            <span className="ag-place-rating" title={lang === 'es' ? 'Valoración Google' : 'Google rating'}>
              <HiIcon name="star-fill" size={13} style={{ verticalAlign: '-2px', marginRight: 2 }} /> {p.rating.toFixed(1)}
            </span>
          )}
          {(lang === 'es' ? p.discount_es : p.discount_en) && (
            <span className="ag-place-discount"><HiIcon name="ticket" size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />{lang === 'es' ? 'Descuento huésped' : 'Guest discount'}</span>
          )}
        </div>
        {(lang === 'es' ? p.discount_es : p.discount_en) && (
          <span className="ag-place-discount-detail">
            <HiIcon name="ticket" size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            {lang === 'es' ? p.discount_es : p.discount_en}
          </span>
        )}
        {(p.desc || p.desc_en) && (
          <span className="ag-place-desc">
            {iconifyText(lang === 'en' && p.desc_en ? p.desc_en : p.desc)}
            {p.dist && <span className="ag-place-dist"> · {p.dist}</span>}
          </span>
        )}
        {p.specialty && (
          <span className="ag-place-specialty">
            <span className="ag-place-specialty-tag">{lang === 'es' ? 'Pide:' : 'Order:'}</span>
            {' '}{p.specialty}
          </span>
        )}
        {p.best && (
          <span className="ag-place-best">
            <span className="ag-place-best-tag">{lang === 'es' ? 'Lo mejor:' : 'Highlight:'}</span>
            {' '}{p.best}
          </span>
        )}
        {p.tip && (
          <span className="ag-place-tip">
            <span className="ag-place-tip-tag">{lang === 'es' ? 'Tip:' : 'Tip:'}</span>
            {' '}{p.tip}
          </span>
        )}
        {Array.isArray(p.events) && p.events.length > 0 && (
          <div className="ag-place-events">
            <span className="ag-place-events-tag">
              {lang === 'es' ? 'Fiestas y eventos' : 'Festivals & events'}
            </span>
            <ul className="ag-place-events-list">
              {p.events.map((e, i) => (
                <li key={i} className="ag-place-event">
                  <span className="ag-place-event-name">{e.name}</span>
                  {e.when && <span className="ag-place-event-when"> · {e.when}</span>}
                  {e.d && <span className="ag-place-event-desc">, {e.d}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
        {p.services && (
          <span className="ag-place-services" aria-label={lang === 'es' ? 'Servicios' : 'Services'}>
            {iconifyText(p.services)}
          </span>
        )}
        {p.access && (
          <span className="ag-place-access" aria-label={lang === 'es' ? 'Acceso' : 'Access'}>
            {iconifyText(p.access)}
          </span>
        )}
        {p.level && (
          <span className="ag-place-level">
            <span className="ag-place-level-tag">{lang === 'es' ? 'Dificultad:' : 'Level:'}</span>
            {' '}{p.level}
          </span>
        )}
        <a className="ag-place-link" href={mapHref} target="_blank" rel="noopener">
          {lang === 'es' ? 'Cómo llegar' : 'Directions'} <span aria-hidden="true">↗</span>
        </a>
      </li>
    );
  };
  return (
    <div className={`ag-cat-group ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="ag-cat-h"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        <span className="ag-cat-dot" style={{ background: cat.color }} aria-hidden="true">
          <span className="ag-cat-icon"><HiIcon name={cat.hi} size={16} /></span>
        </span>
        <span className="ag-cat-label">{cat[lang]}</span>
        <span className="ag-cat-count">{places.length}</span>
        <span className={`ag-cat-chev ${open ? 'open' : ''}`} aria-hidden="true">↓</span>
      </button>
      <div className="ag-cat-body" aria-hidden={!open}>
        <div className="ag-cat-body-inner">
          {featured.length > 0 && (
            <>
              <div className="ag-cat-sub-h">
                <span className="ag-cat-sub-star" aria-hidden="true"><HiIcon name="spark" size="1em" /></span>
                {lang === 'es' ? 'Imperdibles' : 'Must-see'}
              </div>
              <ul className="ag-places ag-places-featured">
                {featured.map(renderPlace)}
              </ul>
            </>
          )}
          {rest.length > 0 && (
            <>
              {featured.length > 0 && (
                <div className="ag-cat-sub-h ag-cat-sub-h-rest">
                  {lang === 'es' ? 'Más recomendaciones' : 'More recommendations'}
                </div>
              )}
              <ul className="ag-places ag-places-compact">
                {rest.map(p => (
                  <CompactPlaceItem key={p.id} p={p} lang={lang} />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ================================================================
// GuestDiscounts, lista de proveedores con descuento exclusivo para
// huéspedes de Hestía. Se nutre directamente de PLACES: cualquier
// entrada con discount_es/discount_en aparece aquí automáticamente,
// sin duplicar datos. Para añadir un proveedor nuevo, solo hace falta
// añadir esos dos campos a su entrada en PLACES (o crear una entrada
// nueva si el proveedor todavía no está en la guía).
// ================================================================
const GuestDiscounts = ({ lang }) => {
  const list = PLACES.filter(p => p.discount_es);
  if (!list.length) return null;
  return (
    <ul className="ag-places ag-discounts-list">
      {list.map(p => {
        const mapHref = p.url
          || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' Almería')}`;
        return (
          <li key={p.id} className="ag-place is-featured">
            <div className="ag-place-main">
              <span className="ag-place-star" aria-hidden="true"><HiIcon name="spark" size="1em" /></span>
              <span className="ag-place-name">{p.name}</span>
              {typeof p.rating === 'number' && (
                <span className="ag-place-rating" title={lang === 'es' ? 'Valoración Google' : 'Google rating'}>
                  <HiIcon name="star-fill" size={13} style={{ verticalAlign: '-2px', marginRight: 2 }} /> {p.rating.toFixed(1)}
                </span>
              )}
            </div>
            <span className="ag-place-discount-detail">
              <HiIcon name="ticket" size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {lang === 'es' ? p.discount_es : p.discount_en}
            </span>
            {p.desc && <span className="ag-place-desc">{iconifyText(p.desc)}</span>}
            <a className="ag-place-link" href={mapHref} target="_blank" rel="noopener">
              {lang === 'es' ? 'Ver web' : 'Visit website'} <span aria-hidden="true">↗</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
};

// ================================================================
// Top5BeachesBand, cinta destacada con las cinco playas top.
// Cada card lleva al "Cómo llegar" de Google Maps + "Ver fotos"
// (Google Imágenes con la búsqueda) como pequeña vista previa.
// ================================================================
const Top5BeachesBand = ({ places, lang }) => {
  const tops = places
    .filter(p => p.top5)
    .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));
  if (!tops.length) return null;
  return (
    <div className="ag-top5">
      <div className="ag-top5-head">
        <span className="eyebrow">{lang === 'es' ? 'Lo que no te puedes perder' : 'Don\'t-miss spots'}</span>
        <h3 className="ag-h3" style={{ margin: 0 }}>
          {lang === 'es' ? 'Top 5 playas de la zona' : 'Top 5 beaches around'}
        </h3>
      </div>
      <ol className="ag-top5-list">
        {tops.map(p => {
          const mapHref = p.url
            || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' Almería')}`;
          const photosHref = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(p.name + ' Almería')}`;
          return (
            <li key={p.id} className="ag-top5-item">
              <span className="ag-top5-num">{String(p.featuredOrder).padStart(2, '0')}</span>
              <a
                className="ag-top5-photo"
                href={photosHref}
                target="_blank" rel="noopener"
                aria-label={lang === 'es' ? `Ver fotos de ${p.name}` : `See photos of ${p.name}`}
                title={lang === 'es' ? 'Abrir en Google Imágenes' : 'Open in Google Images'}
              >
                <span className="ag-top5-photo-icon" aria-hidden="true"><HiIcon name="camera" size={16} /></span>
                <span className="ag-top5-photo-label">{lang === 'es' ? 'Ver fotos' : 'Photos'}</span>
              </a>
              <div className="ag-top5-text">
                <div className="ag-top5-name-row">
                  <span className="ag-top5-name">{p.name}</span>
                  {typeof p.rating === 'number' && (
                    <span className="ag-top5-rating"><HiIcon name="star-fill" size={13} style={{ verticalAlign: '-2px', marginRight: 2 }} /> {p.rating.toFixed(1)}</span>
                  )}
                </div>
                {p.desc && <span className="ag-top5-desc">{iconifyText(p.desc)}</span>}
                {p.services && (
                  <span className="ag-top5-meta">
                    <em>{lang === 'es' ? 'Servicios:' : 'Services:'}</em> {iconifyText(p.services)}
                  </span>
                )}
                {p.access && (
                  <span className="ag-top5-meta">
                    <em>{lang === 'es' ? 'Acceso:' : 'Access:'}</em> {iconifyText(p.access)}
                  </span>
                )}
                <div className="ag-top5-links">
                  <a href={mapHref} target="_blank" rel="noopener">
                    {lang === 'es' ? 'Cómo llegar' : 'Directions'} <span aria-hidden="true">↗</span>
                  </a>
                  <a href={photosHref} target="_blank" rel="noopener">
                    {lang === 'es' ? 'Saber más' : 'Read more'} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

// ================================================================
// DAY_PLANS, itinerarios de un día curados por Alex y Fran.
// Tres grupos: madrugadores (amanecer), día completo (mañana+
// comida+tarde) y tarde-noche (cena en sitio bonito). Cada plan
// es una card plegable con timeline + consejo.
// ================================================================
const DAY_PLAN_GROUPS = {
  morning:  { es: 'Madrugadores',   en: 'Early birds',   sub_es: 'Empezar al amanecer y terminar comiendo',     sub_en: 'Start at sunrise, finish over lunch' },
  fullday:  { es: 'Día completo',   en: 'Full-day',      sub_es: 'Mañana, comida y tarde sin prisas',           sub_en: 'Morning, lunch, afternoon, unhurried' },
  evening:  { es: 'Tarde-noche',    en: 'Evening',       sub_es: 'Atardecer, cena y un sitio especial',         sub_en: 'Sunset, dinner and a beautiful night spot' },
};

// ================================================================
// ICONIC_DISHES: platos típicos de Almería, Murcia y Levante
// almeriense que merecen ser pedidos por nombre. Cada plato lista los
// sitios concretos donde probarlo (placeIds apuntan a PLACES; los
// platos murcianos no tienen referencia local, se sugiere zona).
// Renderiza al inicio de la sección Sabores (web + PDF).
// ================================================================
const ICONIC_DISHES = [
  { id:'gurullos', icon:'🍝',
    name_es:'Gurullos almerienses', name_en:'Almerían gurullos',
    region_es:'Almería · Levante', region_en:'Almería · Levante',
    desc_es:'Pasta artesana parecida a un fideo de pellizco, guisada con conejo, pulpo o sepia. Plato de campo, cuchara contundente.',
    desc_en:'Hand-pinched pasta cooked with rabbit, octopus or cuttlefish. A robust country dish.',
    placeIds:['terraza-carmona','regio-restaurante','casa-egea'] },
  { id:'olla-trigo', icon:'🍲',
    name_es:'Olla de trigo', name_en:'Wheat stew (olla de trigo)',
    region_es:'Levante almeriense', region_en:'Levante almeriense',
    desc_es:'Guiso de trigo entero con costilla, chorizo, habichuelas y verduras. Receta de pastores, plato de invierno por excelencia.',
    desc_en:'Whole-wheat stew with pork ribs, chorizo, beans and vegetables. An old shepherd recipe, the winter classic.',
    placeIds:['regio-restaurante','casa-egea'] },
  { id:'caldero-almeriense', icon:'🥘',
    name_es:'Caldero almeriense', name_en:'Almerían caldero (rice & fish)',
    region_es:'Almería', region_en:'Almería',
    desc_es:'Arroz cocinado en caldera de hierro con fumet de pescados de roca. Se sirve en dos vuelcos: primero el arroz, luego el pescado con all-i-oli.',
    desc_en:'Rice cooked in a cast-iron pot with rockfish broth. Served in two courses: rice first, fish with garlic mayo after.',
    placeIds:['terraza-carmona'] },
  { id:'gamba-roja', icon:'🦐',
    name_es:'Gamba roja de Garrucha', name_en:'Garrucha red shrimp',
    region_es:'Garrucha · marca de calidad', region_en:'Garrucha · quality label',
    desc_es:'La estrella indiscutible del litoral. Carne dulce, intensa, casi cremosa. Solo a la plancha con sal gorda, sin más.',
    desc_en:'The undisputed star of the coast. Sweet, intense, almost creamy flesh. Just grilled with coarse salt, no embellishment.',
    tip_es:'Temporada fuerte enero-junio. Es cara (90-160 €/kg según pieza). Pídela según vaya la lonja del día.',
    tip_en:'Peak season January-June. Pricey (€90-160/kg). Order it depending on the day\'s catch.',
    placeIds:['almejero','almadraba','playa-azul','tadeo'] },
  { id:'quisquilla', icon:'🍤',
    name_es:'Quisquilla y camarón de Garrucha', name_en:'Garrucha pink shrimp & prawn',
    region_es:'Garrucha', region_en:'Garrucha',
    desc_es:'Más pequeñas que la gamba roja pero igual de delicadas. La quisquilla viene viva; el camarón se sirve crudo, recién bajado del barco.',
    desc_en:'Smaller than the red shrimp but just as delicate. Quisquilla comes live; camarones are served raw, straight off the boat.',
    placeIds:['rincon-puerto'] },
  { id:'migas', icon:'🌾',
    name_es:'Migas almerienses', name_en:'Almerían migas',
    region_es:'Almería', region_en:'Almería',
    desc_es:'Sémola de pan o harina frita con ajo y aceite, acompañada de tropezones: pimiento, chorizo, sardinas, uvas o naranja. Cada casa tiene su versión.',
    desc_en:'Bread or flour semolina fried with garlic and oil, served with side bites: peppers, chorizo, sardines, grapes or orange. Every house has its version.',
    placeIds:['casa-egea','regio-restaurante'] },
  { id:'atun-almadraba', icon:'🐟',
    name_es:'Atún rojo de almadraba', name_en:'Almadraba bluefin tuna',
    region_es:'Costa · temporada', region_en:'Coast · in season',
    desc_es:'El "ronqueo" del atún (despiece tradicional) se hace en mayo-junio. Tartar, tataki, ventresca a la brasa, encebollado, cada parte se presta a una preparación.',
    desc_en:'The "ronqueo" (traditional bluefin butchering) happens in May-June. Tartar, tataki, grilled belly, with onions, each cut has its preparation.',
    tip_es:'Mayo-junio es el mejor momento. Reserva con días en estos sitios.',
    tip_en:'May-June is peak. Book days ahead at these spots.',
    placeIds:['lua','titos-mojacar','almirez','juan-moreno'] },
  { id:'pescaito-frito', icon:'🍽️',
    name_es:'Pescaíto frito y fritura mixta', name_en:'Fried fish platter',
    region_es:'Toda la costa', region_en:'All along the coast',
    desc_es:'Boquerones, calamares, salmonetes, gambas y rosada en harina de garbanzo. La fritura andaluza por excelencia, a pie de playa.',
    desc_en:'Anchovies, squid, red mullet, prawns and pollock in chickpea flour. The classic Andalusian fry-up, at the beach.',
    placeIds:['maruja','rosado'] },
  { id:'caldero-mar-menor', icon:'🥘',
    name_es:'Caldero del Mar Menor', name_en:'Mar Menor caldero',
    region_es:'Murcia · Mar Menor', region_en:'Murcia · Mar Menor',
    desc_es:'Primo murciano del caldero almeriense: arroz cocinado en caldera con pescados del Mar Menor (mújol, dorada) y salmorreta de ñora. Servido en dos vuelcos.',
    desc_en:'Murcian cousin of the Almería caldero: rice cooked in a pot with Mar Menor fish (grey mullet, sea bream) and ñora-based salmorreta. Two-course service.',
    where_es:'San Pedro del Pinatar y Lo Pagán (Murcia). El plan de día de Lunar Cable Park es la excusa perfecta para comerlo allí.',
    where_en:'San Pedro del Pinatar and Lo Pagán (Murcia). The Lunar Cable Park day plan is the perfect excuse to try it.',
    extLink:'https://www.google.com/maps/search/?api=1&query=Caldero+San+Pedro+del+Pinatar' },
  { id:'paparajotes', icon:'🍋',
    name_es:'Paparajotes (Murcia)', name_en:'Paparajotes (Murcia)',
    region_es:'Murcia · postre', region_en:'Murcia · dessert',
    desc_es:'Hoja de limonero rebozada y frita, espolvoreada con azúcar y canela. El truco: NO se come la hoja, se "ordeña" la masa y se descarta.',
    desc_en:'Lemon leaf battered and fried, dusted with sugar and cinnamon. The trick: do NOT eat the leaf, slide the dough off and discard.',
    where_es:'Murcia capital (cualquier restaurante tradicional). En la zona: bares de la huerta murciana en La Manga y Mar Menor.',
    where_en:'Murcia city (any traditional restaurant). In the area: huerta-style bars at La Manga and Mar Menor.',
    extLink:'https://www.google.com/maps/search/?api=1&query=Paparajotes+Murcia' },
  { id:'marinera', icon:'🥖',
    name_es:'Marinera murciana', name_en:'Murcian "marinera"',
    region_es:'Murcia · tapa', region_en:'Murcia · tapa',
    desc_es:'Una rosquilla de pan crujiente con ensaladilla rusa por encima y una anchoa enrollada. La tapa identitaria de Murcia capital, siempre por pares.',
    desc_en:'A crunchy bread ring topped with Russian salad and a curled anchovy. Murcia city\'s signature tapa, always order in pairs.',
    where_es:'Bares de tapas de Murcia capital (zona de la Trapería). En La Manga y Mar Menor, en cualquier bar de barrio.',
    where_en:'Tapas bars in Murcia city (Trapería area). At La Manga and Mar Menor, any neighbourhood bar.',
    extLink:'https://www.google.com/maps/search/?api=1&query=Marinera+tapa+Murcia' },
  { id:'pastel-carne', icon:'🥧',
    name_es:'Pastel de carne murciano', name_en:'Murcian meat pie',
    region_es:'Murcia', region_en:'Murcia',
    desc_es:'Masa hojaldrada rellena de ternera picada, chorizo, huevo y especias. Se come tibio a media mañana con cerveza, como tapa de calle.',
    desc_en:'Puff-pastry pie filled with minced beef, chorizo, egg and spices. Eaten warm mid-morning with a beer, as a street snack.',
    where_es:'Panaderías de Murcia capital (Bonache es el referente). En la zona: panaderías de Águilas y Mazarrón.',
    where_en:'Murcia city bakeries (Bonache is the reference). In the area: bakeries in Águilas and Mazarrón.',
    extLink:'https://www.google.com/maps/search/?api=1&query=Pastel+de+carne+Murcia' },
  { id:'tabernero', icon:'🍞',
    name_es:'Tabernero almeriense', name_en:'Tabernero (Almerían pisto-tapa)',
    region_es:'Almería · tapa', region_en:'Almería · tapa',
    desc_es:'Sofrito de cebolla, pimiento verde y tomate con un punto picante (a veces con magra de cerdo), servido sobre pan tostado como tapa. La hermana almeriense del pisto, identidad pura de bar de barrio.',
    desc_en:'Sofrito of onion, green pepper and tomato with a spicy kick (sometimes with pork), served over toasted bread as a tapa. The Almerían cousin of pisto, pure neighbourhood-bar identity.',
    tip_es:'Origen: Bar El Disloque (Calle Terriza, Almería capital). Pide caña con tabernero, la tapa va incluida.',
    tip_en:'Origin: Bar El Disloque (Calle Terriza, Almería city). Order a beer with tabernero, the tapa comes free.',
    placeIds:['casa-egea','regio-restaurante'] },
  { id:'ajo-colorao', icon:'🌶️',
    name_es:'Ajo colorao con raya', name_en:'Red garlic stew with stingray',
    region_es:'Levante almeriense', region_en:'Levante almeriense',
    desc_es:'Guiso espeso de patata, raya, pimiento rojo seco (ñora) y mucho ajo. Plato emblemático de Terraza Carmona, receta rescatada de la cocina almeriense tradicional.',
    desc_en:'Thick stew of potato, stingray, dried red pepper (ñora) and lots of garlic. A signature dish at Terraza Carmona, a recipe rescued from traditional Almerían cuisine.',
    placeIds:['terraza-carmona'] },
  { id:'olla-col', icon:'🥬',
    name_es:'Olla de col (berza almeriense)', name_en:'Cabbage stew (Almerían berza)',
    region_es:'Almería · invierno', region_en:'Almería · winter',
    desc_es:'La berza de aquí: col, garbanzos, habichuelas, costilla, chorizo y morcilla. Cocida lentamente, un plato que se come con cuchara grande y pan para mojar.',
    desc_en:'The local "berza": cabbage, chickpeas, white beans, pork ribs, chorizo and blood sausage. Slow-cooked, eat with a big spoon and bread to mop up.',
    placeIds:['terraza-carmona','regio-restaurante','casa-egea'] },
  { id:'guiso-pelotas', icon:'🥣',
    name_es:'Guiso de pelotas', name_en:'Almerían meatball stew',
    region_es:'Almería', region_en:'Almería',
    desc_es:'Albóndigas de carne picada y miga de pan, hechas a mano y cocidas en un caldo con verduras y azafrán. Plato de domingo en casa almeriense.',
    desc_en:'Hand-rolled meatballs with bread crumb, simmered in a broth with vegetables and saffron. A Sunday dish in Almerían homes.',
    placeIds:['terraza-carmona'] },
  { id:'caldo-pimenton', icon:'🍵',
    name_es:'Caldo pimentón', name_en:'Paprika broth (caldo pimentón)',
    region_es:'Levante almeriense', region_en:'Levante almeriense',
    desc_es:'Caldo aclarado con pimentón, patatas, pescados de roca y all-i-oli. Es la base del caldero pero servido en plato hondo: más ligero, más marinero.',
    desc_en:'Light paprika broth with potatoes, rockfish and garlic mayo. The base of caldero served as a soup: lighter, more maritime.',
    placeIds:['terraza-carmona','almejero'] },
  { id:'choto-ajillo', icon:'🐐',
    name_es:'Choto al ajillo', name_en:'Garlic kid (baby goat)',
    region_es:'Almería interior · Alpujarra', region_en:'Almería interior · Alpujarra',
    desc_es:'Cabrito lechal troceado y salteado con mucho ajo, vino blanco y guindilla. Plato de la sierra almeriense, pídelo con patatas a lo pobre.',
    desc_en:'Milk-fed kid sautéed with lots of garlic, white wine and chilli. A mountain dish from inland Almería, order with "patatas a lo pobre".',
    tip_es:'Lo bordan en los restaurantes de los pueblos del interior (Vélez-Rubio, Vélez-Blanco, Gérgal).',
    tip_en:'Best in inland-village restaurants (Vélez-Rubio, Vélez-Blanco, Gérgal).',
    placeIds:['regio-restaurante','casa-egea'] },
  { id:'marrana-pulpo', icon:'🐙',
    name_es:'Marraná de pulpo', name_en:'Octopus marraná',
    region_es:'Cabo de Gata · Carboneras', region_en:'Cabo de Gata · Carboneras',
    desc_es:'Pulpo seco al sol, asado a la brasa y desmenuzado con aceite, pimentón y patata cocida. Plato de pescadores del Cabo de Gata, sabor profundamente marino.',
    desc_en:'Sun-dried octopus, grilled and pulled with oil, paprika and boiled potato. A Cabo de Gata fishermen\'s dish, deeply maritime flavour.',
    tip_es:'Difícil de encontrar fuera de Carboneras y Cabo de Gata. Llama antes para confirmar que lo tienen.',
    tip_en:'Hard to find outside Carboneras and Cabo de Gata. Call ahead to confirm they have it.',
    extLink:'https://www.google.com/maps/search/?api=1&query=Marran%C3%A1+pulpo+Cabo+de+Gata' },
  { id:'zarangollo', icon:'🍳',
    name_es:'Zarangollo murciano', name_en:'Zarangollo (Murcian courgette)',
    region_es:'Murcia · tapa', region_en:'Murcia · tapa',
    desc_es:'Calabacín y cebolla pochados muy lentos con huevo revuelto por encima. Tapa básica de huerta murciana, simple y adictiva.',
    desc_en:'Slow-cooked courgette and onion with scrambled egg on top. A basic Murcian-huerta tapa, simple and addictive.',
    where_es:'Bares de tapas de Murcia capital y de Cartagena. En la zona: cualquier bar del Mar Menor.',
    where_en:'Tapas bars in Murcia city and Cartagena. In the area: any Mar Menor bar.',
    extLink:'https://www.google.com/maps/search/?api=1&query=Zarangollo+Murcia' },
  { id:'ensalada-murciana', icon:'🥗',
    name_es:'Ensalada murciana (moje)', name_en:'Murcian salad (moje)',
    region_es:'Murcia · tapa', region_en:'Murcia · tapa',
    desc_es:'Tomate de conserva, atún, cebolla, huevo cocido y aceitunas negras. Sencillísima, sabor concentrado, la ensalada de la huerta murciana.',
    desc_en:'Tinned tomato, tuna, onion, hard-boiled egg and black olives. Dead simple, intense flavour, the salad of the Murcian huerta.',
    where_es:'Cualquier bar de Murcia o Mar Menor. Pídela en pan tostado como "moje", la versión tapa.',
    where_en:'Any bar in Murcia or Mar Menor. Ask for it on toasted bread as "moje", the tapa version.',
    extLink:'https://www.google.com/maps/search/?api=1&query=Ensalada+murciana' },
  { id:'arroz-conejo-caracoles', icon:'🐌',
    name_es:'Arroz con conejo y caracoles', name_en:'Rice with rabbit and snails',
    region_es:'Murcia · huerta', region_en:'Murcia · huerta',
    desc_es:'Arroz seco cocinado en paella con conejo de campo, caracoles serranos, ajos tiernos y romero. El arroz dominguero del interior murciano.',
    desc_en:'Dry paella rice with country rabbit, mountain snails, green garlic and rosemary. The Sunday paella of inland Murcia.',
    where_es:'Restaurantes tradicionales de Murcia, Lorca, Caravaca y Yecla. Plato de mediodía, los buenos no lo hacen por la noche.',
    where_en:'Traditional restaurants in Murcia, Lorca, Caravaca and Yecla. A lunchtime dish, the good places don\'t make it at night.',
    extLink:'https://www.google.com/maps/search/?api=1&query=Arroz+conejo+caracoles+Murcia' },
  { id:'torticas-avio', icon:'🥞',
    name_es:'Torticas de avío', name_en:'Avío flatbreads',
    region_es:'Almería interior', region_en:'Inland Almería',
    desc_es:'Pan plano de harina, aceite y agua, cocido en la sartén y servido con el "avío" (sobras de matanza, chorizo, panceta) o con miel. Pan-tapa del campo almeriense.',
    desc_en:'Flat bread of flour, oil and water, pan-cooked and served with "avío" (cured-pork leftovers, chorizo, pancetta) or honey. Almerían country bread-tapa.',
    placeIds:['terraza-carmona'] },
];

// TAPAS_ROUTES, rutas de tapas por localidad. Se renderizan en Sabores.
const TAPAS_ROUTES = [
  { id: 'tapas-vera-playa',
    city_es: 'Vera Playa', city_en: 'Vera Playa',
    intro_es: 'El paseo marítimo de Vera Playa tiene chiringuitos y bares de tapas donde el tapeo es informal y relajado: ideal para la tarde-noche después del baño.',
    intro_en: 'Vera Playa\'s promenade has chiringuitos and tapas bars for an easy, relaxed evening crawl, perfect after the beach.',
    stops: [
      { name: 'La Jovita Playa Tapas (Las Marinas)', what_es: 'Bar de tapas a pie de playa con buenas valoraciones. Pescaíto frito, gambas a la plancha y tapas del día a buen precio. Abre a partir del mediodía.', what_en: 'Well-rated tapas bar right on the beachfront. Fried fish, griddled prawns and daily tapas at a good price. Opens from midday.' },
      { name: 'Terrazas del paseo marítimo', what_es: 'Para cerrar: tinto de verano o granizado de limón con la puesta de sol. Las terrazas aguantan hasta la medianoche en temporada alta.', what_en: 'To close: red wine with lemon or granizado watching the sunset. Promenade terraces stay open until midnight in high season.' },
    ],
    tip_es: 'Los chiringuitos de playa tienen horarios variables según temporada, en julio y agosto abren hasta las 00:00; fuera de verano cierran sobre las 22:00.',
    tip_en: 'Beach chiringuitos have seasonal hours, July and August until midnight; outside summer they close around 22:00.' },

  { id: 'tapas-vera-pueblo',
    city_es: 'Vera pueblo', city_en: 'Vera village',
    intro_es: 'A 10 min en coche, Vera pueblo es la ruta de tapas clásica de la comarca. Bares de barrio con tapa de verdad incluida en la consumición y ambiente puramente local.',
    intro_en: '10 min by car, Vera village is the area\'s classic tapas crawl. Neighbourhood bars where every drink comes with a free tapa, a strong Andalusian tradition.',
    stops: [
      { name: 'Bar Juan y Sole (C. Mayor, 72)', what_es: 'Primera parada: barra activa, tapa incluida con la consumición. Cerveza fría con chocos fritos o gambas al ajillo. ~2,50-3 € el combinado.', what_en: 'First stop: busy bar counter, tapa included with every drink. Cold beer with fried squid or garlic prawns. ~€2.50-3 per round.' },
      { name: 'Bar la Plaza (C. Rda. Verasol, 5)', what_es: 'Bar de tapas del barrio con buena valoración. Croquetas caseras, ensaladilla y tapas del día. Mesa fuera en verano.', what_en: 'Well-rated neighbourhood tapas bar. Home-made croquettes, ensaladilla and daily tapas. Outdoor table in summer.' },
      { name: 'Bar La Penúltima (C. Mayor, 51)', what_es: 'Para el último trago del día (abre a las 19:30): vermut de grifo, aceitunas y tapa de queso curado. Ambiente tranquilo y parroquiano.', what_en: 'For the last drink of the evening (opens 19:30): draft vermouth, olives and aged cheese tapa. Calm, regular-crowd atmosphere.' },
    ],
    tip_es: 'En Andalucía la tapa viene con la consumición, aquí aún se mantiene esa costumbre. Lleva efectivo: los bares pequeños no siempre cobran con tarjeta.',
    tip_en: 'In Andalusia the tapa comes free with the drink, this tradition still holds here. Bring cash: small bars don\'t always take cards.' },

  { id: 'tapas-garrucha',
    city_es: 'Garrucha', city_en: 'Garrucha',
    intro_es: 'Puerto pesquero activo con una de las mejores gambas rojas del Mediterráneo. La ruta gira en torno al puerto: marisco sobre la marcha, vistas a las barcas y barras donde se conoce al pescador de nombre.',
    intro_en: 'Active fishing port with some of the best red prawns in the Mediterranean. The route revolves around the port: fresh shellfish on the go, views of the fishing boats and bar counters where the fishermen are regulars.',
    stops: [
      { name: 'Bares junto a la lonja', what_es: 'Empezar al caer la tarde: caña, camarones crudos y quisquilla viva. Llegar sobre las 19:00 cuando atracan los barcos. Los bares de la primera línea tienen el producto más fresco.', what_en: 'Start at sundown: beer, raw camarones and live quisquilla prawns. Arrive around 19:00 when the boats dock. First-row bars have the freshest produce.' },
      { name: 'Restaurante Rincón del Puerto', what_es: 'Uno de los más concurridos del puerto. Gamba roja a la plancha: pedirla sin más, no necesita nada. El punto de cocción es clave: vuelta y vuelta. También: almejas a la marinera o cazuela de rape.', what_en: 'One of the port\'s busiest bars. Grilled red prawns: order them plain, they need nothing else. The cooking point is everything: just seared. Also: clams marinera or monkfish cazuela.' },
      { name: 'Bar Almanzora', what_es: 'Parrilla y barra. Para cerrar con una ración completa: carnes a la brasa, tapa del día o un caldoso de marisco con vistas al paseo marítimo.', what_en: 'Grill and bar counter. To close with a full dish: chargrilled meats, daily tapa or shellfish caldoso with views over the promenade.' },
    ],
    tip_es: 'La lonja de Garrucha subasta el pescado a las 17:00 los días laborables. Párate antes de cenar a ver el espectáculo desde la cristalera.',
    tip_en: 'Garrucha\'s fish auction runs at 17:00 on weekdays. Stop by before dinner to watch through the glass.' },

  { id: 'tapas-mojacar',
    city_es: 'Mojácar pueblo', city_en: 'Mojácar village',
    intro_es: 'Mojácar pueblo, encaramado a la sierra, tiene los bares de tapas más especiales de la zona: barras con tapa incluida, terrazas con vistas al valle y callejones blancos. El tapeo del pueblo supera con creces al de la playa.',
    intro_en: 'Mojácar village, perched on the hillside, has the area\'s most memorable tapas bars: bar counters with a free tapa, terraces overlooking the valley and white-washed lanes. Village tapas beat beach tapas by far.',
    stops: [
      { name: 'Bar Puerta de la Ciudad', what_es: 'Primera parada al llegar al pueblo (abre a las 19:00). Barra activa con tapas del día, croquetas y vino de la tierra. Valoración muy alta entre los locales.', what_en: 'First stop when you reach the village (opens 19:00). Busy bar counter with daily tapas, croquettes and local wine. Very highly rated by locals.' },
      { name: 'La Bodega Tapa y Caña', what_es: 'Vino y tapas en ambiente de bodega. Buena selección de vinos por copas, tabla ibérica y tapas de temporada. Mesa fuera en verano.', what_en: 'Wine and tapas in a bodega atmosphere. Good wine-by-the-glass selection, Iberian charcuterie board and seasonal tapas. Outdoor table in summer.' },
      { name: 'Marcelo Entre Tapas', what_es: 'Para la última ronda: tapas elaboradas con producto local, buena selección de vermuts y vinos. Ambiente animado desde las 20:00.', what_en: 'For the last round: well-crafted tapas with local produce, good vermouth and wine selection. Lively atmosphere from 20:00.' },
    ],
    tip_es: 'El pueblo se aparca abajo y se sube andando, los callejones empinados son parte de la experiencia. En verano los bares se llenan sobre las 20:30; llega antes.',
    tip_en: 'Park below the village and walk up, the steep lanes are part of the experience. In summer bars fill up around 20:30; arrive earlier.' },

  { id: 'tapas-cabo-gata',
    city_es: 'Cabo de Gata · San José', city_en: 'Cabo de Gata · San José',
    intro_es: 'San José es la capital del Parque Natural. Pocos bares pero de calidad, con producto del mar a metros de donde se pesca. El tapeo aquí es tranquilo y con sabor a costa virgen.',
    intro_en: 'San José is the gateway to the Natural Park. Few bars but good ones, with seafood from waters metres away. Tapas here are unhurried, with the feel of an unspoilt coast.',
    stops: [
      { name: 'Taberna su_ka', what_es: 'Bar de tapas del centro de San José con buena valoración. Pulpo a la brasa, gambas a la plancha y tapas del mar. Abre a partir del mediodía.', what_en: 'Well-rated tapas bar in the centre of San José. Grilled octopus, griddle prawns and seafood tapas. Opens from midday.' },
      { name: 'Restaurante El Òctopus', what_es: 'Bar de tapas de pescado y marisco; uno de los locales con más reseñas del pueblo. Abre a las 19:00. Pide lo que ofrezcan del día: la materia prima viene del Parque Natural.', what_en: 'Fish and seafood tapas bar; one of the most-reviewed spots in the village. Opens at 19:00. Order the daily special, the produce comes from the Natural Park.' },
      { name: 'Chiringuitos de Las Negras o Agua Amarga', what_es: 'Si exploráis las calas: los chiringuitos de Las Negras y Agua Amarga tienen cocina local sencilla y directa, de temporada.', what_en: 'If you explore the coves: Las Negras and Agua Amarga chiringuitos have simple, direct seasonal local cooking.' },
    ],
    tip_es: 'Los bares de San José se llenan en verano. Fuera de temporada, confirma antes si abren, algunos solo abren fines de semana o cierran de noviembre a marzo.',
    tip_en: 'San José bars fill up in summer. Out of season, call ahead to confirm they\'re open, some only open weekends or close November to March.' },

  { id: 'tapas-almeria-capital',
    city_es: 'Almería capital', city_en: 'Almería city',
    intro_es: 'Almería tiene una de las tradiciones de tapas más generosas de España: con cada caña te traen una tapa gratis a elegir. El casco histórico (entre la Alcazaba y la Plaza Vieja) concentra las tabernas míticas.',
    intro_en: 'Almería has one of Spain\'s most generous tapas traditions: every drink comes with a free tapa of your choice. The historic quarter (between the Alcazaba and Plaza Vieja) is home to the legendary taverns.',
    stops: [
      { name: 'Casa Puga', what_es: 'Taberna fundada en 1870, en la calle Jovellanos. Imprescindible: caracoles, ensaladilla almeriense y gambas en gabardina. Sin reservas, llega antes de las 13:30 o a las 20:00. La barra de azulejo y los barriles son parte del ritual.', what_en: 'Tavern founded in 1870 on Calle Jovellanos. Unmissable: snails, Almerían ensaladilla and battered prawns. No bookings, arrive before 13:30 or at 20:00. The tiled bar and barrels are part of the ritual.' },
      { name: 'Los Diamantes', what_es: 'La fritura almeriense en su versión más pura: boquerones, chocos, gambas rebozadas y soldaditos de Pavía (bacalao). Cola frecuente a mediodía, merece la pena.', what_en: 'Almerían frying at its purest: anchovies, squid, battered prawns and Pavía-style salt cod. Frequent queue at midday, worth it.' },
      { name: 'Bar Nevada', what_es: 'Clásico del centro histórico. Barra siempre animada, tapa generosa con cada consumición. Tapas de cuchara, ensaladilla y platos del día al precio de siempre.', what_en: 'Historic-centre classic. Always busy bar counter, generous tapa with every drink. Stewed tapas, ensaladilla and daily dishes at traditional prices.' },
      { name: 'Bar El Chele', what_es: 'Taberna de barrio con ambiente de toda la vida. Conocida entre los almerienses por su barra informal y tapas generosas. Sin pretensiones, todo es producto.', what_en: 'Neighbourhood tavern with a timeless atmosphere. Known among Almería locals for its unpretentious bar counter and generous tapas. No frills, all produce.' },
      { name: 'La Mala', what_es: 'Barra con buena rotación de tapas. Conocida por sus croquetas y el jamón en lonchas finas. Ambiente animado y clientela local.', what_en: 'Bar counter with a good tapa rotation. Known for croquettes and thinly sliced jamón. Lively atmosphere and local crowd.' },
    ],
    tip_es: 'Pide siempre "una caña" y no un tercio: la caña va con tapa, el tercio a veces no. Elige tú la tapa cuando te la ofrezcan, no te quedes con la que pongan por defecto. Y recuerda: en los alrededores del casco antiguo hay innumerables opciones tan buenas o mejores que estas, recorrer sus calles es una experiencia para todos los sentidos.',
    tip_en: 'Always order "una caña" (small draft) not a bottle, the caña always comes with a tapa. When offered, choose your own tapa rather than accepting the default. And remember: the streets around the old quarter are packed with options just as good or better than these, wandering through them is a feast for all the senses.' },

  { id: 'tapas-aguilas',
    city_es: 'Águilas (litoral Murcia)', city_en: 'Águilas (Murcia coast)',
    intro_es: 'Puerto pesquero murciano a 50 min de Vera Playa. Aguas transparentes, calas protegidas y una cultura de tapas de puerto que mezcla lo almeriense con lo murciano.',
    intro_en: 'Murcian fishing port 50 min from Vera Playa. Clear waters, sheltered coves and a port tapas culture mixing Almerían and Murcian flavours.',
    stops: [
      { name: 'El Pimiento', what_es: 'La taberna de referencia de Águilas: bar muy concurrido con terraza, abre a las 19:00. Quisquilla y langostinos de la costa murciana, tapas del día, coquinas a la plancha. Ambiente local puro.', what_en: 'Águilas\' benchmark tavern: busy bar with terrace, opens at 19:00. Quisquilla and local langostinos, daily tapas, griddled coquinas. Pure local atmosphere.' },
      { name: 'El Plazero', what_es: 'Taberna del casco antiguo con buena valoración. Tapa incluida con la consumición, herencia murciana. Pide vino DOP Bullas (el más cercano) o un vermut de grifo.', what_en: 'Old-town tavern with good ratings. Tapa included with every drink, Murcian tradition. Order DOP Bullas wine (the closest DO) or a draft vermouth.' },
      { name: 'Pecado Águilas', what_es: 'Bar popular con miles de reseñas. Buena rotación de tapas y ambiente animado. Para la segunda parada de la ruta.', what_en: 'Popular bar with thousands of reviews. Good tapa rotation and lively atmosphere. Good for the second stop on the route.' },
    ],
    tip_es: 'Águilas celebra uno de los Carnavales más espectaculares del Mediterráneo en febrero: si coincides, es plan aparte.',
    tip_en: 'Águilas hosts one of the Mediterranean\'s most spectacular Carnivals in February: if you time it right, that\'s a whole other experience.' },

  { id: 'tapas-mazarron-cartagena',
    city_es: 'Mazarrón y Cartagena', city_en: 'Mazarrón and Cartagena',
    intro_es: 'Dos pueblos del litoral murciano con identidad propia. Mazarrón es el puerto pesquero tranquilo; Cartagena, ciudad romana con una de las rutas de tapas más particulares del sur de España (la marinera la inventaron aquí).',
    intro_en: 'Two Murcian coastal towns with their own identity. Mazarrón is the quiet fishing port; Cartagena is a Roman city with one of the most distinctive tapas routes in southern Spain (they invented the marinera here).',
    stops: [
      { name: 'Puerto de Mazarrón · bares de barra junto a la lonja', what_es: 'Puerto pesquero activo. Pescaíto frito directo de la lonja, caldero del Mar Menor (arroz con pescado de roca) y camarones frescos. Los bares de la primera línea son los más auténticos.', what_en: 'Active fishing port. Freshly fried fish from the daily catch, Mar Menor caldero (rock fish rice) and fresh camarones. First-row bars closest to the quay are the most authentic.' },
      { name: 'Cartagena · bares de Calle Mayor y Plaza San Sebastián', what_es: 'La marinera: boquerón en vinagre sobre rosquilla con oliva, invento 100% cartagenero. La barra de cualquier bar clásico de la Calle Mayor o la Plaza San Sebastián es el sitio donde pedirla. ~1,50 € la unidad.', what_en: 'The marinera: marinated anchovy on a rosquilla ring with olive, 100% Cartagena invention. Any classic bar on Calle Mayor or Plaza San Sebastián is the right place to order one. ~€1.50 each.' },
      { name: 'Cartagena · Barrio del Foro Romano', what_es: 'Paseo entre barras con vistas al Teatro Romano. Vermut de grifo y marineras adicionales. Los bares de barrio de esta zona tienen tapa incluida en la consumición.', what_en: 'Bar walk with views of the Roman Theatre. Draft vermouth and more marineras. Neighbourhood bars in this area include a tapa with every drink.' },
    ],
    tip_es: 'En Cartagena di siempre "marinera" no "montadito", son distintos y la marinera es mucho mejor. Pide media ración si quieres comer en más de un sitio.',
    tip_en: 'In Cartagena always say "marinera" not "montadito", they\'re different and the marinera is far better. Order a media ración if you want to eat at more than one bar.' },

  { id: 'tapas-murcia-capital',
    city_es: 'Murcia capital', city_en: 'Murcia city',
    intro_es: 'Murcia capital (1 h 30 min) tiene una de las culturas de tapas más vibrantes del Levante: mezcla de producto murciano (huerta, Mar Menor, cerdo ibérico) con ambiente universitario y precios razonables.',
    intro_en: 'Murcia city (1 h 30 min) has one of the Levante\'s most vibrant tapas cultures: a mix of Murcian produce (market garden, Mar Menor, Iberian pork) with a lively university atmosphere and reasonable prices.',
    stops: [
      { name: 'Plaza de las Flores y Calle Trapería', what_es: 'El epicentro del tapeo murciano. La plaza tiene terrazas animadas; la Trapería, la calle más antigua de la ciudad, bares de azulejo y madera. Pide zarangollo (huevo revuelto con calabacín y cebolla) y pasteles de carne (empanadillas de carne especiada).',
        what_en: 'Murcia\'s tapas epicentre. The square has lively terraces; Trapería, the city\'s oldest street, has tiled and wood-panelled bars. Order zarangollo (scrambled egg with courgette and onion) and pasteles de carne (small spiced meat pies).' },
      { name: 'Gran Bar Rhin', what_es: 'Institución histórica de Murcia desde 1879, frente al Casino. Barra clásica, vermut de grifo y tapas de la tierra. El local más representativo del tapeo murciano de siempre.',
        what_en: 'Historic Murcia institution since 1879, opposite the Casino. Classic bar counter, draft vermouth and local tapas. The most representative venue of traditional Murcian tapas culture.' },
      { name: 'Barrio del Carmen · Calle San Nicolás', what_es: 'Zona de bodegas y barras de toda la vida. Marinera, michirones (habas secas guisadas con chorizo) y morcilla con arroz. Vino de Jumilla o Bullas por copas a buen precio.',
        what_en: 'Traditional bodegas and neighbourhood bar counters. Marinera, michirones (dried beans stewed with chorizo) and blood sausage with rice. Jumilla or Bullas wine by the glass at good prices.' },
    ],
    tip_es: 'Murcia a 1h30 es viaje de día completo. Combínalo con el Museo Arqueológico (Romano) por la mañana y el tapeo por la tarde-noche. Aparca en el centro histórico (parkings de la Catedral o San Esteban).',
    tip_en: 'Murcia at 1h30 min is a full-day trip. Pair it with the Archaeological Museum in the morning and tapas in the afternoon. Park in the historic centre (Catedral or San Esteban car parks).' },

  { id: 'tapas-lorca',
    city_es: 'Lorca', city_en: 'Lorca',
    intro_es: 'Ciudad histórica murciana a 1 h de Vera Playa. Castillo medieval, barrio antiguo y una ruta de tapas de barrio con bares de toda la vida donde la tapa viene con la consumición.',
    intro_en: 'Historic Murcian city 1 h from Vera Playa. Medieval castle, old quarter and a neighbourhood tapas crawl with traditional bars where the tapa comes free with every drink.',
    stops: [
      { name: 'Albedrío (Pl. Calderón de la Barca, 2)', what_es: 'Bar de tapas de referencia en Lorca: tapas típicas refinadas y vinos de la tierra. Uno de los más valorados de la ciudad, con miles de reseñas. Ambiente animado en la plaza.', what_en: 'Lorca\'s benchmark tapas bar: refined traditional tapas and local wines. One of the city\'s most-reviewed spots. Lively atmosphere on the square.' },
      { name: 'Taberna La Cepa (Pl. Abastos, 13)', what_es: 'Bar de tapas junto al mercado de abastos. Selección de vinos y tapas de temporada. Terraza en una de las plazas más animadas del centro.', what_en: 'Tapas bar next to the covered market. Wine selection and seasonal tapas. Terrace on one of the centre\'s most lively squares.' },
      { name: 'El Doblao (C. Dr. Arcas Meca)', what_es: 'Bar de barrio con valoración excelente. Barra íntima, tapas del día y ambiente local sin pretensiones. El típico sitio que los vecinos no cuentan a los turistas.', what_en: 'Neighbourhood bar with excellent ratings. Intimate bar counter, daily tapas and unpretentious local atmosphere. The kind of place locals keep to themselves.' },
    ],
    tip_es: 'Combina el tapeo con una visita al Castillo de Lorca (Parador) por la mañana. La ruta de tapas empieza a partir de las 13:30 o de las 20:00.',
    tip_en: 'Pair the tapas crawl with a morning visit to Lorca Castle (Parador). The tapas route starts from 13:30 or 20:00.' },

  { id: 'tapas-carboneras',
    city_es: 'Carboneras', city_en: 'Carboneras',
    intro_es: 'Pueblo pesquero a 40 min al norte de San José. Menos conocido que Mojácar o Garrucha, pero con bares de tapas auténticos y producto del mar de primera calidad directo de la lonja.',
    intro_en: 'Fishing village 40 min north of San José. Less known than Mojácar or Garrucha, but with genuine tapas bars and top-quality seafood straight from the local fish market.',
    stops: [
      { name: 'La Frontera', what_es: 'Bar de tapas de toda la vida con miles de reseñas: tapas de siempre y fútbol en pantalla. El más concurrido del pueblo. Precios de barrio, producto de puerto.', what_en: 'Traditional tapas bar with thousands of reviews: classic tapas and football on screen. The busiest bar in the village. Neighbourhood prices, port-fresh produce.' },
      { name: 'Aquí Santoña, Tienda y Tapas', what_es: 'Bar de tapas especializado en conservas y anchoas del Cantábrico. Abre a las 19:30. Anchoa sobre pan con tomate, boquerones y conservas de calidad. Distinto y muy bueno.', what_en: 'Tapas bar specialising in tinned fish and Cantabrian anchovies. Opens 19:30. Anchovy on bread with tomato, marinated anchovies and quality tinned produce. Different and very good.' },
      { name: 'La Taberna del Berru', what_es: 'Taberna de barrio con buena valoración. Barra activa, tapas marineras y platos del día. Buena relación calidad-precio y ambiente de pueblo pesquero auténtico.', what_en: 'Neighbourhood tavern with good ratings. Busy bar counter, seafood tapas and daily dishes. Good value and a genuine fishing-village atmosphere.' },
    ],
    tip_es: 'Carboneras tiene su propia lonja. El pescado de las barras es lo que llega por la mañana, llega antes de las 13:30 o a las 20:00 para pillarlo fresco.',
    tip_en: 'Carboneras has its own fish market. What\'s on the bar came in that morning, arrive before 13:30 or at 20:00 to get it at its freshest.' },
];

// Etiquetas de cada tema con icono y color
const THEMES_DEFS = {
  naturaleza:  { es: 'Naturaleza',  en: 'Nature',       icon: '🌿', color: '#0B7D5E' },
  gastronomia: { es: 'Gastronomía', en: 'Food',         icon: '🍴', color: '#8A4A24' },
  cultura:     { es: 'Cultura',     en: 'Culture',      icon: '🏛️', color: '#3D1A35' },
  historia:    { es: 'Historia',    en: 'History',      icon: '📜', color: '#5D2A48' },
  pintoresco:  { es: 'Pintoresco',  en: 'Picturesque',  icon: '✦',  color: '#D4A84A' },
  aventura:    { es: 'Aventura',    en: 'Adventure',    icon: '⛰️', color: '#3AAABB' },
  relax:       { es: 'Relax',       en: 'Relax',        icon: '☕', color: '#9E7A2C' },
  familia:     { es: 'Familia',     en: 'Family',       icon: '👨‍👩‍👧', color: '#D42B80' },
};

// Categorías de duración para filtrar
const DURATION_BUCKETS = [
  { id: 'short',  es: '2-3 h',    en: '2-3 h',     min: 0,  max: 3 },
  { id: 'half',   es: 'Media jornada', en: 'Half day', min: 4, max: 6 },
  { id: 'full',   es: 'Día completo',  en: 'Full day', min: 7, max: 24 },
];

// Metadata para los 35 planes existentes (themes inferidos por id,
// duration_h calculada de start-end). Para los planes NUEVOS (más
// abajo) los campos están dentro del propio plan.
const PLAN_META = {
  'plan-flamencos':           { duration_h: 7,  themes: ['naturaleza','familia','gastronomia'] },
  'plan-monsul-amanecer':     { duration_h: 8,  themes: ['naturaleza','pintoresco'] },
  'plan-sendero-litoral':     { duration_h: 7,  themes: ['naturaleza','aventura','relax'] },
  'plan-cabo-gata':           { duration_h: 10, themes: ['naturaleza','aventura','pintoresco'] },
  'plan-carboneras-aguamarga':{ duration_h: 10, themes: ['naturaleza','pintoresco'] },
  'plan-vera-sorbas-tabernas':{ duration_h: 10, themes: ['naturaleza','cultura','aventura'] },
  'plan-monsul-cena':         { duration_h: 6,  themes: ['naturaleza','pintoresco','gastronomia'] },
  'plan-mojacar-noche':       { duration_h: 6,  themes: ['cultura','gastronomia','pintoresco'] },
  'plan-riad-cabrera':        { duration_h: 6,  themes: ['cultura','gastronomia'] },
  'plan-cala-enmedio-tarde':  { duration_h: 7,  themes: ['naturaleza','aventura','relax'] },
  'plan-flamencos-niños':     { duration_h: 6,  themes: ['naturaleza','familia','gastronomia'] },
  'plan-mini-hollywood':      { duration_h: 9,  themes: ['familia','cultura','aventura'] },
  'plan-geoda-pulpi':         { duration_h: 9,  themes: ['naturaleza','aventura'] },
  'plan-aqua-vera':           { duration_h: 10, themes: ['familia','aventura'] },
  'plan-mojacar-niños':       { duration_h: 5,  themes: ['cultura','gastronomia','pintoresco','familia'] },
  'plan-carretera-cabo':      { duration_h: 10, themes: ['naturaleza','aventura','pintoresco'] },
  'plan-trek-san-pedro':      { duration_h: 10, themes: ['naturaleza','aventura'] },
  'plan-murcia-gastro':       { duration_h: 11, themes: ['gastronomia','cultura'] },
  'plan-almeria-capital':     { duration_h: 12, themes: ['cultura','gastronomia','historia'] },
  'plan-nijar-ceramica':      { duration_h: 10, themes: ['cultura','pintoresco'] },
  'plan-kayak-cabo':          { duration_h: 6,  themes: ['naturaleza','aventura','pintoresco'] },
  'plan-snorkel-familia':     { duration_h: 4,  themes: ['naturaleza','familia','aventura'] },
  'plan-buceo-las-negras':    { duration_h: 10, themes: ['naturaleza','aventura'] },
  'plan-parque-vera-niños':   { duration_h: 4,  themes: ['familia','relax'] },
  'plan-estrellas-cabo':      { duration_h: 6,  themes: ['naturaleza','aventura','pintoresco','relax'] },
  'plan-mojacar-noche-musica':{ duration_h: 6,  themes: ['cultura','gastronomia','pintoresco'] },
  'plan-crucero-cabo':        { duration_h: 8,  themes: ['naturaleza','aventura','familia','pintoresco'] },
  'plan-lunar-cable':         { duration_h: 4,  themes: ['aventura','familia'] },
  'plan-motos-acuaticas':     { duration_h: 4,  themes: ['aventura'] },
  'plan-bici-costa':          { duration_h: 5,  themes: ['naturaleza','aventura','familia'] },
  'plan-curso-buceo':         { duration_h: 10, themes: ['naturaleza','aventura'] },
  'plan-lua-paseo':           { duration_h: 4,  themes: ['gastronomia','relax'] },
  'plan-garrucha-malecon':    { duration_h: 4,  themes: ['familia','gastronomia','pintoresco'] },
  'plan-calar-alto':          { duration_h: 8,  themes: ['naturaleza','aventura','cultura','relax'] },
  'plan-granada-alhambra':    { duration_h: 16, themes: ['cultura','historia','pintoresco'] },
};

// audience: 'kids' (con niños), 'adults' (sin niños: cenas tardías,
// senderos largos, carretera de montaña), 'both' (vale para los dos).
const DAY_PLANS = [
  // ── MADRUGADORES ──────────────────────────────────────────────
  {
    id:'plan-flamencos',
    type:'morning', audience:'both',
    title_es:'Amanecer con flamencos + lonja de Garrucha',
    title_en:'Sunrise with flamingos + Garrucha fish market',
    start:'7:00', end:'14:00',
    tags_es:['naturaleza','desayuno','marisco'],
    tags_en:['nature','breakfast','seafood'],
    steps:[
      { t:'7:00',  es:'Sendero a las Salinas de Puerto Rey',         en:'Walk to the Puerto Rey Salt Flats',
                   d_es:'Acceso peatonal directo desde la urbanización Pueblo Salinas. Flamencos al amanecer.', d_en:'Direct walking access from the Pueblo Salinas complex. Flamingos at sunrise.' },
      { t:'8:30',  es:'Desayuno en bar local de Garrucha',           en:'Breakfast at a local Garrucha bar',
                   d_es:'Tostada con tomate en cualquier bar del paseo del puerto.',                            d_en:'Toast with tomato at any bar along the harbour promenade.' },
      { t:'10:00', es:'Lonja del puerto · subasta de pescado',       en:'Fish market · live auction',
                   d_es:'Espectáculo gratis. Llegan los barcos y subastan al instante.',                       d_en:'Free spectacle. Boats arrive, the auction runs immediately.' },
      { t:'12:30', es:'Comida en Tadeo (Villaricos)',                en:'Lunch at Tadeo (Villaricos)',
                   d_es:'Arroz con bogavante. 15 min en coche desde Garrucha.',                                d_en:'Lobster rice. 15 min drive from Garrucha.' },
    ],
    tip_es:'En verano la subasta termina pronto: si vas a las 10:00 ya casi no queda. Mejor llegar a las 9:30.',
    tip_en:'In summer the auction wraps up early. Aim to arrive by 9:30.',
  },
  {
    id:'plan-monsul-amanecer',
    type:'morning', audience:'adults',
    title_es:'Amanecer en Mónsul + Mojácar pueblo',
    title_en:'Sunrise at Mónsul + Mojácar village',
    start:'6:30', end:'14:30',
    tags_es:['amanecer','playa virgen','pueblo blanco'],
    tags_en:['sunrise','virgin beach','white village'],
    steps:[
      { t:'6:30',  es:'Salida hacia San José',                       en:'Drive to San José',
                   d_es:'1 h por la N-340. La barrera de la pista a Mónsul abre temprano.',                    d_en:'1 h on the N-340. The Mónsul track gate opens early.' },
      { t:'7:30',  es:'Mónsul al amanecer',                          en:'Mónsul at sunrise',
                   d_es:'Sin nadie. Foto desde la duna. Después, un baño rápido si te atreves.',               d_en:'Empty. Shoot from the dune. Then a quick swim if you dare.' },
      { t:'10:30', es:'Desayuno en San José',                        en:'Breakfast in San José',
                   d_es:'Cualquier cafetería del puerto. Zumo de naranja recién hecho.',                       d_en:'Any harbour café. Fresh orange juice.' },
      { t:'12:00', es:'Subir a Mojácar pueblo',                      en:'Up to Mojácar village',
                   d_es:'Callejuelas blancas, mirador de la Plaza Nueva, vistas a la Sierra Cabrera.',          d_en:'Whitewashed streets, mirador at Plaza Nueva, Sierra Cabrera views.' },
      { t:'14:00', es:'Comida en Cabo Norte',                        en:'Lunch at Cabo Norte',
                   d_es:'Buena materia prima a precio sensato. Reserva.',                                       d_en:'Quality produce at fair prices. Book ahead.' },
    ],
    tip_es:'En julio-agosto la barrera al sur cierra el paso de coches a partir de las 9:00. Vete antes.',
    tip_en:'In July-August the southern barrier closes to cars after 9 am. Leave earlier.',
  },
  {
    id:'plan-sendero-litoral',
    type:'morning', audience:'both',
    title_es:'Sendero del litoral + desayuno con vistas',
    title_en:'Coastal walk + breakfast with a view',
    start:'7:00', end:'14:00',
    tags_es:['caminar','playa','chiringuito'],
    tags_en:['walking','beach','beach bar'],
    steps:[
      { t:'7:00',  es:'Caminata por la playa de Vera al amanecer',   en:'Walk along Vera beach at dawn',
                   d_es:'Desde Hestía hacia el sur, hasta el Almanzora. Arena fina y agua templada.',           d_en:'From Hestía southward to the Almanzora. Fine sand, warm water.' },
      { t:'8:30',  es:'Desayuno en Chiringuito Playa Turquesa',      en:'Breakfast at Chiringuito Playa Turquesa',
                   d_es:'A pie. Tostada, café, pies en la arena.',                                              d_en:'On foot. Toast, coffee, toes in the sand.' },
      { t:'10:00', es:'Paseo del puerto de Garrucha',                en:'Garrucha harbour promenade',
                   d_es:'Lonja, barcas, terrazas con sombra.',                                                  d_en:'Market, fishing boats, shaded terraces.' },
      { t:'13:30', es:'Comida en Lúa (Vera Playa)',                  en:'Lunch at Lúa (Vera Playa)',
                   d_es:'Sofisticado y a pie de Hestía. Buena bodega.',                                         d_en:'Sophisticated and walkable from Hestía. Good wine list.' },
    ],
    tip_es:'Si es jueves, parada extra a las 11:00 en el mercadillo de Vera pueblo.',
    tip_en:'If it is Thursday, add an 11:00 stop at the Vera village street market.',
  },

  // ── DÍA COMPLETO ──────────────────────────────────────────────
  {
    id:'plan-lunar-cable',
    type:'fullday', audience:'both',
    title_es:'Día en Lunar Cable Park · iniciación al wakeboard',
    title_en:'A day at Lunar Cable Park · wakeboarding initiation',
    start:'9:30', end:'19:30',
    tags_es:['deporte','aventura','wakeboard','embalse'],
    tags_en:['sport','adventure','wakeboard','reservoir'],
    steps:[
      { t:'9:30',  es:'Salida desde Vera Playa hacia el embalse de Cuevas del Almanzora',
                   en:'Leave Vera Playa for the Cuevas del Almanzora reservoir',
                   d_es:'~20 km / 24 min por carretera local pasando por Vera y Cuevas del Almanzora. Ruta directa y tranquila, sin AP-7.',
                   d_en:'~20 km / 24 min via local roads through Vera and Cuevas del Almanzora. Direct and quiet route, no motorway needed.',
                   km:20, gmaps:'https://www.google.com/maps/search/?api=1&query=Lunar+Cable+Park+Cuevas+Almanzora' },
      { t:'10:00', es:'Llegada a Lunar Cable Park y check-in',
                   en:'Arrive at Lunar Cable Park and check in',
                   d_es:'Está en el antiguo canal de remo y piragüismo de los Juegos Mediterráneos 2005. Sistema de 5 torres. Equipo incluido (tabla, casco, chaleco). Si vas con niños, pide el cable infantil.',
                   d_en:'Set in the old rowing canal from the 2005 Mediterranean Games. 5-tower system. Gear included (board, helmet, vest). With children, ask for the kids cable.',
                   km:0, gmaps:'https://www.google.com/maps/search/?api=1&query=Lunar+Cable+Park' },
      { t:'10:30', es:'Briefing de seguridad y primeros intentos en cable infantil',
                   en:'Safety briefing and first attempts on the kids cable',
                   d_es:'15 min de explicación + práctica en el cable bajo. Las primeras caídas son a los 5 minutos, es parte del aprendizaje.',
                   d_en:'15 min briefing + practice on the low cable. First wipeouts come within 5 min, part of learning.',
                   km:0 },
      { t:'12:00', es:'Sesión en cable principal o circuito hinchable',
                   en:'Main cable session or inflatable circuit',
                   d_es:'Cuando consigues levantarte, pasas al cable grande. Si vas con niños o quieres alternar, el circuito hinchable acuático es el mayor del sur de España.',
                   d_en:'Once you can stand up, switch to the main cable. With kids or for a change, the inflatable water circuit is the largest in southern Spain.',
                   km:0 },
      { t:'14:00', es:'Comida en el chiringuito de las instalaciones',
                   en:'Lunch at the on-site chiringuito',
                   d_es:'Picoteo, ensaladas, hamburguesas, cerveza fría. También puedes bajar 10 min en coche a Cuevas del Almanzora pueblo y comer en una venta local.',
                   d_en:'Tapas, salads, burgers, cold beer. Or drive 10 min down to Cuevas del Almanzora village for a local "venta" lunch.',
                   km:0 },
      { t:'16:00', es:'Segunda sesión o kayak/paddle por el canal',
                   en:'Second session or kayak/paddle on the canal',
                   d_es:'Si compraste pase de día, segunda tanda. Si no, prueba kayak o paddle surf, el canal está protegido y el agua plana.',
                   d_en:'Day pass: second round. Otherwise try kayak or paddle, the canal is sheltered and the water is flat.',
                   km:0 },
      { t:'18:00', es:'Parada en Cuevas del Almanzora pueblo · castillo del Marqués',
                   en:'Stop in Cuevas del Almanzora village · Marqués castle',
                   d_es:'A 10 min. Castillo del Marqués de los Vélez (s.XVI) y plaza de la villa para tomar algo. Distancia añadida: ~5 km.',
                   d_en:'10 min away. Castle of the Marqués de los Vélez (16th c.) and the village square for a drink. Added distance: ~5 km.',
                   km:5, gmaps:'https://www.google.com/maps/search/?api=1&query=Castillo+Marqu%C3%A9s+V%C3%A9lez+Cuevas+Almanzora' },
      { t:'19:30', es:'Vuelta a Hestía. Ducha larga, cerveza en la terraza.',
                   en:'Back at Hestía. Long shower, beer on the terrace.',
                   d_es:'~15 min desde Cuevas. Te van a doler músculos que no sabías que tenías. Vale la pena.',
                   d_en:'~15 min from Cuevas. You will ache in muscles you did not know you had. Worth it.',
                   km:18 },
    ],
    tip_es:'A solo 24 min en coche: puedes hacerlo de medio día si vas con tope justo, pero el día completo permite añadir Cuevas del Almanzora pueblo. Reserva online con 24 h en julio-agosto. Crema solar resistente al agua SPF 50, gorra, gafas con cordón, ropa de cambio seca y zapatillas de agua. Edad mínima recomendada: 8 años en cable infantil, 12 años en principal. Saber nadar bien es imprescindible.',
    tip_en:'Just 24 min by car: feasible as a half-day, but full day lets you add Cuevas del Almanzora village. Book online 24 h ahead in July-August. SPF 50 waterproof sunscreen, cap, sunglasses with strap, dry change of clothes and water shoes. Minimum age: 8 on kids cable, 12 on main. Strong swimming required.',
  },
  {
    id:'plan-cabo-gata',
    type:'fullday', audience:'both',
    title_es:'Cabo de Gata esencial',
    title_en:'Cabo de Gata essentials',
    start:'9:30', end:'19:30',
    tags_es:['parque natural','faro','playa virgen'],
    tags_en:['natural park','lighthouse','virgin beach'],
    steps:[
      { t:'9:30',  es:'Salida hacia el Faro de Cabo de Gata',        en:'Drive to the Cabo de Gata lighthouse',
                   d_es:'1 h 15 min. Carretera espectacular junto al mar.',                                    d_en:'1 h 15 min. Stunning seaside road.' },
      { t:'10:45', es:'Faro y Arrecife de las Sirenas',              en:'Lighthouse and Sirenas Reef',
                   d_es:'Mirador con dos columnas volcánicas saliendo del mar.',                                d_en:'Viewpoint with two volcanic columns rising from the sea.' },
      { t:'11:45', es:'Salinas de Cabo de Gata',                     en:'Cabo de Gata Salt Flats',
                   d_es:'Otra colonia de flamencos. Foto desde el observatorio.',                               d_en:'Another flamingo colony. Shot from the observation deck.' },
      { t:'13:30', es:'Comida en San José',                          en:'Lunch in San José',
                   d_es:'La Gallineta o La Ola, junto al mar.',                                                d_en:'La Gallineta or La Ola, right by the sea.' },
      { t:'15:30', es:'Playa de Genoveses o Mónsul',                 en:'Genoveses or Mónsul beach',
                   d_es:'En verano, bus desde San José. En invierno entras con coche.',                         d_en:'Summer: bus from San José. Winter: drive in.' },
      { t:'18:30', es:'Café en San José antes de volver',            en:'Coffee in San José before heading back',
                   d_es:'Terraza del puerto, atardecer suave.',                                                 d_en:'Harbour terrace, gentle sunset.' },
    ],
    tip_es:'Lleva agua y crema solar. La sombra escasea en todo el parque.',
    tip_en:'Bring water and sunscreen. Shade is scarce throughout the park.',
  },
  {
    id:'plan-carboneras-aguamarga',
    type:'fullday', audience:'both',
    title_es:'Carboneras → Mesa Roldán → Agua Amarga',
    title_en:'Carboneras → Mesa Roldán → Agua Amarga',
    start:'9:30', end:'20:00',
    tags_es:['costa salvaje','sendero','pueblo blanco'],
    tags_en:['wild coast','hiking','white village'],
    steps:[
      { t:'9:30',  es:'Salida por la costa hacia Carboneras',        en:'Coastal drive to Carboneras',
                   d_es:'Pasando por Mojácar y Macenas.',                                                       d_en:'Through Mojácar and Macenas.' },
      { t:'11:00', es:'Mesa Roldán: faro y fortaleza',               en:'Mesa Roldán: lighthouse and fortress',
                   d_es:'Mirador 360º. Aquí rodaron Juego de Tronos.',                                          d_en:'360° viewpoint. Filmed for Game of Thrones.' },
      { t:'12:30', es:'Bajada a la Playa de los Muertos',            en:'Down to Playa de los Muertos',
                   d_es:'15 min de sendero pedregoso. Una de las mejores playas de España.',                    d_en:'15 min rocky path. One of Spain\'s best beaches.' },
      { t:'14:30', es:'Comida en Carboneras',                        en:'Lunch in Carboneras',
                   d_es:'Cualquier marisquería del puerto.',                                                    d_en:'Any seafood spot at the harbour.' },
      { t:'16:30', es:'Coche hasta Agua Amarga',                     en:'Drive to Agua Amarga',
                   d_es:'15 min. El pueblo blanco más cuidado de la zona.',                                     d_en:'15 min. The most polished white village around.' },
      { t:'18:00', es:'Aperitivo en Agua Amarga',                    en:'Aperitif in Agua Amarga',
                   d_es:'Terraza con vistas al mar.',                                                           d_en:'Sea-view terrace.' },
    ],
    tip_es:'El sendero a Los Muertos tiene rampa fuerte. Calzado cerrado y agua.',
    tip_en:'The Los Muertos path is steep and rocky. Closed shoes and water.',
  },
  {
    id:'plan-vera-sorbas-tabernas',
    type:'fullday', audience:'both',
    title_es:'Vera pueblo + cuevas de Sorbas + western de Tabernas',
    title_en:'Vera village + Sorbas caves + Tabernas western',
    start:'9:00', end:'19:30',
    tags_es:['cultura','aventura','interior'],
    tags_en:['culture','adventure','inland'],
    steps:[
      { t:'9:00',  es:'Vera pueblo',                                 en:'Vera town',
                   d_es:'Si es jueves, mercadillo. Iglesia de la Encarnación, plaza mayor.',                    d_en:'If Thursday, the street market. Encarnación church, main square.' },
      { t:'11:00', es:'Cuevas de Sorbas',                            en:'Sorbas caves',
                   d_es:'Karst de yeso único en Europa. Visita guiada de 2 h con casco y linterna.',           d_en:'Unique gypsum karst in Europe. 2 h guided visit with helmet and torch.' },
      { t:'13:30', es:'Comida en Sorbas',                            en:'Lunch in Sorbas',
                   d_es:'Cualquier mesón del pueblo. Cocina serrana.',                                          d_en:'Any village inn. Mountain home cooking.' },
      { t:'15:30', es:'Desierto de Tabernas',                        en:'Tabernas Desert',
                   d_es:'Fort Bravo o Mini Hollywood, único desierto auténtico de Europa.',                    d_en:'Fort Bravo or Mini Hollywood, Europe\'s only true desert.' },
      { t:'18:00', es:'Vuelta con parada en bar de carretera',       en:'Return with a roadside-bar stop',
                   d_es:'Caña, tapa, atardecer entre olivos.',                                                  d_en:'Beer, tapa, sunset among olive groves.' },
    ],
    tip_es:'Reserva las cuevas con antelación, los grupos son pequeños.',
    tip_en:'Book the caves in advance, groups are small.',
  },

  // ── TARDE-NOCHE ───────────────────────────────────────────────
  {
    id:'plan-monsul-cena',
    type:'evening', audience:'adults',
    title_es:'Atardecer en Mónsul + cena en San José',
    title_en:'Sunset at Mónsul + dinner in San José',
    start:'17:00', end:'23:00',
    tags_es:['atardecer','playa','cena con vistas'],
    tags_en:['sunset','beach','dinner with a view'],
    steps:[
      { t:'17:00', es:'Salida hacia San José',                       en:'Drive to San José',
                   d_es:'1 h. En verano deja el coche en la entrada y coge el bus.',                            d_en:'1 h. In summer leave the car at the entrance and take the bus.' },
      { t:'18:30', es:'Atardecer en Mónsul',                         en:'Sunset at Mónsul',
                   d_es:'Sube a la duna y sentirás Indiana Jones.',                                             d_en:'Climb the dune, pure Indiana Jones.' },
      { t:'20:30', es:'Paseo por San José',                          en:'Stroll through San José',
                   d_es:'Puerto, calles peatonales, terrazas.',                                                 d_en:'Harbour, pedestrian streets, terraces.' },
      { t:'21:30', es:'Cena en La Ola junto al mar',                 en:'Dinner at La Ola by the sea',
                   d_es:'Mesa al borde del agua. Reserva.',                                                     d_en:'Table at the water\'s edge. Book.' },
      { t:'23:00', es:'Copa en alguna terraza del puerto',           en:'A drink at a harbour terrace',
                   d_es:'San José se vacía pronto, así que vuelve relajado.',                                   d_en:'San José empties early, drive back relaxed.' },
    ],
    tip_es:'Lleva chaqueta: en cuanto cae el sol refresca, incluso en agosto.',
    tip_en:'Bring a jacket, once the sun sets it cools down even in August.',
  },
  {
    id:'plan-mojacar-noche',
    type:'evening', audience:'adults',
    title_es:'Mojácar pueblo al anochecer',
    title_en:'Mojácar village at nightfall',
    start:'17:30', end:'23:30',
    tags_es:['pueblo blanco','mirador','copa'],
    tags_en:['white village','viewpoint','drinks'],
    steps:[
      { t:'17:30', es:'Subir a Mojácar pueblo',                      en:'Drive up to Mojácar',
                   d_es:'25 min. Aparca abajo y sube andando.',                                                 d_en:'25 min. Park below and walk up.' },
      { t:'18:30', es:'Mirador del Castillo · vistas 360°',          en:'Castle viewpoint · 360° views',
                   d_es:'Mediterráneo, Sierra Cabrera, salar de la Algaida.',                                   d_en:'Mediterranean, Sierra Cabrera, Algaida salt-marsh.' },
      { t:'19:30', es:'Paseo por la Plaza Nueva',                    en:'Stroll along Plaza Nueva',
                   d_es:'Atardecer en cafés con jazmín.',                                                       d_en:'Sunset at cafés scented with jasmine.' },
      { t:'21:00', es:'Cena en Cabo Norte',                          en:'Dinner at Cabo Norte',
                   d_es:'Buena materia prima, ambiente tranquilo.',                                             d_en:'Quality produce, calm atmosphere.' },
      { t:'23:00', es:'Copa con el pueblo iluminado',                en:'A drink with the village lit up',
                   d_es:'Cualquier terraza alta, Mojácar de noche es magia.',                                  d_en:'Any rooftop terrace, Mojácar lit up is magic.' },
    ],
    tip_es:'Las cuestas son empinadas. Calzado cómodo si os gusta callejear.',
    tip_en:'The streets are steep. Comfy shoes if you like to wander.',
  },
  {
    id:'plan-riad-cabrera',
    type:'evening', audience:'adults',
    title_es:'Cena en Riad Cabrera (Sierra Cabrera)',
    title_en:'Dinner at Riad Cabrera (Sierra Cabrera)',
    start:'18:00', end:'23:30',
    tags_es:['montaña','marroquí','cena especial'],
    tags_en:['mountain','Moroccan','special dinner'],
    steps:[
      { t:'18:00', es:'Salida hacia la Sierra Cabrera',              en:'Drive to Sierra Cabrera',
                   d_es:'45 min de carretera de montaña, atardecer entre olivos.',                             d_en:'45 min of mountain road, sunset through olive groves.' },
      { t:'19:30', es:'Mirador de la Sierra',                        en:'Sierra viewpoint',
                   d_es:'Pintamos el valle con la luz dorada del final del día.',                               d_en:'The valley painted in late-day gold.' },
      { t:'21:00', es:'Cena en Riad Cabrera',                        en:'Dinner at Riad Cabrera',
                   d_es:'Tagines, té de menta, decoración marroquí auténtica. Reserva sí o sí.',                d_en:'Tagines, mint tea, authentic Moroccan decor. Reserve in advance.' },
      { t:'23:00', es:'Vuelta tranquila a Hestía',                   en:'Calm drive back to Hestía',
                   d_es:'Lleva mantita, la sierra refresca por la noche.',                                     d_en:'Bring a light blanket, the sierra cools at night.' },
    ],
    tip_es:'Carretera de montaña sinuosa. Si os marea, tomad el bíodramina antes.',
    tip_en:'Winding mountain road. If you get carsick, take meds beforehand.',
  },
  {
    id:'plan-cala-enmedio-tarde',
    type:'evening', audience:'adults',
    title_es:'Cala de Enmedio + Agua Amarga al anochecer',
    title_en:'Cala de Enmedio + Agua Amarga at dusk',
    start:'16:00', end:'23:00',
    tags_es:['cala virgen','baño','cena pueblo'],
    tags_en:['virgin cove','swim','village dinner'],
    steps:[
      { t:'16:00', es:'Salida hacia Agua Amarga',                    en:'Drive to Agua Amarga',
                   d_es:'1 h por la costa.',                                                                    d_en:'1 h along the coast.' },
      { t:'17:00', es:'Sendero a la Cala de Enmedio',                en:'Path to Cala de Enmedio',
                   d_es:'30 min campo a través. Casi vacía a partir de las 17:00.',                             d_en:'30 min cross-country. Nearly empty after 5 pm.' },
      { t:'17:30', es:'Baño y atardecer en la cala',                 en:'Swim and sunset in the cove',
                   d_es:'Arena blanca, roca esculpida, agua cristalina.',                                       d_en:'White sand, sculpted rock, crystalline water.' },
      { t:'19:30', es:'Vuelta caminando a Agua Amarga',              en:'Walk back to Agua Amarga',
                   d_es:'Calzado cerrado para la pista de tierra.',                                             d_en:'Closed shoes for the dirt path.' },
      { t:'21:00', es:'Cena en Agua Amarga frente al mar',           en:'Dinner in Agua Amarga by the sea',
                   d_es:'Cualquier restaurante del paseo. Ambiente boho.',                                      d_en:'Any seafront restaurant. Boho atmosphere.' },
    ],
    tip_es:'Llévate una toalla extra y agua, la cala no tiene servicios.',
    tip_en:'Bring an extra towel and water, the cove has no services.',
  },

  // ── PLANES CON NIÑOS ─────────────────────────────────────────
  {
    id:'plan-flamencos-niños',
    type:'morning', audience:'kids',
    title_es:'Flamencos en las Salinas + barco en Garrucha',
    title_en:'Flamingos at the Salt Flats + Garrucha boat',
    start:'9:00', end:'14:30',
    tags_es:['niños','animales','barco'],
    tags_en:['kids','animals','boat'],
    steps:[
      { t:'9:00',  es:'Sendero a las Salinas de Puerto Rey',         en:'Walk to Puerto Rey Salt Flats',
                   d_es:'Acceso peatonal directo desde la urbanización Pueblo Salinas. Llevad binoculares, los flamencos están a 50-100 m.', d_en:'Direct walking access from the Pueblo Salinas complex. Bring binoculars, flamingos are 50-100 m away.' },
      { t:'10:30', es:'Desayuno en Garrucha',                        en:'Breakfast in Garrucha',
                   d_es:'Cruasán y zumo en cualquier bar del paseo. Cerca del puerto.',                            d_en:'Croissant and juice at any promenade bar near the harbour.' },
      { t:'11:30', es:'Excursión en barco desde el puerto',          en:'Boat trip from the harbour',
                   d_es:'Mar Azul y otras compañías ofrecen vueltas de 1 h costeras. Reserva el día antes.',       d_en:'Mar Azul and others offer 1 h coastal tours. Book the day before.' },
      { t:'13:00', es:'Comida en Pizzería Pomodoro',                 en:'Lunch at Pizzería Pomodoro',
                   d_es:'A pie de playa, ambiente familiar, niños pueden moverse.',                                d_en:'Right on the beach, family-friendly, kids can roam.' },
    ],
    tip_es:'En invierno los barcos no salen. Llamad antes para confirmar, Mar Azul +34 950 13 24 11.',
    tip_en:'No boats in winter, call to confirm: Mar Azul +34 950 13 24 11.',
  },
  {
    id:'plan-mini-hollywood',
    type:'fullday', audience:'kids',
    title_es:'Mini Hollywood (Oasys, Parque del Oeste)',
    title_en:'Mini Hollywood (Oasys Western Park)',
    start:'10:00', end:'19:00',
    tags_es:['niños','western','animales','desierto'],
    tags_en:['kids','western','animals','desert'],
    steps:[
      { t:'10:00', es:'Salida hacia el Desierto de Tabernas',        en:'Drive to the Tabernas Desert',
                   d_es:'45 min en coche por la A-7 hacia Almería.',                                               d_en:'45 min on the A-7 towards Almería.' },
      { t:'11:30', es:'Show del Oeste · gunfighters',                en:'Wild West gunfight show',
                   d_es:'En la calle principal del poblado. Los niños alucinan con los disparos y los caballos.',  d_en:'On the main street. Kids love the gunfire and horses.' },
      { t:'13:00', es:'Comida en el saloon',                         en:'Lunch at the saloon',
                   d_es:'Hamburguesas, alitas, burrito mexicano. Apto para niños.',                                d_en:'Burgers, wings, Mexican burrito. Kid-approved.' },
      { t:'14:30', es:'Reserva zoológica del desierto',              en:'Desert zoo reserve',
                   d_es:'Lobos, rapaces, pumas, dromedarios. Educativo y bien cuidado.',                           d_en:'Wolves, raptors, pumas, camels. Educational and well kept.' },
      { t:'16:00', es:'Show de can-can en el saloon',                en:'Can-can show at the saloon',
                   d_es:'Tradicional. Apto para todos los públicos.',                                              d_en:'Classic. Family-friendly.' },
      { t:'17:30', es:'Piscinas del parque (verano)',                en:'Park pools (summer)',
                   d_es:'En temporada de calor. Llevad bañador y toalla.',                                         d_en:'Hot season only. Bring swimwear and towels.' },
    ],
    tip_es:'Compra entrada online, ahorras 2-3 € y evitas la cola en taquilla.',
    tip_en:'Buy tickets online, saves €2-3 and skips the queue.',
  },
  {
    id:'plan-geoda-pulpi',
    type:'fullday', audience:'kids',
    title_es:'Geoda gigante de Pulpí + Playa de los Cocedores',
    title_en:'Pulpí giant geode + Cocedores beach',
    start:'10:00', end:'19:00',
    tags_es:['niños','minería','aventura','playa'],
    tags_en:['kids','mining','adventure','beach'],
    steps:[
      { t:'10:00', es:'Salida hacia Pulpí',                          en:'Drive to Pulpí',
                   d_es:'45 min. Reserva online imprescindible, grupos pequeños.',                                d_en:'45 min. Online booking required, small groups only.' },
      { t:'11:00', es:'Visita guiada a la Geoda Gigante',            en:'Guided tour of the Giant Geode',
                   d_es:'8 m de cristales, la segunda más grande del mundo. Casco, linterna y arnés incluidos.',  d_en:'8 m of crystals, second largest in the world. Helmet, torch and harness included.' },
      { t:'13:00', es:'Comida en San Juan de los Terreros',          en:'Lunch in San Juan de los Terreros',
                   d_es:'Pueblo costero pequeño con varios restaurantes a pie de mar.',                            d_en:'Small coastal town with several seafront restaurants.' },
      { t:'15:30', es:'Playa de los Cocedores',                      en:'Cocedores beach',
                   d_es:'Cuevas excavadas en la arenisca, perfectas para que los niños exploren. Aguas turquesas.', d_en:'Sandstone caves perfect for kids to explore. Turquoise water.' },
      { t:'18:00', es:'Helado en San Juan o Pulpí pueblo',           en:'Ice cream in San Juan or Pulpí',
                   d_es:'Última parada antes de volver.',                                                          d_en:'Last stop before heading back.' },
    ],
    tip_es:'Reserva la Geoda con 1-2 semanas de antelación. Edad mínima 6 años.',
    tip_en:'Book the geode 1-2 weeks ahead. Minimum age 6.',
  },
  {
    id:'plan-aqua-vera',
    type:'fullday', audience:'kids',
    title_es:'Aqua Vera (parque acuático) + cena en chiringuito',
    title_en:'Aqua Vera waterpark + beach-bar dinner',
    start:'11:00', end:'21:30',
    tags_es:['niños','toboganes','playa','verano'],
    tags_en:['kids','slides','beach','summer'],
    steps:[
      { t:'11:00', es:'Apertura de Aqua Vera',                       en:'Aqua Vera opens',
                   d_es:'Solo abre en temporada (junio-septiembre). 10 min en coche desde Hestía.',                d_en:'Open only in summer (June-September). 10 min drive from Hestía.' },
      { t:'14:00', es:'Comida dentro del parque',                    en:'Lunch inside the park',
                   d_es:'O salís y volvéis con sello en la mano. Hay menú infantil.',                              d_en:'Or step out and come back with a hand stamp. Kids menu available.' },
      { t:'15:00', es:'Toboganes y río salvaje',                     en:'Slides and lazy river',
                   d_es:'Hay zona infantil con altura mínima muy baja y zona para mayores.',                       d_en:'Kids area with low height limits and a bigger-kids area.' },
      { t:'18:30', es:'Salida del parque · ducha en Hestía',         en:'Leave the park · shower at Hestía',
                   d_es:'Volved relajados, secad, descansad un rato.',                                              d_en:'Drive back relaxed, dry off, rest a while.' },
      { t:'20:30', es:'Cena en Chiringuito Playa Turquesa',          en:'Dinner at Chiringuito Playa Turquesa',
                   d_es:'Pizza/pasta a pie de arena. Andando desde Hestía. Niños pueden seguir jugando en la playa.', d_en:'Pizza/pasta on the sand. Walkable from Hestía. Kids can play on the beach.' },
    ],
    tip_es:'Aqua Vera no abre fuera de temporada. Llamad antes para confirmar fechas si vais en mayo o septiembre.',
    tip_en:'Aqua Vera is closed out of season. Call to confirm dates in May or September.',
  },
  {
    id:'plan-mojacar-niños',
    type:'evening', audience:'kids',
    title_es:'Mojácar pueblo + heladería + cena pizzería',
    title_en:'Mojácar village + ice cream + pizza dinner',
    start:'17:30', end:'22:30',
    tags_es:['niños','pueblo blanco','helado','pizza'],
    tags_en:['kids','white village','ice cream','pizza'],
    steps:[
      { t:'17:30', es:'Subir a Mojácar pueblo',                      en:'Drive up to Mojácar',
                   d_es:'25 min. Aparcad abajo en el parking público y subid andando, más fresco al atardecer.',  d_en:'25 min. Park below in the public lot and walk up, cooler at sunset.' },
      { t:'18:30', es:'Mirador del Castillo',                        en:'Castle viewpoint',
                   d_es:'Cuesta arriba con escalones, niños mayores de 4 años lo disfrutan. Vistas al mar.',      d_en:'Uphill with steps, kids 4+ enjoy it. Sea views.' },
      { t:'19:30', es:'Helado en la Plaza Nueva',                    en:'Ice cream on Plaza Nueva',
                   d_es:'Sentaos en la plaza con vistas al Mediterráneo. Heladería artesanal.',                    d_en:'Sit on the square with sea views. Artisan ice cream.' },
      { t:'20:30', es:'Cena en pizzería del pueblo',                 en:'Dinner at a village pizzeria',
                   d_es:'Cabo Norte tiene menú infantil; otros sitios también. Reservad si es viernes/sábado.',     d_en:'Cabo Norte has a kids menu; others too. Book Fri/Sat.' },
      { t:'22:00', es:'Bajada al coche',                             en:'Walk back down',
                   d_es:'Mojácar de noche es magia con farolillos.',                                                d_en:'Mojácar at night is magic with the lanterns.' },
    ],
    tip_es:'El carrito de bebé no es la mejor opción, calzado bueno para los peques en las cuestas empedradas.',
    tip_en:'Strollers are awkward, solid shoes for the kids on the cobbled streets.',
  },

  // ── PLANES EXTRA (rutas, trekking, escapadas) ────────────────
  {
    id:'plan-carretera-cabo',
    type:'fullday', audience:'both',
    title_es:'Carretera del Cabo: calas escondidas en coche',
    title_en:'Cabo coastal road: hidden coves by car',
    start:'9:30', end:'19:30',
    tags_es:['ruta en coche','calas vírgenes','snorkel'],
    tags_en:['road trip','virgin coves','snorkel'],
    steps:[
      { t:'9:30',  es:'Salida hacia Carboneras por la costa',         en:'Drive south along the coast to Carboneras',
                   d_es:'AL-5106. Carretera con curvas y miradores espectaculares.',                              d_en:'AL-5106. Winding road with stunning viewpoints.' },
      { t:'10:30', es:'Mirador de Mesa Roldán y bajada a Los Muertos', en:'Mesa Roldán viewpoint and descent to Los Muertos',
                   d_es:'Aparcas arriba y bajas a la playa por sendero.',                                          d_en:'Park at the top and walk down the trail.' },
      { t:'12:30', es:'Cala del Plomo (Agua Amarga)',                en:'Cala del Plomo (Agua Amarga)',
                   d_es:'Pista de tierra · 30 min andando · casi siempre vacía.',                                  d_en:'Dirt road · 30 min walk · almost always empty.' },
      { t:'14:30', es:'Comida en Las Negras o Agua Amarga',          en:'Lunch in Las Negras or Agua Amarga',
                   d_es:'Las Negras tiene ambiente bohemio; Agua Amarga más cuidado.',                             d_en:'Las Negras has bohemian vibe; Agua Amarga is more polished.' },
      { t:'16:30', es:'Playazo de Rodalquilar',                       en:'Playazo de Rodalquilar',
                   d_es:'Aparcamiento al pie de la playa. Castillo de San Ramón al sur.',                          d_en:'Park right by the beach. San Ramón castle to the south.' },
      { t:'18:00', es:'La Isleta del Moro: snorkel y aperitivo',     en:'La Isleta del Moro: snorkel and aperitif',
                   d_es:'Pueblo pesquero diminuto. Snorkel en el Peñón Blanco. Cerveza al sol.',                  d_en:'Tiny fishing village. Snorkel at Peñón Blanco. Beer in the sun.' },
    ],
    tip_es:'Lleva neumáticos en buen estado: hay tramos de pista que pinchan. Y agua, mucha agua.',
    tip_en:'Make sure your tyres are sound, some dirt tracks bite. Bring lots of water.',
  },
  {
    id:'plan-trek-san-pedro',
    type:'fullday', audience:'adults',
    title_es:'Trekking del litoral · Las Negras → Cala de San Pedro',
    title_en:'Coastal trek · Las Negras → Cala de San Pedro',
    start:'8:30', end:'19:00',
    tags_es:['trekking','sendero costero','cala virgen'],
    tags_en:['hiking','coastal path','virgin cove'],
    steps:[
      { t:'8:30',  es:'Salida hacia Las Negras',                     en:'Drive to Las Negras',
                   d_es:'1 h en coche. Aparcad en el pueblo, junto a la playa.',                                   d_en:'1 h drive. Park in the village, next to the beach.' },
      { t:'10:00', es:'Inicio del sendero costero (PR-A 357)',       en:'Start of the coastal trail (PR-A 357)',
                   d_es:'Sale del extremo norte del pueblo. 90 min andando con desnivel moderado.',                d_en:'Starts at the north end of the village. 90 min walk with moderate elevation.' },
      { t:'11:30', es:'Llegada a la Cala de San Pedro',              en:'Arrival at Cala de San Pedro',
                   d_es:'Cala virgen con fuente natural. Comunidad estable, sin servicios. Agua limpia.',          d_en:'Virgin cove with natural spring. Long-time community, no services. Clean water.' },
      { t:'12:00', es:'Baño y bocadillo en la cala',                 en:'Swim and packed lunch in the cove',
                   d_es:'Llevad la comida, no hay nada que comprar. Sombra escasa.',                              d_en:'Bring food, nothing to buy. Little shade.' },
      { t:'15:00', es:'Vuelta caminando · 90 min',                   en:'Walk back · 90 min',
                   d_es:'O vuelta en taxi-barca por unos 10 € por persona si están operando.',                     d_en:'Or boat-taxi back for ~€10 per person if operating.' },
      { t:'17:30', es:'Cerveza en Las Negras',                       en:'Beer in Las Negras',
                   d_es:'Premio en alguna terraza con vistas al pedregal.',                                        d_en:'Reward yourselves on a pebble-beach terrace.' },
    ],
    tip_es:'Calzado de trekking obligatorio. 3 L de agua por persona. Crema solar y gorra. Sombrita en la cala, la sombra escasea.',
    tip_en:'Trekking shoes required. 3 L water per person. Sunscreen and hat. Take a beach umbrella, shade is scarce.',
  },
  {
    id:'plan-murcia-gastro',
    type:'fullday', audience:'both',
    title_es:'Murcia capital y su gastronomía',
    title_en:'Murcia city and its gastronomy',
    start:'9:00', end:'20:00',
    tags_es:['ciudad','tapas','cultura'],
    tags_en:['city','tapas','culture'],
    steps:[
      { t:'9:00',  es:'Salida hacia Murcia',                         en:'Drive to Murcia',
                   d_es:'1 h 30 min por la A-7. Aparcamiento subterráneo en el centro (Plaza Circular).',          d_en:'1 h 30 min on the A-7. Underground parking downtown (Plaza Circular).' },
      { t:'11:00', es:'Catedral de Santa María',                     en:'Cathedral of Santa María',
                   d_es:'Fachada barroca, torre con vistas. Entrada combinada al museo.',                          d_en:'Baroque façade, bell tower with views. Combined ticket includes the museum.' },
      { t:'12:30', es:'Plaza de las Flores · tapeo',                 en:'Plaza de las Flores · tapas',
                   d_es:'Pasteles de carne, marineras, michirones, zarangollo. Un poco en cada terraza.',           d_en:'Meat pasties, marineras (anchovy on potato salad), michirones, zarangollo. A bite at each terrace.' },
      { t:'14:30', es:'Comida en El Rincón de Pepe o Salzillo',      en:'Lunch at El Rincón de Pepe or Salzillo',
                   d_es:'Cocina murciana tradicional. Caldero, arroz a banda, mero al horno.',                     d_en:'Traditional Murcian cuisine. Caldero, arroz a banda, baked grouper.' },
      { t:'16:30', es:'Real Casino de Murcia',                       en:'Real Casino de Murcia',
                   d_es:'Edificio único del siglo XIX. Patio árabe, biblioteca inglesa, salón pompeyano.',         d_en:'Unique 19th-century building. Arab patio, English library, Pompeian hall.' },
      { t:'17:30', es:'Paseo por Trapería y Platería',               en:'Stroll along Trapería and Platería',
                   d_es:'Calles peatonales con tiendas históricas y heladerías.',                                  d_en:'Pedestrian streets with historic shops and gelaterias.' },
    ],
    tip_es:'Si vais en jueves, parad a la vuelta en el mercadillo de Vera para comprar producto de Murcia: pimentón, paparajotes, vino del Bullas.',
    tip_en:'If on Thursday, stop at Vera market on the way back for Murcian produce: paprika, paparajotes, Bullas wine.',
  },
  {
    id:'plan-almeria-capital',
    type:'fullday', audience:'both',
    title_es:'Almería capital · un día completo',
    title_en:'Almería city · a full day',
    start:'9:00', end:'21:30',
    tags_es:['ciudad','cultura','tapas','historia'],
    tags_en:['city','culture','tapas','history'],
    steps:[
      { t:'9:00',  es:'Salida hacia Almería',                       en:'Drive to Almería',
                   d_es:'1 h 15 min por la A-7. Aparcamiento en el centro (Obispo Orberá o Plaza Vieja).',                d_en:'1 h 15 min on the A-7. Park downtown (Obispo Orberá or Plaza Vieja).' },
      { t:'10:30', es:'Alcazaba',                                   en:'Alcazaba fortress',
                   d_es:'La segunda mayor fortaleza musulmana de Al-Ándalus. Tres recintos, vistas al puerto. Entrada gratis para UE.', d_en:'The second-largest Muslim fortress in Al-Andalus. Three enclosures, harbour views. Free entry for EU citizens.' },
      { t:'12:30', es:'Catedral-fortaleza',                         en:'Cathedral-fortress',
                   d_es:'Catedral renacentista del XVI con aspecto de fortaleza por las incursiones berberiscas. Torre subible.',         d_en:'16th-century Renaissance cathedral built like a fortress against Barbary raids. Climbable tower.' },
      { t:'13:30', es:'Tapeo en Plaza Vieja y centro',              en:'Tapas in Plaza Vieja and old town',
                   d_es:'Tradición almeriense: pides una caña y eliges tapa gratis. Casa Puga, La Mala, El Quinto Toro.',                 d_en:'Almería tradition: order a beer, pick a free tapa. Casa Puga, La Mala, El Quinto Toro.' },
      { t:'15:30', es:'Refugios de la Guerra Civil',                en:'Civil War shelters',
                   d_es:'4,5 km subterráneos bajo el Paseo. Visita guiada de 1 h, reserva online en tickets.almeriaculturayocio.es.',     d_en:'4.5 km of tunnels under the Paseo. 1 h guided visit, book online at tickets.almeriaculturayocio.es.' },
      { t:'17:00', es:'Cable Inglés y paseo marítimo',              en:'Cable Inglés and seafront',
                   d_es:'Cargadero de mineral del XIX, hito industrial. Paseo hasta la Playa del Zapillo.',                               d_en:'19th-century iron ore loader, industrial landmark. Walk down to Playa del Zapillo.' },
      { t:'18:30', es:'Café o helado en Calle de las Tiendas',      en:'Coffee or ice-cream on Calle de las Tiendas',
                   d_es:'La calle comercial más antigua de la ciudad. Heladería Bornay, Café Colón.',                                     d_en:'The oldest commercial street in town. Bornay ice-cream parlour, Café Colón.' },
      { t:'20:00', es:'Cena con vistas en el puerto',               en:'Dinner with views at the harbour',
                   d_es:'Terrace bar o Joseba Añorga (Club de Mar). Pescaíto frito, arroces y atardecer sobre el agua.',                  d_en:'Terrace bar or Joseba Añorga (Club de Mar). Fried fish, rice dishes and sunset over the water.' },
    ],
    tip_es:'En verano dale la vuelta: tapeo y refugios por la mañana, baño en el Zapillo a media tarde y cena tardía. La luz del atardecer sobre la Alcazaba y la catedral es de las cosas más bonitas de Almería.',
    tip_en:'In summer flip it: tapas + shelters in the morning, swim at Zapillo mid-afternoon, late dinner. The evening light on the Alcazaba and cathedral is one of Almería\'s finest sights.',
  },
  {
    id:'plan-nijar-ceramica',
    type:'fullday', audience:'both',
    title_es:'San José + Níjar y sus alfareros',
    title_en:'San José + Níjar pottery workshops',
    start:'10:00', end:'20:00',
    tags_es:['cultura','artesanía','pueblo blanco'],
    tags_en:['culture','crafts','white village'],
    steps:[
      { t:'10:00', es:'Salida hacia San José',                       en:'Drive to San José',
                   d_es:'1 h. Aparcamiento gratuito a la entrada del pueblo.',                                     d_en:'1 h drive. Free parking at the village entrance.' },
      { t:'11:30', es:'Paseo por el puerto y la playa de San José',  en:'Walk the harbour and San José beach',
                   d_es:'Mañana tranquila. Cafés con vista al Mediterráneo.',                                      d_en:'Quiet morning. Cafés with Mediterranean views.' },
      { t:'13:30', es:'Comida en La Gallineta',                      en:'Lunch at La Gallineta',
                   d_es:'Junto al mar, productos del Cabo de Gata. Reserva.',                                      d_en:'Seaside, Cabo de Gata produce. Book ahead.' },
      { t:'15:30', es:'Subir a Níjar pueblo',                         en:'Drive up to Níjar village',
                   d_es:'30 min. Pueblo blanco colgado en la sierra Alhamilla.',                                    d_en:'30 min. White village clinging to the Alhamilla mountains.' },
      { t:'16:30', es:'Talleres de cerámica en la calle Real',       en:'Pottery workshops on Calle Real',
                   d_es:'Cerámica Tito · Cerámica Cosano · El Oficio. Cada uno con estilo propio. Compra una pieza.', d_en:'Cerámica Tito · Cerámica Cosano · El Oficio. Each with its own style. Buy a piece.' },
      { t:'18:00', es:'Mirador de la Atalaya',                       en:'Atalaya viewpoint',
                   d_es:'Vistas al Cabo de Gata y al desierto. Muy bueno al atardecer.',                            d_en:'Views over Cabo de Gata and the desert. Best at sunset.' },
      { t:'19:00', es:'Café o tapa en la Plaza de la Glorieta',      en:'Coffee or tapa at Plaza de la Glorieta',
                   d_es:'Antes de bajar a la N-340.',                                                              d_en:'Before heading back down to the N-340.' },
    ],
    tip_es:'Cada taller cierra a sus horas, abren mañanas y desde las 17:00. Llamad antes si vais en pleno verano: en agosto hay menos actividad.',
    tip_en:'Each workshop has its own hours, typically mornings and from 5 pm. Call ahead in mid-summer; August is quieter.',
  },

  // ── PLANES EXTRA · investigación web (kayak, buceo, estrellas, copas, juegos) ─
  {
    id:'plan-kayak-cabo',
    type:'morning', audience:'adults',
    title_es:'Kayak guiado en Cabo de Gata · ruta del Corralete',
    title_en:'Guided kayak in Cabo de Gata · Corralete route',
    start:'9:00', end:'14:30',
    tags_es:['kayak','aventura','snorkel'],
    tags_en:['kayak','adventure','snorkel'],
    steps:[
      { t:'9:00',  es:'Salida hacia Agua Amarga',                    en:'Drive to Agua Amarga',
                   d_es:'1 h por la costa. Aparcad en el pueblo.',                                                d_en:'1 h coastal drive. Park in the village.' },
      { t:'10:30', es:'Briefing técnico y kayak doble o individual', en:'Technical briefing + single or double kayak',
                   d_es:'Las empresas ofrecen ruta de 2 h (~30 €/adulto, 20 €/niño). Toyo Aventura, Cabo de Gata Activo, Medialuna.', d_en:'Operators offer 2 h routes (~€30/adult, €20/child). Toyo Aventura, Cabo de Gata Activo, Medialuna.' },
      { t:'11:00', es:'Ruta a la Cala del Plomo y cuevas',           en:'Route to Cala del Plomo and sea caves',
                   d_es:'Acantilados, cuevas marinas, parada para snorkel en agua transparente.',                  d_en:'Cliffs, sea caves, snorkel break in clear water.' },
      { t:'13:00', es:'Comida en Agua Amarga frente al mar',         en:'Lunch in Agua Amarga by the sea',
                   d_es:'Cualquier restaurante del paseo: habéis sudado, os lo merecéis.',                       d_en:'Any seafront restaurant, you earned it.' },
    ],
    tip_es:'Reservad la víspera. Bañador puesto, escarpines o calzado de neopreno, crema biodegradable y una botella de agua.',
    tip_en:'Book the day before. Wear swimwear, water shoes, biodegradable sunscreen and bring a bottle.',
  },
  {
    id:'plan-snorkel-familia',
    type:'morning', audience:'kids',
    title_es:'Snorkel guiado en familia (San José)',
    title_en:'Family snorkel tour (San José)',
    start:'10:00', end:'14:30',
    tags_es:['niños','snorkel','animales marinos'],
    tags_en:['kids','snorkel','marine life'],
    steps:[
      { t:'10:00', es:'Salida hacia San José',                       en:'Drive to San José',
                   d_es:'1 h. Aparcamiento gratuito a la entrada del pueblo.',                                     d_en:'1 h. Free parking at the village entrance.' },
      { t:'11:30', es:'Briefing y entrega de equipo neopreno',       en:'Briefing and wetsuit gear handout',
                   d_es:'Eco Agata u otras empresas: incluyen gafas, tubo, neopreno y chaleco.',                  d_en:'Eco Agata and others: mask, snorkel, wetsuit and vest included.' },
      { t:'12:00', es:'Ruta de snorkel en el Arrecife de las Sirenas', en:'Snorkel at Arrecife de las Sirenas',
                   d_es:'Aguas cristalinas, peces de colores, posidonia. Apto desde 6 años (con monitor).',        d_en:'Clear water, colourful fish, posidonia meadows. Suitable from age 6.' },
      { t:'13:30', es:'Comida en La Ola junto al mar',               en:'Lunch at La Ola by the sea',
                   d_es:'Pescaíto frito y arroces sencillos. Niños menú.',                                         d_en:'Fried fish and simple rice dishes. Kids menu.' },
    ],
    tip_es:'Tras el snorkel, aplicad crema solar de nuevo: el sol pega más después de salir del agua.',
    tip_en:'Reapply sunscreen after snorkelling, the sun bites harder once you\'re dry.',
  },
  {
    id:'plan-buceo-las-negras',
    type:'fullday', audience:'adults',
    title_es:'Buceo en Las Negras + comida + tarde de calas',
    title_en:'Diving in Las Negras + lunch + afternoon coves',
    start:'9:30', end:'19:00',
    tags_es:['buceo','aventura','calas'],
    tags_en:['diving','adventure','coves'],
    steps:[
      { t:'9:30',  es:'Salida hacia Las Negras',                     en:'Drive to Las Negras',
                   d_es:'55 min. Aparcad en el pueblo.',                                                          d_en:'55 min. Park in the village.' },
      { t:'10:30', es:'Briefing y bautismo / inmersión guiada',      en:'Briefing and dive (try-dive or certified)',
                   d_es:'Buceo Las Negras y otras empresas. Visibilidad de 15-30 m, posidonia, fauna mediterránea.', d_en:'Buceo Las Negras and others. 15-30 m visibility, posidonia, Mediterranean fauna.' },
      { t:'13:30', es:'Comida en una terraza del paseo',             en:'Lunch on a promenade terrace',
                   d_es:'Las Negras tiene un par de sitios buenos. Ambiente bohemio.',                             d_en:'Las Negras has a couple of good spots. Bohemian vibe.' },
      { t:'16:00', es:'Tarde en el Playazo de Rodalquilar',          en:'Afternoon at Playazo de Rodalquilar',
                   d_es:'10 min en coche. Acceso fácil al pie de la playa, sombra de paragüeros y descanso.',     d_en:'10 min drive. Easy access at the beach, parasol shade and rest.' },
      { t:'18:00', es:'Café o cerveza en La Isleta del Moro',        en:'Coffee or beer in La Isleta del Moro',
                   d_es:'Pueblito pesquero a 5 min. Atardecer relajado antes de volver.',                          d_en:'Tiny fishing village 5 min away. Relaxed sunset before driving back.' },
    ],
    tip_es:'Bautismo de buceo desde unos 70 €. No hay que ser titulado pero sí saber nadar y no tener problemas de oídos.',
    tip_en:'Try-dive from around €70. No certificate needed but you must swim and have no ear issues.',
  },
  {
    id:'plan-parque-vera-niños',
    type:'evening', audience:'kids',
    title_es:'Parque de ocio infantil en Vera + cena familiar',
    title_en:'Vera kids fun-park + family dinner',
    start:'17:00', end:'21:30',
    tags_es:['niños','minigolf','camas elásticas','cena'],
    tags_en:['kids','minigolf','trampolines','dinner'],
    steps:[
      { t:'17:00', es:'Centro Deportivo Puerto Rey · parque infantil', en:'Puerto Rey sports complex · kids park',
                   d_es:'A 10 min de Hestía. Minigolf, camas elásticas vallada, castillos hinchables, karts de pedales.', d_en:'10 min from Hestía. Minigolf, fenced trampolines, bouncy castles, pedal go-karts.' },
      { t:'19:00', es:'Helado o granizado a pie de pista',           en:'Ice cream or slushie poolside',
                   d_es:'Mientras los peques siguen quemando energía.',                                            d_en:'While the kids burn off the rest of their energy.' },
      { t:'20:00', es:'Vuelta a Hestía y ducha rápida',              en:'Back to Hestía for a quick shower',
                   d_es:'Cambio de ropa antes de salir a cenar.',                                                  d_en:'Change before heading out for dinner.' },
      { t:'20:45', es:'Cena en Pizzería Pomodoro a pie de playa',    en:'Dinner at Pizzería Pomodoro on the beach',
                   d_es:'Pizza, pasta, niños menú. Andando desde Hestía.',                                         d_en:'Pizza, pasta, kids menu. Walkable from Hestía.' },
    ],
    tip_es:'Las hinchables y los karts cierran sobre las 20:00 en invierno y 22:00 en verano. Llegad con margen.',
    tip_en:'Inflatables and karts close around 8 pm in winter and 10 pm in summer. Arrive with time.',
  },
  {
    id:'plan-estrellas-cabo',
    type:'evening', audience:'adults',
    title_es:'Cena en San José + observación de estrellas en Cabo de Gata',
    title_en:'Dinner in San José + stargazing at Cabo de Gata',
    start:'19:00', end:'00:30',
    tags_es:['astronomía','cielo Starlight','romántico'],
    tags_en:['stargazing','Starlight reserve','romantic'],
    steps:[
      { t:'19:00', es:'Salida hacia San José',                       en:'Drive to San José',
                   d_es:'1 h. Aparcad junto al puerto.',                                                          d_en:'1 h. Park near the harbour.' },
      { t:'20:30', es:'Cena temprana en La Gallineta o La Ola',      en:'Early dinner at La Gallineta or La Ola',
                   d_es:'Reservar imprescindible.',                                                                d_en:'Book ahead, required.' },
      { t:'22:30', es:'Coche al Faro de Cabo de Gata',                en:'Drive to Cabo de Gata lighthouse',
                   d_es:'20 min. Aparcamiento del Mirador de las Sirenas.',                                        d_en:'20 min. Park at Mirador de las Sirenas.' },
      { t:'23:00', es:'Observación bajo el cielo Starlight',         en:'Stargazing under the Starlight sky',
                   d_es:'Cabo de Gata tiene reserva Starlight: la Vía Láctea se ve a simple vista en noches limpias. Llevad mantita y el móvil en modo rojo.', d_en:'Cabo de Gata is a Starlight reserve: the Milky Way is visible to the naked eye on clear nights. Bring a blanket and put your phone on red-light mode.' },
      { t:'0:30',  es:'Vuelta tranquila a Hestía',                   en:'Calm drive back to Hestía',
                   d_es:'1 h por carretera vacía. Atentos a los conejos en el arcén.',                             d_en:'1 h on empty road. Watch out for rabbits on the verge.' },
    ],
    tip_es:'Buscad en stellarium.org la fecha óptima, las noches sin luna llena son mucho mejores. Linterna roja > linterna blanca.',
    tip_en:'Use stellarium.org to pick the right date, no-moon nights are much better. Red flashlight > white flashlight.',
  },
  {
    id:'plan-mojacar-noche-musica',
    type:'evening', audience:'adults',
    title_es:'Mojácar Playa de noche · cena + copa con música en vivo',
    title_en:'Mojácar beach by night · dinner + live-music drinks',
    start:'20:00', end:'1:30',
    tags_es:['copas','música en vivo','playa de noche'],
    tags_en:['drinks','live music','night beach'],
    steps:[
      { t:'20:00', es:'Salida hacia Mojácar Playa',                  en:'Drive to Mojácar Beach',
                   d_es:'25 min. Aparcad en el paseo del Mediterráneo.',                                           d_en:'25 min. Park along Paseo del Mediterráneo.' },
      { t:'21:00', es:'Cena en Cabo Norte o Ristorante Valentino',   en:'Dinner at Cabo Norte or Ristorante Valentino',
                   d_es:'Reservad. Mesas con vistas al mar.',                                                      d_en:'Book. Sea-view tables.' },
      { t:'23:00', es:'Copa en Mandala Beach Club',                  en:'Drinks at Mandala Beach Club',
                   d_es:'Club playero con DJ y cócteles. Pista en la arena los fines de semana.',                  d_en:'Beach club with DJ and cocktails. Dance floor on the sand on weekends.' },
      { t:'0:30',  es:'Paseo final por el Paseo del Mediterráneo',   en:'Final walk along Paseo del Mediterráneo',
                   d_es:'Mojácar Playa nunca se duerme del todo en verano.',                                       d_en:'Mojácar Beach never fully sleeps in summer.' },
    ],
    tip_es:'En invierno hay menos sitios abiertos. Llamad antes para confirmar la programación de música en vivo.',
    tip_en:'Fewer venues open in winter. Call ahead to confirm live-music nights.',
  },

  // ── PLANES DEPORTIVOS · CRUCERO Y EXTRAS ─────────────────────
  {
    id:'plan-crucero-cabo',
    type:'fullday', audience:'both',
    title_es:'Crucero por el Cabo de Gata',
    title_en:'Cabo de Gata cruise',
    start:'10:00', end:'17:30',
    tags_es:['barco','calas inaccesibles','snorkel'],
    tags_en:['boat','hidden coves','snorkel'],
    steps:[
      { t:'10:00', es:'Salida hacia el puerto de Carboneras o San José', en:'Drive to Carboneras or San José harbour',
                   d_es:'Compañías como Cabo de Gata Charter, Cala&Bay y otras ofrecen cruceros de medio día y de día completo.', d_en:'Cabo de Gata Charter, Cala&Bay and others offer half-day and full-day cruises.' },
      { t:'11:00', es:'Embarque y briefing de seguridad',           en:'Boarding and safety briefing',
                   d_es:'Reservar antes, los grupos son pequeños (10-25 personas).',                                d_en:'Book ahead, small groups (10-25 people).' },
      { t:'11:30', es:'Ruta por la costa virgen del parque',         en:'Cruise along the protected coast',
                   d_es:'Calas inaccesibles por tierra: Cala del Cuervo, Cala Cerrada, San Pedro desde el mar.',     d_en:'Coves you can\'t reach by land: Cala del Cuervo, Cala Cerrada, San Pedro from the sea.' },
      { t:'13:00', es:'Parada para snorkel y aperitivo a bordo',     en:'Snorkel stop and onboard aperitif',
                   d_es:'Bañito en agua transparente. Algunas compañías incluyen paella o picoteo.',                  d_en:'Swim in clear water. Some operators include paella or finger food.' },
      { t:'15:30', es:'Vuelta a puerto y comida tardía',             en:'Return to port and late lunch',
                   d_es:'Carboneras: marisquerías a pie de puerto. San José: La Ola o La Gallineta.',               d_en:'Carboneras: harbour seafood spots. San José: La Ola or La Gallineta.' },
    ],
    tip_es:'Llevad gorra, crema solar mineral y una sudadera ligera, en el barco hay viento aunque haga calor.',
    tip_en:'Bring a hat, mineral sunscreen and a light hoodie, there\'s wind on board even when it\'s hot.',
  },
  {
    id:'plan-lunar-cable',
    type:'evening', audience:'kids',
    title_es:'Lunar Cable Park · wakeboard sin barco',
    title_en:'Lunar Cable Park · cable wakeboarding',
    start:'17:00', end:'21:30',
    tags_es:['niños','aventura','agua'],
    tags_en:['kids','adventure','water'],
    steps:[
      { t:'17:00', es:'Salida hacia el Lunar Cable Park',           en:'Drive to Lunar Cable Park',
                   d_es:'Wakeboard, kneeboard y esquí acuático sobre un cable que tira en circuito, sin barco. A 20-30 min de Hestía según la sede.', d_en:'Wakeboard, kneeboard and water-ski on a circuit cable, no boat needed. 20-30 min from Hestía depending on the venue.' },
      { t:'18:00', es:'Sesión de cable (1 h) o pase de tarde',       en:'Cable session (1 h) or afternoon pass',
                   d_es:'Hay nivel principiante con barra para niños desde 6-7 años. Equipo neopreno y casco incluidos.', d_en:'Beginner setup with bar for kids from 6-7 years old. Wetsuit and helmet included.' },
      { t:'19:30', es:'Ducha y cambio',                              en:'Shower and change',
                   d_es:'Vestuarios en la propia instalación.',                                                     d_en:'Changing rooms on site.' },
      { t:'20:30', es:'Cena en chiringuito a pie de playa',          en:'Dinner at a beach bar',
                   d_es:'Vuelta a Hestía + cena en Pomodoro o Marau.',                                              d_en:'Back to Hestía + dinner at Pomodoro or Marau.' },
    ],
    tip_es:'Reservad la sesión online, en agosto se llena. Llevad bañador, toalla, chanclas.',
    tip_en:'Book the session online, fills up in August. Bring swimwear, towel, flip-flops.',
  },
  {
    id:'plan-motos-acuaticas',
    type:'morning', audience:'adults',
    title_es:'Motos acuáticas · ruta guiada por la costa',
    title_en:'Jet-ski guided coastal tour',
    start:'10:00', end:'14:00',
    tags_es:['adrenalina','mar','adultos'],
    tags_en:['adrenaline','sea','adults'],
    steps:[
      { t:'10:00', es:'Llegada al centro náutico (Vera Playa o Garrucha)', en:'Arrive at the watersports centre (Vera Playa or Garrucha)',
                   d_es:'Hay varias empresas con punto de salida desde la propia playa.',                            d_en:'Several operators launch directly from the beach.' },
      { t:'10:30', es:'Briefing y entrega del jet ski',              en:'Briefing and jet-ski hand-off',
                   d_es:'Sin licencia con monitor a bordo (acompañado). Con licencia, libre.',                       d_en:'No licence required with a guide on board. With licence, free riding.' },
      { t:'11:00', es:'Ruta de 1-2 h hasta Garrucha o Mojácar',     en:'1-2 h ride to Garrucha or Mojácar',
                   d_es:'En grupo, paradas para fotos y baño en alguna cala.',                                      d_en:'In group, photo and swim stops at some cove.' },
      { t:'13:00', es:'Comida en Pomodoro o Lúa',                   en:'Lunch at Pomodoro or Lúa',
                   d_es:'A pie de playa, descanso al sol después del subidón.',                                     d_en:'Right by the sea, sun-lounger relax after the rush.' },
    ],
    tip_es:'No conducir motos acuáticas con resaca. Crema solar resistente al agua y ropa que se pueda mojar.',
    tip_en:'Never drive a jet-ski hung-over. Waterproof sunscreen and clothes you don\'t mind getting wet.',
  },
  {
    id:'plan-bici-costa',
    type:'morning', audience:'both',
    title_es:'Ruta en bici por la costa · Vera → Mojácar',
    title_en:'Coastal bike ride · Vera → Mojácar',
    start:'9:00', end:'14:00',
    tags_es:['bicicleta','costa','familiar'],
    tags_en:['cycling','coastline','family'],
    steps:[
      { t:'9:00',  es:'Recogida de bicis en Vera Playa',             en:'Pick up bikes in Vera Playa',
                   d_es:'Hay alquileres en Pueblo Indalo, Garrucha y Mojácar. Bicis para niños y carro para los más peques.', d_en:'Rentals in Pueblo Indalo, Garrucha and Mojácar. Kids bikes and toddler trailers available.' },
      { t:'9:30',  es:'Paseo del Almanzora y carril bici a Garrucha', en:'Almanzora promenade and bike lane to Garrucha',
                   d_es:'Asfalto liso y plano. Llano todo el camino.',                                              d_en:'Smooth flat tarmac. Flat all the way.' },
      { t:'11:00', es:'Subida suave hacia Mojácar Playa',            en:'Gentle climb to Mojácar Beach',
                   d_es:'Carril bici en el paseo del Mediterráneo. Vistas al mar todo el rato.',                    d_en:'Bike lane along Paseo del Mediterráneo. Sea views the whole way.' },
      { t:'12:30', es:'Aperitivo en chiringuito de Mojácar',         en:'Aperitif at a Mojácar beach bar',
                   d_es:'Cerveza, refresco, helado para los niños.',                                                d_en:'Beer, soft drink, ice cream for the kids.' },
      { t:'13:30', es:'Vuelta tranquila a Hestía',                   en:'Calm ride back to Hestía',
                   d_es:'Si hay viento del oeste, la vuelta cuesta menos.',                                          d_en:'With a westerly wind, the way back is easier.' },
    ],
    tip_es:'En verano, salid temprano: a partir de las 12:00 el sol pega fuerte aunque vayáis junto al mar.',
    tip_en:'In summer, leave early: after noon the sun is strong even by the sea.',
  },
  {
    id:'plan-curso-buceo',
    type:'fullday', audience:'adults',
    title_es:'Curso de buceo Open Water (Las Negras o San José)',
    title_en:'Open Water diving course (Las Negras or San José)',
    start:'9:00', end:'18:30',
    tags_es:['titulación','buceo','aventura'],
    tags_en:['certification','diving','adventure'],
    steps:[
      { t:'9:00',  es:'Salida hacia Las Negras',                     en:'Drive to Las Negras',
                   d_es:'1 h. Buceo Las Negras o Isub Almería ofrecen Open Water PADI/SSI en 3-4 días.',            d_en:'1 h. Buceo Las Negras or Isub Almería run PADI/SSI Open Water in 3-4 days.' },
      { t:'10:00', es:'Teoría y piscina · primer día',               en:'Theory and pool · day one',
                   d_es:'Vídeos online previos + repaso presencial. Práctica en aguas confinadas.',                 d_en:'Online theory before + classroom recap. Confined-water practice.' },
      { t:'14:00', es:'Comida en una terraza del paseo',             en:'Lunch on a promenade terrace',
                   d_es:'Pescaíto y un buen vino blanco antes de la siguiente sesión.',                             d_en:'Fried fish and a good white wine before the next session.' },
      { t:'15:30', es:'Inmersión 1 en aguas abiertas',               en:'Open-water dive 1',
                   d_es:'Profundidad limitada (12 m). Visibilidad 15-30 m, posidonia, fauna mediterránea.',          d_en:'Limited depth (12 m). Visibility 15-30 m, posidonia, Mediterranean fauna.' },
      { t:'17:30', es:'Debriefing y café',                           en:'Debrief and coffee',
                   d_es:'Repaso del bitácora antes de volver.',                                                     d_en:'Logbook review before driving back.' },
    ],
    tip_es:'El curso Open Water son 3-4 días. Si solo vais una mañana → bautismo (sin titulación) por unos 70 €.',
    tip_en:'The Open Water course is 3-4 days. For a single morning → try-dive (no certification) from around €70.',
  },
  {
    id:'plan-lua-paseo',
    type:'evening', audience:'adults',
    title_es:'Cena en Lúa + paseo por la playa de Vera',
    title_en:'Dinner at Lúa + walk along Vera beach',
    start:'20:30', end:'00:00',
    tags_es:['cena sofisticada','playa','romántico'],
    tags_en:['fine dining','beach','romantic'],
    steps:[
      { t:'20:30', es:'Aperitivo a pie de playa',                     en:'Aperitif by the beach',
                   d_es:'Vermut o gin tonic en cualquier chiringuito de la zona: Marau, Las Buganvillas o Playa Turquesa funcionan bien.', d_en:'Vermouth or gin tonic at any local beach bar: Marau, Las Buganvillas or Playa Turquesa all work.' },
      { t:'21:30', es:'Cena en Lúa',                                  en:'Dinner at Lúa',
                   d_es:'Cocina creativa de producto, mar y huerta. Reservad, los fines de semana se llenan. Carta de vinos cuidada.', d_en:'Creative seasonal cuisine, sea and garden produce. Book ahead, weekends fill up. Considered wine list.' },
      { t:'23:00', es:'Paseo por la orilla o por el Paseo del Mediterráneo', en:'Stroll along the shore or the Paseo del Mediterráneo',
                   d_es:'Si la marea está baja, descalzos por la arena hacia el sur. Si no, el paseo iluminado entre palmeras. Brisa de mar y luna llena (si hay suerte).', d_en:'If the tide is low, barefoot along the sand southwards. If not, the lit promenade between palm trees. Sea breeze and full moon (if you are lucky).' },
      { t:'23:45', es:'Última copa en terraza',                       en:'Nightcap on a terrace',
                   d_es:'Yaho, Lúa mismo o cualquier coctelería del paseo para un destilado tranquilo antes de volver a Hestía.', d_en:'Yaho, Lúa itself or any cocktail bar on the promenade for a quiet last drink before heading back to Hestía.' },
    ],
    tip_es:'Lúa cierra cocina sobre las 23:00 y la cena ronda los 50-70 €/persona con vino. Reservad y pedid mesa de terraza si la noche es buena.',
    tip_en:'Lúa stops serving around 23:00 and dinner runs €50-70/person with wine. Book ahead and ask for a terrace table on a clear night.',
  },
  {
    id:'plan-garrucha-malecon',
    type:'evening', audience:'both',
    title_es:'Cena en Garrucha + malecón del puerto',
    title_en:'Dinner in Garrucha + harbour promenade',
    start:'20:00', end:'23:30',
    tags_es:['gambas rojas','puerto','familiar'],
    tags_en:['red prawns','harbour','family'],
    steps:[
      { t:'20:00', es:'Llegada a Garrucha y paseo previo',            en:'Arrive in Garrucha, pre-dinner stroll',
                   d_es:'Aparcad cerca del puerto. Bajad al malecón para abrir apetito viendo cómo amarra la flota.', d_en:'Park near the harbour. Walk down the malecón to work up an appetite watching the fleet moor.' },
      { t:'20:30', es:'Cena de gambas rojas',                         en:'Red-prawn dinner',
                   d_es:'La gamba roja de Garrucha es D.O. y se come a pie de puerto. Restaurante El Almejero, Mesón Manolo o cualquier marisquería del paseo. Si vais con niños: arroz a banda, calamares, pescaíto. Para adultos: gamba roja a la plancha + vino blanco frío.', d_en:'Garrucha red prawns are PDO and best at the port. El Almejero, Mesón Manolo or any seafood spot on the promenade. With kids: arroz a banda, calamari, fried fish. Adults: grilled red prawns + cold white wine.' },
      { t:'22:00', es:'Paseo del malecón hasta el faro',               en:'Walk the malecón to the lighthouse',
                   d_es:'Tramo iluminado de un kilómetro junto a las barcas. Bancos para parar. Niños felices con las farolas y el ruido de las olas contra el espigón.', d_en:'A lit one-kilometre stretch along the boats. Plenty of benches. Kids love the lamps and the waves against the breakwater.' },
      { t:'22:45', es:'Helado o churros antes de volver',              en:'Ice cream or churros before heading back',
                   d_es:'Heladería La Ibense en el paseo (artesanal). Si abre, los churros del puerto son un clásico.', d_en:'La Ibense ice-cream parlour on the promenade (artisanal). If open, the harbour churros are a classic.' },
    ],
    tip_es:'Domingos noche muchos restaurantes de Garrucha cierran. Mejor de jueves a sábado. La gamba roja vale lo que vale, pero merece la pena al menos una vez.',
    tip_en:'Many Garrucha restaurants close on Sunday evenings. Best Thursday to Saturday. Red prawns aren\'t cheap, but worth doing at least once.',
  },
  {
    id:'plan-calar-alto',
    type:'fullday', audience:'adults',
    title_es:'Visita al observatorio de Calar Alto + cielo nocturno',
    title_en:'Visit to Calar Alto Observatory + night sky',
    start:'15:00', end:'23:30',
    tags_es:['astronomía','montaña','starlight'],
    tags_en:['astronomy','mountain','starlight'],
    steps:[
      { t:'15:00', es:'Salida hacia Sierra de los Filabres',          en:'Drive to Sierra de los Filabres',
                   d_es:'2 h por A-7, A-92 y AL-3404. Carretera de montaña al final, sin dificultad pero con curvas. Reservad la visita guiada en calaraltoexperience.com con varias semanas de antelación, las plazas vuelan.', d_en:'2 h via A-7, A-92 and AL-3404. Mountain road at the end, no difficulty but winding. Book the guided tour at calaraltoexperience.com several weeks in advance, slots sell out fast.' },
      { t:'17:00', es:'Visita guiada al observatorio (telescopio 3.5m)', en:'Guided tour of the observatory (3.5m telescope)',
                   d_es:'A 2.168 m de altitud. Visita el telescopio español más grande, sala de control, exposición. Astrónomos profesionales explican el trabajo del CAHA.', d_en:'At 2,168 m altitude. Visit Spain\'s largest telescope, the control room, the exhibition. Professional astronomers explain CAHA\'s work.' },
      { t:'19:30', es:'Cena en Bacares o Serón',                      en:'Dinner in Bacares or Serón',
                   d_es:'Pueblos serranos. En Serón el jamón es de los mejores de España (D.O. Serón). Mesón El Tano o cualquier hostal con menú casero serrano: migas, gachas, choto al ajillo.', d_en:'Mountain villages. Serón ham is among Spain\'s best (PDO Serón). Mesón El Tano or any inn with home-style mountain menu: migas, gachas, kid stew with garlic.' },
      { t:'21:30', es:'Observación de estrellas en mirador',          en:'Stargazing at a viewpoint',
                   d_es:'Vuelta hacia el observatorio o cualquier mirador alto de los Filabres. Cielo Starlight certificado: la Vía Láctea se ve a simple vista. Aplicación SkyView o Stellarium en el móvil para identificar.', d_en:'Drive back near the observatory or any high Filabres viewpoint. Starlight-certified sky: Milky Way visible to the naked eye. Use SkyView or Stellarium on your phone to identify.' },
      { t:'22:30', es:'Vuelta a Hestía',                              en:'Drive back to Hestía',
                   d_es:'1h45. Despacio en las curvas, las cabras montesas cruzan de noche. Si vais cansados, dormid en una casa rural de Bacares.', d_en:'1h45. Take the curves slowly, wild goats cross at night. If you are tired, stay over at a rural house in Bacares.' },
    ],
    tip_es:'Llevad sudadera GORDA y gorro: a 2.000 m hace 10-15 °C menos que en Vera, incluso en agosto. Linterna roja para no romper la adaptación a la oscuridad.',
    tip_en:'Bring a HEAVY hoodie and beanie: at 2,000 m it\'s 10-15 °C colder than in Vera, even in August. Red flashlight to preserve dark adaptation.',
  },
  {
    id:'plan-granada-alhambra',
    type:'fullday', audience:'both',
    title_es:'Granada · Alhambra y Albaicín en un día',
    title_en:'Granada · Alhambra and Albaicín in a day',
    start:'7:00', end:'22:30',
    tags_es:['cultura','patrimonio','día largo','reserva imprescindible'],
    tags_en:['culture','heritage','long day','booking required'],
    steps:[
      { t:'7:00',  es:'Salida temprano hacia Granada',                  en:'Early drive to Granada',
                   d_es:'3 h 30 min por A-7 y A-92. Desayuno rápido en Hestía o parada en gasolinera de Sorbas.', d_en:'3 h 30 min via A-7 and A-92. Quick breakfast at Hestía or a stop at the Sorbas service station.' },
      { t:'10:30', es:'Llegada a Granada · aparcamiento Alhambra',      en:'Arrive in Granada · Alhambra parking',
                   d_es:'Parking oficial junto al recinto. Si llegáis con margen, café en el Parador antes de entrar.', d_en:'Official car park next to the complex. If you arrive early, coffee at the Parador before entering.' },
      { t:'11:00', es:'Visita a la Alhambra · Nazaríes, Generalife, Alcazaba', en:'Alhambra visit · Nasrid Palaces, Generalife, Alcazaba',
                   d_es:'Entrada con franja horaria, respetad la hora de los Nazaríes. 3 horas de visita sin prisa.', d_en:'Timed-entry ticket, respect the Nasrid Palaces slot. 3 hours unhurried.' },
      { t:'14:30', es:'Comida en el Realejo o cerca de Plaza Nueva',    en:'Lunch in Realejo or near Plaza Nueva',
                   d_es:'Tapeo andaluz o un menú tranquilo. Los Diamantes (clásico) o Bar Ávila (tapas con la caña).', d_en:'Andalusian tapas or a relaxed menu. Los Diamantes (classic) or Bar Ávila (free tapa with each drink).' },
      { t:'16:30', es:'Subir al Albaicín por la Cuesta del Chapiz',     en:'Walk up to the Albaicín via Cuesta del Chapiz',
                   d_es:'Calles blancas, cármenes, jazmines. Calzado cómodo, las cuestas pinchan.', d_en:'White streets, carmen houses, jasmine. Comfortable shoes, the slopes bite.' },
      { t:'17:30', es:'Mirador de San Nicolás',                        en:'San Nicolás viewpoint',
                   d_es:'La estampa más famosa de Granada: la Alhambra con Sierra Nevada al fondo. Llegad antes de que llene.', d_en:'Granada\'s most famous view: the Alhambra with Sierra Nevada behind. Arrive before it fills up.' },
      { t:'18:30', es:'Bajada por el Sacromonte (opcional) o vuelta al coche', en:'Down through Sacromonte (optional) or back to the car',
                   d_es:'Si os queda energía, asomaos al Sacromonte y a sus cuevas-flamenco. Si no, directo al coche.', d_en:'If energy allows, peek into Sacromonte and its cave-flamenco venues. Otherwise, straight to the car.' },
      { t:'19:00', es:'Salida hacia Vera Playa',                       en:'Drive back to Vera Playa',
                   d_es:'3 h 30 min. Atardecer entre olivos y el Desierto de Tabernas al cruzar.', d_en:'3 h 30 min. Sunset through olive groves and the Tabernas Desert on the way back.' },
      { t:'22:30', es:'Vuelta a Hestía sin trasnochar',                en:'Back to Hestía, not too late',
                   d_es:'Día largo pero memorable. Una cerveza en la terraza y a la cama.', d_en:'Long but memorable day. A beer on the terrace and to bed.' },
    ],
    tip_es:'Reservad la entrada a la Alhambra con varias semanas (incluso meses) de antelación en alhambra-patronato.es. Sin entrada no se entra: el cupo diario está topado. Llevad DNI/pasaporte, lo piden en cada acceso. Si os queda batería para más, una opción es dormir en Granada y volver al día siguiente.',
    tip_en:'Book Alhambra tickets weeks (even months) ahead at alhambra-patronato.es. No ticket, no entry, daily quota is capped. Bring your ID/passport, it is checked at each gate. If you have the stamina, consider sleeping in Granada and returning the next day.',
  },

  // ── 12 PLANES NUEVOS: schema completo (themes, duration_h, km, gmaps, rating) ──

  {
    id:'plan-mercadillo-vera', type:'morning', audience:'both', duration_h:2,
    themes:['gastronomia','pintoresco'],
    title_es:'Mercadillo de Vera (jueves) + desayuno',
    title_en:'Vera street market (Thursdays) + breakfast',
    start:'9:00', end:'11:00',
    tags_es:['jueves','mercado','desayuno','tomate raf'], tags_en:['thursday','market','breakfast','raf tomato'],
    steps:[
      { t:'9:00',  es:'Salida hacia Vera pueblo', en:'Drive to Vera town', d_es:'10 min en coche por la AL-7107.', d_en:'10 min by car on AL-7107.', km:8, gmaps:'https://maps.google.com/?q=Vera+Almeria' },
      { t:'9:15',  es:'Desayuno en Bar Manolo', en:'Breakfast at Bar Manolo', d_es:'Tostada con tomate raf y aceite, café con leche. 4€.', d_en:'Raf tomato + olive oil toast, café con leche. €4.', km:0.2, gmaps:'https://maps.google.com/?q=Bar+Manolo+Vera+Almeria', rating:{ v:4.4, src:'google' } },
      { t:'10:00', es:'Mercadillo · Plaza Mayor', en:'Market · Plaza Mayor', d_es:'Tomate raf, queso curado de Garrucha, miel de azahar, aceitunas aliñadas, hierbas, ropa.', d_en:'Raf tomato, Garrucha cured cheese, orange-blossom honey, marinated olives, herbs, clothes.', km:0.1, gmaps:'https://maps.google.com/?q=Mercadillo+Vera+Almeria', rating:{ v:4.5, src:'google' } },
      { t:'11:00', es:'Vuelta a Hestía', en:'Back to Hestía', km:8, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'Solo los jueves de 8:30 a 13:30. En agosto, mejor antes de las 11, luego aprieta el sol. Llevad bolsa propia.',
    tip_en:'Only Thursdays 8:30-13:30. In August go before 11, gets too hot afterwards. Bring your own bag.',
  },

  {
    id:'plan-termas-alhamilla', type:'morning', audience:'adults', duration_h:4,
    themes:['relax','naturaleza','cultura'],
    title_es:'Termas romanas de Sierra Alhamilla',
    title_en:'Roman thermal baths of Sierra Alhamilla',
    start:'8:30', end:'12:30',
    tags_es:['termas','aguas termales','romano','silencio'], tags_en:['thermal','spa','roman','silence'],
    steps:[
      { t:'8:30',  es:'Salida hacia Pechina', en:'Drive to Pechina', d_es:'70 min por la A-7 dirección Almería.', d_en:'70 min on the A-7 toward Almería.', km:90, gmaps:'https://maps.google.com/?q=Pechina+Almeria' },
      { t:'9:45',  es:'Llegada al Balneario de Sierra Alhamilla', en:'Arrival at Sierra Alhamilla Spa', d_es:'Aguas a 58° desde tiempos romanos. Edificio del s.XVIII.', d_en:'58° waters since Roman times. 18th-c. building.', km:0, gmaps:'https://maps.google.com/?q=Balneario+Sierra+Alhamilla', rating:{ v:4.6, src:'google' } },
      { t:'10:00', es:'Baños en piscina termal y cuevas', en:'Bath in thermal pool and caves', d_es:'Agua mineralizada con propiedades terapéuticas. ~10€/persona.', d_en:'Mineralized water with therapeutic properties. ~€10/person.', km:0, gmaps:'https://maps.google.com/?q=Balneario+Sierra+Alhamilla' },
      { t:'11:30', es:'Desayuno en el restaurante del balneario', en:'Breakfast at the spa restaurant', d_es:'Tortilla, café, vista al pueblo de Pechina al fondo.', d_en:'Tortilla, coffee, view of Pechina village below.', km:0, gmaps:'https://maps.google.com/?q=Balneario+Sierra+Alhamilla' },
      { t:'12:30', es:'Vuelta a Vera Playa', en:'Back to Vera Playa', km:90, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'Llamad antes, horario de baños cambia por temporada (+34 950 31 75 13). Llevad chanclas para la zona húmeda.',
    tip_en:'Call ahead, bath schedule changes by season (+34 950 31 75 13). Bring flip-flops for the wet area.',
  },

  {
    id:'plan-faro-cabo-corto', type:'morning', audience:'both', duration_h:3,
    themes:['naturaleza','pintoresco'],
    title_es:'Faro y mirador de Cabo de Gata (mañana corta)',
    title_en:'Cabo de Gata lighthouse and lookout (short morning)',
    start:'9:00', end:'12:00',
    tags_es:['faro','flamencos','mirador'], tags_en:['lighthouse','flamingos','viewpoint'],
    steps:[
      { t:'9:00',  es:'Salida hacia Cabo de Gata', en:'Drive to Cabo de Gata', d_es:'1 h 15 min, carretera espectacular.', d_en:'1 h 15 min, spectacular road.', km:90, gmaps:'https://maps.google.com/?q=Cabo+de+Gata' },
      { t:'10:15', es:'Salinas de Cabo de Gata · flamencos', en:'Cabo de Gata salt flats · flamingos', d_es:'Otra colonia de flamencos diferente a la de Vera. Foto desde el observatorio.', d_en:'Another flamingo colony, different from Vera. Photo from the observatory.', km:5, gmaps:'https://maps.google.com/?q=Salinas+Cabo+de+Gata', rating:{ v:4.7, src:'google' } },
      { t:'11:00', es:'Faro y arrecife de las Sirenas', en:'Lighthouse and Sirens reef', d_es:'Mirador con vista a las dos columnas volcánicas saliendo del mar.', d_en:'Lookout with view of the two volcanic columns rising from the sea.', km:5, gmaps:'https://maps.google.com/?q=Faro+Cabo+de+Gata', rating:{ v:4.6, src:'google' } },
      { t:'12:00', es:'Vuelta a Hestía', en:'Back to Hestía', km:90, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'Para una mañana 100% naturaleza sin estresarse. Si queréis hacer playa también, alargad y combinadlo con Mónsul (otro plan).',
    tip_en:'For a 100% nature morning without stress. To add a beach, extend and combine with Mónsul (another plan).',
  },

  {
    id:'plan-genoveses-atardecer', type:'evening', audience:'both', duration_h:3,
    themes:['naturaleza','relax','pintoresco'],
    title_es:'Playa de los Genoveses al atardecer',
    title_en:'Los Genoveses beach at sunset',
    start:'17:00', end:'20:00',
    tags_es:['playa virgen','atardecer','sin servicios'], tags_en:['virgin beach','sunset','no services'],
    steps:[
      { t:'17:00', es:'Salida hacia San José', en:'Drive to San José', d_es:'1 h 10 min por la N-340 y AL-3115.', d_en:'1 h 10 min on N-340 and AL-3115.', km:85, gmaps:'https://maps.google.com/?q=San+Jose+Almeria' },
      { t:'18:15', es:'Aparcar en el parking de Genoveses', en:'Park at the Genoveses car park', d_es:'En verano hay barrera de coches: parking de pago + bus lanzadera o caminar 20 min.', d_en:'In summer cars are restricted: paid parking + shuttle bus, or 20-min walk.', km:6, gmaps:'https://maps.google.com/?q=Playa+de+los+Genoveses', rating:{ v:4.7, src:'google' } },
      { t:'18:45', es:'Baño y paseo por la playa virgen', en:'Swim and walk on the virgin beach', d_es:'1.300 m de arena dorada sin construcciones. Eucaliptos al borde.', d_en:'1,300 m of golden sand with no buildings. Eucalyptus at the edge.', km:0, gmaps:'https://maps.google.com/?q=Playa+de+los+Genoveses' },
      { t:'19:30', es:'Atardecer mirando al cabo', en:'Sunset facing the cape', d_es:'El sol cae detrás del Cerro del Cabrero. Aire fresco al ponerse.', d_en:'Sun drops behind Cerro del Cabrero. Cool air when it sets.', km:0, gmaps:'https://maps.google.com/?q=Playa+de+los+Genoveses' },
      { t:'20:00', es:'Vuelta a Hestía', en:'Back to Hestía', km:91, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'No hay chiringuito ni servicios. Llevad agua, snack y toalla extra. Si vais en julio-agosto comprobad la barrera de coches en cabodegata.es.',
    tip_en:'No beach bar, no services. Bring water, snack and extra towel. In July-August check car restrictions at cabodegata.es.',
  },

  {
    id:'plan-pulpi-cocedores', type:'morning', audience:'both', duration_h:5,
    themes:['aventura','naturaleza','familia'],
    title_es:'Geoda gigante de Pulpí + Playa de los Cocedores',
    title_en:'Pulpí giant geode + Cocedores beach',
    start:'10:00', end:'15:00',
    tags_es:['geoda','minería','cala','niños'], tags_en:['geode','mining','cove','kids'],
    steps:[
      { t:'10:00', es:'Salida hacia Pulpí', en:'Drive to Pulpí', d_es:'45 min, reserva online imprescindible.', d_en:'45 min, online booking required.', km:45, gmaps:'https://maps.google.com/?q=Pulpi+Almeria' },
      { t:'11:00', es:'Visita guiada a la Geoda Gigante', en:'Guided tour of the Giant Geode', d_es:'8 m de cristales, la 2ª más grande del mundo. Casco, linterna y arnés incluidos. ~22€ adulto.', d_en:'8 m of crystals, the world\'s 2nd largest. Helmet, lamp and harness included. ~€22/adult.', km:0, gmaps:'https://maps.google.com/?q=Geoda+Pulpi', rating:{ v:4.8, src:'google' } },
      { t:'13:00', es:'Comida en San Juan de los Terreros', en:'Lunch at San Juan de los Terreros', d_es:'Pueblo costero pequeño. Restaurantes a pie de mar (Mejillonera, La Tasca).', d_en:'Small coastal village. Beachfront restaurants (Mejillonera, La Tasca).', km:13, gmaps:'https://maps.google.com/?q=San+Juan+de+los+Terreros', rating:{ v:4.3, src:'google' } },
      { t:'14:30', es:'Playa de los Cocedores', en:'Cocedores beach', d_es:'Cuevas excavadas en la arenisca, perfectas para que los niños exploren. Aguas turquesas.', d_en:'Caves carved into the sandstone, perfect for kids to explore. Turquoise waters.', km:8, gmaps:'https://maps.google.com/?q=Playa+de+los+Cocedores', rating:{ v:4.6, src:'google' } },
      { t:'15:00', es:'Vuelta a Hestía', en:'Back to Hestía', km:50, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'Reservad la Geoda con 1-2 semanas de antelación en geodapulpi.es. Edad mínima 6 años. Temperatura constante 20° dentro, llevad sudadera.',
    tip_en:'Book the Geode 1-2 weeks ahead at geodapulpi.es. Min age 6. Constant 20° inside, bring a sweatshirt.',
  },

  {
    id:'plan-cartagena-roma', type:'fullday', audience:'both', duration_h:8,
    themes:['cultura','historia','gastronomia'],
    title_es:'Cartagena · Teatro romano y modernismo',
    title_en:'Cartagena · Roman theatre and modernism',
    start:'8:00', end:'18:00',
    tags_es:['romano','modernismo','puerto','tapas'], tags_en:['roman','modernism','harbour','tapas'],
    steps:[
      { t:'8:00',  es:'Salida hacia Cartagena', en:'Drive to Cartagena', d_es:'1 h 45 min por la A-7 y AP-7.', d_en:'1 h 45 min on A-7 and AP-7.', km:160, gmaps:'https://maps.google.com/?q=Cartagena+Spain' },
      { t:'10:00', es:'Teatro Romano de Cartagena', en:'Roman Theatre of Cartagena', d_es:'Reabierto en 2008 tras décadas enterrado. Imprescindible. ~7€.', d_en:'Reopened in 2008 after decades buried. Must-see. ~€7.', km:0, gmaps:'https://maps.google.com/?q=Teatro+Romano+Cartagena', rating:{ v:4.7, src:'google' } },
      { t:'12:00', es:'Calle Mayor + Casino + Casas modernistas', en:'Main street + Casino + Modernist houses', d_es:'Joya del modernismo español. Caminad sin prisa.', d_en:'Spanish modernism gem. Walk slowly.', km:0.5, gmaps:'https://maps.google.com/?q=Calle+Mayor+Cartagena', rating:{ v:4.6, src:'google' } },
      { t:'13:30', es:'Comida de tapas en La Marquesita', en:'Lunch tapas at La Marquesita', d_es:'Marineras (boquerones en vinagre sobre rosquilla), invento cartagenero. ~25€/persona.', d_en:'Marineras (vinegar anchovy on a rosquilla bagel), Cartagena invention. ~€25/person.', km:0.3, gmaps:'https://maps.google.com/?q=La+Marquesita+Cartagena', rating:{ v:4.4, src:'google' } },
      { t:'15:30', es:'Puerto y submarino Peral', en:'Harbour and Peral submarine', d_es:'1er submarino con propulsión eléctrica del mundo (1888). Paseo por el muelle.', d_en:'World\'s first electric-powered submarine (1888). Walk along the docks.', km:0.7, gmaps:'https://maps.google.com/?q=Submarino+Peral+Cartagena', rating:{ v:4.5, src:'google' } },
      { t:'16:30', es:'Castillo de la Concepción · ascensor panorámico', en:'Concepción Castle · panoramic lift', d_es:'Vistas 360° de la bahía. Ascensor desde el puerto.', d_en:'360° bay views. Lift from the harbour.', km:0.5, gmaps:'https://maps.google.com/?q=Castillo+de+la+Concepcion+Cartagena', rating:{ v:4.5, src:'google' } },
      { t:'17:30', es:'Café y vuelta', en:'Coffee and drive back', d_es:'1 h 45 min de carretera.', d_en:'1 h 45 min drive.', km:160, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'Sacad la entrada al Teatro Romano online (museoteatroromanocartagena.es), incluye museo subterráneo. Cartagena merece una vuelta de noche también, si os animáis a quedaros.',
    tip_en:'Buy Roman Theatre tickets online (museoteatroromanocartagena.es), includes the underground museum. Worth visiting at night too if you feel like staying.',
  },

  {
    id:'plan-lorca-castillo', type:'fullday', audience:'both', duration_h:7,
    themes:['cultura','historia'],
    title_es:'Lorca · Castillo, judería y bordados',
    title_en:'Lorca · Castle, Jewish quarter and embroidery',
    start:'9:00', end:'16:00',
    tags_es:['castillo','semana santa','judería','bordados'], tags_en:['castle','holy week','jewish quarter','embroidery'],
    steps:[
      { t:'9:00',  es:'Salida hacia Lorca', en:'Drive to Lorca', d_es:'1 h por la A-7.', d_en:'1 h on A-7.', km:80, gmaps:'https://maps.google.com/?q=Lorca+Murcia' },
      { t:'10:00', es:'Castillo de Lorca · Fortaleza del Sol', en:'Lorca Castle · Sun Fortress', d_es:'Torre Alfonsina, sinagoga medieval y judería excavada en 2002. Tren turístico desde el casco.', d_en:'Alfonsina Tower, medieval synagogue and Jewish quarter excavated in 2002. Tourist train from old town.', km:1, gmaps:'https://maps.google.com/?q=Castillo+de+Lorca', rating:{ v:4.5, src:'google' } },
      { t:'12:00', es:'Casco histórico · Plaza de España y Colegiata', en:'Old town · Plaza España and Colegiata', d_es:'Iglesia de San Patricio (s.XVI), una de las pocas colegiatas extra-catedralicias.', d_en:'San Patricio church (16th c.), one of the few non-cathedral collegiates.', km:1, gmaps:'https://maps.google.com/?q=Plaza+de+Espana+Lorca', rating:{ v:4.6, src:'google' } },
      { t:'13:30', es:'Museo del Bordado · Paso Azul o Paso Blanco', en:'Embroidery Museum · Paso Azul or Paso Blanco', d_es:'Bordado en seda único en el mundo, declarado Patrimonio Inmaterial. ~6€.', d_en:'Silk embroidery unique in the world, declared Intangible Heritage. ~€6.', km:0.3, gmaps:'https://maps.google.com/?q=Museo+Bordado+Paso+Azul+Lorca', rating:{ v:4.7, src:'google' } },
      { t:'14:30', es:'Comida en El Esquinazo', en:'Lunch at El Esquinazo', d_es:'Cocina lorquina tradicional: migas, michirones, conejo al ajillo. ~30€/persona.', d_en:'Traditional Lorca cuisine: migas, michirones, garlic rabbit. ~€30/person.', km:0.5, gmaps:'https://maps.google.com/?q=El+Esquinazo+Lorca', rating:{ v:4.4, src:'google' } },
      { t:'16:00', es:'Vuelta a Hestía', en:'Back to Hestía', km:80, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'Si vais en Semana Santa, Lorca tiene la mejor procesión de España según muchos: pero las plazas se llenan, reservad con meses.',
    tip_en:'During Holy Week, Lorca has Spain\'s most spectacular processions according to many: but spots fill, book months ahead.',
  },

  {
    id:'plan-cazorla-sierra', type:'fullday', audience:'adults', duration_h:9,
    themes:['naturaleza','relax'],
    title_es:'Sierra de Cazorla · día verde en la montaña',
    title_en:'Sierra de Cazorla · green day in the mountains',
    start:'8:00', end:'19:00',
    tags_es:['sierra','río','parque natural','desconexión'], tags_en:['mountains','river','natural park','disconnect'],
    steps:[
      { t:'8:00',  es:'Salida hacia Cazorla', en:'Drive to Cazorla', d_es:'2 h 45 min por la A-7 y A-92.', d_en:'2 h 45 min on A-7 and A-92.', km:230, gmaps:'https://maps.google.com/?q=Cazorla+Jaen' },
      { t:'10:45', es:'Pueblo de Cazorla · Plaza de Santa María', en:'Cazorla town · Plaza Santa María', d_es:'Pueblo blanco encajado entre dos sierras. Café en cualquiera de las terrazas.', d_en:'White village wedged between two ranges. Coffee at any terrace.', km:1, gmaps:'https://maps.google.com/?q=Plaza+de+Santa+Maria+Cazorla', rating:{ v:4.7, src:'google' } },
      { t:'11:30', es:'Sendero del Río Borosa (tramo corto, 4 km)', en:'Río Borosa trail (short 4 km section)', d_es:'Pasarelas sobre el río más espectacular del parque. Plano y familiar.', d_en:'Walkways over the park\'s most spectacular river. Flat and family-friendly.', km:25, gmaps:'https://maps.google.com/?q=Sendero+Rio+Borosa', rating:{ v:4.8, src:'google' } },
      { t:'14:00', es:'Comida en Mesón Leandro (Burunchel)', en:'Lunch at Mesón Leandro (Burunchel)', d_es:'Cocina serrana: venado, ciervo, gachamigas. ~35€/persona.', d_en:'Mountain cuisine: venison, deer, gachamigas. ~€35/person.', km:15, gmaps:'https://maps.google.com/?q=Meson+Leandro+Burunchel', rating:{ v:4.6, src:'google' } },
      { t:'16:00', es:'Mirador Cinco Puertas', en:'Cinco Puertas viewpoint', d_es:'Vista de toda la Sierra de Cazorla con el embalse del Tranco al fondo.', d_en:'Sweeping view of all Sierra de Cazorla with the Tranco reservoir below.', km:10, gmaps:'https://maps.google.com/?q=Mirador+Cinco+Puertas+Cazorla', rating:{ v:4.7, src:'google' } },
      { t:'17:00', es:'Vuelta a Vera Playa', en:'Drive back to Vera Playa', d_es:'2 h 45 min.', d_en:'2 h 45 min.', km:230, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'Llevad calzado de senderismo (incluso para 4 km) y agua. Sierra de Cazorla tiene 200.000 ha: si os engancha, mereceréis volver a dormir un par de días.',
    tip_en:'Bring hiking shoes (even for 4 km) and water. Sierra de Cazorla has 200,000 ha: if hooked, worth returning to sleep a couple nights.',
  },

  {
    id:'plan-tapas-vera-pueblo', type:'evening', audience:'both', duration_h:3,
    themes:['gastronomia','pintoresco','cultura'],
    title_es:'Tapas tour por Vera pueblo',
    title_en:'Tapas tour around Vera village',
    start:'20:00', end:'23:00',
    tags_es:['tapas','rutas tapas','vino','barato'], tags_en:['tapas','tapas route','wine','cheap'],
    steps:[
      { t:'20:00', es:'Salida hacia Vera pueblo', en:'Drive to Vera town', d_es:'10 min en coche.', d_en:'10 min by car.', km:8, gmaps:'https://maps.google.com/?q=Vera+Almeria' },
      { t:'20:15', es:'Bar Las Vegas · cerveza + tapa de marisco', en:'Bar Las Vegas · beer + seafood tapa', d_es:'Cerveza fría + chocos fritos o gambas, gratis con la consumición. ~3€.', d_en:'Cold beer + fried squid or shrimp, free with the drink. ~€3.', km:0.3, gmaps:'https://maps.google.com/?q=Bar+Las+Vegas+Vera+Almeria', rating:{ v:4.4, src:'google' } },
      { t:'21:00', es:'Bodega El Choto · vino + tapa de carne', en:'Bodega El Choto · wine + meat tapa', d_es:'Buena selección de vinos murcianos y andaluces. Ambiente tradicional. ~5€/copa.', d_en:'Good Murcia and Andalusia wine selection. Traditional atmosphere. ~€5/glass.', km:0.2, gmaps:'https://maps.google.com/?q=Bodega+El+Choto+Vera+Almeria', rating:{ v:4.5, src:'google' } },
      { t:'21:45', es:'Bar Pasaje · ración para compartir', en:'Bar Pasaje · sharing platter', d_es:'Pulpo a la gallega o jamón ibérico. Mesa fuera en verano. ~12€/ración.', d_en:'Galician octopus or Iberian ham. Outdoor table in summer. ~€12/dish.', km:0.1, gmaps:'https://maps.google.com/?q=Bar+Pasaje+Vera+Almeria', rating:{ v:4.5, src:'google' } },
      { t:'22:30', es:'Helado en Heladería La Ibense', en:'Ice cream at La Ibense', d_es:'Heladería artesanal del paseo: turrón, chocolate al ron, mantecado.', d_en:'Artisan ice cream parlour on the promenade: turrón, rum chocolate, mantecado.', km:0.2, gmaps:'https://maps.google.com/?q=Heladeria+La+Ibense+Vera', rating:{ v:4.6, src:'google' } },
      { t:'23:00', es:'Vuelta a Hestía', en:'Back to Hestía', km:8, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'En Andalucía la tapa va con la consumición, cuesta acostumbrarse después de Madrid. Pedid "una caña" y ya viene con algo. Llevad efectivo, los bares pequeños no siempre cobran con tarjeta.',
    tip_en:'In Andalusia tapas come free with each drink, takes getting used to after Madrid. Ask for "una caña" and it comes with food. Bring cash, small bars don\'t always take card.',
  },

  {
    id:'plan-villaricos-pescaderia', type:'morning', audience:'both', duration_h:3,
    themes:['gastronomia','pintoresco'],
    title_es:'Villaricos · pescadería del puerto + paella en Tadeo',
    title_en:'Villaricos · port fish market + paella at Tadeo',
    start:'10:30', end:'14:30',
    tags_es:['pesca','marisco','paella','arroz'], tags_en:['fishing','seafood','paella','rice'],
    steps:[
      { t:'10:30', es:'Salida hacia Villaricos', en:'Drive to Villaricos', d_es:'15 min por la AL-7.', d_en:'15 min on AL-7.', km:13, gmaps:'https://maps.google.com/?q=Villaricos+Almeria' },
      { t:'10:50', es:'Pescadería del puerto · ver llegar las barcas', en:'Port fish market · watch boats arrive', d_es:'Las barcas llegan sobre las 11. Pescado del día: gambas, calamar, sepia. Compradlo y os lo limpian.', d_en:'Boats arrive around 11. Day catch: shrimp, squid, cuttlefish. Buy and they clean it for you.', km:0.5, gmaps:'https://maps.google.com/?q=Lonja+de+Villaricos', rating:{ v:4.5, src:'google' } },
      { t:'12:00', es:'Paseo por el puerto y la cala de la Galera', en:'Walk port and Galera cove', d_es:'Pueblo pesquero auténtico, sin turisficar. La cala es de piedra pequeña.', d_en:'Authentic fishing village, untouched by tourism. Cove has small pebbles.', km:0.3, gmaps:'https://maps.google.com/?q=Cala+de+la+Galera+Villaricos' },
      { t:'13:00', es:'Comida en Restaurante Tadeo', en:'Lunch at Restaurant Tadeo', d_es:'Arroz con bogavante: la mejor de la zona, sin excepciones. Reservad. ~35€/persona.', d_en:'Lobster rice: the best in the area, no exceptions. Book ahead. ~€35/person.', km:0.2, gmaps:'https://maps.google.com/?q=Restaurante+Tadeo+Villaricos', rating:{ v:4.7, src:'google' } },
      { t:'14:30', es:'Vuelta a Hestía', en:'Back to Hestía', km:13, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'En Tadeo el arroz lleva 35-40 min de cocción. Pedidlo nada más sentaros y mientras tanto picad gambas o boquerones. Solo abren mediodía.',
    tip_en:'At Tadeo the rice takes 35-40 min cooking. Order it as soon as you sit and snack on shrimp/anchovies meanwhile. Lunch only.',
  },

  {
    id:'plan-monsul-mojacar-mediodia', type:'fullday', audience:'both', duration_h:6,
    themes:['naturaleza','pintoresco','cultura'],
    title_es:'Mónsul de mañana + Mojácar pueblo de tarde',
    title_en:'Mónsul morning + Mojácar village afternoon',
    start:'9:00', end:'17:00',
    tags_es:['playa virgen','pueblo blanco','dos en uno'], tags_en:['virgin beach','white village','two-in-one'],
    steps:[
      { t:'9:00',  es:'Salida hacia San José', en:'Drive to San José', d_es:'1 h 10 min, salir temprano para evitar barrera de coches.', d_en:'1 h 10 min, leave early to beat car barrier.', km:85, gmaps:'https://maps.google.com/?q=San+Jose+Almeria' },
      { t:'10:15', es:'Subir a la duna de Mónsul', en:'Climb the Mónsul dune', d_es:'Foto desde lo alto. Sentirás Indiana Jones (rodaron aquí La última cruzada).', d_en:'Photo from the top. Indiana Jones moment (Last Crusade was filmed here).', km:6, gmaps:'https://maps.google.com/?q=Playa+de+Monsul', rating:{ v:4.8, src:'google' } },
      { t:'11:30', es:'Baño en Mónsul', en:'Swim at Mónsul', d_es:'La roca circular en el agua es la marca de la casa.', d_en:'The circular rock in the water is the trademark.', km:0, gmaps:'https://maps.google.com/?q=Playa+de+Monsul' },
      { t:'13:00', es:'Comida en La Ola (San José)', en:'Lunch at La Ola (San José)', d_es:'A pie de mar. Pulpo, tartar de atún, arroces. ~40€/persona.', d_en:'Beachfront. Octopus, tuna tartare, rices. ~€40/person.', km:6, gmaps:'https://maps.google.com/?q=La+Ola+San+Jose+Almeria', rating:{ v:4.5, src:'google' } },
      { t:'15:00', es:'Salida hacia Mojácar pueblo', en:'Drive to Mojácar village', d_es:'40 min, carretera por la costa.', d_en:'40 min, coast road.', km:50, gmaps:'https://maps.google.com/?q=Mojacar+Pueblo' },
      { t:'15:45', es:'Mojácar pueblo · Plaza Nueva y mirador', en:'Mojácar village · Plaza Nueva and lookout', d_es:'Pueblo blanco encalado en la sierra. Vistas a 360°. Heladería La Veleta para la merienda.', d_en:'White-washed mountain village. 360° views. La Veleta ice-cream stop.', km:1, gmaps:'https://maps.google.com/?q=Plaza+Nueva+Mojacar', rating:{ v:4.7, src:'google' } },
      { t:'17:00', es:'Vuelta a Vera Playa', en:'Back to Vera Playa', km:13, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'En verano la barrera al sur de San José cierra coches a partir de las 9:00, id antes o coged el bus lanzadera. Mojácar pueblo se sube en coche pero hay aparcamiento abajo y andar.',
    tip_en:'In summer the south barrier of San José closes cars from 9:00, leave earlier or take the shuttle. Mojácar town has parking below, walk up.',
  },

  {
    id:'plan-saltos-cuevas-sierra', type:'morning', audience:'both', duration_h:5,
    themes:['naturaleza','aventura'],
    title_es:'Cuevas de Sorbas y Karst de yesos',
    title_en:'Sorbas Caves and Gypsum Karst',
    start:'10:00', end:'15:00',
    tags_es:['cuevas','karst','geología','aventura'], tags_en:['caves','karst','geology','adventure'],
    steps:[
      { t:'10:00', es:'Salida hacia Sorbas', en:'Drive to Sorbas', d_es:'45 min por la A-7.', d_en:'45 min on A-7.', km:60, gmaps:'https://maps.google.com/?q=Sorbas+Almeria' },
      { t:'11:00', es:'Visita guiada a las Cuevas de Sorbas', en:'Guided tour of Sorbas Caves', d_es:'Karst de yesos único en Europa. 2 h con casco y linterna. ~22€ adulto.', d_en:'Gypsum karst unique in Europe. 2 h with helmet and lamp. ~€22/adult.', km:5, gmaps:'https://maps.google.com/?q=Cuevas+de+Sorbas', rating:{ v:4.7, src:'google' } },
      { t:'13:00', es:'Comida en Sorbas pueblo', en:'Lunch in Sorbas town', d_es:'Mesón La Era: cocina serrana, gachas, migas. ~25€/persona.', d_en:'Mesón La Era: mountain cuisine, gachas, migas. ~€25/person.', km:5, gmaps:'https://maps.google.com/?q=Sorbas+Almeria', rating:{ v:4.4, src:'google' } },
      { t:'14:30', es:'Vuelta con parada en mirador del Río Aguas', en:'Drive back via Río Aguas viewpoint', d_es:'5 min en la salida del pueblo. El cañón se ve desde arriba.', d_en:'5 min from town exit. Canyon seen from above.', km:65, gmaps:'https://maps.google.com/?q=Vera+Playa' },
    ],
    tip_es:'Reservad las cuevas con antelación en cuevasdesorbas.com, los grupos son pequeños (15 max). Hace fresco dentro: 18° constante. Calzado cerrado, las cuerdas y escaleras requieren manos libres.',
    tip_en:'Book caves ahead at cuevasdesorbas.com, small groups (15 max). Cool inside: constant 18°. Closed shoes, ropes and ladders need free hands.',
  },
];

// Helper para enriquecer plan con metadata (themes/duration_h) si está
// en PLAN_META o ya viene en el propio plan (planes nuevos).
const enrichPlan = (plan) => ({
  ...plan,
  duration_h: plan.duration_h ?? PLAN_META[plan.id]?.duration_h,
  themes:     plan.themes     ?? PLAN_META[plan.id]?.themes ?? [],
});

const DayPlanCard = ({ plan, lang }) => {
  const [open, setOpen] = React.useState(false);
  const title = plan[`title_${lang}`];
  const tags  = plan[`tags_${lang}`] || [];
  const tip   = plan[`tip_${lang}`];
  const themes = plan.themes || [];
  const durH = plan.duration_h;

  // Total km del itinerario (suma km de cada paso)
  const totalKm = (plan.steps || []).reduce((s, st) => s + (st.km || 0), 0);

  return (
    <article className={`dp-card ${open ? 'is-open' : ''}`}>
      <button type="button" className="dp-card-head" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="dp-card-time">{plan.start}<span className="dp-card-arrow" aria-hidden="true">→</span>{plan.end}</span>
        <span className="dp-card-title">{title}</span>
        <span className={`dp-card-chev ${open ? 'open' : ''}`} aria-hidden="true">↓</span>
      </button>
      <div className="dp-card-body" aria-hidden={!open}>
        {(durH || totalKm > 0 || themes.length > 0) && (
          <div className="dp-meta-bar">
            {durH && <span className="dp-meta-pill dp-meta-duration"><HiIcon name="clock" size={13} style={{verticalAlign:'-2px',marginRight:4}} />{durH} h</span>}
            {totalKm > 0 && <span className="dp-meta-pill dp-meta-km"><HiIcon name="car" size={13} style={{verticalAlign:'-2px',marginRight:4}} />{Math.round(totalKm)} km</span>}
            {themes.map(th => {
              const def = THEMES_DEFS[th] || { es: th, en: th, color: '#3D1A35', icon: '·' };
              return (
                <span key={th} className="dp-meta-pill dp-meta-theme"
                  style={{ '--theme-color': def.color }}>
                  {iconifyText(def.icon)} {def[lang] || def.es}
                </span>
              );
            })}
          </div>
        )}
        {tags.length > 0 && (
          <div className="dp-tags">
            {tags.map(t => <span key={t} className="dp-tag">{t}</span>)}
          </div>
        )}
        <ol className="dp-timeline">
          {plan.steps.map((s, i) => (
            <li key={i} className="dp-step">
              <span className="dp-step-time">{s.t}</span>
              <div className="dp-step-body">
                <strong className="dp-step-what">{s[lang]}</strong>
                {s[`d_${lang}`] && <span className="dp-step-detail">{s[`d_${lang}`]}</span>}
                {(s.km != null || s.gmaps || s.rating) && (
                  <div className="dp-step-extra">
                    {s.km != null && s.km > 0 && (
                      <span className="dp-step-km"><HiIcon name="pin" size="1em" /> {s.km < 1 ? `${Math.round(s.km*1000)} m` : `${s.km} km`}</span>
                    )}
                    {s.rating && (
                      <span className="dp-step-rating" title={`Fuente: ${s.rating.src}`}>
                        <HiIcon name="star-fill" size="1em" /> {s.rating.v} <small>· {s.rating.src}</small>
                      </span>
                    )}
                    {s.gmaps && (
                      <a className="dp-step-gmaps" href={s.gmaps} target="_blank" rel="noopener">
                        {lang === 'es' ? 'Cómo llegar →' : 'Directions →'}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        {tip && (
          <div className="dp-tip">
            <span className="dp-tip-label">{lang === 'es' ? 'Tip de Alex y Fran' : 'Tip from Alex & Fran'}</span>
            <span className="dp-tip-text">{tip}</span>
          </div>
        )}
      </div>
    </article>
  );
};

const DayPlans = ({ lang }) => {
  // Filtros: audiencia (existing), duración, temas (multi-select).
  const [audience, setAudience] = React.useState('all');
  const [duration, setDuration] = React.useState('all');
  const [themes, setThemes]     = React.useState([]);

  const matches = (p) => {
    if (audience === 'all')    {} // pass
    else if (audience === 'kids'   && !(p.audience === 'kids'   || p.audience === 'both')) return false;
    else if (audience === 'adults' && !(p.audience === 'adults' || p.audience === 'both' || !p.audience)) return false;

    if (duration !== 'all') {
      const bucket = DURATION_BUCKETS.find(b => b.id === duration);
      if (bucket) {
        const dh = p.duration_h || 0;
        if (dh < bucket.min || dh > bucket.max) return false;
      }
    }
    if (themes.length > 0) {
      const planThemes = p.themes || [];
      // OR logic: que al menos uno de los temas seleccionados esté en el plan
      if (!themes.some(t => planThemes.includes(t))) return false;
    }
    return true;
  };

  const toggleTheme = (id) => {
    setThemes(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  const tabs = [
    { id:'all',    es:'Todos',     en:'All' },
    { id:'adults', es:'Sin niños', en:'No kids' },
    { id:'kids',   es:'Con niños', en:'With kids' },
  ];
  const durationTabs = [
    { id:'all', es:'Cualquiera', en:'Any' },
    ...DURATION_BUCKETS,
  ];

  return (
    <div className="ag-day-plans">
      <div className="ag-day-plans-head">
        <span className="eyebrow">{lang === 'es' ? 'Sugerencias de excursiones' : 'Suggested excursions'}</span>
        <h3 className="ag-h3" style={{ margin: 0 }}>
          {lang === 'es' ? 'Planes de día por la zona' : 'One-day plans around'}
        </h3>
        <p className="ag-day-plans-disclaimer">
          {lang === 'es'
            ? 'Estos son solo ideas, hay innumerables opciones para todos los gustos. Los horarios son orientativos: dependen tanto de vuestras necesidades como de las posibles excursiones o actividades que decidáis contratar. Las puntuaciones son las que aparecen en Google Maps cuando hicimos la guía. Os animamos a descubrir, vivir Vera y Hestía a vuestro propio ritmo.'
            : 'These are just ideas, there are countless options for every taste. The times are approximate: they depend on your own needs and on any excursions or activities you may book. Ratings are from Google Maps when we wrote this guide. We invite you to discover, to live Vera and Hestía at your own pace.'}
        </p>
      </div>

      {/* Fila 1: filtro por audiencia */}
      <div className="dp-filters-row">
        <span className="dp-filter-label">{lang === 'es' ? 'Audiencia' : 'Audience'}</span>
        <div className="dp-tabs" role="tablist">
          {tabs.map(t => (
            <button
              key={t.id}
              role="tab"
              type="button"
              className={`dp-tab ${audience === t.id ? 'active' : ''}`}
              onClick={() => setAudience(t.id)}>
              {t[lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Fila 2: filtro por duración */}
      <div className="dp-filters-row">
        <span className="dp-filter-label">{lang === 'es' ? 'Duración' : 'Duration'}</span>
        <div className="dp-tabs" role="tablist">
          {durationTabs.map(t => (
            <button
              key={t.id}
              role="tab"
              type="button"
              className={`dp-tab ${duration === t.id ? 'active' : ''}`}
              onClick={() => setDuration(t.id)}>
              {t[lang] || t.es}
            </button>
          ))}
        </div>
      </div>

      {/* Fila 3: filtro por tema (chips multi-select) */}
      <div className="dp-filters-row">
        <span className="dp-filter-label">{lang === 'es' ? 'Tema' : 'Theme'}</span>
        <div className="dp-theme-chips">
          {Object.entries(THEMES_DEFS).map(([id, def]) => {
            const active = themes.includes(id);
            return (
              <button
                key={id}
                type="button"
                className={`dp-theme-chip ${active ? 'active' : ''}`}
                style={{ '--theme-color': def.color }}
                onClick={() => toggleTheme(id)}>
                {iconifyText(def.icon)} {def[lang]}
              </button>
            );
          })}
          {themes.length > 0 && (
            <button type="button" className="dp-theme-clear" onClick={() => setThemes([])}>
              ✕ {lang === 'es' ? 'Limpiar' : 'Clear'}
            </button>
          )}
        </div>
      </div>

      {Object.entries(DAY_PLAN_GROUPS).map(([type, group]) => {
        const plans = DAY_PLANS
          .map(enrichPlan)
          .filter(p => p.type === type && matches(p));
        if (!plans.length) return null;
        return (
          <div key={type} className="dp-group">
            <h4 className="dp-group-title">
              <span>{group[lang]}</span>
              <small>{group[`sub_${lang}`]}</small>
            </h4>
            <div className="dp-cards">
              {plans.map(plan => <DayPlanCard key={plan.id} plan={plan} lang={lang} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ================================================================
// AptGuideView, guía integrada en la página de Hestía
// (se renderiza dentro del Header / Footer del portal)
// ================================================================
// ================================================================
// Presencia en la guía: estado de la casa, «Hoy en Vera» y resumen de salida.
// El estado de la casa lo marca Alex o Fran en /p-edit (docs/data/estado-casas.json,
// sin datos personales) y caduca a las 36 h: nunca se enseña un «lista» viejo.
// ================================================================
const GuideCasaEstado = ({ apt, lang }) => {
  const [st, setSt] = React.useState(undefined);
  React.useEffect(() => {
    let off = false;
    fetch('data/estado-casas.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(j => { if (!off) setSt((j && j[apt.id]) || null); })
      .catch(() => { if (!off) setSt(null); });
    return () => { off = true; };
  }, [apt.id]);
  if (st === undefined) return null;
  const es = lang === 'es';
  const t = st && st.actualizado ? new Date(st.actualizado).getTime() : NaN;
  const lista = !!(st && st.lista && Number.isFinite(t) && (Date.now() - t) / 36e5 <= 36);
  const cuando = lista ? new Date(t).toLocaleString(es ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }) : '';
  return (
    <p className={'ag-casa no-print' + (lista ? ' is-lista' : '')} role="status">
      <span className="ag-casa-l"><span className="ag-casa-dot" aria-hidden="true"/>
        {lista ? (es ? 'Tu casa está lista.' : 'Your home is ready.') : (es ? 'Estamos pendientes de ti.' : 'We are on hand for you.')}
      </span>
      <span className="ag-casa-s">
        {lista
          ? (es ? `Actualizado el ${cuando} (hora de España).` : `Updated ${cuando} (Spain time).`)
          : (es ? 'Escríbenos cuando quieras: te acompañamos en todo momento, desde tu primer mensaje.' : 'Message us any time: we are with you every step of the way, from your very first message.')}
      </span>
    </p>
  );
};

const _DIAS_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const GuideHoyEnVera = ({ lang }) => {
  const es = lang === 'es';
  const [wx, setWx] = React.useState(null);
  React.useEffect(() => {
    let off = false;
    try {
      const c = JSON.parse(sessionStorage.getItem('hestia-guide-forecast14-v1') || 'null');
      if (c && Date.now() - c.t < 36e5 && c.v && c.v[0]) { setWx(c.v[0]); return; }
    } catch (_) {}
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${_VERA_LAT}&longitude=${_VERA_LON}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Europe%2FMadrid&forecast_days=1`;
    fetch(url).then(r => (r.ok ? r.json() : null)).then(j => {
      if (off || !j || !j.daily) return;
      setWx({ max: Math.round(j.daily.temperature_2m_max[0]), min: Math.round(j.daily.temperature_2m_min[0]), code: j.daily.weather_code[0] });
    }).catch(() => {});
    return () => { off = true; };
  }, []);
  const V = window.VeraSol;
  const sol = V ? V.estado() : null;
  const dia = _DIAS_ES[new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' })).getDay()];
  const mercado = PLACES.find(p => /^m-/.test(p.id) && p.name.toLowerCase().includes('(' + dia));
  const sky = wx ? _WMO_SKY(wx.code) : null;
  const filas = [];
  if (wx) filas.push([es ? 'El tiempo' : 'Weather', `${wx.min}–${wx.max} °C, ${sky[lang]}`]);
  if (sol) filas.push([es ? 'El sol' : 'The sun', es ? `Sale a las ${V.hora(sol.sale)} y se pone a las ${V.hora(sol.pone)}` : `Rises at ${V.hora(sol.sale)}, sets at ${V.hora(sol.pone)}`]);
  if (mercado) filas.push([es ? 'Mercadillo de hoy' : 'Street market today', mercado.name.replace(/ \(.*\)$/, '')]);
  if (!filas.length) return null;
  return (
    <div className="ag-hoy no-print">
      <span className="ag-cat-label">{es ? 'Hoy en Vera' : 'Today in Vera'}</span>
      <dl className="ag-hoy-list">
        {filas.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
      </dl>
    </div>
  );
};

const GuideAntesDeSalir = ({ apt, lang }) => {
  const es = lang === 'es';
  const pasos = es
    ? ['La salida es antes de las 11:00.', 'Deja las llaves donde Fran te indique.', 'Baja la basura al contenedor, fuera de la urbanización.', 'Toallas y sábanas, sobre la cama.']
    : ['Check-out is before 11:00.', 'Leave the keys where Fran tells you.', 'Take the rubbish to the bins outside the complex.', 'Towels and sheets on the bed.'];
  return (
    <div className="ag-salida no-print">
      <span className="ag-cat-label">{es ? 'Antes de salir' : 'Before you leave'}</span>
      <ol className="ag-salida-pasos">{pasos.map((p, i) => <li key={i}>{p}</li>)}</ol>
      <p className="ag-salida-cierre">
        {es ? 'Cuéntanos cómo te fue y, si quieres volver, reserva directo con nosotros (hasta un 10 % aprox. de ahorro).'
            : 'Tell us how it went and, if you want to come back, book direct with us (up to ~10% saving).'}
      </p>
      <div className="ag-salida-btns">
        <a className="btn btn-primary" href="escribir-opinion.html">{es ? 'Escribir mi opinión' : 'Write my review'} <span className="arrow">→</span></a>
        <a className="btn btn-ghost-dark" href={`reservas.html?apt=${apt.id}`}>{es ? 'Reservar de nuevo' : 'Book again'}</a>
      </div>
    </div>
  );
};

const AptGuideView = ({ apt, lang, onClose }) => {
  const _gs       = GUIDE_SHARED[lang];
  const a         = GUIDE_BY_APT[apt.id][lang];
  const s         = { ..._gs,
    checkin:  { ..._gs.checkin,  ...(a.checkin  || {}) },
    cleaning: { ..._gs.cleaning, ...(a.cleaning || {}) },
    wifi:     { ..._gs.wifi,     ...(a.wifi     || {}) },
  };
  const aptInfo   = GUIDE_BY_APT[apt.id];
  const aptName   = apt[lang].name;
  const photoMap  = roomPhotoMap(apt);
  const urbExtra  = URB_FALLBACK[apt.id] || [];
  const galleryImgs     = apt.gallery_imgs || [];
  const galleryCaptions = apt[lang].gallery_captions || [];

  const [activeSection, setActiveSection] = React.useState('bienvenida');
  const [navOpen, setNavOpen] = React.useState(false);
  const shortcutsRef = React.useRef(null);
  const [shortcutsOut, setShortcutsOut] = React.useState(false);
  React.useEffect(() => {
    const el = shortcutsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShortcutsOut(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scrollspy: marca la sección visible en el nav lateral
  React.useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter(e => e.isIntersecting);
      if (visible.length) {
        const top = visible.reduce((a, b) =>
          a.boundingClientRect.top < b.boundingClientRect.top ? a : b);
        setActiveSection(top.target.id.replace('ag-', ''));
      }
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });

    GUIDE_SECTIONS.forEach(sec => {
      const el = document.getElementById(`ag-${sec.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Las fotos y .ag-section-num animan al mount via @starting-style en CSS,
  // sin necesidad de IntersectionObserver. Default visible si el navegador
  // no soporta @starting-style, más robusto que ocultar y depender de JS.

  React.useEffect(() => {
    document.body.classList.add('guide-mode');
    window.scrollTo(0, 0);
    return () => document.body.classList.remove('guide-mode');
  }, []);


  const handleNavClick = (e, id) => {
    e.preventDefault();
    setNavOpen(false);
    const el = document.getElementById(`ag-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePartNavClick = (e, partNum) => {
    e.preventDefault();
    setNavOpen(false);
    const el = document.getElementById(`ag-part-${partNum}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Devuelve [{src, caption}] para una habitación dada
  const getRoomPhotos = (roomId) => {
    const idxs = photoMap[roomId] || [];
    const fromGallery = idxs
      .filter(i => i < galleryImgs.length)
      .map(i => ({ src: galleryImgs[i], caption: galleryCaptions[i] || '' }));
    if (fromGallery.length) return fromGallery;
    if (roomId === 'urbanizacion') return urbExtra.map(item =>
      typeof item === 'string' ? { src: item, caption: '' } : { src: item.src, caption: '', rotate: item.rotate || 0 });
    return [];
  };

  const PhotoGrid = ({ photos }) => {
    if (!photos || !photos.length) return null;
    const HasMark = typeof WatermarkBadge !== 'undefined';
    return (
      <div className="ag-photo-grid" data-count={photos.length}>
        {photos.map((p, i) => (
          <figure key={i} className="ag-photo" style={{ '--i': i }}>
            <span className="ag-photo-frame">
              <img decoding="async" src={p.src} alt={p.caption || ''} loading="lazy" style={p.rotate ? { transform: `rotate(${p.rotate}deg)` } : undefined} />
              {HasMark && <WatermarkBadge size={28} pos={{ bottom: 10, right: 10 }} />}
            </span>
            {p.caption && <figcaption>{p.caption}</figcaption>}
          </figure>
        ))}
      </div>
    );
  };

  // Banda divisoria que abre cada parte temática en el cuerpo de la guía.
  // Se renderiza antes de la primera sección de cada grupo (ver GUIDE_GROUPS).
  const partStarts = {};
  GUIDE_GROUPS.forEach((g, gi) => { partStarts[g.ids[0]] = { ...g, n: gi + 1 }; });
  const renderPart = (sectionId) => {
    const g = partStarts[sectionId];
    if (!g) return null;
    return (
      <div className="ag-part no-print" id={`ag-part-${g.n}`}>
        <span className="ag-part-num" aria-hidden="true">{String(g.n).padStart(2, '0')}</span>
        <div className="ag-part-txt">
          <span className="ag-part-name">{g[lang]}</span>
          <span className="ag-part-desc">{lang === 'es' ? g.descEs : g.descEn}</span>
        </div>
      </div>
    );
  };

  // Miga de pan: "dónde estoy" siempre visible, en cualquier tamaño de
  // pantalla. Deriva del mismo activeSection que ya alimenta el nav lateral,
  // así que no hay una segunda fuente de verdad que se pueda desincronizar.
  const activeSecIdx  = Math.max(0, GUIDE_SECTIONS.findIndex(sec => sec.id === activeSection));
  const activeSecObj  = GUIDE_SECTIONS[activeSecIdx];
  const activePartIdx = Math.max(0, GUIDE_GROUPS.findIndex(g => g.ids.includes(activeSection)));
  const activePartObj = GUIDE_GROUPS[activePartIdx];
  const guideCrumb = (
    <button
      type="button"
      className="ag-crumb no-print"
      onClick={() => setNavOpen(o => !o)}
      aria-expanded={navOpen}
      aria-label={lang === 'es' ? 'Ver índice completo de la guía' : 'View full guide contents'}
    >
      <span className="ag-crumb-eyebrow">
        {lang === 'es' ? `Parte ${activePartIdx + 1} de ${GUIDE_GROUPS.length}` : `Part ${activePartIdx + 1} of ${GUIDE_GROUPS.length}`}
        <span className="ag-crumb-dot" aria-hidden="true">·</span>
        {activePartObj[lang]}
      </span>
      <span className="ag-crumb-main">
        <span className="ag-crumb-num">{GUIDE_SECTION_NUM[activeSecObj.id]}<i>/{String(GUIDE_SECTIONS.length).padStart(2, '0')}</i></span>
        <span className="ag-crumb-name">{activeSecObj[lang]}</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="ag-crumb-chev">
          <polyline points="9 6 15 12 9 18"/>
        </svg>
      </span>
      <span className="ag-crumb-track" aria-hidden="true">
        <span className="ag-crumb-fill" style={{ transform: `scaleX(${(activeSecIdx + 1) / GUIDE_SECTIONS.length})` }}/>
      </span>
    </button>
  );

  return (
    <article className="apt-guide-view" data-apt={apt.id}
             style={{ '--apt-accent': apt.accent, '--apt-accent2': apt.accent2 }}>

      <header className="ag-hero">
        {apt.hero_img && (
          <picture className="ag-hero-photo" aria-hidden="true">
            <source srcSet={apt.hero_img.replace(/\.(jpg|jpeg|png)$/i, '.webp')} type="image/webp"/>
            <img src={apt.hero_img} alt="" className="ag-hero-img" decoding="async" fetchpriority="high"/>
          </picture>
        )}
        <div className="ag-hero-wash" aria-hidden="true"/>
        <NavidadBolas apt={apt}/>
        <div className="ag-hero-inner">
          <button className="ag-back no-print" onClick={onClose}>
            <span aria-hidden="true">←</span>
            <span>{lang === 'es' ? 'Volver a Hestía' : 'Back to Hestía'}</span>
          </button>
          <span className="ag-hero-eyebrow">{lang === 'es' ? 'Guía del huésped' : 'Guest guide'}</span>
          <h1 className="ag-hero-title">{aptName}</h1>
          <p className="ag-hero-sub">
            {lang === 'es'
              ? 'Tu hogar lejos de tu casa, con todo lo que necesitas saber.'
              : 'Your home away from home, with everything you need to know.'}
          </p>
        </div>
      </header>

      {/* PDF-only: portada + índice editoriales, ahora para los 3 apts. */}
      <div className="ag-print-cover print-only" aria-hidden="true">
        <div className="ag-print-cover-bg" aria-hidden="true"/>
        <div className="ag-print-cover-frame">
          <div className="ag-print-cover-top">
            <span className="ag-print-cover-brand">Hestía Your Home</span>
            <span className="ag-print-cover-meta">{lang === 'es' ? 'Guía del hogar · v1.0' : 'Home guide · v1.0'}</span>
          </div>
          <div className="ag-print-cover-num" aria-hidden="true">{apt.num}</div>
          <div className="ag-print-cover-mid">
            <span className="ag-print-cover-eyebrow">
              {lang === 'es' ? 'Vera Playa · Almería · Desde 2016' : 'Vera Playa · Almería · Since 2016'}
            </span>
            <h1 className="ag-print-cover-title">
              Hestía <em>{apt.name_short}</em>
            </h1>
            <p className="ag-print-cover-sub">
              {s.cover_tagline}
            </p>
          </div>
          <div className="ag-print-cover-rule" aria-hidden="true"/>
          <div className="ag-print-cover-bottom">
            <div className="ag-print-cover-sig">
              <span className="ag-print-cover-sig-line">{lang === 'es' ? 'Tu hogar, escrito a mano por' : 'Your home, hand-written by'}</span>
              <span className="ag-print-cover-sig-name">Alex &amp; Fran</span>
            </div>
            <div className="ag-print-cover-coord">
              <span>{apt.license}</span>
              <span>www.hestiayourhome.com</span>
            </div>
          </div>
        </div>
      </div>

      <nav className="ag-print-toc print-only" aria-hidden="true">
        <span className="ag-print-toc-label">{lang === 'es' ? 'Índice' : 'Contents'}</span>
        <h2 className="ag-print-toc-title">
          {lang === 'es'
            ? <>Tu Hestía,<br/><em>en {GUIDE_GROUPS.length} partes y {GUIDE_SECTIONS.length} capítulos.</em></>
            : <>Your Hestía,<br/><em>in {GUIDE_GROUPS.length} parts and {GUIDE_SECTIONS.length} chapters.</em></>}
        </h2>
        <ol className="ag-print-toc-list">
          {GUIDE_GROUPS.map((g, gi) => (
            <React.Fragment key={gi}>
              <li className="ag-print-toc-group">{g[lang]}</li>
              {g.ids.map(id => {
                const i = GUIDE_SECTIONS.findIndex(sec => sec.id === id);
                const sec = GUIDE_SECTIONS[i];
                if (!sec) return null;
                return (
                  <li key={id}>
                    <span className="ag-print-toc-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="ag-print-toc-name">{sec[lang]}</span>
                    <span className="ag-print-toc-leader" aria-hidden="true"/>
                  </li>
                );
              })}
            </React.Fragment>
          ))}
        </ol>
        <p className="ag-print-toc-foot">
          {lang === 'es'
            ? 'Esta guía cubre todo lo que necesitas saber sobre tu Hestía y los alrededores. Léela con calma, está hecha para acompañarte.'
            : 'This guide covers everything you need to know about your Hestía and the surroundings. Read it slowly, it is made to accompany you.'}
        </p>
      </nav>

      <div className="ag-layout">

        {/* Mobile-only: trigger to open nav: sticky, botón corporativo */}
        <button
          className="ag-nav-toggle no-print"
          onClick={() => setNavOpen(o => !o)}
          aria-expanded={navOpen}
          aria-label={lang === 'es' ? 'Abrir índice de la guía' : 'Open guide contents'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="14" y2="18"/>
          </svg>
          <span>{lang === 'es' ? 'Índice de la guía' : 'Guide contents'}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ marginLeft: 'auto', opacity: 0.7 }}>
            <polyline points={navOpen ? '18 15 12 9 6 15' : '6 9 12 15 18 9'}/>
          </svg>
        </button>

        {navOpen && <div className="ag-nav-backdrop no-print" onClick={() => setNavOpen(false)} aria-hidden="true" />}
        {navOpen && ReactDOM.createPortal(
          <button
            type="button"
            className="ag-nav-close no-print"
            onClick={() => setNavOpen(false)}
            aria-label={lang === 'es' ? 'Cerrar índice' : 'Close contents'}
          >✕ <span className="ag-nav-close-txt">{lang === 'es' ? 'Cerrar' : 'Close'}</span></button>,
          document.body
        )}
        <aside className={`ag-nav no-print${navOpen ? ' is-open' : ''}`}>
          <div className="ag-nav-inner">
            <span className="ag-nav-label">{lang === 'es' ? 'Índice' : 'Contents'}</span>
            <div
              className="ag-nav-progress"
              role="progressbar"
              aria-label={lang === 'es' ? 'Avance en la guía' : 'Progress through the guide'}
              aria-valuenow={activeSecIdx + 1}
              aria-valuemin={1}
              aria-valuemax={GUIDE_SECTIONS.length}
            >
              <div className="ag-nav-progress-fill" style={{ width: `${((activeSecIdx + 1) / GUIDE_SECTIONS.length) * 100}%` }} />
            </div>
            <ol className="ag-nav-list">
              {GUIDE_GROUPS.map((g, gi) => (
                <React.Fragment key={gi}>
                  <li className="ag-nav-group">
                    <a
                      href={`#ag-part-${gi + 1}`}
                      className={activePartIdx === gi ? 'is-active' : ''}
                      onClick={(e) => handlePartNavClick(e, gi + 1)}
                    >
                      <span className="ag-nav-num">{String(gi + 1).padStart(2, '0')}</span>
                      <span className="ag-nav-text">{g[lang]}</span>
                    </a>
                  </li>
                  {g.ids.map(id => {
                    const sec = GUIDE_SECTIONS.find(s2 => s2.id === id);
                    if (!sec) return null;
                    return (
                      <li key={id}>
                        <a
                          href={`#ag-${id}`}
                          className={activeSection === id ? 'is-active' : ''}
                          onClick={(e) => handleNavClick(e, id)}
                        >
                          <span className="ag-nav-num">{GUIDE_SECTION_NUM[id]}</span>
                          <span className="ag-nav-text">{sec[lang]}</span>
                        </a>
                      </li>
                    );
                  })}
                </React.Fragment>
              ))}
            </ol>
            <div className="ag-nav-actions">
              <a
                className="ag-nav-btn ag-nav-btn-primary"
                href={lang === 'en' ? aptInfo.pdf.replace('-Guia.pdf', '-Guia-EN.pdf') : aptInfo.pdf}
                download
                target="_blank"
                rel="noopener"
              >
                {lang === 'es' ? '⇩ Descargar guía (PDF)' : '⇩ Download guide (PDF)'}
              </a>
            </div>
          </div>
        </aside>

        <div className="ag-content">

          <nav className="ag-shortcuts no-print" ref={shortcutsRef} aria-label={lang === 'es' ? 'Atajos de la guía' : 'Guide shortcuts'}>
            <h2 className="ag-shortcuts-title">{lang === 'es' ? 'Ir directo a' : 'Go straight to'}</h2>
            {GUIDE_SHORTCUTS.map(g => (
              <div key={g.es} className="ag-shortcuts-group">
                <span className="ag-shortcuts-label">{g[lang]}</span>
                <ul className="ag-shortcuts-grid">
                  {g.items.map(it => (
                    <li key={it.id}>
                      <a href={`#ag-${it.id}`} className="ag-shortcut" onClick={(e) => handleNavClick(e, it.id)}>
                        <HiIcon name={it.icon} size={26} />
                        <span>{it[lang]}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          {shortcutsOut && (
            <button type="button" className="ag-shortcuts-back no-print"
              onClick={() => shortcutsRef.current && shortcutsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              {lang === 'es' ? 'Atajos' : 'Shortcuts'}
            </button>
          )}

          {guideCrumb}

          <div className="ag-part-group">
          {renderPart('bienvenida')}
          <section id="ag-bienvenida" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.welcome.title}</h2>
            <GuideCasaEstado apt={apt} lang={lang} />
            {s.welcome.paras.map((p, i) => <p key={i} className="ag-para">{p}</p>)}
            <p className="ag-sign">{s.welcome.sign}</p>
            <p className="ag-signer">{s.welcome.signer}</p>
          </section>

          <section id="ag-equipo" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.equipo.title}</h2>
            <p className="ag-para">{s.equipo.intro}</p>

            <div className="ag-team">
              <div className="ag-team-grid">
                {s.equipo.members.map((m, i) => (
                  <div key={i} className="ag-team-member">
                    <span className="ag-team-name">{m.name}</span>
                    <span className="ag-team-role">{m.role}</span>
                    <p className="ag-team-body">{m.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {s.equipo.pdNote && (
              <p className="ag-welcome-pd">
                <span className="ag-welcome-pd-tag">P.D.</span> {s.equipo.pdNote}{' '}
                <a className="ag-welcome-pd-link" href={s.equipo.pdLinkHref} target="_blank" rel="noopener">
                  {s.equipo.pdLinkLabel} →
                </a>
              </p>
            )}
          </section>
          </div>

          <div className="ag-part-group">
          {renderPart('registro')}
          <section id="ag-registro" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.registro.title}</h2>
            <p className="ag-para ag-para-lead">{s.registro.intro}</p>
            <a className="btn btn-primary"
              href={`registro.html?apt=${apt.id}${(() => { try { const tk = sessionStorage.getItem('hestia-reg-token'); return tk ? `&r=${encodeURIComponent(tk)}` : ''; } catch (_) { return ''; } })()}`}
              target="_blank" rel="noopener">
              {s.registro.cta} <span className="arrow">→</span>
            </a>
          </section>

          <section id="ag-previaje" className="ag-section ag-section-rules ag-section-pretrip">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.pretrip.title}</h2>
            <p className="ag-para">{s.pretrip.intro}</p>
            <ul className="ag-rules-grid">
              {s.pretrip.items.map((item, i) => (
                <li key={i} className="ag-rule">
                  <span className="ag-rule-icon" aria-hidden="true">{iconifyText(item.icon, 18)}</span>
                  <div className="ag-rule-body">
                    <h4 className="ag-rule-title">{item.t}</h4>
                    <p className="ag-rule-desc">{item.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="ag-tiempo" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.tiempo.title}</h2>
            <GuideHoyEnVera lang={lang} />
            <GuideWeather14d lang={lang} />
            <GuideClimateChart lang={lang} />
          </section>

          <section id="ag-expectativas" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.expectativas.title}</h2>
            {s.expectativas.paras.map((p, i) => <p key={i} className="ag-para">{p}</p>)}
          </section>

          {s.checkin && (
          <section id="ag-llegada" className="ag-section ag-section-checkin">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.checkin.title}</h2>
            <p className="ag-para ag-para-lead">{s.checkin.intro}</p>

            {s.checkin.arrivalNotice && (
              <div className="ag-arrival-notice" role="note">
                <strong className="ag-arrival-notice-t">{s.checkin.arrivalNotice.title}</strong>
                <p className="ag-arrival-notice-b">{s.checkin.arrivalNotice.body}</p>
                {s.checkin.arrivalNotice.contacts && <p className="ag-arrival-notice-c">{s.checkin.arrivalNotice.contacts}</p>}
              </div>
            )}

            {s.checkin.beforeItems && (
              <div className="ag-before">
                <h3 className="ag-h3">{s.checkin.beforeTitle}</h3>
                <p className="ag-para">{s.checkin.beforeIntro}</p>
                <ul className="ag-before-list">
                  {s.checkin.beforeItems.map((it, i) => <li key={i}>{it}</li>)}
                </ul>
                {s.checkin.packLightBody && (
                  <div className="ag-packlight">
                    <span className="ag-packlight-icon" aria-hidden="true"><HiIcon name="luggage" size={18} /></span>
                    <div className="ag-packlight-txt">
                      <h4 className="ag-packlight-title">{s.checkin.packLightTitle}</h4>
                      <p className="ag-packlight-body">{s.checkin.packLightBody}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <h3 className="ag-h3">{lang === 'es' ? 'Cómo llegar a Hestía' : 'How to get to Hestía'}</h3>
            <p className="ag-para">{lang === 'es'
              ? 'En avión, autobús, tren o coche: aquí tienes lo que necesitas saber según cómo vengas. Te enviamos siempre las indicaciones exactas para los últimos kilómetros hasta la puerta.'
              : 'By plane, bus, train or car: here is what you need to know for each option. We always send you the exact directions for the last few kilometres to the door.'}</p>

            <div className="ag-arrival-modes">

            {s.checkin.airports && (
              <div className="ag-arrmode">
                <h4 className="ag-arrmode-h"><span className="ag-arrmode-icon" aria-hidden="true"><HiIcon name="plane" size={20} /></span>{lang === 'es' ? 'En avión' : 'By plane'}</h4>
                <p className="ag-para">{s.checkin.airportsIntro}</p>
                <div className="ag-airports">
                  {s.checkin.airports.map((a, i) => (
                    <div key={i} className="ag-airport">
                      <span className="ag-airport-code">{a.code}</span>
                      <div className="ag-airport-main">
                        <div className="ag-airport-name">{a.name}</div>
                        <div className="ag-airport-meta">
                          <span className="ag-airport-km">{a.km} km</span>
                          <span className="ag-airport-sep">·</span>
                          <span className="ag-airport-time">{a.time}</span>
                        </div>
                        <div className="ag-airport-notes">{a.notes}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="ag-para ag-para-note">{s.checkin.airportsTip}</p>
              </div>
            )}

            {s.checkin.stations && s.checkin.stations.some(st => st.type === 'BUS') && (
              <div className="ag-arrmode">
                <h4 className="ag-arrmode-h"><span className="ag-arrmode-icon" aria-hidden="true"><HiIcon name="bus" size={20} /></span>{lang === 'es' ? 'En autobús' : 'By bus'}</h4>
                <p className="ag-para">{lang === 'es'
                  ? 'La estación de autobuses de Vera está a 5-10 min en taxi desde Hestía. ALSA la conecta con Almería, Murcia, Mojácar, Cuevas del Almanzora y Águilas.'
                  : 'Vera bus station is a 5-10 min taxi from Hestía. ALSA links it with Almería, Murcia, Mojácar, Cuevas del Almanzora and Águilas.'}</p>
                <div className="ag-airports">
                  {s.checkin.stations.filter(st => st.type === 'BUS').map((st, i) => (
                    <div key={i} className="ag-airport ag-station ag-station-bus">
                      <span className="ag-airport-code ag-station-badge">{st.type}</span>
                      <div className="ag-airport-main">
                        <div className="ag-airport-name">{st.name}</div>
                        <div className="ag-airport-meta">
                          <span className="ag-airport-km">{st.km} km</span>
                          <span className="ag-airport-sep">·</span>
                          <span className="ag-airport-time">{st.time}</span>
                        </div>
                        <div className="ag-airport-notes">{st.notes}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {s.checkin.stations && s.checkin.stations.some(st => st.type === 'TRN') && (
              <div className="ag-arrmode">
                <h4 className="ag-arrmode-h"><span className="ag-arrmode-icon" aria-hidden="true"><HiIcon name="train" size={20} /></span>{lang === 'es' ? 'En tren' : 'By train'}</h4>
                <p className="ag-para">{lang === 'es'
                  ? 'Todavía no hay tren directo a Vera: lo más práctico es bajar en Almería capital o Murcia y seguir en bus, taxi o coche de alquiler.'
                  : 'There is no direct train to Vera yet: the easiest is to get off in Almería city or Murcia and continue by bus, taxi or rental car.'}</p>
                <div className="ag-airports">
                  {s.checkin.stations.filter(st => st.type === 'TRN').map((st, i) => (
                    <div key={i} className="ag-airport ag-station ag-station-trn">
                      <span className="ag-airport-code ag-station-badge">{st.type}</span>
                      <div className="ag-airport-main">
                        <div className="ag-airport-name">{st.name}</div>
                        <div className="ag-airport-meta">
                          <span className="ag-airport-km">{st.km} km</span>
                          <span className="ag-airport-sep">·</span>
                          <span className="ag-airport-time">{st.time}</span>
                        </div>
                        <div className="ag-airport-notes">{st.notes}</div>
                      </div>
                    </div>
                  ))}
                </div>
                {s.checkin.stationsAve && (
                  <div className="ag-ave-curiosity">
                    <div className="ag-ave-curiosity-eyebrow">{s.checkin.stationsAveTitle}</div>
                    <p className="ag-ave-curiosity-text">{s.checkin.stationsAve}</p>
                  </div>
                )}
              </div>
            )}

            <div className="ag-arrmode">
              <h4 className="ag-arrmode-h"><span className="ag-arrmode-icon" aria-hidden="true"><HiIcon name="car" size={20} /></span>{lang === 'es' ? 'En coche' : 'By car'}</h4>
              {s.checkin.carText && <p className="ag-para">{s.checkin.carText}</p>}
              {s.checkin.carAccompany && (
                <p className="ag-para ag-car-accompany"><span className="ag-car-icon" aria-hidden="true"><HiIcon name="spark" size="1em" /></span>{s.checkin.carAccompany}</p>
              )}
            </div>

            </div>{/* /ag-arrival-modes */}

            <div className="ag-arrival-eats-block">
              <h3 className="ag-h3">{ARRIVAL_EATS[lang].title}</h3>
              <p className="ag-para ag-para-lead">{ARRIVAL_EATS[lang].intro}</p>
              <div className="ag-arrival-eats">
                {ARRIVAL_EATS[lang].routes.map((r, i) => (
                  <div key={i} className="ag-ae-route">
                    <h4 className="ag-ae-road">{r.road}</h4>
                    <p className="ag-ae-sublabel">{ARRIVAL_EATS[lang].eatLabel}</p>
                    <ul className="ag-ae-list">
                      {r.stops.map((sp, j) => (
                        <li key={j} className="ag-ae-item">
                          <div className="ag-ae-head">
                            <span className="ag-ae-name">{sp.name}</span>
                            <span className="ag-ae-town"> · {sp.town}</span>
                          </div>
                          <span className="ag-ae-note">{sp.note}</span>
                          <a className="ag-ae-map" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sp.q)}`} target="_blank" rel="noopener">
                            {lang === 'es' ? 'Cómo llegar' : 'Directions'} <span aria-hidden="true">↗</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                    {r.breaks && r.breaks.length > 0 && (
                      <>
                        <p className="ag-ae-sublabel">{ARRIVAL_EATS[lang].breakLabel}</p>
                        <ul className="ag-ae-list ag-ae-list-breaks">
                          {r.breaks.map((sp, j) => (
                            <li key={j} className="ag-ae-item">
                              <div className="ag-ae-head">
                                <span className={`ag-ae-kind ag-ae-kind-${sp.kind}`}>{ARRIVAL_EATS[lang].kinds[sp.kind]}</span>
                                <span className="ag-ae-name">{sp.name}</span>
                                <span className="ag-ae-town"> · {sp.town}</span>
                              </div>
                              <span className="ag-ae-note">{sp.note}</span>
                              <a className="ag-ae-map" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sp.q)}`} target="_blank" rel="noopener">
                                {lang === 'es' ? 'Cómo llegar' : 'Directions'} <span aria-hidden="true">↗</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                ))}
              </div>
              {ARRIVAL_EATS[lang].closer && (
                <p className="ag-para ag-arrival-closer">{ARRIVAL_EATS[lang].closer}</p>
              )}
            </div>

            <h3 className="ag-h3">{s.checkin.modalitiesTitle}</h3>
            <div className="ag-checkin-modes">
              {s.checkin.modalities.map((m, i) => (
                <div key={i} className="ag-checkin-mode">
                  <span className="ag-checkin-mode-tag">{m.tag}</span>
                  <p className="ag-checkin-mode-body">{m.body}</p>
                  {i === 0 && aptInfo.selfCheckinVideo && (
                    <a className="ag-checkin-video" href={aptInfo.selfCheckinVideo} target="_blank" rel="noopener">
                      {lang === 'es' ? 'Ver el vídeo de la llegada autónoma, paso a paso →' : 'Watch the self check-in video, step by step →'}
                    </a>
                  )}
                </div>
              ))}
            </div>

            <h3 className="ag-h3">{s.checkin.garageTitle}</h3>
            <p className="ag-para">{s.checkin.garageIntro}</p>
            <div className="ag-checkin-garage">
              <span className="ag-checkin-garage-apt">{apt.name}</span>
              <span className="ag-checkin-garage-sep">·</span>
              <span className="ag-checkin-garage-label">{lang === 'es' ? 'Plaza' : 'Spot'}</span>
              <span className="ag-checkin-garage-num">{aptInfo.garageSpot || '–'}</span>
            </div>
            <p className="ag-para ag-para-note">{s.checkin.garageNote}</p>

          </section>
          )}
          </div>

          <div className="ag-part-group">
          {renderPart('wifi')}
          <section id="ag-wifi" className="ag-section ag-section-wifi">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.wifi.title}</h2>
            <p className="ag-para ag-para-lead">{s.wifi.intro}</p>
            <div className="ag-wifi-card">
              <div className="ag-wifi-row">
                <span className="ag-wifi-row-label">{s.wifi.ssidLabel}</span>
                <code className="ag-wifi-row-value">{s.wifi.ssidValue}</code>
              </div>
              <div className="ag-wifi-row">
                <span className="ag-wifi-row-label">{s.wifi.passLabel}</span>
                <code className="ag-wifi-row-value ag-wifi-row-pass">{s.wifi.passValue}</code>
              </div>
              <p className="ag-wifi-note">{s.wifi.note}</p>
            </div>
          </section>

          <section id="ag-limpieza" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.cleaning.title}</h2>
            <p className="ag-para">{s.cleaning.intro}</p>
            <p className="ag-note">{s.cleaning.note}</p>
            <h3 className="ag-h3">{lang === 'es' ? 'Recomendaciones' : 'Recommendations'}</h3>
            <ol className="ag-recs">
              {s.cleaning.recs.map((r, i) => <li key={i}>{r}</li>)}
            </ol>
          </section>

          {s.rules && (
            <section id="ag-normas" className="ag-section ag-section-rules">
              <span className="ag-section-num"/>
              <h2 className="ag-h2">{s.rules.title}</h2>
              <p className="ag-para">{s.rules.intro}</p>
              <ul className="ag-rules-grid">
                {s.rules.items.map((rule, i) => (
                  <li key={i} className="ag-rule">
                    <span className="ag-rule-icon" aria-hidden="true">{iconifyText(rule.icon, 18)}</span>
                    <div className="ag-rule-body">
                      <h4 className="ag-rule-title">{rule.t}</h4>
                      <p className="ag-rule-desc">{rule.d}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {s.pets && (
            <section id="ag-mascotas" className="ag-section ag-section-rules ag-section-pets">
              <span className="ag-section-num"/>
              <h2 className="ag-h2">{s.pets.title}</h2>
              <p className="ag-para">{s.pets.intro}</p>
              <ul className="ag-rules-grid">
                {s.pets.items.map((item, i) => (
                  <li key={i} className="ag-rule">
                    <span className="ag-rule-icon" aria-hidden="true">{iconifyText(item.icon, 18)}</span>
                    <div className="ag-rule-body">
                      <h4 className="ag-rule-title">{item.t}</h4>
                      <p className="ag-rule-desc">{item.d}</p>
                      {item.href && (
                        <a className="ag-rule-link" href={item.href} target="_blank" rel="noopener">
                          {lang === 'es' ? 'Ver web oficial →' : 'See official site →'}
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {a.rooms.map((room, idx) => (
            <section key={room.id} id={`ag-${room.id}`} className={`ag-section ag-room ag-room-${room.id}`}>
              <span className="ag-section-num"/>
              <h2 className="ag-h2">{room.title}</h2>
              <p className="ag-para ag-para-lead">{room.body}</p>
              <PhotoGrid photos={getRoomPhotos(room.id)} />
              {room.points && room.points.length > 0 && (
                <>
                  <h3 className="ag-h3">{lang === 'es' ? 'Leyenda del mapa' : 'Map legend'}</h3>
                  <ol className="ag-recs ag-urb-points">
                    {room.points.map((p, i) => <li key={i}>{p}</li>)}
                  </ol>
                </>
              )}
              <h3 className="ag-h3">{lang === 'es' ? 'Recomendaciones' : 'Recommendations'}</h3>
              <ol className="ag-recs">
                {room.recs.map((r, i) => <li key={i}>{r}</li>)}
              </ol>
            </section>
          ))}
          </div>

          <div className="ag-part-group">
          {renderPart('alrededores')}
          <section id="ag-alrededores" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.surroundings.title}</h2>
            <p className="ag-para">{s.surroundings.intro}</p>

            {s.surroundings.disclaimer && (
              <aside className="ag-disclaimer" role="note">
                <span className="ag-disclaimer-tag">{s.surroundings.disclaimer_title}</span>
                {Array.isArray(s.surroundings.disclaimer)
                  ? <ul className="ag-disclaimer-list">{s.surroundings.disclaimer.map((item, i) => <li key={i}>{item}</li>)}</ul>
                  : <p className="ag-disclaimer-body">{s.surroundings.disclaimer}</p>}
              </aside>
            )}

            <PlaceFinder lang={lang} />

            <GuideMap lang={lang} apt={apt} />

            <h3 className="ag-h3">{lang === 'es' ? 'Fuentes recomendadas' : 'Recommended sources'}</h3>
            <ol className="ag-recs">
              {s.surroundings.sources.map((r, i) => <li key={i}>{r}</li>)}
            </ol>

            {/* Bloque de sitios web turísticos · agrupados por zona */}
            {s.surroundings.sites && (
              <div className="ag-sites">
                <h3 className="ag-h3">{s.surroundings.sites.title}</h3>
                <div className="ag-sites-grid">
                  {s.surroundings.sites.groups.map((g, gi) => (
                    <div key={gi} className="ag-sites-group">
                      <h4 className="ag-sites-group-title">{g.title}</h4>
                      <ul className="ag-sites-list">
                        {g.links.map((l, li) => (
                          <li key={li}>
                            <a href={l.url} target="_blank" rel="noopener noreferrer">
                              <span className="ag-sites-arrow" aria-hidden="true">↗</span>
                              {l.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="ag-when">
              <h3 className="ag-h3">{lang === 'es' ? 'Cuándo venir y qué llevar' : 'When to come and what to pack'}</h3>
              <p className="ag-para">
                {lang === 'es'
                  ? 'El Levante almeriense presume del clima más seco y soleado de Europa: unas 3.000 horas de sol al año y muy poca lluvia. Eso sí, en la costa (Vera Playa) el calor del verano es húmedo por la cercanía del mar, no el calor seco del interior. Los inviernos son suaves (rara vez baja de 10 °C de día). El mar está agradable para bañarse de junio a octubre.'
                  : 'The Almería Levante boasts the driest, sunniest climate in Europe: around 3,000 hours of sun a year and very little rain. That said, right on the coast (Vera Playa) summer heat is humid, being so close to the sea, not the dry heat you get inland. Winters are mild (it rarely drops below 10 °C during the day). The sea is pleasant for swimming from June to October.'}
              </p>
              <p className="ag-para">
                {lang === 'es'
                  ? 'Cada época tiene lo suyo. Julio y agosto son temporada alta, con playas llenas y mucho ambiente; mayo, junio, septiembre y octubre dan el mejor equilibrio de calor, mar templado y tranquilidad; de noviembre a abril es ideal para estancias largas, senderismo y pueblos sin colas.'
                  : 'Each season has its charm. July and August are high season, with busy beaches and a lively buzz; May, June, September and October give the best balance of warmth, mild sea and calm; November to April is ideal for long stays, hiking and villages with no queues.'}
              </p>
              <p className="ag-para">
                {lang === 'es'
                  ? 'Lleva siempre protección solar, gorra y agua, aquí el sol aprieta incluso en primavera. Para las calas de difícil acceso, calzado cómodo y escarpines. En las noches de costa entra brisa, así que una capa ligera viene bien hasta en verano. Si vienes en invierno, ropa de entretiempo y algo de abrigo para la tarde.'
                  : 'Always bring sun protection, a cap and water, the sun is strong here even in spring. For the hard-access coves, comfortable shoes and water shoes. Coastal evenings get a breeze, so a light layer is welcome even in summer. If you come in winter, bring mid-season clothing and something warmer for the evening.'}
              </p>
            </div>
          </section>

          {/* Lugares de interés · atlas estructurado por sub-categorías.
              Cada entrada es una línea con cómo llegar + distancia + link
              externo + (cuando aplica) anchor a otra parte de la guía
              donde el lugar se describe en detalle o forma parte de un
              itinerario. La idea: ÍNDICE rápido, no contenido duplicado. */}
          <section id="ag-lugares" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Lugares de interés' : 'Places of interest'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Estos son los imprescindibles del Levante almeriense y la Región de Murcia, organizados por tipo y ordenados de más cerca a más lejos desde Hestía.'
                : 'The must-sees of the Almería Levante and Murcia Region, sorted by type and ordered from nearest to furthest from Hestía.'}
            </p>
            <PlacesOfInterestAtlas lang={lang} />
          </section>

          {/* Supermercados */}
          <section id="ag-supermercados" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Supermercados' : 'Supermarkets'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Los supermercados más cercanos a Hestía, de menor a mayor distancia.'
                : 'The nearest supermarkets to Hestía, from closest to furthest.'}
            </p>
            {SECTION_CATS.supermercados.map(catId => {
              const cat = CATEGORIES.find(c => c.id === catId);
              if (!cat) return null;
              const inCat = PLACES.filter(p => p.cat === catId);
              if (!inCat.length) return null;
              return <CatGroup key={catId} cat={cat} places={inCat} lang={lang} />;
            })}
          </section>

          {/* Sabores · comer y beber */}
          <section id="ag-sabores" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Sabores' : 'Tastes'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Restaurantes, bares y lugares para comprar. Nuestras recomendaciones, lo que pediríamos en cada sitio y dónde ir cuando apriete el hambre.'
                : 'Restaurants, bars and places to shop. Our recommendations, what we would order at each spot and where to go when hunger strikes.'}
            </p>

            <DishesGuide lang={lang} />
            <TapasRoutes lang={lang} />

            {SECTION_CATS.sabores.map(catId => {
              const cat = CATEGORIES.find(c => c.id === catId);
              if (!cat) return null;
              const inCat = PLACES.filter(p => p.cat === catId);
              if (!inCat.length) return null;
              return <CatGroup key={catId} cat={cat} places={inCat} lang={lang} />;
            })}
          </section>

          {/* Pueblos y cultura */}
          <section id="ag-pueblos" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Pueblos y cultura' : 'Towns & culture'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Pueblos blancos, castillos, yacimientos y festivales. Cada lugar con sus atractivos principales, recomendaciones y las fiestas con las que merece la pena coincidir.'
                : 'White villages, castles, archaeological sites and festivals. Each place with its highlights, recommendations and festivals worth timing your visit with.'}
            </p>

            <EventsCalendar lang={lang} />

            {SECTION_CATS.pueblos.map(catId => {
              const cat = CATEGORIES.find(c => c.id === catId);
              if (!cat) return null;
              const inCat = PLACES.filter(p => p.cat === catId);
              if (!inCat.length) return null;
              return <CatGroup key={catId} cat={cat} places={inCat} lang={lang} />;
            })}
          </section>

          {/* Mar y playas */}
          <section id="ag-mar-playas" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Mar y playas' : 'Sea & beaches'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Nuestra selección de playas y calas, desde las más accesibles a las más vírgenes que exigen caminar un rato. Servicios, acceso y la mejor hora para ir en cada época del año.'
                : 'Our pick of beaches and coves, from the easily accessible to the wild ones that require a walk. Services, access and the best hour to visit in each season.'}
            </p>
            <Top5BeachesBand places={PLACES} lang={lang} />
            {SECTION_CATS['mar-playas'].map(catId => {
              const cat = CATEGORIES.find(c => c.id === catId);
              if (!cat) return null;
              const inCat = PLACES.filter(p => p.cat === catId);
              if (!inCat.length) return null;
              return <CatGroup key={catId} cat={cat} places={inCat} lang={lang} />;
            })}
          </section>

          {/* Planes y excursiones */}
          <section id="ag-planes" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Planes y excursiones' : 'Things to do'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Visitas únicas, agua y costa, aventura, senderismo, ocio familiar y enoturismo. Todo lo que merece la pena hacer en la zona, clasificado por tipo.'
                : 'Unique visits, water & coast, adventure, hiking, family leisure and wine tourism. Everything worth doing in the area, sorted by type.'}
            </p>
            {SECTION_CATS.planes.map(catId => {
              const cat = CATEGORIES.find(c => c.id === catId);
              if (!cat) return null;
              const inCat = PLACES.filter(p => p.cat === catId);
              if (!inCat.length) return null;
              return <CatGroup key={catId} cat={cat} places={inCat} lang={lang} />;
            })}
            <DayPlans lang={lang} />

            <div className="ag-rainy">
              <h3 className="ag-h3">{lang === 'es' ? 'Plan B si llueve' : 'Plan B if it rains'}</h3>
              <p className="ag-para">
                {lang === 'es'
                  ? 'Llueve pocos días al año, pero si te toca uno, hay planes a cubierto que merecen la pena:'
                  : 'It rains few days a year, but if one catches you, there are indoor plans worth your while:'}
              </p>
              <ul className="ag-recs">
                <li>{lang === 'es'
                  ? 'Cuevas de Sorbas: galerías de yeso bajo tierra, temperatura constante y visita guiada (a 40 min).'
                  : 'Sorbas Caves: underground gypsum galleries, constant temperature and a guided tour (40 min away).'}</li>
                <li>{lang === 'es'
                  ? 'Museos de Almería capital: el Museo de Almería (culturas de Los Millares y El Argar) y el Museo de la Guitarra (a 45 min).'
                  : 'Museums in Almería city: the Museum of Almería (Los Millares and El Argar cultures) and the Guitar Museum (45 min away).'}</li>
                <li>{lang === 'es'
                  ? 'Alcazaba de Almería: aunque es al aire libre, sus salas y la visita dan para un buen rato resguardado.'
                  : 'Alcazaba of Almería: although open-air, its halls and the visit give you a good while under cover.'}</li>
                <li>{lang === 'es'
                  ? 'Una comida larga: reserva uno de los restaurantes de la sección Sabores, incluido algún Guía Michelin, y alarga la sobremesa.'
                  : 'A long lunch: book one of the restaurants in the Tastes section, a Michelin Guide pick included, and stretch out the afternoon.'}</li>
                <li>{lang === 'es'
                  ? 'Spa o balneario: Vera Playa tiene centros de spa para una tarde de relax bajo techo.'
                  : 'Spa or wellness centre: Vera Playa has spas for a relaxing afternoon indoors.'}</li>
                <li>{lang === 'es'
                  ? 'Compras a cubierto: centros comerciales de Almería capital si toca reponer.'
                  : 'Indoor shopping: the shopping centres in Almería city if you need to restock.'}</li>
              </ul>
            </div>
          </section>
          </div>

          {/* Mercados y compras */}
          <div className="ag-part-group">
          {renderPart('mercados')}
          <section id="ag-mercados" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Mercados y compras' : 'Markets & shops'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'El calendario semanal de mercadillos de la zona y dónde llevarte un buen recuerdo: cerámica de Níjar, jarapas, aceite local.'
                : 'Weekly street markets in the area and where to pick up a good souvenir: Níjar ceramics, traditional rugs, local olive oil.'}
            </p>
            {SECTION_CATS.mercados.map(catId => {
              const cat = CATEGORIES.find(c => c.id === catId);
              if (!cat) return null;
              const inCat = PLACES.filter(p => p.cat === catId);
              if (!inCat.length) return null;
              return <CatGroup key={catId} cat={cat} places={inCat} lang={lang} />;
            })}
          </section>

          {/* Salud y servicios · centros de salud, vets, fisio, farmacias */}
          <section id="ag-salud" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Salud y servicios' : 'Health & services'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Servicios para tenerlo todo a mano: centros de salud, veterinarios (incluyendo 24 h), guarderías y residencias para mascotas, tiendas de animales, farmacias y fisioterapeutas. Y para el día a día de una estancia larga, dónde teletrabajar, lavanderías y dónde sacar efectivo. El mejor sitio para trabajar suele ser tu propio Hestía, con WiFi de fibra; aquí van alternativas para cuando quieras cambiar de aires.'
                : 'Everything within reach: health centres, vets (including 24 h), pet boarding and daycare, pet shops, pharmacies and physiotherapy clinics. And for the day-to-day of a longer stay, where to work remotely, laundries and where to get cash. The best place to work is usually your own Hestía, with fibre WiFi; here are alternatives for when you fancy a change of scene.'}
            </p>

            <h3 className="ag-h3">{lang === 'es' ? 'Primeros auxilios básicos' : 'Basic first aid'}</h3>
            <p className="ag-para">
              {lang === 'es'
                ? 'Nada de esto sustituye a un médico: es para reaccionar bien en los primeros minutos ante los percances más típicos de playa y verano. Si tienes dudas de verdad, mejor llamar al 112 y que lo valore alguien.'
                : 'None of this replaces a doctor: it is here to help you react well in the first few minutes with the most typical beach and summer mishaps. If you have real doubts, better to call 112 and let someone assess it.'}
            </p>
            <div className="ag-emerg-grid">
              {EMERGENCY_CARDS.map(card => {
                const t = card[lang];
                return (
                  <div className="ag-emerg-card" key={card.id}>
                    <span className="ag-emerg-icon" aria-hidden="true"><HiIcon name={card.icon} size={20} /></span>
                    <h4 className="ag-emerg-title">{t.title}</h4>
                    <ul className="ag-emerg-steps">
                      {t.steps.map((step, i) => <li key={i}>{step}</li>)}
                    </ul>
                    <p className="ag-emerg-escalate">
                      <HiIcon name="alert" size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                      {t.escalate}
                    </p>
                  </div>
                );
              })}
            </div>

            {SECTION_CATS.salud.map(catId => {
              const cat = CATEGORIES.find(c => c.id === catId);
              if (!cat) return null;
              const inCat = PLACES.filter(p => p.cat === catId);
              if (!inCat.length) return null;
              return <CatGroup key={catId} cat={cat} places={inCat} lang={lang} />;
            })}
          </section>

          {/* Movilidad · gasolineras y carga eléctrica */}
          <section id="ag-movilidad" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Gasolineras y carga eléctrica' : 'Fuel & EV charging'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Estaciones de servicio y puntos de carga para coche eléctrico en Vera Playa y alrededores. Cada lugar incluye distancia desde tu Hestía, horario habitual y enlace directo a Google Maps para llegar.'
                : 'Petrol stations and EV charging points in Vera Playa and surroundings. Each spot includes distance from your Hestía, typical opening hours and a direct Google Maps link.'}
            </p>
            <p className="ag-para">
              {lang === 'es'
                ? 'Los horarios son orientativos (verificados en mayo 2026 mediante Repsol, Cepsa, Plenoil y Electromaps). El enlace de Google Maps siempre lleva al lugar correcto aunque cambie la información.'
                : 'Hours are approximate (verified in May 2026 via Repsol, Cepsa, Plenoil and Electromaps). The Google Maps link always reaches the correct location even if details change.'}
            </p>
            {SECTION_CATS.movilidad.map(catId => {
              const cat = CATEGORIES.find(c => c.id === catId);
              if (!cat) return null;
              const inCat = PLACES.filter(p => p.cat === catId);
              if (!inCat.length) return null;
              return <CatGroup key={catId} cat={cat} places={inCat} lang={lang} />;
            })}
          </section>

          <section id="ag-telefonos" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.phones.title}</h2>
            <table className="ag-phones-table">
              <tbody>
                {s.phones.list.map(item => (
                  <tr key={item.label}>
                    <th scope="row">{item.label}</th>
                    <td>{item.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section id="ag-descuentos" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{lang === 'es' ? 'Recomendados con descuento' : 'Recommended, with a discount'}</h2>
            <p className="ag-para">
              {lang === 'es'
                ? 'Proveedores locales que aplican un descuento a quien se aloja en Hestía. Basta con avisar de que vienes de nuestra parte o enseñar tu reserva al llegar. Es una iniciativa que acabamos de empezar, así que de momento hay pocos, pero iremos sumando más con el tiempo.'
                : 'Local providers who give a discount to Hestía guests. Just mention you are staying with us, or show your booking on arrival. This is a new initiative we just started, so there are only a few for now, but we will keep adding more over time.'}
            </p>
            <GuestDiscounts lang={lang} />
          </section>
          </div>

          <div className="ag-part-group">
          {renderPart('feedback')}
          <section id="ag-feedback" className="ag-section">
            <span className="ag-section-num"/>
            <h2 className="ag-h2">{s.feedback.title}</h2>
            <GuideAntesDeSalir apt={apt} lang={lang} />

            <h3 className="ag-h3">{s.feedback.checkoutTitle}</h3>
            <p className="ag-para">{s.feedback.checkoutBody}</p>

            {s.feedback.garbageBody && (
              <>
                <h3 className="ag-h3">{s.feedback.garbageTitle}</h3>
                <div className="ag-checkin-garbage">
                  <p className="ag-para">{s.feedback.garbageBody}</p>
                </div>
              </>
            )}

            <h3 className="ag-h3">{s.feedback.careTitle}</h3>
            <p className="ag-para">{s.feedback.careBody}</p>

            <h3 className="ag-h3">{s.feedback.subtitle}</h3>
            {s.feedback.paras.map((p, i) => <p key={i} className="ag-para">{p}</p>)}
          </section>
          </div>

          <div className="ag-content-end no-print">
            <button className="ag-back" onClick={onClose}>
              <span aria-hidden="true">←</span>
              <span>{lang === 'es' ? 'Volver a Hestía' : 'Back to Hestía'}</span>
            </button>
          </div>

        </div>
      </div>
    </article>
  );
};

// ================================================================
// AptGuideGate, botón "Solo para huéspedes" + modal con PIN
// Cuando se desbloquea, llama onUnlock() para que el padre
// reemplace la página por <AptGuideView/>.
// ================================================================
const AptGuideGate = ({ apt, lang, onUnlock }) => {
  const expected = APT_GUIDE_PIN[apt.id];
  const [open, setOpen] = React.useState(false);
  const [pin, setPin] = React.useState('');
  const [status, setStatus] = React.useState('idle');
  const dialogRef = React.useRef(null);
  const inputRef = React.useRef(null);

  React.useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 50);
    }
    if (open) {
      const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [open]);

  // Permite abrir el modal desde otros sitios (ej. sidebar de escritorio)
  // disparando window.dispatchEvent(new Event('hestia:open-guide-pin')).
  React.useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('hestia:open-guide-pin', onOpen);
    return () => window.removeEventListener('hestia:open-guide-pin', onOpen);
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const entered0 = ((inputRef.current && inputRef.current.value) || pin).trim().toUpperCase();
    const { entered, ok } = window.submitGuidePin
      ? await window.submitGuidePin(inputRef, pin, apt.id)
      : { entered: entered0, ok: window.validateGuidePin ? await window.validateGuidePin(apt.id, entered0) : (entered0 === expected) };
    if (entered !== pin) setPin(entered);
    if (ok) {
      setStatus('success');
      // Delay matches the modal's .is-success exit animation (scale + blur out)
      // and lets the apartment-page crossfade kick in cleanly afterwards.
      setTimeout(() => { onUnlock(); setOpen(false); }, 360);
    } else {
      setStatus('error');
      if (inputRef.current) inputRef.current.focus();
    }
  };

  const t = lang === 'es' ? {
    cta: 'Solo para huéspedes',
    title: `Guía completa de ${apt.es.name}`,
    desc: 'Introduce el PIN que recibiste con tu reserva para acceder a la guía web (rooms, recomendaciones, teléfonos útiles) y descargarla en PDF.',
    placeholder: 'PIN de tu reserva',
    submit: 'Acceder a la guía',
    helper: 'Encontrarás el PIN en tu confirmación de reserva.',
    error: 'PIN incorrecto. Revisa tu confirmación de reserva.',
    success: 'PIN correcto. Abriendo la guía…',
    cancel: 'Cancelar',
  } : {
    cta: 'Guests only',
    title: `Full ${apt.en.name} guide`,
    desc: 'Enter the PIN from your booking to access the web guide (rooms, recommendations, useful phone numbers) and download it as a PDF.',
    placeholder: 'Booking PIN',
    submit: 'Open guide',
    helper: 'You will find the PIN in your booking confirmation.',
    error: 'Wrong PIN. Check your booking confirmation.',
    success: 'PIN accepted. Opening the guide…',
    cancel: 'Cancel',
  };

  return (
    <>
      <section id="guide" className="apt-guide-gate" style={{ '--apt-accent': apt.accent }}>
        <div className="apt-guide-gate-inner">
          <span className="apt-guide-gate-eyebrow">{lang === 'es' ? 'Guía del huésped' : 'Guest guide'}</span>
          <h2 className="apt-guide-gate-title">
            {lang === 'es'
              ? <>La guía completa de <em>{apt.es.name}</em></>
              : <>The complete <em>{apt.en.name}</em> guide</>}
          </h2>
          <p className="apt-guide-gate-desc">
            {lang === 'es'
              ? <>No es un folleto: es la <strong>superguía que nos habría gustado encontrar a nosotros</strong> cuando llegamos por primera vez a Vera. Veinticuatro capítulos con todo lo que necesitas para vivir tu estancia, desde si Vera Playa encaja con lo que buscas hasta los rincones que solo conocen los vecinos del Levante almeriense.</>
              : <>This isn&apos;t a leaflet: it&apos;s the <strong>super-guide we wish we&apos;d had ourselves</strong> the first time we arrived in Vera. Twenty-four chapters with everything you need for your stay, from whether Vera Playa fits what you are after to the corners only locals from the Levante know.</>}
          </p>

          <ul className="apt-guide-gate-stats">
            <li>{lang === 'es' ? <><strong>24 capítulos</strong> sobre tu Hestía y el entorno</> : <><strong>24 chapters</strong> on your Hestía and the area</>}</li>
            <li>{lang === 'es' ? <><strong>Más de 230 recomendaciones</strong>: restaurantes, playas, bares, bodegas, mercados, pescaderías…</> : <><strong>More than 230 recommendations</strong>: restaurants, beaches, bars, wineries, markets, fishmongers…</>}</li>
            <li>{lang === 'es' ? <><strong>48 planes de día completo</strong> con horarios, rutas y reservas</> : <><strong>48 full-day itineraries</strong> with timing, routes and bookings</>}</li>
            <li>{lang === 'es' ? <><strong>Calendario anual</strong> de fiestas patronales y eventos</> : <><strong>Annual calendar</strong> of festivals and local events</>}</li>
            <li>{lang === 'es' ? <><strong>Servicios a mano</strong>: centros de salud, veterinarios 24 h, farmacias, fisioterapeutas, guarderías y tiendas para mascotas, coworking, lavanderías y cajeros…</> : <><strong>Everything within reach</strong>: health centres, 24 h vets, pharmacies, physio clinics, pet boarding & shops, coworking, laundries & ATMs…</>}</li>
            <li>{lang === 'es' ? <><strong>Teléfonos útiles</strong> y nuestro contacto directo antes, durante y después de tu estancia</> : <><strong>Useful phones</strong> and our direct line before, during and after your stay</>}</li>
          </ul>

          <p className="apt-guide-gate-foot">
            {lang === 'es'
              ? <>Web interactiva + PDF descargable de 40 páginas. Reservada para huéspedes con PIN.</>
              : <>Interactive web + 40-page downloadable PDF. Reserved for guests with a PIN.</>}
          </p>

          <button className="apt-guide-gate-btn" onClick={() => setOpen(true)}>
            <span>{t.cta}</span>
            <span className="apt-guide-gate-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      {open && (
        <div className="ag-modal-backdrop" onClick={() => setOpen(false)}>
          <div
            className={`ag-modal${status === 'error' ? ' is-error' : ''}${status === 'success' ? ' is-success' : ''}`}
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ag-modal-title"
            onClick={e => e.stopPropagation()}
            style={{ '--apt-accent': apt.accent }}
          >
            <button className="ag-modal-close" onClick={() => setOpen(false)} aria-label={t.cancel}>×</button>
            <h3 id="ag-modal-title" className="ag-modal-title">{t.title}</h3>
            <p className="ag-modal-desc">{t.desc}</p>
            <form onSubmit={submit} noValidate>
              <label htmlFor="ag-pin" className="ag-modal-label">{t.placeholder}</label>
              <input
                ref={inputRef}
                id="ag-pin"
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                data-1p-ignore="true"
                data-lpignore="true"
                maxLength={12}
                className="ag-modal-input"
                placeholder={`${(APT_GUIDE_PIN[apt.id] || 'HVX0000').slice(0, 3)}0000`}
                value={pin}
                onChange={e => { setPin(e.target.value); if (status !== 'idle') setStatus('idle'); }}
                aria-invalid={status === 'error'}
              />
              <p className="ag-modal-msg" role="status">
                {status === 'error'   ? t.error   :
                 status === 'success' ? t.success :
                 t.helper}
              </p>
              <div className="ag-modal-actions">
                <button type="button" className="ag-modal-cancel" onClick={() => setOpen(false)}>{t.cancel}</button>
                <button type="submit" className="ag-modal-submit">{t.submit}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

Object.assign(window, { AptGuideGate, AptGuideView });
