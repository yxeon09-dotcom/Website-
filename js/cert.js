// پشکنین و بەڕێوەبردنی سێرتفیکەت (P12 + mobileprovision)
const CK = "mz_cert";
let CERT = null;
try { CERT = JSON.parse(localStorage.getItem(CK)); } catch (e) {}
let F = { p12: null, prov: null }, tried = new Set(), fails = 0, lockUntil = 0, NOTE = "";

const bin = f => new Promise((r, j) => {
  const x = new FileReader();
  x.onload = () => {
    const u = new Uint8Array(x.result);
    let s = "";
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    r(s);
  };
  x.onerror = j;
  x.readAsArrayBuffer(f);
});
const cn = (n, f) => { const a = n.getField(f); return a ? a.value : ""; };
const hex = s => String(s).toLowerCase().replace(/^0+/, "");
const say = (k, ok) => {
  const m = $("cmsg");
  if (m) { m.className = ok ? "ok" : "err"; m.textContent = T[L][k] || k; }
  return !!ok;
};

function renderCert() {
  const t = T[L], b = $("certbox");
  if (typeof renderEntry === "function") renderEntry();
  if (!b) return;
  if (CERT) {
    b.innerHTML = `<div class="setrow"><div class="ic" style="--g:linear-gradient(135deg,#34c759,#30b0c7)">🔐</div><div class="info"><b>${t.cOn}</b><span>${esc(CERT.name)} · ${t.cExp} ${esc(CERT.exp)}</span></div></div><div class="setpad"><button class="btn red" data-act="rm">${t.cRm}</button>${NOTE ? `<p class="okn">${esc(NOTE)}</p>` : ""}</div>`;
  } else {
    b.innerHTML = `<div class="setrow"><div class="ic" style="--g:linear-gradient(135deg,#ff9500,#ff3b30)">🔒</div><div class="info"><b>${t.cNone}</b><span>${t.cT}</span></div></div><div class="setpad">
    <label class="drop"><span>${t.cA}</span><em id="n12">${F.p12 ? esc(F.p12.name) : "—"}</em><input id="f12" type="file" accept=".p12,.pfx"></label>
    <input id="cpw" class="pw" type="password" placeholder="${t.cPw}" autocomplete="off" ${F.p12 ? "" : "hidden"}>
    <label class="drop"><span>${t.cB}</span><em id="npr">${F.prov ? esc(F.prov.name) : "—"}</em><input id="fpr" type="file" accept=".mobileprovision"></label>
    <p id="cmsg" role="alert"></p><button class="btn" data-act="go">${t.cGo}</button></div>`;
  }
}

async function save(info, pv, msgKey) {
  let id = "local";
  if (SITE.signApi) {
    try {
      const fd = new FormData();
      fd.append("p12", F.p12); fd.append("profile", F.prov); fd.append("password", pv);
      const r = await fetch(SITE.signApi + "/certs", { method: "POST", body: fd });
      if (!r.ok) throw 0;
      id = (await r.json()).id;
    } catch (_) { return say("cSrv"); }
  }
  fails = 0;
  CERT = Object.assign({ id }, info);
  try { localStorage.setItem(CK, JSON.stringify(CERT)); } catch (_) {}
  NOTE = T[L][msgKey];
  renderCert(); render();
}

async function check() {
  if (Date.now() < lockUntil) return say("cLock");
  if (!F.p12) return say("cNoP12");
  const nm = F.p12.name.toLowerCase(), pv = $("cpw").value, isCer = /\.(cer|crt|pem|der)$/.test(nm);
  let raw, asn;
  try { raw = await bin(F.p12); } catch (e) { return say("cBad"); }
  try { asn = forge.asn1.fromDer(raw, { strict: false, parseAllBytes: false }); } catch (e) { return say(isCer ? "cCer" : "cBad"); }

  let p12;
  try {
    p12 = forge.pkcs12.pkcs12FromAsn1(asn, false, pv);
  } catch (e) {
    const msg = (e.message || "").toLowerCase();
    if (isCer) return say("cCer");
    if (!pv) { $("cpw").hidden = false; $("cpw").focus(); return say("cNeedPass"); }
    if (msg.includes("password") || msg.includes("mac") || msg.includes("verified") || msg.includes("decrypt") || msg.includes("padding")) {
      const k = nm + "\0" + pv, rep = tried.has(k);
      tried.add(k);
      if (++fails >= 5) { fails = 0; lockUntil = Date.now() + 3e4; }
      return say(rep ? "cRepeat" : "cWrong");
    }
    return say("cBad");
  }

  const O = forge.pki.oids, gb = ty => p12.getBags({ bagType: ty })[ty] || [];
  const keys = [...gb(O.pkcs8ShroudedKeyBag), ...gb(O.keyBag)];
  if (!keys.length) return say("cNoKey");
  if (!keys[0].key) {
    if (!pv) { $("cpw").hidden = false; $("cpw").focus(); return say("cNeedPass"); }
    return say("cWrong");
  }

  const cb = gb(O.certBag).filter(b => b.cert);
  if (!cb.length) return say("cBad");
  const pickCert = cb.find(b => b.attributes && b.attributes.localKeyId) || cb.find(b => /iPhone|Apple/.test(cn(b.cert.subject, "CN"))) || cb[0];
  const cert = pickCert.cert;
  if (cert.validity.notAfter < new Date()) return say("cExpired");

  if (!F.prov) return say("cNoProv");
  const pb = await bin(F.prov), i = pb.indexOf("<?xml"), j = pb.indexOf("</plist>");
  if (i < 0 || j < 0) return say("cProvBad");
  const d = new DOMParser().parseFromString(pb.slice(i, j + 8), "text/xml").querySelector("plist>dict");
  if (!d) return say("cProvBad");
  const kv = {};
  [...d.children].forEach((e, k, a) => { if (e.tagName === "key") kv[e.textContent] = a[k + 1]; });
  if (!kv.DeveloperCertificates) return say("cProvBad");
  if (kv.ExpirationDate && new Date(kv.ExpirationDate.textContent) < new Date()) return say("cProvExp");

  const want = hex(cert.serialNumber), der = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
  const ok = [...kv.DeveloperCertificates.children].some(x => {
    try {
      const b = forge.util.decode64(x.textContent);
      return b === der || hex(forge.pki.certificateFromAsn1(forge.asn1.fromDer(b)).serialNumber) === want;
    } catch (_) { return false; }
  });
  if (!ok) return say("cMismatch");

  return save({ name: cn(cert.subject, "CN") || cn(cert.subject, "O"), exp: cert.validity.notAfter.toISOString().slice(0, 10) }, pv, "cDone");
}

document.addEventListener("change", e => {
  const i = e.target;
  if (i.id === "f12") {
    F.p12 = i.files[0] || null;
    $("n12").textContent = F.p12 ? F.p12.name : "—";
    if (F.p12) { $("cpw").hidden = false; $("cpw").focus(); }
  }
  if (i.id === "fpr") {
    F.prov = i.files[0] || null;
    $("npr").textContent = F.prov ? F.prov.name : "—";
  }
});
