/* =========================================================
   ASADOR SOTERO — pequeña base de datos en Google Sheets
   ---------------------------------------------------------
   Guarda las reservas y los suscriptores del menú semanal en
   una hoja de cálculo de Google, y cada lunes envía el menú
   por correo (y por WhatsApp si se configura).

   Instalación: lee servidor/LEEME.md. En resumen:
   1. Crea una hoja de Google, menú Extensiones → Apps Script.
   2. Pega este archivo entero y guarda.
   3. Ejecuta la función  instalar  (una sola vez).
   4. Implementar → Nueva implementación → Aplicación web
      (Ejecutar como: yo · Quién tiene acceso: cualquier usuario).
   5. Copia la URL que termina en /exec en js/data.js → servidor.url
   6. Panel de administración (admin.html): en Configuración del
      proyecto → Propiedades del script, añade ADMIN_USUARIO y
      ADMIN_CLAVE con el usuario y la contraseña que quieras.
   ========================================================= */

const CONFIG = {
  // Web pública y archivo con el menú del día (el mismo que edita Pedro cada semana)
  WEB: 'https://preguero1.github.io/RestauranteSotero/',
  DATA_JS: 'https://preguero1.github.io/RestauranteSotero/js/data.js',
  // A quién avisar del resumen de cada envío (vacío = el dueño de la hoja)
  AVISOS: '',
  NOMBRE: 'Asador Sotero',
  // Día y hora del envío automático (hora de Madrid, la de la hoja)
  HORA_ENVIO: 10,
  // WhatsApp automático (opcional). Sin estos datos, el resumen del lunes trae
  // el texto listo para pegar en una lista de difusión de WhatsApp Business.
  // Se guardan en Configuración del proyecto → Propiedades del script:
  //   WA_TOKEN, WA_PHONE_ID, WA_PLANTILLA (por defecto menu_semanal), WA_IDIOMA (es)
  WA_API: 'https://graph.facebook.com/v23.0/',
};

const HOJAS = {
  Reservas: ['Recibida', 'Nombre', 'Teléfono', 'Email', 'Fecha reserva', 'Personas', 'Motivo', 'Mensaje', 'Enviada por', 'Acepta publicidad'],
  Suscriptores: ['Alta', 'Nombre', 'Email', 'WhatsApp', 'Canal', 'Estado', 'Código', 'Origen', 'Último envío'],
  Envios: ['Fecha', 'Tipo', 'Canal', 'Destino', 'Resultado'],
};

/* ---------- Instalación ---------- */

function instalar() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone('Europe/Madrid');
  Object.keys(HOJAS).forEach(nombre => {
    const h = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
    if (h.getLastRow() === 0) {
      h.appendRow(HOJAS[nombre]);
      h.getRange(1, 1, 1, HOJAS[nombre].length).setFontWeight('bold').setBackground('#5b1a1e').setFontColor('#ffffff');
      h.setFrozenRows(1);
    }
  });
  const sobra = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (sobra && sobra.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sobra);

  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'enviarMenuSemanal')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('enviarMenuSemanal').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(CONFIG.HORA_ENVIO).inTimezone('Europe/Madrid').create();
  Logger.log('Listo: hojas creadas y envío programado los lunes a las ' + CONFIG.HORA_ENVIO + ':00.');
}

/* ---------- Recepción desde la web ---------- */

function doPost(e) {
  let d = {};
  try { d = JSON.parse((e.postData && e.postData.contents) || '{}'); } catch (err) { return json({ ok: false, error: 'formato' }); }
  if (d.web) return json({ ok: true }); // campo trampa: lo rellenan los robots
  if (d.tipo === 'admin') {
    try { return json(admin(d)); } catch (err) { return json({ ok: false, error: 'interno', detalle: err.message }); }
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (d.tipo === 'reserva') return json(guardarReserva(d));
    if (d.tipo === 'suscripcion') return json(guardarSuscriptor(d));
    return json({ ok: false, error: 'tipo' });
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.accion === 'baja' && p.c) {
    const ok = darDeBaja(p.c);
    return pagina(ok ? 'Te has dado de baja' : 'Enlace no válido',
      ok ? 'Ya no recibirás el menú semanal. Si cambias de idea, puedes apuntarte de nuevo en la web.' : 'No encontramos tu suscripción. Escríbenos y te damos de baja a mano.');
  }
  return pagina(CONFIG.NOMBRE, 'Servicio de reservas y menú semanal en funcionamiento.');
}

function guardarReserva(d) {
  const nombre = txt(d.nombre, 80);
  if (!nombre) return { ok: false, error: 'nombre' };
  const email = limpiaEmail(d.email), tel = limpiaTel(d.telefono);
  hoja('Reservas').appendRow([new Date(), nombre, tel, email, txt(d.fecha, 20), txt(d.personas, 5), txt(d.motivo, 60),
    txt(d.mensaje, 1000), d.via === 'mail' ? 'Correo' : 'WhatsApp', d.publicidad ? 'Sí' : 'No'].map(seguro));
  // Si además pidió recibir el menú, lo apuntamos
  if (d.menu && (email || tel)) guardarSuscriptor({ nombre: nombre, email: email, whatsapp: tel, canal: email ? 'email' : 'whatsapp', origen: 'reserva' });
  return { ok: true };
}

function guardarSuscriptor(d) {
  const email = limpiaEmail(d.email), wa = limpiaTel(d.whatsapp);
  let canal = d.canal === 'whatsapp' || d.canal === 'ambos' ? d.canal : 'email';
  if (canal !== 'whatsapp' && !email) return { ok: false, error: 'email' };
  if (canal !== 'email' && !wa) return { ok: false, error: 'whatsapp' };
  const h = hoja('Suscriptores'), filas = h.getDataRange().getValues();
  for (let i = 1; i < filas.length; i++) {
    const f = filas[i];
    if ((email && String(f[2]).toLowerCase() === email) || (wa && limpiaTel(f[3]) === wa)) {
      // Ya existía: actualiza datos y lo reactiva
      h.getRange(i + 1, 2, 1, 5).setValues([[seguro(txt(d.nombre, 80) || f[1]), email || f[2], seguro(wa || f[3]), canal, 'Activo']]);
      return { ok: true, repetido: true };
    }
  }
  h.appendRow([new Date(), txt(d.nombre, 80), email, wa, canal, 'Activo', Utilities.getUuid(), txt(d.origen || 'web', 20), ''].map(seguro));
  return { ok: true };
}

function darDeBaja(codigo) {
  const h = hoja('Suscriptores'), filas = h.getDataRange().getValues();
  for (let i = 1; i < filas.length; i++) {
    if (filas[i][6] === codigo) { h.getRange(i + 1, 6).setValue('Baja'); return true; }
  }
  return false;
}

/* ---------- Envío del menú (cada lunes) ---------- */

function enviarMenuSemanal() { enviarMenu_(false); }
// Ejecútala a mano si el lunes el menú aún no estaba subido a la web.
function enviarMenuAhora() { enviarMenu_(true); }
// Envía el correo solo a ti, para ver cómo queda.
function probarMenu() {
  const m = leerMenu();
  const c = correoMenu(m, CONFIG.WEB);
  MailApp.sendEmail({ to: avisos(), subject: '[Prueba] ' + c.asunto, htmlBody: c.html, body: c.texto, name: CONFIG.NOMBRE });
}

function enviarMenu_(forzar) {
  const m = leerMenu();
  const lunes = lunesDe(new Date());
  const domingo = new Date(lunes.getTime() + 6 * 864e5);
  const deEstaSemana = m.dias.some(d => { const f = new Date(d.fecha + 'T12:00:00'); return f >= lunes && f <= domingo; });
  if (!deEstaSemana && !forzar) {
    MailApp.sendEmail(avisos(), 'Menú semanal NO enviado: la web aún tiene el de la semana ' + m.semana,
      'Hoy no se ha enviado el menú porque la web todavía muestra el de la semana ' + m.semana + '.\n\n' +
      'Cuando subas el menú nuevo, entra en el panel de administración de la web y pulsa «Enviar a todos».');
    return null;
  }
  const h = hoja('Suscriptores'), filas = h.getDataRange().getValues();
  const urlBaja = ScriptApp.getService().getUrl();
  const props = PropertiesService.getScriptProperties();
  const waToken = props.getProperty('WA_TOKEN'), waPhone = props.getProperty('WA_PHONE_ID');
  const res = { email: 0, wa: 0, errores: [], waPendientes: [] };
  const ahora = new Date();

  for (let i = 1; i < filas.length; i++) {
    const [, nombre, email, wa, canal, estado, codigo] = filas[i];
    if (estado !== 'Activo') continue;
    let enviado = false;
    if (email && canal !== 'whatsapp') {
      if (MailApp.getRemainingDailyQuota() < 2) { res.errores.push(email + ': cupo diario de correos agotado'); }
      else {
        try {
          const c = correoMenu(m, urlBaja ? urlBaja + '?accion=baja&c=' + encodeURIComponent(codigo) : '');
          MailApp.sendEmail({ to: String(email), subject: c.asunto, htmlBody: c.html, body: c.texto, name: CONFIG.NOMBRE, replyTo: 'info@restaurantesotero.com' });
          res.email++; enviado = true; log('menu', 'email', email, 'ok');
        } catch (err) { res.errores.push(email + ': ' + err.message); log('menu', 'email', email, err.message); }
      }
    }
    if (wa && canal !== 'email') {
      if (waToken && waPhone) {
        const r = enviarWhatsApp(waToken, waPhone, wa, nombre, m);
        if (r === 'ok') { res.wa++; enviado = true; } else res.errores.push(wa + ': ' + r);
        log('menu', 'whatsapp', wa, r);
      } else res.waPendientes.push((nombre ? nombre + ' ' : '') + '+' + wa);
    }
    if (enviado) h.getRange(i + 1, 9).setValue(ahora);
  }
  resumen(m, res);
  return res;
}

function leerMenu() {
  const r = UrlFetchApp.fetch(CONFIG.DATA_JS + '?v=' + Date.now(), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('No se pudo leer ' + CONFIG.DATA_JS + ' (' + r.getResponseCode() + ')');
  const window = {};
  new Function('window', r.getContentText())(window);
  const s = window.SOTERO;
  if (!s || !s.menuDia) throw new Error('data.js no tiene menuDia');
  return s.menuDia;
}

function correoMenu(m, urlBaja) {
  const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dia = f => { const s = Utilities.formatDate(new Date(f + 'T12:00:00'), 'Europe/Madrid', 'u'); return ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][+s] + ' ' + (+f.slice(8)); };
  let html = '', texto = '';
  m.dias.forEach(d => {
    html += '<h3 style="margin:22px 0 6px;color:#5b1a1e;font-family:Georgia,serif">' + e(dia(d.fecha)) + '</h3>';
    texto += '\n' + dia(d.fecha).toUpperCase() + '\n';
    if (d.cerrado) { html += '<p style="margin:0;color:#6e5654">' + e(d.cerrado) + ': sin menú del día</p>'; texto += d.cerrado + '\n'; return; }
    html += '<p style="margin:4px 0 2px;font-weight:bold">Primeros</p><ul style="margin:0 0 6px;padding-left:20px">' + d.primeros.map(x => '<li>' + e(x) + '</li>').join('') + '</ul>' +
      '<p style="margin:4px 0 2px;font-weight:bold">Segundos</p><ul style="margin:0;padding-left:20px">' + d.segundos.map(x => '<li>' + e(x) + '</li>').join('') + '</ul>';
    texto += 'Primeros: ' + d.primeros.join(' · ') + '\nSegundos: ' + d.segundos.join(' · ') + '\n';
  });
  const precio = String(m.precio).replace('.', ',') + ' €';
  const asunto = 'Menú del día de la semana ' + m.semana + ' · ' + CONFIG.NOMBRE;
  const cuerpo = '<div style="max-width:560px;margin:auto;font-family:Arial,sans-serif;color:#241312;line-height:1.45">' +
    '<div style="background:#5b1a1e;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0"><div style="font:26px Georgia,serif">' + e(CONFIG.NOMBRE) + '</div>' +
    '<div>Menú del día · semana ' + e(m.semana) + '</div></div>' +
    '<div style="border:1px solid #e6dad8;border-top:0;padding:4px 24px 22px;border-radius:0 0 14px 14px">' + html +
    '<p style="margin:22px 0 0;background:#f29a2e;padding:10px 14px;border-radius:10px;font-weight:bold">' + e(precio) + ' IVA incluido. ' + e(m.incluye) + '</p>' +
    '<p style="margin:18px 0 0"><a href="' + CONFIG.WEB + '#reservar" style="background:#5b1a1e;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none">Reservar mesa</a></p>' +
    '<p style="margin:18px 0 0;font-size:13px;color:#6e5654">C/ Manuel Marchamalo, 10-12, Madrid · 913 15 97 44</p></div>' +
    (urlBaja ? '<p style="font-size:12px;color:#6e5654;text-align:center">Recibes este correo porque te apuntaste al menú semanal. <a href="' + urlBaja + '">Darme de baja</a></p>' : '') + '</div>';
  texto = CONFIG.NOMBRE + ' · Menú del día, semana ' + m.semana + '\n' + texto + '\n' + precio + ' IVA incluido. ' + m.incluye + '\nReservas: 913 15 97 44 · ' + CONFIG.WEB +
    (urlBaja ? '\n\nDarte de baja: ' + urlBaja : '');
  return { asunto: asunto, html: cuerpo, texto: texto };
}

// Plantilla de WhatsApp aprobada por Meta, con una variable {{1}} = semana. Ejemplo de texto:
// «¡Hola! Ya tienes el menú del día del Asador Sotero de la semana {{1}}: https://preguero1.github.io/RestauranteSotero/#menu-dia»
function enviarWhatsApp(token, phoneId, numero, nombre, m) {
  const props = PropertiesService.getScriptProperties();
  const r = UrlFetchApp.fetch(CONFIG.WA_API + phoneId + '/messages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({
      messaging_product: 'whatsapp', to: String(numero), type: 'template',
      template: {
        name: props.getProperty('WA_PLANTILLA') || 'menu_semanal',
        language: { code: props.getProperty('WA_IDIOMA') || 'es' },
        components: [{ type: 'body', parameters: [{ type: 'text', text: String(m.semana) }] }],
      },
    }),
  });
  return r.getResponseCode() < 300 ? 'ok' : 'error ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 200);
}

function resumen(m, res) {
  let t = 'Menú de la semana ' + m.semana + '\n\nEnviado por correo a ' + res.email + ' personas.\nEnviado por WhatsApp a ' + res.wa + ' personas.\n';
  if (res.errores.length) t += '\nErrores:\n- ' + res.errores.join('\n- ') + '\n';
  if (res.waPendientes.length) {
    t += '\nWhatsApp automático sin configurar. Estas ' + res.waPendientes.length + ' personas quieren el menú por WhatsApp ' +
      '(añádelas a tu lista de difusión de WhatsApp Business):\n- ' + res.waPendientes.join('\n- ') +
      '\n\nTexto para pegar en la lista de difusión:\n---\n' + correoMenu(m, '').texto + '\n---\n';
  }
  MailApp.sendEmail(avisos(), 'Menú semanal enviado (' + (res.email + res.wa) + ' envíos)', t);
}

/* ---------- Campañas ----------
   Para una oferta puntual (Navidad, San Isidro…): escribe el asunto en la celda B1
   y el texto en B2 de una hoja llamada «Campaña», y ejecuta enviarCampana.
   Solo se envía a quien aceptó publicidad en una reserva o está suscrito por correo. */

function enviarCampana() {
  const ss = SpreadsheetApp.getActive();
  const c = ss.getSheetByName('Campaña');
  if (!c) { const n = ss.insertSheet('Campaña'); n.getRange('A1:B2').setValues([['Asunto', ''], ['Texto', '']]); throw new Error('Rellena la hoja «Campaña» (B1 asunto, B2 texto) y vuelve a ejecutar.'); }
  const asunto = String(c.getRange('B1').getValue()).trim(), cuerpo = String(c.getRange('B2').getValue()).trim();
  if (!asunto || !cuerpo) throw new Error('Falta el asunto (B1) o el texto (B2) en la hoja «Campaña».');
  campana_(asunto, cuerpo);
}

function campana_(asunto, cuerpo, soloPrueba) {
  const pie = s => cuerpo + '\n\n' + CONFIG.NOMBRE + ' · 913 15 97 44 · ' + CONFIG.WEB + s;
  if (soloPrueba) {
    MailApp.sendEmail({ to: avisos(), subject: '[Prueba] ' + asunto, body: pie('\n\nDarte de baja: (aquí irá el enlace de baja de cada cliente)'), name: CONFIG.NOMBRE });
    return { enviados: 1, total: 1 };
  }
  const destinos = contactosConPermiso();
  const urlBase = ScriptApp.getService().getUrl();
  let n = 0;
  destinos.forEach((codigo, email) => {
    if (MailApp.getRemainingDailyQuota() < 2) return;
    const baja = codigo && urlBase ? '\n\nDarte de baja: ' + urlBase + '?accion=baja&c=' + encodeURIComponent(codigo) : '\n\nSi no quieres recibir más correos, responde con la palabra BAJA.';
    MailApp.sendEmail({ to: email, subject: asunto, body: pie(baja), name: CONFIG.NOMBRE, replyTo: 'info@restaurantesotero.com' });
    log('campaña', 'email', email, 'ok'); n++;
  });
  MailApp.sendEmail(avisos(), 'Campaña enviada: ' + asunto, 'Enviada a ' + n + ' de ' + destinos.size + ' contactos.' + (n < destinos.size ? ' Se agotó el cupo diario de correos; el resto, mañana.' : ''));
  return { enviados: n, total: destinos.size };
}

function contactosConPermiso() {
  const ss = SpreadsheetApp.getActive(), m = new Map(), bajas = new Set();
  ss.getSheetByName('Suscriptores').getDataRange().getValues().slice(1).forEach(f => {
    const email = String(f[2]).toLowerCase();
    if (!email) return;
    if (f[5] === 'Activo') m.set(email, f[6]); else bajas.add(email);
  });
  ss.getSheetByName('Reservas').getDataRange().getValues().slice(1).forEach(f => {
    const email = String(f[3]).toLowerCase();
    if (email && f[9] === 'Sí' && !m.has(email) && !bajas.has(email)) m.set(email, '');
  });
  return m;
}

/* ---------- Panel de administración (admin.html) ----------
   Usuario y contraseña en Propiedades del script: ADMIN_USUARIO y ADMIN_CLAVE.
   Tras 5 intentos fallidos, el acceso se bloquea 15 minutos. La sesión dura 6 horas. */

function admin(d) {
  const cache = CacheService.getScriptCache();
  if (d.accion === 'login') {
    const fallos = +(cache.get('adm_fallos') || 0);
    if (fallos >= 5) return { ok: false, error: 'bloqueado' };
    const props = PropertiesService.getScriptProperties();
    const u = props.getProperty('ADMIN_USUARIO'), c = props.getProperty('ADMIN_CLAVE');
    if (!u || !c) return { ok: false, error: 'sin_clave' };
    if (String(d.usuario || '').trim().toLowerCase() !== u.trim().toLowerCase() || String(d.clave || '') !== c) {
      cache.put('adm_fallos', String(fallos + 1), 900);
      Utilities.sleep(1500);
      return { ok: false, error: 'credenciales' };
    }
    cache.remove('adm_fallos');
    const token = Utilities.getUuid() + Utilities.getUuid();
    cache.put('adm_' + token, '1', 21600);
    return { ok: true, token: token };
  }
  if (!d.token || !cache.get('adm_' + d.token)) return { ok: false, error: 'sesion' };

  switch (d.accion) {
    case 'salir':
      cache.remove('adm_' + d.token); return { ok: true };
    case 'datos': {
      const ss = SpreadsheetApp.getActive();
      const filas = n => ss.getSheetByName(n).getDataRange().getValues();
      let menu = null;
      try { const m = leerMenu(); menu = { semana: m.semana, dias: m.dias.length }; } catch (err) { menu = { error: err.message }; }
      return {
        ok: true, reservas: filas('Reservas'), suscriptores: filas('Suscriptores'),
        envios: [filas('Envios')[0]].concat(filas('Envios').slice(1).slice(-100)),
        menu: menu, cupo: MailApp.getRemainingDailyQuota(), avisos: avisos(),
        whatsappApi: !!PropertiesService.getScriptProperties().getProperty('WA_TOKEN'),
      };
    }
    case 'estado': {
      const lock = LockService.getScriptLock(); lock.waitLock(20000);
      try {
        const h = hoja('Suscriptores'), f = h.getDataRange().getValues();
        for (let i = 1; i < f.length; i++) if (f[i][6] === d.codigo) { h.getRange(i + 1, 6).setValue(d.estado === 'Activo' ? 'Activo' : 'Baja'); return { ok: true }; }
        return { ok: false, error: 'no_encontrado' };
      } finally { lock.releaseLock(); }
    }
    case 'alta': {
      const lock = LockService.getScriptLock(); lock.waitLock(20000);
      try { return guardarSuscriptor({ nombre: d.nombre, email: d.email, whatsapp: d.whatsapp, canal: d.canal, origen: 'panel' }); }
      finally { lock.releaseLock(); }
    }
    case 'menuPrueba':
      probarMenu(); return { ok: true, a: avisos() };
    case 'enviarMenu': {
      const r = enviarMenu_(true);
      return { ok: true, email: r.email, wa: r.wa, errores: r.errores, waPendientes: r.waPendientes.length };
    }
    case 'campana': {
      const asunto = txt(d.asunto, 150), texto = String(d.texto || '').trim().slice(0, 5000);
      if (!asunto || !texto) return { ok: false, error: 'faltan_datos' };
      return Object.assign({ ok: true }, campana_(asunto, texto, !!d.prueba));
    }
  }
  return { ok: false, error: 'accion' };
}

/* ---------- Utilidades ---------- */

function hoja(n) { const h = SpreadsheetApp.getActive().getSheetByName(n); if (!h) throw new Error('Falta la hoja ' + n + ': ejecuta instalar'); return h; }
function txt(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0009\u000B-\u001F]/g, ' ').trim().slice(0, max); }
// Evita que un texto que empieza por = + - @ se interprete como fórmula
function seguro(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }
function limpiaEmail(v) { const s = txt(v, 120).toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : ''; }
// Teléfono en formato internacional sin "+" (34XXXXXXXXX). Los de 9 cifras se toman como españoles.
function limpiaTel(v) { let s = String(v || '').replace(/\D/g, ''); if (s.startsWith('00')) s = s.slice(2); if (s.length === 9) s = '34' + s; return s.length >= 10 && s.length <= 15 ? s : ''; }
function lunesDe(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function avisos() { return CONFIG.AVISOS || Session.getEffectiveUser().getEmail(); }
function log(tipo, canal, destino, r) { try { hoja('Envios').appendRow([new Date(), tipo, canal, seguro(String(destino)), String(r).slice(0, 300)]); } catch (e) {} }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function pagina(t, p) {
  return HtmlService.createHtmlOutput('<meta name="viewport" content="width=device-width,initial-scale=1"><div style="font-family:Arial,sans-serif;max-width:480px;margin:60px auto;padding:0 20px;color:#241312">' +
    '<h1 style="font-family:Georgia,serif;color:#5b1a1e">' + t + '</h1><p>' + p + '</p><p><a href="' + CONFIG.WEB + '">Volver a la web del Asador Sotero</a></p></div>').setTitle(t);
}
