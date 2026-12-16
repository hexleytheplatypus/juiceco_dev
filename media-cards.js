/* Shared capture cards for the system galleries and media library. */
(() => {
  const { lang, label, text } = globalThis.ConsolesLocale;
  const asset = (path) => `assets/media/catalog/${path}`;
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  const shortDate = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", timeZone: "UTC" });
  function buildLabel(build) {
    if (!build) return "";
    if (build === "November 29 macOS development build") {
      return ["macOS", text("devBuild"), shortDate.format(Date.UTC(2026, 10, 29))].join(" · ");
    }
    return text("build", { build });
  }

  function icon(path) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const shape = document.createElementNS(svg.namespaceURI, "path");
    shape.setAttribute("d", path);
    shape.setAttribute("fill", "none");
    shape.setAttribute("stroke", "currentColor");
    shape.setAttribute("stroke-width", "2.2");
    shape.setAttribute("stroke-linecap", "round");
    shape.setAttribute("stroke-linejoin", "round");
    svg.append(shape);
    return svg;
  }

  function gameCard(game, { photos = false, headingLevel = "h3" } = {}) {
    const { takes = [game] } = game;
    const title = game.interface ? label(game.title) : game.title;
    const card = element("article", "", "catalog-game");
    const viewport = element("div", "", "catalog-viewport");
    const heading = element(headingLevel, title, "catalog-title");
    const caption = element("div", "", "catalog-caption");
    const actions = element("div", "", "capture-links");
    const details = element("p", "", "capture-details");
    const still = element("a", text("open"));
    const videoLink = element("a", text("download"));
    if (document.body.classList.contains("media-library")) {
      still.prepend(icon("M13 4h7v7M20 4 10 14M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"));
      videoLink.prepend(icon("M12 3v12M7 10l5 5 5-5M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"));
    }
    const sequence = element("select");
    sequence.setAttribute("aria-label", text("from", { title }));
    still.target = "_blank";
    still.rel = "noopener";
    still.setAttribute("aria-label", text("newTab", { title }));
    videoLink.download = "";
    videoLink.setAttribute("aria-label", text("getVideo", { title }));

    function show(take) {
      const images = take.screenshots || (take.image ? [take.image] : []);
      const activeVideo = take.video && !photos;
      const player = element(activeVideo ? "video" : "img", "", "catalog-player");
      if (activeVideo) {
        player.controls = true;
        player.playsInline = true;
        player.preload = "none";
        if (images.length) player.poster = asset(images[0]);
        player.src = asset(take.video);
        player.setAttribute("aria-label", `${title} — ${label(take.label)}`);
      } else if (images.length) {
        player.src = asset(images[0]);
        player.alt = `${title} — ${label(take.label)}`;
        player.loading = "lazy";
      }
      viewport.querySelector("video")?.pause();
      viewport.replaceChildren(player);
      still.hidden = !images.length;
      sequence.hidden = images.length < 2;
      sequence.replaceChildren(...images.map((_, index) => new Option(text("shot", { index: index + 1, total: images.length }), index)));
      function pick(index) {
        if (!images[index]) return;
        still.href = asset(images[index]);
        if (!activeVideo) player.src = still.href;
      }
      sequence.onchange = () => pick(sequence.selectedIndex);
      pick(0);
      videoLink.hidden = !take.video;
      if (take.video) {
        videoLink.href = asset(take.video);
        const filename = [game.title, take.device, take.hud].filter(Boolean).join(" ")
          .normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
          .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        videoLink.download = `${filename || "consoles-video"}.mp4`;
      }
      const seconds = take.duration && Math.round(take.duration);
      const time = seconds && `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
      details.textContent = [
        label(take.device ? take.content : take.capture), buildLabel(take.build),
        time, take.audio === true && text("audio"),
      ].filter(Boolean).join(" · ");
      details.hidden = !details.textContent;
    }

    if (takes.length > 1) {
      const choices = element("select");
      choices.setAttribute("aria-label", text("capture", { title }));
      takes.forEach((take, index) => {
        const repeated = takes.some((other, i) => i !== index && other.label === take.label);
        const qualifier = repeated && [buildLabel(take.build), take.duration && `${Math.round(take.duration)}s`].filter(Boolean).join(", ");
        choices.add(new Option(qualifier ? `${label(take.label)} (${qualifier})` : label(take.label), index));
      });
      choices.onchange = () => show(takes[choices.selectedIndex]);
      caption.append(choices);
    } else {
      caption.append(element("span", label(takes[0].label)));
    }
    actions.append(sequence, still, videoLink);
    caption.append(details, actions);
    show(takes[0]);
    card.append(viewport, heading, caption);
    return card;
  }

  function exclusivePlayback(container) {
    container.addEventListener("play", (event) => {
      for (const player of container.querySelectorAll("video")) {
        if (player !== event.target && !player.paused) player.pause();
      }
    }, true);
  }

  globalThis.ConsolesMedia = { asset, element, exclusivePlayback, gameCard, buildLabel };
})();
