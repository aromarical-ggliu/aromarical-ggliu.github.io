import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content');

const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_KEY = 'dc1a498e-85ae-4d02-8e38-2c75a6b5a4b7';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw.trim() };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    meta[key] = val;
  }
  return { meta, body: match[2].trim() };
}

function inlineMarkdown(text) {
  let out = escapeHtml(text);
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*(.+?)\*/g, '<em>$1</em>');
  return out;
}

function renderMarkdown(md) {
  const lines = md.split(/\r?\n/);
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }
    if (line.startsWith('### ')) {
      blocks.push(`<h3>${inlineMarkdown(line.slice(4))}</h3>`);
      i++;
    } else if (line.startsWith('## ')) {
      blocks.push(`<h2>${inlineMarkdown(line.slice(3))}</h2>`);
      i++;
    } else if (line.startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(inlineMarkdown(lines[i].trim().slice(2)));
        i++;
      }
      blocks.push(`<blockquote><p>${quoteLines.join('<br />')}</p></blockquote>`);
    } else if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${inlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i++;
      }
      blocks.push(`<ol>${items.join('')}</ol>`);
    } else if (line.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(`<li>${inlineMarkdown(lines[i].trim().slice(2))}</li>`);
        i++;
      }
      blocks.push(`<ul>${items.join('')}</ul>`);
    } else {
      const para = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('> ') &&
        !lines[i].trim().startsWith('- ') &&
        !/^\d+\.\s+/.test(lines[i].trim())
      ) {
        para.push(inlineMarkdown(lines[i].trim()));
        i++;
      }
      blocks.push(`<p>${para.join('<br />')}</p>`);
    }
  }
  return blocks.join('\n');
}

function loadRoomPosts(roomName) {
  const dir = path.join(CONTENT_DIR, roomName);
  if (!fs.existsSync(dir)) return [];
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort();
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const slug = meta.slug || file.replace(/\.md$/, '');
    return {
      ...meta,
      slug,
      room: roomName,
      url: `/${roomName}/${slug}/`,
      html: renderMarkdown(body),
    };
  });
}

function writePage(relPath, html) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf8');
}

function layout({ title, description, activeNav, activeSub = '', content }) {
  const fullTitle = title === 'Aromarical 澱妍之間' ? title : `${title}｜Aromarical 澱妍之間`;
  const navActive = (key) => (activeNav === key ? ' active' : '');
  const subActive = (key) => (activeSub === key ? ' active' : '');

  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&family=Noto+Sans+TC:wght@300;400;500&family=Noto+Serif+TC:wght@300;400;500&display=swap" rel="stylesheet" />
  <link rel="icon" type="image/svg+xml" href="/assets/images/favicon.svg" />
  <link rel="stylesheet" href="/assets/styles.css" />
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <a href="/" class="brand-mark" aria-label="Aromarical 澱妍之間首頁">
        <img src="/assets/images/aromarical-logo.png" alt="Aromarical" class="brand-logo" />
        <div class="brand-zh">澱 妍 之 間</div>
      </a>

      <nav class="desktop-nav" aria-label="主導覽">
        <a href="/" class="nav-link${navActive('home')}">Home</a>
        <a href="/about/" class="nav-link${navActive('about')}">About</a>

        <div class="nav-group">
          <button type="button" class="nav-link${navActive('curations')}">
            <span>Curations 策展生活</span>
            <span class="nav-caret">▾</span>
          </button>
          <div class="nav-dropdown">
            <div class="nav-dropdown-panel">
              <a href="/philosophy/" class="nav-dropdown-item${subActive('philosophy')}">
                道與哲思 <span class="nav-dropdown-sub">Philosophy &amp; Dao</span>
              </a>
              <a href="/aesthetics/" class="nav-dropdown-item${subActive('aesthetics')}">
                生活美學 <span class="nav-dropdown-sub">Aesthetics of Living</span>
              </a>
              <a href="/explorations/" class="nav-dropdown-item${subActive('explorations')}">
                探索&amp;挑戰 <span class="nav-dropdown-sub">Explorations</span>
              </a>
            </div>
          </div>
        </div>

        <div class="nav-group">
          <button type="button" class="nav-link${navActive('practice')}">
            <span>Practice 專業實踐</span>
            <span class="nav-caret">▾</span>
          </button>
          <div class="nav-dropdown">
            <div class="nav-dropdown-panel">
              <a href="/cases/" class="nav-dropdown-item${subActive('cases')}">
                個案與研究 <span class="nav-dropdown-sub">Insights &amp; Research</span>
              </a>
              <a href="/sessions/" class="nav-dropdown-item${subActive('sessions')}">
                陪伴與合作 <span class="nav-dropdown-sub">Sessions &amp; Collabs</span>
              </a>
            </div>
          </div>
        </div>

        <a href="/connect/" class="nav-link${navActive('connect')}">Connect</a>
      </nav>

      <button id="mobileMenuBtn" type="button" class="mobile-toggle" aria-expanded="false" aria-controls="mobileMenu">
        MENU
      </button>
    </div>

    <div id="mobileMenu" class="mobile-menu">
      <a href="/">Home｜首頁</a>
      <a href="/about/">About｜關於我</a>
      <div class="mobile-menu-group">
        <div class="mobile-menu-label">Curations 策展生活</div>
        <a href="/philosophy/" class="mobile-menu-sub">— 道與哲思</a>
        <a href="/aesthetics/" class="mobile-menu-sub">— 生活美學</a>
        <a href="/explorations/" class="mobile-menu-sub">— 探索&amp;挑戰</a>
      </div>
      <div class="mobile-menu-group">
        <div class="mobile-menu-label">Practice 專業實踐</div>
        <a href="/cases/" class="mobile-menu-sub">— 個案與研究</a>
        <a href="/sessions/" class="mobile-menu-sub">— 陪伴與合作</a>
      </div>
      <div class="mobile-menu-group">
        <a href="/connect/" style="color: var(--tea);">Connect｜留一盞茶的時間</a>
      </div>
    </div>
  </header>

  <main class="container">
    ${content}
  </main>

  <footer class="site-footer">
    <img src="/assets/images/aromarical-logo.png" alt="Aromarical" class="footer-logo" />
    <div class="footer-tagline">澱 妍 之 間 ｜ 順 道 而 為 ・ 清 明 與 溫 暖</div>
    <div class="footer-copy">© 2026–2027 Aromarical · 澱妍之間主理人 Gigi Liu</div>
  </footer>

  <script src="/assets/site.js"></script>
</body>
</html>
`;
}

function renderArticlePage(post, roomMeta) {
  const imgBlock = post.image
    ? `<div class="article-hero-img"><img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" /></div>`
    : '';
  return layout({
    title: post.title,
    description: post.excerpt || post.title,
    activeNav: roomMeta.navGroup,
    activeSub: roomMeta.key,
    content: `
      <article class="main-section container-narrow">
        <a href="/${roomMeta.key}/" class="article-back">← 返回 ${escapeHtml(roomMeta.label)}</a>
        <div class="page-header" style="margin-bottom: 32px;">
          <p class="eyebrow${roomMeta.moss ? ' moss' : ''}">${escapeHtml(roomMeta.eyebrow)} · ${escapeHtml(post.date || '')}</p>
          <h1 class="page-title">${escapeHtml(post.title)}</h1>
          ${post.tag ? `<p class="page-lead" style="margin-top: 10px; font-size: 13px;">${escapeHtml(post.tag)}${post.subtag ? ` ｜ ${escapeHtml(post.subtag)}` : ''}</p>` : ''}
        </div>
        ${imgBlock}
        <div class="article-prose">
          ${post.html}
        </div>
        <div class="article-end">
          <a href="/${roomMeta.key}/" class="text-link">← 瀏覽更多「${escapeHtml(roomMeta.label)}」</a>
          <a href="/connect/" class="btn btn-quiet">留一盞茶的時間・交流感想</a>
        </div>
      </article>
    `,
  });
}

// Load all content
const philosophyPosts = loadRoomPosts('philosophy');
const aestheticsPosts = loadRoomPosts('aesthetics');
const explorationsPosts = loadRoomPosts('explorations');
const casesPosts = loadRoomPosts('cases');
const feedbackRaw = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'feedback.json'), 'utf8'));
const feedbackQuotes = Array.isArray(feedbackRaw) ? feedbackRaw : (feedbackRaw.quotes || []);
const feedbackImpressions = Array.isArray(feedbackRaw) ? [] : (feedbackRaw.impressions || []);

function renderFeedbackSection({ lead = '沒有刻意的包裝與好評模板，只靜靜珍藏每一次對談與陪伴過後，對方自然留下的片言隻語。' } = {}) {
  const impressionsBlock = feedbackImpressions.length
    ? `
      <div class="impressions-bar">
        <div class="impressions-label">匿名問卷裡，最常被選中的對談感受</div>
        <div class="impressions-tags">
          ${feedbackImpressions.map((tag) => `<span class="imp-tag">${escapeHtml(tag)}</span>`).join('')}
        </div>
      </div>`
    : '';

  return `
    <div class="feedback-section" data-feedback-slider>
      <div class="section-head" style="margin-bottom: 18px;">
        <div>
          <p class="eyebrow">Voices from Conversations</p>
          <h2 class="section-title">個案親自回饋</h2>
        </div>
        <p class="card-desc" style="max-width: 390px;">${escapeHtml(lead)}</p>
      </div>

      <div class="feedback-slider-head">
        <div class="feedback-archive-meta">共收錄 ${feedbackQuotes.length} 則真實回饋 · 左右滑動或按箭咀翻閱</div>
        <div class="feedback-arrow-group">
          <button type="button" class="feedback-arrow-btn" data-slider-prev aria-label="上一則回饋">←</button>
          <button type="button" class="feedback-arrow-btn" data-slider-next aria-label="下一則回饋">→</button>
        </div>
      </div>

      <div class="feedback-track">
        ${feedbackQuotes
          .map(
            (item) => `
          <blockquote class="quote-card">
            ${
              item.tagZh
                ? `<div class="quote-meta${item.moss ? ' moss' : ''}">
                    <span>${escapeHtml(item.tagZh)}</span>
                    <span class="quote-meta-en">${escapeHtml(item.tagEn || '')}</span>
                  </div>`
                : ''
            }
            <div class="quote-body">
              <div class="quote-body-inner">
                <p class="quote-text">${escapeHtml(item.quote)}</p>
                ${item.note ? `<p class="quote-note">${escapeHtml(item.note)}</p>` : ''}
              </div>
            </div>
            <footer class="quote-source">${escapeHtml(item.source)}</footer>
          </blockquote>`
          )
          .join('\n')}
      </div>
      ${impressionsBlock}
      <p class="feedback-footnote">* 以上回饋均節錄自真實對話與匿名問卷，已隱去所有姓名與個人處境細節。</p>
    </div>
  `;
}

// 1. HOME PAGE
writePage(
  'index.html',
  layout({
    title: 'Aromarical 澱妍之間',
    description: 'Aromarical 澱妍之間 — 身心照護 × 人生策略私人對談 × 生活美學策展。順道而為，為有緣人帶來一點溫暖、一點清明與一點啟發。',
    activeNav: 'home',
    content: `
      <section class="main-section">
        <div class="hero-grid">
          <div>
            <p class="eyebrow">A Private Sanctuary &amp; Curated Living</p>
            <h1 class="hero-title">
              枯寂之中有暖意，<br />
              於呼吸與對談之間，<br />
              看見自己的道。
            </h1>
            <p class="hero-desc">
              這裡不是推銷答案的地方，而是一座慢慢生長的線上心靈藝廊。順道而為，不強求流量，只願為偶然踏入的有緣人，留下一點溫暖、一點清明，與一點啟發。
            </p>
            <div class="btn-row">
              <a href="/about/" class="btn btn-solid">走進澱妍之間</a>
              <a href="/sessions/" class="btn btn-quiet">陪伴與合作</a>
            </div>
          </div>

          <div class="hero-visual">
            <div class="photo-frame portrait">
              <img src="/assets/images/hero-wabi-vessel.jpg" alt="午後陽光下的粗陶花器與枯枝光影" />
            </div>
          </div>
        </div>

        <div class="rooms-section">
          <div class="section-head">
            <div>
              <p class="eyebrow">Four Curated Rooms</p>
              <h2 class="section-title">四座獨立展廳</h2>
            </div>
            <p class="card-desc" style="max-width: 390px;">
              每一座空間，都記錄著我生命裡不同面向的探索——能靜下來深研哲思與實踐，亦敞開自己走向廣闊世界。
            </p>
          </div>

          <div class="rooms-grid">
            <a href="/philosophy/" class="gallery-card">
              <div>
                <div class="card-meta"><span>ROOM 01</span><span class="serif-en">PHILOSOPHY &amp; DAO</span></div>
                <h3 class="card-title">道與哲思</h3>
                <p class="card-desc">關於生命見解、價值觀與做人的反思。在喧囂的世界裡，探尋每個人獨一無二的節奏與內在秩序。</p>
              </div>
              <div class="card-action">進入展廳 →</div>
            </a>

            <a href="/aesthetics/" class="gallery-card">
              <div>
                <div class="card-meta"><span>ROOM 02</span><span class="serif-en">AESTHETICS OF LIVING</span></div>
                <h3 class="card-title">生活美學</h3>
                <p class="card-desc">分享美學浸淫的過程、令心一動的小物與景色、書法與日常光影，以及如何把「美」溫柔地帶入生活。</p>
              </div>
              <div class="card-action">進入展廳 →</div>
            </a>

            <a href="/explorations/" class="gallery-card">
              <div>
                <div class="card-meta"><span>ROOM 03</span><span class="serif-en">EXPLORATIONS</span></div>
                <h3 class="card-title">探索&amp;挑戰</h3>
                <p class="card-desc">記錄我如何一次次跨出舒適圈、向宇宙敞開——由新學騎馬、陶藝、建築速寫到未知的跨界體驗。</p>
              </div>
              <div class="card-action">進入展廳 →</div>
            </a>

            <a href="/cases/" class="gallery-card">
              <div>
                <div class="card-meta moss"><span>ROOM 04</span><span class="serif-en">INSIGHTS &amp; RESEARCH</span></div>
                <h3 class="card-title">個案與研究</h3>
                <p class="card-desc">從對談與身心實踐中提煉的共性困局觀察與見解、經同意留下的個案親自回饋，以及持續深耕的跨領域研究企劃。</p>
              </div>
              <div class="card-action">進入展廳 →</div>
            </a>
          </div>
        </div>

        <div class="closing-section">
          <p class="eyebrow">A Quiet Invitation</p>
          <h2 class="closing-title">留一盞茶的時間</h2>
          <p class="closing-text">
            欲理清心緒、尋一方清明，抑或懷抱新意、盼跨界相逢，<br />
            甚至只是留下一點感想、一個好奇的小問題——皆歡迎來信，以茶相候。
          </p>
          <a href="/connect/" class="btn btn-quiet">留一封短訊・預約對談</a>
        </div>
      </section>
    `,
  })
);

// 2. ABOUT PAGE
writePage(
  'about/index.html',
  layout({
    title: '關於我｜澱妍之間主理人 Gigi Liu',
    description: '想知道自己是不是真心喜歡一件事，要試著想像沒有人知道、沒有人看見時，你是否依然樂在其中。這座空間所承載的一切，便是我對這個問題的回答。',
    activeNav: 'about',
    content: `
      <section class="main-section container-narrow">
        <div class="page-header">
          <p class="eyebrow">About the Curator</p>
          <h1 class="page-title">澱妍之間主理人｜Gigi Liu</h1>
        </div>

        <div class="about-grid">
          <div class="photo-frame tall">
            <img src="/assets/images/about-gigi.jpg" alt="澱妍之間主理人 Gigi Liu 在窗邊靜心閱讀與筆記" />
          </div>

          <div class="about-body">
            <p class="about-lead">
              曾不知在哪裡看過或聽過這樣一句話，想知道自己是不是真心喜歡一樣東西，要試著想像——如果這件事不會發佈出來給任何人看、沒有人知道你在做什麼，甚至沒有人能明白你在做什麼的時候，你是否依然樂在其中？
            </p>
            <p>
              我想，眼前這座網上空間和它所承載的所有內容，便是我對這個問題的回答。
            </p>
            <p>
              如果在這個過程裡，能夠遇見志同道合的知音人與有緣人，固然是人生一大樂事。但親手記錄下那些只有自己最能感受的時刻——每一個觸動內心的瞬間、每一次靜靜的感動、每一個閃過的念頭，以及每一個勇敢的嘗試——於我而言，又何嘗不是一件屬於我的人生寶藏。
            </p>
            <p>
              我是 Gigi Liu，澱妍之間的主理人。頭銜從來不是我衡量自己的方式。真正構成我的，是這些年走過的路、學習與思考過的一切——從真實貼近人心的情緒與身體訊號的細微對話，到近年坦然發現並接受內心所鍾愛的中國哲學、命理術數與書法。願這座慢慢生長的小空間，在安頓我自己的同時，亦能為偶然推門而入的你，帶來一點幫助、一點溫暖、一點清明，與一點啟發。
            </p>
          </div>
        </div>

        <div class="timeline-wrap">
          <p class="eyebrow">Organic Evolution</p>
          <h2 class="section-title">慢生長的軌跡</h2>
          <div class="timeline-list">
            <div>
              <div class="timeline-label">根基｜臨床與身心覺察</div>
              <p class="timeline-text">在真實面對情緒與人類行為的歷程裡，學會聽懂語言背後的緊繃與求救，建立安全、非評斷的承托能力。</p>
            </div>
            <div>
              <div class="timeline-label">沉澱｜芳療實踐 × 東方哲思</div>
              <p class="timeline-text">累積超過 30 個身心芳療實踐樣本，同時回歸內心熱愛——深研中國哲學、命理思維與書法，將「形下身體照顧」與「形上生命定向」打通。</p>
            </div>
            <div>
              <div class="timeline-label">當下與未來｜Aromarical 澱妍之間</div>
              <p class="timeline-text">拒絕流水線與速成，以七年為尺度的有機沉澱——一邊以生活美學與破界挑戰滋養自身，一邊陪伴少數有緣人活出更清明、流暢的生命狀態。</p>
            </div>
          </div>
        </div>
      </section>
    `,
  })
);

// 3. ROOM 01: PHILOSOPHY
const philRoom = { key: 'philosophy', label: '道與哲思', navGroup: 'curations', eyebrow: 'Room 01 · Philosophy & Dao', moss: false };
writePage(
  'philosophy/index.html',
  layout({
    title: '道與哲思',
    description: '關於生命見解、價值觀與做人的靜心反思。',
    activeNav: 'curations',
    activeSub: 'philosophy',
    content: `
      <section class="main-section container-narrow">
        <div class="page-header">
          <p class="eyebrow">Room 01 · Philosophy &amp; Dao</p>
          <h1 class="page-title">道與哲思</h1>
          <p class="page-lead">關於生命見解、價值觀、與做人的靜心反思。像翻開一本留白充裕的書頁。</p>
        </div>

        <div class="essay-list">
          ${philosophyPosts
            .map(
              (p) => `
            <article class="essay-item">
              <div class="essay-meta">
                <span>${escapeHtml(p.date || '')}</span>
                <span>·</span>
                <span class="essay-tag">${escapeHtml(p.tag || '')}</span>
              </div>
              <h2 class="essay-title"><a href="${p.url}">《${escapeHtml(p.title)}》</a></h2>
              <p class="essay-excerpt">${escapeHtml(p.excerpt || '')}</p>
              <a href="${p.url}" class="text-link">閱讀全文 →</a>
            </article>`
            )
            .join('\n')}
        </div>
      </section>
    `,
  })
);
for (const post of philosophyPosts) {
  writePage(`philosophy/${post.slug}/index.html`, renderArticlePage(post, philRoom));
}

// 4. ROOM 02: AESTHETICS
const aesRoom = { key: 'aesthetics', label: '生活美學', navGroup: 'curations', eyebrow: 'Room 02 · Aesthetics of Living', moss: false };
writePage(
  'aesthetics/index.html',
  layout({
    title: '生活美學',
    description: '記錄我的美學浸淫與學習反思，分享覺得美的小物、景象與書法慢節奏。',
    activeNav: 'curations',
    activeSub: 'aesthetics',
    content: `
      <section class="main-section">
        <div class="page-header">
          <p class="eyebrow">Room 02 · Aesthetics of Living</p>
          <h1 class="page-title">生活美學</h1>
          <p class="page-lead">記錄我的美學浸淫與學習反思，一隻捧在手心溫潤的器物、午後灑落桌面的光影、一幅靜心的中文書法，以及如何將「美」帶進日常的屋簷下。</p>
        </div>

        <div class="aesthetics-grid">
          ${aestheticsPosts
            .map(
              (p) => `
            <a href="${p.url}" class="aes-card">
              <div class="photo-frame landscape" style="border: none; border-bottom: 1px solid var(--hairline);">
                <img src="${escapeHtml(p.image || '/assets/images/hero-wabi-vessel.jpg')}" alt="${escapeHtml(p.title)}" />
              </div>
              <div class="aes-card-body">
                <div class="aes-tag">${escapeHtml(p.tag || '')}</div>
                <h2 class="aes-title">${escapeHtml(p.title)}</h2>
                <p class="card-desc">${escapeHtml(p.excerpt || '')}</p>
              </div>
            </a>`
            )
            .join('\n')}
        </div>
      </section>
    `,
  })
);
for (const post of aestheticsPosts) {
  writePage(`aesthetics/${post.slug}/index.html`, renderArticlePage(post, aesRoom));
}

// 5. ROOM 03: EXPLORATIONS
const expRoom = { key: 'explorations', label: '探索&挑戰', navGroup: 'curations', eyebrow: 'Room 03 · Explorations & Challenges', moss: false };
writePage(
  'explorations/index.html',
  layout({
    title: '探索&挑戰',
    description: '記錄我如何挑戰自己、體驗新事物——由新學騎馬、陶藝、建築速寫到未知的跨界體驗。',
    activeNav: 'curations',
    activeSub: 'explorations',
    content: `
      <section class="main-section container-medium">
        <div class="page-header">
          <p class="eyebrow">Room 03 · Explorations &amp; Challenges</p>
          <h1 class="page-title">探索&amp;挑戰</h1>
          <p class="page-lead">靜能觀照內心，動能擁抱廣闊世界。這裡記錄我一次次把自己當成初學者、向宇宙敞開去體驗新事物的真實足跡。</p>
        </div>

        ${explorationsPosts
          .map(
            (p) => `
          <article class="exp-feature">
            <div class="exp-feature-img">
              <img src="${escapeHtml(p.image || '/assets/images/exp-equestrian-calm.jpg')}" alt="${escapeHtml(p.title)}" />
            </div>
            <div class="exp-feature-body">
              <div>
                <div class="essay-meta" style="margin-bottom: 14px;">
                  <span class="essay-tag">${escapeHtml(p.tag || '')}</span>
                  <span>·</span>
                  <span>${escapeHtml(p.date || '')}</span>
                </div>
                <h2 class="essay-title" style="font-size: 1.4rem;"><a href="${p.url}">${escapeHtml(p.title)}</a></h2>
                <p class="essay-excerpt">${escapeHtml(p.excerpt || '')}</p>
              </div>
              <div>
                <a href="${p.url}" class="text-link">閱讀體驗筆記 →</a>
              </div>
            </div>
          </article>`
          )
          .join('\n')}

        <div class="horizon-grid">
          <div class="horizon-card">
            <p class="eyebrow" style="margin-bottom: 8px;">Next Horizon</p>
            <h3 class="card-title" style="font-size: 1.12rem;">陶藝 Pottery</h3>
            <p class="card-desc">雙手觸碰泥土與拉坯的專注，親手感受一件器物如何在慢與失誤之間成形。</p>
          </div>
          <div class="horizon-card">
            <p class="eyebrow" style="margin-bottom: 8px;">Next Horizon</p>
            <h3 class="card-title" style="font-size: 1.12rem;">建築速寫</h3>
            <p class="card-desc">在旅途中停下腳步，用線條與比例重新閱讀一座城市的歷史、結構與光影。</p>
          </div>
          <div class="horizon-card">
            <p class="eyebrow" style="margin-bottom: 8px;">Next Horizon</p>
            <h3 class="card-title" style="font-size: 1.12rem;">Polo 與未知體驗</h3>
            <p class="card-desc">保持對世界的好奇心——不設限地迎接每一次跨界挑戰與意想不到的緣分。</p>
          </div>
        </div>
      </section>
    `,
  })
);
for (const post of explorationsPosts) {
  writePage(`explorations/${post.slug}/index.html`, renderArticlePage(post, expRoom));
}

// 6. ROOM 04: CASES & RESEARCH (Strict Privacy Ethics)
const casesRoom = { key: 'cases', label: '個案與研究', navGroup: 'practice', eyebrow: 'Room 04 · Practice Insights & Research', moss: true };
writePage(
  'cases/index.html',
  layout({
    title: '個案與研究',
    description: '芳療身心實踐與命理哲思諮詢的研究筆記、跨領域企劃、共性困局觀察與見解，以及個案親自回饋。',
    activeNav: 'practice',
    activeSub: 'cases',
    content: `
      <section class="main-section">
        <div class="page-header">
          <p class="eyebrow moss">Room 04 · Practice Insights &amp; Research</p>
          <h1 class="page-title">個案與研究</h1>
          <p class="page-lead">芳療身心實踐與命理哲思諮詢的研究筆記、跨領域新企劃，以及從眾多對談裡提煉出來的「共同困局觀察與見解」。</p>
        </div>

        <div class="ethics-box">
          <strong style="color: var(--ink);">關於私隱與界線｜</strong>
          涉及情緒、內心與心靈層面的諮詢，澱妍之間絕不公開任何個人背景、對談過程或細節。這裡只會分享從長期實踐中看見的「人們共同面對的困局與我的見解」，以及經當事人親自留下的回饋對話。
        </div>

        <div class="filter-row">
          <button type="button" class="filter-btn active" data-filter="all">全部內容</button>
          <button type="button" class="filter-btn" data-filter="insight">共性洞察與見解</button>
          <button type="button" class="filter-btn" data-filter="research">研究與工具企劃</button>
        </div>

        <div class="rooms-grid">
          ${casesPosts
            .map(
              (p) => `
            <a href="${p.url}" class="gallery-card case-item" data-cat="${escapeHtml(p.category || 'insight')}">
              <div>
                <div class="card-meta${p.category === 'insight' ? ' moss' : ''}">
                  <span>${escapeHtml(p.tag || '')}</span>
                  <span>${escapeHtml(p.subtag || '')}</span>
                </div>
                <h2 class="card-title">${escapeHtml(p.title)}</h2>
                <p class="card-desc">${escapeHtml(p.excerpt || '')}</p>
              </div>
              <div class="card-action" style="color: var(--tea);">閱讀全文 →</div>
            </a>`
            )
            .join('\n')}
        </div>

        ${renderFeedbackSection()}

        <div class="article-end" style="margin-top: 52px;">
          <p class="card-desc" style="font-size: 14px; color: var(--ink-soft);">想了解更多關於一對一深度對談與諮詢的方式，或討論跨界研究與活動合作？</p>
          <a href="/sessions/" class="btn btn-quiet">瀏覽陪伴與合作 →</a>
        </div>
      </section>
    `,
  })
);
for (const post of casesPosts) {
  writePage(`cases/${post.slug}/index.html`, renderArticlePage(post, casesRoom));
}

// 7. SESSIONS PAGE
writePage(
  'sessions/index.html',
  layout({
    title: '陪伴與合作',
    description: '一對一深度對談與人生定向、身心芳療整合諮詢，以及跨界美學與身心沙龍合作。不公開標價，採預約及熟人引薦制。',
    activeNav: 'practice',
    activeSub: 'sessions',
    content: `
      <section class="main-section container-medium">
        <div class="page-header">
          <p class="eyebrow">Practice · Sessions &amp; Collaborations</p>
          <h1 class="page-title">陪伴與合作</h1>
          <p class="page-lead">我深信深度與個人化無法流水線複製。每一場對談、諮詢與合作，都建立在彼此尊重時間、心力與專業的前提之上。</p>
        </div>

        <div class="offering-stack">
          <div class="offering-card featured">
            <div class="offering-top">
              <span class="eyebrow" style="margin: 0;">01 · Signature Private Session</span>
              <span class="offering-badge">預約及熟人引薦制</span>
            </div>
            <h2 class="section-title" style="margin-bottom: 16px;">一對一深度對談與人生定向</h2>
            <p class="about-body" style="color: var(--ink-soft); font-size: 14.5px; line-height: 2.05; margin: 0;">
              這不是單純的情緒宣洩或圍爐取暖，而是一場為你度身訂造的「全方位思維與身心梳理」。無論你正處於人生抉擇、職涯迷惘、或是難以言說的長期內耗，我們會按你的節奏，靈活運用理性對話、可視化覺察工具（如 Talking Mats）、身心狀態觀察與東方命理哲思視角，陪你撥開迷霧，看見屬於自己那條最流暢的道。
            </p>
            <div class="offering-meta-grid">
              <div><strong>適合對象</strong>重視自我成長、渴望清明視角與高品質對談的有緣人</div>
              <div><strong>進行方式</strong>90–120 分鐘一對一深度對談（附課後專屬整理筆記）</div>
              <div><strong>諮詢安排</strong>不公開標價，完成初步了解後，按個人需要提供專屬方案與費用詳情</div>
            </div>
          </div>

          <div class="offering-card">
            <p class="eyebrow moss">02 · Holistic Body &amp; Mind Care</p>
            <h2 class="section-title" style="margin-bottom: 16px;">身心芳療整合諮詢</h2>
            <p style="color: var(--ink-soft); font-size: 14.5px; line-height: 2.05; margin: 0;">
              針對睡眠困擾、長期壓力緊繃、情緒波動與反覆出現的身體訊號。從詳盡的前期健康輪廓梳理出發，結合實證芳療配搭與日常微調建議，建立一套可持續、不依賴的個人自我照顧節奏。
            </p>
            <div style="margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--hairline); font-size: 12.5px; color: var(--driftwood);">
              內容包括深度一對一諮詢、專屬客製化身心調理方案及後續追蹤微調（採預約制，初步了解後提供詳細安排）
            </div>
          </div>

          <div class="offering-card">
            <p class="eyebrow">03 · Bespoke Collaborations</p>
            <h2 class="section-title" style="margin-bottom: 16px;">跨界美學與身心沙龍合作</h2>
            <p style="color: var(--ink-soft); font-size: 14.5px; line-height: 2.05; margin: 0 0 24px;">
              敞開迎接一切志同道合而有趣的新可能。誠邀獨立茶室、藝廊、器物選物店、精品品牌 VIP 活動及不同領域的創作者，共同策劃 6–10 人的小眾深度體驗——例如「靜心對談 × 身心感官覺察」、「東方哲思 × 生活美學小聚」等項目制聯乘。
            </p>
            <a href="/connect/" class="btn btn-quiet">提出合作或諮詢預約 →</a>
          </div>
        </div>

        ${renderFeedbackSection()}

        <p class="disclaimer">
          * 溫馨聲明｜Aromarical 提供之所有對談、芳療照護與東方哲思諮詢皆屬個人成長與身心整合支持，不構成任何醫學診斷、精神科臨床治療或專業醫療處方。如有急切醫療需要，請務必諮詢註冊西醫或相關專業醫療人員。
        </p>
      </section>
    `,
  })
);

// 8. CONNECT PAGE
writePage(
  'connect/index.html',
  layout({
    title: '留一盞茶的時間',
    description: '欲理清心緒、尋一方清明，抑或懷抱新意、盼跨界相逢，甚至只是留下一點感想、一個好奇的小問題——皆歡迎來信，以茶相候。',
    activeNav: 'connect',
    content: `
      <section class="main-section container-narrow">
        <div class="page-header centered">
          <p class="eyebrow">A Quiet Invitation</p>
          <h1 class="page-title">留一盞茶的時間</h1>
          <p class="page-lead" style="color: var(--ink-soft); margin-top: 18px;">
            欲理清心緒、尋一方清明，抑或懷抱新意、盼跨界相逢，<br />
            甚至只是留下一點感想、一個好奇的小問題——皆歡迎來信，以茶相候。
          </p>
        </div>

        <div class="connect-form-box">
          <form id="connectForm" action="${escapeHtml(FORM_ENDPOINT)}" method="POST" data-endpoint="${escapeHtml(FORM_ENDPOINT)}">
            <input type="hidden" name="access_key" value="${escapeHtml(WEB3FORMS_KEY)}" />
            <input type="hidden" name="subject" value="Aromarical 澱妍之間｜收到來自「留一盞茶的時間」的新來信" />
            <input type="hidden" name="from_name" value="Aromarical 澱妍之間" />
            <input type="checkbox" name="botcheck" style="display: none;" tabindex="-1" autocomplete="off" />
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label" for="visitorName">你的稱呼 *</label>
                <input id="visitorName" name="name" type="text" required placeholder="例如：Chloe" class="form-input" />
              </div>
              <div class="form-group">
                <label class="form-label" for="visitorContact">聯絡方式（Email / IG）*</label>
                <input id="visitorContact" name="contact" type="text" required placeholder="name@example.com" class="form-input" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="visitorTopic">這次來信是關於……</label>
              <select id="visitorTopic" name="topic" class="form-select">
                <option value="預約一對一深度對談／諮詢">預約一對一深度對談／諮詢（熟人引薦請於下方註明）</option>
                <option value="跨界活動、空間或品牌合作洽談">跨界活動、空間或品牌合作洽談</option>
                <option value="讀後感想、回應，或一個好奇的小問題">讀後感想、回應，或一個好奇的小問題</option>
                <option value="純粹有緣路過，想留下一句問候">純粹有緣路過，想留下一句問候</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="visitorMessage">想和我說的話 *</label>
              <textarea id="visitorMessage" name="message" rows="5" required placeholder="不必寫得太完整，無論是想法、感想、合作構思，或一個小問題，隨心寫下就好……" class="form-textarea"></textarea>
            </div>

            <div class="form-footer">
              <p class="form-note">每一封來信我都會親自細讀，約 2–3 個工作天內靜心回覆。</p>
              <button type="submit" class="btn btn-solid">寄出訊息</button>
            </div>
          </form>

          <div id="formStatus" class="form-status">
            <p class="serif-zh" style="font-size: 1.25rem; margin: 0 0 8px;">已收到你的心意</p>
            <p class="card-desc">多謝你留下這段文字。我會靜心閱讀並盡快回覆你。</p>
          </div>
        </div>
      </section>
    `,
  })
);

console.log(
  `Built Aromarical site cleanly: philosophy(${philosophyPosts.length}), aesthetics(${aestheticsPosts.length}), explorations(${explorationsPosts.length}), cases(${casesPosts.length})`
);
