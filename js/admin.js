/* Panel de administración del Asador Sotero.
   Los datos están en la hoja de Google; esta página solo los pide al programa
   de Apps Script, que comprueba el usuario y la contraseña. */
{
const API = window.SOTERO && SOTERO.servidor && SOTERO.servidor.url;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'sotero-admin';
let token = sessionStorage.getItem(KEY) || '';
let D = null; // datos cargados

const ERRORES = {
  credenciales: 'Usuario o contraseña incorrectos.',
  bloqueado: 'Demasiados intentos fallidos. Espera 15 minutos.',
  sin_clave: 'Falta poner ADMIN_USUARIO y ADMIN_CLAVE en las propiedades del script (ver servidor/LEEME.md).',
  sesion: 'La sesión ha caducado. Vuelve a entrar.',
  faltan_datos: 'Falta el asunto o el texto.',
  email: 'El correo no es válido.', whatsapp: 'El número de WhatsApp no es válido.',
};
const msgError = e => ERRORES[e] || 'Error: ' + e;

async function api(accion, datos = {}) {
  if (!API) throw new Error('No hay servidor configurado en js/data.js');
  const r = await fetch(API, { method: 'POST', body: JSON.stringify(Object.assign({ tipo: 'admin', accion, token }, datos)) });
  const j = await r.json();
  if (!j.ok && j.error === 'sesion') { salir(true); throw new Error(msgError('sesion')); }
  if (!j.ok) throw new Error(j.detalle ? j.detalle : msgError(j.error));
  return j;
}

/* ---------- Fechas ---------- */
const comoFecha = v => {
  if (v instanceof Date) return v;
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return new Date(v + 'T12:00');
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) return new Date(v);
  return null;
};
const fDia = v => { const d = comoFecha(v); return d ? d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : esc(v); };
const fHora = v => { const d = comoFecha(v); return d ? d.toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : esc(v); };
const clave = d => { const x = comoFecha(d); return x ? x.getFullYear() * 1e4 + (x.getMonth() + 1) * 100 + x.getDate() : 0; };
const hoyClave = clave(new Date());

/* ---------- Acceso ---------- */
$('#login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('button', e.target), err = $('#l-err');
  btn.disabled = true; err.textContent = '';
  try {
    const j = await api('login', { usuario: $('#l-user').value, clave: $('#l-pass').value });
    token = j.token; sessionStorage.setItem(KEY, token);
    $('#l-pass').value = '';
    entrar();
  } catch (ex) { err.textContent = ex.message; }
  btn.disabled = false;
});
function salir(caducada) {
  if (token && !caducada) api('salir').catch(() => {});
  token = ''; sessionStorage.removeItem(KEY); D = null;
  $('#panel').hidden = true; $('#salir').hidden = true; $('#login').hidden = false;
  if (caducada) $('#l-err').textContent = msgError('sesion');
}
$('#salir').addEventListener('click', () => salir());
function entrar() { $('#login').hidden = true; $('#panel').hidden = false; $('#salir').hidden = false; cargar(); }

/* ---------- Pestañas ---------- */
$('.adm-tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('.adm-tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
  $$('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab);
});

const status = (t, bad) => { const s = $('#status'); s.textContent = t; s.classList.toggle('bad', !!bad); };

async function cargar() {
  status('Cargando datos…');
  try { D = await api('datos'); status(''); pintar(); }
  catch (ex) { status(ex.message, true); }
}

/* ---------- Pintar ---------- */
// Columnas de la hoja: Reservas [Recibida, Nombre, Teléfono, Email, Fecha reserva, Personas, Motivo, Mensaje, Enviada por, Acepta publicidad]
// Suscriptores [Alta, Nombre, Email, WhatsApp, Canal, Estado, Código, Origen, Último envío]
const reservas = () => D.reservas.slice(1).reverse();
const clientes = () => D.suscriptores.slice(1).reverse();
const telLink = t => { const s = String(t || '').replace(/\D/g, ''); return s ? `<a href="https://wa.me/${s}" target="_blank" rel="noopener">+${esc(s)}</a>` : ''; };
const mailLink = m => m ? `<a href="mailto:${esc(m)}">${esc(m)}</a>` : '';
const tabla = (cab, filas) => filas.length
  ? `<table class="tbl"><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${filas.join('')}</tbody></table>`
  : '<p class="empty">No hay nada que mostrar.</p>';

function filaReserva(r) {
  return `<tr><td class="nw">${fDia(r[4])}</td><td>${esc(r[1])}</td><td class="nw">${esc(r[5])}</td><td>${esc(r[6])}</td>
    <td class="nw">${telLink(r[2])}</td><td>${mailLink(r[3])}</td><td class="msg">${esc(r[7])}</td>
    <td class="nw">${esc(r[9])}</td><td class="nw muted">${fHora(r[0])}</td></tr>`;
}
const CAB_RES = ['Fecha', 'Nombre', 'Pers.', 'Motivo', 'Teléfono', 'Correo', 'Mensaje', 'Publicidad', 'Recibida'];

function pintarReservas() {
  const q = $('#q-res').value.trim().toLowerCase(), prox = $('#solo-prox').checked;
  let rs = reservas();
  if (prox) rs = rs.filter(r => clave(r[4]) >= hoyClave).sort((a, b) => clave(a[4]) - clave(b[4]));
  if (q) rs = rs.filter(r => r.join(' ').toLowerCase().includes(q));
  $('#t-reservas').innerHTML = tabla(CAB_RES, rs.map(filaReserva));
}

function pintarClientes() {
  const q = $('#q-cli').value.trim().toLowerCase(), est = $('#f-estado').value;
  let cs = clientes();
  if (est) cs = cs.filter(c => c[5] === est);
  if (q) cs = cs.filter(c => c.join(' ').toLowerCase().includes(q));
  $('#t-clientes').innerHTML = tabla(['Nombre', 'Correo', 'WhatsApp', 'Recibe por', 'Estado', 'Alta', 'Origen', 'Último envío', ''],
    cs.map(c => `<tr><td>${esc(c[1])}</td><td>${mailLink(c[2])}</td><td class="nw">${telLink(c[3])}</td><td>${esc({ email: 'Correo', whatsapp: 'WhatsApp', ambos: 'Los dos' }[c[4]] || c[4])}</td>
      <td><span class="pill${c[5] === 'Activo' ? '' : ' off'}">${esc(c[5])}</span></td><td class="nw muted">${fDia(c[0])}</td><td class="muted">${esc(c[7])}</td>
      <td class="nw muted">${c[8] ? fHora(c[8]) : ''}</td>
      <td><button data-codigo="${esc(c[6])}" data-estado="${c[5] === 'Activo' ? 'Baja' : 'Activo'}">${c[5] === 'Activo' ? 'Dar de baja' : 'Reactivar'}</button></td></tr>`));
}

function conPermiso() {
  const m = new Set(), bajas = new Set();
  D.suscriptores.slice(1).forEach(f => { const e = String(f[2]).toLowerCase(); if (!e) return; f[5] === 'Activo' ? m.add(e) : bajas.add(e); });
  D.reservas.slice(1).forEach(f => { const e = String(f[3]).toLowerCase(); if (e && f[9] === 'Sí' && !bajas.has(e)) m.add(e); });
  return m.size;
}

function pintar() {
  const rs = reservas(), cs = clientes(), act = cs.filter(c => c[5] === 'Activo');
  const proximas = rs.filter(r => clave(r[4]) >= hoyClave).sort((a, b) => clave(a[4]) - clave(b[4]));
  const semana = rs.filter(r => comoFecha(r[0]) && (new Date() - comoFecha(r[0])) < 7 * 864e5).length;
  const stat = (n, t) => `<div class="stat"><b>${n}</b><span>${t}</span></div>`;
  $('#stats').innerHTML =
    stat(proximas.length, 'reservas próximas') + stat(semana, 'reservas recibidas en 7 días') + stat(rs.length, 'reservas en total') +
    stat(act.filter(c => c[4] !== 'whatsapp').length, 'reciben el menú por correo') + stat(act.filter(c => c[4] !== 'email').length, 'lo quieren por WhatsApp') +
    stat(conPermiso(), 'contactos para campañas') + stat(D.cupo, 'correos que quedan hoy');
  $('#proximas').innerHTML = tabla(CAB_RES, proximas.slice(0, 15).map(filaReserva));
  pintarReservas(); pintarClientes();
  const m = D.menu || {};
  $('#menu-info').innerHTML = m.error ? '<span class="err">No se pudo leer el menú de la web: ' + esc(m.error) + '</span>'
    : 'En la web está el menú de la semana <b>' + esc(m.semana) + '</b>. Se enviará por correo a <b>' + act.filter(c => c[4] !== 'whatsapp').length + '</b> personas' +
      (D.whatsappApi ? ' y por WhatsApp a <b>' + act.filter(c => c[4] !== 'email').length + '</b>.' : '. Las ' + act.filter(c => c[4] !== 'email').length + ' de WhatsApp te llegan en el resumen para tu lista de difusión.');
  $('#camp-info').textContent = 'Se enviará a ' + conPermiso() + ' contactos que han dado permiso. Hoy quedan ' + D.cupo + ' correos disponibles. La prueba llega a ' + D.avisos + '.';
}

$('#q-res').addEventListener('input', pintarReservas);
$('#solo-prox').addEventListener('change', pintarReservas);
$('#q-cli').addEventListener('input', pintarClientes);
$('#f-estado').addEventListener('change', pintarClientes);

$('#t-clientes').addEventListener('click', async e => {
  const b = e.target.closest('button[data-codigo]'); if (!b) return;
  b.disabled = true;
  try {
    await api('estado', { codigo: b.dataset.codigo, estado: b.dataset.estado });
    const c = D.suscriptores.find(f => f[6] === b.dataset.codigo); if (c) c[5] = b.dataset.estado;
    pintar(); status(b.dataset.estado === 'Baja' ? 'Cliente dado de baja.' : 'Cliente reactivado.');
  } catch (ex) { status(ex.message, true); b.disabled = false; }
});

$('#alta-form').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('button', e.target); btn.disabled = true; $('#a-err').textContent = '';
  try {
    await api('alta', { nombre: $('#a-nombre').value, canal: $('#a-canal').value, email: $('#a-email').value, whatsapp: $('#a-wa').value });
    e.target.reset(); await cargar(); status('Cliente añadido.');
  } catch (ex) { $('#a-err').textContent = ex.message; }
  btn.disabled = false;
});

/* ---------- CSV ---------- */
$$('[data-csv]').forEach(b => b.addEventListener('click', () => {
  if (!D) return;
  const filas = b.dataset.csv === 'reservas' ? D.reservas : D.suscriptores.map(f => f.filter((_, i) => i !== 6));
  const celda = v => { const d = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v) ? new Date(v).toLocaleString('es-ES') : v; return '"' + String(d == null ? '' : d).replace(/"/g, '""') + '"'; };
  const csv = '\ufeff' + filas.map(f => f.map(celda).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = b.dataset.csv + '-sotero-' + new Date().toISOString().slice(0, 10) + '.csv';
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}));

/* ---------- Envíos ---------- */
const dlg = $('#confirm');
const confirmar = txt => new Promise(res => {
  $('#confirm-txt').textContent = txt;
  dlg.returnValue = '';
  dlg.addEventListener('close', () => res(dlg.returnValue === 'si'), { once: true });
  dlg.showModal();
});
const resultado = (el, t, bad) => { el.textContent = t; el.className = 'adm-result ' + (bad ? 'bad' : 'ok'); };

$('#menu-prueba').addEventListener('click', async e => {
  const b = e.currentTarget, out = $('#menu-res'); b.disabled = true; resultado(out, 'Enviando…');
  try { const j = await api('menuPrueba'); resultado(out, 'Prueba enviada a ' + j.a + '.'); }
  catch (ex) { resultado(out, ex.message, true); }
  b.disabled = false;
});
$('#menu-todos').addEventListener('click', async e => {
  const b = e.currentTarget, out = $('#menu-res');
  if (!await confirmar('¿Enviar ahora el menú de la semana ' + (D.menu && D.menu.semana || '') + ' a todos los suscriptores?')) return;
  b.disabled = true; resultado(out, 'Enviando… puede tardar un minuto.');
  try {
    const j = await api('enviarMenu');
    resultado(out, 'Enviado por correo a ' + j.email + ' personas' + (j.wa ? ' y por WhatsApp a ' + j.wa : '') + '.' +
      (j.waPendientes ? '\nTe ha llegado un correo con las ' + j.waPendientes + ' personas de WhatsApp y el texto para tu lista de difusión.' : '') +
      (j.errores.length ? '\nErrores:\n' + j.errores.join('\n') : ''), j.errores.length > 0);
    cargar();
  } catch (ex) { resultado(out, ex.message, true); }
  b.disabled = false;
});

let prueba = false;
$$('#camp-form [data-prueba]').forEach(b => b.addEventListener('click', () => prueba = !!b.dataset.prueba));
$('#camp-form').addEventListener('submit', async e => {
  e.preventDefault();
  const out = $('#camp-res'), asunto = $('#c-asunto').value.trim(), texto = $('#c-texto').value.trim();
  $('#c-err').textContent = '';
  if (!asunto || !texto) { $('#c-err').textContent = msgError('faltan_datos'); return; }
  if (!prueba && !await confirmar('¿Enviar la campaña «' + asunto + '» a ' + conPermiso() + ' contactos? No se puede deshacer.')) return;
  const bs = $$('button', e.target); bs.forEach(b => b.disabled = true); resultado(out, 'Enviando…');
  try {
    const j = await api('campana', { asunto, texto, prueba });
    resultado(out, prueba ? 'Prueba enviada a ' + D.avisos + '.' : 'Campaña enviada a ' + j.enviados + ' de ' + j.total + ' contactos.' +
      (j.enviados < j.total ? ' Se acabó el cupo de correos de hoy.' : ''), !prueba && j.enviados < j.total);
    if (!prueba) cargar();
  } catch (ex) { resultado(out, ex.message, true); }
  bs.forEach(b => b.disabled = false);
});

if (!API) $('#l-err').textContent = 'Falta la URL del servidor en js/data.js.';
if (token) entrar();
}
