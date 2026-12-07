# Publicar un repositorio que ya existe con Cloudflare

Usá esta guía cuando el repositorio del sitio ya existe: un sitio que alguien te pasó, un fork, o una carpeta dentro de un repositorio más grande.

1. En [dash.cloudflare.com](https://dash.cloudflare.com), abrí **Workers & Pages** › **Create** › **Import a repository**.
2. Si te lo pide, conectá GitHub, y elegí el repositorio del sitio.
3. **Nombre del proyecto:** usá el nombre que figura en el `wrangler.jsonc` del sitio (Claude te dice cuál). Tienen que coincidir o el build falla.
4. Si el sitio está en una carpeta del repositorio, poné esa carpeta en **Root directory** (en las opciones avanzadas o de build), por ejemplo `sitios/mi-sitio`.
5. Dejá la configuración de build sugerida y tocá **Save and Deploy**.
6. Pasale a Claude la dirección que muestra Cloudflare al final.

*Capturas pendientes: importar repositorio, nombre del proyecto, root directory, dirección final.*
