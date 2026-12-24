const endpoint =
  "https://rghlbcwfxgaewohaviaj.supabase.co/functions/v1/content-api";
const list = document.querySelector(".archive-list");
const more = document.querySelector("#more-editions");
const status = document.querySelector("#archive-status");
let oldest;
async function load() {
  more.disabled = true;
  status.textContent = "Loading editions…";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        oldest ? { archive: 1, before: oldest } : { archive: 1 },
      ),
    });
    if (!response.ok) throw Error();
    const editions = await response.json();
    for (const edition of editions) {
      const link = document.createElement("a");
      link.className = "archive-edition";
      link.href = "/tech-feed/#" + edition.day;
      const date = document.createElement("h2");
      date.textContent = new Date(edition.day + "T12:00:00Z")
        .toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC",
        });
      const info = document.createElement("small");
      info.textContent = edition.stories + " stories";
      const summary = document.createElement("p");
      const digest = edition.digest.trim();
      summary.textContent = digest.length > 320
        ? digest.slice(0, 320).replace(/\s+\S*$/, "") + "…"
        : digest;
      link.append(date, info, summary);
      list.append(link);
      oldest = edition.day;
    }
    more.hidden = editions.length < 30;
    status.textContent = oldest ? "" : "No published editions yet.";
  } catch {
    status.textContent = "Editions unavailable.";
    more.textContent = "Retry";
    more.hidden = false;
  } finally {
    more.disabled = false;
  }
}
more.addEventListener("click", load);
load();
