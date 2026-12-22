# Web del Asador Sotero

Web estática (HTML, CSS y JavaScript) lista para publicarse gratis con **GitHub Pages**.

## Estructura
- Una página por sección: `index.html` (inicio), `menu-del-dia.html`, `carta.html`, `menus-especiales.html`, `asados.html`, `grupos.html`, `celebraciones.html`, `salones.html`, `reservas.html` y `contacto.html`.
- `js/layout.js`: cabecera, barra de menú y pie comunes a todas las páginas (para añadir o quitar una opción del menú, edita la lista `NAV`).
- `css/site.css`: el diseño de la web. (`css/styles.css` y `css/admin.css` solo los usa el panel `admin.html`).
- `js/data.js`: **todos los datos editables** (teléfonos, horario, horas de reserva, carta y precios, menús, asados, salones, menú del día).
- `js/main.js`: el funcionamiento (menú del día, carta, calendario de reservas, suscripción).
- Los enlaces antiguos (`index.html#reservar`, `#menu-dia`, etc.) llevan solos a la página nueva.
- `img/`: fotos.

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
