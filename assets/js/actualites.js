/* ===== OB GROUPE — actualités (assets/data/actualites.json) : à la une + filtres par catégorie ===== */
(function () {
  var root = document.getElementById('newsList');
  if (!root) return;
  var src = root.dataset.src || 'assets/data/actualites.json';

  var CATS = {
    applications: 'Applications',
    formations: 'Formations & webinaires',
    recrutement: 'Recrutement',
    realisations: 'Réalisations & chantiers',
    entreprise: 'Vie de l\'entreprise'
  };

  function esc(s) {
    return (s == null ? '' : String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(String(iso).slice(0, 10) + 'T12:00:00');
    if (isNaN(d)) return '';
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function teaser(item) {
    if (item.summary) return item.summary;
    var t = String(item.body || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return t.length > 150 ? t.slice(0, 150).replace(/\s+\S*$/, '') + '…' : t;
  }
  function link(url, label, cls) {
    if (!url) return '';
    var ext = /^https?:/.test(url);
    return '<a href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + ' class="btn ' + cls + '">' + esc(label || 'En savoir plus') + '</a>';
  }
  function recruitHTML(item) {
    if (!item.recruit_poste) return '';
    var email = item.recruit_email ? '<div><div class="rk">E-mail</div><div class="rv"><a href="mailto:' + esc(item.recruit_email) + '" style="color:inherit;text-decoration:none">' + esc(item.recruit_email) + '</a></div></div>' : '';
    var wa = item.recruit_whatsapp ? '<div><div class="rk">WhatsApp</div><div class="rv"><a href="' + esc(item.recruit_whatsapp) + '" target="_blank" rel="noopener" style="color:inherit;text-decoration:none">' + esc(item.recruit_whatsapp_label || 'WhatsApp') + '</a></div></div>' : '';
    return '<div class="recruit-box"><div class="rk">Postes</div><div class="rv">' + esc(item.recruit_poste) + '</div><div class="recruit-grid">' + email + wa + '</div></div>';
  }
  function metaHTML(item) {
    var cat = CATS[item.category] || '';
    var d = fmtDate(item.date);
    return '<div class="nc-meta">' + (d ? '<span class="nc-date">' + esc(d) + '</span>' : '') +
      (cat ? '<span class="nc-cat">' + esc(cat) + '</span>' : '') + '</div>' +
      (item.date_label ? '<div class="nc-event">' + esc(item.date_label) + '</div>' : '');
  }
  function mediaHTML(item) {
    return '<div class="nc-media">' + (item.badge ? '<span class="nc-badge">' + esc(item.badge) + '</span>' : '') +
      (item.image ? '<img src="' + esc(item.image) + '" alt="' + esc(item.image_alt || item.title) + '" loading="lazy">' : '') + '</div>';
  }
  function ctaHTML(item) {
    return '<div class="nc-cta">' + link(item.cta_primary_url, item.cta_primary_label, 'btn-primary') +
      link(item.cta_secondary_url, item.cta_secondary_label, 'btn-ghost nc-ghost') + '</div>';
  }

  function featuredHTML(item) {
    return '<article class="news-card news-featured reveal">' + mediaHTML(item) +
      '<div class="nc-body">' + metaHTML(item) + '<h3>' + esc(item.title) + '</h3>' +
      '<div class="nc-full">' + (item.body || '') + '</div>' + recruitHTML(item) + ctaHTML(item) + '</div></article>';
  }
  function gridCardHTML(item) {
    return '<article class="news-card news-compact reveal">' + mediaHTML(item) +
      '<div class="nc-body">' + metaHTML(item) + '<h3>' + esc(item.title) + '</h3>' +
      '<p class="nc-teaser">' + esc(teaser(item)) + '</p>' +
      '<div class="nc-more" hidden><div class="nc-full">' + (item.body || '') + '</div>' + recruitHTML(item) + '</div>' +
      '<button type="button" class="nc-toggle" aria-expanded="false">Lire la suite</button>' +
      ctaHTML(item) + '</div></article>';
  }

  var items = [], current = 'all';

  function render() {
    var list = items.filter(function (i) { return current === 'all' || i.category === current; });
    var grid = document.getElementById('newsGrid'), feat = document.getElementById('newsFeatured'), empty = document.getElementById('newsEmpty');
    if (!list.length) { feat.innerHTML = ''; grid.innerHTML = ''; empty.hidden = false; return; }
    empty.hidden = true;
    var fi = 0;
    for (var k = 0; k < list.length; k++) { if (list[k].featured) { fi = k; break; } }
    var first = list.splice(fi, 1)[0];
    feat.innerHTML = featuredHTML(first);
    grid.innerHTML = list.map(gridCardHTML).join('');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    root.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }

  function build() {
    var present = {};
    items.forEach(function (i) { if (i.category) present[i.category] = 1; });
    var btns = '<button type="button" class="filter-btn active" data-cat="all">Toutes</button>';
    Object.keys(CATS).forEach(function (c) {
      if (present[c]) btns += '<button type="button" class="filter-btn" data-cat="' + c + '">' + esc(CATS[c]) + '</button>';
    });
    root.innerHTML = '<div class="filters" id="newsFilters">' + btns + '</div>' +
      '<div id="newsFeatured"></div><div class="news-grid" id="newsGrid"></div>' +
      '<p id="newsEmpty" hidden style="color:var(--muted)">Aucune actualité dans cette catégorie pour le moment.</p>';
    document.getElementById('newsFilters').addEventListener('click', function (e) {
      var b = e.target.closest('.filter-btn'); if (!b) return;
      current = b.dataset.cat;
      this.querySelectorAll('.filter-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      render();
    });
    root.addEventListener('click', function (e) {
      var t = e.target.closest('.nc-toggle'); if (!t) return;
      var more = t.parentNode.querySelector('.nc-more');
      var open = more.hidden;
      more.hidden = !open;
      t.setAttribute('aria-expanded', open);
      t.textContent = open ? 'Réduire' : 'Lire la suite';
    });
    render();
  }

  fetch(src, { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      items = ((data && data.items) || []).slice().sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''));
      });
      if (!items.length) { root.innerHTML = '<p style="color:var(--muted)">Aucune actualité pour le moment.</p>'; return; }
      build();
    })
    .catch(function () {
      root.innerHTML = '<p style="color:var(--muted)">Impossible de charger les actualités pour le moment.</p>';
    });
})();
