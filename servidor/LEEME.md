# Base de datos de clientes y menú semanal

La web es estática (GitHub Pages) y no puede guardar datos por sí sola. Por eso los datos se guardan en una **hoja de cálculo de Google** tuya, con un pequeño programa gratuito (Google Apps Script) que:

- Guarda cada **reserva** hecha desde la web (nombre, teléfono, correo, fecha, personas, motivo y si acepta publicidad) en la pestaña *Reservas*.
- Guarda a quien se apunta al **menú semanal** (por correo o WhatsApp) en la pestaña *Suscriptores*.
- **Cada lunes a las 10:00** lee el menú de la web (`js/data.js`) y lo envía por correo a los suscriptores, con enlace para darse de baja. Te manda a ti un resumen.
- Si el lunes la web todavía tiene el menú de la semana anterior, **no envía nada** y te avisa por correo. Cuando lo subas, ejecutas `enviarMenuAhora`.
- Permite enviar **campañas** (ofertas de Navidad, etc.) a quien dio permiso.

No cuesta nada. Límite de Google: unos 100 correos al día con una cuenta Gmail normal (1.500 con Google Workspace).

## Instalación (10 minutos, una sola vez)

1. Entra en [sheets.new](https://sheets.new) con tu cuenta de Google y llama a la hoja «Asador Sotero – Clientes».
2. Menú **Extensiones → Apps Script**. Borra lo que haya y pega todo el contenido de `servidor/Codigo.gs`. Guarda (icono del disquete).
3. En la parte de arriba elige la función **instalar** y pulsa **Ejecutar**. Google pedirá permisos (hoja, correo, conexión a internet y activadores): acéptalos. Si sale «Google no ha verificado esta aplicación», pulsa *Configuración avanzada → Ir a…*: es tu propio programa.
4. Pulsa **Implementar → Nueva implementación**, tipo **Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
   
   Copia la **URL de la aplicación web** (termina en `/exec`).
5. En la web, abre `js/data.js` y pega esa URL arriba del todo:
   ```js
   servidor: { url: 'https://script.google.com/macros/s/XXXX/exec' },
   ```
   Al subirlo a GitHub, la web empieza a guardar reservas y suscripciones.
6. Opcional: en Apps Script, **Configuración del proyecto → Zona horaria: (GMT+01:00) Madrid**.

Para probar cómo queda el correo, ejecuta **probarMenu**: te llega solo a ti.

> Si cambias el código más adelante, usa **Implementar → Gestionar implementaciones → Editar → Nueva versión** para conservar la misma URL.

## El día a día

- **Menú del día:** lo de siempre, actualizar `menuDia` en `js/data.js`. Conviene subirlo antes del lunes a las 10:00.
- **Ver clientes:** abre la hoja. Puedes filtrar, ordenar o descargar en Excel (Archivo → Descargar).
- **Dar de baja a alguien a mano:** cambia su *Estado* a `Baja` en *Suscriptores*.
- **Campaña:** crea una pestaña llamada `Campaña`, escribe el asunto en **B1** y el texto en **B2**, y ejecuta **enviarCampana**. Se envía a los suscriptores por correo y a quien aceptó publicidad al reservar.
- La pestaña *Envios* guarda un registro de cada envío.

## Panel de administración

La web tiene un panel privado en **https://preguero1.github.io/RestauranteSotero/admin.html** (también hay un enlace discreto «Administración» al pie de la web). Desde ahí puedes:

- Ver un **resumen**: próximas reservas, suscriptores, contactos para campañas y correos que quedan hoy.
- Ver y buscar las **reservas** y los **clientes**, y descargarlos para Excel.
- **Dar de baja o reactivar** a un cliente, o añadir uno a mano.
- **Enviar el menú** de la semana: una prueba a ti o a todos los suscriptores.
- Enviar una **campaña** por correo (con prueba previa).

**Usuario y contraseña** (una sola vez): en Apps Script, **Configuración del proyecto (⚙️) → Propiedades del script → Añadir propiedad**:

| Propiedad | Valor |
|---|---|
| `ADMIN_USUARIO` | el usuario que quieras, por ejemplo `pedro` |
| `ADMIN_CLAVE` | una contraseña larga que no uses en otro sitio |

Para cambiar la contraseña, cambia ahí el valor. Los datos nunca están en la web: el panel se los pide a tu hoja de Google, que comprueba la contraseña. Tras 5 intentos fallidos, el acceso se bloquea 15 minutos, y la sesión se cierra sola a las 6 horas.

**Al actualizar el código** (`servidor/Codigo.gs`): pégalo entero en Apps Script, guarda y haz **Implementar → Gestionar implementaciones → ✏️ Editar → Versión: Nueva versión → Implementar**. Así la URL no cambia.

## WhatsApp

Enviar mensajes automáticos por WhatsApp a clientes solo se puede hacer con la **API oficial de WhatsApp Business (Meta)**: hay que dar de alta el negocio en Meta, tener un número dedicado, que Meta apruebe la plantilla del mensaje, y cada mensaje de marketing tiene un coste por envío.

Mientras no se configure, el resumen que te llega cada lunes incluye **la lista de quien lo quiere por WhatsApp y el texto del menú ya preparado**, para pegarlo en una **lista de difusión** de WhatsApp Business (un solo envío desde el móvil). Ojo: en las listas de difusión solo reciben el mensaje quienes tengan tu número guardado en sus contactos.

Si más adelante activas la API de Meta, crea una plantilla de marketing llamada `menu_semanal` con un texto como:

> ¡Hola! Ya tienes el menú del día del Asador Sotero de la semana {{1}}: https://preguero1.github.io/RestauranteSotero/#menu-dia

y añade en Apps Script → Configuración del proyecto → **Propiedades del script**: `WA_TOKEN` (token de acceso) y `WA_PHONE_ID` (identificador del número). A partir de ahí el envío de los lunes también sale por WhatsApp.

## Protección de datos

La web pide permiso expreso (casillas sin marcar) para enviar el menú y para la publicidad, cada envío lleva enlace de baja y el pie de la web tiene una política de privacidad básica. Revisa ese texto con tu gestoría o asesor por si hay que completarlo.
