/* Cabecera, menú y pie comunes a todas las páginas.
   Cada página indica cuál es en <body data-page="...">. */
{
const D = window.SOTERO, C = D.contacto;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const page = document.body.dataset.page || '';

// Enlaces antiguos de la web de una sola página (correos ya enviados, WhatsApp, buscadores)
const ANTIGUOS = { 'menu-dia': 'menu-del-dia.html', reservar: 'reservas.html', carta: 'carta.html', asados: 'asados.html',
  menus: 'menus-especiales.html', grupos: 'grupos.html', celebraciones: 'celebraciones.html', salones: 'salones.html',
  contacto: 'contacto.html', privacidad: 'contacto.html#privacidad' };
if (page === 'inicio' && ANTIGUOS[location.hash.slice(1)]) location.replace(ANTIGUOS[location.hash.slice(1)]);

const NAV = [
  ['inicio', 'Inicio', 'index.html'],
  ['menu-dia', 'Menú del día', 'menu-del-dia.html'],
  ['carta-menus', 'Carta y menús', [['carta', 'Nuestra carta', 'carta.html'], ['menus', 'Menús especiales', 'menus-especiales.html'], ['asados', 'Asados para recoger', 'asados.html']]],
  ['eventos', 'Grupos y eventos', [['grupos', 'Grupos y empresas', 'grupos.html'], ['celebraciones', 'Comuniones, bodas y bautizos', 'celebraciones.html']]],
  ['salones', 'Salones', 'salones.html'],
  ['reservas', 'Reservas', 'reservas.html'],
  ['contacto', 'Contacto', 'contacto.html'],
];
const ICON = {
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.3z"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.6C11.3 2 10 3.5 10 6v2H8v3h2v11h4V11h2.7l.3-3z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5h18c.6 0 1 .4 1 1v12c0 .6-.4 1-1 1H3c-.6 0-1-.4-1-1V6c0-.6.4-1 1-1zm9 7.2L4.4 7H4v.6l8 5.4 8-5.4V7h-.4z"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>',
  down: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
};
const digits = s => s.replace(/\D/g, '');
const tel = 'tel:+34' + digits(C.telefono);
const wa = 'https://wa.me/34' + digits(C.whatsapp);

const item = ([k, label, dest]) => {
  if (Array.isArray(dest)) {
    const on = dest.some(d => d[0] === page);
    return '<li class="' + (on ? 'on' : '') + '"><button class="dd" aria-expanded="false">' + esc(label) + ICON.down + '</button><ul class="sub">' +
      dest.map(d => '<li><a href="' + d[2] + '"' + (d[0] === page ? ' class="on" aria-current="page"' : '') + '>' + esc(d[1]) + '</a></li>').join('') + '</ul></li>';
  }
  return '<li class="' + (k === page ? 'on' : '') + '"><a href="' + dest + '"' + (k === page ? ' aria-current="page"' : '') + '>' + esc(label) + '</a></li>';
};

const header = document.createElement('header');
header.innerHTML =
  '<div class="masthead"><div class="wrap">' +
    '<a class="logo" href="index.html" aria-label="Restaurante Sotero, inicio"><img src="img/logo-sotero.png" alt="Restaurante Sotero" width="217" height="72"></a>' +
    '<a class="mast-tel" href="' + tel + '"><span>Reservas</span><b>' + esc(C.telefono) + '</b></a>' +
    '<div class="social">' +
      '<a href="' + tel + '" aria-label="Llamar">' + ICON.tel + '</a>' +
      '<a href="' + wa + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ICON.wa + '</a>' +
      '<a class="fb" href="' + esc(C.facebook) + '" target="_blank" rel="noopener" aria-label="Facebook">' + ICON.fb + '</a>' +
      '<a href="mailto:' + esc(C.email) + '" aria-label="Correo">' + ICON.mail + '</a>' +
    '</div></div></div>' +
  '<nav class="menubar" aria-label="Secciones"><div class="wrap">' +
    '<button class="burger" aria-expanded="false" aria-controls="nav"><i><b></b><b></b><b></b></i>Menú</button>' +
    '<ul class="nav" id="nav">' + NAV.map(item).join('') + '</ul>' +
    (page !== 'reservas' ? '<a class="btn small ember nav-book" href="reservas.html">Reservar</a>' : '') +
  '</div></nav>';
document.body.prepend(header);

// Banner de temporada, arriba del todo en todas las páginas (se oculta solo al pasar la fecha de data.js)
if (!(D.avisoReyes && new Date() > new Date(D.avisoReyes.hasta + 'T23:59'))) document.body.insertAdjacentHTML('afterbegin', "<aside class=\"promo\" id=\"promo\" aria-label=\"Menú especial de Navidad\">\n  <div class=\"wrap\">\n    <svg class=\"reyes-pic\" viewBox=\"0 0 270 150\" role=\"img\" aria-label=\"Árbol de Navidad con regalos y estrella\">\n      <defs>\n        <radialGradient id=\"nv-star\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#fff6cf\"/><stop offset=\".4\" stop-color=\"#ffd659\" stop-opacity=\".9\"/><stop offset=\"1\" stop-color=\"#ffd659\" stop-opacity=\"0\"/></radialGradient>\n        <linearGradient id=\"nv-tree\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#4fbf7a\"/><stop offset=\"1\" stop-color=\"#1d6b3f\"/></linearGradient>\n        <linearGradient id=\"nv-gold\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffe38a\"/><stop offset=\"1\" stop-color=\"#d99a1e\"/></linearGradient>\n      </defs>\n      <g fill=\"#ffffff\" opacity=\".8\"><circle cx=\"20\" cy=\"22\" r=\"2\"/><circle cx=\"60\" cy=\"60\" r=\"1.6\"/><circle cx=\"40\" cy=\"110\" r=\"1.8\"/><circle cx=\"230\" cy=\"30\" r=\"2\"/><circle cx=\"250\" cy=\"80\" r=\"1.6\"/><circle cx=\"205\" cy=\"60\" r=\"1.4\"/><circle cx=\"90\" cy=\"20\" r=\"1.4\"/></g>\n      <ellipse cx=\"135\" cy=\"146\" rx=\"120\" ry=\"7\" fill=\"#000\" opacity=\".25\"/>\n      <rect x=\"126\" y=\"122\" width=\"18\" height=\"22\" rx=\"2\" fill=\"#6b3a1e\"/>\n      <path d=\"M135 30l-30 40h14l-26 32h16l-28 30h108l-28-30h16l-26-32h14z\" fill=\"url(#nv-tree)\"/>\n      <path d=\"M112 66c14 8 30 8 46 0M98 98c22 10 52 10 74 0\" stroke=\"#ffd659\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/>\n      <g><circle cx=\"120\" cy=\"84\" r=\"5\" fill=\"#e0413a\"/><circle cx=\"152\" cy=\"80\" r=\"5\" fill=\"#ffd659\"/><circle cx=\"108\" cy=\"114\" r=\"5.5\" fill=\"#3fa2e0\"/><circle cx=\"138\" cy=\"110\" r=\"5\" fill=\"#e0413a\"/><circle cx=\"166\" cy=\"118\" r=\"5.5\" fill=\"#ffd659\"/><circle cx=\"135\" cy=\"56\" r=\"4.5\" fill=\"#e0413a\"/></g>\n      <circle cx=\"135\" cy=\"26\" r=\"22\" fill=\"url(#nv-star)\"/>\n      <path class=\"rg-twinkle nv-tw\" d=\"M135 12l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z\" fill=\"#fff3b8\"/>\n      <g><rect x=\"62\" y=\"118\" width=\"28\" height=\"26\" rx=\"3\" fill=\"#e0413a\"/><rect x=\"73\" y=\"118\" width=\"6\" height=\"26\" fill=\"#ffd659\"/><rect x=\"62\" y=\"126\" width=\"28\" height=\"5\" fill=\"#ffd659\"/></g>\n      <g><rect x=\"180\" y=\"122\" width=\"24\" height=\"22\" rx=\"3\" fill=\"#f5f2ea\"/><rect x=\"189\" y=\"122\" width=\"6\" height=\"22\" fill=\"#e0413a\"/></g>\n      <g><rect x=\"206\" y=\"128\" width=\"20\" height=\"16\" rx=\"3\" fill=\"url(#nv-gold)\"/><rect x=\"214\" y=\"128\" width=\"4\" height=\"16\" fill=\"#1d6b3f\"/></g>\n    </svg>\n    <div><p class=\"k\">Estas Navidades</p><h2>Menú especial de Navidad</h2><p>Celebra las fiestas en familia o con tu empresa. Reserva ya tu mesa.</p></div>\n    <div class=\"promo-cta\"><p class=\"promo-price\"><b>40 €</b><span>por persona</span></p><a class=\"btn\" href=\"reservas.html?motivo=Men%C3%BA%20de%20Navidad\">Reservar mesa</a></div>\n  </div>\n</aside>");

const footer = document.createElement('footer');
footer.className = 'foot';
footer.innerHTML = '<div class="wrap">' +
  '<div><img src="img/logo-sotero.png" alt="Restaurante Sotero"><p>' + esc(C.direccion) + '<br>' + esc(C.referencia) + '<br>' + esc(C.parking) + '</p></div>' +
  '<div><h4>Reservas</h4><ul><li><a href="' + tel + '">Teléfono ' + esc(C.telefono) + '</a></li><li>Grupos ' + esc(C.telefono2) + '</li>' +
    '<li><a href="' + wa + '" target="_blank" rel="noopener">WhatsApp ' + esc(C.whatsapp) + '</a></li><li><a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a></li></ul></div>' +
  '<div><h4>La casa</h4><ul>' + NAV.flatMap(n => Array.isArray(n[2]) ? n[2] : [n]).filter(n => n[0] !== 'inicio')
    .map(n => '<li><a href="' + n[2] + '">' + esc(n[1]) + '</a></li>').join('') + '</ul></div>' +
  '<div class="legal"><details class="priv" id="privacidad"><summary>Política de privacidad</summary>' +
    '<p>Responsable: Restaurante Asador Sotero, ' + esc(C.direccion) + ' (<a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a>).</p>' +
    '<p>Usamos los datos del formulario de reservas para gestionar tu reserva. Si marcas las casillas correspondientes, también para enviarte el menú semanal u ofertas del restaurante; puedes retirar ese permiso cuando quieras con el enlace de baja de cada envío o escribiéndonos.</p>' +
    '<p>Los datos se guardan en Google (Google Workspace) y no se ceden a terceros. Si eliges WhatsApp, el envío pasa por WhatsApp (Meta). Puedes pedir acceso, rectificación o supresión de tus datos escribiendo al correo de arriba, y reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>' +
  '</details><span>© ' + new Date().getFullYear() + ' Restaurante Asador Sotero · <a href="admin.html" rel="nofollow">Administración</a></span></div>' +
  '</div>';
document.body.append(footer);
if (location.hash === '#privacidad') footer.querySelector('#privacidad').open = true;

const fab = document.createElement('a');
fab.className = 'fab'; fab.href = wa; fab.target = '_blank'; fab.rel = 'noopener'; fab.setAttribute('aria-label', 'Escríbenos por WhatsApp');
fab.innerHTML = ICON.wa;
document.body.append(fab);

// Menú móvil y desplegables
const nav = document.getElementById('nav'), burger = header.querySelector('.burger');
burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
nav.querySelectorAll('button.dd').forEach(b => b.addEventListener('click', () => {
  const li = b.parentElement, o = !li.classList.contains('open');
  nav.querySelectorAll('li.open').forEach(x => { x.classList.remove('open'); x.querySelector('.dd').setAttribute('aria-expanded', false); });
  li.classList.toggle('open', o); b.setAttribute('aria-expanded', o);
}));
document.addEventListener('click', e => { if (!e.target.closest('.nav')) nav.querySelectorAll('li.open').forEach(x => x.classList.remove('open')); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') nav.querySelectorAll('li.open').forEach(x => x.classList.remove('open')); });

// Iconos en la barra de datos
document.querySelectorAll('[data-icon]').forEach(e => e.insertAdjacentHTML('afterbegin', ICON[e.dataset.icon] || ''));
}
