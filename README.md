# USA Car Plates 🇺🇸🚗 — versión iPhone

Juego para cualquier grupo (amigos, familia, niños en un viaje en auto):
registrar las patentes de cada estado de EEUU que cada jugador ha visto en
la calle. Mapa interactivo, sin login.

Cada vez que se abre, la app muestra una **pantalla de inicio** con el logo
y un menú: **Continue** (solo si hay una partida en curso) y **New
game**, que pregunta cuántos jugadores hay y sus nombres; si había una
partida, pide confirmación y solo la reemplaza cuando se confirman los
jugadores ("Back" la conserva).

La app está en **inglés de EE. UU.** (`en-US`), también las fechas, sin
importar el idioma del teléfono. Los textos están en `index.html` y en los
módulos de `src/js/`.

Esta rama (`usaplates-iphone`) es la versión **app de iPhone, 100 % offline**:
no hay servidor ni conexión a internet; la partida se guarda en el propio
teléfono y se puede seguir jugando en distintos días. La versión servidor
(Django + Docker) sigue en `master`.

## Stack

- **App:** HTML + CSS + JS (módulos ES), sin frameworks.
- **Mapa:** paths SVG precalculados a partir del dataset público
  [us-atlas](https://github.com/topojson/us-atlas) (dominio público, US
  Census); zoom/pan con `d3-selection` + `d3-zoom`.
- **Base de datos local:** [Capacitor Preferences](https://capacitorjs.com/docs/apis/preferences)
  (en iPhone, `UserDefaults`: almacenamiento nativo que iOS no borra por su
  cuenta y que entra en los respaldos de iCloud). En el navegador del
  computador usa `localStorage`.
- **Empaquetado iOS:** [Capacitor](https://capacitorjs.com/) 8.
- **Herramientas:** Vite (servidor de desarrollo y build), Vitest (tests de
  reglas), Playwright (tests end-to-end en WebKit y Chromium).

## Modelo de datos

Toda la partida es un único documento JSON (clave `usaplates.game`):

```json
{
  "version": 1,
  "players": [{ "id": 1, "name": "Ana", "avatar": "🤠" }],
  "sightings": { "CA": { "1": "2026-11-12T18:56:00.000Z" } }
}
```

- `players`: en el orden en que se ingresaron (máximo 12, nombres únicos sin
  distinguir mayúsculas, cara de `src/js/avatars.js`).
- `sightings`: estado → id de jugador → fecha en que lo vio por primera vez.
  Que exista la entrada significa "visto".
- Los 50 estados están en `src/js/states.js`. Washington D.C. no es parte
  del juego: el mapa lo dibuja en gris y sin clic.

Si algún día cambia la forma del documento, se sube `version` y se
convierte el documento antiguo en `parse()` de `src/js/game.js` (cumple el
papel que tenían las migraciones de Django).

El color de cada estado en el mapa se deriva de cuántos jugadores lo vieron:

| Jugadores que lo vieron | `status` | Color    |
|-------------------------|----------|----------|
| Ninguno                 | `none`   | Gris     |
| Algunos                 | `some`   | Amarillo |
| Todos                   | `all`    | Verde    |

Debajo del mapa la leyenda muestra "Not spotted", cada jugador con cuántas
patentes ha visto, y "Everyone". El botón **Menu** vuelve a la pantalla de
inicio.

Cuando **todos** los jugadores vieron la patente de un estado (queda verde),
en su modal aparece el botón **Fun fact unlocked!**, que abre un dato
interesante del estado con una imagen. Los datos se definen en
`src/js/facts.js` (texto + imagen en `src/assets/facts/`); los estados sin
dato muestran una imagen genérica y un texto provisorio.

El logo (`src/assets/logo.svg`) y la imagen de fondo
(`src/assets/home-bg.svg`) son una propuesta: para cambiarlos basta con
reemplazar esos archivos (pueden ser PNG/JPG ajustando la ruta en
`index.html` y `style.css`).

## Desarrollo y pruebas en Mac

Requisitos: [Node.js](https://nodejs.org/) 22.12 o superior. Para el
simulador o la app instalada en un iPhone, además Xcode (ver más abajo).

```bash
npm install
```

### Probar en el navegador del Mac

```bash
npm run dev
```

Abrir http://localhost:5173/ en Safari (usa el mismo motor que la app) o en
Chrome. Se recarga solo al guardar cambios.

- **Activar el menú Desarrollo de Safari:** Safari → Ajustes → Avanzado →
  "Mostrar funciones para desarrolladores web".
- **Ver como iPhone:** Desarrollo → Entrar en modo de diseño responsivo. En
  Chrome: Cmd+Option+I → botón de dispositivo (Cmd+Shift+M); el pellizco se
  simula con Shift + arrastrar.
- **Ver/borrar los datos:** Inspector web → Almacenamiento → Almacenamiento
  local (`CapacitorStorage.usaplates.game`). Borrar esa clave deja la app
  como recién instalada.

### Probar en el Safari de tu iPhone por Wi-Fi

Con el Mac y el iPhone en la misma red:

```bash
npm run dev:phone
```

Vite muestra una dirección `Network: http://192.168.x.x:5173/`; ábrela en
Safari en el iPhone. Si macOS pregunta si Node puede aceptar conexiones
entrantes, acepta. Los datos quedan guardados en Safari del iPhone
(separados de la app instalada).

### Tests

```bash
npm test                     # reglas del juego y almacenamiento (Vitest)
npx playwright install webkit chromium   # solo la primera vez
npm run test:e2e             # flujos completos en WebKit (iPhone) y Chrome
```

WebKit es el motor del WebView del iPhone, así que `test:e2e` detecta
diferencias de Safari sin abrir Xcode.

### Build de producción

```bash
npm run build      # genera dist/
npm run preview    # sirve dist/ en http://localhost:4173/
```

## Compilar la app de iOS

Requiere Xcode (Mac App Store). Después de instalarlo, solo la primera vez:

```bash
sudo xcode-select -s /Applications/Xcode.app
sudo xcodebuild -runFirstLaunch
```

El proyecto Xcode está en `ios/` (generado por Capacitor y versionado):

```bash
npm run ios:sync   # build web + copia a ios/ + plugins nativos
npm run ios:open   # abre Xcode
```

- **Simulador:** elegir un iPhone en la barra superior y presionar ▶.
- **iPhone real:** conectarlo por cable, activar en él Ajustes → Privacidad
  y seguridad → Modo de desarrollador, elegir tu equipo en Signing &
  Capabilities y presionar ▶. Sirve un Apple ID gratuito, pero la app deja
  de abrir a los 7 días y hay que volver a instalarla.
- **Depurar:** con la app abierta, en Safari del Mac: Desarrollo →
  [simulador o iPhone] → USA Car Plates.

Cada vez que cambies código web hay que volver a correr `npm run ios:sync`
para que la app nativa lo incluya.

## Publicar en la App Store

Listo en el proyecto: identificador (`com.squirogab.usaplates`, en
`capacitor.config.json` y en el proyecto Xcode), idioma `en-US` y manifiesto
de privacidad (`ios/App/App/PrivacyInfo.xcprivacy`).

Pendiente:

- [ ] Cuenta de Apple Developer Program.
- [ ] Ícono propio de 1024×1024 sin transparencia y pantalla de carga, en
      `ios/App/App/Assets.xcassets` (o con `@capacitor/assets`).
- [ ] Datos de los 50 estados en `src/js/facts.js`: Apple rechaza apps con
      textos provisorios.
- [ ] Decidir si se publica también para iPad (hoy sí:
      `TARGETED_DEVICE_FAMILY = "1,2"`). Si no, dejarlo en `1`.
- [ ] URL de política de privacidad y URL de soporte.
- [ ] Ficha en App Store Connect: descripción, categoría, clasificación por
      edad, capturas y privacidad "Data Not Collected".

Para subir una versión: `npm run ios:sync`, aumentar el Build en Xcode,
Product → Archive → Distribute App. Probarla en TestFlight antes de enviarla
a revisión.

El identificador no se puede cambiar una vez subida la primera versión.

## Regenerar el mapa

`src/js/map-shapes.js` se genera desde `scripts/data/states-albers-10m.json`
y está versionado. Solo hay que regenerarlo si cambia ese archivo:

```bash
npm run build:map
```

## Estructura del proyecto

```
usaplates/
├── index.html               # página única de la app
├── src/
│   ├── assets/              # logo, fondo de inicio e imágenes de los datos
│   ├── css/style.css
│   └── js/
│       ├── app.js           # orquestación, modal de estado, juego nuevo
│       ├── home.js          # pantalla de inicio y menú principal
│       ├── facts.js         # datos desbloqueables por estado y su modal
│       ├── game.js          # reglas del juego + base de datos local
│       ├── api.js           # instancia del juego guardada con Preferences
│       ├── map.js           # mapa SVG + zoom/pan
│       ├── map-shapes.js    # paths del mapa (generado)
│       ├── legend.js        # leyenda / marcador bajo el mapa
│       ├── setup.js         # modal de juego nuevo: cantidad, nombres y caras
│       ├── states.js        # los 50 estados
│       └── avatars.js       # catálogo de caras
├── scripts/
│   ├── build-map.mjs        # genera map-shapes.js
│   └── data/states-albers-10m.json
├── tests/
│   ├── unit/                # Vitest
│   └── e2e/                 # Playwright
├── ios/                     # proyecto Xcode (Capacitor)
├── capacitor.config.json
├── vite.config.js
├── playwright.config.js
└── package.json
```

## Nota sobre la imagen de la patente en el modal

En vez de usar fotos reales de patentes de cada estado (temas de licencias
de imagen y mantenimiento de 50 archivos), el modal genera una "patente"
genérica con CSS mostrando el nombre del estado. Si más adelante quieren
reemplazarla por diseños reales por estado, basta con cambiar el bloque
`.plate` en `index.html`/`style.css` por un `<img>` por estado.
