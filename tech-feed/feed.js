import {
  NEWSLETTER_ROOT,
  getNewsletterConfig,
  loadTurnstile,
  mountNewsletterForm,
  postNewsletterJson as post,
} from "/src/js/newsletter.js?v=16";

const $ = (s) => document.querySelector(s);
const view = $("#view"), mail = $("#mail");
function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function link(label, url, cls) {
  const a = el("a", label, cls);
  const u = new URL(url, location.href);
  if (u.protocol === "https:" || u.origin === location.origin) a.href = u.href;
  if (u.origin !== location.origin) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}
let toastEl, toastTimer;
function toast(message) {
  if (!toastEl) {
    toastEl = el("div", "", "tf-toast");
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.append(toastEl);
  }
  toastEl.textContent = message;
  clearTimeout(toastTimer);
  if (message) toastTimer = setTimeout(() => { toastEl.textContent = ""; }, 4500);
}
function btn(label, run) {
  const n = el("button", label);
  n.type = "button";
  n.onclick = async () => {
    n.disabled = true;
    try {
      await run(n);
    } catch {
      toast("Could not complete that action. Please try again.");
    } finally {
      n.disabled = false;
    }
  };
  return n;
}
const readerKey = "tf.auth";
const mineKey = "tf.mine.v1";
const FEED_STALE_MS = 480_000;
function readJson(storage, key) {
  try {
    return JSON.parse(storage.getItem(key) || "null");
  } catch {
    return null;
  }
}
function readerAuth() {
  try {
    const shared = localStorage.getItem(readerKey);
    const legacy = sessionStorage.getItem(readerKey);
    if (!shared && legacy) localStorage.setItem(readerKey, legacy);
    return JSON.parse(shared || legacy || "null");
  } catch {
    return null;
  }
}
function loadMine() {
  const saved = readJson(localStorage, mineKey);
  return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
}
function saveMine(id, stars) {
  const map = loadMine();
  if (stars > 0) map[id] = stars;
  else delete map[id];
  const entries = Object.entries(map).slice(-200);
  try {
    localStorage.setItem(mineKey, JSON.stringify(Object.fromEntries(entries)));
  } catch {}
}

let feed, renderId = 0, lastListScroll = 0, currentMode = "boot", currentDay = "";
const stories = new Map();
const inflight = new Map();
function once(key, run) {
  if (!inflight.has(key)) {
    inflight.set(key, run().finally(() => inflight.delete(key)));
  }
  return inflight.get(key);
}
async function api(service, body) {
  return post("/functions/v1/" + service, body, readerAuth()?.access);
}
const content = (b) => post("/functions/v1/content-api", b);
function seedFeed(result) {
  result.fetchedAt = Date.now();
  for (const s of result.stories || []) {
    if (s.body && typeof s.body === "object") {
      stories.set(s.id, s.body);
    }
  }
  return result;
}
const STATIC_FEED_BASE = NEWSLETTER_ROOT + "/storage/v1/object/public/radar-public/";
function getFeed(day) {
  const key = "feed:" + (day || "latest");
  return once(key, async () => {
    try {
      const url = STATIC_FEED_BASE + (day ? "editions/" + day + ".json" : "latest.json");
      const r = await fetch(url, { method: "GET" });
      if (r.ok) return seedFeed(await r.json());
    } catch {}
    return seedFeed(await content(day ? { day } : {}));
  });
}
function hydrateLiveScores(day) {
  if (!day || !feed?.stories?.length) return;
  once("scores:" + day, () => content({ scores: day }))
    .then(({ scores }) => {
      if (!Array.isArray(scores) || feed?.edition?.day !== day) return;
      const byId = new Map(scores.map((s) => [s.story, s]));
      for (const story of feed.stories) {
        const live = byId.get(story.id);
        story.average = live ? live.average : null;
        story.total = live ? live.total : 0;
        const cardEl = view.querySelector(`.news-card[data-story-id="${story.id}"]`);
        if (!cardEl) continue;
        const copy = cardEl.querySelector(".news-card-copy");
        if (!copy) continue;
        const existing = copy.querySelector(".score");
        if (Number(story.total)) {
          const text = "\u2605 " + Number(story.average).toFixed(1);
          if (existing) existing.textContent = text;
          else copy.append(el("small", text, "score"));
        } else if (existing) {
          existing.remove();
        }
      }
    })
    .catch(() => {});
}
function getStory(id) {
  if (stories.has(id)) return Promise.resolve(stories.get(id));
  return once("story:" + id, async () => {
    const s = await content({ story: id });
    stories.set(id, s);
    return s;
  });
}
const getComments = (id) => once("comments:" + id, () => content({ comments: id }));
const getEngagement = (id) => once("eng:" + id, () => api("engagement-api", { story: id }));
let turnstileWarm = false;
function warmTurnstile() {
  if (turnstileWarm || readerAuth()?.access?.length === 64) return;
  turnstileWarm = true;
  getNewsletterConfig().then(() => loadTurnstile()).catch(() => { turnstileWarm = false; });
}

function failure() {
  view.replaceChildren(
    el(
      "p",
      "The feed could not be opened. Check your connection or try again shortly.",
    ),
    btn("Retry", () => location.reload()),
  );
}
function dateLabel(day) {
  return new Date(day + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
function picture(x, priority = "lazy") {
  const img = el("img");
  img.alt = "";
  img.decoding = "async";
  if (priority === "high") {
    img.loading = "eager";
    img.setAttribute("fetchpriority", "high");
  } else if (priority === "eager") {
    img.loading = "eager";
  } else {
    img.loading = "lazy";
  }
  img.onload = () => img.classList.add("is-loaded");
  img.onerror = () => {
    img.hidden = true;
  };
  if (x.image) {
    img.src = x.image;
    if (img.complete && img.naturalWidth > 0) img.classList.add("is-loaded");
  } else {
    img.hidden = true;
  }
  return img;
}
function chart(x) {
  const box = el("details");
  box.append(el("summary", "Benchmark · " + x.title));
  const max = Math.max(...x.benchmark.map((b) => b.value));
  for (const b of x.benchmark) {
    const bar = el("progress");
    bar.max = max;
    bar.value = b.value;
    box.append(el("div", b.label + " · " + b.value + " " + b.unit), bar);
  }
  box.append(link("Source", x.url));
  return box;
}
function storyOrder(items) {
  const priority = (story) =>
    story.frontier && !story.breaking ? 0 : story.breaking ? 1 : 2;
  return [...items].sort((a, b) => priority(a) - priority(b));
}

function goToList(event, day) {
  if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1)) {
    return;
  }
  event?.preventDefault();
  if (history.state?.fromList) {
    history.back();
  } else {
    history.replaceState(null, "", "#" + day);
    route();
  }
}

function openStoryNav(event, day, id, mode) {
  if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1)) {
    return;
  }
  event?.preventDefault();
  const target = "#" + day + "/" + id;
  if (mode === "push") {
    lastListScroll = window.scrollY;
    history.pushState({ fromList: true, day, id }, "", target);
  } else {
    history.replaceState({ fromList: Boolean(history.state?.fromList), day, id }, "", target);
  }
  route();
}

function home(restoreScroll = false) {
  const { edition, stories: itemsList } = feed;
  currentMode = "home";
  currentDay = edition.day;
  view.replaceChildren();
  const groups = [
    [
      "Breaking Frontier AI & Major Incidents",
      itemsList.filter((s) => s.frontier && !s.breaking),
      "frontier",
    ],
    ["Breaking News", itemsList.filter((s) => s.breaking), "breaking"],
    [
      "Technology",
      itemsList.filter((s) => !s.breaking && !s.frontier),
      "technology",
    ],
  ];
  const visual = el("div", null, "topic-visual");
  const chartBox = el("div", null, "topic-chart");
  const sections = [];
  let selected = "";
  const counts = new Map();
  for (const story of itemsList) {
    counts.set(story.topic, (counts.get(story.topic) || 0) + 1);
  }
  for (const [topic, count] of [...counts].sort((a, b) => b[1] - a[1])) {
    const button = btn(topic + " · " + count, () => {
      selected = selected === topic ? "" : topic;
      for (const control of chartBox.children) {
        control.setAttribute(
          "aria-pressed",
          String(control.dataset.topic === selected),
        );
      }
      for (const section of sections) {
        for (const card of section.querySelectorAll(".news-card")) {
          card.hidden = !!selected && card.dataset.topic !== selected;
        }
        section.hidden = !section.querySelector(".news-card:not([hidden])");
      }
    });
    const dot = el("span", null, "topic-dot");
    dot.setAttribute("aria-hidden", "true");
    dot.dataset.color = topicColor(topic);
    button.prepend(dot);
    button.dataset.topic = topic;
    button.setAttribute("aria-pressed", "false");
    chartBox.append(button);
  }
  visual.append(chartBox);
  view.append(visual);
  let cardIndex = 0;
  for (const [name, items, style] of groups) {
    if (!items.length) continue;
    const section = el("section", null, "news-section " + style);
    const grid = el("div", null, "news-grid");
    section.append(el("h2", name), grid);
    for (const story of items) {
      const card = el("div", null, "news-card");
      card.dataset.topic = story.topic;
      card.dataset.storyId = story.id;
      const open = link("", "#" + edition.day + "/" + story.id, "story-open");
      const priority = cardIndex < 3 ? "high" : cardIndex < 6 ? "eager" : "lazy";
      cardIndex++;
      const image = picture(story, priority);
      const copy = el("div", null, "news-card-copy");
      for (const tag of new Set(story.tags || [story.topic])) {
        copy.append(storyTag(tag));
      }
      copy.append(el("h3", story.title), el("p", story.teaser));
      open.append(image, copy);
      if (Number(story.total)) {
        copy.append(el("small", "\u2605 " + Number(story.average).toFixed(1), "score"));
      }
      // Press-loading on mouse only (avoid wasted fetches when scrolling on touch devices)
      open.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button === 0 && !stories.has(story.id)) {
          getStory(story.id).catch(() => {});
        }
      }, { passive: true });
      open.addEventListener("click", (e) => openStoryNav(e, edition.day, story.id, "push"));
      card.append(open, link("Full article ↗", story.url, "original"));
      grid.append(card);
    }
    sections.push(section);
    view.append(section);
  }
  const more = el("details", null, "more-stories");
  const list = el("div", null, "archive-list");
  more.append(el("summary", "More days"), list);
  let before = edition.day;
  async function loadMore() {
    const editions = await content({ archive: 1, before });
    for (const item of editions) {
      const row = link("", "#" + item.day, "archive-edition");
      row.append(
        el("h3", dateLabel(item.day) + " · " + item.stories + " stories"),
      );
      for (const tag of item.tags || []) row.append(el("small", tag));
      row.append(
        el(
          "p",
          item.digest.length > 230
            ? item.digest.slice(0, 225).replace(/\s+\S*$/, "") + "…"
            : item.digest,
        ),
      );
      list.append(row);
      before = item.day;
    }
    if (!list.children.length) list.append(el("p", "No earlier editions."));
    if (editions.length === 30) {
      list.append(btn("Older editions", async (button) => {
        await loadMore();
        button.remove();
      }));
    }
  }
  more.ontoggle = async () => {
    if (more.open && !list.children.length) {
      try {
        await loadMore();
      } catch {
        list.append(btn("Retry", async (b) => {
          await loadMore();
          b.remove();
        }));
      }
    }
  };
  view.append(more);
  hydrateLiveScores(edition.day);
  if (restoreScroll && lastListScroll > 0) {
    const targetY = lastListScroll;
    requestAnimationFrame(() => window.scrollTo(0, targetY));
  }
}

let activeReaderPromise = null;
function openReaderDialog(panel, action) {
  if (activeReaderPromise) {
    panel?.();
    return Promise.resolve(false);
  }
  const promise = new Promise((resolve) => {
    const dialog = el("dialog", null, "reader-panel");
    const box = el("div", null, "reader-captcha"), message = el("p", "Verify to continue");
    const cancelBtn = el("button", "Cancel");
    cancelBtn.type = "button";
    cancelBtn.onclick = () => dialog.close();
    dialog.append(message, box, cancelBtn);
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
    document.body.append(dialog);
    let instance;
    let synced = false;
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      activeReaderPromise = null;
      resolve(ok);
    };
    dialog.onclose = () => {
      if (!synced) panel?.();
      if (instance !== undefined && window.turnstile) {
        try { window.turnstile.remove(instance); } catch {}
      }
      dialog.remove();
      finish(synced);
    };
    try {
      dialog.showModal();
    } catch {
      dialog.remove();
      panel?.();
      finish(false);
      return;
    }
    (async () => {
      try {
        const config = await getNewsletterConfig();
        await loadTurnstile();
        if (!dialog.open) return;
        instance = window.turnstile.render(box, {
          sitekey: config.siteKey,
          action: "reader",
          theme: "dark",
          size: window.innerWidth < 380 ? "compact" : "normal",
          "error-callback": () => {
            message.textContent = "Verification unavailable. Please retry.";
          },
          "expired-callback": () => {
            message.textContent = "Verification expired. Please retry.";
          },
          callback: async (captcha) => {
            if (!dialog.open) return;
            message.textContent = "Saving\u2026";
            try {
              const result = await post("/functions/v1/engagement-api", {
                action: "session",
                captcha,
              });
              if (!dialog.open) return;
              const nextAuth = JSON.stringify({ access: result.access });
              localStorage.setItem(readerKey, nextAuth);
              sessionStorage.removeItem(readerKey);
              await action();
              synced = true;
              dialog.close();
            } catch (e) {
              message.textContent = e.message === "429"
                ? "Please wait a minute before trying again."
                : "Could not save. Please retry.";
            }
          },
        });
      } catch {
        if (dialog.open) {
          message.textContent = "Verification could not load. Check your connection or ad blocker.";
        }
      }
    })();
  });
  activeReaderPromise = promise;
  return promise;
}

function withReader(panel, action) {
  const identity = readerAuth();
  if (identity?.access?.length === 64) {
    return (async () => {
      try {
        await action();
        return true;
      } catch (e) {
        if (e.message !== "401") {
          panel?.();
          throw e;
        }
        if (readerAuth()?.access === identity.access) {
          localStorage.removeItem(readerKey);
          sessionStorage.removeItem(readerKey);
        }
        return openReaderDialog(panel, action);
      }
    })();
  }
  return openReaderDialog(panel, action);
}

async function discussion(box, storyId, payload = {}, onScores = () => {}, preloaded = null) {
  const update = (body) => discussion(box, storyId, body, onScores);
  const { scores, notes } = preloaded ?? await api("engagement-api", { story: storyId, ...payload });
  if (scores) onScores(scores);
  box.hidden = false;
  const field = el("textarea");
  field.maxLength = 400;
  field.placeholder = "Write a comment";
  field.setAttribute("aria-label", "Comment");
  const actions = el("div", null, "tools");
  actions.append(btn("Post comment", async () => {
    if (!field.value.trim()) return;
    const body = field.value;
    const draft = el("p", body, "comment");
    field.value = "";
    box.prepend(draft);
    try {
      await update({ action: "comment", body });
    } catch (e) {
      draft.remove();
      field.value = body;
      throw e;
    }
    box.prepend(el("p", "Comment submitted for review."));
  }));
  box.replaceChildren(el("h3", "Comments"), field, actions);
  for (const note of notes) {
    const entry = el("div", null, "comment");
    if (note.mine) {
      entry.append(el("small", note.state === "approved" ? "You" : note.state));
    }
    entry.append(el("p", note.body));
    if (note.mine) {
      entry.append(
        btn("Edit", async () => {
          const body = prompt("Edit comment", note.body);
          if (body?.trim()) {
            await update({ action: "edit", note: note.id, body });
          }
        }),
        btn("Delete", () => update({ action: "delete", note: note.id })),
      );
    }
    box.append(entry);
  }
  if (notes.length === 30) {
    box.append(
      btn("Older comments", () => update({ before: notes.at(-1).created })),
    );
  }
  if (payload.before) box.append(btn("Newest comments", () => update({})));
}

function topicColor(topic) {
  const key = topic.toLowerCase().trim();
  if (/\b(ai|frontier|llm|models?)\b/.test(key)) return "red";
  if (/cyber|security|zero.day/.test(key)) return "blue";
  if (key === "world") return "green";
  if (key === "policy") return "purple";
  if (key === "economy") return "gold";
  const colors = ["teal", "pink", "lime", "orange", "blue", "purple"];
  const index = [...key].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 0);
  return colors[index % colors.length];
}

function storyTag(tag) {
  const label = el("small", tag, "story-tag");
  label.dataset.color = topicColor(tag);
  return label;
}

function renderStorySkeleton() {
  const wrap = el("div", null, "story-body-loading");
  wrap.setAttribute("aria-hidden", "true");
  for (const cls of ["", "mid", "", "short", "mid"]) {
    wrap.append(el("div", null, "tf-skel-line" + (cls ? " " + cls : "")));
  }
  return wrap;
}

function readerShell(card, day) {
  const article = el("article", null, "story-reader");
  const back = link("\u2190 Back to stories", "#" + day, "btn");
  back.addEventListener("click", (e) => goToList(e, day));

  const photo = picture(card, "high");
  const figure = el("figure");
  figure.append(photo);

  const publisher = new URL(card.url).hostname.replace(/^www\./, "");
  const standfirst = el("p", card.teaser || "", "standfirst");
  const bodySlot = el("div", null, "story-body");

  const source = el("div", null, "story-source");
  const date = el("time", dateLabel(day));
  date.dateTime = day;
  const credit = el("small", null, "image-credit");
  source.append(link("Source article \u2197", card.url, "btn source-link"), date);

  // Optimistic, non-blocking star ratings
  const stars = el("div", null, "stars");
  const average = el("span");
  const ratingStatus = el("p", "", "rating-status");
  ratingStatus.setAttribute("role", "status");

  const savedMine = Number(loadMine()[card.id]) || 0;
  let own = savedMine;
  let sent = savedMine;
  let othersTotal = Math.max(0, (Number(card.total) || 0) - (savedMine > 0 ? 1 : 0));
  let othersSum = Math.max(0, (Number(card.average) || 0) * (Number(card.total) || 0) - savedMine);
  let sending = false;

  function paintRating() {
    const dispTotal = othersTotal + (own > 0 ? 1 : 0);
    const dispAvg = dispTotal ? (othersSum + own) / dispTotal : 0;
    card.total = dispTotal;
    card.average = dispAvg;
    average.textContent = dispTotal
      ? dispAvg.toFixed(1) + " / 5 (" + dispTotal + ")"
      : "No ratings yet";
    [...stars.children].forEach((button, index) => {
      button.textContent = index < own ? "\u2605" : "\u2606";
      button.setAttribute("aria-pressed", String(index < own));
    });
  }

  function applyServerScores(scores) {
    if (!scores) return;
    const sMine = Number(scores.mine) || 0;
    const sTotal = scores.total != null ? Number(scores.total) || 0 : othersTotal + (sMine > 0 ? 1 : 0);
    const sAvg = scores.average != null ? Number(scores.average) || 0 : 0;
    othersTotal = Math.max(0, sTotal - (sMine > 0 ? 1 : 0));
    othersSum = Math.max(0, sAvg * sTotal - sMine);
    if (!sending) {
      own = sMine;
      sent = sMine;
      saveMine(card.id, sMine);
    }
    paintRating();
  }

  async function flushRating() {
    sending = true;
    ratingStatus.textContent = "";
    ratingStatus.classList.remove("is-error");
    while (own !== sent) {
      const value = own;
      try {
        const ok = await withReader(null, async () => {
          const response = await api("engagement-api", {
            story: card.id,
            action: "rate",
            stars: value,
          });
          sent = value;
          saveMine(card.id, value);
          if (own === value) {
            const s = response.scores;
            const sMine = Number(s.mine) || 0;
            const sTotal = Number(s.total) || 0;
            const sAvg = Number(s.average) || 0;
            othersTotal = Math.max(0, sTotal - (sMine > 0 ? 1 : 0));
            othersSum = Math.max(0, sAvg * sTotal - sMine);
            paintRating();
          }
        });
        if (!ok) {
          own = sent;
          paintRating();
          break;
        }
      } catch {
        own = sent;
        paintRating();
        ratingStatus.textContent = "Rating not saved. Tap a star to retry.";
        ratingStatus.classList.add("is-error");
        toast("Rating not saved. Tap a star to retry.");
        break;
      }
    }
    sending = false;
  }

  for (let rating = 1; rating <= 5; rating++) {
    const button = el("button", "\u2606");
    button.type = "button";
    button.setAttribute("aria-label", "Rate " + rating + " out of 5");
    button.onclick = () => {
      own = own === rating ? 0 : rating;
      paintRating();
      if (!sending) flushRating();
    };
    stars.append(button);
  }
  paintRating();

  const ratingBox = el("div", null, "rating-box");
  ratingBox.append(stars, average, ratingStatus);
  ratingBox.addEventListener("pointerenter", warmTurnstile, { passive: true });
  ratingBox.addEventListener("touchstart", warmTurnstile, { passive: true });
  ratingBox.addEventListener("focusin", warmTurnstile, { passive: true });

  article.append(
    storyTag(card.topic),
    el("h2", card.title),
    link(publisher, card.url, "story-publisher"),
  );
  if (card.image) article.append(figure);
  if (card.teaser) article.append(standfirst);
  article.append(bodySlot, ratingBox, source);

  // Comments section (usable immediately)
  const thread = el("div", null, "discussion");
  const input = el("textarea");
  const list = el("div");
  input.placeholder = "Write a comment";
  input.setAttribute("aria-label", "Comment");
  input.maxLength = 400;
  let threadManaged = false;
  thread.append(
    el("h3", "Comments"),
    input,
    btn("Post comment", async () => {
      const body = input.value.trim();
      if (!body) return;
      const draft = el("p", body, "comment");
      input.value = "";
      list.prepend(draft);
      await withReader(() => {
        draft.remove();
        input.value = body;
      }, async () => {
        threadManaged = true;
        await discussion(
          thread,
          card.id,
          { action: "comment", body },
          applyServerScores,
        );
        thread.prepend(el("p", "Comment submitted for review."));
      });
    }),
    list,
  );

  function fillComments(notes) {
    if (threadManaged) return;
    list.replaceChildren();
    for (const note of notes) list.append(el("p", note.body, "comment"));
  }

  function fillBody(full) {
    if (full.caption) photo.alt = full.caption.replace(/^File:/, "");
    if (full.image && full.image !== card.image) {
      figure.hidden = false;
      photo.hidden = false;
      photo.classList.remove("is-loaded");
      photo.src = full.image;
      if (photo.complete && photo.naturalWidth > 0) photo.classList.add("is-loaded");
    }
    standfirst.hidden = !full.takeaway;

    const frag = document.createDocumentFragment();
    for (const paragraph of full.paragraphs || []) frag.append(el("p", paragraph));
    if (full.takeaway) frag.append(el("p", full.takeaway));
    if (full.benchmark?.length) frag.append(chart(full));
    for (const step of full.steps || []) {
      const details = el("details");
      details.append(el("summary", step.label), el("p", step.detail));
      frag.append(details);
    }
    const excerpts = full.quotes || (full.quote ? [full.quote] : []);
    for (const excerpt of excerpts) {
      const text = excerpt.trim().replace(/^[“"]|[”"]$/g, "");
      frag.append(el("blockquote", "\u201c" + text + "\u201d"));
    }
    bodySlot.replaceChildren(frag);

    const published = /^\d{4}-\d{2}-\d{2}$/.test(full.date || "") ? full.date : (full.day || day);
    date.textContent = dateLabel(published);
    date.dateTime = published;

    credit.replaceChildren();
    if (full.license?.startsWith("CC") && full.credit) {
      credit.append(link(full.artist, full.credit), " · " + full.license + " · Resized");
    }
    if (full.license?.startsWith("CC BY")) {
      const kind = full.license.includes("SA") ? "by-sa" : "by";
      credit.append(
        " · ",
        link(
          "License",
          "https://creativecommons.org/licenses/" + kind + "/" +
            full.license.split(" ").at(-1) + "/",
        ),
      );
    }
    if (credit.hasChildNodes() && !credit.parentNode) source.append(credit);

    if (Array.isArray(full.comments)) {
      fillComments(full.comments);
    }
  }

  function showBodyLoading() {
    bodySlot.replaceChildren(renderStorySkeleton());
  }

  function showBodyError(retry) {
    const box = el("div", null, "story-body-error");
    box.append(
      el("p", "Couldn\u2019t load the full article."),
      btn("Retry", retry),
      link("Read source \u2197", card.url, "btn"),
    );
    bodySlot.replaceChildren(box);
  }

  // Bottom navigation dock
  const dock = el("div", null, "story-dock");
  const order = storyOrder(feed.stories);
  const index = order.findIndex((item) => item.id === card.id);
  const previous = order[index - 1], next = order[index + 1];
  function move(item, label, arrow) {
    const control = item
      ? link(arrow, "#" + day + "/" + item.id, "btn")
      : el("button", arrow);
    control.setAttribute("aria-label", label);
    control.title = label;
    if (item) {
      control.addEventListener("click", (e) => openStoryNav(e, day, item.id, "replace"));
    } else {
      control.disabled = true;
    }
    return control;
  }
  const position = link((index + 1) + " / " + order.length, "#" + day, "btn story-position");
  position.setAttribute("aria-label", "All stories (" + (index + 1) + " of " + order.length + ")");
  position.title = "Back to all stories";
  position.addEventListener("click", (e) => goToList(e, day));

  dock.append(
    move(previous, "Previous story", "\u2190"),
    position,
    move(next, "Next story", "\u2192"),
  );

  return {
    back,
    article,
    thread,
    dock,
    fillBody,
    fillComments,
    commentsError() {
      if (!threadManaged) list.textContent = "Comments could not load.";
    },
    showBodyLoading,
    showBodyError,
    applyEngagement(data) {
      applyServerScores(data.scores);
      if (data.notes?.some((n) => n.mine) && !input.value && !threadManaged) {
        threadManaged = true;
        discussion(thread, card.id, {}, applyServerScores, data).catch(() => {});
      }
    },
  };
}

function openStory(id, day, token) {
  const card = feed.stories.find((s) => s.id === id);
  if (!card) {
    home(false);
    return;
  }
  currentMode = "reader";
  currentDay = day;
  const ui = readerShell(card, day);
  view.replaceChildren(ui.back, ui.article, ui.thread, ui.dock);

  const hasAuth = readerAuth()?.access?.length === 64;

  const loadFull = () => {
    const cached = stories.get(id);
    if (cached) {
      ui.fillBody(cached);
      // Always fetch live comments from Supabase (authenticated engagement call already includes them)
      if (!hasAuth) {
        getComments(id)
          .then((notes) => token === renderId && ui.fillComments(notes))
          .catch(() => token === renderId && ui.commentsError());
      }
      return;
    }
    ui.showBodyLoading();
    getStory(id)
      .then((full) => {
        if (token !== renderId) return;
        ui.fillBody(full);
        if (!hasAuth && !Array.isArray(full.comments)) {
          getComments(id)
            .then((notes) => token === renderId && ui.fillComments(notes))
            .catch(() => token === renderId && ui.commentsError());
        }
      })
      .catch(() => {
        if (token !== renderId) return;
        ui.showBodyError(() => {
          ui.showBodyLoading();
          loadFull();
        });
      });
  };
  loadFull();

  // Only call engagement-api for readers who already verified a session (never for anonymous views)
  if (hasAuth) {
    getEngagement(id)
      .then((data) => token === renderId && ui.applyEngagement(data))
      .catch(() => {});
  }
}

function refreshFeedInBackground(day) {
  getFeed(day).then((fresh) => {
    if (!fresh?.edition) return;
    const changed = feed?.edition?.day !== fresh.edition.day ||
      (feed.stories || []).map((s) => s.id).join(",") !==
        (fresh.stories || []).map((s) => s.id).join(",");
    feed = fresh;
    if (changed && currentMode === "home" && currentDay === fresh.edition.day) {
      const y = window.scrollY;
      home(false);
      requestAnimationFrame(() => window.scrollTo(0, y));
    }
  }).catch(() => {});
}

let lastRouteHash = null;
function onRouteEvent() {
  const key = location.hash || "#";
  if (key === lastRouteHash) return;
  route();
}
async function route() {
  lastRouteHash = location.hash || "#";
  const current = ++renderId;
  const [day, id] = location.hash.slice(1).split("/");
  mail.hidden = Boolean(id);
  $(".edition-line").hidden = Boolean(id);

  if (day === "opt-in" && /^[a-f0-9]{64}$/.test(id)) {
    window.scrollTo(0, 0);
    const panel = el("div", null, "opt-in");
    const status = el("p");
    const confirm = btn("Confirm subscription", async () => {
      try {
        await post("/functions/v1/newsletter-subscribe", { action: "optIn", token: id });
        history.replaceState(null, "", location.pathname);
        panel.replaceChildren(el("h2", "Subscription confirmed"), link("Read the feed", "/tech-feed/", "btn"));
      } catch (e) {
        status.textContent = e.message === "410" ? "This link has expired or was already used." : "Please try again.";
      }
    });
    status.setAttribute("role", "status");
    panel.append(confirm, status);
    view.replaceChildren(panel);
    view.removeAttribute("aria-busy");
    return;
  }
  if (["confirm", "unsubscribe"].includes(day) && /^[a-f0-9]{64}$/.test(id)) {
    window.scrollTo(0, 0);
    const box = el("div", null, "preferences"), cancel = link("Cancel", "/tech-feed/", "btn");
    view.replaceChildren(box);
    view.removeAttribute("aria-busy");
    const options = {};
    if (day === "confirm") {
      box.append(el("h2", "Manage preferences"));
      try {
        const choices = await post("/functions/v1/newsletter-subscribe", { action: "preferences", token: id });
        box.append(el("p", {
          active: "Your subscription is active.",
          pending: choices.canOptIn ? "Your subscription is awaiting confirmation." : "Your invitation expired. Sign up again for a new invitation.",
          stopped: "You\u2019re unsubscribed.",
        }[choices.state]));
        if (choices.state === "pending" && !choices.canOptIn) {
          box.append(link("Return to signup", "/tech-feed/", "btn"));
          return;
        }
        const tools = el("div", null, "pref-actions");
        const toggle = (value) => Object.values(options).forEach((input) => input.checked = value);
        tools.append(btn("Check all", () => toggle(true)), btn("Uncheck all", () => toggle(false)));
        box.append(tools);
        for (const [key, name] of [["news", "Daily news"], ["plugins", "Plugin launches"]]) {
          const label = el("label"), input = el("input");
          input.type = "checkbox";
          input.checked = choices[key];
          options[key] = input;
          label.append(input, name);
          box.append(label);
        }
      } catch {
        box.append(el("p", "This link expired or has already been used."), cancel);
        return;
      }
    }
    const note = el("p");
    box.append(note, btn(day === "confirm" ? "Save" : "Unsubscribe", async () => {
      const news = Number(!!options.news?.checked), plugins = Number(!!options.plugins?.checked);
      if (day === "confirm" && !news && !plugins) {
        note.textContent = "Select at least one update.";
        return;
      }
      await post("/functions/v1/newsletter-subscribe", { action: day, token: id, news, plugins });
      box.replaceChildren(el("p", day === "confirm" ? "Preferences saved." : "Unsubscribed."), link("Return to feed", "/tech-feed/"));
      history.replaceState(null, "", location.pathname);
    }), cancel);
    if (day === "confirm") {
      box.append(btn("Unsubscribe", async () => {
        await post("/functions/v1/newsletter-subscribe", { action: "stopPreferences", token: id });
        box.replaceChildren(el("p", "Unsubscribed from all emails."), link("Return to feed", "/tech-feed/"));
        history.replaceState(null, "", location.pathname);
      }));
    }
    return;
  }

  if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    failure();
    view.removeAttribute("aria-busy");
    return;
  }

  const returningToList = !id && currentMode === "reader";
  const hasMatchingFeed = feed?.edition && (!day || feed.edition.day === day);
  if (hasMatchingFeed) {
    const stamp = $("#edition-date");
    stamp.dateTime = feed.edition.day;
    stamp.textContent = dateLabel(feed.edition.day);
    $("#edition-current").hidden = true;
    view.removeAttribute("aria-busy");

    if (id && feed.stories.some((s) => s.id === id)) {
      window.scrollTo(0, 0);
      openStory(id, feed.edition.day, current);
    } else {
      if (!returningToList) window.scrollTo(0, 0);
      home(returningToList);
    }
    if (Date.now() - (feed.fetchedAt || 0) > FEED_STALE_MS) {
      refreshFeedInBackground(day);
    }
    return;
  }

  view.setAttribute("aria-busy", "true");
  window.scrollTo(0, 0);
  try {
    const result = await getFeed(day);
    if (current !== renderId) return;
    feed = result;
    if (!feed.edition) {
      view.replaceChildren(
        el("p", "No edition available for this date."),
        link("Latest edition", "/tech-feed/"),
      );
      return;
    }
    const stamp = $("#edition-date");
    stamp.dateTime = feed.edition.day;
    stamp.textContent = dateLabel(feed.edition.day);
    $("#edition-current").hidden = true;

    if (id && feed.stories.some((s) => s.id === id)) {
      openStory(id, feed.edition.day, current);
    } else {
      home(false);
    }
  } catch {
    if (current === renderId) failure();
  } finally {
    if (current === renderId) view.removeAttribute("aria-busy");
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector('.navbar a[href$="tech-feed/"]');
  nav?.classList.add("active");
  nav?.setAttribute("aria-current", "page");
});
window.addEventListener("hashchange", onRouteEvent);
window.addEventListener("popstate", onRouteEvent);
mountNewsletterForm($("#feed-newsletter"), { heading: "Email updates" }).catch(() => {});
route();
