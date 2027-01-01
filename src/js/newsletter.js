export const NEWSLETTER_ROOT = "https://rghlbcwfxgaewohaviaj.supabase.co";
export const NEWSLETTER_APIKEY = "sb_publishable_8J3Pq8bP5xKV2obBFF10kQ_Ush5ayhW";

const MAIL_CONFIG_KEY = "tf.mailcfg.v1";
const MAIL_CONFIG_TTL_MS = 86_400_000;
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
  if (cachedConfig) return cachedConfig;
  try {
    const saved = JSON.parse(localStorage.getItem(MAIL_CONFIG_KEY) || "null");
    if (saved?.data && Date.now() - saved.at < MAIL_CONFIG_TTL_MS) {
      cachedConfig = saved.data;
      return cachedConfig;
    }
  } catch {}
  const data = await subscribeNewsletter({ action: "config" });
  cachedConfig = data;
  try {
    localStorage.setItem(MAIL_CONFIG_KEY, JSON.stringify({ at: Date.now(), data }));
  } catch {}
  return data;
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

  form.append(choices, email, submit, status);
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

  submit.disabled = false;
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (!news.checked && !plugins.checked) {
      status.textContent = "Choose at least one update.";
      return;
    }
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      const result = await subscribeNewsletter({
        email: email.value,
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
      submit.disabled = false;
    }
  };
}
