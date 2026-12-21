{
const D = window.SOTERO, C = D.contacto;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')) + ' €';
const digits = s => s.replace(/\D/g, '');
const TBC = '<span class="tbc">Por confirmar</span>';
const waLink = msg => 'https://wa.me/34' + digits(C.whatsapp) + (msg ? '?text=' + encodeURIComponent(msg) : '');

// Fotos: prueba img/<local>, luego la web actual; si nada carga, deja un fondo con el nombre.
const photoSrcs = spec => { const [local, remote] = spec.split('|'); return ['img/' + local, remote ? 'https://restaurantesotero.com/wp-content/uploads/' + remote : null].filter(Boolean); };
function loadPhoto(img, srcs, label) {
  const box = img.parentElement; box.dataset.label = label || img.alt || '';
  let i = 0;
  const next = () => { if (i < srcs.length) img.src = srcs[i++]; else box.classList.add('noimg'); };
  img.addEventListener('error', next); next();
}

// Banner de Noche de Reyes: se oculta solo al pasar la fecha de data.js
if (D.avisoReyes && new Date() > new Date(D.avisoReyes.hasta + 'T23:59')) { const r = $('#reyes'); if (r) r.remove(); }

// Datos de contacto en toda la página
$$('[data-t]').forEach(e => e.textContent = C[e.dataset.t] || '');
$$('[data-tel]').forEach(a => a.href = 'tel:+34' + digits(C.telefono));
$$('[data-wa]').forEach(a => { a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-wa-msg]').forEach(a => { a.href = waLink(a.dataset.waMsg); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-map]').forEach(a => { a.href = C.mapa; a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-mail]').forEach(a => a.href = 'mailto:' + C.email);
$$('[data-fb]').forEach(a => a.href = C.facebook);
$('#year').textContent = new Date().getFullYear();

// Horario
$('#hours').innerHTML = C.horario.map(([d, h]) => `<tr><td>${esc(d)}</td><td>${esc(h)}</td></tr>`).join('')
  + (C.horarioTbc ? `<caption style="caption-side:bottom;text-align:left;padding-top:6px">${TBC}</caption>` : '');

// Menú del día
const M = D.menuDia;
$('#md-semana').textContent = 'Semana ' + M.semana;
$('#md-precio').textContent = eur(M.precio);
$('#md-incluye').textContent = M.incluye;
const pad = n => String(n).padStart(2, '0');
const fdate = f => new Date(f + 'T12:00');
const hoy = (d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()))(new Date());
const daysEl = $('#md-days'), mdPanel = $('#md-panel');
daysEl.innerHTML = M.dias.map((d, i) => {
  const name = fdate(d.fecha).toLocaleDateString('es-ES', { weekday: 'long' }) + (d.fecha === hoy ? ' · hoy' : '');
  return '<button role="tab" data-i="' + i + '"' + (d.cerrado ? ' class="off"' : '') + '><span>' + esc(name) + '</span><b>' +
    fdate(d.fecha).getDate() + '</b>' + (d.cerrado ? '<small>' + esc(d.cerrado) + '</small>' : '') + '</button>';
}).join('');
const mdList = (t, xs) => '<div class="md-col"><h3>' + t + '</h3><ol>' + xs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div>';
function showDay(i) {
  const d = M.dias[i];
  $$('button', daysEl).forEach((b, j) => b.setAttribute('aria-selected', j === i));
  mdPanel.innerHTML = d.cerrado
    ? '<div class="md-closed"><h3>' + esc(d.cerrado) + '</h3><p>Este día no hay menú del día. Consulta nuestra <a href="#carta">carta</a> o llámanos.</p></div>'
    : mdList('Primeros', d.primeros) + mdList('Segundos', d.segundos) + '<div class="md-foot">' + esc(M.incluye) + '</div>';
}
daysEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showDay(+b.dataset.i); });
daysEl.addEventListener('keydown', e => {
  const cur = $$('button', daysEl).findIndex(b => b.getAttribute('aria-selected') === 'true');
  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (step) { const n = (cur + step + M.dias.length) % M.dias.length; showDay(n); $$('button', daysEl)[n].focus(); }
});
let first = M.dias.findIndex(d => d.fecha === hoy && !d.cerrado);
if (first < 0) first = M.dias.findIndex(d => d.fecha >= hoy && !d.cerrado);
if (first < 0) first = M.dias.findIndex(d => !d.cerrado);
showDay(Math.max(first, 0));

// Carta con pestañas
const tabs = $('#carta-tabs'), panel = $('#carta-panel');
tabs.innerHTML = D.carta.map((c, i) => `<button role="tab" id="tab-${i}" aria-selected="${i === 0}">${esc(c.cat)}</button>`).join('');
function showCat(i) {
  const c = D.carta[i];
  $$('button', tabs).forEach((b, j) => b.setAttribute('aria-selected', j === i));
  panel.innerHTML = (c.nota ? `<p class="nota">${esc(c.nota)}</p>` : '') +
    c.items.map(([n, p]) => `<div class="dish"><span>${esc(n)}</span><b class="price">${eur(p)}</b></div>`).join('');
  try { localStorage.setItem('sotero-cat', i); } catch (e) {}
}
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showCat($$('button', tabs).indexOf(b)); });
tabs.addEventListener('keydown', e => {
  const cur = $$('button', tabs).findIndex(b => b.getAttribute('aria-selected') === 'true');
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d) { const n = (cur + d + D.carta.length) % D.carta.length; showCat(n); $$('button', tabs)[n].focus(); }
});
let saved = 0; try { saved = +localStorage.getItem('sotero-cat') || 0; } catch (e) {}
showCat(saved < D.carta.length ? saved : 0);

// Asados para recoger
$('#asados-list').innerHTML = D.asados.map(([n, d, p]) =>
  `<div class="roast"><h3>${esc(n)}</h3><p>${esc(d)}</p><span class="price">${eur(p)}</span></div>`).join('');

// Menús especiales
$('#menus-list').innerHTML = D.menus.map(m => `
  <article class="menu" id="menu-${esc(m.id)}">
    <div class="photo"><img data-photo="menu-${esc(m.id)}.jpg|${esc(m.foto)}" alt="${esc(m.nombre)}" loading="lazy"></div>
    <div class="body">
      <h3>${esc(m.nombre)}</h3>
      <p class="pp"><b>${eur(m.precio)}</b> por persona, IVA incluido</p>
      <p class="k">Entrantes para compartir</p><ul>${m.entrantes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="k">Segundo a elegir</p><ul><li>Carnes del horno de leña y la brasa, o pescado</li></ul>
      <p class="k">Postre y bebidas</p><ul><li>${esc(m.postre)}</li><li>${esc(m.bebidas)}</li></ul>
      <div class="foot2"><a href="${esc(m.pdf)}" target="_blank" rel="noopener">Menú en PDF</a><a href="#reservar" data-tipo="Grupo / empresa" data-menu="${esc(m.nombre)}">Lo quiero</a></div>
    </div>
  </article>`).join('');
$('#segundos').innerHTML = D.segundos.map(s => `<li>${esc(s)}</li>`).join('');
$('#chips-com').innerHTML = D.menus.filter(m => m.comunion).map(m => `<a href="#menu-${esc(m.id)}">${esc(m.nombre)} · ${eur(m.precio)}</a>`).join('');

// Salones
$('#salones-list').innerHTML = D.salones.map((s, i) => `
  <figure class="salon"><div class="photo"><img data-photo="${esc(s.fotos[0])}|${esc(s.fotos[1])}" alt="${esc(s.nombre)}" loading="lazy"></div>
  <h3>${esc(s.nombre)}</h3><p>${esc(s.texto)}${s.pax ? ' · ' + esc(s.pax) : ''}${D.salonesTbc ? TBC : ''}</p></figure>`).join('');
const gal = $('#salones-list');
const slide = d => gal.scrollBy({ left: d * (gal.querySelector('.salon').offsetWidth + 18), behavior: 'smooth' });
$$('.arrow').forEach(b => b.addEventListener('click', () => slide(+b.dataset.dir)));
gal.tabIndex = 0;
gal.addEventListener('keydown', e => { if (e.key === 'ArrowRight') slide(1); if (e.key === 'ArrowLeft') slide(-1); });

$$('img[data-photo]').forEach(img => loadPhoto(img, photoSrcs(img.dataset.photo)));

// Botones que rellenan el formulario
document.addEventListener('click', e => {
  const a = e.target.closest('[data-tipo]'); if (!a) return;
  $('#f-tipo').value = a.dataset.tipo;
  if (a.dataset.menu) $('#f-msg').value = 'Me interesa el ' + a.dataset.menu + '.';
});

// Base de datos (Google Sheets vía Apps Script). Si no hay URL en data.js, no se guarda nada.
const API = D.servidor && D.servidor.url;
const guardar = (datos, keepalive) => API
  ? fetch(API, { method: 'POST', body: JSON.stringify(datos), keepalive: !!keepalive }).then(r => r.json())
  : Promise.reject(new Error('sin servidor'));
const okEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const okTel = s => digits(s).length >= 9;

// Suscripción al menú semanal
const subs = $('#subs');
const canal = () => $('input[name=canal]:checked', subs).value;
$$('input[name=canal]', subs).forEach(r => r.addEventListener('change', () => {
  $('#s-email-l').hidden = canal() !== 'email'; $('#s-wa-l').hidden = canal() !== 'whatsapp';
}));
subs.addEventListener('submit', e => {
  e.preventDefault();
  const err = $('#s-err'), c = canal(), email = $('#s-email').value.trim(), wa = $('#s-wa').value.trim();
  if (c === 'email' && !okEmail(email)) { err.textContent = 'Escribe un correo válido.'; $('#s-email').focus(); return; }
  if (c === 'whatsapp' && !okTel(wa)) { err.textContent = 'Escribe tu número de móvil.'; $('#s-wa').focus(); return; }
  if (!$('#s-ok').checked) { err.textContent = 'Marca la casilla para poder enviarte el menú.'; return; }
  err.textContent = '';
  const nombre = $('#s-nombre').value.trim();
  if (!API) { // sin base de datos: pide el alta por WhatsApp
    const url = waLink('Hola' + (nombre ? ', soy ' + nombre : '') + '. Quiero recibir el menú del día cada lunes' + (c === 'email' ? ' en ' + email : ' por WhatsApp') + '.');
    const w = window.open(url, '_blank'); if (!w) location.href = url; return;
  }
  const btn = $('button[type=submit]', subs); btn.disabled = true; btn.textContent = 'Enviando…';
  guardar({ tipo: 'suscripcion', nombre, canal: c, email: c === 'email' ? email : '', whatsapp: c === 'whatsapp' ? wa : '', web: subs.web.value })
    .then(r => {
      if (!r.ok) throw new Error(r.error);
      $('.subs-f', subs).innerHTML = '<p class="ok">¡Hecho! Recibirás el menú cada lunes' + (c === 'email' ? ' en ' + esc(email) : ' por WhatsApp') + '.</p>';
    })
    .catch(() => { err.textContent = 'No se ha podido guardar. Inténtalo de nuevo o escríbenos por WhatsApp.'; btn.disabled = false; btn.textContent = 'Apuntarme'; });
});

// Formulario: prepara WhatsApp o correo
let via = 'wa';
$$('#form [data-via]').forEach(b => b.addEventListener('click', () => via = b.dataset.via));
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const nombre = $('#f-nombre').value.trim();
  if (!nombre) { $('#f-err').textContent = 'Escribe tu nombre para poder responderte.'; $('#f-nombre').focus(); return; }
  if (($('#f-menu').checked || $('#f-pub').checked) && !okTel($('#f-tel').value) && !okEmail($('#f-email').value.trim())) {
    $('#f-err').textContent = 'Para enviarte el menú u ofertas, déjanos tu teléfono o tu correo.'; $('#f-tel').focus(); return;
  }
  $('#f-err').textContent = '';
  const fecha = $('#f-fecha').value ? new Date($('#f-fecha').value + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) : 'sin fecha';
  const txt = `Hola, soy ${nombre}. ${$('#f-tipo').value} para ${$('#f-pax').value} personas, ${fecha}.\n${$('#f-msg').value.trim()}`;
  const url = via === 'wa' ? waLink(txt) : 'mailto:' + C.email + '?subject=' + encodeURIComponent($('#f-tipo').value + ' - ' + nombre) + '&body=' + encodeURIComponent(txt);
  const w = window.open(url, '_blank');
  // Guarda la reserva en la base de datos (si está configurada) sin hacer esperar al cliente
  if (API) guardar({
    tipo: 'reserva', via, nombre, telefono: $('#f-tel').value.trim(), email: $('#f-email').value.trim(),
    fecha: $('#f-fecha').value, personas: $('#f-pax').value, motivo: $('#f-tipo').value, mensaje: $('#f-msg').value.trim(),
    menu: $('#f-menu').checked, publicidad: $('#f-pub').checked, web: $('#f-web').value,
  }, true).catch(() => {});
  if (!w) location.href = url;
});

// Menú móvil y sección activa
const burger = $('.burger'), nav = $('#nav');
burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });
const links = $$('nav a[href^="#"]:not(.btn)');
const spy = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + en.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
links.forEach(l => { const s = $(l.getAttribute('href')); if (s) spy.observe(s); });
}
