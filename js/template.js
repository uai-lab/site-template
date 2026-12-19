/* Shared website template: builds the header, footer, cards, scrolling rows, photo viewer, and search
   for every site that uses it (laitzefan.github.io and uai-lab.github.io).

   CHANGES HERE GO LIVE ON BOTH WEBSITES WITHIN MINUTES. Check both before pushing (see README.md).

   This file holds design and behaviour only. Each site keeps its own text in data/ and says which
   sections go on which page in assets/js/pages.js, which calls SiteTemplate(...) and then start(...). */
(function () {
"use strict";

window.SiteTemplate = function (D, cfg) {
  const main = document.getElementById("main");

  /* If a content file is missing or has a typo, show that section as empty instead of breaking every page. */
  const missing = [];
  for (const [key, empty] of Object.entries(cfg.sections)) if (D[key] == null) { D[key] = empty; missing.push(key); }
  if (missing.length) console.error(`${cfg.name}: content missing for ${missing.join(", ")}. Check the matching file in data/ for a typo.`);

  /* Drafts: anything marked hidden: true stays in the data files but appears nowhere on the site. */
  let drafts = 0;
  const keep = (x) => !(x && x.hidden && ++drafts);
  for (const path of cfg.drafts || []) {
    const keys = path.split("."), last = keys.pop();
    const holder = keys.reduce((o, k) => (o || {})[k], D);
    if (holder && Array.isArray(holder[last])) holder[last] = holder[last].filter(keep);
  }
  if (drafts) console.info(`${cfg.name}: ${drafts} hidden item(s) in the data files are not shown. Search the data files for "hidden: true" to find them.`);

  /* Contributors type an em dash as "--". Show it as "—" in all text, but leave links, ids, and file paths alone. */
  const dashes = (v, key) => {
    if (typeof v === "string") return cfg.rawKeys.test(key) ? v : v.replace(/(^|[^-])--(?!-)/g, "$1—");
    if (Array.isArray(v)) return v.map((x) => dashes(x, key));
    if (v && typeof v === "object") { for (const k of Object.keys(v)) v[k] = dashes(v[k], k); }
    return v;
  };
  for (const k of Object.keys(D)) D[k] = dashes(D[k], k);
  const S = D.site;
  S.name = S.name || cfg.name;
  const page = document.body.dataset.page || "home";

  /* ---------- helpers ---------- */

  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const emph = (v) => esc(v).replace(/\*([^*]+)\*/g, "<em>$1</em>");
  /* Text can include links written as [text](https://...) and *italics* (MLA titles). */
  const LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+|[a-z0-9-]+\.html(?:[?#][^)\s]*)?|assets\/docs\/[a-z0-9-]+\.pdf)\)/g;
  const ITAL = /\*([^*]+)\*/g;
  const rich = (v) => esc(v).replace(LINK, (m, t, u) => (/\.pdf$/.test(u) ? `<a class="inline-link" href="${u}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (PDF, opens in a new tab)</span></a>` : `<a class="inline-link" href="${u}">${t}</a>`)).replace(ITAL, "<em>$1</em>");
  const plain = (v) => String(v == null ? "" : v).replace(LINK, "$1").replace(ITAL, "$1");
  const unlink = (v) => String(v == null ? "" : v).replace(LINK, "$1");
  const list = (v) => (Array.isArray(v) ? v.filter((x) => x !== "" && x != null) : v ? [v] : []);
  const paras = (v) => list(v).map((t) => `<p>${rich(t)}</p>`).join("");
  const param = (k) => new URLSearchParams(location.search).get(k);
  const parseDate = (s) => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const fmtDate = (s) => {
    if (!s) return "";
    const n = String(s).split("-").length;
    const opts = n === 1 ? { year: "numeric" } : n === 2 ? { year: "numeric", month: "long" } : { year: "numeric", month: "long", day: "numeric" };
    return parseDate(s).toLocaleDateString("en-CA", opts);
  };
  const timeTag = (s) => (s ? `<time datetime="${esc(s)}">${fmtDate(s)}</time>` : "");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const lastDay = (n) => {
    const s = String(n.endDate || n.date), parts = s.split("-").length;
    if (parts === 3) return parseDate(s);
    if (parts === 2) { const d = parseDate(s); return new Date(d.getFullYear(), d.getMonth() + 1, 0); }
    return null;
  };
  const isUpcoming = (n) => n.kind === "event" && lastDay(n) !== null && lastDay(n) >= today;
  const dateRange = (n) => {
    if (!n.endDate || String(n.date).split("-").length !== 3) return timeTag(n.date);
    const a = parseDate(n.date), b = parseDate(n.endDate), M = (d) => d.toLocaleDateString("en-CA", { month: "long" });
    const text = a.getFullYear() !== b.getFullYear() ? `${fmtDate(n.date)} – ${fmtDate(n.endDate)}`
      : a.getMonth() !== b.getMonth() ? `${M(a)} ${a.getDate()} – ${M(b)} ${b.getDate()}, ${b.getFullYear()}`
      : `${M(a)} ${a.getDate()}–${b.getDate()}, ${b.getFullYear()}`;
    return `<time datetime="${esc(n.date)}">${esc(text)}</time>`;
  };
  const byDateDesc = (a, b) => String(b.date).localeCompare(String(a.date));
  const link = (url, text) => (url ? `<a class="inline-link" href="${esc(url)}">${text}</a>` : text);
  const PAL = ["#ff4f2e", "#1e9e5a", "#ff9ed2", "#2a44ff", "#000000", "#f2f2f2", "#ffd400"];
  const art = (seed) => (window.makeArt ? window.makeArt(seed, cfg.palette || PAL, cfg.artOutline) : "");
  const visual = (src, seed, alt) => (src ? `<img src="${esc(src)}" alt="${esc(alt || "")}" loading="lazy">` : art(seed));
  const arrow = (href, text) => `<a class="arrow" href="${href}"><span aria-hidden="true">➝</span> ${esc(text)}</a>`;
  const mail = S.email ? `<a class="inline-link" href="mailto:${esc(S.email)}">${esc(S.email)}</a>` : "";
  const slug = (t) => String(t).toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  /* Click-to-load players: turns a recording's url into an embeddable player address, or null if the site has none.
     The players load only when a visitor clicks “Play here”. Each host must also be listed in frame-src in every .html file. */
  const playerFor = (url) => {
    const u = String(url || ""); let m;
    if ((m = u.match(/youtube\.com\/watch\?v=([\w-]{6,})/) || u.match(/youtu\.be\/([\w-]{6,})/))) return { src: `https://www.youtube-nocookie.com/embed/${m[1]}`, host: "YouTube", h: "video" };
    if ((m = u.match(/vimeo\.com\/(\d+)/))) return { src: `https://player.vimeo.com/video/${m[1]}?dnt=1`, host: "Vimeo", h: "video" };
    if ((m = u.match(/open\.spotify\.com\/episode\/(\w+)/))) return { src: `https://open.spotify.com/embed/episode/${m[1]}`, host: "Spotify", h: "audio" };
    if ((m = u.match(/creators\.spotify\.com\/pod\/profile\/([\w-]+)\/episodes\/([\w-]+)/))) return { src: `https://creators.spotify.com/pod/profile/${m[1]}/embed/episodes/${m[2]}`, host: "Spotify", h: "audio" };
    if (/^https:\/\/soundcloud\.com\//.test(u)) return { src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&visual=false`, host: "SoundCloud", h: "audio" };
    if ((m = u.match(/^https:\/\/echo360\.ca\/media\/([\w-]+)\/public/))) return { src: `https://echo360.ca/media/${m[1]}/public`, host: "Echo360", h: "video" };
    return null;
  };
  const playerHtml = (url, title) => { const pl = playerFor(url); return pl ? `<div class="player player-${pl.h}" data-src="${esc(pl.src)}" data-title="${esc(plain(title))}"><button type="button" class="play-btn"><span aria-hidden="true">▶</span> Play here<span class="visually-hidden">: ${esc(plain(title))}</span></button><p class="player-note">Loads the ${esc(pl.host)} player, which may set cookies.</p></div>` : ""; };
  /* A link to an outside site: opens in a new tab, followed by a ↗ that is not part of the link. */
  const extLink = (url, label, title) => `<a class="inline-link" href="${esc(url)}" target="_blank" rel="noopener">${label}<span class="visually-hidden">: ${esc(plain(title))} (opens in a new tab)</span></a><span class="ext-mark" aria-hidden="true"> ↗︎</span>`;

  const projects = new Map(D.projects.map((p) => [p.id, p]));
  const projectHref = (p) => `project.html?id=${encodeURIComponent(p.id)}`;
  const cardTag = cfg.cardTag || ((p) => p.type);
  const NEWS_KINDS = { event: "Event", news: "News", award: "Award", grant: "Grant", publication: "Publication" };

  const setTitle = (t) => { document.title = t ? `${plain(t)} | ${S.name}` : `${S.name}${S.role ? " | " + plain(S.role) : ""}`; };

  /* ---------- building blocks ---------- */

  const head = (title, lede, extra, after) => `
    <header class="wrap page-head">${extra || ""}
      <h1>${esc(title)}</h1>${after || ""}${lede ? `<p class="lede">${rich(lede)}</p>` : ""}
    </header>`;
  const split = (id, title, body) => `<section class="wrap"><div class="split"><h2 id="${id}">${esc(title)}</h2><div>${body}</div></div></section>`;
  const wide = (id, title, body, small) => `<section class="wrap wide-sec" aria-labelledby="${id}"><h2 id="${id}"${small ? ' class="small"' : ""}>${esc(title)}</h2>${body}</section>`;

  /* brief: the home page leaves out the project summary. */
  const projectCard = (p, brief) => `
    <li class="card"><a href="${projectHref(p)}">
      <div class="img">${visual(p.image, p.id)}${cardTag(p) ? `<span class="tag">${esc(cardTag(p))}</span>` : ""}</div>
      ${p.years ? `<p class="when">${esc(p.years)}</p>` : ""}
      <h3 class="t">${emph(p.title)}</h3>
      ${p.summary && brief !== true ? `<p class="sub">${esc(unlink(p.summary))}</p>` : ""}
    </a></li>`;

  /* noLink: no fallback link to the News page (used for Upcoming events on the home page). */
  const newsCard = (n, brief, noLink) => {
    const href = n.url || (page === "news" || noLink ? "" : "news.html");
    return `
    <li class="card">${href ? `<a href="${esc(href)}">` : "<div>"}
      <div class="img">${visual(n.image, plain(n.title), n.imageAlt)}</div>
      <p class="when">${dateRange(n)}${n.time ? `, ${esc(n.time)}` : ""}</p>
      <h3 class="t">${emph(n.title)}</h3>
      ${n.location ? `<p class="sub">${esc(n.location)}</p>` : ""}
      ${n.body && brief !== true ? `<p class="desc">${esc(unlink(n.body))}</p>` : ""}
    ${href ? "</a>" : "</div>"}</li>`;
  };

  const newsRow = (n) => {
    const p = projects.get(n.project);
    return `<li>
      <p class="k">${dateRange(n)}</p>
      <div>
        <p class="sub">${esc(NEWS_KINDS[n.kind] || "")}${n.time ? `, ${esc(n.time)}` : ""}${n.location ? `, ${esc(n.location)}` : ""}</p>
        <h3 class="t">${n.url ? `<a href="${esc(n.url)}">${emph(n.title)}</a>` : emph(n.title)}</h3>
        ${n.body ? `<p>${rich(n.body)}</p>` : ""}
        ${p ? `<p class="sub">Project: <a class="inline-link" href="${projectHref(p)}">${emph(p.title)}</a></p>` : ""}
      </div>
    </li>`;
  };

  /* A media row, styled like the lab site’s “Talks and interviews”. */
  const mediaRow = (r) => `<li><p class="k">${esc(r.type)}${r.year ? `<br>${esc(r.year)}` : ""}</p><div><h4 class="t">${emph(r.title)}</h4>
      ${r.venue ? `<p class="prose">${rich(r.venue)}</p>` : ""}
      ${playerHtml(r.url, r.title)}
      <p class="sub">${r.url ? extLink(r.url, r.kind === "audio" ? "Listen" : r.kind === "video" ? "Watch" : "Read", r.title) : ""}${r.transcript ? ` &nbsp; ${extLink(r.transcript, "Read the transcript", r.title)}` : ""}${list(r.more).map((m) => ` &nbsp; ${extLink(m.url, esc(m.label), r.title)}`).join("")}</p></div></li>`;
  const resRow = (r) => `<li><p class="k">${esc(r.type)}${r.year ? `<br>${esc(r.year)}` : ""}</p><div><h3 class="t">${r.url ? (/\.pdf$/i.test(r.url) ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${emph(r.title)}<span class="visually-hidden"> (opens in a new tab)</span></a> <span class="file-tag">PDF</span>` : `<a href="${esc(r.url)}">${emph(r.title)}</a>`) : emph(r.title)}</h3><p>${rich(r.description)}</p>${r.license ? `<p class="sub">${esc(r.license)}</p>` : ""}</div></li>`;

  const notFound = (what) => {
    setTitle("Not found");
    return head(`${what} not found`, "The link may be out of date, or the page may have moved.") +
      split("next", "Try instead", `<p class="prose"><a class="inline-link" href="index.html">Go to the home page</a> or <a class="inline-link" href="search.html">search the site</a>.</p>`);
  };

  /* The arrow buttons above a sideways-scrolling row. what: what they scroll, for screen readers. */
  const rowButtons = (what) => `<div class="row-btns" hidden><button type="button" class="row-btn" data-dir="-1"><span aria-hidden="true">←</span><span class="visually-hidden">Scroll ${what} back</span></button><button type="button" class="row-btn" data-dir="1"><span aria-hidden="true">→</span><span class="visually-hidden">Scroll ${what} forward</span></button></div>`;
  /* A sideways-scrolling strip of photos, with the same arrow buttons as the project rows. */
  const photoRow = (id, title, photos) => `<div class="type-group photo-group" id="${esc(id)}"><div class="type-top"><h2 class="small type-head" id="${esc(id)}-h">${esc(title)}</h2>${rowButtons("photos")}</div><ul class="photo-strip" aria-labelledby="${esc(id)}-h">${photos.map((f) => `<li><button type="button" class="photo-open" data-credit="${esc(f.credit || "")}"><img src="${esc(f.src)}" alt="${esc(plain(f.alt || ""))}" loading="lazy"><span class="visually-hidden"> (enlarge)</span></button></li>`).join("")}</ul></div>`;
  /* Card rows can scroll sideways or show every card at once. A site picks for one row with { scroll: true }
     or { scroll: false }, or for all its card rows with scrollRows: false in SiteTemplate(...). Default: scroll. */
  const scrolls = (opts) => (opts && opts.scroll != null ? opts.scroll : cfg.scrollRows !== false);
  /* One group of project cards as a row that scrolls sideways, with arrow buttons for mouse users. */
  const typeRow = (g, ps, id, opts) => `<div class="type-group" id="${esc(id)}"><div class="type-top"><h3 class="type-head" id="${esc(id)}-h">${esc(g.title)} <span class="type-count">(${ps.length})</span></h3>${scrolls(opts) ? rowButtons(esc(g.title)) : ""}</div>${g.description ? `<p class="res-note">${rich(g.description)}</p>` : ""}<ul class="${scrolls(opts) ? "project-grid swipe-row" : "grid g4 home-grid"}" aria-labelledby="${esc(id)}-h">${ps.map((p) => projectCard(p, true)).join("")}</ul></div>`;
  /* Cards under a heading that is already on the page. cards: the finished <li> elements.
     Options: id (an id for the list) and scroll (see "scrolls" above). */
  const cardRow = (label, cards, opts = {}) => {
    const id = opts.id ? ` id="${esc(opts.id)}"` : "";
    if (!scrolls(opts)) return `<ul class="grid g4 home-grid"${id} aria-label="${esc(label)}">${cards.join("")}</ul>`;
    return `<div class="type-group news-row"><div class="type-top"><span></span>${rowButtons(esc(label.toLowerCase()))}</div><ul class="swipe-row"${id} aria-label="${esc(label)}">${cards.join("")}</ul></div>`;
  };
  /* A row of large figures (a tally). Five figures share one row on wide screens. */
  const figs = (F) => F.length ? `<ul class="figures${F.length === 5 ? " figures-5" : ""}">${F.map((f) => `<li><strong>${esc(f.value)}</strong><span>${rich(f.label)}</span></li>`).join("")}</ul>` : "";

  /* ---------- search ---------- */

  const searchPage = (label) => {
    setTitle("Search");
    const q = (param("q") || "").trim();
    return head("Search", "") +
      `<section class="wrap wide-sec" aria-label="Search results">
        <form class="filters search-big" role="search" action="search.html" method="get">
          <div class="span-all"><label for="s-q">${esc(label)}</label><input id="s-q" name="q" type="search" value="${esc(q)}" autocomplete="off"></div>
        </form>
        <p class="result-count" id="search-count" role="status" aria-live="polite"></p>
        <div id="search-results"></div>
      </section>`;
  };

  /* entries: [{ group, title, url, text, hay: [texts to search] }] */
  const initSearch = (entries) => {
    const input = document.getElementById("s-q");
    const out = document.getElementById("search-results");
    const count = document.getElementById("search-count");
    const index = entries.map((r) => Object.assign(r, { hay: r.hay.filter(Boolean).join(" ").replace(/\*/g, "").toLowerCase() }));

    const run = () => {
      const raw = input.value.trim();
      const q = raw.toLowerCase();
      if (!q) { out.innerHTML = ""; count.textContent = "Type a word or name to search the site."; return; }
      const terms = q.split(/\s+/);
      const hits = index.filter((r) => terms.every((t) => r.hay.includes(t)));
      count.textContent = hits.length ? `${hits.length} result${hits.length === 1 ? "" : "s"} for “${raw}”` : `No results for “${raw}”. Try a shorter or different word.`;
      const gs = [...new Set(hits.map((h) => h.group))];
      out.innerHTML = gs.map((g, i) => `<section class="year-group" aria-labelledby="sg-${i}"><h2 id="sg-${i}">${esc(g)}</h2><ul class="rows">${hits.filter((h) => h.group === g).map((h) => `<li><p class="k">${esc(g)}</p><div><h3 class="t"><a href="${esc(h.url)}">${esc(h.title)}</a></h3><p class="sub">${esc(h.text)}</p></div></li>`).join("")}</ul></section>`).join("");
    };
    input.addEventListener("input", run);
    input.closest("form").addEventListener("submit", (e) => { e.preventDefault(); history.replaceState(null, "", "search.html?q=" + encodeURIComponent(input.value.trim())); run(); });
    run();
  };

  /* Name pronunciation: plays the recording in place. */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest && e.target.closest(".pron-pill[data-audio]");
    if (!btn) return;
    const a = btn._audio || (btn._audio = new Audio(btn.dataset.audio));
    a.currentTime = 0;
    btn.classList.add("is-playing");
    a.onended = a.onerror = () => btn.classList.remove("is-playing");
    a.play().catch(() => btn.classList.remove("is-playing"));
  });

  /* ---------- start: header, footer, and the page ---------- */

  const start = (site) => {
  const pages = Object.assign({
    search: () => searchPage(site.search.label),
    notfound: () => {
    setTitle("Page not found");
    return head("Page not found", "The page you’re looking for doesn’t exist or has moved.") +
      split("next", "Try instead", `<p class="prose"><a class="inline-link" href="index.html">Go to the home page</a> or <a class="inline-link" href="search.html">search the site</a>.</p>`);
  }
  }, site.pages);
  const navKey = (site.navParent || {})[page] || page;
  const logoHtml = site.logo || esc(S.name);

  /* The header is one bar: the search button and the name, with the menu tabs on a second line at the top of
     the page. After scrolling down, the name and search shrink to the size of the tabs and join them in one row.
     Whenever the tabs cannot fit on one row, all of them fold into a three-line (burger) menu.
     site.menu (optional) adds a full menu panel, which the burger button opens at every size. */
  const header = document.getElementById("site-header");
  if (site.menu) header.classList.add("has-panel");
  header.innerHTML = `
    <div class="wrap hd-bar">
      <div class="hd-left">
        <button type="button" class="burger" aria-expanded="false" aria-controls="${site.menu ? "menu-panel" : "main-nav"}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="b-open" d="M3 6.5h18M3 12h18M3 17.5h18" stroke="currentColor" stroke-width="1.8" fill="none"/><path class="b-close" d="M5.5 5.5l13 13M18.5 5.5l-13 13" stroke="currentColor" stroke-width="1.8" fill="none"/></svg><span class="visually-hidden">Menu</span></button>
        <a class="search-link" href="search.html"${page === "search" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="1.8"/></svg><span class="visually-hidden">Search</span></a>
      </div>
      <nav class="quick" id="main-nav" aria-label="Main">
        ${site.nav.map(([h, l, k]) => `<a href="${h}"${k === navKey ? ' aria-current="page"' : ""}>${esc(l)}</a>`).join("")}${site.navExtra || ""}
      </nav>
      <a class="logo" href="index.html">${logoHtml}</a>
    </div>
    ${site.menu ? `<div id="menu-panel" class="menu-panel" hidden><nav class="wrap menu-grid" aria-label="All pages">${site.menu.map(([g, links], i) => `
      <div><h2 id="mg-${i}">${esc(g)}</h2><ul aria-labelledby="mg-${i}">${links.map(([h, l]) => `<li><a href="${h}">${esc(l)}</a></li>`).join("")}</ul></div>`).join("")}</nav></div>` : ""}`;

  (() => {
    const head = document.getElementById("site-header"), btn = head.querySelector(".burger"), nav = document.getElementById("main-nav");
    if (!btn || !nav) return;
    /* With a full menu panel, the button opens the panel; otherwise it opens the tabs as a list. */
    const panel = document.getElementById("menu-panel");
    const isOpen = () => (panel ? !panel.hidden : nav.classList.contains("open"));
    const setOpen = (open, focusBtn) => {
      btn.setAttribute("aria-expanded", String(open));
      if (panel) panel.hidden = !open; else nav.classList.toggle("open", open);
      if (!open && focusBtn) btn.focus();
    };
    btn.addEventListener("click", () => { const open = btn.getAttribute("aria-expanded") !== "true"; setOpen(open); if (open) { const first = (panel || nav).querySelector("a"); if (first) first.focus(); } });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) setOpen(false, true); });
    (panel || nav).addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("click", (e) => { if (isOpen() && !head.contains(e.target)) setOpen(false); });

    /* Fold the tabs into the burger only when they do not fit on one row: show them in a row, measure, decide. */
    const fit = () => {
      const wasOpen = nav.classList.contains("open");
      head.classList.remove("collapsed");
      nav.classList.remove("open");
      /* While the name is still shrinking, count the room it will free up (its width scales with its font size). */
      let room = nav.clientWidth;
      if (head.classList.contains("scrolled")) {
        const logo = head.querySelector(".logo"), now = parseFloat(getComputedStyle(logo).fontSize);
        const end = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.25;
        if (now > end) room += logo.getBoundingClientRect().width * (1 - end / now);
      }
      const tooWide = nav.scrollWidth > room + 1;
      head.classList.toggle("collapsed", tooWide);
      if (tooWide && wasOpen) nav.classList.add("open");
      else if (wasOpen) btn.setAttribute("aria-expanded", "false");
    };
    let fitTimer = 0;
    const queueFit = (ms) => { clearTimeout(fitTimer); fitTimer = setTimeout(fit, typeof ms === "number" ? ms : 60); };

    /* Scrolled down: the compact bar. Two thresholds stop the header flickering as it changes height. */
    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const y = window.scrollY, was = head.classList.contains("scrolled");
      const now = was ? y > 8 : y > 80;
      /* Re-check the fit once the name has finished shrinking or growing. */
      if (now !== was) { head.classList.toggle("scrolled", now); fit(); }
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    /* Re-check the fit when the window resizes, the fonts load, or the name finishes shrinking. */
    window.addEventListener("resize", () => queueFit());
    head.querySelector(".logo").addEventListener("transitionend", () => queueFit());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => queueFit());
    onScroll();
    fit();
  })();

  /* ---------- footer ---------- */

  const legal = [
    `<span>© ${new Date().getFullYear()} ${esc(S.copyrightHolder || S.name)}</span>`,
    S.contentLicense && S.contentLicense.name ? `<span>Text licensed under ${link(S.contentLicense.url, esc(S.contentLicense.name))}</span>` : "",
    S.privacyNote ? `<span>${esc(S.privacyNote)}</span>` : "",
    `<a href="accessibility.html">Accessibility</a>`,
    S.lastUpdated ? `<span>Last updated <time datetime="${esc(String(S.lastUpdated).slice(0, 7))}">${esc(parseDate(S.lastUpdated).toLocaleDateString("en-CA", { month: "long", year: "numeric" }))}</time></span>` : ""
  ].filter(Boolean).join("");
  document.getElementById("site-footer").innerHTML = `
    <div class="wrap ft-grid">
      <div>${site.footer.brand(logoHtml)}</div>
      <nav aria-labelledby="ft-nav"><h2 id="ft-nav">Explore</h2><ul>${site.footer.explore.join("")}</ul></nav>
      ${(site.footer.columns || []).filter(Boolean).join("")}
      ${S.landAcknowledgement ? `<div><h2>Land acknowledgement</h2><p class="land-ack">${esc(S.landAcknowledgement)}</p></div>` : ""}
    </div>
    <div class="wrap ft-legal">${legal}</div>`;

  /* ---------- render ---------- */

  main.innerHTML = (pages[page] || pages.notfound)();

  /* Every *Title* written in the data files shows in italics wherever it appears. Menus (<option>) can't show
     italics, so there the asterisks are just removed. This works on text, never on HTML, so it stays safe. */
  const italicize = (root) => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.nodeValue.includes("*") && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) hits.push(n);
    hits.forEach((n) => {
      if (n.parentNode.nodeName === "OPTION") { n.nodeValue = n.nodeValue.replace(ITAL, "$1"); return; }
      const parts = n.nodeValue.split(/\*([^*\n]+)\*/);
      if (parts.length < 2) return;
      const frag = document.createDocumentFragment();
      parts.forEach((t, i) => {
        if (i % 2) { const em = document.createElement("em"); em.textContent = t; frag.appendChild(em); }
        else if (t) frag.appendChild(document.createTextNode(t));
      });
      n.parentNode.replaceChild(frag, n);
    });
  };
  if (page === "search") initSearch(site.search.entries());
  if (site.after && site.after[page]) site.after[page]();
  /* Enlarged photos: clicking a photo (in a photo strip or at the top of a project page) opens it over a
     dimmed page, with its credit underneath. Left and right arrow keys or the on-screen arrows move through
     the strip; clicking the photo again, clicking outside it, the close button, or Escape closes it. */
  {
    const opens = document.querySelectorAll(".photo-open");
    if (opens.length) {
      const dlg = document.createElement("dialog");
      dlg.className = "lightbox";
      dlg.setAttribute("aria-label", "Enlarged photo");
      dlg.innerHTML = `<button type="button" class="lb-btn lb-close"><span aria-hidden="true">✕</span><span class="visually-hidden">Close</span></button>
        <button type="button" class="lb-btn lb-prev"><span aria-hidden="true">←</span><span class="visually-hidden">Previous photo</span></button>
        <figure class="lb-fig"><img alt=""><figcaption></figcaption></figure>
        <button type="button" class="lb-btn lb-next"><span aria-hidden="true">→</span><span class="visually-hidden">Next photo</span></button>
        <p class="lb-count" aria-live="polite"></p>`;
      document.body.append(dlg);
      const img = dlg.querySelector("img"), cap = dlg.querySelector("figcaption"), count = dlg.querySelector(".lb-count");
      const prev = dlg.querySelector(".lb-prev"), next = dlg.querySelector(".lb-next");
      let set = [], at = 0, opener = null;
      const show = (i) => {
        at = (i + set.length) % set.length;
        const b = set[at], src = b.querySelector("img");
        img.src = src.currentSrc || src.src;
        img.alt = src.alt;
        cap.innerHTML = emph(b.dataset.credit || "");
        cap.hidden = !b.dataset.credit;
        count.textContent = set.length > 1 ? `${at + 1} of ${set.length}` : "";
        prev.hidden = next.hidden = set.length < 2;
      };
      const close = () => { if (dlg.open) dlg.close(); };
      opens.forEach((b) => b.addEventListener("click", () => {
        const strip = b.closest(".photo-strip");
        set = strip ? [...strip.querySelectorAll(".photo-open")] : [b];
        opener = b;
        show(set.indexOf(b));
        document.documentElement.classList.add("lb-on");
        dlg.showModal();
      }));
      dlg.addEventListener("close", () => {
        document.documentElement.classList.remove("lb-on");
        if (opener) { opener.focus(); opener.scrollIntoView({ block: "nearest", inline: "nearest" }); }
      });
      prev.addEventListener("click", () => show(at - 1));
      next.addEventListener("click", () => show(at + 1));
      dlg.querySelector(".lb-close").addEventListener("click", close);
      dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target === img || e.target.classList.contains("lb-fig")) close(); });
      dlg.addEventListener("keydown", (e) => {
        if (set.length < 2) return;
        if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1); }
        if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1); }
      });
    }
  }
  /* Rows of cards or photos that scroll sideways. The arrow buttons (for mouse users)
     show only when a row has more cards than fit, and dim at either end. */
  {
    document.querySelectorAll(".type-group").forEach((g) => {
      const row = g.querySelector(".swipe-row, .photo-strip"), box = g.querySelector(".row-btns");
      if (!row || !box) return;
      const [back, fwd] = box.querySelectorAll(".row-btn");
      const update = () => {
        const max = row.scrollWidth - row.clientWidth;
        box.hidden = max <= 2;
        back.disabled = row.scrollLeft <= 2;
        fwd.disabled = row.scrollLeft >= max - 2;
      };
      box.addEventListener("click", (e) => { const b = e.target.closest(".row-btn"); if (b) row.scrollBy({ left: Number(b.dataset.dir) * row.clientWidth * 0.9, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
      row.addEventListener("scroll", update, { passive: true });
      row.querySelectorAll("img").forEach((i) => i.addEventListener("load", update));
      window.addEventListener("resize", update);
      /* Filters can redraw a row: check again when its cards change. */
      new MutationObserver(() => { row.scrollLeft = 0; update(); }).observe(row, { childList: true });
      update();
    });
  }
  italicize(document.body);
  new MutationObserver((changes) => changes.forEach((c) => c.addedNodes.forEach((x) => {
    if (x.nodeType === 1) italicize(x);
    else if (x.nodeType === 3 && x.parentNode) italicize(x.parentNode);
  }))).observe(document.body, { childList: true, subtree: true });

  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
  };

  /* Small one-colour marks for footer links (drawn here, so no third-party files load). */
  const ICONS = {
    linkedin: '<rect x="1" y="1" width="22" height="22" rx="3.5"/><g fill="var(--panel)"><circle cx="6.6" cy="6.7" r="1.9"/><rect x="4.9" y="9.6" width="3.4" height="9.6"/><path d="M10.6 9.6h3.2v1.4c.6-1 1.8-1.7 3.4-1.7 2.6 0 3.6 1.6 3.6 4.4v5.5h-3.4v-4.9c0-1.4-.4-2.2-1.6-2.2-1.3 0-1.9.9-1.9 2.2v4.9h-3.3z"/></g>',
    scholar: '<path d="M12 1.5 1 9.6h5.1a7 7 0 0 0 11.8 0H23z"/><circle cx="12" cy="16" r="6.5"/><circle cx="12" cy="16" r="3.4" fill="var(--panel)"/>',
    orcid: '<circle cx="12" cy="12" r="11"/><g fill="var(--panel)"><circle cx="7.6" cy="6.9" r="1.3"/><rect x="6.6" y="9.1" width="2" height="8.6"/><path d="M10.6 9.1h3.3c3 0 4.8 1.8 4.8 4.3s-1.8 4.3-4.8 4.3h-3.3zm2 1.8v5h1.2c1.9 0 3-1 3-2.5s-1.1-2.5-3-2.5z"/></g>'
  };
  const linkItem = (l) => ICONS[l.icon]
    ? `<li class="has-icon"><a href="${esc(l.url)}"><svg class="ft-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">${ICONS[l.icon]}</svg>${esc(l.label)}</a></li>`
    : `<li><a href="${esc(l.url)}">${esc(l.label)}</a></li>`;

  return { D, S, page, param, esc, emph, rich, plain, unlink, list, paras, parseDate, fmtDate, timeTag, today, isUpcoming, dateRange, byDateDesc,
    link, extLink, linkItem, art, visual, arrow, mail, slug, playerHtml, projects, projectHref, setTitle, head, split, wide,
    projectCard, newsCard, newsRow, mediaRow, resRow, notFound, rowButtons, photoRow, typeRow, cardRow, figures: figs, start };
};

/* Click-to-load players: the outside player is added only after a click. Copy buttons for the bios. */
document.addEventListener("click", (e) => {
  const copy = e.target.closest && e.target.closest(".copy-btn");
  if (copy) {
    const box = document.getElementById(copy.dataset.copy);
    if (box && navigator.clipboard) {
      const label = copy.textContent;
      navigator.clipboard.writeText(box.innerText.trim()).then(() => { copy.textContent = "Copied"; setTimeout(() => { copy.textContent = label; }, 2000); });
    }
    return;
  }
  const btn = e.target.closest && e.target.closest(".play-btn");
  if (!btn) return;
  const box = btn.closest(".player");
  const f = document.createElement("iframe");
  f.src = box.dataset.src;
  f.title = `Player: ${box.dataset.title}`;
  f.loading = "lazy";
  f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
  f.allowFullscreen = true;
  f.referrerPolicy = "strict-origin-when-cross-origin";
  box.replaceChildren(f);
  box.classList.add("is-loaded");
  f.focus();
});
})();
