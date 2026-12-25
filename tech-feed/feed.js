import {
  loadTurnstile,
  mountNewsletterForm,
  postNewsletterJson as post,
  subscribeNewsletter as subscribe,
} from "/src/js/newsletter.js?v=15";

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
const readerKey = "tf.auth";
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
let config, feed, renderId = 0;
async function api(service, body) {
  return post("/functions/v1/" + service, body, readerAuth()?.access);
}
const content = (b) => post("/functions/v1/content-api", b);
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
  if (x.image) img.src = x.image;
  else img.hidden = true;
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
    const dot = el("span", null, "topic-dot");
    dot.setAttribute("aria-hidden", "true");
    dot.dataset.color = topicColor(topic);
    button.prepend(dot);
    button.dataset.topic = topic;
    button.setAttribute("aria-pressed", "false");
    chart.append(button);
  }
  visual.append(chart);
  view.append(visual);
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
        copy.append(storyTag(tag));
      }
      copy.append(el("h3", story.title), el("p", story.teaser));
      open.append(image, copy);
      if(Number(story.total))copy.append(el("small","\u2605 "+Number(story.average).toFixed(1),"score"));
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
}

async function withReader(panel, action) {
  const identity = readerAuth();
  if (identity?.access?.length === 64) {
    try {
      await action();
      return;
    } catch (e) {
      if(e.message!=="401"){panel?.();throw e;}
      if (readerAuth()?.access === identity.access) {
        localStorage.removeItem(readerKey);
        sessionStorage.removeItem(readerKey);
      }
    }
  }
  const dialog = el("dialog", null, "reader-panel");
  const box = el("div"), message = el("p", "Verify to continue");
  dialog.append(message, box, btn("Cancel", () => dialog.close()));
  view.append(dialog);
  dialog.showModal();
  let instance;
  let synced=false;
  dialog.onclose = () => {
    if(!synced)panel?.();
    if (instance !== undefined) window.turnstile.remove(instance);
    dialog.remove();
  };
  try {
    config ??= await subscribe({ action: "config" });
    await loadTurnstile();
    if (!dialog.open) return;
    instance = window.turnstile.render(box, {
      sitekey: config.siteKey,
      action: "reader",
      theme: "dark",
      size: "flexible",
      "error-callback": () => {
        message.textContent = "Verification unavailable. Please retry.";
      },
      callback: async (captcha) => {
        if (!dialog.open) return;
        try {
          const result = await post("/functions/v1/engagement-api", {
            action: "session",
            captcha,
          });
          if (!dialog.open) return;
          const identity = JSON.stringify({ access: result.access });
          localStorage.setItem(readerKey, identity);
          sessionStorage.removeItem(readerKey);
          await action();
          synced=true;
          dialog.close();
        } catch (e) {
          message.textContent = e.message === "429"
            ? "Please wait a minute before trying again."
            : "Could not save. Please retry.";
        }
      },
    });
  } catch {
    message.textContent = "Verification could not load.";
  }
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
    const body=field.value;
    const draft=el("p",body,"comment");
    field.value="";
    box.prepend(draft);
    try{await update({action:"comment",body});}catch(e){draft.remove();field.value=body;throw e;}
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

function reader(story) {
  const article = el("article", null, "story-reader");
  const back = link("\u2190 Back to stories", "#" + story.day, "btn");
  const photo = picture(story);
  photo.alt = story.caption.replace(/^File:/, "");
  photo.loading = "eager";
  const figure = el("figure"), credit = el("small", null, "image-credit");
  if (story.license?.startsWith("CC") && story.credit) {
    credit.append(link(story.artist, story.credit), " · " + story.license + " · Resized");
  }
  if (story.license?.startsWith("CC BY")) {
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
  figure.append(photo);
  const publisher = new URL(story.url).hostname.replace(/^www\./, "");
  article.append(
    storyTag(story.topic),
    el("h2", story.title),
    link(publisher, story.url, "story-publisher"),
  );
  if (story.image) article.append(figure);
  if (story.takeaway) article.append(el("p", story.teaser, "standfirst"));
  for (const paragraph of story.paragraphs) article.append(el("p", paragraph));
  if(story.takeaway)article.append(el("p",story.takeaway));
  if (story.benchmark?.length) article.append(chart(story));
  for (const step of story.steps || []) {
    const details = el("details");
    details.append(el("summary", step.label), el("p", step.detail));
    article.append(details);
  }
  const excerpts = story.quotes || (story.quote ? [story.quote] : []);
  for (const excerpt of excerpts) {
    const text = excerpt.trim().replace(/^[“"]|[”"]$/g, "");
    article.append(el("blockquote", "\u201c" + text + "\u201d"));
  }
  const source = el("div", null, "story-source");
  const published = /^\d{4}-\d{2}-\d{2}$/.test(story.date || "") ? story.date : story.day;
  const date = el("time", dateLabel(published));
  date.dateTime = published;
  source.append(link("Source article \u2197", story.url, "btn source-link"), date);
  if (credit.hasChildNodes()) source.append(credit);
  article.append(source);

  const dock = el("div", null, "story-dock"), stars = el("div", null, "stars");
  const pending = null, thread = el("div", null, "discussion");
  const average=el("span"), card=feed.stories.find(x=>x.id===story.id);
  let own=0,busy=false;
  function showScores(scores){
    own=Number(scores.mine)||0;
    if(scores.total!=null){
      card.average=scores.average;
      card.total=scores.total;
    }
    average.textContent=Number(card.total)?Number(card.average).toFixed(1)+" / 5 ("+card.total+")":"No ratings yet";
    [...stars.children].forEach((button,index)=>{
      button.textContent=index<own?"\u2605":"\u2606";
      button.setAttribute("aria-pressed",String(index<own));
    });
  }
  for(let rating=1;rating<=5;rating++){
    const button=btn("\u2606",async()=>{
      if(busy)return;
      busy=true;
      const prior=own,value=own===rating?0:rating;
      showScores({mine:value});
      await withReader(()=>{busy=false;showScores({mine:prior})},async()=>{
        const response=await api("engagement-api",{story:story.id,action:"rate",stars:value});
        showScores(response.scores);
        busy=false;
      });
    });
    button.setAttribute("aria-label","Rate "+rating+" out of 5");
    stars.append(button);
  }
  showScores({});
  if(readerAuth()?.access)api("engagement-api",{story:story.id}).then(data=>{if(!busy)showScores(data.scores)}).catch(()=>{});
  const order = storyOrder(feed.stories),
    index = order.findIndex((item) => item.id === story.id);
  const href = (item) => "#" + story.day + "/" + item.id;
  const previous = order[index - 1], next = order[index + 1];
  thread.append(el("h3", "Comments"));
  const input = el("textarea"), list = el("div");
  input.placeholder = "Write a comment";
  input.setAttribute("aria-label", "Comment");
  input.maxLength = 400;
  thread.append(
    input,
    btn("Post comment", async () => {
      const body = input.value.trim();
      if (!body) return;
      const draft=el("p",body,"comment");
      input.value="";
      list.prepend(draft);
      await withReader(()=>{draft.remove();input.value=body;}, async () => {
        await discussion(
          thread,
          story.id,
          { action: "comment", body },
          showScores,
        );
        thread.prepend(el("p", "Comment submitted for review."));
      });
    }),
    list,
  );
  content({ comments: story.id }).then((notes) => {
    for (const note of notes) list.append(el("p", note.body, "comment"));
  }).catch(() => {
    list.textContent = "Comments could not load.";
  });
  if (readerAuth()?.access) {
    api("engagement-api", { story: story.id }).then(({ notes }) => {
      if (notes.some((note) => note.mine) && !input.value) {
        discussion(thread, story.id, {}, showScores).catch(() => {});
      }
    }).catch(() => {});
  }
  const ratingBox=el("div",null,"rating-box");
  ratingBox.append(stars,average);
  article.append(ratingBox);
  function move(item, label, arrow) {
    const control = item ? link(arrow, href(item), "btn") : el("button", arrow);
    control.setAttribute("aria-label", label);
    control.title = label;
    if (!item) control.disabled = true;
    return control;
  }
  dock.append(
    move(previous, "Previous story", "\u2190"),
    el("span", (index + 1) + " / " + order.length, "story-position"),
    move(next, "Next story", "\u2192"),
  );
  view.replaceChildren(back, article, thread, dock);
}

async function route() {
  const current = ++renderId;
  const [day, id] = location.hash.slice(1).split("/");
  mail.hidden = Boolean(id);
  view.setAttribute("aria-busy", "true");
  $(".edition-line").hidden = Boolean(id);
  window.scrollTo(0, 0);
  if(day==="opt-in" && /^[a-f0-9]{64}$/.test(id)){
    const panel=el("div",null,"opt-in");
    const status=el("p");
    const confirm=btn("Confirm subscription",async()=>{
      try{
        await subscribe({action:"optIn",token:id});
        history.replaceState(null,"",location.pathname);
        panel.replaceChildren(el("h2","Subscription confirmed"),link("Read the feed","/tech-feed/","btn"));
      }catch(e){
        status.textContent=e.message==="410"?"This link has expired or was already used.":"Please try again.";
      }
    });
    status.setAttribute("role","status");
    panel.append(confirm,status);
    view.replaceChildren(panel);
    view.removeAttribute("aria-busy");
    return;
  }
  if (["confirm", "unsubscribe"].includes(day) && /^[a-f0-9]{64}$/.test(id)) {
    const box=el("div",null,"preferences"),cancel=link("Cancel","/tech-feed/","btn");
    view.replaceChildren(box);
    view.removeAttribute("aria-busy");
    const options={};
    if(day==="confirm"){
      box.append(el("h2","Manage preferences"));
      try{
        const choices=await subscribe({action:"preferences",token:id});
        box.append(el("p", {
          active: "Your subscription is active.",
          pending: choices.canOptIn ? "Your subscription is awaiting confirmation." : "Your invitation expired. Sign up again for a new invitation.",
          stopped: "You’re unsubscribed.",
        }[choices.state]));
        if (choices.state === "pending" && !choices.canOptIn) {
          box.append(link("Return to signup","/tech-feed/","btn"));
          return;
        }
        const tools=el("div",null,"pref-actions");
        const toggle=value=>Object.values(options).forEach(input=>input.checked=value);
        tools.append(btn("Check all",()=>toggle(true)),btn("Uncheck all",()=>toggle(false)));
        box.append(tools);
        for(const [key,name] of [["news","Daily news"],["plugins","Plugin launches"]]){
          const label=el("label"),input=el("input");
          input.type="checkbox"; input.checked=choices[key];
          options[key]=input;label.append(input,name);box.append(label);
        }
      }catch{box.append(el("p","This link expired or has already been used."),cancel);return;}
    }
    const note=el("p");
    box.append(note,btn(day==="confirm"?"Save":"Unsubscribe",async()=>{
      const news=Number(!!options.news?.checked),plugins=Number(!!options.plugins?.checked);
      if(day==="confirm"&&!news&&!plugins){note.textContent="Select at least one update.";return;}
      await subscribe({action:day,token:id,news,plugins});
      box.replaceChildren(el("p",day==="confirm"?"Preferences saved.":"Unsubscribed."),link("Return to feed","/tech-feed/"));
      history.replaceState(null,"",location.pathname);
    }),cancel);
    if(day==="confirm")box.append(btn("Unsubscribe",async()=>{
      await subscribe({action:"stopPreferences",token:id});
      box.replaceChildren(el("p","Unsubscribed from all emails."),link("Return to feed","/tech-feed/"));
      history.replaceState(null,"",location.pathname);
    }));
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
    $("#edition-current").hidden = true;

    if (id && feed.stories.some((s) => s.id === id)) {
      const x = await content({ story: id });
      if (current === renderId) reader(x);
    } else home();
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
window.addEventListener("hashchange", route);
mountNewsletterForm($("#feed-newsletter"), { heading: "Email updates" }).catch(() => {});
route();
