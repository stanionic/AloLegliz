(async function applyManagedPageContent() {
  const page = document.body.dataset.sitePage;
  if (!page) return;

  const response = await fetch('/api/site-content/' + encodeURIComponent(page));
  if (!response.ok) throw new Error('Impossible de charger le contenu de la page.');
  const data = await response.json();
  if (!data.ok) throw new Error(data.error || 'Impossible de charger le contenu de la page.');

  const custom = [];
  data.items.forEach(item => {
    if (item.selector.startsWith('custom:')) {
      custom.push(item);
      return;
    }
    let element;
    try {
      element = document.querySelector(item.selector);
    } catch (error) {
      console.error('Sélecteur de contenu invalide :', item.selector, error);
      return;
    }
    if (!element) return;
    if (item.hidden) {
      element.hidden = true;
      return;
    }
    if (item.text_content !== null) element.textContent = item.text_content;
    if (item.href !== null && element instanceof HTMLAnchorElement) {
      if (item.href) {
        element.href = item.href;
        if (/^https?:/i.test(item.href)) {
          element.target = '_blank';
          element.rel = 'noopener noreferrer';
        }
      } else {
        element.removeAttribute('href');
      }
    }
    if (item.src !== null && element instanceof HTMLImageElement) {
      if (item.src) element.src = item.src;
      else element.removeAttribute('src');
    }
    if (item.alt !== null && element instanceof HTMLImageElement) element.alt = item.alt;
  });

  const container = document.getElementById('siteCustomContent');
  if (!container) return;
  const styles = document.createElement('style');
  styles.textContent = `
    .site-custom-content{width:min(1160px,calc(100% - 40px));margin:28px auto}
    .site-content-block{margin:14px 0;padding:24px;background:#fff;border:1px solid #e5e4dc;border-radius:12px}
    .site-content-block h2{margin:0 0 8px;color:#102b3f}
    .site-content-block p{margin:0 0 12px;color:#42545c;white-space:pre-wrap}
    .site-content-block img{display:block;max-width:100%;max-height:420px;object-fit:contain;margin-bottom:14px}
    .site-content-block a{color:#267a72;font-weight:700}
  `;
  document.head.appendChild(styles);
  container.replaceChildren();
  custom.filter(item => !item.hidden).forEach(item => {
    const article = document.createElement('article');
    article.className = 'site-content-block';
    if (item.src) {
      const image = document.createElement('img');
      image.src = item.src;
      image.alt = item.alt || item.text_content || '';
      image.loading = 'lazy';
      article.appendChild(image);
    }
    if (item.text_content) {
      const title = document.createElement('h2');
      title.textContent = item.text_content;
      article.appendChild(title);
    }
    if (item.alt) {
      const body = document.createElement('p');
      body.textContent = item.alt;
      article.appendChild(body);
    }
    if (item.href) {
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = 'En savoir plus';
      if (/^https?:/i.test(item.href)) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      article.appendChild(link);
    }
    container.appendChild(article);
  });
})();
