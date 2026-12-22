# Sitio Web Estático de Marca Personal, Cursos y Recursos (Listo para GitHub Pages)

Proyecto estático multipágina construido en **HTML5, CSS3 y JavaScript puro** alimentado por JSON (`data/content.json`), diseñado con la arquitectura de conversión, blog, librería de recursos, catálogo de cursos, servicios y soporte lista para desplegar gratis en **GitHub Pages**.

## Estructura de archivos

```text
├── index.html          # Inicio: barra promo, hero, métricas, recursos, newsletter, blog y eventos
├── sobre-mi.html       # Biografía, línea de tiempo, libros y episodios de podcast
├── blog.html           # Artículos con buscador, filtros por categoría y lector modal
├── servicios.html      # Speaker, formaciones corporativas, consultoría y licencias
├── recursos.html       # Librería filtrable con modal de registro y descarga
├── cursos.html         # Catálogo de formaciones con filtro y modal de temario
├── contacto.html       # Formulario comercial, WhatsApp y acordeón de FAQs
├── css/
│   └── styles.css      # Sistema de diseño responsive y variables CSS personalizables
├── js/
│   └── app.js          # Menú móvil, contadores, filtros, modales y validaciones
├── data/
│   ├── content.json    # Base de datos editable de artículos, recursos, cursos y FAQs
│   └── fallback-data.js# Respaldo automático para abrir los HTML localmente sin servidor
└── .nojekyll           # Evita conflictos de procesamiento en GitHub Pages
```

## Cómo subirlo a GitHub Pages y obtener tu enlace público

1. Descomprime este `.zip` en tu computadora.
2. Entra a [github.com](https://github.com) y haz clic en **New repository**.
3. Ponle un nombre (por ejemplo `mi-sitio-web`), márcalo como **Public** y créalo.
4. Haz clic en **uploading an existing file** (o **Add file > Upload files**) y arrastra **todos los archivos y carpetas que están dentro del `.zip`** (asegúrate de que `index.html` quede en la raíz del repositorio, no dentro de una subcarpeta extra).
5. Guarda los cambios con **Commit changes**.
6. Ve a **Settings > Pages**.
7. En **Build and deployment**, selecciona **Deploy from a branch**, elige la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.
8. En 1 o 2 minutos verás tu enlace público en la parte superior (`https://tu-usuario.github.io/nombre-del-repositorio/`).

## Cómo personalizarlo rápidamente

- **Colores de marca:** Edita las variables `--color-primary`, `--color-dark-section` y `--color-ink` al inicio de `css/styles.css`.
- **Artículos, recursos, cursos, eventos y FAQs:** Edita `data/content.json` (y si quieres previsualizarlo sin servidor local, actualiza también `data/fallback-data.js`).
- **Formularios reales (Newsletter y Contacto):** Crea una cuenta gratuita en [Formspree.io](https://formspree.io/) o Brevo y reemplaza `https://formspree.io/f/TU_ID_AQUI` en `index.html` y `contacto.html`.
- **WhatsApp:** Busca `https://wa.me/00000000000` en los archivos HTML y coloca tu número con código de país (sin `+` ni espacios).
