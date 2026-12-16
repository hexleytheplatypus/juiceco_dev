(() => {
  const { lang, label, text: t, preserveState } = globalThis.ConsolesLocale;
  const library = globalThis.CONSOLES_MEDIA_LIBRARY;
  const status = document.getElementById("capture-results-count");
  if (!library) {
    status.textContent = t("unavailable");
    return;
  }
  const { asset, buildLabel, element, exclusivePlayback, gameCard } = globalThis.ConsolesMedia;
  const { systems } = library;
  const games = library.games;
  const bar = document.querySelector(".bar");
  const updateBar = () => bar.classList.toggle("scrolled", window.scrollY > 4);
  window.addEventListener("scroll", updateBar, { passive: true });
  updateBar();
  const homeLinks = [...document.querySelectorAll("a[data-home]")];
  const home = new URL(homeLinks[0].href);
  function destination(id) {
    const url = new URL(home);
    if (id && id !== "app") url.searchParams.set("system", id);
    return url;
  }

  const form = document.getElementById("library-filters");
  const search = form.elements.namedItem("q");
  const system = form.elements.namedItem("system");
  const platform = form.elements.namedItem("platform");
  const kind = form.elements.namedItem("kind");
  const hud = form.elements.namedItem("hud");
  const container = document.getElementById("capture-results");
  const empty = document.getElementById("capture-empty");
  const more = document.getElementById("capture-more");
  const count = new Intl.NumberFormat(lang);
  const plurals = new Intl.PluralRules(lang);
  const availableSystems = new Set(games.map((game) => game.system));
  const platforms = new Set(games.flatMap((game) => game.takes.map((take) => take.platform).filter(Boolean)));
  Object.entries(systems)
    .filter(([id]) => availableSystems.has(id))
    .sort((a, b) => label(a[1]).localeCompare(label(b[1]), lang))
    .forEach(([id, name]) => system.add(new Option(label(name), id)));
  [...platforms].sort().forEach((name) => platform.add(new Option(label(name), name)));

  const parameters = new URLSearchParams(location.search);
  // Legacy flavor links use dc. Long slugs otherwise match normalized system names.
  const key = parameters.get("system")?.toLowerCase();
  const slug = name => name.toLowerCase().normalize("NFKD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, "-");
  const alias = key === "dc" ? "dreamcast" : Object.keys(systems).find(id => slug(systems[id]) === key);
  if (key) parameters.set("system", availableSystems.has(key) ? key : alias || "");
  for (const control of [search, system, platform, kind, hud]) {
    const value = parameters.get(control.name);
    if (value && (control === search || [...control.options].some((option) => option.value === value))) {
      control.value = value;
    }
  }
  const stills = new Set(games.flatMap((game) => game.takes.flatMap((take) => take.screenshots)));
  const videos = new Set(games.flatMap((game) => game.takes.flatMap((take) => take.video ? [take.video] : [])));
  const totals = document.getElementById("library-totals");
  totals.textContent = t("totals", { videos: count.format(videos.size), photos: count.format(stills.size) });
  totals.hidden = false;
  const feature = document.getElementById("library-feature");
  const screen = document.getElementById("feature-screen");
  const featureLink = document.getElementById("feature-link");
  let currentSystem;
  function presentSystem(id) {
    if (currentSystem === id) return;
    currentSystem = id;
    for (const link of homeLinks) {
      const url = destination(id);
      url.hash = link.hash;
      link.href = url.href;
    }
    // Keep the reviewed Apple TV performance clip for All Systems. A selected
    // system leads with its own recording, or a still if there is no video.
    const choices = games.filter(game => game.system === (id || "ps2"));
    const game = (!id && choices.find(g => g.title === "Tekken Tag Tournament"))
      || choices.find(g => !g.interface && g.takes.some(take => take.video))
      || choices[0];
    if (!game) { feature.hidden = true; return; }
    const take = (!id && game.takes.find(t => t.device === "A12 Apple TV" && t.hud === "Metal HUD"))
      || game.takes.find(t => t.video && t.image)
      || game.takes[0];
    const title = game.interface ? label(game.title) : game.title;
    const meta = [label(systems[game.system]), label(take.label), buildLabel(take.build)].filter(Boolean).join(" · ");
    const alt = title + " — " + meta;
    const poster = take.image || take.screenshots?.[0];
    const player = element(take.video ? "video" : "img");
    player.id = "feature-image";
    if (take.video) {
      player.controls = true;
      player.playsInline = true;
      player.preload = "none";
      if (poster) player.poster = asset(poster);
      player.src = asset(take.video);
      player.setAttribute("aria-label", alt);
    } else if (poster) {
      player.src = asset(poster);
      player.alt = alt;
    }
    screen.querySelector("video")?.pause();
    screen.replaceChildren(player);
    document.getElementById("feature-title").textContent = title;
    document.getElementById("feature-subtitle").textContent = meta;
    const target = new URL(location.href);
    target.search = new URLSearchParams({ system: game.system, q: game.title }).toString();
    target.hash = "browse";
    featureLink.href = target.href;
    feature.hidden = false;
  }

  const normalize = (text) => String(text ?? "").normalize("NFD")
    .replace(/\p{Diacritic}/gu, "").toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const pageSize = 15;
  let matches = [];
  let shown = 0;
  const groups = new Map();
  function appendPage() {
    for (const game of matches.slice(shown, shown + pageSize)) {
      if (!groups.has(game.system)) {
        const section = element("section", "", "library-system");
        const heading = element("h3", label(systems[game.system]), "library-system-title");
        if (game.system !== "app") {
          const symbol = element("img");
          const glyph = ["32x", "scd"].includes(game.system) ? "gen" : game.system;
          symbol.src = "assets/systems/" + glyph + ".svg";
          symbol.alt = "";
          heading.prepend(symbol);
        }
        heading.id = `library-system-${game.system}`;
        section.setAttribute("aria-labelledby", heading.id);
        const grid = element("div", "", "catalog-games");
        section.append(heading, grid);
        container.append(section);
        groups.set(game.system, grid);
      }
      groups.get(game.system).append(gameCard(game, { photos: kind.value === "photo", headingLevel: "h4" }));
    }
    shown = Math.min(shown + pageSize, matches.length);
    more.hidden = shown >= matches.length;
  }

  function filters() {
    const next = new URLSearchParams();
    for (const control of [search, system, platform, kind, hud]) {
      if (control.value.trim()) next.set(control.name, control.value.trim());
    }
    return next;
  }

  function render() {
    presentSystem(system.value);
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    matches = games.flatMap((game) => {
      if ((system.value && game.system !== system.value) || (kind.value === "interface" && !game.interface)) return [];
      const takes = game.takes.filter((take) => {
        if ((platform.value && take.platform !== platform.value) || (hud.value && take.hud !== hud.value)) return false;
        if ((kind.value === "video" && !take.video) || (kind.value === "photo" && !take.screenshots.length)) return false;
        const text = normalize([game.title, game.edition, systems[game.system], take.device,
          take.platform, take.hud, take.content, buildLabel(take.build), label(game.title), label(systems[game.system]),
          label(take.platform), label(take.label), label(take.content)].filter(Boolean).join(" "));
        return terms.every((term) => text.includes(term));
      });
      return takes.length ? [{ ...game, takes }] : [];
    });
    status.textContent = t(plurals.select(matches.length) === "one" ? "one" : "many", { count: count.format(matches.length) });
    empty.hidden = Boolean(matches.length);
    container.querySelectorAll("video").forEach(player => player.pause());
    container.replaceChildren();
    groups.clear();
    shown = 0;
    appendPage();
    const next = filters();
    preserveState(next);
    if (location.protocol !== "file:") {
      history.replaceState(null, "", `${location.pathname}${next.size ? "?" + next : ""}${location.hash}`);
    }
  }

  // file URLs cannot use history.replaceState. Reapply filters when the
  // language menu opens so a jump to #browse never clears a local search.
  document.querySelector(".languages").addEventListener("toggle", () => preserveState(filters()));
  search.addEventListener("input", render);
  for (const select of [system, platform, kind, hud]) select.addEventListener("change", render);
  form.addEventListener("submit", (event) => { event.preventDefault(); render(); });
  more.addEventListener("click", () => {
    const countBefore = shown;
    appendPage();
    if (more.hidden) {
      const nextCard = container.querySelectorAll(".catalog-game")[countBefore];
      if (nextCard) { nextCard.tabIndex = -1; nextCard.focus(); }
    }
  });
  exclusivePlayback(document.querySelector("main"));
  render();
})();
