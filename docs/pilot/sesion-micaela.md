# Guion: sesión con Micaela

**Objetivo:** que Micaela haga y publique un cambio del anuario pedido con sus palabras, sin ayuda técnica. Empieza en su laptop y termina en el celular.

**Modo de esta sesión:** Micaela colabora en el repo de Mariano (`merunga/flexible-yearbook`) y el sitio sigue publicándose en su Cloudflare (`flexible-yearbook.merunga.workers.dev`). Mudar el anuario a las cuentas de Micaela (con `rehome`) queda para una sesión posterior.

Duración estimada: 30 a 45 minutos. Cada paso dice qué tiene que pasar, así es fácil ver si algo se desvía.

## Dispositivos

- **Laptop:** pasos 1 a 4, en el navegador, en [claude.ai/code](https://claude.ai/code). No hace falta instalar Claude Code ni Node: es la misma sesión en la nube que abre el celular. Si prefiere la app de escritorio de Claude, que use sus sesiones en la nube, no una carpeta local.
- **Celular:** pasos 5 y 6, con la app de Claude (Code). Las herramientas de merun que sumó en el paso 1 ya están en el teléfono, porque quedan en su cuenta.

## Antes de la sesión (vos)

1. **Plan de Claude de Micaela.** Claude Code en la web y en el celular necesita un plan pago (Pro o superior). Confirmalo antes. Sin eso, la sesión no arranca.
2. **Acceso al repo.** Invitala como colaboradora con permiso de escritura en `merunga/flexible-yearbook` (*Settings › Collaborators*). Ella tiene que aceptar la invitación desde el mail o desde github.com.
3. **Acceso de Claude.** La app de GitHub de Claude ya está instalada en tu repo. Comprobá que ella, con su cuenta de GitHub conectada en claude.ai, vea el repo al empezar una sesión. Si no lo ve, revisá en GitHub que la app de Claude tenga acceso a ese repo.
4. **Cuidado, es producción real:** lo que Micaela publique lo ven las familias. Acordá con ella antes un cambio chico y deseado (un texto, una descripción), no una prueba.
5. **Registro.** Grabación de pantalla durante toda la sesión, o capturas en cada paso marcado con 📷. Con eso completo las guías.
   - Laptop: Mac, Cmd+Shift+5; Windows, la herramienta Recortes en modo video.
   - Celular: iPhone, Centro de control › Grabar pantalla; Android, ajustes rápidos › Grabar pantalla.
6. **App de Claude en el celular de Micaela**, con su cuenta iniciada.
7. **Guías a mano** (en español): `https://github.com/merunga/merun-code/tree/main/docs/guides/es`

## Durante la sesión (Micaela hace, vos observás)

Intervení solo si se traba más de un par de minutos. Anotá dónde dudó.

### Paso 1. Sumar las herramientas de merun 📷
- Guía: `add-plugin`. En claude.ai/customize/plugins, agregar el marketplace `merunga/merun-code` e instalar **merun**.
- **Tiene que pasar:** el plugin aparece instalado.

### Paso 2. Abrir una sesión con el anuario 📷
- Guía: `claude-github-access`. Abrir claude.ai/code, conectar GitHub si lo pide, y empezar una sesión con `merunga/flexible-yearbook` seleccionado.
- **Tiene que pasar:** la sesión arranca con el repo.

### Paso 3. Primer mensaje
- Micaela escribe: **"Hola, soy Micaela. ¿Qué puedo hacer con el anuario?"**
- **Tiene que pasar:** Claude responde en español, sin hablar de git, y le cuenta qué puede pedir: cambiar cosas, verlas antes, publicarlas, volver atrás, preguntar qué cambió.
- Si Claude responde que faltan las herramientas de merun: el plugin no quedó instalado, o la sesión se abrió antes. Volvé al paso 1 y abrí una sesión nueva.

### Paso 4. Dejar que la sesión vea las vistas previas 📷
- Sin el link privado del túnel (necesita una clave que esta vez no le damos), Claude muestra la vista previa publicada de cada cambio. Para eso le va a pedir agregar `*.merunga.workers.dev` en los dominios permitidos de su entorno. Guía: `allowed-domains`.
- Se puede hacer apenas Claude lo pida, o directamente ahora.
- **Tiene que pasar:** el doctor de Claude ya no marca ese dominio como bloqueado.

### Paso 5. Un cambio con sus palabras, desde el celular 📷
- Micaela abre la app de Claude en el celular y entra a la misma sesión, que aparece en la lista de sesiones de Code. Si no la encuentra, puede empezar una nueva con el repo.
- Pide el cambio acordado con sus palabras. No le dictes la frase.
- **Tiene que pasar:**
  1. Claude hace el cambio y comparte una vista previa (tarda unos minutos).
  2. Micaela la abre en el celular, pide ajustes si quiere, y dice que está bien.

### Paso 6. Publicar desde el celular
- Micaela escribe **"publicalo"**.
- **Tiene que pasar:**
  1. Claude resume qué sale y pide confirmación. Micaela dice **"sí"**.
  2. En unos 10 minutos, Claude comparte el link del sitio con el número de versión nuevo.
  3. Micaela ve el cambio en el navegador del celular.
- Verificá vos: la versión nueva aparece en *Releases* del repo y en el changelog.
- Opcional: **"¿Qué cambió en el sitio?"** Claude responde con el changelog.

## Qué observar y anotar

- Palabras técnicas que aparecieron (rama, commit, PR, deploy) y si Claude las explicó.
- Si Claude respondió alguna vez en inglés.
- Pantallas de GitHub o claude.ai donde Micaela no supo qué tocar.
- El paso de la laptop al celular: si encontró la sesión y si los links (vista previa, sitio) se abrieron bien en el teléfono.
- Tiempos de espera largos y qué hizo mientras esperaba.
- Lo que dijo con sus palabras: sirve para ajustar cómo responden los skills.

## Si algo falla

| Síntoma | Qué hacer |
|---|---|
| Claude no tiene las herramientas de merun | Paso 1 y sesión nueva |
| Claude no ve el repo | Que acepte la invitación de colaboradora, y revisar el acceso de la app de Claude al repo |
| No se ven las vistas previas | Falta `*.merunga.workers.dev` en Allowed domains |
| No puede publicar | Su usuario necesita permiso de escritura en el repo |
| La sesión no arranca en la web o el celular | Plan de Claude sin Claude Code |
| En el celular no aparece la sesión | Actualizar la app de Claude o empezar una sesión nueva con el repo |

## Después

- Mandame la grabación o las capturas: completo las guías.
- Mandame tus notas: ajusto los skills donde haya fricción.
- **Más adelante, mudar el anuario a las cuentas de Micaela:**
  1. pasar el código a su repo
  2. que ella conecte su Cloudflare
  3. correr `rehome`, como ya está preparado en `start`
