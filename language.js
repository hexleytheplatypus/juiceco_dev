// Templates render the page and its links statically. Localize the shared capture
// catalog here so switching regions never duplicates footage or changes filter IDs.
(() => {
  const lang = document.documentElement.lang;
  const words = JSON.parse(document.getElementById("translations").textContent);
  const text = (key, fields = {}) => words[key].replace(/\{(\w+)\}/g, (_, name) => fields[name]);
  const names = {
    "And friends": "friends", "Without HUD": "clean", "Consoles interface": "interface",
    "Attract mode": "attract", "Game demonstration": "demo", "Game intro": "intro",
    "Game menus": "menus", "Gameplay": "gameplay", "Performance comparison": "performance",
    "Scripted gameplay": "scripted", "Device comparison": "compare", "Multiple platforms": "multiple",
    "Apple Vision Pro simulator": "xrSim", "iPad Pro 13-inch (M5) simulator": "padSim",
    "Emulator replay render": "replay", "Game library": "library", "Purchase and storage settings": "purchase",
    "Save and storage settings": "storage",
    "Genesis": "gen", "Sega CD": "scd",
  };
  const regional = lang === "ja-JP" ? {
    Nintendo: "任天堂", Sega: "セガ", Sony: "ソニー", NES: "ファミコン（NES）",
    "Super NES": "スーパーファミコン", "Famicom Disk System": "ディスクシステム",
    "Game Boy": "ゲームボーイ", "Game Boy Color": "ゲームボーイカラー",
    "Game Boy Advance": "ゲームボーイアドバンス", "Virtual Boy": "バーチャルボーイ",
    GameCube: "ゲームキューブ", "Nintendo DS": "ニンテンドーDS", "Nintendo 3DS": "ニンテンドー3DS",
    Dreamcast: "ドリームキャスト", Saturn: "セガサターン", "Game Gear": "ゲームギア",
    "TurboGrafx-16": "PCエンジン", "TurboGrafx-CD": "CD-ROM²",
    PlayStation: "プレイステーション", "PlayStation 2": "プレイステーション2",
  } : {};
  function label(value) {
    if (!value) return value;
    if (value.includes(" · ")) return value.split(" · ").map(label).join(" · ");
    if (value.endsWith(" in Consoles")) return text("inApp", { system: label(value.slice(0, -12)) });
    if (Object.hasOwn(regional, value)) return regional[value];
    if (Object.hasOwn(names, value)) return text(names[value]);
    return value;
  }

  const picker = document.querySelector(".languages");
  const languageLinks = picker.querySelectorAll("a[hreflang]");
  function preserveState(params = new URLSearchParams(location.search)) {
    for (const link of languageLinks) {
      link.search = params.toString();
      link.hash = location.hash;
    }
  }
  preserveState();
  window.addEventListener("hashchange", () => preserveState());
  document.addEventListener("click", (event) => {
    if (!picker.contains(event.target)) picker.open = false;
  });
  picker.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      picker.open = false;
      picker.querySelector("summary").focus();
    }
  });
  globalThis.ConsolesLocale = { lang, text, label, preserveState };
})();
