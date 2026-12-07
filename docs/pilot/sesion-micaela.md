# Guion: sesión con Micaela

**Objetivo:** que Micaela publique el anuario desde su repo y sus cuentas, y haga un cambio pedido con sus palabras, desde el celular, sin ayuda técnica. Cubre el caso "proyecto que cambia de dueña". El caso "desde cero" (botón de Cloudflare) se prueba después.

Duración estimada: 45 a 60 minutos. Cada paso dice qué tiene que pasar, así es fácil ver si algo se desvía.

## Antes de la sesión (vos)

1. **Plan de Claude de Micaela.** Claude Code en la web y en el celular necesita un plan pago (Pro o superior). Confirmalo antes. Sin eso, la sesión no arranca.
2. **Su repo.** Abrí un pull request de tu `main` hacia el `main` del repo de ella y mergealo, o dejalo listo para que lo mergee ella. Trae:
   - Astro, `.merun/`, `openspec/` y `CHANGELOG.md`
   - los workflows `ci.yml` y `merun-release.yml`
3. **GitHub Actions** habilitado en su repo: *Settings › Actions › General*.
   - Al mergear, el workflow de versiones va a crear los releases v1.0.0 a v1.2.1 en su repo. Es esperado: es el historial.
   - Si el release falla por permisos, en esa misma página: *Workflow permissions › Read and write*.
4. **Cuentas.** Preguntale si ya tiene cuenta de Cloudflare. Si tiene, que tenga la contraseña a mano.
5. **Registro.** Grabación de pantalla del celular durante toda la sesión (iPhone: Centro de control › Grabar pantalla; Android: ajustes rápidos › Grabar pantalla) o capturas en cada paso marcado con 📷. Con eso completo las guías.
6. **Guías a mano** (en español): `https://github.com/merunga/merun-code/tree/main/docs/guides/es`

## Durante la sesión (Micaela hace, vos observás)

Intervení solo si se traba más de un par de minutos. Anotá dónde dudó.

### Paso 1. Sumar las herramientas de merun 📷
- Guía: `add-plugin`. En claude.ai/customize/plugins, agregar el marketplace `merunga/merun-code` e instalar **merun**.
- **Tiene que pasar:** el plugin aparece instalado.

### Paso 2. Darle acceso a Claude a su repo 📷
- Guía: `claude-github-access`. Abrir claude.ai/code, conectar GitHub si lo pide, y empezar una sesión con su repo del anuario seleccionado.
- **Tiene que pasar:** la sesión arranca con el repo.

### Paso 3. Primer mensaje
- Micaela escribe: **"Hola, soy Micaela. Quiero empezar a usar merun-code con mi anuario."**
- **Tiene que pasar:** Claude responde en español, sin hablar de git, y dice algo como "el sitio hoy se publica en flexible-yearbook.merunga.workers.dev, que es de otra cuenta… ¿querés publicarlo desde tu propia cuenta de Cloudflare?". Micaela responde **"sí"**.
- Si Claude responde que faltan las herramientas de merun: el plugin no quedó instalado, o la sesión se abrió antes. Volvé al paso 1 y abrí una sesión nueva.

### Paso 4. Publicar desde su Cloudflare 📷
- Si no tiene cuenta: guía `cloudflare-account`.
- Guía `connect-existing-repo`: *Workers & Pages › Create › Import a repository* y elegir su repo.
  - **Nombre del proyecto:** `flexible-yearbook`, igual al del `wrangler.jsonc`.
  - **Root directory:** vacío, porque el sitio está en la raíz.
  - Guardar y esperar el primer build.
- Micaela le pasa a Claude la dirección que muestra Cloudflare (`https://flexible-yearbook.<su-subdominio>.workers.dev`) o una captura.
- **Tiene que pasar:** Claude dice que el sitio ahora se publica desde su cuenta, actualiza la dirección vieja en el README y corre los chequeos.

### Paso 5. Dejar que la sesión vea las vistas previas 📷
- Claude le pide agregar una línea como `*.<su-subdominio>.workers.dev`. Guía: `allowed-domains`.
- **Tiene que pasar:** Claude confirma que puede ver las vistas previas.

### Paso 6. Primera publicación desde su cuenta
- Micaela escribe: **"Publicalo."**
- **Tiene que pasar:**
  1. Claude resume qué sale y pide confirmación. Micaela dice **"sí"**.
  2. En unos 10 minutos, Claude comparte el link de su sitio con el número de versión nuevo.
- Verificá vos: el sitio carga en su dirección y aparece la versión nueva en *Releases* de su repo.

### Paso 7. Un cambio con sus palabras
- Que Micaela pida algo real y chico, por ejemplo un texto de la portada o la descripción de un proyecto. Sin dictarle la frase.
- **Tiene que pasar:**
  1. Claude hace el cambio y comparte una vista previa. Sin túnel propio es la vista previa publicada de la rama, que tarda unos minutos.
  2. Micaela mira, pide ajustes si quiere, y dice que está bien.
  3. Micaela escribe **"publicalo"**, confirma, y el cambio sale.
- Opcional: **"¿Qué cambió en el sitio?"** Claude responde con el changelog.

## Qué observar y anotar

- Palabras técnicas que aparecieron (rama, commit, PR, deploy) y si Claude las explicó.
- Si Claude respondió alguna vez en inglés.
- Pantallas de GitHub, Cloudflare o claude.ai donde Micaela no supo qué tocar.
- Tiempos de espera largos y qué hizo mientras esperaba.
- Lo que dijo con sus palabras: sirve para ajustar cómo responden los skills.

## Si algo falla

| Síntoma | Qué hacer |
|---|---|
| Claude no tiene las herramientas de merun | Paso 1 y sesión nueva |
| Claude no ve el repo | Guía `claude-github-access` |
| El build de Cloudflare falla | El nombre del proyecto tiene que ser `flexible-yearbook` |
| No se ven las vistas previas | Falta `*.<su-subdominio>.workers.dev` en Allowed domains |
| Se publicó pero no aparece la versión en GitHub | Actions deshabilitado o sin permiso de escritura (ver "Antes", punto 3) |
| La sesión no arranca en la web o el celular | Plan de Claude sin Claude Code |

## Después

- Mandame la grabación o las capturas: completo las guías.
- Mandame tus notas: ajusto los skills donde haya fricción.
- **Tu infraestructura vieja:**
  - el Worker `flexible-yearbook` de tu Cloudflare sigue publicando la versión anterior en tu dirección: cuando el de ella esté andando, conviene apagarlo o redirigirlo
  - el relay del túnel y tu repo `merunga/flexible-yearbook`: decidir si se archivan
