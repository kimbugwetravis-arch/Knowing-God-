const RSS_FEED_URL = "https://media.rss.com/the-heart/feed.xml";

const fallbackEpisodes = [
  {
    title: "The Holiness and Accessibility of God",
    topic: "Attributes of God",
    date: "Recent",
    duration: "38:15",
    audioUrl: "",
    link: RSS_FEED_URL,
    summary: "Fallback episode shown if the RSS feed cannot be fetched directly in your current browser."
  }
];

const articles = [
  {
    title: "Praying When Words Feel Thin",
    topic: "Prayer",
    date: "Dec 19, 2026",
    readTime: "6 min read",
    summary: "Why honest, unpolished prayer matters more than rehearsed phrasing during exhausting seasons.",
    body: [
      "There are mornings when faith looks less like eloquent sentences and more like simply showing up.",
      "Romans 8:26 reminds us that weakness does not disqualify us from prayer—it is the very context where the Spirit intercedes."
    ]
  },
  {
    title: "Why Sound Doctrine Protects Joy",
    topic: "Doctrine",
    date: "Dec 14, 2026",
    readTime: "8 min read",
    summary: "Doctrine is not abstract theory—it is the framework that steadies the heart under pressure.",
    body: [
      "Truth about who God is directly feeds comfort, courage, and perseverance."
    ]
  }
];

const resources = [
  {
    title: "30-Day Attributes of God Reading Plan",
    type: "PDF Guide",
    topic: "Attributes of God",
    size: "1.4 MB",
    summary: "Daily Scripture readings with reflection prompts and cross-references."
  },
  {
    title: "Doctrine Foundations Worksheet",
    type: "Study Sheet",
    topic: "Doctrine",
    size: "820 KB",
    summary: "Printable discussion questions aligned with your teaching series."
  }
];

let episodes = [...fallbackEpisodes];
let currentEp = 0;
let currentEpisodeFilter = "All";
const audioEl = document.getElementById("audioEl");

function stripHtml(html) {
  const div = document.createElement("div");
  div.innerHTML = html || "";
  return (div.textContent || div.innerText || "").trim();
}

function formatDuration(raw) {
  if (!raw) return "";
  if (raw.includes(":")) return raw;
  const total = parseInt(raw, 10);
  if (Number.isNaN(total)) return raw;
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const mm = hrs > 0 ? String(mins).padStart(2, "0") : String(mins);
  const ss = String(secs).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

function switchTab(tabId) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(b => b.classList.remove("active"));
  const target = document.getElementById(tabId);
  if (target) target.classList.add("active");
  const btn = document.querySelector(`.nav-link[data-tab="${tabId}"]`);
  if (btn) btn.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (tabId === "search") runUnifiedSearch();
}

function setActivePill(container, btn) {
  if (!container || !btn) return;
  container.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
  btn.classList.add("active");
}

function renderHomeFeatured() {
  const container = document.getElementById("homeFeatured");
  if (!container) return;
  const latest = episodes[0] || fallbackEpisodes[0];
  const art = articles[0];
  container.innerHTML = `
    <article class="card">
      <div>
        <div class="card-meta">
          <span class="badge badge-gold">Latest Episode</span>
          <span>${latest.topic}</span>
          <span>${latest.duration || ""}</span>
        </div>
        <h3>${latest.title}</h3>
        <p>${latest.summary}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-primary" style="padding:7px 14px; font-size:0.84rem;" data-play-ep="0">▶ Play Episode</button>
        <button class="btn btn-secondary" style="padding:7px 14px; font-size:0.84rem;" data-notes-ep="0">Show Notes</button>
      </div>
    </article>
    <article class="card">
      <div>
        <div class="card-meta">
          <span class="badge">Featured Devotional</span>
          <span>${art.topic}</span>
          <span>${art.readTime}</span>
        </div>
        <h3>${art.title}</h3>
        <p>${art.summary}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-secondary" style="padding:7px 14px; font-size:0.84rem;" data-read-article="0">Read Article →</button>
        <span>${art.date}</span>
      </div>
    </article>
  `;
}

function renderEpisodes(filter = currentEpisodeFilter, btn = null) {
  currentEpisodeFilter = filter;
  if (btn) setActivePill(document.getElementById("listenFilters"), btn);
  const grid = document.getElementById("episodeGrid");
  if (!grid) return;
  const list = filter === "All"
    ? episodes
    : episodes.filter(e => e.topic.toLowerCase().includes(filter.toLowerCase()) || e.summary.toLowerCase().includes(filter.toLowerCase()));

  grid.innerHTML = (list.length ? list : episodes).map(ep => {
    const idx = episodes.indexOf(ep);
    return `
      <article class="card">
        <div>
          <div class="card-meta">
            <span class="badge badge-gold">Podcast</span>
            <span>${ep.date || ""}</span>
            <span>${ep.duration || ""}</span>
          </div>
          <h3>${ep.title}</h3>
          <p>${ep.summary}</p>
        </div>
        <div class="card-footer">
          <button class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" data-play-ep="${idx}">▶ Listen</button>
          <button class="btn btn-secondary" style="padding:6px 12px; font-size:0.82rem;" data-notes-ep="${idx}">Notes</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderArticles() {
  const grid = document.getElementById("articleGrid");
  if (!grid) return;
  grid.innerHTML = articles.map((a, idx) => `
    <article class="card">
      <div>
        <div class="card-meta">
          <span class="badge">Article</span>
          <span>${a.topic}</span>
          <span>${a.readTime}</span>
        </div>
        <h3>${a.title}</h3>
        <p>${a.summary}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-secondary" style="padding:6px 12px; font-size:0.82rem;" data-read-article="${idx}">Read →</button>
        <span>${a.date}</span>
      </div>
    </article>
  `).join("");
}

function renderResources() {
  const grid = document.getElementById("resourceGrid");
  if (!grid) return;
  grid.innerHTML = resources.map(r => `
    <article class="card">
      <div>
        <div class="card-meta">
          <span class="badge">${r.type}</span>
          <span>${r.topic}</span>
        </div>
        <h3>${r.title}</h3>
        <p>${r.summary}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-secondary" style="padding:6px 12px; font-size:0.82rem;" data-resource-title="${r.title}">↓ Download (${r.size})</button>
      </div>
    </article>
  `).join("");
}

function handleHeroSearch(e) {
  e.preventDefault();
  const heroInput = document.getElementById("heroSearchInput");
  const archiveInput = document.getElementById("archiveSearchInput");
  if (heroInput && archiveInput) {
    archiveInput.value = heroInput.value.trim();
  }
  switchTab("search");
  runUnifiedSearch();
}

function runUnifiedSearch() {
  const archiveInput = document.getElementById("archiveSearchInput");
  const summaryEl = document.getElementById("searchSummary");
  const resultsEl = document.getElementById("searchResults");
  if (!archiveInput || !summaryEl || !resultsEl) return;

  const q = archiveInput.value.toLowerCase().trim();
  const allItems = [
    ...episodes.map((e, i) => ({ kind: "Episode", title: e.title, topic: e.topic, text: `${e.title} ${e.topic} ${e.summary}`, attr: `data-play-ep="${i}"`, btnLabel: "▶ Listen" })),
    ...articles.map((a, i) => ({ kind: "Article", title: a.title, topic: a.topic, text: `${a.title} ${a.topic} ${a.summary} ${a.body.join(" ")}`, attr: `data-read-article="${i}"`, btnLabel: "Read →" })),
    ...resources.map(r => ({ kind: "Resource", title: r.title, topic: r.topic, text: `${r.title} ${r.topic} ${r.summary}`, attr: `data-resource-title="${r.title}"`, btnLabel: "↓ Download" }))
  ];
  const matches = q ? allItems.filter(item => item.text.toLowerCase().includes(q)) : allItems;
  summaryEl.textContent = `Showing ${matches.length} item${matches.length === 1 ? "" : "s"}.`;
  resultsEl.innerHTML = matches.map(m => `
    <article class="card">
      <div>
        <div class="card-meta">
          <span class="badge ${m.kind === "Episode" ? "badge-gold" : ""}">${m.kind}</span>
          <span>${m.topic}</span>
        </div>
        <h3>${m.title}</h3>
      </div>
      <div class="card-footer">
        <button class="btn btn-secondary" style="padding:6px 12px; font-size:0.82rem;" ${m.attr}>${m.btnLabel}</button>
      </div>
    </article>
  `).join("");
}

function openModal(type, idx) {
  const modal = document.getElementById("readerModal");
  const meta = document.getElementById("modalMeta");
  const title = document.getElementById("modalTitle");
  const body = document.getElementById("modalBody");
  if (!modal || !meta || !title || !body) return;

  if (type === "episode") {
    const ep = episodes[idx];
    if (!ep) return;
    meta.innerHTML = `<span class="badge badge-gold">Show Notes</span><span>${ep.date || ""}</span>`;
    title.textContent = ep.title;
    body.innerHTML = `<p>${ep.summary}</p>` + (ep.audioUrl ? `<p><a class="btn btn-primary" href="${ep.audioUrl}" target="_blank" rel="noopener">Open Audio File</a></p>` : "");
  } else {
    const a = articles[idx];
    if (!a) return;
    meta.innerHTML = `<span class="badge">Article</span><span>${a.topic}</span><span>${a.date}</span>`;
    title.textContent = a.title;
    body.innerHTML = a.body.map(p => `<p>${p}</p>`).join("");
  }
  modal.classList.add("open");
}

function closeModal() {
  const modal = document.getElementById("readerModal");
  if (modal) modal.classList.remove("open");
}

function loadEpisodeMeta(idx) {
  currentEp = idx;
  const ep = episodes[idx] || fallbackEpisodes[0];
  const titleEl = document.getElementById("playerTitle");
  const subEl = document.getElementById("playerSub");
  if (titleEl) titleEl.textContent = ep.title;
  if (subEl) subEl.textContent = `${ep.date || "Podcast"} · ${ep.duration || ""}`;
  if (audioEl && ep.audioUrl) audioEl.src = ep.audioUrl;
}

function playEpisode(idx) {
  loadEpisodeMeta(idx);
  if (audioEl && audioEl.src) {
    audioEl.play().catch(() => {});
  }
}

function togglePlay() {
  if (!audioEl) return;
  if (!audioEl.src && episodes[currentEp]?.audioUrl) audioEl.src = episodes[currentEp].audioUrl;
  if (!audioEl.src) return;
  if (audioEl.paused) audioEl.play().catch(() => {});
  else audioEl.pause();
}

if (audioEl) {
  audioEl.addEventListener("play", () => {
    const btn = document.getElementById("globalPlayBtn");
    if (btn) btn.textContent = "❚❚";
  });
  audioEl.addEventListener("pause", () => {
    const btn = document.getElementById("globalPlayBtn");
    if (btn) btn.textContent = "▶";
  });
}

function parseRssXml(xmlText) {
  const parser = new DOMParser();
  const xml = parser.parseFromString(xmlText, "application/xml");
  const channelTitle = xml.querySelector("channel > title")?.textContent?.trim();
  const brandEl = document.getElementById("siteBrandName");
  if (channelTitle && brandEl) brandEl.textContent = channelTitle;

  const items = Array.from(xml.querySelectorAll("channel > item"));
  if (!items.length) throw new Error("No items found in RSS feed");

  return items.map(item => {
    const title = item.querySelector("title")?.textContent?.trim() || "Untitled Episode";
    const descRaw = item.querySelector("description")?.textContent || "";
    const pubDate = item.querySelector("pubDate")?.textContent?.slice(0, 16) || "";
    const rawDuration = item.getElementsByTagName("itunes:duration")[0]?.textContent?.trim() || "";
    const enclosureUrl = item.querySelector("enclosure")?.getAttribute("url") || "";
    const link = item.querySelector("link")?.textContent?.trim() || RSS_FEED_URL;
    return {
      title,
      topic: "Podcast",
      date: pubDate,
      duration: formatDuration(rawDuration),
      audioUrl: enclosureUrl,
      link,
      summary: stripHtml(descRaw).slice(0, 220) || "Listen to this episode from The Heart."
    };
  });
}

async function fetchFeedWithFallback() {
  const endpoints = [
    RSS_FEED_URL,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(RSS_FEED_URL)}`
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const xmlText = await res.text();
      const parsed = parseRssXml(xmlText);
      episodes = parsed;
      const feedStatus = document.getElementById("feedStatus");
      const listenStatus = document.getElementById("listenStatus");
      if (feedStatus) feedStatus.textContent = `Synced ${episodes.length} episodes from RSS.`;
      if (listenStatus) listenStatus.textContent = `${episodes.length} episodes loaded from media.rss.com/the-heart/feed.xml`;
      renderHomeFeatured();
      renderEpisodes();
      loadEpisodeMeta(0);
      return;
    } catch (e) {
      // try next endpoint
    }
  }

  const feedStatus = document.getElementById("feedStatus");
  const listenStatus = document.getElementById("listenStatus");
  if (feedStatus) feedStatus.textContent = "Could not load RSS in this browser preview (CORS/network); showing fallback episode.";
  if (listenStatus) listenStatus.textContent = "Fallback active — publish to hosting or WordPress RSS sync for live episodes.";
  renderHomeFeatured();
  renderEpisodes();
  loadEpisodeMeta(0);
}

function bindEvents() {
  document.querySelectorAll(".nav-link[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  const brand = document.querySelector(".brand");
  if (brand) {
    brand.addEventListener("click", e => {
      e.preventDefault();
      switchTab("home");
    });
  }

  const heroForm = document.querySelector(".search-box");
  if (heroForm) {
    heroForm.addEventListener("submit", handleHeroSearch);
  }

  const archiveInput = document.getElementById("archiveSearchInput");
  if (archiveInput) {
    archiveInput.addEventListener("input", runUnifiedSearch);
  }

  const modalClose = document.querySelector(".modal-close");
  if (modalClose) {
    modalClose.addEventListener("click", closeModal);
  }

  const modalBackdrop = document.getElementById("readerModal");
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", e => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  const globalPlayBtn = document.getElementById("globalPlayBtn");
  if (globalPlayBtn) {
    globalPlayBtn.addEventListener("click", togglePlay);
  }

  document.addEventListener("click", e => {
    const playBtn = e.target.closest("[data-play-ep]");
    if (playBtn) {
      playEpisode(Number(playBtn.dataset.playEp));
      return;
    }

    const notesBtn = e.target.closest("[data-notes-ep]");
    if (notesBtn) {
      openModal("episode", Number(notesBtn.dataset.notesEp));
      return;
    }

    const articleBtn = e.target.closest("[data-read-article]");
    if (articleBtn) {
      openModal("article", Number(articleBtn.dataset.readArticle));
      return;
    }

    const tabBtn = e.target.closest("[data-go-tab]");
    if (tabBtn) {
      switchTab(tabBtn.dataset.goTab);
      return;
    }

    const resourceBtn = e.target.closest("[data-resource-title]");
    if (resourceBtn) {
      alert(`Attach your PDF URL for: ${resourceBtn.dataset.resourceTitle}`);
      return;
    }

    const filterBtn = e.target.closest("#listenFilters .filter-pill");
    if (filterBtn) {
      const label = filterBtn.textContent.trim();
      renderEpisodes(label === "All Episodes" ? "All" : label, filterBtn);
    }
  });
}

Object.assign(window, {
  switchTab,
  renderEpisodes,
  handleHeroSearch,
  runUnifiedSearch,
  openModal,
  closeModal,
  playEpisode,
  togglePlay
});

function initSite() {
  bindEvents();
  renderArticles();
  renderResources();
  renderHomeFeatured();
  renderEpisodes();
  loadEpisodeMeta(0);
  fetchFeedWithFallback();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSite);
} else {
  initSite();
}
