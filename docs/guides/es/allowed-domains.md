# Dejar que las sesiones vean tus vistas previas

Las sesiones en la nube solo llegan a las direcciones que permite su entorno. Para mostrarte la vista previa de cada cambio, Claude necesita tu subdominio de Cloudflare.

1. En la sesión, abrí el menú del entorno en la barra de título, elegí el entorno y tocá **Edit**.
2. En **Allowed domains**, agregá la línea que te pasa Claude, por ejemplo `*.<tu subdominio>.workers.dev`.
3. Dejá marcado **Allow package managers** y guardá. Las sesiones abiertas toman el cambio en alrededor de un minuto.

*Capturas pendientes: menú del entorno, campo de dominios permitidos.*
