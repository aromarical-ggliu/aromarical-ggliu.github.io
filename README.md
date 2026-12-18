# Aromarical 澱妍之間

官方線上心靈藝廊與個人品牌網站（`https://aromarical-ggliu.github.io/`）。

## 設計與文章完全分離結構

- `content/philosophy/` — **展廳一｜道與哲思**（每篇文章獨立 `.md` 檔案）
- `content/aesthetics/` — **展廳二｜生活美學**（每篇文章獨立 `.md` 檔案）
- `content/explorations/` — **展廳三｜探索&挑戰**（每篇文章獨立 `.md` 檔案）
- `content/cases/` — **展廳四｜個案與研究**（共性洞察與研究筆記，每篇獨立 `.md` 檔案）
- `content/feedback.json` — **個案親自回饋語錄**
- `assets/` — 視覺樣式（《枯寂暖陽・自然藝廊風》）與相片素材
- `build.mjs` — 自動將 `content/` 的獨立文章生成靜態網頁，新增文章絕不改動任何舊文章內容

## 更新流程

每次在 Notion 寫完新文章，只需要新增對應展廳的 `.md` 檔案並執行 `node build.mjs`，推送至 `main` 分支後約 30–60 秒，網站便會透過同一條永久網址自動更新。
