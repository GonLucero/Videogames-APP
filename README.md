# Videogames App | Aplicación Full Stack

Proyecto individual desarrollado durante mi formación Full Stack en Henry. Permite explorar videojuegos, buscar información, filtrar resultados y crear nuevos registros, integrando una API externa con una base de datos propia.

## Funcionalidades

- Catálogo de videojuegos y vista de detalle.
- Búsqueda, filtros, ordenamientos y paginado.
- Creación de videojuegos y persistencia en PostgreSQL.

## Tecnologías y aporte

Desarrollé el frontend con **React, Redux y CSS**, sin librerías visuales externas, y el backend con **Node.js y Express**. Utilicé **PostgreSQL y Sequelize** para almacenar información e integrar los datos de la API de RAWG.

El proyecto me permitió trabajar el flujo completo entre interfaz, API y base de datos, y organizar funcionalidades de búsqueda y creación de información.

## Capturas

### Inicio
![Pantalla de inicio](https://github.com/GonLucero/Pifinal/blob/main/client/src/Componentes/images/Welcome.png)

### Catálogo
![Catálogo de videojuegos](https://github.com/GonLucero/Pifinal/blob/main/client/src/Componentes/images/pi1.png)

### Creación
![Formulario para crear videojuegos](https://github.com/GonLucero/Pifinal/blob/main/client/src/Componentes/images/pi4.png)

## Estructura

- `client/`: interfaz React y estado con Redux.
- `api/`: servidor Express, integración con RAWG y base de datos.
- `README.CONSIGNAS`: consigna original del proyecto.

## Preparación local

```bash
git clone https://github.com/GonLucero/Videogames-APP.git
cd Videogames-APP
```

Instalá las dependencias por separado en `api/` y `client/` con `npm install`. Antes de iniciar, configurá PostgreSQL y las variables de entorno que utiliza el backend, incluyendo las credenciales locales y la clave de RAWG. Consultá los scripts de cada `package.json` para iniciar ambos servicios en terminales separadas.

El frontend se utiliza desde `http://localhost:3000` cuando está configurado con su puerto de desarrollo original. Es un proyecto de formación de 2021; puede requerir ajustes de compatibilidad para ejecutarse con herramientas actuales.

## Referencias

[RAWG Video Games API](https://rawg.io/apidocs) · [React](https://react.dev/) · [Redux](https://redux.js.org/)

## Autor

[Gonzalo Lucero](https://github.com/GonLucero) · [LinkedIn](https://www.linkedin.com/in/gon-lucero-js/)
