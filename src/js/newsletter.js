export const NEWSLETTER_ROOT = "https://rghlbcwfxgaewohaviaj.supabase.co";
export const NEWSLETTER_APIKEY = "sb_publishable_8J3Pq8bP5xKV2obBFF10kQ_Ush5ayhW";

let turnstileLoading;
let cachedConfig;

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

export async function postNewsletterJson(path, body, token) {
  const headers = { apikey: NEWSLETTER_APIKEY, "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const r = await fetch(NEWSLETTER_ROOT + path, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}

export const subscribeNewsletter = (body) =>
  postNewsletterJson("/functions/v1/newsletter-subscribe", body);

export async function getNewsletterConfig() {
  cachedConfig ??= await subscribeNewsletter({ action: "config" });
  return cachedConfig;
}

export function loadTurnstile() {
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

export async function mountNewsletterForm(container, options = {}) {
  if (!container) return;
  const form = el("form", null, "tw-newsletter-form");
  const choices = el("fieldset");
  const box = el("div", null, "tw-newsletter-turnstile");
  const email = el("input");
  const status = el("p", "", "tw-newsletter-status");

  Object.assign(email, {
    type: "email",
    placeholder: "Email address",
    autocomplete: "email",
    required: true,
    maxLength: 254,
  });
  email.setAttribute("aria-label", "Email address");
  status.setAttribute("role", "status");

  choices.append(el("legend", options.heading || "Email updates"));
  function choice(label, defaultChecked = false) {
    const line = el("label");
    const input = el("input");
    input.type = "checkbox";
    input.checked = defaultChecked;
    line.append(input, label);
    choices.append(line);
    return input;
  }

  const news = choice("Daily news", Boolean(options.defaultNews));
  const plugins = choice("Plugin launches", Boolean(options.defaultPlugins));
  const submit = el("button", "Subscribe", "tw-newsletter-submit");
  submit.type = "submit";
  submit.disabled = true;

  form.append(choices, email, box, submit, status);
  form.onsubmit = (event) => event.preventDefault();
  container.replaceChildren(form);

  let config;
  try {
    config = await getNewsletterConfig();
  } catch {
    email.disabled = choices.disabled = true;
    status.textContent = "Live signup connects on twikiastudios.com.";
    return;
  }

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
    appearance: "interaction-only",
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
      const result = await subscribeNewsletter({
        email: email.value,
        captcha,
        news: Number(news.checked),
        plugins: Number(plugins.checked),
      });
      container.replaceChildren(
        el(
          "p",
          result.queued
            ? "Signup saved. Confirmation email queued."
            : "Check your inbox to confirm your choices within 24 hours.",
          "tw-newsletter-done",
        ),
      );
    } catch {
      status.textContent = "Could not request confirmation. Please retry.";
      captcha = null;
      window.turnstile.reset(widgetId);
    }
  };
}
