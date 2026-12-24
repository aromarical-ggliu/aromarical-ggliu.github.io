document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Click-friendly dropdowns on touch/desktop
  document.querySelectorAll('.nav-group > .nav-link').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const group = trigger.closest('.nav-group');
      const wasOpen = group.classList.contains('open');
      document.querySelectorAll('.nav-group').forEach((g) => g.classList.remove('open'));
      if (!wasOpen) group.classList.add('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-group')) {
      document.querySelectorAll('.nav-group').forEach((g) => g.classList.remove('open'));
    }
  });

  // Room 04 category filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const caseItems = document.querySelectorAll('.case-item');
  if (filterBtns.length && caseItems.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        caseItems.forEach((item) => {
          item.style.display = (target === 'all' || item.dataset.cat === target) ? '' : 'none';
        });
      });
    });
  }

  // Connect Form submission (supports optional Web3Forms key; graceful message before activation)
  const form = document.getElementById('connectForm');
  const statusBox = document.getElementById('formStatus');
  if (form && statusBox) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const endpoint = form.dataset.endpoint;
      const submitBtn = form.querySelector('button[type="submit"]');
      if (endpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = '寄送中……';
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' },
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.success !== false) {
            form.style.display = 'none';
            statusBox.classList.add('show');
          } else {
            alert('訊息暫時未能寄出，請稍後再試。');
            submitBtn.disabled = false;
            submitBtn.textContent = '寄出訊息';
          }
        } catch {
          alert('網絡暫時未能連線，請稍後再試。');
          submitBtn.disabled = false;
          submitBtn.textContent = '寄出訊息';
        }
      } else {
        form.style.display = 'none';
        statusBox.classList.add('show');
      }
    });
  }
  // Feedback horizontal slider arrows
  document.querySelectorAll('[data-feedback-slider]').forEach((section) => {
    const track = section.querySelector('.feedback-track');
    const prevBtn = section.querySelector('[data-slider-prev]');
    const nextBtn = section.querySelector('[data-slider-next]');
    if (!track || !prevBtn || !nextBtn) return;
    const step = () => Math.max(300, track.clientWidth * 0.48);
    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -step(), behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: step(), behavior: 'smooth' });
    });
  });

  // Consultation Process scrollytelling walkthrough (/process/)
  const processRoot = document.querySelector('[data-process-page]');
  if (processRoot) {
    const progressFill = document.getElementById('processProgressFill');
    const spyLinks = processRoot.querySelectorAll('[data-process-spy]');
    const sectionIds = ['s1', 's2', 's3', 's4', 's5'];

    window.addEventListener('scroll', () => {
      if (progressFill) {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        progressFill.style.width = (docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0) + '%';
      }
      let current = '';
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 220) current = id;
      });
      spyLinks.forEach((a) => a.classList.toggle('active', a.dataset.processSpy === current));
    });

    if ('IntersectionObserver' in window) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) entry.target.classList.add('is-visible');
          });
        },
        { threshold: 0.1 }
      );
      processRoot.querySelectorAll('.process-reveal').forEach((el) => revealObs.observe(el));
    } else {
      processRoot.querySelectorAll('.process-reveal').forEach((el) => el.classList.add('is-visible'));
    }

    // Pathway selector tabs
    const pathTabs = processRoot.querySelectorAll('[data-path-tab]');
    const pathPanels = processRoot.querySelectorAll('[data-path-panel]');
    pathTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.pathTab;
        pathTabs.forEach((b) => b.classList.toggle('active', b === btn));
        pathPanels.forEach((p) => {
          p.hidden = p.dataset.pathPanel !== target;
        });
      });
    });

    // Dossier architecture tabs
    const docTabs = processRoot.querySelectorAll('[data-doc-tab]');
    const docPanels = processRoot.querySelectorAll('[data-doc-panel]');
    docTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.docTab;
        docTabs.forEach((b) => b.classList.toggle('active', b === btn));
        docPanels.forEach((p) => {
          p.hidden = p.dataset.docPanel !== target;
        });
      });
    });
  }

  // Evidence-Based Aromatherapy Overview (/aromatherapy-overview/)
  const aromaRoot = document.querySelector('[data-aroma-page]');
  if (aromaRoot) {
    const progressFill = document.getElementById('aromaProgressFill');
    const spyLinks = aromaRoot.querySelectorAll('[data-aroma-spy]');
    const sectionIds = ['pathways', 'realms', 'individualized', 'boundaries', 'series'];

    const updateScroll = () => {
      if (progressFill) {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        progressFill.style.width = (docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0) + '%';
      }
      let current = '';
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 220) current = id;
      });
      spyLinks.forEach((a) => a.classList.toggle('active', a.dataset.aromaSpy === current));
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    if ('IntersectionObserver' in window) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      aromaRoot.querySelectorAll('.aroma-reveal').forEach((el) => {
        if (!el.classList.contains('is-visible')) revealObs.observe(el);
      });
    } else {
      aromaRoot.querySelectorAll('.aroma-reveal').forEach((el) => el.classList.add('is-visible'));
    }

    // Pathway switcher
    const pathBtns = aromaRoot.querySelectorAll('[data-aroma-pathway]');
    const pathPanels = aromaRoot.querySelectorAll('[data-aroma-pathway-panel]');
    pathBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.aromaPathway;
        pathBtns.forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-selected', String(isAct));
        });
        pathPanels.forEach((p) => {
          p.classList.toggle('active', p.dataset.aromaPathwayPanel === target);
        });
      });
    });

    // Clinical evidence drawer
    const drawer = aromaRoot.querySelector('[data-evidence-drawer]');
    const drawerBtn = aromaRoot.querySelector('[data-evidence-toggle]');
    if (drawer && drawerBtn) {
      drawerBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        drawerBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    // Six realms tabs
    const realmTabs = aromaRoot.querySelectorAll('[data-aroma-realm]');
    const realmPanels = aromaRoot.querySelectorAll('[data-aroma-realm-panel]');
    realmTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.aromaRealm;
        realmTabs.forEach((t) => {
          const isAct = t === tab;
          t.classList.toggle('active', isAct);
          t.setAttribute('aria-selected', String(isAct));
        });
        realmPanels.forEach((p) => {
          p.classList.toggle('active', p.dataset.aromaRealmPanel === key);
        });
      });
    });
  }

  // Quiet localStorage read-state tracker (zero login, zero external tracking)
  const READ_KEY = 'aromarical_read_v1';
  const loadReadSet = () => {
    try {
      const raw = window.localStorage.getItem(READ_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  };
  const saveReadSet = (set) => {
    try {
      window.localStorage.setItem(READ_KEY, JSON.stringify(Array.from(set).slice(-200)));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  };

  const readSet = loadReadSet();
  const articleEl = document.querySelector('[data-article-slug]');
  if (articleEl) {
    const slug = articleEl.dataset.articleSlug;
    if (slug) {
      readSet.add(slug);
      saveReadSet(readSet);
    }
  }

  document.querySelectorAll('[data-post-slug]').forEach((el) => {
    const slug = el.dataset.postSlug;
    if (slug && readSet.has(slug)) {
      el.classList.add('is-read');
    }
  });

  // Understated Room Sort Toggle (策展脈絡 / 最新發布)
  const SORT_KEY = 'aromarical_sort_pref';
  document.querySelectorAll('[data-sortable-room]').forEach((room) => {
    const list = room.querySelector('[data-sortable-list]');
    const btns = room.querySelectorAll('[data-sort-mode]');
    if (!list || !btns.length) return;

    const applySort = (mode, persist) => {
      const items = Array.from(list.children).filter((el) => el.hasAttribute('data-curated-index'));
      items.sort((a, b) => {
        if (mode === 'latest') {
          const da = Number(a.dataset.sortDate || 0);
          const db = Number(b.dataset.sortDate || 0);
          if (db !== da) return db - da;
        }
        return Number(a.dataset.curatedIndex || 0) - Number(b.dataset.curatedIndex || 0);
      });
      items.forEach((item) => list.appendChild(item));
      btns.forEach((b) => {
        const isAct = b.dataset.sortMode === mode;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', String(isAct));
      });
      if (persist) {
        try {
          window.localStorage.setItem(SORT_KEY, mode);
        } catch {
          // Ignore storage restrictions
        }
      }
    };

    btns.forEach((btn) => {
      btn.addEventListener('click', () => applySort(btn.dataset.sortMode, true));
    });

    try {
      const saved = window.localStorage.getItem(SORT_KEY);
      if (saved === 'latest') applySort('latest', false);
    } catch {
      // Default remains curated order
    }
  });
});
