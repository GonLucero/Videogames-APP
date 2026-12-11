# Playlog / Videogames

Demo navegable del proyecto de Gonzalo Lucero.

## Interfaz actual
Búsqueda, filtros por género, orden por puntuación/año/nombre, fichas y selección durante la sesión.

La interfaz funciona sin servidores ni claves. Los datos y puntuaciones/precios son ilustrativos y se identifican en pantalla. El arte es tipográfico, no fotografías de los productos o portadas oficiales. No procesa compras ni persiste cambios en un servidor.

## Ejecutar
Node.js 24.

```sh
cd client
npm install --legacy-peer-deps
npm start
```

## Compilar
```sh
cd client
npm run build
```

Publicar `client/build`. Netlify: configuración incluida en `netlify.toml`. Vercel: raíz `client`, framework Create React App.

## Backend original
El directorio `api/` conserva la implementación original como referencia del trabajo full stack. La demo visual actual usa un catálogo local y no está conectada a ese backend. No representa un sistema de producción.

## Backend opcional
Definir `REACT_APP_API_URL` con la URL del backend antes de compilar. El explorador consulta `/videogames` y el formulario envía `/videogame`. Sin backend, el catálogo y los juegos creados usan modo demo; las altas se guardan localmente.
