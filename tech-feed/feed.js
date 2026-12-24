const root = "https://rghlbcwfxgaewohaviaj.supabase.co";
const apikey = "sb_publishable_8J3Pq8bP5xKV2obBFF10kQ_Ush5ayhW";
const $ = (s) => document.querySelector(s);
const view = $("#view"), archive = $("#archive"), mail = $("#mail");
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
let auth = read("auth"), config, feed, renderId = 0, filter = "All", query = "";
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
const content = (b) => api("content-api", b);
function widget(box, action, callback) {
  return window.turnstile.render(box, {
    sitekey: config.siteKey,
    action,
    callback,
    theme: "dark",
  });
}
function gate() {
  archive.replaceChildren();
  const box = el("div", null, "panel gate"), intro = el("div"), list = el("ol");
  intro.append(
    el("small", "Daily targets"),
    el(
      "h2",
      config.siteKey ? "Open the daily edition" : "Reader access is on hold",
    ),
    el(
      "p",
      config.siteKey
        ? "Complete the security check to read and save stories without an account."
        : "The feed and its archive will open once reader verification is available.",
    ),
  );
  for (const [label, num] of [["Technology", "15"], ["Breaking news", "05"]]) {
    const li = el("li", label);
    li.append(el("strong", num));
    list.append(li);
  }
  box.append(intro, list);
  view.replaceChildren(box);
  if (config.siteKey) {
    const captcha = el("div");
    intro.append(captcha);
    widget(captcha, "reader", async (token) => {
      try {
        await login({ gotrue_meta_security: { captcha_token: token } });
        route();
      } catch {
        failure();
      }
    });
  }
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
const saved = read("saved", {}),
  seen = read("seen", {}),
  questions = read("questions", []);
function dateLabel(day) {
  return new Date(day + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
function navigation(day) {
  const select = el("select"), label = el("label", "Edition  ");
  select.setAttribute("aria-label", "Edition archive");
  const dates = new Set();
  function add(rows) {
    for (const x of rows) {
      if (!dates.has(x.day)) {
        dates.add(x.day);
        select.add(new Option(dateLabel(x.day), x.day));
      }
    }
    if (rows.length === 90) select.add(new Option("Older editions…", "more"));
  }
  add(feed.dates);
  if (!dates.has(day)) select.add(new Option(dateLabel(day), day));
  select.value = day;
  select.onchange = async () => {
    if (select.value === "more") {
      try {
        const rows = await content({ before: [...dates].at(-1) });
        select.remove(select.length - 1);
        add(rows);
        select.value = day;
      } catch {
        failure();
      }
    } else {
      filter = "All";
      query = "";
      location.hash = select.value;
    }
  };
  label.append(select);
  archive.replaceChildren(label, link("Latest", "/tech-feed/", "btn"));
  archive.className = "tools";
}
function labels(x) {
  return [
    x.topic,
    x.spotlight ? "Spotlight" : "",
    x.catchup ? "Catch-up" : "",
    seen[x.id] ? "Read" : "",
    saved[x.id] ? "Saved" : "",
  ].filter(Boolean).join(" · ");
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
function bookmark(x) {
  return btn(saved[x.id] ? "Saved ✓" : "Save story", (n) => {
    if (saved[x.id]) delete saved[x.id];
    else saved[x.id] = { day: feed.edition.day, title: x.title };
    store("saved", saved);
    n.textContent = saved[x.id] ? "Saved ✓" : "Save story";
  });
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
  box.append(link("View evidence", "#" + feed.edition.day + "/" + x.id));
  return box;
}
function home() {
  const { edition: e, stories } = feed;
  const controls = el("div", null, "tools"), results = el("div");
  const search = el("input");
  search.type = "search";
  search.placeholder = "Search this edition";
  search.value = query;
  search.setAttribute("aria-label", search.placeholder);
  search.oninput = () => {
    query = search.value;
    draw();
  };
  const topic = el("select");
  topic.setAttribute("aria-label", "Filter by topic");
  for (
    const t of new Set([
      "All",
      "Breaking",
      "Technology",
      "Catch-up",
      "Spotlight",
      ...stories.map((x) => x.topic),
    ])
  ) topic.add(new Option(t, t));
  topic.value = filter;
  if (!topic.value) topic.value = filter = "All";
  topic.onchange = () => {
    filter = topic.value;
    draw();
  };
  controls.append(
    search,
    topic,
    btn("Saved (" + Object.keys(saved).length + ")", () => {
      const box = el("div", null, "panel");
      box.append(el("h2", "Saved stories"), btn("Back to edition", home));
      for (const [id, x] of Object.entries(saved)) {
        const p = el("p");
        p.append(link(x.day + " · " + x.title, "#" + x.day + "/" + id));
        box.append(p);
      }
      box.append(el("h3", "Question queue"));
      for (const q of questions) box.append(el("p", q));
      if (questions.length) {
        box.append(btn("Clear queue", () => {
          questions.length = 0;
          store("questions", questions);
          home();
        }));
      }
      view.replaceChildren(box);
    }),
  );
  const stamp = el(
    "p",
    "Published " + new Date(e.published).toLocaleString(),
    "meta",
  );
  if (
    e.day <
      new Date().toLocaleDateString("sv-SE", { timeZone: "America/New_York" })
  ) stamp.append(" · Archive edition");
  view.replaceChildren(stamp, el("p", e.digest), controls, results);
  function draw() {
    results.replaceChildren();
    const matches = stories.filter((x) =>
      (filter === "All" || filter === x.topic ||
        filter === "Breaking" && x.breaking ||
        filter === "Technology" && !x.breaking ||
        filter === "Spotlight" && x.spotlight ||
        filter === "Catch-up" && x.catchup) &&
      [x.topic, x.title, x.teaser].join(" ").toLowerCase().includes(
        query.trim().toLowerCase(),
      )
    );
    if (!matches.length) {
      results.append(el("p", "No stories match these filters."));
    }
    function group(label, items, style) {
      if (!items.length) return;
      const grid = el("div", null, style);
      results.append(el("h2", label), grid);
      for (const x of items) {
        const a = link("", "#" + e.day + "/" + x.id, style ? "card" : "wire"),
          copy = el("div");
        copy.append(el("small", labels(x)), el("h3", x.title));
        if (style) copy.append(el("p", x.teaser));
        a.append(picture(x), copy);
        grid.append(a);
      }
    }
    group("Breaking news", matches.filter((x) => x.breaking), "grid lead");
    for (const x of matches) if (x.benchmark?.length) results.append(chart(x));
    const tech = matches.filter((x) => !x.breaking);
    group("Top technology", tech.slice(0, 6), "grid");
    group("Extended wire", tech.slice(6), "");
  }
  draw();
}
async function discussion(box, story, payload = {}) {
  const update = (body) => discussion(box, story, body);
  const { scores, notes } = await api("engagement-api", { story, ...payload });
  const controls = el("div", null, "tools");
  box.replaceChildren(
    el("h3", "Reader ratings"),
    el(
      "p",
      scores.average
        ? scores.average + " / 5 · " + scores.total + " ratings"
        : "No ratings yet",
    ),
    controls,
  );
  for (let i = 1; i <= 5; i++) {
    const n = btn(i <= scores.mine ? "★" : "☆", async () => {
      const before = controls.cloneNode(true);
      Array.from(controls.children).slice(0, 5).forEach((b, j) =>
        b.textContent = j < i ? "★" : "☆"
      );
      try {
        await update({ action: "rate", stars: i });
      } catch (e) {
        Array.from(controls.children).forEach((b, j) =>
          b.textContent = before.children[j].textContent
        );
        throw e;
      }
    });
    n.setAttribute("aria-label", i + " stars");
    controls.append(n);
  }
  if (scores.mine) {
    controls.append(
      btn("Remove rating", () => update({ action: "rate", stars: 0 })),
    );
  }
  const field = el("textarea");
  field.maxLength = 1200;
  field.placeholder = "Write a comment or private editorial note";
  field.setAttribute("aria-label", field.placeholder);
  const actions = el("div", null, "tools");
  for (
    const [action, label] of [["comment", "Post for review"], [
      "feedback",
      "Send privately",
    ]]
  ) {
    actions.append(btn(label, async () => {
      if (!field.value.trim()) return;
      await update({ action, body: field.value });
      box.prepend(el(
        "p",
        action === "feedback"
          ? "Private feedback received."
          : "Comment submitted for review.",
      ));
    }));
  }
  box.append(el("h3", "Discussion"), field, actions);
  for (const note of notes) {
    box.append(
      el("small", (note.mine ? "You · " : "") + note.state),
      el("p", note.body),
    );
    if (note.mine) {
      box.append(
        btn("Edit", async () => {
          const body = prompt("Edit comment", note.body);
          if (body?.trim()) {
            await update({ action: "edit", note: note.id, body });
          }
        }),
        btn("Delete", () => update({ action: "delete", note: note.id })),
      );
    }
  }
  if (notes.length === 30) {
    box.append(
      btn("Older comments", () => update({ before: notes.at(-1).created })),
    );
  }
  if (payload.before) box.append(btn("Newest comments", () => update({})));
}
function reader(x) {
  seen[x.id] = true;
  store("seen", seen);
  const layout = el("div", null, "reader"),
    article = el("article"),
    aside = el("aside"),
    buttons = el("div", null, "tools");
  const day = "#" + x.day;
  buttons.append(
    link("← Edition", day, "btn"),
    bookmark(x),
    btn("Copy link", () => navigator.clipboard.writeText(location.href)),
  );
  const photo = picture(x);
  photo.alt = x.caption.replace(/^File:/, "");
  const credit = el("figcaption");
  credit.append(
    "Illustration · " + photo.alt.replace(/\.jpe?g$/i, "") + " · ",
    link(x.artist, x.credit),
    " · " + x.license + " · Resized to WebP",
  );
  if (x.license.startsWith("CC BY")) {
    credit.append(
      " · ",
      link(
        "License",
        "https://creativecommons.org/licenses/" +
          (x.license.includes("SA") ? "by-sa" : "by") + "/" +
          x.license.split(" ").at(-1) + "/",
      ),
    );
  }
  article.append(el("small", labels(x)), el("h2", x.title), photo, credit);
  for (const p of x.paragraphs) article.append(el("p", p));
  if (x.steps.length) article.append(el("h3", "How it works"));
  x.steps.forEach((s, i) => {
    const step = el("details");
    step.append(el("summary", (i + 1) + " · " + s.label), el("p", s.detail));
    article.append(step);
  });
  if (x.benchmark.length) article.append(chart(x));
  article.append(
    link("Source · " + new URL(x.url).hostname + " · " + x.date, x.url),
    el(
      "p",
      "AI-assisted reporting. Check the original source for updates.",
      "meta",
    ),
  );
  if (x.questions.length) article.append(el("h3", "Further questions"));
  for (const q of x.questions) {
    article.append(
      el("p", q),
      btn("Copy", () => navigator.clipboard.writeText(q)),
      btn("Queue", (n) => {
        if (!questions.includes(q)) questions.push(q);
        store("questions", questions);
        n.textContent = "Queued";
      }),
    );
  }
  const thread = el("div"), move = el("div", null, "tools");
  const i = feed.stories.findIndex((s) => s.id === x.id);
  if (i > 0) {
    move.append(link("← Previous", day + "/" + feed.stories[i - 1].id, "btn"));
  }
  if (i < feed.stories.length - 1) {
    move.append(link("Next →", day + "/" + feed.stories[i + 1].id, "btn"));
  }
  article.append(move, thread);
  aside.append(el("small", "In this edition"));
  for (const s of feed.stories) {
    aside.append(
      link(
        (seen[s.id] ? "✓ " : "") + s.title,
        day + "/" + s.id,
        s.id === x.id ? "accent" : "",
      ),
    );
  }
  layout.append(article, aside);
  view.replaceChildren(buttons, layout);
  discussion(thread, x.id).catch(() =>
    thread.append(el("p", "Discussion unavailable."))
  );
}
async function route() {
  const current = ++renderId;
  const [day, id] = location.hash.slice(1).split("/");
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
  if (!auth) return gate();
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
    navigation(feed.edition.day);
    if (id && feed.stories.some((s) => s.id === id)) {
      const x = await content({ story: id });
      if (current === renderId) reader(x);
    } else home();
  } catch (e) {
    if (e.message === "401" || e.message === "400") {
      auth = null;
      store("auth", null);
      gate();
    } else failure();
  }
}
async function start() {
  config = await subscribe({ action: "config" });
  if (config.siteKey) {
    await new Promise((resolve, reject) => {
      const script = el("script");
      script.onload = resolve;
      script.onerror = reject;
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      document.head.append(script);
    });
  }
  if (config.mail) {
    const email = el("input"), box = el("div");
    email.type = "email";
    email.placeholder = "Email address";
    email.required = true;
    let captcha;
    mail.className = "panel";
    mail.append(
      el("h3", "Daily email"),
      el("p", "Receive each new edition after confirming your address."),
      email,
      box,
      btn("Subscribe", async () => {
        if (!email.reportValidity() || !captcha) return;
        await subscribe({ email: email.value, captcha });
        mail.replaceChildren(
          el("p", "Check your inbox for a confirmation link."),
        );
      }),
    );
    widget(box, "subscribe", (token) => captcha = token);
  }
  window.addEventListener("hashchange", route);
  await route();
}
start().catch(failure);
