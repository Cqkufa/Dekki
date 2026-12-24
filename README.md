# Dekki

Juego de cartas coleccionables: https://dekkicartas.netlify.app

- `sitio/`: la página (HTML, estilos, juego y datos de los personajes).
- `armar.mjs`: le pone la versión a cada publicación, para que la página se actualice sola en los dispositivos abiertos.

Todo lo que se sube a `main` se publica solo (Vercel o Netlify, el que esté conectado). Las reglas del juego y las cuentas viven en Supabase (proyecto `figus`), no acá.

Para verlo en la compu: `node armar.mjs` y servir la carpeta `dist`, por ejemplo con `npx serve dist`.
