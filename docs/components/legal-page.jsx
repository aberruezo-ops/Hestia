// ================================================================
// HESTÍA, Páginas legales: Cookies + Privacidad + Normas
// Selecciona cuál renderizar con window.__LEGAL__ ('cookies' | 'privacidad' | 'normas')
// ================================================================

const LEGAL_COPY = {
  normas: {
    es: { title: 'Normas de Hestía', eyebrow: 'Hestía · Normas de la casa' },
    en: { title: 'Hestía House Rules', eyebrow: 'Hestía · House rules' },
  },
  letrero: {
    es: { title: 'Letrero de bienvenida', eyebrow: 'Hestía · Letrero de bienvenida' },
    en: { title: 'Welcome sign', eyebrow: 'Hestía · Welcome sign' },
  },
  cookies: {
    es: {
      title: 'Política de Cookies',
      eyebrow: 'Legal · Cookies',
      sections: [
        {
          h: '¿Qué son las cookies?',
          p: 'Las cookies son pequeños archivos de texto que los sitios web colocan en tu dispositivo cuando los visitas. Nos ayudan a que el sitio funcione correctamente y a recordar tus preferencias.',
        },
        {
          h: 'Cookies que utilizamos',
          items: [
            { name: 'hestia-lang', type: 'Preferencia · Técnica', duration: 'Permanente', desc: 'Recuerda el idioma que elegiste (ES/EN). Necesaria para mostrar el contenido en tu idioma.' },
            { name: 'hestia-cookies', type: 'Consentimiento · Técnica', duration: 'Permanente', desc: 'Guarda tu elección sobre esta política de cookies.' },
            { name: 'Cloudflare Analytics (beacon.min.js)', type: 'Analítica', duration: 'Sin cookie propia', desc: 'Script de medición de visitas de forma agregada y anónima. Solo se carga si aceptas las cookies analíticas. No recoge IPs ni datos personales identificables.' },
          ],
        },
        {
          h: 'Scripts de terceros',
          p: 'Este sitio no usa Google Analytics, píxeles publicitarios ni cookies de seguimiento de terceros. Sí utilizamos Cloudflare Web Analytics (cloudflare.com): un servicio de analítica que no identifica usuarios individuales ni usa cookies de seguimiento. El script solo se carga si aceptas las cookies analíticas. Si eliges "Solo esenciales", no se ejecuta ningún script de analítica.',
        },
        {
          h: 'Cómo gestionar las cookies',
          p: 'Puedes eliminar o bloquear las cookies desde la configuración de tu navegador. Si eliminas "hestia-lang", la web volverá al idioma por defecto. Si eliminas "hestia-cookies", verás de nuevo el aviso de cookies.',
        },
        {
          h: 'Más información',
          p: 'Para cualquier consulta sobre nuestra política de cookies escríbenos a info@hestiayourhome.com.',
        },
      ],
    },
    en: {
      title: 'Cookie Policy',
      eyebrow: 'Legal · Cookies',
      sections: [
        {
          h: 'What are cookies?',
          p: 'Cookies are small text files that websites place on your device when you visit them. They help the site work correctly and remember your preferences.',
        },
        {
          h: 'Cookies we use',
          items: [
            { name: 'hestia-lang', type: 'Preference · Technical', duration: 'Permanent', desc: 'Remembers the language you chose (ES/EN). Required to display content in your language.' },
            { name: 'hestia-cookies', type: 'Consent · Technical', duration: 'Permanent', desc: 'Stores your choice about this cookie policy.' },
            { name: 'Cloudflare Analytics (beacon.min.js)', type: 'Analytics', duration: 'No cookie', desc: 'Aggregated and anonymous visit measurement script. Only loads if you accept analytics cookies. Does not collect IPs or personally identifiable data.' },
          ],
        },
        {
          h: 'Third-party scripts',
          p: 'This site does not use Google Analytics, advertising pixels or third-party tracking cookies. We do use Cloudflare Web Analytics (cloudflare.com): an analytics service that does not identify individual users or use tracking cookies. The script only loads if you accept analytics cookies. If you choose "Only essential", no analytics script runs.',
        },
        {
          h: 'How to manage cookies',
          p: 'You can delete or block cookies from your browser settings. If you delete "hestia-lang", the site will revert to the default language. If you delete "hestia-cookies", the cookie notice will appear again.',
        },
        {
          h: 'More information',
          p: 'For any questions about our cookie policy write to us at info@hestiayourhome.com.',
        },
      ],
    },
  },
  privacidad: {
    es: {
      title: 'Política de Privacidad',
      eyebrow: 'Legal · Privacidad',
      sections: [
        {
          h: 'Responsable del tratamiento',
          p: 'Alex Berruezo y Francisco Moral, propietarios de Hestía Your Home. Dirección: Calle Islas Canarias 7, 04621 Vera Playa, Almería. Email: info@hestiayourhome.com.',
        },
        {
          h: 'Datos que recogemos',
          p: 'Recogemos los datos que tú nos proporcionas voluntariamente a través del formulario de reservas, el formulario de opiniones y la comunicación directa por WhatsApp, teléfono o correo electrónico: nombre, apellidos, teléfono y correo. Si reservas con nosotros, guardamos además los datos del contrato (documento de identidad y dirección) y los de las personas que se alojan, que la normativa de registro de viajeros nos obliga a recoger y comunicar.',
        },
        {
          h: 'Finalidad y base legal',
          p: 'Usamos tus datos para estas finalidades:',
          ul: [
            'Responder a tu consulta y gestionar tu reserva. Base legal: la aplicación de medidas precontractuales y la ejecución del contrato de arrendamiento (art. 6.1.b RGPD).',
            'Cumplir obligaciones legales, como el registro de viajeros y las obligaciones fiscales del alquiler turístico (art. 6.1.c RGPD).',
            'Publicar tu opinión, previa revisión. Base legal: tu consentimiento (art. 6.1.a RGPD).',
            'Enviarte información sobre nuestros apartamentos si ya te has alojado con nosotros. Si has reservado directamente con Hestía, podremos escribirte por correo electrónico o WhatsApp con información y ofertas de alojamientos parecidos al que contrataste. Base legal: nuestro interés legítimo en mantener la relación con nuestros clientes (art. 6.1.f RGPD) y el artículo 21.2 de la Ley 34/2002 (LSSI). En cada mensaje encontrarás una forma sencilla y gratuita de darte de baja, y puedes oponerte en cualquier momento escribiendo a info@hestiayourhome.com.',
            'Enviarte novedades si nos lo pides. Si nos indicas que quieres recibirlas (por ejemplo, marcando la casilla de un formulario), te escribiremos con novedades y ofertas. Base legal: tu consentimiento (art. 6.1.a RGPD), que puedes retirar cuando quieras sin que afecte a lo anterior.',
          ],
        },
        {
          h: 'Datos de plataformas de reservas',
          p: 'No usamos para publicidad los datos de huéspedes que nos llegan a través de plataformas de reservas (Airbnb, Booking y similares), salvo que nos lo autoricen. No vendemos ni cedemos tus datos a terceros para sus propios fines.',
        },
        {
          h: 'Encargados del tratamiento',
          p: 'Para prestar el servicio nos apoyamos en estos proveedores:',
          ul: [
            'Web3Forms (Singular Bits LLC): recibe y reenvía los mensajes de los formularios a nuestro correo sin almacenarlos de forma permanente.',
            'Brevo (Brevo SAS, Francia): envío de correos electrónicos informativos. Brevo puede registrar si abres el mensaje o haces clic en un enlace.',
            'Google (Gmail): buzón de correo de Hestía.',
            'Cloudflare: reenvío del correo del dominio y analíticas del sitio sin recoger IPs ni datos personales identificables.',
            'WhatsApp (Meta Platforms Ireland Limited): comunicaciones por WhatsApp.',
          ],
        },
        {
          h: 'Transferencias internacionales',
          p: 'Algunos de estos proveedores pueden tratar datos fuera del Espacio Económico Europeo, con las garantías que exige el RGPD (art. 46).',
        },
        {
          h: 'Conservación',
          p: 'Conservamos los datos el tiempo necesario para gestionar la relación contigo y cumplir las obligaciones fiscales y de registro, hasta 5 años. Los datos que usamos para información comercial los conservamos hasta que te des de baja o te opongas y, como máximo, 3 años desde tu última estancia.',
        },
        {
          h: 'Tus derechos',
          p: 'Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a info@hestiayourhome.com. No tomamos decisiones automatizadas sobre tu persona. También puedes presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).',
        },
      ],
    },
    en: {
      title: 'Privacy Policy',
      eyebrow: 'Legal · Privacy',
      sections: [
        {
          h: 'Data controller',
          p: 'Alex Berruezo and Francisco Moral, owners of Hestía Your Home. Address: Calle Islas Canarias 7, 04621 Vera Playa, Almería, Spain. Email: info@hestiayourhome.com.',
        },
        {
          h: 'Data we collect',
          p: 'We collect the data you give us voluntarily through the booking form, the review form and direct communication by WhatsApp, phone or email: first name, surname, phone number and email. If you book with us, we also keep the contract details (ID document and address) and the details of the people staying, which traveller-registration rules require us to collect and report.',
        },
        {
          h: 'Purpose and legal basis',
          p: 'We use your data for the following purposes:',
          ul: [
            'Answering your enquiry and managing your booking. Legal basis: pre-contractual measures and performance of the rental contract (Art. 6.1.b GDPR).',
            'Complying with legal obligations, such as traveller registration and the tax obligations of holiday rentals (Art. 6.1.c GDPR).',
            'Publishing your review, after checking it. Legal basis: your consent (Art. 6.1.a GDPR).',
            'Sending you information about our apartments if you have already stayed with us. If you booked directly with Hestía, we may contact you by email or WhatsApp with information and offers for accommodation similar to the one you booked. Legal basis: our legitimate interest in keeping in touch with our customers (Art. 6.1.f GDPR) and article 21.2 of Spanish Law 34/2002 (LSSI). Every message includes a simple, free way to unsubscribe, and you can object at any time by writing to info@hestiayourhome.com.',
            'Sending you news if you ask us to. If you tell us you want to receive it (for example, by ticking the box in a form), we will write to you with news and offers. Legal basis: your consent (Art. 6.1.a GDPR), which you can withdraw at any time without affecting what came before.',
          ],
        },
        {
          h: 'Data from booking platforms',
          p: 'We do not use for advertising the details of guests who reach us through booking platforms (Airbnb, Booking and similar), unless they authorise it. We do not sell or share your data with third parties for their own purposes.',
        },
        {
          h: 'Data processors',
          p: 'To provide the service we rely on these providers:',
          ul: [
            'Web3Forms (Singular Bits LLC): receives and forwards form messages to our email without storing them permanently.',
            'Brevo (Brevo SAS, France): sending of informational emails. Brevo may record whether you open a message or click a link.',
            'Google (Gmail): Hestía\'s mailbox.',
            'Cloudflare: email forwarding for the domain and site analytics that do not collect IP addresses or identifiable personal data.',
            'WhatsApp (Meta Platforms Ireland Limited): WhatsApp communications.',
          ],
        },
        {
          h: 'International transfers',
          p: 'Some of these providers may process data outside the European Economic Area, with the safeguards required by the GDPR (Art. 46).',
        },
        {
          h: 'Retention',
          p: 'We keep the data for as long as needed to manage our relationship with you and to meet tax and registration obligations, up to 5 years. The data we use for commercial information is kept until you unsubscribe or object and, at most, 3 years after your last stay.',
        },
        {
          h: 'Your rights',
          p: 'You can exercise your rights of access, rectification, erasure, objection, restriction and portability by writing to info@hestiayourhome.com. We do not make automated decisions about you. You may also lodge a complaint with the Spanish Data Protection Agency (www.aepd.es).',
        },
      ],
    },
  },
};

const LegalHero = ({ copy }) => (
  <section className="page-hero legal-hero">
    <div className="stars"/>
    <div className="page-hero-content">
      <div className="eyebrow">{copy.eyebrow}</div>
      <h1 style={{ fontSize: 'clamp(40px, 5vw, 72px)' }}>{copy.title}</h1>
    </div>
  </section>
);

const CookieTable = ({ items, lang }) => (
  <div className="legal-cookie-table-wrap">
    <table className="legal-cookie-table">
      <thead>
        <tr>
          <th scope="col">{lang === 'es' ? 'Nombre' : 'Name'}</th>
          <th scope="col">{lang === 'es' ? 'Tipo' : 'Type'}</th>
          <th scope="col">{lang === 'es' ? 'Duración' : 'Duration'}</th>
          <th scope="col">{lang === 'es' ? 'Descripción' : 'Description'}</th>
        </tr>
      </thead>
      <tbody>
        {items.map((it, i) => (
          <tr key={i}>
            <th scope="row" className="cookie-name">{it.name}</th>
            <td>{it.type}</td>
            <td>{it.duration}</td>
            <td>{it.desc}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const LegalContent = ({ copy, lang }) => (
  <section className="legal-content section-cream">
    <div className="container">
      <div className="legal-body">
        {copy.sections.map((s, i) => (
          <div key={i} className="legal-section">
            <h3>{s.h}</h3>
            {s.p && <p>{s.p}</p>}
            {s.ul && <ul className="legal-ul">{s.ul.map((t, j) => <li key={j}>{t}</li>)}</ul>}
            {s.items && <CookieTable items={s.items} lang={lang}/>}
          </div>
        ))}
        {/* Solo en /cookies.html: botón para revocar/revisar el consentimiento */}
        {window.__LEGAL__ === 'cookies' && (
          <div className="legal-footer-note" style={{ marginBottom: 8 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.dispatchEvent(new Event('hestia:cookies-reopen'))}
            >
              {lang === 'es' ? 'Revisar mi consentimiento de cookies' : 'Review my cookie consent'}
            </button>
            <p style={{ opacity: 0.6, fontSize: 13, marginTop: 12 }}>
              {lang === 'es'
                ? 'Vuelve a mostrar el banner para que puedas cambiar tu elección.'
                : 'Re-shows the banner so you can change your choice.'}
            </p>
          </div>
        )}
        <div className="legal-footer-note">
          <p style={{ opacity: 0.5, fontSize: 13 }}>
            {lang === 'es'
              ? 'Última actualización: mayo de 2026'
              : 'Last updated: May 2026'}
          </p>
        </div>
      </div>
    </div>
  </section>
);

const NormasContent = ({ lang }) => {
  const rules = window.HESTIA_RULES[lang];
  const es = window.HESTIA_RULES.es;
  const en = window.HESTIA_RULES.en;
  return (
    <section className="legal-content section-cream normas-content">
      <img className="normas-watermark" src="assets/logo-teal-transparent.png" alt="" aria-hidden="true"/>
      <div className="container">
        <div className="legal-body normas-body">
          <p className="normas-intro no-print">{rules.intro}</p>
          <button type="button" className="btn btn-ghost-dark normas-print-btn no-print" onClick={() => window.print()}>
            {lang === 'es' ? 'Imprimir (ES + EN, 1 hoja) →' : 'Print (ES + EN, 1 sheet) →'}
          </button>
          <ul className="ag-rules-grid normas-rules-grid no-print">
            {rules.items.map((rule, i) => (
              <li key={i} className="ag-rule">
                <span className="ag-rule-icon" aria-hidden="true"><HiIcon name={rule.hi} size={18}/></span>
                <div className="ag-rule-body">
                  <h4 className="ag-rule-title">{rule.t}</h4>
                  <p className="ag-rule-desc">{rule.d}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="legal-footer-note no-print">
            <p style={{ opacity: 0.5, fontSize: 13 }}>
              {lang === 'es' ? 'Última actualización: mayo de 2026' : 'Last updated: May 2026'}
            </p>
          </div>

          {/* Hoja imprimible ES + EN en una sola página, oculta en pantalla.
              Plantilla compartida con letrero-bienvenida (clases hprint-*):
              mismo tratamiento de cabecera, marca de agua, tarjeta e icono,
              y pie, para que ambos impresos se vean de la misma familia. */}
          <div className="normas-print-sheet hprint-sheet">
            <div className="hprint-head">
              <div className="hprint-title">Normas de Hestía <span>· House Rules</span></div>
              <img className="hprint-logo" src="assets/logo-teal-transparent.png" alt=""/>
            </div>
            <ul className="hprint-grid">
              {es.items.map((rule, i) => (
                <li key={i} className="hprint-item">
                  <span className="hprint-icon" aria-hidden="true"><HiIcon name={rule.hi} size={13}/></span>
                  <div className="hprint-body">
                    <p className="hprint-es"><strong>{rule.t}.</strong> {rule.d}</p>
                    <p className="hprint-en"><strong>{en.items[i].t}.</strong> {en.items[i].d}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hprint-foot">
              <span>hestiayourhome.com</span>
              <span className="hprint-foot-sep">·</span>
              <span>Alex: +34 620 316 370</span>
              <span className="hprint-foot-sep">·</span>
              <span>Fran: +34 654 138 251</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const LetreroContent = ({ lang }) => (
  <section className="legal-content section-cream letrero-content">
    <div className="container">
      <div className="legal-body">
        <p className="normas-intro no-print">
          {lang === 'es'
            ? 'Letrero de bienvenida en tamaño A6 (1/4 de A4), para imprimir y dejar en cada Hestía. Incluye el aviso de donación a Save the Children y el de hojas de reclamaciones, en español e inglés.'
            : 'A6-sized welcome sign (1/4 of A4), to print and leave in each Hestía. Includes the Save the Children donation notice and the complaint-forms notice, in Spanish and English.'}
        </p>
        <button type="button" className="btn btn-ghost-dark normas-print-btn no-print" onClick={() => window.print()}>
          {lang === 'es' ? 'Imprimir letrero →' : 'Print sign →'}
        </button>

        <div className="letrero-print-sheet hprint-sheet">
          <div className="hprint-head hprint-head-center">
            <img className="hprint-logo" src="assets/logo-teal-transparent.png" alt=""/>
            <div className="hprint-title">Bienvenido a tu hogar lejos de casa <span>· Welcome to your home away from home</span></div>
          </div>
          <ul className="hprint-list">
            <li className="hprint-item">
              <span className="hprint-icon" aria-hidden="true"><HiIcon name="heart" size={13}/></span>
              <div className="hprint-body">
                <p className="hprint-es"><strong>Save the Children.</strong> Con cada reserva directa, donamos una parte.</p>
                <p className="hprint-en"><strong>Save the Children.</strong> With every direct booking, we donate a share.</p>
              </div>
            </li>
            <li className="hprint-item">
              <span className="hprint-icon" aria-hidden="true"><HiIcon name="doc" size={13}/></span>
              <div className="hprint-body">
                <p className="hprint-es"><strong>Hojas de reclamaciones.</strong> A tu disposición como consumidor. Esperamos que nunca las necesites.</p>
                <p className="hprint-en"><strong>Complaint forms.</strong> Available on request. We hope you never need them.</p>
              </div>
            </li>
          </ul>
          <div className="hprint-foot">
            <span>hestiayourhome.com</span>
            <span className="hprint-foot-sep">·</span>
            <span>Alex: +34 620 316 370</span>
            <span className="hprint-foot-sep">·</span>
            <span>Fran: +34 654 138 251</span>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const LegalPageApp = () => {
  const type = window.__LEGAL__ || 'privacidad';
  const [lang, setLang] = React.useState(() => window.__HESTIA_LANG__ || localStorage.getItem('hestia-lang') || 'es');
  const { mode, scrolled } = useScrollMode();

  React.useEffect(() => {
    localStorage.setItem('hestia-lang', lang);
    document.documentElement.lang = lang;
    const copy = LEGAL_COPY[type][lang];
    document.title = `${copy.title} · Hestía Your Home`;
  }, [lang]);

  const copy = LEGAL_COPY[type][lang];

  return (
    <>
      <Topbar lang={lang} setLang={setLang} />
      <Header mode={mode} scrolled={scrolled} lang={lang} />
      <main id="main-content" tabIndex={-1}>
        <LegalHero copy={copy}/>
        {type === 'normas' ? <NormasContent lang={lang}/>
          : type === 'letrero' ? <LetreroContent lang={lang}/>
          : <LegalContent copy={copy} lang={lang}/>}
      </main>
      <Footer lang={lang} />
      <FloatingChat lang={lang} />
      <Cookies lang={lang} />
    </>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<LegalPageApp/>);
