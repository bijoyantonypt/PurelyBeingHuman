document.addEventListener('DOMContentLoaded', async () => {
  const escapeHtml = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const safeUrl = (url) => {
    try {
      const parsed = new URL(String(url || ''), window.location.href);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:'
        ? parsed.toString()
        : '#';
    } catch {
      return '#';
    }
  };

  const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'vs', 'yet']);
  const ACRONYMS = new Set(['AI', 'UK', 'US', 'USA', 'INDIA', 'PDF', 'QR']);

  const normalizeHeadline = (rawTitle) => {
    const title = String(rawTitle || '').trim();
    const letters = title.replace(/[^A-Za-z]/g, '');
    if (letters.length < 10 || letters !== letters.toUpperCase()) {
      return title;
    }
    return title
      .toLowerCase()
      .split(/(\s+|[—–:\-])/)
      .map((token, idx, arr) => {
        if (!/[a-z]/i.test(token)) return token;
        const upper = token.toUpperCase();
        if (ACRONYMS.has(upper)) return upper;
        const isFirst = idx === 0;
        const isLast = idx === arr.length - 1;
        const prevSep = idx > 0 ? arr[idx - 1] : '';
        const prevToken = idx > 1 ? arr[idx - 2] : '';
        const afterColon = /[:—–]/.test(prevSep) || /[:—–]/.test(prevToken);
        const lower = token.toLowerCase();
        if (!isFirst && !isLast && !afterColon && SMALL_WORDS.has(lower)) {
          return lower;
        }
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      })
      .join('');
  };

  const classifyPillar = (article) => {
    if (article.pillar) return article.pillar;
    const text = `${article.title || ''} ${article.summary || ''}`.toLowerCase();
    if (/\b(admin|administration|power|war|caracas|havana|adivasis?|vote|justice|neutral|neutrality|accountability|leadership|caste|political|democracy|citizens?)\b/.test(text)) {
      return 'Responsibility';
    }
    if (/\b(hatred|dignity|privacy|corporate|poor|worker|rights|social media|youtube|dopamine|algorithm|addict|manipulation)\b/.test(text)) {
      return 'Dignity';
    }
    if (/\b(empathy|kindness|love|christmas|knock|compassion|parking|bridges?|forgive|friendship|care)\b/.test(text)) {
      return 'Empathy';
    }
    return 'Reflection';
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const truncate = (text, max = 135) => {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= max) return clean;
    return `${clean.slice(0, max).replace(/\s+\S*$/, '')}…`;
  };

  // Theme toggle
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const setTheme = (theme) => {
      const isDark = theme === 'dark';
      const nextMode = isDark ? 'light' : 'dark';
      const label = `Switch to ${nextMode} mode`;

      document.documentElement.dataset.theme = theme;
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.title = label;

      const themeColor = document.querySelector('meta[name="theme-color"]');
      if (themeColor) {
        themeColor.setAttribute('content', isDark ? '#0b1528' : '#f8f7f3');
      }

      try {
        localStorage.setItem('purelybeinghuman-theme', theme);
      } catch {}
    };

    const initialTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    setTheme(initialTheme);
    themeToggle.addEventListener('click', () => {
      const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(nextTheme);
    });
  }

  // Gentle scroll reveal that never strands sections invisible
  const sections = Array.from(document.querySelectorAll('.section-block, .closing-panel'));
  const revealAll = () => sections.forEach((s) => s.classList.add('is-visible'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -10px 0px' });

    sections.forEach((section, index) => {
      if (index < 2) {
        section.classList.add('is-visible');
      } else {
        section.classList.add('reveal-on-scroll');
        revealObserver.observe(section);
      }
    });

    window.addEventListener('hashchange', revealAll);
  }

  const fallbackData = window.siteData || {
    books: [],
    upcomingBooks: [],
    mediumArticles: []
  };

  let feedData = { articles: [] };
  try {
    const response = await fetch('medium-feed.json', { cache: 'no-store' });
    if (response.ok) {
      feedData = await response.json();
    }
  } catch (error) {
    console.warn('Could not load Medium feed JSON:', error);
  }

  const rawArticles = (Array.isArray(feedData.articles) && feedData.articles.length > 0)
    ? feedData.articles
    : (fallbackData.mediumArticles || []);

  const data = {
    ...fallbackData,
    mediumArticles: rawArticles.map((article) => {
      const displayTitle = normalizeHeadline(article.title);
      const pillar = classifyPillar({ ...article, title: displayTitle });
      return {
        title: displayTitle,
        url: safeUrl(article.url),
        publishedAt: article.publishedAt || '',
        formattedDate: formatDate(article.publishedAt),
        summary: truncate(article.summary || ''),
        readTime: article.readTime || 'Essay',
        pillar
      };
    })
  };

  const bookAnchor = (title) =>
    `book-${String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

  const renderBooks = () => {
    const bookGrid = document.getElementById('bookGrid');
    if (!bookGrid || !data.books) return;

    bookGrid.innerHTML = data.books
      .map(
        (book) => `
          <article id="${escapeHtml(bookAnchor(book.title))}" class="book-card accent-${escapeHtml(book.accent || 'default')}">
            <div class="book-cover">
              <img
                class="book-cover-image${book.title === 'Empathy Revolution' ? ' book-cover-light' : ''}"
                src="${escapeHtml(book.image || '')}"
                alt="${escapeHtml(book.title)} — ${escapeHtml(book.subtitle || '')}"
                width="600"
                height="900"
                loading="lazy"
              />
            </div>
            <div class="book-content">
              <p class="book-meta">${escapeHtml(book.pillar || 'Book')} &middot; Available now</p>
              <h3>${escapeHtml(book.title)}</h3>
              <p class="book-subtitle">${escapeHtml(book.subtitle || '')}</p>
              <p class="book-description">${escapeHtml(book.description || '')}</p>
              <div class="store-tags">
                ${(book.availability || [])
                  .map(
                    (store) =>
                      `<a href="${escapeHtml(safeUrl(store.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(store.name)}</a>`
                  )
                  .join('')}
              </div>
            </div>
          </article>
        `
      )
      .join('');
  };

  const renderUpcomingBooks = () => {
    const upcomingGrid = document.getElementById('upcomingGrid');
    if (!upcomingGrid || !data.upcomingBooks) return;

    upcomingGrid.innerHTML = data.upcomingBooks
      .map(
        (book) => `
          <article id="${escapeHtml(bookAnchor(book.title))}" class="upcoming-card">
            <div class="upcoming-content">
              <span class="upcoming-status">${escapeHtml(book.pillar || 'Upcoming')} &middot; ${escapeHtml(book.status || 'Coming next')}</span>
              <h3>${escapeHtml(book.title)}</h3>
              ${book.subtitle ? `<p class="upcoming-subtitle">${escapeHtml(book.subtitle)}</p>` : ''}
              <p>${escapeHtml(book.description || '')}</p>
            </div>
          </article>
        `
      )
      .join('');
  };

  // Editorial typographic cover card (immune to Medium CDN 403 hotlink blocks)
  const renderArticleCard = (article) => {
    const pillarClass = `pillar-${article.pillar.toLowerCase()}`;
    const metaParts = [article.formattedDate, article.readTime].filter(Boolean).join(' · ');
    return `
      <a class="article-card ${escapeHtml(pillarClass)}" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">
        <div class="article-cover" aria-hidden="true">
          <span class="article-cover-pillar">${escapeHtml(article.pillar)}</span>
          <span class="article-cover-rule"></span>
          <span class="article-cover-title">${escapeHtml(truncate(article.title, 64))}</span>
        </div>
        <div class="article-body">
          <span class="article-meta">${escapeHtml(metaParts || 'Medium essay')}</span>
          <h3>${escapeHtml(article.title)}</h3>
          ${article.summary ? `<p class="article-excerpt">${escapeHtml(article.summary)}</p>` : ''}
          <span class="article-link">Read on Medium →</span>
        </div>
      </a>
    `;
  };

  const renderArticles = () => {
    const articleGrid = document.getElementById('articleGrid');
    if (articleGrid) {
      // Show 6 curated latest essays on homepage for a balanced 3×2 grid
      const featured = data.mediumArticles.slice(0, 6);
      articleGrid.innerHTML = featured.length
        ? featured.map(renderArticleCard).join('')
        : '<p class="empty-message">No articles available right now. Visit <a href="https://medium.com/purely-being-human" target="_blank" rel="noopener noreferrer">Medium</a> directly.</p>';
    }

    const archiveContainer = document.getElementById('archiveArticles');
    if (!archiveContainer) return;

    const articleCount = document.getElementById('articleCount');
    const searchInput = document.getElementById('articleSearch');
    const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));

    const params = new URLSearchParams(window.location.search);
    let activePillar = params.get('pillar') || 'All';
    if (!['All', 'Reflection', 'Empathy', 'Responsibility', 'Dignity'].includes(activePillar)) {
      activePillar = 'All';
    }
    let query = '';

    const syncActiveButton = () => {
      filterButtons.forEach((btn) => {
        const isActive = btn.dataset.pillar === activePillar;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    };

    const drawArchive = () => {
      const q = query.trim().toLowerCase();
      const filtered = data.mediumArticles.filter((article) => {
        const matchPillar = activePillar === 'All' || article.pillar === activePillar;
        const matchQuery = !q || `${article.title} ${article.summary} ${article.pillar}`.toLowerCase().includes(q);
        return matchPillar && matchQuery;
      });

      if (articleCount) {
        articleCount.textContent = `(${filtered.length})`;
      }

      archiveContainer.innerHTML = filtered.length
        ? filtered.map(renderArticleCard).join('')
        : '<p class="empty-message">No essays matched your filter. Try another pillar or clear the search.</p>';
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activePillar = btn.dataset.pillar || 'All';
        syncActiveButton();
        drawArchive();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        query = e.target.value || '';
        drawArchive();
      });
    }

    syncActiveButton();
    drawArchive();
  };

  // Optional live newsletter URL injection from site-data.js
  if (data.brand?.newsletterUrl) {
    const actions = document.getElementById('newsletterActions');
    if (actions) {
      const primary = actions.querySelector('.primary-button');
      if (primary) {
        primary.href = safeUrl(data.brand.newsletterUrl);
        primary.textContent = 'Join The Sunday Pause';
      }
    }
  }

  // Smooth anchor scrolling (ensuring target section is revealed immediately)
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        event.preventDefault();
        revealAll();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  renderBooks();
  renderUpcomingBooks();
  renderArticles();
});
