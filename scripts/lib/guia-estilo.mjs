// CSS compartido de las páginas estáticas (guía de la zona y blog). Sin interpolaciones.
export const ESTILO = `
:root{
  --ber:#3D1A35; --ber-dk:#2A0F2E; --ber-deep:#1E0722;
  --sol:#3AAABB; --sol-lt:#6FC4D1; --sol-txt:#176E80;
  --crema:#F6F5F4; --arena:#E5E3E0; --arena-dk:#D6D3CC;
  --ink:#2A0F2E; --ink-soft:#5A4459; --ink-faint:#8B7A8A;
  --rule:#E6DCDF; --vm:#0B7D5E; --vt:#B86A3C; --vs:#B08A24;
  --r:10px 0 10px 0; --r-lg:16px 0 16px 0;
  --serif:'Fraunces',Georgia,serif; --sans:'Hanken Grotesk',system-ui,sans-serif;
  --mono:'Hanken Grotesk',system-ui,sans-serif;
  --ease:cubic-bezier(.23,1,.32,1);
}
*{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;}
/* Cuerpo de la página = la vitrina oscura que rodea el "libro"; el propio
   libro (.wrap.libro) es la única superficie clara, y declara su color de
   texto propio (regla de contraste del proyecto: ninguna superficie clara
   anidada hereda el claro-sobre-oscuro de aquí). */
body{background:var(--ber-deep);color:var(--crema);font-family:var(--sans);line-height:1.6;
  -webkit-font-smoothing:antialiased;overflow-x:hidden;}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px;}

.topbar{position:relative;z-index:6;background:var(--ber-deep);color:rgba(230,228,223,.72);
  font-size:12px;padding:8px 0;}
.topbar .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;
  gap:6px 16px;row-gap:4px;}
.topbar a{color:rgba(230,228,223,.72);text-decoration:none;transition:color .2s;}
.topbar a:hover{color:var(--crema);}
.tb-sep{margin:0 10px;opacity:.4;}
@media(max-width:720px){.tb-mail{display:none;} .topbar .wrap{justify-content:center;}}
/* Antes se ocultaba el segundo contacto entero en móvil (a:last-child):
   Alex se veía y Fran desaparecía. Ahora solo se esconde el nombre, los
   dos números se quedan siempre, como en el resto del sitio. */
@media(max-width:460px){.tb-who{display:none;} .tb-sep{margin:0 6px;}}
.topnav{position:absolute;top:38px;left:0;right:0;z-index:5;padding:20px 0;}
.topnav .wrap{display:flex;justify-content:space-between;align-items:center;gap:20px;}
.topnav a{color:var(--crema);text-decoration:none;font-size:14px;opacity:.85;transition:opacity .2s;}
.topnav a:hover{opacity:1;}
.topnav .brand{font-family:var(--serif);font-size:19px;letter-spacing:.04em;opacity:1;}
.topnav nav{display:flex;align-items:center;gap:22px;}
/* Antes, por debajo de 640px se ocultaban TODOS los enlaces del menú menos
   "Reservar" (a:not(.cta-top)), sin ninguna alternativa para llegar a ellos:
   por eso en el móvil solo se veía Reservar. El selector con ">" es a
   propósito: solo afecta a los <a> hijos DIRECTOS de nav, no a los que van
   dentro de .topnav-menu (el desplegable de abajo), que son los mismos
   enlaces pero sí deben verse en móvil. */
.topnav-menu{display:none;}
@media(max-width:640px){
  .topnav nav>a:not(.cta-top){display:none;}
  .topnav-menu{display:block;position:relative;}
}
.topnav-menu summary{list-style:none;cursor:pointer;color:var(--crema);
  width:34px;height:34px;display:grid;place-items:center;
  border:1px solid rgba(230,228,223,.3);border-radius:8px 0 8px 0;font-size:16px;}
.topnav-menu summary::-webkit-details-marker{display:none;}
.topnav-menu[open] summary{background:rgba(230,228,223,.12);}
.topnav-menu-panel{position:absolute;top:calc(100% + 10px);right:0;z-index:20;
  min-width:200px;display:flex;flex-direction:column;gap:2px;
  background:var(--ber-dk);border:1px solid rgba(230,228,223,.16);
  border-radius:var(--r);padding:8px;box-shadow:0 16px 36px rgba(0,0,0,.4);}
.topnav-menu-panel a{padding:10px 12px;border-radius:8px 0 8px 0;font-size:14px;}
.topnav-menu-panel a:hover{background:rgba(230,228,223,.08);opacity:1;}

.hero{position:relative;margin-top:-38px;min-height:clamp(480px,66vh,660px);display:flex;align-items:flex-end;
  background:var(--ber-deep);overflow:hidden;}
.hero video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  opacity:.42;filter:saturate(1.1);}
.hero::after{content:'';position:absolute;inset:0;
  background:linear-gradient(180deg,rgba(30,7,34,.74) 0%,rgba(30,7,34,.30) 42%,rgba(30,7,34,.95) 100%);}
.hero .wrap{position:relative;z-index:2;padding-top:132px;padding-bottom:54px;width:100%;}
.eyebrow{font-family:var(--mono);font-size:11px;letter-spacing:.22em;text-transform:uppercase;
  color:var(--sol-lt);font-weight:500;margin-bottom:18px;animation:up .7s var(--ease) both;}
.hero h1{font-family:var(--serif);font-weight:400;color:var(--crema);
  font-size:clamp(36px,6.4vw,72px);line-height:1.03;letter-spacing:-.025em;
  max-width:17ch;margin-bottom:22px;animation:up .8s var(--ease) .08s both;}
.hero .intro{color:rgba(230,228,223,.86);font-size:clamp(16px,1.9vw,19px);max-width:56ch;
  animation:up .8s var(--ease) .18s both;}
.hero .intro::first-letter{font-family:var(--serif);font-size:2.5em;line-height:.74;
  float:left;padding:.03em .08em 0 0;color:var(--sol-lt);}
.cifras{display:flex;flex-wrap:wrap;gap:16px 44px;margin-top:36px;
  animation:up .8s var(--ease) .28s both;}
.cifra b{display:block;font-family:var(--serif);font-size:clamp(28px,3.6vw,40px);
  color:var(--crema);line-height:1;font-variant-numeric:tabular-nums;}
.cifra span{display:block;font-family:var(--mono);font-size:10.5px;letter-spacing:.1em;
  text-transform:uppercase;color:rgba(230,228,223,.6);margin-top:8px;}
@keyframes up{from{opacity:0;transform:translateY(22px);}to{opacity:1;transform:none;}}

/* Riel de índice del catálogo: vive en la vitrina oscura, no en la página
   de papel. Mono + versalitas trackeadas, como una guía de archivo. */
.indice{position:sticky;top:0;z-index:4;background:rgba(30,7,34,.92);
  backdrop-filter:blur(10px);border-bottom:1px solid rgba(230,228,223,.12);}
.indice .wrap{display:flex;gap:8px;overflow-x:auto;padding-top:14px;padding-bottom:14px;
  scrollbar-width:none;}
.indice .wrap::-webkit-scrollbar{display:none;}
.indice a{flex:0 0 auto;font-family:var(--mono);font-size:11px;letter-spacing:.1em;
  text-transform:uppercase;color:rgba(230,228,223,.6);text-decoration:none;
  padding:8px 14px;border:1px solid rgba(230,228,223,.16);border-radius:var(--r);
  white-space:nowrap;transition:all .2s var(--ease);}
.indice a:hover{color:var(--crema);background:rgba(230,228,223,.08);border-color:rgba(230,228,223,.32);}

/* La página de papel: la única superficie clara, suspendida dentro de la
   vitrina oscura. Sombra y pliegue sutil de lomo en el centro para que
   lea como un pliego abierto, no como una tarjeta plana. Superficie clara
   anidada → declara su propio color de texto (regla de contraste). */
.wrap.libro{
  position:relative;
  color:var(--ink);
  background:
    radial-gradient(1100px 260px at 50% -8%, rgba(255,255,255,.55), transparent 62%),
    linear-gradient(180deg, #F9F8F7 0%, var(--crema) 7%, var(--crema) 100%);
  padding-top:52px;
  border-radius:0 0 var(--r-lg) var(--r-lg);
  box-shadow:0 56px 100px -40px rgba(10,2,12,.62), 0 1px 0 rgba(255,255,255,.5) inset;
}
.wrap.libro::before{
  content:'';position:absolute;inset:0;pointer-events:none;z-index:0;
  background:linear-gradient(90deg,
    transparent 0%, rgba(42,15,46,.05) 49.3%, rgba(42,15,46,.09) 50%,
    rgba(42,15,46,.05) 50.7%, transparent 100%);
}
.wrap.libro>*{position:relative;z-index:1;}
/* Nota al margen, estilo marginalia: regla fina a la izquierda, cuerpo
   reducido, como una anotación manuscrita junto al texto principal. */
.aviso{margin:30px 0 -18px;padding:14px 20px;background:var(--arena);
border-radius:var(--r);
  font-size:14px;color:var(--ink-soft);max-width:70ch;}
.aviso b{color:var(--ink);font-family:var(--mono);font-weight:500;
  letter-spacing:.01em;}
.aviso b{color:var(--ink);font-weight:600;}
.aviso ul{margin:10px 0 2px;padding-left:20px;}
.aviso li{margin:4px 0;}
.grupo{padding:74px 0 8px;scroll-margin-top:70px;}
.grupo-head{display:flex;align-items:baseline;gap:20px;margin-bottom:6px;}
.grupo-n{font-family:var(--serif);font-size:clamp(38px,5.4vw,60px);line-height:1;
  color:var(--arena-dk);font-variant-numeric:tabular-nums;}
.grupo h2{font-family:var(--serif);font-weight:400;font-size:clamp(24px,3.3vw,35px);
  line-height:1.1;letter-spacing:-.02em;}
.grupo-nota{color:var(--ink-faint);font-size:13.5px;margin-bottom:30px;padding-left:2px;}
.grupo-nota b{color:var(--vs);font-weight:600;}

.rejilla{display:flex;flex-direction:column;gap:0;}
.ficha{position:relative;display:grid;grid-template-columns:70px 1fr auto;gap:0 26px;
  align-items:start;padding:34px 30px 34px 4px;border-bottom:1px solid var(--rule);
  transition:background .35s var(--ease),padding-left .35s var(--ease);}
.ficha:first-child{border-top:1px solid var(--rule);}
.ficha:hover{background:linear-gradient(90deg,#fff 0%,rgba(255,255,255,0) 92%);padding-left:20px;}
.ficha::before{counter-increment:sitio;content:counter(sitio,decimal-leading-zero);
  font-family:var(--serif);font-size:34px;line-height:.95;color:var(--arena-dk);
  font-variant-numeric:tabular-nums;transition:color .35s var(--ease);}
.ficha:hover::before{color:var(--vs);}
.rejilla{counter-reset:sitio;}
.f-cuerpo{min-width:0;}
.ficha h3{font-family:var(--serif);font-weight:400;font-size:clamp(21px,2.5vw,27px);
  line-height:1.15;letter-spacing:-.015em;margin-bottom:8px;}
.dist{grid-column:3;align-self:start;font-family:var(--serif);font-size:19px;
  color:var(--sol-txt);white-space:nowrap;font-variant-numeric:tabular-nums;
  padding-top:5px;text-align:right;}
.dist small{display:block;font-family:var(--sans);font-size:10px;letter-spacing:.16em;
  text-transform:uppercase;color:var(--ink-faint);margin-top:4px;}
.ficha p{font-size:15.5px;color:var(--ink-soft);margin-bottom:12px;max-width:62ch;}
.ficha .best{color:var(--ink);padding-left:12px;
  font-size:14px;margin-bottom:12px;}
.ficha .best b{font-family:var(--mono);font-weight:500;font-size:10px;letter-spacing:.14em;
  text-transform:uppercase;display:block;color:var(--ink-faint);margin-bottom:3px;}
.chips{display:flex;flex-wrap:wrap;align-items:center;gap:7px 11px;}
/* Etiquetas como fichas de catálogo: mono, borde fino, sin relleno sólido. */
.chip{font-family:var(--mono);font-size:10.5px;letter-spacing:.02em;color:var(--ink-soft);
  background:transparent;border:1px solid var(--rule);padding:3px 9px;
  border-radius:6px 0 6px 0;}
.chip.nota{background:#EDF1E2;color:#075A43;font-weight:600;}
.chips a{font-size:11.5px;color:var(--sol-txt);text-decoration:none;
  border-bottom:1px solid rgba(23,110,128,.3);}
.chips a:hover{border-bottom-color:var(--sol-txt);}

/* Va DESPUÉS de la .ficha base: en cascada, a igual especificidad gana la
   regla que aparece última en el CSS. Puesta antes (como estaba) la base
   la pisaba también en móvil, y el texto se apretaba en ~98px de ancho:
   ese era el hueco enorme y el desalineado que se veía en el móvil. */
@media(max-width:680px){
  .ficha{grid-template-columns:44px 1fr;padding:26px 0;}
  .ficha::before{font-size:24px;}
  .dist{grid-column:2;text-align:left;padding-top:0;margin-bottom:10px;font-size:17px;}
  .dist small{display:inline;margin-left:7px;}
}

.cta{position:relative;margin:88px 0 0;background:var(--ber-dk);color:var(--crema);
  border-radius:var(--r-lg);padding:clamp(38px,5.4vw,60px);overflow:hidden;}
.cta::before{content:'';position:absolute;inset:0;
  background:radial-gradient(680px 420px at 88% 8%,rgba(58,170,187,.20),transparent 62%),
             radial-gradient(560px 380px at 4% 96%,rgba(212,168,74,.16),transparent 58%);}
.cta>*{position:relative;z-index:1;}
.cta h2{font-family:var(--serif);font-weight:400;font-size:clamp(26px,3.7vw,40px);
  line-height:1.1;letter-spacing:-.02em;margin-bottom:22px;max-width:17ch;}
.cta p{color:rgba(230,228,223,.84);font-size:16px;max-width:62ch;margin-bottom:15px;}
.cta p:first-of-type::first-letter{font-family:var(--serif);font-size:2.3em;line-height:.74;
  float:left;padding:.03em .07em 0 0;color:var(--sol-lt);}
.cta .num{color:var(--sol-lt);font-weight:600;}
.cta-datos{display:flex;flex-wrap:wrap;gap:16px 36px;margin:28px 0 30px;
  padding-top:26px;border-top:1px solid rgba(230,228,223,.18);}
.cta-datos div b{display:block;font-family:var(--serif);font-size:30px;line-height:1;
  color:var(--crema);font-variant-numeric:tabular-nums;}
.cta-datos div span{display:block;font-family:var(--mono);font-size:10px;letter-spacing:.1em;
  text-transform:uppercase;color:rgba(230,228,223,.55);margin-top:7px;}
.apts{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px;}
.apts a{flex:1 1 200px;text-decoration:none;padding:17px 22px;border-radius:var(--r);
  border:1px solid rgba(230,228,223,.2);background:rgba(230,228,223,.05);
  transition:background .25s var(--ease),transform .25s var(--ease);}
.apts a:hover{background:rgba(230,228,223,.11);transform:translateY(-2px);}
.apts a b{display:block;font-family:var(--serif);font-size:19px;font-weight:400;margin-bottom:3px;}
.apts a span{font-size:12.5px;color:rgba(230,228,223,.62);}
.apts .vm b{color:#3CC596;} .apts .vt b{color:#D89467;} .apts .vs b{color:#E0BC5E;}

/* Pie como colofón de archivo: borde de puntos y la última línea en mono,
   igual que una referencia de catálogo al cierre del volumen. */
.pie{margin-top:66px;padding:34px 0 70px;border-top:1px dashed var(--rule);
  font-size:13.5px;color:var(--ink-faint);}
.pie a{color:var(--sol-txt);}
.pie p+p{margin-top:9px;}
.pie p:last-of-type{font-family:var(--mono);font-size:11px;letter-spacing:.03em;}

a:focus-visible{outline:2px solid var(--sol);outline-offset:3px;}

/* ---- barra de progreso de lectura ---- */
.progreso{position:fixed;top:0;left:0;height:3px;width:0%;z-index:10;
  background:linear-gradient(90deg,var(--vm),var(--sol),var(--vs));
  transition:width .1s linear;}

/* ---- revelado al hacer scroll ----
   Esta página vive de que Google lea el contenido sin ejecutar JS: el
   texto está siempre en el HTML, la animación solo afecta a la opacidad
   visual. Por eso .reveal parte oculto SOLO si hay JS (bajo html.js,
   añadida de forma síncrona en <head> antes de pintar) y el <noscript>
   fuerza visibilidad completa si no lo hay. Además, el propio script
   tiene un fallback por si algo falla: nunca se queda nada oculto. */
html.js .reveal{opacity:0;transform:translateY(26px);
  transition:opacity .7s var(--ease),transform .7s var(--ease);}
html.js .reveal.is-in{opacity:1;transform:none;}

/* ---- hero: zoom lento (Ken Burns) + insignia de valoración ---- */
.hero video{animation:kenburns 22s ease-in-out infinite alternate;}
@keyframes kenburns{from{transform:scale(1);}to{transform:scale(1.09);}}
.hero-rating{display:inline-flex;align-items:center;gap:10px;margin-top:26px;
  padding:10px 18px 10px 14px;background:rgba(230,228,223,.1);
  border:1px solid rgba(230,228,223,.22);border-radius:var(--r);
  backdrop-filter:blur(6px);animation:up .8s var(--ease) .36s both;}
.stars{display:inline-flex;gap:2px;}
.stars svg{fill:currentColor;stroke:none;}
.hero-rating .stars{color:var(--vs2,#E8C476);font-size:15px;}
.hero-rating b{font-family:var(--serif);font-size:19px;color:var(--crema);font-weight:500;}
.hero-rating span{font-size:12px;color:rgba(230,228,223,.72);}

/* ---- ficha imprescindible ---- */
.ficha.imprescindible{background:linear-gradient(90deg,rgba(212,168,74,.07),transparent 60%);}
.ficha.imprescindible::before{color:var(--vs);}
.chip.destacado{background:var(--vs);color:var(--ink);font-weight:700;
  display:inline-flex;align-items:center;gap:4px;}
.chip.destacado::before{content:'';width:10px;height:10px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 3.8l2.4 5 5.4.8-3.9 3.8.9 5.4L12 16.3l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 3.8l2.4 5 5.4.8-3.9 3.8.9 5.4L12 16.3l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z'/%3E%3C/svg%3E") center/contain no-repeat;}

/* ---- CTA principal: más contundente ---- */
.cta{animation:cta-glow 9s ease-in-out infinite;}
@keyframes cta-glow{
  0%,100%{box-shadow:0 0 0 0 rgba(58,170,187,0);}
  50%{box-shadow:0 0 70px 4px rgba(58,170,187,.12);}
}
.cta-ribbon{display:inline-flex;align-items:center;gap:8px;
  font-family:var(--mono);font-size:11px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;
  color:var(--ber-dk);background:var(--sol-lt);padding:7px 16px;
  border-radius:var(--r);margin-bottom:22px;}
.cta-rating{display:flex;align-items:center;gap:10px;margin:6px 0 24px;}
.cta-rating .stars{color:var(--vs2,#E8C476);font-size:16px;}
.cta-rating b{font-family:var(--serif);font-size:22px;color:var(--crema);}
.cta-rating span{font-size:13px;color:rgba(230,228,223,.7);}

/* ---- CTA intermedia, entre bloques de la lista ---- */
.cta-mid{margin:56px 0;padding:26px 28px;background:var(--arena);
  border-radius:var(--r-lg);display:flex;align-items:center;justify-content:space-between;
  gap:20px;flex-wrap:wrap;}
.cta-mid p{font-size:15px;color:var(--ink-soft);max-width:52ch;margin:0;}
.cta-mid a{flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;
  font-family:var(--sans);font-size:13px;font-weight:700;letter-spacing:.08em;
  text-transform:uppercase;color:var(--crema);background:var(--ber-dk);
  padding:13px 24px;border-radius:var(--r);text-decoration:none;
  transition:transform .25s var(--ease),background .25s var(--ease);}
.cta-mid a:hover{background:var(--sol);transform:translateY(-2px);}
.cta-mid-btns{display:flex;gap:10px;flex-wrap:wrap;}
.cta-mid a.cta-mid-alt{color:var(--ber-dk);background:transparent;border:1px solid var(--ber-dk);padding:12px 23px;}
.cta-mid a.cta-mid-alt:hover{color:var(--crema);background:var(--sol);border-color:var(--sol);}

/* ---- botón flotante "Reservar" ---- */
.cta-float{position:fixed;right:24px;bottom:24px;z-index:9;
  display:inline-flex;align-items:center;gap:8px;
  font-family:var(--sans);font-size:13px;font-weight:700;letter-spacing:.06em;
  color:var(--crema);background:var(--ber-dk);padding:14px 24px;
  border-radius:var(--r-lg);text-decoration:none;
  box-shadow:0 10px 30px rgba(42,15,46,.35);
  opacity:0;transform:translateY(16px) scale(.94);pointer-events:none;
  transition:opacity .3s var(--ease),transform .3s var(--ease),background .25s var(--ease);}
.cta-float.is-visible{opacity:1;transform:none;pointer-events:auto;}
.cta-float:hover{background:var(--sol);}
.cta-float span{animation:float-pulse 2.4s ease-in-out infinite;}
@keyframes float-pulse{0%,100%{transform:translateX(0);}50%{transform:translateX(3px);}}
@media(max-width:560px){.cta-float{right:16px;bottom:16px;padding:12px 18px;font-size:12px;}}

/* ---- índice activo al hacer scroll ---- */
.indice a.is-active{color:var(--ber-deep);background:var(--sol-lt);border-color:var(--sol-lt);}

@media (prefers-reduced-motion:reduce){
  *{animation:none!important;transition:none!important;}
  html{scroll-behavior:auto;}
  .reveal{opacity:1;transform:none;}
}
`;
