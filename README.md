# Videogames / Playlog

Explorador de videojuegos con portadas, búsqueda, filtros, ordenamiento, favoritos, fichas y creación de registros.

Incluye un catálogo inicial de 300 juegos recuperados del catálogo público de Steam, con imágenes servidas por su CDN. La función `client/api/games.js` permite buscar otros títulos y cargar páginas adicionales; el catálogo no está limitado a los 300 iniciales. Los filtros y la paginación operan sobre todos los registros cargados.

## Desarrollo
Node 24.

```sh
cd client
npm install --legacy-peer-deps
npm start
```

El desarrollo con CRA utiliza el catálogo inicial. Para las búsquedas remotas y la carga adicional desplegar también `client/api/games.js` en Vercel, o usar el backend original con `REACT_APP_API_URL`.

`npm run build` genera `client/build`. `PUBLIC_URL` permite definir una subruta. `node scripts/update-catalog.cjs` actualiza los registros iniciales sin descargar las imágenes.

## Backend original
`api/` conserva la integración Express, PostgreSQL y RAWG. Al definir `REACT_APP_API_URL`, el frontend consulta `/videogames` y envía altas a `/videogame`. Sin backend las altas se guardan en el navegador.
