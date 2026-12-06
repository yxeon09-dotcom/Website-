// لۆجیکی سەرەکی: ئەپەکان لە apps/ بار دەکرێن، کۆدی سەرەکی ناگۆڕێت
let APPS = [], LOADERR = false, SEC = "all";

let L = SITE.defaultLang;
try { const s = localStorage.getItem("lang"); if (T[s]) L = s; } catch (e) {}
try { if (localStorage.getItem("theme") === "light") document.documentElement.dataset.theme = "light"; } catch (e) {}

const pick = o => (o && (o[L] || o.ku || o.en)) || "";
const BASE = SITE.base || location.href.replace(/[?#].*$/, "").replace(/\/[^\/]*$/, "");
// وێنە و فایلەکان نسبین بە فۆڵدەری ئەپەکە: apps/<id>/...
const asset = (a, p) => /^(https?:|data:|\/)/.test(p) ? p : `apps/${a.id}/${p}`;
const link = a => {
  const m = (CERT && SITE.signApi) ? `${SITE.signApi}/manifest/${CERT.id}/${a.id}.plist` : `${BASE}/apps/${a.id}/manifest.plist`;
  return "itms-services://?action=download-manifest&url=" + encodeURIComponent(m);
};
const icon = a => a.icon
  ? `<div class="ic" style="--g:${a.g || "#3a3a3c"};background-image:url('${esc(asset(a, a.icon))}')"></div>`
  : `<div class="ic" style="--g:${a.g || "#3a3a3c"}">${a.emoji || "📱"}</div>`;

function applyTheme(n) {
  document.documentElement.dataset.theme = n;
  try { localStorage.setItem("theme", n); } catch (_) {}
}

// ئەپەکان خۆکار دەدۆزرێنەوە: هەر فۆڵدەرێک لە apps/ کە app.json ی تێدا بێت
function repoInfo() {
  if (SITE.repo) return SITE.repo;
  const m = location.hostname.match(/^([^.]+)\.github\.io$/);
  if (!m) return "";
  const seg = location.pathname.split("/")[1];
  return m[1] + "/" + (seg && !seg.includes(".") ? seg : m[1] + ".github.io");
}

async function listIds() {
  const repo = repoInfo();
  if (repo) {
    try {
      const r = await fetch(`https://api.github.com/repos/${repo}/contents/apps`);
      if (r.ok) {
        const j = await r.json();
        return j.filter(x => x.type === "dir" && !/^[_.]/.test(x.name)).map(x => x.name);
      }
    } catch (e) {}
  }
  // پاڵپشت: ئەگەر GitHub API کاری نەکرد، لیستی دەستی apps/apps.json (ئارەزوومەندانە)
  return await (await fetch("apps/apps.json", { cache: "no-cache" })).json();
}

async function loadApps() {
  try {
    const ids = await listIds();
    const res = await Promise.allSettled(ids.map(id =>
      fetch(`apps/${id}/app.json`, { cache: "no-cache" })
        .then(r => { if (!r.ok) throw 0; return r.json(); })
        .then(a => Object.assign({ id }, a))
    ));
    APPS = res.filter(r => r.status === "fulfilled").map(r => r.value)
      .sort((x, y) => (x.order ?? 100) - (y.order ?? 100) || x.name.localeCompare(y.name));
    LOADERR = false;
  } catch (e) { APPS = []; LOADERR = true; }
  render();
}

function render() {
  const t = T[L], q = $("q").value.trim().toLowerCase();
  const root = document.documentElement;
  root.lang = t.lang; root.dir = t.dir;

  // سەرەوە: وێنە و ناو
  $("brand").textContent = SITE.name;
  document.querySelectorAll(".me").forEach(i => {
    if (!i.getAttribute("src")) { i.onerror = () => { i.onerror = null; i.src = ME; }; i.src = SITE.photo; }
  });

  // دەقەکان
  $("cnt").textContent = APPS.length + " " + t.n;
  $("t1").textContent = t.t1; $("t2").textContent = t.t2; $("q").placeholder = t.s;
  $("tA").textContent = t.tA; $("tS").textContent = t.tS;
  $("foot").textContent = "© " + new Date().getFullYear() + " " + SITE.name + " · " + t.foot;
  $("tg").href = $("tg2").href = SITE.telegram;
  $("tgname").textContent = "‎" + SITE.telegram.replace(/^https?:\/\/t\.me\//, "@");

  // قفڵ + داونلۆد
  const lk = locked();
  document.body.classList.toggle("is-locked", lk);
  $("lockbox").hidden = !lk;
  $("lockbox").innerHTML = `<i>🔒</i><div><b>${t.lockT}</b><span>${t.lockD}</span></div>`;
  $("tdl").textContent = t.dlH;
  $("dlbox").innerHTML = `<div class="setrow"><div class="ic" style="--g:linear-gradient(135deg,#4f6bff,#7c5cf6)">📲</div><div class="info"><b>${t.dlT}</b><span style="white-space:normal">${t.dlD}</span></div></div><div class="setpad"><button class="btn" data-act="dl">${t.dlB}</button><p class="note" style="margin-top:10px">${t.dlS}</p></div>`;
  if (lk && !$("v-apps").hidden) { $("v-apps").hidden = true; $("v-set").hidden = false; }

  // تابی ڕێکخستن
  $("tset").textContent = t.sT; $("tlang").textContent = t.sLang; $("ttheme").textContent = t.sTheme;
  $("tcontact").textContent = t.sContact; $("tcert").textContent = t.sC;
  $("langbox").innerHTML = Object.keys(T).map(k =>
    `<div class="row" data-l="${k}"><div class="flag">${FLAGS[k]}</div><div class="info"><b>${LN[k]}</b></div>${k === L ? '<span class="chk">✓</span>' : ""}</div>`
  ).join("");
  const cur = root.dataset.theme === "light" ? "light" : "dark";
  $("themebox").innerHTML = ["dark", "light"].map(m =>
    `<button class="${m === cur ? "on" : ""}" data-theme-set="${m}">${t[m]}</button>`
  ).join("");

  // تیکەر
  const tk = SECTIONS.map(s => `<span style="--c:${s.c}">${esc(s.name)}</span>`).join("");
  $("tk").innerHTML = tk.repeat(4);

  // تابەکانی بەشەکان
  const r = APPS.filter(a => !q || (a.name + pick(a.sub) + pick(a.cat)).toLowerCase().includes(q));
  const counts = { all: r.length };
  r.forEach(a => { const k = secOf(a); counts[k] = (counts[k] || 0) + 1; });
  const sl = $("cats").scrollLeft;
  $("cats").innerHTML = [ALL, ...SECTIONS].map(s => {
    const nm = typeof s.name === "string" ? s.name : pick(s.name);
    return `<button class="sc${SEC === s.id ? " on" : ""}" data-sec="${s.id}" style="--c:${s.c}"><i class="sc-ic">${s.art}</i><span>${esc(nm)}</span><em>${counts[s.id] || 0}</em></button>`;
  }).join("");
  $("cats").scrollLeft = sl;

  // ئەپەکان (گرووپکراو، یان تەنها بەشی هەڵبژێردراو)
  const show = SEC === "all" ? SECTIONS : SECTIONS.filter(s => s.id === SEC);
  let n = 0;
  const html = show.map(s => {
    const items = r.filter(a => secOf(a) === s.id);
    if (!items.length) return "";
    const head = SEC === "all" ? `<div class="grp" style="--c:${s.c}"><i></i><b>${esc(s.name)}</b><span>${esc(pick(s.sub))}</span><em>${items.length}</em></div>` : "";
    const rows = items.map(a => `<div class="row" style="--i:${n++ + 6};--c:${s.c}" data-id="${esc(a.id)}">${icon(a)}<div class="info"><b>${esc(a.name)}</b><span><u class="tag" style="--c:${s.c}">${esc(s.name)}</u>${esc(pick(a.sub))}</span></div><a class="get" href="${link(a)}">${t.get}</a></div>`).join("");
    return `<div class="grpwrap">${head}<div class="alist">${rows}</div></div>`;
  }).join("");
  $("sections").innerHTML = html || `<div class="empty">${LOADERR ? t.loadErr : t.none}</div>`;
}

const locked = () => SITE.requireCert && !CERT;

function mobileconfig(icon) {
  const u = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => (c === "x" ? Math.random() * 16 | 0 : 8 | Math.random() * 4 | 0).toString(16))).toUpperCase();
  const url = BASE.replace(/\/$/, "") + "/";
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>PayloadContent</key><array><dict>
<key>FullScreen</key><true/>
<key>IsRemovable</key><true/>
<key>Label</key><string>${esc(SITE.name)}</string>
<key>URL</key><string>${esc(url)}</string>${icon ? `
<key>Icon</key><data>${icon}</data>` : ""}
<key>PayloadType</key><string>com.apple.webClip.managed</string>
<key>PayloadIdentifier</key><string>com.mamzagros.webclip.item</string>
<key>PayloadUUID</key><string>${u()}</string>
<key>PayloadVersion</key><integer>1</integer>
<key>PayloadDisplayName</key><string>${esc(SITE.name)}</string>
</dict></array>
<key>PayloadDisplayName</key><string>${esc(SITE.name)}</string>
<key>PayloadIdentifier</key><string>com.mamzagros.webclip</string>
<key>PayloadType</key><string>Configuration</string>
<key>PayloadUUID</key><string>${u()}</string>
<key>PayloadVersion</key><integer>1</integer>
</dict></plist>`;
}

// ئایکۆنی ئەپ لە وێنەکەی خۆت دروست دەکرێت (PNG 180×180)
function appIcon() {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement("canvas"); c.width = c.height = 180;
        const x = c.getContext("2d"), s = Math.min(im.naturalWidth, im.naturalHeight);
        x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 180, 180);
        res(c.toDataURL("image/png").split(",")[1]);
      } catch (e) { res(""); }
    };
    im.onerror = () => res("");
    im.src = SITE.photo;
  });
}

async function downloadProfile() {
  try {
    const xml = mobileconfig(await appIcon());
    const blob = new Blob([xml], { type: "application/x-apple-aspen-config" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "mam-zagros.mobileconfig";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) { alert(T[L].dlErr); }
}

function tab(n) {
  if (n === "apps" && locked()) n = "set";
  $("v-apps").hidden = n !== "apps";
  $("v-set").hidden = n !== "set";
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === n));
  if (n === "set") { NOTE = ""; renderCert(); }
  document.body.classList.toggle("is-locked", locked());
  window.scrollTo(0, 0);
}

function openSheet(id) {
  const a = APPS.find(x => x.id === id), t = T[L];
  if (!a) return;
  $("panel").innerHTML = `<div class="grab"></div><div class="head">${icon(a)}<div><h2>${esc(a.name)}</h2><p>${esc(pick(a.sub))}</p><u class="tag lg"style="--c:${(SECTIONS.find(x => x.id === secOf(a)) || {}).c}">${esc((SECTIONS.find(x => x.id === secOf(a)) || {}).name || "")}</u></div></div>
  <div class="meta"><div><small>${t.ver}</small><b dir="ltr">${esc(a.ver || "-")}</b></div><div><small>${t.size}</small><b dir="ltr">${esc(a.size || "-")}</b></div><div><small>${t.cat}</small><b>${esc(pick(a.cat))}</b></div></div>
  ${a.shots && a.shots.length ? `<div class="shots">${a.shots.map(s => `<img src="${esc(asset(a, s))}" alt="" loading="lazy">`).join("")}</div>` : ""}
  <p class="desc">${esc(pick(a.desc))}</p><a class="big" href="${link(a)}">${t.get}</a><p class="note">${t.note}</p>`;
  $("sheet").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeSheet() { $("sheet").classList.remove("open"); document.body.style.overflow = ""; }

document.addEventListener("click", e => {
  const th = e.target.closest("[data-theme-set]");
  if (th) { applyTheme(th.dataset.themeSet); render(); return; }

  const sc = e.target.closest("[data-sec]");
  if (sc) {
    SEC = sc.dataset.sec; render();
    const on = document.querySelector(".sc.on");
    if (on) on.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    return;
  }

  const tb = e.target.closest("[data-tab]");
  if (tb) { tab(tb.dataset.tab); return; }

  const b = e.target.closest("[data-l]");
  if (b) { L = b.dataset.l; try { localStorage.setItem("lang", L); } catch (_) {} render(); renderCert(); return; }

  if (e.target.closest("[data-act=go]")) { check(); return; }
  if (e.target.closest("[data-act=dl]")) { downloadProfile(); return; }

  if (e.target.closest("[data-act=rm]")) {
    const t = T[L];
    $("panel").innerHTML = `<div class="grab"></div><h2 style="font-size:18px;font-weight:700;text-align:center">${t.cQ}</h2><p class="note" style="margin:8px 0 18px">${t.cQd}</p><button class="btn red" data-act="rm-yes" style="margin-bottom:10px">${t.cRm}</button><button class="btn gray" data-act="rm-no">${t.cNo}</button>`;
    $("sheet").classList.add("open");
    document.body.style.overflow = "hidden";
    return;
  }
  if (e.target.closest("[data-act=rm-no]")) { closeSheet(); return; }
  if (e.target.closest("[data-act=rm-yes]")) {
    closeSheet();
    if (SITE.signApi && CERT) fetch(SITE.signApi + "/certs/" + CERT.id, { method: "DELETE" }).catch(() => {});
    CERT = null; NOTE = ""; F = { p12: null, prov: null };
    try { localStorage.removeItem(CK); } catch (_) {}
    renderCert(); render();
    return;
  }

  const g = e.target.closest("a.get,a.big");
  if (g && SITE.requireCert && !CERT) { e.preventDefault(); closeSheet(); tab("set"); return; }
  if (e.target.closest(".get")) return;

  const c = e.target.closest("[data-id]");
  if (c) { openSheet(c.dataset.id); return; }
  if (e.target === $("sheet")) closeSheet();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
$("q").addEventListener("input", render);

// درەوشانەوەی کارتەکان لەدوای پەنجە/ماوس
document.addEventListener("pointermove", e => {
  const c = e.target.closest && e.target.closest(".row[data-id]");
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", (e.clientX - r.left) + "px");
  c.style.setProperty("--my", (e.clientY - r.top) + "px");
});

// ئەنیمەیشنی سەرەتا (تەنها یەکجار)
document.body.classList.add("boot");
setTimeout(() => document.body.classList.remove("boot"), 2400);

render();
renderCert();
if (locked()) tab("set");
loadApps();
