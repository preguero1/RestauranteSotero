# Web del Asador Sotero

Web estática (HTML, CSS y JavaScript) lista para publicarse gratis con **GitHub Pages**.

## Estructura
- `index.html`: la página (inicio, menú del día, carta, asados, menús especiales, grupos, comuniones, salones y contacto).
- `css/styles.css`: el diseño.
- `js/data.js`: **todos los datos editables** (teléfonos, horario, carta y precios, menús, asados, salones, menú del día).
- `js/main.js`: el funcionamiento (pestañas de la carta, galería, formulario por WhatsApp o correo).
- `servidor/`: base de datos de reservas y suscriptores en Google Sheets y envío automático del menú cada lunes. Instrucciones en `servidor/LEEME.md`.
- `img/`: tus fotos optimizadas (opcional, ver abajo).

## Publicar en GitHub Pages
1. Crea un repositorio en GitHub (por ejemplo `asador-sotero`).
2. Sube todo el contenido de esta carpeta a la raíz del repositorio.
3. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`.
4. En un minuto la web estará en `https://TU-USUARIO.github.io/asador-sotero/`.
5. Dominio propio (restaurantesotero.com): en la misma pantalla, *Custom domain*, y en tu proveedor de dominio apunta los registros DNS a GitHub Pages.

## Tareas habituales
- **Menú del día semanal:** en `js/data.js`, apartado `menuDia`, cambia `semana` y, para cada día, la `fecha` y los `primeros` y `segundos`. Un día sin menú se marca con `cerrado: 'Festivo'`. La web marca sola el día de hoy.
- **Precios y platos:** edita `js/data.js`.
- **Fotos:** la web busca primero en `img/` y, si no encuentra la foto, usa la de la web actual. Para que cargue rápido, sube versiones reducidas (unos 1600 px de ancho, menos de 300 KB) con estos nombres:
  `salon-meson.jpg`, `salon-cocina.jpg`, `salon-titanic.jpg`, `salon-imperial.jpg`, `salon-carta.jpg`, `salon-5-estrellas.jpg`, `grupos.jpg`, `celebraciones.jpg`, `menu-asador.jpg`, `menu-mariscada.jpg`, `menu-sotero.jpg`, `menu-huelva.jpg`, `menu-jamon.jpg`.

## Datos por confirmar
Aparecen en la web con la etiqueta amarilla «Por confirmar»:
- Horario de apertura (no figura en la web actual; el que hay es un ejemplo).
- Precio del menú del día.
- Descripción y capacidad de cada salón.
- Precios de la carta: vienen de la carta PDF de 2020, revisa que estén al día.
- En los menús Sotero, Huelva y Jamón el PDF dice «Vino blanco de la casa Café»: se ha interpretado como que incluye café.
