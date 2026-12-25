const root = "https://rghlbcwfxgaewohaviaj.supabase.co";
const apikey = "sb_publishable_8J3Pq8bP5xKV2obBFF10kQ_Ush5ayhW";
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
function btn(label, run) {
  const n = el("button", label);
  n.type = "button";
  n.onclick = async () => {
    n.disabled = true;
    try {
      await run(n);
    } catch {
      alert("Could not complete that action. Please try again.");
    } finally {
      n.disabled = false;
    }
  };
  return n;
}
const read = (key, fallback) =>
  JSON.parse(
    (key === "auth" ? sessionStorage : localStorage).getItem("tf." + key) ||
      "null",
  ) ?? fallback;
const store = (key, data) =>
  (key === "auth" ? sessionStorage : localStorage).setItem(
    "tf." + key,
    JSON.stringify(data),
  );
let auth = read("auth"), config, feed, renderId = 0, turnstileLoading;
async function post(path, body, token) {
  const headers = { apikey, "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const r = await fetch(root + path, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
async function login(body, refresh = false) {
  const s = await post(
    "/auth/v1/" + (refresh ? "token?grant_type=refresh_token" : "signup"),
    body,
  );
  if (!s.access_token) throw Error();
  auth = {
    access: s.access_token,
    refresh: s.refresh_token,
    until: Date.now() + s.expires_in * 1000,
  };
  store("auth", auth);
}
async function api(service, body) {
  if (auth.until < Date.now() + 60000) {
    await login({ refresh_token: auth.refresh }, true);
  }
  return post("/functions/v1/" + service, body, auth.access);
}
const subscribe = (b) => post("/functions/v1/newsletter-subscribe", b);
const content = (b) => post("/functions/v1/content-api", b);
function widget(box, action, callback) {
  return window.turnstile.render(box, {
    sitekey: config.siteKey,
    action,
    callback,
    theme: "dark",
  });
}
function loadTurnstile() {
  turnstileLoading ??= new Promise((resolve, reject) => {
    const script = el("script");
    script.onload = resolve;
    script.onerror = reject;
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    document.head.append(script);
  }).catch((error) => {
    turnstileLoading = undefined;
    throw error;
  });
  return turnstileLoading;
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
function picture(x) {
  const img = el("img");
  img.src = x.image;
  img.alt = "";
  img.loading = "lazy";
  img.onerror = () => {
    img.hidden = true;
  };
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
function storyOrder(stories) {
  const priority = (story) =>
    story.frontier && !story.breaking ? 0 : story.breaking ? 1 : 2;
  return [...stories].sort((a, b) => priority(a) - priority(b));
}

function home() {
  const { edition, stories } = feed;
  view.replaceChildren();
  const groups = [
    [
      "Breaking Frontier AI & Major Incidents",
      stories.filter((s) => s.frontier && !s.breaking),
      "frontier",
    ],
    ["Breaking News", stories.filter((s) => s.breaking), "breaking"],
    [
      "Technology",
      stories.filter((s) => !s.breaking && !s.frontier),
      "technology",
    ],
  ];
  const visual = el("div", null, "topic-visual");
  visual.append(el("h2", edition.visual?.title || "Explore by topic"));
  const chart = el("div", null, "topic-chart");
  const sections = [];
  let selected = "";
  const counts = new Map();
  for (const story of stories) {
    counts.set(story.topic, (counts.get(story.topic) || 0) + 1);
  }
  for (const [topic, count] of [...counts].sort((a, b) => b[1] - a[1])) {
    const button = btn(topic + " · " + count, () => {
      selected = selected === topic ? "" : topic;
      for (const control of chart.children) {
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
    const bar = el("progress");
    bar.max = Math.max(...counts.values());
    bar.value = count;
    button.append(bar);
    button.dataset.topic = topic;
    button.setAttribute("aria-pressed", "false");
    chart.append(button);
  }
  visual.append(chart);
  for (const [name, items, style] of groups) {
    if (!items.length) continue;
    const section = el("section", null, "news-section " + style);
    const grid = el("div", null, "news-grid");
    section.append(el("h2", name), grid);
    for (const story of items) {
      const card = el("div", null, "news-card");
      card.dataset.topic = story.topic;
      const open = link("", "#" + edition.day + "/" + story.id, "story-open");
      const image = picture(story);
      image.loading = "eager";
      const copy = el("div", null, "news-card-copy");
      for (const tag of new Set(story.tags || [story.topic])) {
        copy.append(el("small", tag));
      }
      copy.append(el("h3", story.title), el("p", story.teaser));
      open.append(image, copy);
      card.append(open, link("Full article ↗", story.url, "original"));
      grid.append(card);
    }
    sections.push(section);
    view.append(section);
  }
  const more = el("details", null, "more-stories");
  const list = el("div", null, "archive-list");
  more.append(el("summary", "More stories"), list);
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
  view.append(visual, more);
}

async function withReader(panel, action) {
  if (auth) {
    try {
      await action();
      return;
    } catch (error) {
      if (!["400", "401", "403"].includes(error.message)) throw error;
      auth = null;
      store("auth", null);
    }
  }
  config ??= await subscribe({ action: "config" });
  panel.hidden = false;
  if (!config.siteKey) {
    panel.replaceChildren(
      el("p", "Ratings and comments open when reader verification is enabled."),
    );
    return;
  }
  await loadTurnstile();
  panel.replaceChildren(el("p", "Verify to continue."));
  widget(panel, "reader", async (token) => {
    try {
      await login({ gotrue_meta_security: { captcha_token: token } });
      panel.replaceChildren();
      panel.hidden = true;
      await action();
    } catch {
      panel.replaceChildren(
        el("p", "Could not verify your session. Try again."),
      );
    }
  });
}

async function discussion(box, story, payload = {}, onScores = () => {}) {
  const update = (body) => discussion(box, story, body, onScores);
  const { scores, notes } = await api("engagement-api", { story, ...payload });
  onScores(scores);
  box.hidden = false;
  const field = el("textarea");
  field.maxLength = 400;
  field.placeholder = "Write a comment";
  field.setAttribute("aria-label", "Comment");
  const actions = el("div", null, "tools");
  actions.append(btn("Post comment", async () => {
    if (!field.value.trim()) return;
    await update({ action: "comment", body: field.value });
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

function reader(story) {
  const article = el("article", null, "story-reader");
  const photo = picture(story);
  photo.alt = story.caption.replace(/^File:/, "");
  photo.loading = "eager";
  const figure = el("figure"), credit = el("figcaption");
  credit.append(
    link(story.artist, story.credit),
    " · " + story.license + " · Resized",
  );
  if (story.license.startsWith("CC BY")) {
    const kind = story.license.includes("SA") ? "by-sa" : "by";
    credit.append(
      " · ",
      link(
        "License",
        "https://creativecommons.org/licenses/" + kind + "/" +
          story.license.split(" ").at(-1) + "/",
      ),
    );
  }
  figure.append(photo, credit);
  article.append(el("small", story.topic), el("h2", story.title), figure);
  for (const paragraph of story.paragraphs) article.append(el("p", paragraph));
  if (story.benchmark?.length) article.append(chart(story));
  for (const step of story.steps || []) {
    const details = el("details");
    details.append(el("summary", step.label), el("p", step.detail));
    article.append(details);
  }
  article.append(link("Source", story.url, "source-link"));

  const dock = el("div", null, "story-dock"), stars = el("div", null, "stars");
  const pending = el("div", null, "reader-panel"),
    thread = el("div", null, "discussion");
  pending.hidden = true;
  pending.setAttribute("role", "status");
  thread.hidden = true;
  const state = el("span");
  state.setAttribute("role", "status");
  let liked = false;
  const like = btn("♡ Like", () =>
    withReader(pending, async () => {
      const response = await api("engagement-api", {
        story: story.id,
        action: "like",
        value: liked ? 0 : 1,
      });
      showScores(response.scores);
    }));
  let own = 0;
  function showScores(scores) {
    liked = !!scores.liked;
    like.textContent = liked ? "♥ Liked" : "♡ Like";
    like.setAttribute("aria-pressed", String(liked));
    own = Number(scores.mine) || 0;
    state.textContent = scores.average
      ? scores.average + "/5 (" + scores.total + ")"
      : "";
    [...stars.children].forEach((button, index) => {
      button.textContent = index < own ? "★" : "☆";
      button.setAttribute("aria-pressed", String(index < own));
    });
  }
  for (let rating = 1; rating <= 5; rating++) {
    const button = btn("☆", () =>
      withReader(pending, async () => {
        const response = await api("engagement-api", {
          story: story.id,
          action: "rate",
          stars: rating === own ? 0 : rating,
        });
        showScores(response.scores);
      }));
    button.setAttribute("aria-label", "Rate " + rating + " out of 5");
    stars.append(button);
  }
  showScores({});
  if (auth) {
    api("engagement-api", { story: story.id }).then((data) =>
      showScores(data.scores)
    ).catch(() => {});
  }
  const order = storyOrder(feed.stories),
    index = order.findIndex((item) => item.id === story.id);
  const href = (item) => "#" + story.day + "/" + item.id;
  const previous = order[index - 1], next = order[index + 1];
  const comments = btn("Comments", async () => {
    thread.hidden = false;
    const notes = await content({ comments: story.id });
    thread.replaceChildren(el("h3", "Comments"));
    for (const note of notes) thread.append(el("p", note.body, "comment"));
    if (!notes.length) thread.append(el("p", "No comments yet."));
    thread.append(
      btn(
        "Write a comment",
        () =>
          withReader(
            pending,
            () => discussion(thread, story.id, {}, showScores),
          ),
      ),
    );
    thread.scrollIntoView({ block: "start" });
  });
  article.append(
    link(
      "Email feedback",
      "mailto:feedback@twikiastudios.com?subject=" +
        encodeURIComponent(story.title),
      "source-link",
    ),
  );
  const movement = el("div", null, "story-movement");
  movement.append(
    previous ? link("← Previous", href(previous), "btn") : el("span"),
    comments,
    next ? link("Next →", href(next), "btn") : el("span"),
  );
  const ratingRow = el("div", null, "rating-row");
  ratingRow.append(like, stars, state);
  dock.append(ratingRow, movement, pending);
  view.replaceChildren(article, thread, dock);
}

async function route() {
  const current = ++renderId;
  const [day, id] = location.hash.slice(1).split("/");
  mail.hidden = !!id;
  window.scrollTo(0, 0);
  if (["confirm", "unsubscribe"].includes(day) && /^[a-f0-9]{64}$/.test(id)) {
    view.replaceChildren(
      btn(
        day === "confirm" ? "Confirm subscription" : "Unsubscribe",
        async () => {
          await subscribe({ action: day, token: id });
          view.replaceChildren(
            el(
              "p",
              day === "confirm" ? "Subscription confirmed." : "Unsubscribed.",
            ),
            link("Return to feed", "/tech-feed/"),
          );
          history.replaceState(null, "", location.pathname);
        },
      ),
    );
    return;
  }

  try {
    if (day && !/^\d{4}-\d{2}-\d{2}$/.test(day)) throw Error();
    const reusable = day && feed?.edition?.day === day &&
      feed.expires > Date.now();
    const result = reusable ? feed : await content(day ? { day } : {});
    if (!reusable) result.expires = Date.now() + 480000;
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
    $("#edition-current").hidden = !day;

    if (id && feed.stories.some((s) => s.id === id)) {
      const x = await content({ story: id });
      if (current === renderId) reader(x);
    } else home();
  } catch {
    failure();
  }
}
async function setupMail() {
  config ??= await subscribe({ action: "config" });
  const form = el("form"), choices = el("fieldset"), box = el("div");
  const email = el("input"), status = el("p");
  Object.assign(email,{type:"email",placeholder:"Email address",autocomplete:"email",required:true,maxLength:254});
  email.setAttribute("aria-label", "Email address");
  status.setAttribute("role", "status");
  choices.append(el("legend", "Email updates"));
  function choice(label) {
    const line = el("label"), input = el("input");
    input.type = "checkbox";
    line.append(input, label);
    choices.append(line);
    return input;
  }
  const news = choice("Daily news"), plugins = choice("Plugin launches");
  const submit = el("button", "Subscribe");
  submit.disabled = true;
  form.append(choices, email, box, submit, status);
  mail.replaceChildren(form);
  if (!config.mail) {
    email.disabled = choices.disabled = true;
    status.textContent = "Email signup is coming soon.";
    return;
  }
  form.onsubmit = event => event.preventDefault();
  await loadTurnstile();
  let captcha;
  const widgetId = window.turnstile.render(box, {
    sitekey: config.siteKey, theme: "dark", size: "flexible", action: "subscribe",
    callback(token) { captcha = token; submit.disabled = false; },
    "expired-callback"() { captcha = null; submit.disabled = true; },
  });
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (!news.checked && !plugins.checked) {
      status.textContent = "Choose at least one update.";
      return;
    }
    if (!captcha || submit.disabled) return;
    submit.disabled = true;
    try {
      await subscribe({ email: email.value, captcha, news: Number(news.checked), plugins: Number(plugins.checked) });
      mail.replaceChildren(el("p", "Check your inbox to confirm your choices within 24 hours."));
    } catch {
      status.textContent = "Could not request confirmation. Please retry.";
      captcha = null;
      window.turnstile.reset(widgetId);
    }
  };
}
window.addEventListener("hashchange", route);
route();
setupMail().catch(() => {});
