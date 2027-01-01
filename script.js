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

  const PILLAR_ORDER = ['Reflection', 'Empathy', 'Responsibility', 'Dignity'];
  const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'vs', 'yet']);
  const ACRONYMS = new Set(['AI', 'UK', 'US', 'USA', 'INDIA', 'PDF', 'QR', 'ECI']);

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

  const classifyArticle = (article) => {
    if (article.pillar && article.subtopic) {
      return { pillar: article.pillar, subtopic: article.subtopic };
    }
    const text = `${article.title || ''} ${article.summary || ''}`.toLowerCase();
    if (/\b(admin|administration|war|caracas|havana|adivasis?|vote|justice|neutral|neutrality|accountability|leadership|caste|political|democracy|citizens?|elections?|delimitation|institutions?)\b/.test(text)) {
      return { pillar: 'Responsibility', subtopic: 'Democracy & Civic Courage' };
    }
    if (/\b(hatred|dignity|privacy|corporate|poor|worker|rights|social media|youtube|dopamine|algorithm|addict|fairness)\b/.test(text)) {
      return { pillar: 'Dignity', subtopic: 'Human Rights & Equality' };
    }
    if (/\b(empathy|kindness|christmas|knock|compassion|parking|bridges?|forgive|sons|children)\b/.test(text)) {
      return { pillar: 'Empathy', subtopic: 'Compassion in Action' };
    }
    return { pillar: 'Reflection', subtopic: 'Self-Awareness & Habits' };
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

  const truncate = (text, max = 128) => {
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

  // Gentle scroll reveal that never hides jumped-to sections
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
    }, { threshold: 0.03, rootMargin: '0px 0px -10px 0px' });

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

  const articles = rawArticles.map((article) => {
    const displayTitle = normalizeHeadline(article.title);
    const { pillar, subtopic } = classifyArticle({ ...article, title: displayTitle });
    const rawImg = article.image ? safeUrl(article.image) : '';
    const image = /^https?:\/\//i.test(rawImg) ? rawImg : '';
    return {
      title: displayTitle,
      url: safeUrl(article.url),
      publishedAt: article.publishedAt || '',
      formattedDate: formatDate(article.publishedAt),
      summary: truncate(article.summary || ''),
      readTime: article.readTime || 'Article',
      image,
      pillar,
      subtopic
    };
  });

  // Compute pillar & sub-topic counts
  const pillarCounts = {};
  const subtopicsByPillar = {};
  const allSubtopics = new Set();

  for (const p of PILLAR_ORDER) {
    pillarCounts[p] = 0;
    subtopicsByPillar[p] = new Map();
  }

  for (const a of articles) {
    const p = PILLAR_ORDER.includes(a.pillar) ? a.pillar : 'Reflection';
    pillarCounts[p] += 1;
    allSubtopics.add(a.subtopic);
    subtopicsByPillar[p].set(a.subtopic, (subtopicsByPillar[p].get(a.subtopic) || 0) + 1);
  }

  // Update live homepage counters & pillar sub-topic chips
  const heroEssayCount = document.getElementById('heroEssayCount');
  if (heroEssayCount) heroEssayCount.textContent = String(articles.length);
  const heroSubtopicCount = document.getElementById('heroSubtopicCount');
  if (heroSubtopicCount) heroSubtopicCount.textContent = String(allSubtopics.size);
  const authorEssayCount = document.getElementById('authorEssayCount');
  if (authorEssayCount) authorEssayCount.textContent = String(articles.length);
  const browseAllBtn = document.getElementById('browseAllBtn');
  if (browseAllBtn) browseAllBtn.textContent = `Browse All ${articles.length} Articles by Topic`;

  document.querySelectorAll('[data-pillar-count]').forEach((el) => {
    const p = el.dataset.pillarCount;
    const count = pillarCounts[p] || 0;
    el.textContent = `${count} article${count === 1 ? '' : 's'}`;
  });

  document.querySelectorAll('[data-pillar-chips]').forEach((container) => {
    const p = container.dataset.pillarChips;
    const map = subtopicsByPillar[p];
    if (!map) return;
    container.innerHTML = Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([sub, cnt]) => {
        const href = `articles.html?pillar=${encodeURIComponent(p)}&subtopic=${encodeURIComponent(sub)}`;
        return `<a class="vp-chip" href="${escapeHtml(href)}">${escapeHtml(sub)} <span>${cnt}</span></a>`;
      })
      .join('');
  });

  const bookAnchor = (title) =>
    `book-${String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

  const renderBooks = () => {
    const bookGrid = document.getElementById('bookGrid');
    if (!bookGrid || !fallbackData.books) return;

    bookGrid.innerHTML = fallbackData.books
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
    if (!upcomingGrid || !fallbackData.upcomingBooks) return;

    upcomingGrid.innerHTML = fallbackData.upcomingBooks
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

  const renderArticleCard = (article) => {
    const pillarClass = `pillar-${article.pillar.toLowerCase()}`;
    const hasThumb = Boolean(article.image);
    const metaParts = [article.formattedDate, article.readTime].filter(Boolean).join(' · ');
    return `
      <a class="article-card ${escapeHtml(pillarClass)}" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">
        <div class="article-cover${hasThumb ? ' has-thumb' : ''}">
          ${hasThumb ? `<img class="article-thumb" src="${escapeHtml(article.image)}" alt="${escapeHtml(article.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="const p=this.parentElement;this.remove();if(p)p.classList.remove('has-thumb');" />` : ''}
          <div class="article-cover-top">
            <span class="article-cover-pillar">${escapeHtml(article.pillar)}</span>
            <span class="article-cover-subtopic">${escapeHtml(article.subtopic)}</span>
          </div>
          <span class="article-cover-rule" aria-hidden="true"></span>
          <span class="article-cover-title" aria-hidden="true">${escapeHtml(truncate(article.title, 62))}</span>
        </div>
        <div class="article-body">
          <span class="article-meta">${escapeHtml(metaParts || 'Medium article')}</span>
          <h3>${escapeHtml(article.title)}</h3>
          ${article.summary ? `<p class="article-excerpt">${escapeHtml(article.summary)}</p>` : ''}
          <span class="article-link">Read on Medium →</span>
        </div>
      </a>
    `;
  };

  const renderHomepageArticles = () => {
    const articleGrid = document.getElementById('articleGrid');
    if (!articleGrid) return;
    const featured = articles.slice(0, 6);
    articleGrid.innerHTML = featured.length
      ? featured.map(renderArticleCard).join('')
      : '<p class="empty-message">No articles available right now.</p>';
  };

  const renderArchive = () => {
    const archiveContainer = document.getElementById('archiveArticles');
    if (!archiveContainer) return;

    const articleCount = document.getElementById('articleCount');
    const searchInput = document.getElementById('articleSearch');
    const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
    const viewButtons = Array.from(document.querySelectorAll('.view-btn'));
    const subtopicBar = document.getElementById('subtopicFilters');
    const distBar = document.getElementById('distributionBar');
    const distLegend = document.getElementById('distributionLegend');

    const params = new URLSearchParams(window.location.search);
    let activePillar = params.get('pillar') || 'All';
    if (!['All', ...PILLAR_ORDER].includes(activePillar)) activePillar = 'All';
    let activeSubtopic = params.get('subtopic') || 'All';
    let viewMode = 'grouped';
    let query = '';

    // Render visual Pillar Distribution Infographic Bar
    if (distBar && distLegend && articles.length > 0) {
      distBar.innerHTML = PILLAR_ORDER.map((p) => {
        const pct = ((pillarCounts[p] || 0) / articles.length) * 100;
        if (!pct) return '';
        return `<button type="button" class="dist-seg dist-${p.toLowerCase()}" data-dist-pillar="${p}" style="width:${pct.toFixed(2)}%" title="${p}: ${pillarCounts[p]} articles (${Math.round(pct)}%)"></button>`;
      }).join('');

      distLegend.innerHTML = PILLAR_ORDER.map((p) => {
        const cnt = pillarCounts[p] || 0;
        const pct = Math.round((cnt / articles.length) * 100);
        return `<button type="button" class="dist-legend-item" data-dist-pillar="${p}">
          <span class="dist-dot dist-${p.toLowerCase()}"></span>
          <strong>${p}</strong>
          <span>${cnt} (${pct}%)</span>
        </button>`;
      }).join('');

      document.querySelectorAll('[data-dist-pillar]').forEach((el) => {
        el.addEventListener('click', () => {
          activePillar = el.dataset.distPillar || 'All';
          activeSubtopic = 'All';
          syncControls();
          drawArchive();
        });
      });
    }

    const renderSubtopicChips = () => {
      if (!subtopicBar) return;
      const counts = new Map();
      const scope = activePillar === 'All' ? articles : articles.filter((a) => a.pillar === activePillar);
      for (const a of scope) {
        counts.set(a.subtopic, (counts.get(a.subtopic) || 0) + 1);
      }
      if (activeSubtopic !== 'All' && !counts.has(activeSubtopic)) {
        activeSubtopic = 'All';
      }
      const chips = [
        `<button type="button" class="subtopic-chip${activeSubtopic === 'All' ? ' is-active' : ''}" data-subtopic="All">All sub-topics (${scope.length})</button>`
      ];
      for (const [sub, cnt] of Array.from(counts.entries()).sort((a, b) => b[1] - a[1])) {
        chips.push(
          `<button type="button" class="subtopic-chip${activeSubtopic === sub ? ' is-active' : ''}" data-subtopic="${escapeHtml(sub)}">${escapeHtml(sub)} (${cnt})</button>`
        );
      }
      subtopicBar.innerHTML = chips.join('');
      subtopicBar.querySelectorAll('.subtopic-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          activeSubtopic = chip.dataset.subtopic || 'All';
          renderSubtopicChips();
          drawArchive();
        });
      });
    };

    const syncControls = () => {
      filterButtons.forEach((btn) => {
        const isActive = btn.dataset.pillar === activePillar;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
      viewButtons.forEach((btn) => {
        const isActive = btn.dataset.view === viewMode;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
      renderSubtopicChips();
    };

    const drawArchive = () => {
      const q = query.trim().toLowerCase();
      const filtered = articles.filter((a) => {
        const matchPillar = activePillar === 'All' || a.pillar === activePillar;
        const matchSub = activeSubtopic === 'All' || a.subtopic === activeSubtopic;
        const matchQuery = !q || `${a.title} ${a.summary} ${a.pillar} ${a.subtopic}`.toLowerCase().includes(q);
        return matchPillar && matchSub && matchQuery;
      });

      if (articleCount) articleCount.textContent = `(${filtered.length})`;

      if (!filtered.length) {
        archiveContainer.innerHTML = '<p class="empty-message">No articles matched your filter. Try selecting “All” or clearing the search.</p>';
        return;
      }

      if (viewMode === 'newest') {
        archiveContainer.innerHTML = `<div class="article-grid">${filtered.map(renderArticleCard).join('')}</div>`;
        return;
      }

      // Group visually by Pillar -> Sub-topic
      const groups = new Map();
      for (const a of filtered) {
        const key = `${a.pillar}|||${a.subtopic}`;
        if (!groups.has(key)) groups.set(key, { pillar: a.pillar, subtopic: a.subtopic, items: [] });
        groups.get(key).items.push(a);
      }

      const sortedGroups = Array.from(groups.values()).sort((a, b) => {
        const pDiff = PILLAR_ORDER.indexOf(a.pillar) - PILLAR_ORDER.indexOf(b.pillar);
        if (pDiff !== 0) return pDiff;
        return b.items.length - a.items.length;
      });

      archiveContainer.innerHTML = sortedGroups
        .map(
          (g) => `
            <section class="topic-group" aria-label="${escapeHtml(g.subtopic)}">
              <div class="topic-group-header">
                <span class="topic-pillar-dot dist-${escapeHtml(g.pillar.toLowerCase())}"></span>
                <span class="topic-pillar-label">${escapeHtml(g.pillar)}</span>
                <h2>${escapeHtml(g.subtopic)}</h2>
                <span class="topic-count">${g.items.length} article${g.items.length === 1 ? '' : 's'}</span>
              </div>
              <div class="article-grid">
                ${g.items.map(renderArticleCard).join('')}
              </div>
            </section>
          `
        )
        .join('');
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activePillar = btn.dataset.pillar || 'All';
        activeSubtopic = 'All';
        syncControls();
        drawArchive();
      });
    });

    viewButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        viewMode = btn.dataset.view || 'grouped';
        syncControls();
        drawArchive();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        query = e.target.value || '';
        drawArchive();
      });
    }

    syncControls();
    drawArchive();
  };

  // Optional live newsletter URL injection
  if (fallbackData.brand?.newsletterUrl) {
    const actions = document.getElementById('newsletterActions');
    if (actions) {
      const primary = actions.querySelector('.primary-button');
      if (primary) {
        primary.href = safeUrl(fallbackData.brand.newsletterUrl);
        primary.textContent = 'Join The Sunday Pause';
      }
    }
  }

  // Smooth anchor scrolling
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
  renderHomepageArticles();
  renderArchive();
});
