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
});
