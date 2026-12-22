/* ==========================================================================
   Lógica Interactiva — Sitio Estático para GitHub Pages
   Maneja: Menú móvil, barra promo, carga de data/content.json, filtros de
   blog/recursos/cursos, modales de lectura/descarga/temario, FAQs y formularios.
   ========================================================================== */

let SITE_DATA = window.__SITE_FALLBACK_DATA__ || null;

async function loadSiteData() {
  try {
    const res = await fetch('data/content.json');
    if (res.ok) {
      SITE_DATA = await res.json();
    }
  } catch (err) {
    // En vista previa local (file://) usa fallback-data.js sin errores visibles
  }
  return SITE_DATA;
}

function initPromoBar() {
  const bar = document.querySelector('.promo-bar');
  const closeBtn = document.querySelector('.promo-close');
  if (!bar) return;

  if (sessionStorage.getItem('promoClosed') === '1') {
    bar.classList.add('is-hidden');
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      bar.classList.add('is-hidden');
      sessionStorage.setItem('promoClosed', '1');
    });
  }
}

function initMobileNav() {
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = Number(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = (target >= 1000 ? current.toLocaleString('es-ES') : current) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = (target >= 1000 ? target.toLocaleString('es-ES') : target) + suffix;
    }
    requestAnimationFrame(frame);
  };

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    counters.forEach((c) => obs.observe(c));
  } else {
    counters.forEach(animate);
  }
}

/* ---------- Modal Universal ---------- */
function ensureModal() {
  let backdrop = document.getElementById('global-modal');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'global-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true">
        <button class="modal-close" type="button" aria-label="Cerrar">&times;</button>
        <div id="global-modal-content"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('.modal-close')) {
        closeModal();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }
  return backdrop;
}

function openModal(html) {
  const backdrop = ensureModal();
  backdrop.querySelector('#global-modal-content').innerHTML = html;
  backdrop.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const backdrop = document.getElementById('global-modal');
  if (backdrop) {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function openResourceModal(resource) {
  openModal(`
    <span class="eyebrow">${resource.format}</span>
    <h2 style="font-size:1.55rem;">${resource.title}</h2>
    <p>${resource.description}</p>
    <form id="modal-resource-form" class="form-grid" style="margin-top:1.25rem;">
      <div class="field">
        <label for="res-name">Tu nombre</label>
        <input id="res-name" type="text" required placeholder="Ej. Ana Gómez" />
      </div>
      <div class="field">
        <label for="res-email">Tu correo electrónico</label>
        <input id="res-email" type="email" required placeholder="ana@tuempresa.com" />
      </div>
      <label class="checkbox-item">
        <input type="checkbox" required />
        <span style="font-size:0.84rem;color:#475569;">Acepto recibir este recurso y contenidos semanales de valor (puedes darte de baja en 1 clic).</span>
      </label>
      <button type="submit" class="btn btn-primary">Desbloquear descarga gratuita</button>
      <div id="modal-resource-feedback" class="form-feedback"></div>
    </form>
  `);

  const form = document.getElementById('modal-resource-form');
  const feedback = document.getElementById('modal-resource-feedback');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('res-name').value.trim();
    feedback.className = 'form-feedback success show';
    feedback.innerHTML = `¡Listo, ${name}! Tu recurso <strong>"${resource.title}"</strong> está desbloqueado. Reemplaza este paso por tu enlace real de Google Drive, Notion o PDF en <code>js/app.js</code>.`;
    form.querySelector('button[type="submit"]').textContent = '✓ Acceso concedido';
  });
}

function openArticleModal(post) {
  const paragraphs = post.content.map((p) => `<p>${p}</p>`).join('');
  openModal(`
    <div class="card-meta">
      <span class="badge">${post.category}</span>
      <span>${post.date}</span>
      <span>· ${post.readTime} de lectura</span>
    </div>
    <h2 style="font-size:1.7rem;">${post.title}</h2>
    <div style="margin:1.25rem 0 1.75rem;">${paragraphs}</div>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:1.25rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
      <div>
        <strong style="display:block;">¿Quieres aplicar esto en tu negocio?</strong>
        <span style="font-size:0.88rem;color:#475569;">Descarga nuestras plantillas gratuitas o solicita una sesión estratégica.</span>
      </div>
      <a href="recursos.html" class="btn btn-primary btn-sm">Ir a recursos gratis</a>
    </div>
  `);
}

function openCourseModal(course) {
  const syllabusHtml = course.syllabus.map((item) => `<li>${item}</li>`).join('');
  openModal(`
    <div class="card-meta">
      <span class="badge">${course.category}</span>
      <span class="badge badge-dark">${course.level}</span>
      <span>${course.duration}</span>
    </div>
    <h2 style="font-size:1.65rem;">${course.title}</h2>
    <p>${course.description}</p>
    <h3 style="margin-top:1.25rem;font-size:1.05rem;">Temario principal</h3>
    <ul class="syllabus-list">${syllabusHtml}</ul>
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;padding-top:1rem;border-top:1px solid #e2e8f0;">
      <div>
        <span style="font-size:0.82rem;color:#64748b;display:block;">Inversión</span>
        <strong style="font-size:1.45rem;">${course.price}</strong>
      </div>
      <a href="${course.checkoutUrl}" class="btn btn-primary">Solicitar inscripción →</a>
    </div>
  `);
}

/* ---------- Renderizadores por sección ---------- */
function renderResourceCard(res) {
  return `
    <article class="card">
      <div class="card-meta">
        <span class="badge">${res.category}</span>
        <span>${res.downloads}</span>
      </div>
      <h3>${res.title}</h3>
      <p>${res.description}</p>
      <div class="card-footer">
        <span style="font-size:0.82rem;font-weight:700;color:#64748b;">${res.format}</span>
        <button type="button" class="btn btn-primary btn-sm" data-open-resource="${res.id}">Descargar gratis</button>
      </div>
    </article>
  `;
}

function renderBlogCard(post) {
  return `
    <article class="card">
      <div class="card-cover" style="background: linear-gradient(135deg, ${post.accent}, #0f172a);">
        <span style="font-size:0.78rem;opacity:0.9;text-transform:uppercase;letter-spacing:0.06em;">${post.category}</span>
        <span style="font-size:1.02rem;line-height:1.25;">${post.title}</span>
      </div>
      <div class="card-meta">
        <span>${post.date}</span>
        <span>· ${post.readTime}</span>
      </div>
      <p>${post.excerpt}</p>
      <div class="card-footer">
        <button type="button" class="card-link" data-open-article="${post.id}">Leer artículo completo →</button>
      </div>
    </article>
  `;
}

function renderCourseCard(course) {
  return `
    <article class="card">
      <div class="card-meta">
        <span class="badge">${course.badge}</span>
        <span>${course.duration}</span>
      </div>
      <h3>${course.title}</h3>
      <p>${course.description}</p>
      <div class="card-footer">
        <strong style="font-size:1.15rem;">${course.price}</strong>
        <button type="button" class="btn btn-dark btn-sm" data-open-course="${course.id}">Ver temario</button>
      </div>
    </article>
  `;
}

function bindCardActions() {
  document.addEventListener('click', (e) => {
    const resBtn = e.target.closest('[data-open-resource]');
    if (resBtn && SITE_DATA) {
      const item = SITE_DATA.resources.find((r) => r.id === resBtn.dataset.openResource);
      if (item) openResourceModal(item);
    }

    const postBtn = e.target.closest('[data-open-article]');
    if (postBtn && SITE_DATA) {
      const item = SITE_DATA.blogPosts.find((p) => p.id === postBtn.dataset.openArticle);
      if (item) openArticleModal(item);
    }

    const courseBtn = e.target.closest('[data-open-course]');
    if (courseBtn && SITE_DATA) {
      const item = SITE_DATA.courses.find((c) => c.id === courseBtn.dataset.openCourse);
      if (item) openCourseModal(item);
    }
  });
}

function initHomeSections() {
  const homeRes = document.getElementById('home-resources');
  if (homeRes && SITE_DATA) {
    homeRes.innerHTML = SITE_DATA.resources.slice(0, 3).map(renderResourceCard).join('');
  }

  const homePosts = document.getElementById('home-blog');
  if (homePosts && SITE_DATA) {
    homePosts.innerHTML = SITE_DATA.blogPosts.slice(0, 3).map(renderBlogCard).join('');
  }

  const homeEvents = document.getElementById('home-events');
  if (homeEvents && SITE_DATA) {
    homeEvents.innerHTML = SITE_DATA.events.map((ev) => `
      <div class="event-row">
        <div class="event-date">${ev.date}</div>
        <div style="flex:1;min-width:220px;">
          <strong style="display:block;font-size:1.05rem;">${ev.title}</strong>
          <span style="font-size:0.88rem;color:#64748b;">${ev.city} · ${ev.type}</span>
        </div>
        <a href="contacto.html?servicio=Speaker%20%2F%20Conferencias" class="btn btn-secondary btn-sm">Más información</a>
      </div>
    `).join('');
  }
}

function initBlogPage() {
  const grid = document.getElementById('blog-grid');
  if (!grid || !SITE_DATA) return;

  const filtersWrap = document.getElementById('blog-filters');
  const searchInput = document.getElementById('blog-search');
  let activeCategory = 'Todos';
  let query = '';

  const categories = ['Todos', ...new Set(SITE_DATA.blogPosts.map((p) => p.category))];
  filtersWrap.innerHTML = categories.map((cat) => `
    <button type="button" class="filter-btn ${cat === 'Todos' ? 'active' : ''}" data-cat="${cat}">${cat}</button>
  `).join('');

  function render() {
    const filtered = SITE_DATA.blogPosts.filter((p) => {
      const matchCat = activeCategory === 'Todos' || p.category === activeCategory;
      const text = `${p.title} ${p.excerpt} ${p.category}`.toLowerCase();
      const matchQuery = !query || text.includes(query);
      return matchCat && matchQuery;
    });

    grid.innerHTML = filtered.length
      ? filtered.map(renderBlogCard).join('')
      : `<p style="grid-column:1/-1;text-align:center;padding:2rem 0;">No encontramos artículos con ese filtro. Prueba otra palabra clave.</p>`;
  }

  filtersWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    filtersWrap.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value.trim().toLowerCase();
      render();
    });
  }

  render();
}

function initResourcesPage() {
  const grid = document.getElementById('resources-grid');
  if (!grid || !SITE_DATA) return;

  const filtersWrap = document.getElementById('resources-filters');
  const searchInput = document.getElementById('resources-search');
  let activeCategory = 'Todos';
  let query = '';

  const categories = ['Todos', ...new Set(SITE_DATA.resources.map((r) => r.category))];
  filtersWrap.innerHTML = categories.map((cat) => `
    <button type="button" class="filter-btn ${cat === 'Todos' ? 'active' : ''}" data-cat="${cat}">${cat}</button>
  `).join('');

  function render() {
    const filtered = SITE_DATA.resources.filter((r) => {
      const matchCat = activeCategory === 'Todos' || r.category === activeCategory;
      const text = `${r.title} ${r.description} ${r.format}`.toLowerCase();
      const matchQuery = !query || text.includes(query);
      return matchCat && matchQuery;
    });

    grid.innerHTML = filtered.length
      ? filtered.map(renderResourceCard).join('')
      : `<p style="grid-column:1/-1;text-align:center;padding:2rem 0;">No hay recursos que coincidan con tu búsqueda.</p>`;
  }

  filtersWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    filtersWrap.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value.trim().toLowerCase();
      render();
    });
  }

  render();
}

function initCoursesPage() {
  const grid = document.getElementById('courses-grid');
  if (!grid || !SITE_DATA) return;

  const filtersWrap = document.getElementById('courses-filters');
  let activeCategory = 'Todos';

  const categories = ['Todos', ...new Set(SITE_DATA.courses.map((c) => c.category))];
  filtersWrap.innerHTML = categories.map((cat) => `
    <button type="button" class="filter-btn ${cat === 'Todos' ? 'active' : ''}" data-cat="${cat}">${cat}</button>
  `).join('');

  function render() {
    const filtered = SITE_DATA.courses.filter((c) => activeCategory === 'Todos' || c.category === activeCategory);
    grid.innerHTML = filtered.map(renderCourseCard).join('');
  }

  filtersWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    filtersWrap.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });

  render();
}

function initAboutExtras() {
  const booksWrap = document.getElementById('books-grid');
  if (booksWrap && SITE_DATA) {
    booksWrap.innerHTML = SITE_DATA.books.map((b) => `
      <article class="card">
        <span class="badge" style="align-self:flex-start;margin-bottom:0.85rem;">Edición ${b.year}</span>
        <h3>${b.title}</h3>
        <p>${b.subtitle}</p>
        <div class="card-footer">
          <a href="contacto.html?servicio=Libros%20y%20Licencias" class="card-link">Solicitar información →</a>
        </div>
      </article>
    `).join('');
  }

  const podcastWrap = document.getElementById('podcast-grid');
  if (podcastWrap && SITE_DATA) {
    podcastWrap.innerHTML = SITE_DATA.podcast.map((p) => `
      <article class="card">
        <div class="card-meta">
          <span class="badge">${p.ep}</span>
          <span>🎧 ${p.duration}</span>
        </div>
        <h3>${p.title}</h3>
        <div class="card-footer">
          <a href="blog.html" class="card-link">Escuchar / Ver notas →</a>
        </div>
      </article>
    `).join('');
  }
}

function initFaqs() {
  const wrap = document.getElementById('faq-list');
  if (!wrap || !SITE_DATA) return;

  wrap.innerHTML = SITE_DATA.faqs.map((faq, idx) => `
    <div class="faq-item ${idx === 0 ? 'open' : ''}">
      <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
        <span>${faq.question}</span>
        <span class="icon">+</span>
      </button>
      <div class="faq-body">${faq.answer}</div>
    </div>
  `).join('');

  wrap.addEventListener('click', (e) => {
    const trigger = e.target.closest('.faq-trigger');
    if (!trigger) return;
    const item = trigger.closest('.faq-item');
    const isOpen = item.classList.toggle('open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });
}

function initForms() {
  // Newsletter form
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    const feedback = document.getElementById('newsletter-feedback');
    newsletterForm.addEventListener('submit', (e) => {
      const action = newsletterForm.getAttribute('action') || '';
      if (!action || action.includes('TU_ID_AQUI')) {
        e.preventDefault();
        const checkedTopics = [...newsletterForm.querySelectorAll('input[name="boletin"]:checked')].map((i) => i.value);
        if (!checkedTopics.length) {
          feedback.className = 'form-feedback error show';
          feedback.textContent = 'Selecciona al menos un boletín temático para suscribirte.';
          return;
        }
        feedback.className = 'form-feedback success show';
        feedback.textContent = `¡Suscripción registrada en modo demo para: ${checkedTopics.join(', ')}! Conecta tu endpoint de Formspree o Brevo en index.html para recibir correos reales.`;
        newsletterForm.reset();
      }
    });
  }

  // Contact form + preselección desde ?servicio=...
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get('servicio');
    const select = document.getElementById('contact-service');
    if (serviceParam && select) {
      [...select.options].forEach((opt) => {
        if (opt.value.toLowerCase() === serviceParam.toLowerCase()) {
          select.value = opt.value;
        }
      });
    }

    const feedback = document.getElementById('contact-feedback');
    contactForm.addEventListener('submit', (e) => {
      const action = contactForm.getAttribute('action') || '';
      if (!action || action.includes('TU_ID_AQUI')) {
        e.preventDefault();
        feedback.className = 'form-feedback success show';
        feedback.textContent = '¡Mensaje recibido en modo demo! Para activar envíos reales en GitHub Pages, coloca tu URL gratuita de Formspree en el atributo action del formulario en contacto.html.';
        contactForm.reset();
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  initPromoBar();
  initMobileNav();
  initCounters();
  await loadSiteData();
  bindCardActions();
  initHomeSections();
  initBlogPage();
  initResourcesPage();
  initCoursesPage();
  initAboutExtras();
  initFaqs();
  initForms();
});
