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
async function api(service, body) {
  return post("/functions/v1/" + service, body, auth?.access);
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
    const bar = el("progress");
    bar.max = Math.max(...counts.values());
    bar.value = count;
    button.append(bar);
    button.dataset.topic = topic;
    button.setAttribute("aria-pressed", "false");
    chart.append(button);
  }
  const svg=(tag,attrs)=>{
    const n=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    return n;
  };
  const ring=svg("svg",{viewBox:"0 0 120 120","aria-label":"Stories by topic"});
  const total=svg("text",{x:60,y:66,"text-anchor":"middle",fill:"currentColor","font-size":20});
  total.textContent=stories.length;
  let offset=0;
  [...chart.children].forEach((control,i)=>{
    const topic=control.dataset.topic,count=counts.get(topic),share=count/stories.length*100;
    const color="hsl("+((i*137+198)%360)+" 78% 70%)";
    const arc=svg("circle",{cx:60,cy:60,r:48,fill:"none",stroke:color,"stroke-width":14,pathLength:100,"stroke-dasharray":(share-.5)+" "+(100-share+.5),"stroke-dashoffset":-offset,transform:"rotate(-90 60 60)"});
    const title=svg("title",{});title.textContent=topic+" · "+count;arc.append(title);
    offset+=share;
    arc.onclick=()=>control.click();
    arc.onmouseenter=()=>{total.textContent=count};
    arc.onmouseleave=()=>{total.textContent=counts.get(selected)||stories.length};
    control.addEventListener("click",()=>{
      total.textContent=counts.get(selected)||stories.length;
      [...ring.querySelectorAll("circle")].forEach((slice,j)=>slice.setAttribute("opacity",!selected||chart.children[j].dataset.topic===selected?1:.25));
    });
    const dot=svg("svg",{width:12,height:12});dot.append(svg("circle",{cx:6,cy:6,r:5,fill:color}));
    control.querySelector("progress")?.remove();
    control.prepend(dot);
    ring.append(arc);
  });
  ring.append(total);
  visual.append(ring,chart);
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
        copy.append(el("small", tag));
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
  if (auth?.access?.length === 64 && auth.until > Date.now()) {
    try {
      await action();
      return;
    } catch (e) {
      if(e.message!=="401"){panel?.();throw e;}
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
          auth = { access: result.access, until: Date.now() + 86300000 };
          store("auth", auth);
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

function reader(story) {
  const article = el("article", null, "story-reader");
  const back = link("\u2190 Back to stories", "#" + story.day, "btn");
  const photo = picture(story);
  photo.alt = story.caption.replace(/^File:/, "");
  photo.loading = "eager";
  const figure = el("figure"), credit = el("figcaption");
  if ("sourceImage" in story) credit.append(link(story.artist, story.url));
  else {credit.append(
      link(story.artist, story.credit),
      " · " + story.license + " · Resized",
    );}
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
  article.append(el("small", story.topic), el("h2", story.title));
  if (story.image) article.append(figure);
  if (story.takeaway) article.append(el("p", story.teaser, "standfirst"));
  for (const paragraph of story.paragraphs) article.append(el("p", paragraph));
  for(const text of story.quotes || (story.quote?[story.quote]:[])){
    const quote=el("blockquote","\u201c"+text+"\u201d");
    quote.append(link(story.artist,story.url));
    article.append(quote);
  }
  if(story.takeaway)article.append(el("p",story.takeaway));
  if (story.benchmark?.length) article.append(chart(story));
  for (const step of story.steps || []) {
    const details = el("details");
    details.append(el("summary", step.label), el("p", step.detail));
    article.append(details);
  }
  article.append(link("Source article \u2197", story.url, "btn source-link"));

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
  if(auth)api("engagement-api",{story:story.id}).then(data=>{if(!busy)showScores(data.scores)}).catch(()=>{});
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
  if (auth?.until > Date.now()) {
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
    link("All stories","#"+story.day,"btn"),
    move(next, "Next story", "\u2192"),
  );
  view.replaceChildren(back, article, thread, dock);
}

async function route() {
  const current = ++renderId;
  const [day, id] = location.hash.slice(1).split("/");
  mail.hidden = !!id;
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
    return;
  }
  if (["confirm", "unsubscribe"].includes(day) && /^[a-f0-9]{64}$/.test(id)) {
    const box=el("div",null,"preferences"),cancel=link("Cancel","/tech-feed/","btn");
    view.replaceChildren(box);
    const options={};
    if(day==="confirm"){
      box.append(el("h2","Manage preferences"));
      try{
        const choices=await subscribe({action:"preferences",token:id});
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
    failure();
  }
}
async function setupMail() {
  config ??= await subscribe({ action: "config" });
  const form = el("form"), choices = el("fieldset"), box = el("div");
  const email = el("input"), status = el("p");
  Object.assign(email, {
    type: "email",
    placeholder: "Email address",
    autocomplete: "email",
    required: true,
    maxLength: 254,
  });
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
  form.onsubmit = (event) => event.preventDefault();
  await loadTurnstile();
  let captcha;
  const widgetId = window.turnstile.render(box, {
    sitekey: config.siteKey,
    theme: "dark",
    size: "flexible",
    action: "subscribe",
    callback(token) {
      captcha = token;
      submit.disabled = false;
    },
    "expired-callback"() {
      captcha = null;
      submit.disabled = true;
    },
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
      const result = await subscribe({
        email: email.value,
        captcha,
        news: Number(news.checked),
        plugins: Number(plugins.checked),
      });
      mail.replaceChildren(
        el(
          "p",
          result.queued
            ? "Signup saved. Confirmation email queued."
            : "Check your inbox to confirm your choices within 24 hours.",
        ),
      );
    } catch {
      status.textContent = "Could not request confirmation. Please retry.";
      captcha = null;
      window.turnstile.reset(widgetId);
    }
  };
}
window.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector('.navbar a[href$="tech-feed/"]');
  nav?.classList.add("active");
  nav?.setAttribute("aria-current", "page");
});
window.addEventListener("hashchange", route);
route();
setupMail().catch(() => {});
