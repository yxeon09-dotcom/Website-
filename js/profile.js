// دابەزاندنی پڕۆفایل (Web Clip) بۆ دانانی ماڵپەڕ وەک ئەپ لەسەر شاشەی ئایفۆن
function renderProfile() {
  const t = T[L];
  $("tinst").textContent = t.iT; $("isub").textContent = t.iSub; $("ibtn").textContent = t.iBtn;
  $("csub").textContent = t.cSub; $("cwt").textContent = t.cWT; $("cwd").textContent = t.cWD;
  $("cht").textContent = t.cHT; $("chd").textContent = t.cHD; $("chb").textContent = t.cHB; $("tg3").href = SITE.telegram;
  renderEntry(); $("imsg").textContent = "";
  $("isteps").innerHTML = t.iS.map(x => `<li><span>${esc(x)}</span></li>`).join("");
}

const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === "x" ? r : r & 3 | 8).toString(16); })).toUpperCase();

async function makeProfile() {
  const icon = await fetch("assets/icon.png").then(r => r.blob()).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(b); }));
  const url = location.origin + location.pathname, nm = SITE.name;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>PayloadContent</key><array><dict>
<key>FullScreen</key><true/><key>IsRemovable</key><true/><key>Precomposed</key><true/>
<key>Icon</key><data>${icon}</data>
<key>Label</key><string>${esc(nm)}</string>
<key>URL</key><string>${esc(url)}</string>
<key>PayloadDisplayName</key><string>${esc(nm)}</string>
<key>PayloadIdentifier</key><string>web.mamzagros.clip</string>
<key>PayloadType</key><string>com.apple.webClip.managed</string>
<key>PayloadUUID</key><string>${uuid()}</string>
<key>PayloadVersion</key><integer>1</integer>
</dict></array>
<key>PayloadDisplayName</key><string>${esc(nm)}</string>
<key>PayloadIdentifier</key><string>web.mamzagros.profile</string>
<key>PayloadRemovalDisallowed</key><false/>
<key>PayloadType</key><string>Configuration</string>
<key>PayloadUUID</key><string>${uuid()}</string>
<key>PayloadVersion</key><integer>1</integer>
</dict></plist>`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([xml], { type: "application/x-apple-aspen-config" }));
  a.download = "MamZagros.mobileconfig";
  document.body.appendChild(a); a.click(); a.remove();
  $("imsg").textContent = T[L].iOk;
}

function renderEntry() {
  const t = T[L], c = typeof CERT !== "undefined" && CERT, st = c ? t.cOn : t.cNone, k = c ? "on" : "off";
  $("entT").textContent = t.cT; $("entS").textContent = st; $("entS").className = "s " + k;
  $("cpill").textContent = st; $("cpill").className = "pill " + k;
}
