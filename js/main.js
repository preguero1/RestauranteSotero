/* Funcionamiento de las páginas. Cada bloque solo se activa si la página tiene ese apartado. */
{
const D = window.SOTERO, C = D.contacto;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => (Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')) + ' €';
const digits = s => s.replace(/\D/g, '');
const TBC = '<span class="tbc">Por confirmar</span>';
const waLink = msg => 'https://wa.me/34' + digits(C.whatsapp) + (msg ? '?text=' + encodeURIComponent(msg) : '');
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fdate = f => new Date(f + 'T12:00');
const hoy = iso(new Date());

// Fotos: prueba img/<local>, luego la web antigua; si nada carga, deja un fondo con el nombre.
const photoSrcs = spec => { const [local, remote] = spec.split('|'); return [local ? 'img/' + local : null, remote ? 'https://restaurantesotero.com/wp-content/uploads/' + remote : null].filter(Boolean); };
function loadPhoto(img, srcs) {
  const box = img.parentElement; box.dataset.label = img.alt || '';
  let i = 0;
  const next = () => { if (i < srcs.length) img.src = srcs[i++]; else box.classList.add('noimg'); };
  img.addEventListener('error', next); next();
}

// Banner de temporada: se oculta solo al pasar la fecha de data.js
if (D.avisoReyes && new Date() > new Date(D.avisoReyes.hasta + 'T23:59')) { const r = $('#promo'); if (r) r.remove(); }

// Datos de contacto
$$('[data-t]').forEach(e => e.textContent = C[e.dataset.t] || '');
$$('[data-tel]').forEach(a => a.href = 'tel:+34' + digits(C.telefono));
$$('[data-wa]').forEach(a => { a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-wa-msg]').forEach(a => { a.href = waLink(a.dataset.waMsg); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-map]').forEach(a => { a.href = C.mapa; a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-mail]').forEach(a => a.href = 'mailto:' + C.email);

// Horario
if ($('#hours')) $('#hours').innerHTML = C.horario.map(([d, h]) => '<tr><td>' + esc(d) + '</td><td>' + esc(h) + '</td></tr>').join('')
  + (C.horarioTbc ? '<caption style="caption-side:bottom;text-align:left;padding-top:6px">' + TBC + '</caption>' : '');

// Menú del día
const M = D.menuDia;
const mdList = (t, xs) => '<div class="md-col"><h3>' + t + '</h3><ol>' + xs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div>';
const diaNombre = f => fdate(f).toLocaleDateString('es-ES', { weekday: 'long' });
function primerDia() {
  let i = M.dias.findIndex(d => d.fecha === hoy && !d.cerrado);
  if (i < 0) i = M.dias.findIndex(d => d.fecha >= hoy && !d.cerrado);
  if (i < 0) i = M.dias.findIndex(d => !d.cerrado);
  return Math.max(i, 0);
}
if ($('#md-days')) {
  $('#md-semana').textContent = 'Semana ' + M.semana;
  $('#md-precio').textContent = eur(M.precio);
  $('#md-incluye').textContent = M.incluye;
  const daysEl = $('#md-days'), mdPanel = $('#md-panel');
  daysEl.innerHTML = M.dias.map((d, i) => '<button role="tab" data-i="' + i + '"' + (d.cerrado ? ' class="off"' : '') + '><span>' +
    esc(diaNombre(d.fecha) + (d.fecha === hoy ? ' · hoy' : '')) + '</span><b>' + fdate(d.fecha).getDate() + '</b>' +
    (d.cerrado ? '<small>' + esc(d.cerrado) + '</small>' : '') + '</button>').join('');
  const showDay = i => {
    const d = M.dias[i];
    $$('button', daysEl).forEach((b, j) => b.setAttribute('aria-selected', j === i));
    mdPanel.innerHTML = d.cerrado
      ? '<div class="md-closed"><h3>' + esc(d.cerrado) + '</h3><p>Este día no hay menú del día. Consulta nuestra <a href="carta.html">carta</a> o llámanos.</p></div>'
      : mdList('Primeros', d.primeros) + mdList('Segundos', d.segundos) + '<div class="md-foot">' + esc(M.incluye) + '</div>';
  };
  daysEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showDay(+b.dataset.i); });
  daysEl.addEventListener('keydown', e => {
    const cur = $$('button', daysEl).findIndex(b => b.getAttribute('aria-selected') === 'true');
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (step) { const n = (cur + step + M.dias.length) % M.dias.length; showDay(n); $$('button', daysEl)[n].focus(); }
  });
  showDay(primerDia());
}
// Resumen del menú en la portada
if ($('#md-hoy')) {
  const d = M.dias[primerDia()];
  const cuando = diaNombre(d.fecha) + ' ' + fdate(d.fecha).getDate();
  $('#md-hoy-t').textContent = d.fecha === hoy ? 'Hoy, ' + cuando : d.fecha > hoy ? 'Próximo menú: ' + cuando : 'Semana ' + M.semana + ' · ' + cuando;
  $('#md-hoy-p').textContent = eur(M.precio);
  $('#md-hoy').innerHTML = d.cerrado ? '<div class="md-closed"><p>Esta semana no hay más menús del día.</p></div>' : mdList('Primeros', d.primeros) + mdList('Segundos', d.segundos);
}

// Carta con pestañas
if ($('#carta-tabs')) {
  const tabs = $('#carta-tabs'), panel = $('#carta-panel');
  tabs.innerHTML = D.carta.map((c, i) => '<button role="tab" aria-selected="' + (i === 0) + '">' + esc(c.cat) + '</button>').join('');
  const showCat = i => {
    const c = D.carta[i];
    $$('button', tabs).forEach((b, j) => b.setAttribute('aria-selected', j === i));
    panel.innerHTML = (c.nota ? '<p class="nota">' + esc(c.nota) + '</p>' : '') +
      c.items.map(([n, p]) => '<div class="dish"><span>' + esc(n) + '</span><b class="price">' + eur(p) + '</b></div>').join('');
    try { localStorage.setItem('sotero-cat', i); } catch (e) {}
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showCat($$('button', tabs).indexOf(b)); });
  tabs.addEventListener('keydown', e => {
    const cur = $$('button', tabs).findIndex(b => b.getAttribute('aria-selected') === 'true');
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { const n = (cur + d + D.carta.length) % D.carta.length; showCat(n); $$('button', tabs)[n].focus(); }
  });
  let saved = 0; try { saved = +localStorage.getItem('sotero-cat') || 0; } catch (e) {}
  showCat(saved < D.carta.length ? saved : 0);
}

// Asados para recoger
if ($('#asados-list')) $('#asados-list').innerHTML = D.asados.map(([n, d, p]) =>
  '<div class="roast"><h3>' + esc(n) + '</h3><p>' + esc(d) + '</p><span class="price">' + eur(p) + '</span></div>').join('');

// Menús especiales
const reservaUrl = (motivo, menu) => 'reservas.html?motivo=' + encodeURIComponent(motivo) + (menu ? '&menu=' + encodeURIComponent(menu) : '');
if ($('#menus-list')) {
  $('#menus-list').innerHTML = D.menus.map(m => '<article class="menu" id="menu-' + esc(m.id) + '">' +
    '<div class="photo"><img data-photo="menu-' + esc(m.id) + '.jpg|' + esc(m.foto) + '" alt="' + esc(m.nombre) + '" loading="lazy"></div>' +
    '<div class="body"><h3>' + esc(m.nombre) + '</h3><p class="pp"><b>' + eur(m.precio) + '</b> por persona, IVA incluido</p>' +
    '<p class="k">Entrantes para compartir</p><ul>' + m.entrantes.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
    '<p class="k">Segundo a elegir</p><ul><li>Carnes del horno de leña y la brasa, o pescado</li></ul>' +
    '<p class="k">Postre y bebidas</p><ul><li>' + esc(m.postre) + '</li><li>' + esc(m.bebidas) + '</li></ul>' +
    '<div class="foot2"><a href="' + esc(m.pdf) + '" target="_blank" rel="noopener">Menú en PDF</a><a href="' + esc(reservaUrl('Grupo / empresa', m.nombre)) + '">Lo quiero</a></div></div></article>').join('');
}
if ($('#segundos')) $('#segundos').innerHTML = D.segundos.map(s => '<li>' + esc(s) + '</li>').join('');
if ($('#chips-com')) $('#chips-com').innerHTML = D.menus.filter(m => m.comunion).map(m => '<a href="menus-especiales.html#menu-' + esc(m.id) + '">' + esc(m.nombre) + ' · ' + eur(m.precio) + '</a>').join('');

// Salones
if ($('#salones-list')) $('#salones-list').innerHTML = D.salones.map(s =>
  '<figure class="salon"><div class="photo"><img data-photo="' + esc(s.fotos[0]) + '|' + esc(s.fotos[1]) + '" alt="' + esc(s.nombre) + '" loading="lazy"></div>' +
  '<figcaption><h3>' + esc(s.nombre) + '</h3><p>' + esc(s.texto) + (s.pax ? ' · ' + esc(s.pax) : '') + (D.salonesTbc ? TBC : '') + '</p></figcaption></figure>').join('');

$$('img[data-photo]').forEach(img => loadPhoto(img, photoSrcs(img.dataset.photo)));

// Base de datos (Google Sheets vía Apps Script). Si no hay URL en data.js, no se guarda nada.
const API = D.servidor && D.servidor.url;
const guardar = (datos, keepalive) => API
  ? fetch(API, { method: 'POST', body: JSON.stringify(datos), keepalive: !!keepalive }).then(r => r.json())
  : Promise.reject(new Error('sin servidor'));
const okEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const okTel = s => digits(s).length >= 9;

// Suscripción al menú semanal
const subs = $('#subs');
if (subs) {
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
    if (!API) {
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
}

// Reservas: calendario, personas y hora
const form = $('#form');
if (form) {
  const q = new URLSearchParams(location.search);
  if (q.get('motivo') && [...$('#f-tipo').options].some(o => o.value === q.get('motivo'))) $('#f-tipo').value = q.get('motivo');
  if (q.get('menu')) $('#f-msg').value = 'Me interesa el ' + q.get('menu') + '.';

  const pax = $('#f-pax');
  pax.innerHTML = Array.from({ length: 20 }, (_, i) => '<option value="' + (i + 1) + '"' + (i === 1 ? ' selected' : '') + '>' + (i + 1) + (i ? ' personas' : ' persona') + '</option>').join('') +
    '<option value="Más de 20">Más de 20 (grupo)</option>';
  const horas = (D.reservas && D.reservas.horas) || ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30'];
  $('#f-hora').innerHTML = '<option value="">Seleccione</option>' + horas.map(h => '<option>' + esc(h) + '</option>').join('');

  // Calendario
  const cal = $('#cal'), fecha = $('#f-fecha');
  const hoyD = new Date(); hoyD.setHours(12, 0, 0, 0);
  let mes = new Date(hoyD.getFullYear(), hoyD.getMonth(), 1);
  const limite = new Date(hoyD.getFullYear(), hoyD.getMonth() + 6, 1);
  const pintar = () => {
    const y = mes.getFullYear(), m = mes.getMonth();
    const offset = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    let h = '<div class="cal-h"><button type="button" data-m="-1" aria-label="Mes anterior"' + (mes <= new Date(hoyD.getFullYear(), hoyD.getMonth(), 1) ? ' disabled' : '') + '>‹</button>' +
      '<b>' + (t => t.charAt(0).toUpperCase() + t.slice(1))(mes.toLocaleDateString('es-ES', { month: 'long' })) + ' ' + y + '</b>' +
      '<button type="button" data-m="1" aria-label="Mes siguiente"' + (new Date(y, m + 1, 1) >= limite ? ' disabled' : '') + '>›</button></div><div class="cal-g">' +
      ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => '<span class="dw">' + d + '</span>').join('') + '<span></span>'.repeat(offset);
    for (let d = 1; d <= n; d++) {
      const f = iso(new Date(y, m, d)), pasado = f < hoy;
      h += '<button type="button" data-f="' + f + '"' + (pasado ? ' disabled' : '') + (f === hoy ? ' class="hoy"' : '') + ' aria-pressed="' + (fecha.value === f) + '">' + d + '</button>';
    }
    cal.innerHTML = h + '</div><p class="cal-sel" id="cal-sel">' + (fecha.value ? 'Has elegido el <b>' + esc(fdate(fecha.value).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })) + '</b>' : 'Elige un día en el calendario') + '</p>';
  };
  cal.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.m) mes = new Date(mes.getFullYear(), mes.getMonth() + +b.dataset.m, 1);
    if (b.dataset.f) fecha.value = b.dataset.f;
    pintar();
  });
  pintar();

  let via = 'wa';
  $$('#form [data-via]').forEach(b => b.addEventListener('click', () => via = b.dataset.via));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = $('#f-err'), nombre = $('#f-nombre').value.trim();
    if (!fecha.value) { err.textContent = 'Elige el día en el calendario.'; cal.querySelector('button:not([disabled])[data-f]')?.focus(); return; }
    if (!nombre) { err.textContent = 'Escribe tu nombre para poder responderte.'; $('#f-nombre').focus(); return; }
    if (($('#f-menu').checked || $('#f-pub').checked) && !okTel($('#f-tel').value) && !okEmail($('#f-email').value.trim())) {
      err.textContent = 'Para enviarte el menú u ofertas, déjanos tu teléfono o tu correo.'; $('#f-tel').focus(); return;
    }
    err.textContent = '';
    const hora = $('#f-hora').value;
    const fechaTxt = fdate(fecha.value).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    const mensaje = (hora ? 'Hora: ' + hora + '. ' : '') + $('#f-msg').value.trim();
    const txt = 'Hola, soy ' + nombre + '. ' + $('#f-tipo').value + ' para ' + pax.value + ' personas, ' + fechaTxt + (hora ? ' a las ' + hora : '') + '.\n' + $('#f-msg').value.trim();
    const url = via === 'wa' ? waLink(txt) : 'mailto:' + C.email + '?subject=' + encodeURIComponent($('#f-tipo').value + ' - ' + nombre) + '&body=' + encodeURIComponent(txt);
    const w = window.open(url, '_blank');
    if (API) guardar({
      tipo: 'reserva', via, nombre, telefono: $('#f-tel').value.trim(), email: $('#f-email').value.trim(),
      fecha: fecha.value, personas: pax.value, motivo: $('#f-tipo').value, mensaje,
      menu: $('#f-menu').checked, publicidad: $('#f-pub').checked, web: $('#f-web').value,
    }, true).catch(() => {});
    if (!w) location.href = url;
  });
}
}
