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
});
