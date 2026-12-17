// Shared header/footer, copy-IP buttons and the live server status.
const SITE = {
  ip: "play.bloc.kz",
  bedrockPort: 19132,
  store: "https://shop.bloc.kz",
  map: "https://map.bloc.kz",
  discord: "https://discord.gg/blockbustermc",
};

function header() {
  const page = location.pathname.split("/").pop().replace(".html", "") || "index";
  const link = (href, label, key) =>
    `<a href="${href}"${key === page ? ' class="active"' : ""}>${label}</a>`;
  const ext = (href, label) => `<a class="ext" href="${href}" target="_blank" rel="noopener">${label}</a>`;
  return `
  <div class="wrap">
    <a class="brand" href="./"><img src="assets/img/logo.png" alt="BlockBuster SMP"></a>
    <nav class="nav">
      ${link("./", "Home", "index")}
      ${link("vote.html", "Vote", "vote")}
      ${link("rules.html", "Rules", "rules")}
      ${ext(SITE.store, "Store")}
      ${ext(SITE.map, "Map")}
      ${ext(SITE.discord, "Discord")}
    </nav>
  </div>`;
}

function footer() {
  return `
  <div class="wrap">
    <span>© ${new Date().getFullYear()} BlockBuster MC. Not affiliated with Mojang or Microsoft.</span>
    <span><a href="rules.html">Rules</a> · <a href="${SITE.discord}" target="_blank" rel="noopener">Discord</a> · <a href="${SITE.store}" target="_blank" rel="noopener">Store</a></span>
  </div>`;
}

function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 1800);
}

async function copyIp() {
  try {
    await navigator.clipboard.writeText(SITE.ip);
    toast("Copied " + SITE.ip);
  } catch {
    toast("Server IP: " + SITE.ip);
  }
}

async function loadStatus() {
  const el = document.querySelector("[data-status]");
  if (!el) return;
  const dot = el.querySelector(".dot");
  const text = el.querySelector(".status-text");
  try {
    const r = await fetch(`https://api.mcsrvstat.us/3/${SITE.ip}`);
    const d = await r.json();
    if (d.online) {
      dot.className = "dot on";
      const n = d.players?.online ?? 0;
      text.textContent = `Online · ${n} player${n === 1 ? "" : "s"} playing`;
    } else {
      dot.className = "dot off";
      text.textContent = "Offline right now";
    }
  } catch {
    text.textContent = "Status unavailable";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const h = document.querySelector(".site-header");
  if (h) h.innerHTML = header();
  const f = document.querySelector(".site-footer");
  if (f) f.innerHTML = footer();
  document.querySelectorAll("[data-copy-ip]").forEach((b) => b.addEventListener("click", copyIp));
  document.querySelectorAll("[data-ip]").forEach((e) => (e.textContent = SITE.ip));
  document.querySelectorAll("[data-port]").forEach((e) => (e.textContent = SITE.bedrockPort));
  document.querySelectorAll("[data-link]").forEach((a) => (a.href = SITE[a.dataset.link]));
  loadStatus();
});
