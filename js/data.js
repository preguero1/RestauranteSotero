/* =========================================================
   DATOS DE LA WEB — edita este archivo para cambiar textos,
   precios, menús o fotos sin tocar el diseño.
   Los campos marcados con  tbc: true  se muestran con la
   etiqueta "Por confirmar" hasta que los revises.
   ========================================================= */
const ORIGEN = 'https://restaurantesotero.com/wp-content/uploads/';

window.SOTERO = {
  // Base de datos de reservas y suscriptores (Google Sheets). Pega aquí la URL
  // de la aplicación web de Apps Script (termina en /exec). Ver servidor/LEEME.md.
  // Si está vacía, la web funciona igual pero no guarda nada.
  servidor: { url: 'https://script.google.com/macros/s/AKfycbw_DLLCwddQAkSOSENNWpqnURFNLxAepe4vUMTJB5_RxdeRGqCaeBpsuVrfsuUXo4cSKg/exec' },

  // Banner de la portada: desaparece solo después de esta fecha
  avisoReyes: { hasta: '2027-01-06' },

  // Horas que se pueden elegir al reservar (revísalas con el horario real)
  reservas: { horas: ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30'] },

  contacto: {
    telefono: '913 15 97 44',
    telefono2: '917 33 91 63',
    whatsapp: '676 665 024',
    email: 'info@restaurantesotero.com',
    direccion: 'C/ Manuel Marchamalo, 10-12, 28029 Madrid',
    referencia: 'Frente al n.º 19 de C/ Pinos Altas',
    parking: 'Parking en el Hotel Caballero Errante',
    facebook: 'https://www.facebook.com/restaurantesotero',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Asador+Sotero+Calle+Manuel+Marchamalo+12+Madrid',
    // Horario: no aparece en la web actual. Revísalo y quita tbc.
    horario: [
      ['Lunes a viernes', '13:00 – 16:30'],
      ['Sábados', '13:00 – 16:30'],
      ['Domingos y festivos', '13:00 – 16:30'],
    ],
    horarioTbc: true,
  },

  // Menú del día: cada semana cambia "semana", "dias" (fecha AAAA-MM-DD) y los platos.
  // Para un día sin menú, pon  cerrado: 'Festivo'
  menuDia: {
    semana: 'del 7 al 11 de diciembre',
    precio: 16,
    incluye: 'Con chupito de sorbete al cava, postre y café',
    dias: [
      { fecha: '2026-12-07', cerrado: 'Festivo' },
      { fecha: '2026-12-08', cerrado: 'Festivo' },
      { fecha: '2026-12-09',
        primeros: ['Ensalada tropical con salsa rosa', 'Pochas a la vinagreta con bonito', 'Salmón ahumado con salsa tártara', 'Sopa de cocido', 'Judías verdes salteadas con ajo y jamón', 'Crema de calabacín con picatostes'],
        segundos: ['Cocido madrileño completo', 'Pluma ibérica a la parrilla con fritada de ajos y patatas fritas', 'Emperador a la plancha con ajo, aceite y rodaja de tomate', 'Chipirones guisados con verduras y patatas paja'] },
      { fecha: '2026-12-10',
        primeros: ['Ensalada de pasta con bonito, tomate, cebolla y maíz', 'Ensalada campera', 'Ensaladilla rusa', 'Paella mixta de pollo y marisco', 'Menestra de verduras salteadas con ajo y jamón', 'Lentejas guisadas con chorizo y tocino'],
        segundos: ['Secreto ibérico a la parrilla con salsa de boletus y patatas paja', 'Pollo al ajillo con patatas fritas', 'Gallo a la andaluza con ensalada', 'Huevos rotos'] },
      { fecha: '2026-12-11',
        primeros: ['Ensalada mediterránea', 'Langostinos cocidos con mahonesa', 'Tomate en rodajas con bonito, cebolla y aliño casero', 'Judías pintas con chorizo y tocino', 'Guisantes salteados con ajo y jamón', 'Rollitos de primavera con salsa agridulce'],
        segundos: ['Bistec de ternera a la plancha con patatas fritas', 'Cinta de lomo a la plancha con puré de patata', 'Calamares a la andaluza con rodaja de tomate', 'Dorada a la bilbaína con cachelos'] },
    ],
  },

  carta: [
    { cat: 'Para picar', items: [
      ['Jamón ibérico de bellota', 25],
      ['Rueda de embutidos ibéricos', 25],
      ['Calamares de anzuelo, a la romana o a la plancha', 17],
      ['Habas con huevo frito', 14],
      ['Parrillada de verduras de temporada', 15],
      ['Morcilla de Burgos', 10],
      ['Pulpo a la gallega', 24],
      ['Croquetas caseras de jamón', 12],
      ['Matanza de pueblo: chorizo, morcilla y picadillo', 12],
      ['Queso de cabra empanado sobre compota de manzana', 16],
      ['Revuelto de setas y jamón con patatas paja', 15],
      ['Pan', 2.5],
    ]},
    { cat: 'Mariscos y ensaladas', items: [
      ['Parrillada de mariscos (mín. 2 personas)', 55],
      ['Gambas blancas de Huelva a la plancha', 29],
      ['Langostinos a la plancha', 25],
      ['Fuente de gambón a la plancha', 15],
      ['Timbal de ensaladilla rusa con langostinos y gambas', 15],
      ['Ensalada del asador', 12],
      ['Tomate pelado con ventresca y aliño casero', 15],
    ]},
    { cat: 'Sopas y arroces', nota: 'Arroces por encargo. Precio por persona, mínimo 2 personas.', items: [
      ['Sopa castellana', 7],
      ['Sopa de fideos', 7],
      ['Gazpacho andaluz con guarnición', 7],
      ['Arroz caldoso con bogavante', 24],
      ['Arroz con carabineros', 24],
      ['Arroz negro con puntillas y almejas', 20],
      ['Arroz marinero al estilo del patrón', 20],
      ['Paella', 20],
    ]},
    { cat: 'Horno de leña y brasa', nota: 'Todas las carnes se sirven con guarnición.', items: [
      ['Paletilla o pierna de cordero lechal asado', 22],
      ['¼ de cochinillo asado', 40],
      ['Ración de cochinillo asado', 22],
      ['Chuletillas de cordero lechal a la parrilla', 22],
      ['Entrecot de cebón de la Sierra de Guadarrama', 22],
      ['Solomillo de cebón a la brasa', 24],
      ['Solomillo de cebón relleno de queso de cabra, con setas y patatas paja', 24],
      ['Churrasco de cebón de la Sierra de Guadarrama', 24],
    ]},
    { cat: 'Pescados', nota: 'Otros pescados según mercado.', items: [
      ['Lomos de merluza de pincho al gusto', 22],
      ['Merluza Sotero rellena de gambas, gratinada sobre coulis de espinacas', 22],
      ['Bacalao a la vizcaína', 22],
      ['Lubina a la plancha con setas y almejas de Carril', 22],
      ['Dorada a la plancha con fritada de pimientos y langostinos', 22],
    ]},
    { cat: 'Postres caseros', items: [
      ['Filloas rellenas de crema inglesa, con chocolate caliente y helado', 6],
      ['Tarta de queso casera', 5],
      ['Flan de huevo casero', 5],
      ['Sorbete de limón al cava', 5],
      ['Helados al gusto', 5],
      ['Fruta del tiempo', 5],
      ['Postre Sotero: surtido de nuestros postres', 12],
    ]},
  ],

  asados: [
    ['Paletilla de cordero lechal', 'Asada al estilo de Aranda', 24],
    ['Pierna de cordero lechal', 'Asada al estilo de Aranda', 22],
    ['Cordero lechal entero', 'Aprox. 8 personas', 170],
    ['Ración de cochinillo asado', 'Al horno de leña', 22],
    ['Cochinillo entero', 'Aprox. 8 personas', 125],
    ['Cabrito asado entero', 'Aprox. 8 personas', 170],
  ],

  // Menús para grupos y celebraciones. Precio por persona, IVA incluido.
  menus: [
    { id: 'asador', nombre: 'Menú Asador', precio: 47, foto: '2018/01/Codero_320.jpg', comunion: false,
      entrantes: ['Tabla de embutidos ibéricos: jamón, lomo, chorizo y queso', 'Revuelto de setas con patatas finas', 'Gambas a la plancha'],
      postre: 'Tarta con helado',
      bebidas: 'Vino tinto Ribera del Duero, blanco de la casa, cava, agua y refrescos',
      pdf: ORIGEN + '2026/01/1-MENU-ASADOR-GRUPO.pdf' },
    { id: 'mariscada', nombre: 'Menú Mariscada', precio: 51, foto: '2018/01/mariscada.jpg', comunion: true,
      entrantes: ['Bandeja de marisco a la plancha: carabineros, cigalas, gambón y langostinos'],
      postre: 'Profiteroles con chocolate caliente',
      bebidas: 'Vino tinto Rioja crianza, blanco de la casa, cava, agua y refrescos',
      pdf: ORIGEN + '2026/01/2-MENU-MARISCADA-GRUPO.pdf' },
    { id: 'sotero', nombre: 'Menú Sotero', precio: 55, foto: '2018/01/Cochinillo_320.jpg', comunion: true,
      entrantes: ['Tabla de ibéricos: jamón, lomo, chorizo y queso', 'Embutidos caseros: morcilla de Burgos, chorizo y picadillo', 'Langostinos y gambas a la plancha', 'Ensalada especial de la casa'],
      postre: 'Profiteroles con chocolate',
      bebidas: 'Vino tinto Rioja crianza, blanco de la casa, agua, cava y café',
      pdf: ORIGEN + '2026/01/3-MENU-SOTERO-GRUPO.pdf' },
    { id: 'huelva', nombre: 'Gran Menú Sotero Huelva', precio: 60, foto: '2018/01/Gambas_Huelva.jpg', comunion: true,
      entrantes: ['Tabla de ibéricos: jamón, lomo, chorizo y queso', 'Espárragos trigueros y blancos glaseados con alioli y jamón', 'Gran plato de gamba blanca de Huelva a la plancha', 'Ensalada especial de la casa'],
      postre: 'Filloa con helado',
      bebidas: 'Vino tinto Rioja crianza, blanco de la casa, agua, cava y café',
      pdf: ORIGEN + '2026/01/4-MENU-HUELVA-GRUPO.pdf' },
    { id: 'jamon', nombre: 'Gran Menú Sotero Jamón', precio: 62, foto: '2018/01/Jamon_iberico.jpg', comunion: true,
      entrantes: ['Jamón ibérico con pan con tomate', 'Marisco cocido al momento: gamba blanca y langostino tigre', 'Ensalada especial de la casa'],
      postre: 'Filloa con helado',
      bebidas: 'Vino tinto Rioja crianza, blanco de la casa, agua, cava y café',
      pdf: ORIGEN + '2026/01/5-MENU-JAMON-GRUPO.pdf' },
  ],
  segundos: [
    'Cordero lechal asado en horno de leña, estilo Aranda',
    'Cochinillo asado en horno de leña',
    'Solomillo a la parrilla o relleno de queso de cabra',
    'Entrecot de buey a la brasa',
    'Chuletillas de cordero lechal a la parrilla',
    'Merluza rellena de gambas, gratinada sobre crema de espinacas',
    'Lubina o dorada a la bilbaína, con cachelos',
  ],

  // Fotos: se busca primero en img/ (versión ligera que tú subas) y si no está, en la web actual.
  salones: [
    { nombre: 'Salón Mesón', fotos: ['salon-meson.jpg', '2018/01/DSC1080.jpg'], pax: '', texto: 'Vigas de madera y aire de mesón castellano, junto al horno.' },
    { nombre: 'Salón Cocina', fotos: ['salon-cocina.jpg', '2018/01/DSC1027.jpg'], pax: '', texto: 'Recogido y familiar, ideal para comidas de amigos.' },
    { nombre: 'Salón Titanic', fotos: ['salon-titanic.jpg', '2018/01/DSC1067.jpg'], pax: '', texto: 'Amplio y luminoso, pensado para grupos y empresas.' },
    { nombre: 'Salón Imperial', fotos: ['salon-imperial.jpg', '2018/01/DSC1041.jpg'], pax: '', texto: 'Nuestro salón más elegante para bodas y comuniones.' },
    { nombre: 'Salón Carta', fotos: ['salon-carta.jpg', '2018/01/DSC1011_1.jpg'], pax: '', texto: 'El comedor del día a día para comer a la carta.' },
    { nombre: 'Salón 5 Estrellas', fotos: ['salon-5-estrellas.jpg', '2018/01/Salon_5estrellas.jpg'], pax: '', texto: 'Privado y cuidado al detalle para celebraciones.' },
  ],
  salonesTbc: true, // capacidades y descripciones a confirmar
};
