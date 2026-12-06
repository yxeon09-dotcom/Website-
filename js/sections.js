// بەشەکانی ماڵپەڕ. بۆ گۆڕینی ناو یان ڕەنگ تەنها ئێرە دەستکاری بکە.
// هەر ئەپێک لە app.json بە "section": "free" | "vip" | "tools" | "other" دەچێتە بەشی خۆی.

const ART = {
  // دیاری (FREE HACKS)
  free: `<svg viewBox="0 0 120 120"><rect x="22" y="54" width="76" height="52" rx="10" fill="#fff" fill-opacity=".92"/><rect x="14" y="38" width="92" height="24" rx="9" fill="#fff"/><rect x="53" y="38" width="14" height="68" fill="#000" fill-opacity=".16"/><path d="M60 38C48 10 18 18 31 35c7 6 21 3 29 3z" fill="#fff"/><path d="M60 38C72 10 102 18 89 35c-7 6-21 3-29 3z" fill="#fff"/><circle cx="60" cy="38" r="7" fill="#000" fill-opacity=".18"/><path d="M99 8l3.4 9 9 3.4-9 3.4-3.4 9-3.4-9-9-3.4 9-3.4z" fill="#fff"/><path d="M14 70l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" fill="#fff" fill-opacity=".8"/></svg>`,
  // تاج (VIP HACK)
  vip: `<svg viewBox="0 0 120 120"><path d="M16 92L8 40l31 22 21-38 21 38 31-22-8 52z" fill="#fff"/><rect x="16" y="96" width="88" height="12" rx="6" fill="#fff" fill-opacity=".88"/><circle cx="8" cy="38" r="6.5" fill="#fff"/><circle cx="60" cy="20" r="7.5" fill="#fff"/><circle cx="112" cy="38" r="6.5" fill="#fff"/><circle cx="36" cy="102" r="3.4" fill="#000" fill-opacity=".22"/><circle cx="60" cy="102" r="3.4" fill="#000" fill-opacity=".22"/><circle cx="84" cy="102" r="3.4" fill="#000" fill-opacity=".22"/><path d="M60 52l9 12-9 14-9-14z" fill="#000" fill-opacity=".16"/><path d="M100 6l2.6 7 7 2.6-7 2.6-2.6 7-2.6-7-7-2.6 7-2.6z" fill="#fff"/></svg>`,
  // ئامراز (TOOLS)
  tools: `<svg viewBox="0 0 120 120"><g transform="translate(52 66)"><g fill="#fff"><rect x="-8" y="-46" width="16" height="18" rx="4"/><rect x="-8" y="-46" width="16" height="18" rx="4" transform="rotate(45)"/><rect x="-8" y="-46" width="16" height="18" rx="4" transform="rotate(90)"/><rect x="-8" y="-46" width="16" height="18" rx="4" transform="rotate(135)"/><rect x="-8" y="-46" width="16" height="18" rx="4" transform="rotate(180)"/><rect x="-8" y="-46" width="16" height="18" rx="4" transform="rotate(225)"/><rect x="-8" y="-46" width="16" height="18" rx="4" transform="rotate(270)"/><rect x="-8" y="-46" width="16" height="18" rx="4" transform="rotate(315)"/><circle r="34"/></g><circle r="14" fill="#000" fill-opacity=".24"/></g><g transform="translate(94 28)"><g fill="#fff" fill-opacity=".9"><rect x="-4" y="-22" width="8" height="9" rx="2.5"/><rect x="-4" y="-22" width="8" height="9" rx="2.5" transform="rotate(60)"/><rect x="-4" y="-22" width="8" height="9" rx="2.5" transform="rotate(120)"/><rect x="-4" y="-22" width="8" height="9" rx="2.5" transform="rotate(180)"/><rect x="-4" y="-22" width="8" height="9" rx="2.5" transform="rotate(240)"/><rect x="-4" y="-22" width="8" height="9" rx="2.5" transform="rotate(300)"/><circle r="16"/></g><circle r="6" fill="#000" fill-opacity=".24"/></g></svg>`,
  // هی تر (Other)
  other: `<svg viewBox="0 0 120 120"><rect x="12" y="12" width="44" height="44" rx="13" fill="#fff"/><rect x="64" y="12" width="44" height="44" rx="13" fill="#fff" fill-opacity=".72"/><rect x="12" y="64" width="44" height="44" rx="13" fill="#fff" fill-opacity=".72"/><circle cx="86" cy="86" r="23" fill="#fff"/><path d="M86 74v24M74 86h24" stroke="#000" stroke-opacity=".22" stroke-width="7" stroke-linecap="round"/><path d="M106 6l2.4 6.4 6.4 2.4-6.4 2.4-2.4 6.4-2.4-6.4-6.4-2.4 6.4-2.4z" fill="#fff"/></svg>`
};

// تابی «هەموو»
ART.all = `<svg viewBox="0 0 120 120"><rect x="14" y="14" width="40" height="40" rx="12" fill="#fff"/><rect x="66" y="14" width="40" height="40" rx="12" fill="#fff" fill-opacity=".8"/><rect x="14" y="66" width="40" height="40" rx="12" fill="#fff" fill-opacity=".8"/><rect x="66" y="66" width="40" height="40" rx="12" fill="#fff" fill-opacity=".6"/></svg>`;
const ALL = { id: "all", c: "#8196e0", art: ART.all, name: { ku: "هەموو", ar: "الكل", en: "All", tr: "Tümü" } };

const SECTIONS = [
  { id: "free", name: "FREE HACKS", c: "#3fae8a", art: ART.free,
    sub: { ku: "بێبەرامبەر بۆ هەمووان", ar: "مجاني للجميع", en: "Free for everyone", tr: "Herkese ücretsiz" } },
  { id: "vip", name: "VIP HACK", c: "#cf9a3e", art: ART.vip,
    sub: { ku: "تایبەت و پێشکەوتوو", ar: "حصري ومتقدم", en: "Exclusive & advanced", tr: "Özel ve gelişmiş" } },
  { id: "tools", name: "TOOLS", c: "#5b87d9", art: ART.tools,
    sub: { ku: "ئامرازی بەسوود", ar: "أدوات مفيدة", en: "Handy utilities", tr: "Kullanışlı araçlar" } },
  { id: "other", name: "Other", c: "#9578d6", art: ART.other,
    sub: { ku: "هەموو شتێکی تر", ar: "كل شيء آخر", en: "Everything else", tr: "Diğer her şey" } }
];
const secOf = a => SECTIONS.some(s => s.id === a.section) ? a.section : "other";
