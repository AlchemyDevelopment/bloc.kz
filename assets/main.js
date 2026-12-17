// Shared header/footer, copy-IP buttons and the live server status.
const SITE = {
  ip: "play.bloc.kz",
  bedrockPort: 19132,
  store: "https://shop.bloc.kz",
  map: "https://map.bloc.kz",
  discord: "https://discord.gg/blockbustermc",
  discordInvite: "blockbustermc",
};

function header() {
  const page = location.pathname.split("/").pop().replace(".html", "") || "index";
  const link = (href, label, key) =>
    `<a href="${href}"${key === page ? ' class="active"' : ""}>${label}</a>`;
  const ext = (href, label) => `<a class="ext" href="${href}" target="_blank" rel="noopener">${label}</a>`;
  return `
  <div class="banner">
    <div class="wrap banner-row">
      <button class="widget" data-copy-ip title="Click to copy">
        <span class="widget-icon">⛏</span>
        <span class="widget-text">
          <strong>${SITE.ip.toUpperCase()}</strong>
          <small data-players>Click to copy IP</small>
        </span>
      </button>
      <a class="banner-logo" href="./"><img src="assets/img/logo.png" alt="BlockBuster SMP"></a>
      <a class="widget right" href="${SITE.discord}" target="_blank" rel="noopener">
        <span class="widget-text">
          <strong>JOIN OUR DISCORD</strong>
          <small data-discord>Click to join</small>
        </span>
        <span class="widget-icon discord">💬</span>
      </a>
    </div>
  </div>
  <div class="wrap">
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

function sidebar() {
  return `
  <div class="module">
    <div class="module-head">Server Status</div>
    <div class="module-body">
      <div class="status" data-status><span class="dot"></span><span class="status-text">Checking server…</span></div>
      <button class="btn block" data-copy-ip>Copy ${SITE.ip}</button>
    </div>
  </div>
  <div class="module">
    <div class="module-head">Vote Party</div>
    <div class="module-body">
      <p class="muted">Vote every day for rewards. Every vote counts toward the next vote party.</p>
      <a class="btn block" href="vote.html">Vote now</a>
    </div>
  </div>
  <div class="module">
    <div class="module-head">Discord</div>
    <div class="module-body">
      <p class="muted" data-discord-long>Chat with the community, get support and see announcements.</p>
      <a class="btn block discord" href="${SITE.discord}" target="_blank" rel="noopener">Join the Discord</a>
    </div>
  </div>
  <div class="module">
    <div class="module-head">Support the Server</div>
    <div class="module-body">
      <p class="muted">Ranks, keys and cosmetics in the store help keep the server running.</p>
      <a class="btn block secondary" href="${SITE.store}" target="_blank" rel="noopener">Visit the store</a>
    </div>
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

async function loadDiscord() {
  try {
    const r = await fetch(`https://discord.com/api/v10/invites/${SITE.discordInvite}?with_counts=true`);
    const d = await r.json();
    if (!d.approximate_presence_count) return;
    document.querySelectorAll("[data-discord]").forEach((e) => (e.textContent = `${d.approximate_presence_count} members online`));
    document.querySelectorAll("[data-discord-long]").forEach(
      (e) => (e.textContent = `${d.approximate_member_count} members, ${d.approximate_presence_count} online now. Chat, get support and see announcements.`));
  } catch { /* keep the default text */ }
}

async function loadStatus() {
  const els = document.querySelectorAll("[data-status]");
  const set = (cls, msg) => els.forEach((el) => {
    el.querySelector(".dot").className = "dot " + cls;
    el.querySelector(".status-text").textContent = msg;
  });
  try {
    const r = await fetch(`https://api.mcsrvstat.us/3/${SITE.ip}`);
    const d = await r.json();
    if (d.online) {
      const n = d.players?.online ?? 0;
      const players = `${n} player${n === 1 ? "" : "s"}`;
      set("on", `Online · ${players} playing`);
      document.querySelectorAll("[data-players]").forEach((e) => (e.textContent = `${players} online`));
    } else {
      set("off", "Offline right now");
    }
  } catch {
    set("", "Status unavailable");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const h = document.querySelector(".site-header");
  if (h) h.innerHTML = header();
  const s = document.querySelector(".sidebar");
  if (s) s.innerHTML = sidebar();
  const f = document.querySelector(".site-footer");
  if (f) f.innerHTML = footer();
  document.querySelectorAll("[data-copy-ip]").forEach((b) => b.addEventListener("click", copyIp));
  document.querySelectorAll("[data-ip]").forEach((e) => (e.textContent = SITE.ip));
  document.querySelectorAll("[data-port]").forEach((e) => (e.textContent = SITE.bedrockPort));
  document.querySelectorAll("[data-link]").forEach((a) => (a.href = SITE[a.dataset.link]));
  loadStatus();
  loadDiscord();
});
