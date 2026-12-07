# cornugs.com

Página personal de Cornugs: el reto de 365 días de ejercicio en 2026, las redes donde subo los videos y The Protocol.

Sitio estático (HTML, CSS y JS sin build) publicado con GitHub Pages desde `main`.

- `index.html`: contenido.
- `styles.css`: misma base visual que activateprotocol.com, con los colores de la calabaza.
- `app.js`: contador del reto (hora de Ciudad de México) y la calabaza animada: cae al cargar, sus ojos siguen el cursor, parpadea y salta al tocarla.
- `assets/calabaza.webp`: la calabaza sin pupilas; las pupilas y los párpados son SVG encima, en `index.html`.

El contador se oculta solo fuera de 2026; actualízalo cuando empiece el siguiente reto.

Probar en local:

```bash
python3 -m http.server 4173 --directory .
```
