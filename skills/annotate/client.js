// Overlay injected by server.mjs. Pick an element (mouse, touch or keyboard),
// write a note; every change is saved through POST /__annotate/notes.
// `Send to ${agent}` (POST /__annotate/send) tells a waiting assistant to start.
// The inspector (a side panel) shows the element, the page's contrast, its
// palette and the notes. color.js is served in front of this file.
(() => {
  if (window.__annotate) return;
  window.__annotate = true;

  const agent = document.currentScript?.dataset.agent === "Codex" ? "Codex" : "Claude";
  const es = navigator.language.startsWith("es");
  const T = es
    ? { annotate: "Anotar", pick: "Elige un elemento", pickHelp: "Clic en un elemento, o flechas y Enter. Esc cancela.", page: "Nota de página",
        notes: "Notas", note: "Nota", hint: "Qué cambiar aquí…", keys: "Ctrl+Enter guarda · Esc cancela", parent: "Ampliar al contenedor",
        del: "Borrar", cancel: "Cancelar", save: "Guardar", empty: "Sin notas. Pulsa «Anotar» y elige un elemento.", view: "Ver",
        go: "Ir a la página", move: "Mover la barra al otro lado", saved: "Nota guardada", deleted: "Nota borrada",
        failed: "No se pudo guardar. ¿Sigue abierta la sesión?", copy: "Copiar notas como texto", copied: "Notas copiadas: pégalas en tu asistente",
        noCopy: "No se pudo copiar", send: `Enviar a ${agent}`, sent: `Enviado: ${agent} empieza con las notas`,
        noSend: "No se pudo enviar. ¿Sigue abierta la sesión?",
        queued: `${agent} está ocupado o no escucha. Si no empieza, pídeselo en el chat.`, missing: "elemento no encontrado", dialog: "Nota para", shortcut: "Alt+A",
        contrast: "Contraste", on: "sobre", fails: "no pasa AA", needs: "AA pide", large: "texto grande",
        imageBg: "Contraste: fondo con imagen o degradado, revísalo a ojo",
        added: (n) => (n === 1 ? "1 nota de contraste nueva" : `${n} notas de contraste nuevas`),
        clean: "Sin problemas de contraste nuevos en esta página",
        unchecked: (n) => ` · ${n} ${n === 1 ? "texto sobre imagen o degradado sin comprobar" : "textos sobre imagen o degradado sin comprobar"}`,
        contrastNote: (m, fix, more) => `Contraste insuficiente: ${m.ratio}:1 (texto ${m.fg} sobre ${m.bg}). AA pide ${m.need}:1${m.large ? " para texto grande" : ""}.`
          + (fix ? ` Con el texto en ${fix} llegaría.` : "")
          + (more ? ` ${more === 1 ? "Otro elemento de la página usa" : `Otros ${more} elementos de la página usan`} los mismos colores.` : ""),
        // Inspector
        inspector: "Inspector", inspectorKey: "Alt+I", openInspector: "Abrir el inspector", closeInspector: "Cerrar el inspector",
        dock: "Anclar", dockHint: "Anclado: la web se estrecha para dejarle sitio. Suelto: flota encima de la web.",
        tabElement: "Elemento", tabPage: "Página", tabPalette: "Paleta", tabNotes: "Notas",
        nothing: "Pulsa «Anotar» y pasa por encima de un elemento, o abre una nota.",
        selector: "Selector", size: "Tamaño", font: "Fuente", text: "Texto", background: "Fondo", border: "Borde",
        margin: "Margen", padding: "Relleno", transparent: "transparente", seen: "detrás", imageOrGradient: "imagen o degradado",
        noToken: "sin token",
        remeasure: "Volver a medir", makeNotes: "Crear notas de contraste",
        texts: (n) => `${n} ${n === 1 ? "texto medido" : "textos medidos"}`, notMeasured: "sin medir",
        allPass: "Todos los textos medidos pasan AA.",
        failing: "No pasan AA", elements: (n) => `${n} ${n === 1 ? "elemento" : "elementos"}`, wouldPass: "pasaría con",
        uncheckedHint: "Los textos sobre imagen o degradado no se pueden medir: revísalos a ojo.",
        colors: (n) => `${n} ${n === 1 ? "color" : "colores"}`, withToken: "con token",
        nearGroups: (n) => `${n} ${n === 1 ? "grupo casi igual" : "grupos casi iguales"}`,
        near: "Casi iguales", nearHint: "Tan parecidos que seguramente deberían ser uno.", unify: "Nota para unificar",
        used: "Colores usados", roleText: "texto", roleBg: "fondo", roleBorder: "borde",
        propose: "Nota: proponer una paleta", proposeHint: `Pide a ${agent} una paleta coherente a partir de esta, aplicada a los tokens.`,
        uses: (n) => `${n} ${n === 1 ? "uso" : "usos"}`, unifyAdded: "Nota para unificar creada", proposeAdded: "Nota de paleta creada",
        already: "Ya hay una nota igual",
        unifyNote: (list) => `Colores casi iguales: ${list}. Seguramente deberían ser uno: unifícalos en un solo color, el del token si ya existe.`,
        proposeNote: (list) => "Propón una paleta coherente a partir de los colores actuales de la página y aplícala a los tokens de color del proyecto "
          + "(créalos si no existen): conserva la identidad, une los colores casi iguales y asegura que el texto pase AA. "
          + `Colores actuales, de más a menos usados: ${list}.`,
        countNotes: (n) => `${n} ${n === 1 ? "nota" : "notas"}`, countFails: (n) => `${n} ${n === 1 ? "fallo" : "fallos"} de contraste`,
        countColors: (n) => `${n} ${n === 1 ? "color" : "colores"}` }
    : { annotate: "Annotate", pick: "Pick an element", pickHelp: "Click an element, or use the arrow keys and Enter. Esc cancels.", page: "Page note",
        notes: "Notes", note: "Note", hint: "What to change here…", keys: "Ctrl+Enter saves · Esc cancels", parent: "Widen to the container",
        del: "Delete", cancel: "Cancel", save: "Save", empty: "No notes yet. Press “Annotate” and pick an element.", view: "View",
        go: "Go to page", move: "Move the bar to the other side", saved: "Note saved", deleted: "Note deleted",
        failed: "Could not save. Is the session still open?", copy: "Copy notes as text", copied: "Notes copied: paste them into your assistant",
        noCopy: "Could not copy", send: `Send to ${agent}`, sent: `Sent: ${agent} is starting on the notes`,
        noSend: "Could not send. Is the session still open?",
        queued: `${agent} is busy or not listening. If it does not start, ask it in the chat.`, missing: "element not found", dialog: "Note for", shortcut: "Alt+A",
        contrast: "Contrast", on: "on", fails: "fails AA", needs: "AA needs", large: "large text",
        imageBg: "Contrast: image or gradient background, check it by eye",
        added: (n) => (n === 1 ? "1 new contrast note" : `${n} new contrast notes`),
        clean: "No new contrast problems on this page",
        unchecked: (n) => ` · ${n} ${n === 1 ? "text" : "texts"} on an image or gradient not checked`,
        contrastNote: (m, fix, more) => `Low contrast: ${m.ratio}:1 (text ${m.fg} on ${m.bg}). AA needs ${m.need}:1${m.large ? " for large text" : ""}.`
          + (fix ? ` Text in ${fix} would pass.` : "")
          + (more ? ` ${more === 1 ? "One more element on the page uses" : `${more} more elements on the page use`} the same colours.` : ""),
        // Inspector
        inspector: "Inspector", inspectorKey: "Alt+I", openInspector: "Open the inspector", closeInspector: "Close the inspector",
        dock: "Dock", dockHint: "Docked: the page narrows to make room for it. Undocked: it floats over the page.",
        tabElement: "Element", tabPage: "Page", tabPalette: "Palette", tabNotes: "Notes",
        nothing: "Press “Annotate” and move over an element, or open a note.",
        selector: "Selector", size: "Size", font: "Font", text: "Text", background: "Background", border: "Border",
        margin: "Margin", padding: "Padding", transparent: "transparent", seen: "behind", imageOrGradient: "image or gradient",
        noToken: "no token",
        remeasure: "Measure again", makeNotes: "Make contrast notes",
        texts: (n) => `${n} ${n === 1 ? "text" : "texts"} measured`, notMeasured: "not measured",
        allPass: "Every measured text passes AA.",
        failing: "Fail AA", elements: (n) => `${n} ${n === 1 ? "element" : "elements"}`, wouldPass: "would pass with",
        uncheckedHint: "Texts on an image or gradient cannot be measured: check them by eye.",
        colors: (n) => `${n} ${n === 1 ? "colour" : "colours"}`, withToken: "with a token",
        nearGroups: (n) => `${n} near-identical ${n === 1 ? "group" : "groups"}`,
        near: "Near-identical", nearHint: "So alike they are probably meant to be one.", unify: "Note to unify",
        used: "Colours in use", roleText: "text", roleBg: "background", roleBorder: "border",
        propose: "Note: propose a palette", proposeHint: `Asks ${agent} for a coherent palette based on this one, applied to the tokens.`,
        uses: (n) => `${n} ${n === 1 ? "use" : "uses"}`, unifyAdded: "Note to unify made", proposeAdded: "Palette note made",
        already: "There is already a note like that",
        unifyNote: (list) => `Near-identical colours: ${list}. They are probably meant to be one: unify them into a single colour, the token's if there is one.`,
        proposeNote: (list) => "Propose a coherent palette based on the page's current colours and apply it to the project's colour tokens "
          + "(create them if there are none): keep the identity, merge the near-identical colours and make sure text passes AA. "
          + `Current colours, most used first: ${list}.`,
        countNotes: (n) => `${n} ${n === 1 ? "note" : "notes"}`, countFails: (n) => `${n} contrast ${n === 1 ? "failure" : "failures"}`,
        countColors: (n) => `${n} ${n === 1 ? "colour" : "colours"}` };

  const host = document.createElement("div");
  host.style.cssText = "position:absolute;top:0;left:0;width:0;height:0;z-index:2147483647";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>
      * { box-sizing: border-box; font: 15px/1.4 system-ui, sans-serif; }
      /* Yellow on a dark ring: visible over any page colour. */
      .hl { position: absolute; pointer-events: none; display: none; border-radius: 2px; outline: 3px solid #facc15;
            box-shadow: 0 0 0 6px #111, inset 0 0 0 9999px rgb(250 204 21 / .18); }
      .tag { position: absolute; left: -3px; top: calc(100% + 10px); padding: 3px 8px; border-radius: 6px; background: #111; color: #fff;
             font-size: 13px; white-space: nowrap; box-shadow: 0 0 0 1px #fff; }
      .tag.above { top: auto; bottom: calc(100% + 10px); }
      .tag:empty { display: none; }
      i.sw { display: inline-block; width: 12px; height: 12px; margin-right: 3px; border: 1px solid #fff; vertical-align: -1px; }
      b { font-size: inherit; font-weight: 700; }
      .fail { color: #fca5a5; }
      .pin { position: absolute; min-width: 28px; height: 28px; padding: 0 6px; border: 2px solid #111; border-radius: 14px;
             background: #facc15; color: #111; font-weight: 700; cursor: pointer; transform: translate(-24px, -16px);
             box-shadow: 0 0 0 2px #fff; }
      .ui { position: fixed; bottom: 16px; right: 16px; display: grid; gap: 8px; justify-items: end;
            width: min(380px, calc(100vw - 32px)); pointer-events: none; }
      .ui.left { right: auto; left: 16px; justify-items: start; }
      .ui > * { pointer-events: auto; }
      .bar, .pop, .side, .strip { background: #111; color: #fff; box-shadow: 0 4px 20px rgb(0 0 0 / .4); }
      .bar, .pop { border-radius: 10px; }
      .bar { display: flex; flex-wrap: wrap; gap: 6px; padding: 6px; }
      .pop { width: 100%; padding: 12px; }
      button { min-height: 40px; border: 0; border-radius: 6px; padding: 0 14px; background: #2e2e2e; color: #fff; cursor: pointer; }
      button:hover { background: #444; }
      button:disabled { opacity: .55; cursor: not-allowed; }
      button:disabled:hover { background: #2e2e2e; }
      button.on, button.primary, [role=tab][aria-selected=true] { background: #facc15; color: #111; font-weight: 700; }
      button:focus-visible, textarea:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
      .pin:focus-visible { outline: 3px solid #111; outline-offset: 4px; }
      .status { width: 100%; padding: 2px 8px 4px; color: #facc15; font-size: 14px; }
      .status:empty { display: none; }
      .target, .meta, .keys { margin: 0 0 8px; color: #d4d4d4; font-size: 14px; overflow-wrap: anywhere; }
      .keys { margin: 8px 0 0; }
      textarea { display: block; width: 100%; height: 110px; margin: 8px 0; padding: 8px; border: 0; border-radius: 6px;
                 background: #fff; color: #111; resize: vertical; }
      .row { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }
      .item { padding: 10px 0; border-top: 1px solid #444; }
      .item > .meta b { color: #facc15; }
      .item .row { justify-content: flex-start; margin-top: 8px; }

      /* Inspector: a side panel opposite the bar, or a sheet at the bottom on narrow screens. */
      .side { position: fixed; top: 0; bottom: 0; left: 0; width: min(400px, calc(100vw - 32px)); display: flex; flex-direction: column; }
      .side.right { left: auto; right: 0; }
      .head { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; padding: 8px; border-bottom: 1px solid #333; }
      .head [role=tablist] { display: flex; flex-wrap: wrap; gap: 4px; flex: 1; }
      .head button { min-height: 36px; padding: 0 10px; font-size: 14px; }
      .body { flex: 1; overflow: auto; padding: 12px; }
      .strip { position: fixed; left: 0; top: 50%; transform: translateY(-50%); display: grid; gap: 4px; padding: 6px 4px;
               border-radius: 0 10px 10px 0; }
      .strip.right { left: auto; right: 0; border-radius: 10px 0 0 10px; }
      .strip button { min-height: 36px; padding: 0 8px; font-size: 13px; white-space: nowrap; }
      @media (max-width: 700px) {
        .side, .side.right { top: auto; left: 0; right: 0; width: 100%; height: 55vh; border-radius: 12px 12px 0 0; }
        .ui.lifted { bottom: calc(55vh + 12px); }
        .dock { display: none; }
      }
      .side.docked { box-shadow: none; border-inline: 1px solid #333; }
      h3 { margin: 16px 0 8px; color: #facc15; font-weight: 700; }
      h3:first-child { margin-top: 0; }
      .hintp { margin: 0 0 8px; color: #a3a3a3; font-size: 13px; }
      .mono { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 13px; }
      dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 12px; margin: 0; }
      dt { color: #a3a3a3; font-size: 13px; }
      dd { margin: 0; font-size: 14px; overflow-wrap: anywhere; }
      .crow { display: grid; grid-template-columns: 28px 1fr auto; gap: 10px; align-items: center; padding: 6px 0; border-top: 1px solid #333; }
      .crow > i { width: 28px; height: 28px; border-radius: 4px; border: 1px solid #fff6; }
      .crow small { display: block; color: #a3a3a3; font-size: 13px; }
      .crow button, .body .row button { min-height: 34px; padding: 0 10px; font-size: 13px; }
      .group { padding: 8px 0 10px; border-top: 1px solid #333; }
      .group .crow { border: 0; padding: 3px 0; }
      .levels { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0 0 10px; font-size: 14px; }
      [hidden] { display: none !important; }
    </style>
    <div class="hl"><div class="tag" aria-hidden="true"></div></div>
    <div class="pins"></div>
    <div class="strip" role="toolbar" aria-label="${T.inspector}">
      <button data-tab="notes" class="c-notes"></button>
      <button data-tab="page" class="c-fails"></button>
      <button data-tab="palette" class="c-colors"></button>
    </div>
    <aside class="side" aria-label="${T.inspector}" hidden>
      <div class="head">
        <div role="tablist" aria-label="${T.inspector}">
          <button role="tab" data-tab="element" id="t-element" aria-controls="panel">${T.tabElement}</button>
          <button role="tab" data-tab="page" id="t-page" aria-controls="panel">${T.tabPage}</button>
          <button role="tab" data-tab="palette" id="t-palette" aria-controls="panel">${T.tabPalette}</button>
          <button role="tab" data-tab="notes" id="t-notes" aria-controls="panel">${T.tabNotes}</button>
        </div>
        <button class="dock" aria-pressed="false" title="${T.dockHint}">${T.dock}</button>
        <button class="shut" aria-label="${T.closeInspector}" title="${T.closeInspector} (${T.inspectorKey})">✕</button>
      </div>
      <div class="body" id="panel" role="tabpanel" tabindex="0"></div>
    </aside>
    <div class="ui">
      <form class="pop" hidden><div role="dialog" aria-labelledby="target">
        <p class="target" id="target"></p>
        <p class="meta contrast" hidden></p>
        <button type="button" class="parent">↑ ${T.parent}</button>
        <textarea aria-label="${T.note}" placeholder="${T.hint}" required></textarea>
        <div class="row">
          <button type="button" class="del" hidden>${T.del}</button>
          <button type="button" class="cancel">${T.cancel}</button>
          <button class="primary">${T.save}</button>
        </div>
        <p class="keys">${T.keys}</p>
      </div></form>
      <div class="bar">
        <div class="status" role="status"></div>
        <button class="toggle" aria-pressed="false" title="${T.shortcut}" aria-keyshortcuts="Alt+A">${T.annotate}</button>
        <button class="page">${T.page}</button>
        <button class="list" aria-expanded="false" aria-keyshortcuts="Alt+I">${T.notes} (0)</button>
        <button class="send" disabled>${T.send}</button>
        <button class="move" aria-label="${T.move}" title="${T.move}">⇄</button>
      </div>
    </div>`;
  document.documentElement.append(host);

  const $ = (s) => root.querySelector(s);
  const hl = $(".hl"), pins = $(".pins"), ui = $(".ui"), pop = $(".pop"), status = $(".status");
  const toggle = $(".toggle"), list = $(".list"), send = $(".send");
  const side = $(".side"), strip = $(".strip"), body = $(".body");
  const area = pop.querySelector("textarea");
  let notes = [];
  let picking = false;
  let current = null; // element under the pointer or the arrow keys while picking
  let draft = null; // note being written or edited
  let draftEl = null;
  let draftContrast; // contrast of draftEl, stored with the note on save

  // Small DOM builder: page text always goes in as text, never as markup.
  const h = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.flat().filter((c) => c != null && c !== false));
    return node;
  };
  const swatch = (color) => h("i", { className: "sw", style: `background:${color}` });
  const store = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const stored = (key) => { try { return localStorage.getItem(key); } catch { return null; } };

  // --- Colour and contrast ----------------------------------------------------
  const C = globalThis.__annotateColor;
  const paint = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const colors = new Map();
  // Any CSS colour as { r, g, b, a }: rgb() is parsed directly, anything else
  // (oklch(), color(), …) is painted on a pixel and read back as sRGB.
  const toColor = (text) => {
    if (colors.has(text)) return colors.get(text);
    let color = C.parse(text);
    if (!color) {
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = "#0000";
      paint.fillStyle = text;
      paint.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
      color = { r, g, b, a: a / 255 };
    }
    colors.set(text, color);
    return color;
  };
  // The colour behind an element's text: its own background and its
  // ancestors', blended, down to the first opaque one (white if none).
  // null when a background image or gradient is in the way.
  const backdrop = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const style = getComputedStyle(n);
      if (style.backgroundImage !== "none") return null;
      const color = toColor(style.backgroundColor);
      if (color.a > 0) layers.push(color);
      if (color.a >= 1) break;
    }
    return layers.reduceRight((under, top) => C.over(top, under), { r: 255, g: 255, b: 255, a: 1 });
  };
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "TITLE"]);
  const FIELDS = "textarea, select, input:not([type=hidden], [type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=image])";
  const hasText = (el) =>
    !SKIP.has(el.tagName)
    && ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || (el.matches(FIELDS) && !!el.value));
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true);
  };
  // WCAG exempts disabled controls.
  const disabled = (el) => !!el.closest(":disabled, [aria-disabled='true']");
  const measure = (el) => {
    const style = getComputedStyle(el);
    const large = C.isLarge(parseFloat(style.fontSize), Number(style.fontWeight));
    const bg = backdrop(el);
    if (!bg) return { unknown: true, large };
    const fg = C.over(toColor(style.color), bg);
    const value = C.ratio(fg, bg);
    // Rounded down: 4.499 must not read as a pass.
    return {
      ratio: Math.floor(value * 100) / 100, fg: C.hex(fg), bg: C.hex(bg), large,
      level: C.level(value, large), need: C.required(large).aa,
    };
  };
  const contrastOf = (el) => (el && el !== document.body && hasText(el) ? measure(el) : undefined);
  const verdict = (m) => h("b", { className: m.level === "fail" ? "fail" : "", textContent: m.level === "fail" ? T.fails : m.level });
  const contrastLine = (node, m, long) => {
    node.replaceChildren();
    if (!m) return;
    if (m.unknown) return void node.append(T.imageBg);
    node.append(swatch(m.fg), swatch(m.bg), ` ${long ? `${T.contrast} ` : ""}${m.ratio}:1 · `, verdict(m));
    if (long) node.append(` (${m.fg} ${T.on} ${m.bg}${m.level === "fail" ? `; ${T.needs} ${m.need}:1` : ""}${m.large ? `, ${T.large}` : ""})`);
  };

  // Every text the contrast can be measured on, by level, with the failures
  // grouped by pair of colours (one CSS rule, nearly always).
  const scanContrast = () => {
    const count = { AAA: 0, AA: 0, fail: 0, unknown: 0 };
    const groups = new Map();
    for (const el of document.body.querySelectorAll("*")) {
      if (!pickable(el) || !hasText(el) || !shown(el) || disabled(el)) continue;
      const m = measure(el);
      if (m.unknown) { count.unknown++; continue; }
      count[m.level]++;
      if (m.level !== "fail") continue;
      const key = `${m.fg} ${m.bg} ${m.large}`;
      if (groups.has(key)) groups.get(key).els.push(el);
      else groups.set(key, { m, els: [el], fix: C.fix(C.parse(m.fg), C.parse(m.bg), m.need) });
    }
    return { count, groups: [...groups.values()].sort((a, b) => a.m.ratio - b.m.ratio) };
  };

  // Colour custom properties (design tokens), by the colour they resolve to
  // now: "#2563eb" -> ["--brand", "--link"]. Names come from the computed
  // style and from the stylesheets the page can read.
  const scanTokens = () => {
    const names = new Set();
    for (const el of [document.documentElement, document.body]) {
      for (const name of getComputedStyle(el)) if (name.startsWith("--")) names.add(name);
    }
    const walk = (rules) => {
      for (const rule of rules) {
        if (rule.style) for (const name of rule.style) if (name.startsWith("--")) names.add(name);
        if (rule.cssRules) walk(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try { walk(sheet.cssRules); } catch {} // another origin's stylesheet
    }
    const map = new Map();
    for (const name of names) {
      for (const el of [document.documentElement, document.body]) {
        const value = getComputedStyle(el).getPropertyValue(name).trim();
        if (!value || !CSS.supports("color", value)) continue;
        const key = C.hexa(toColor(value));
        if (!map.has(key)) map.set(key, new Set());
        map.get(key).add(name);
      }
    }
    return new Map([...map].map(([key, set]) => [key, [...set]]));
  };
  let tokens = null;
  const tokensOf = (color) => (tokens ??= scanTokens()).get(C.hexa(color)) ?? [];

  // Every colour painted on the page: text, backgrounds and borders.
  const scanPalette = () => {
    tokens = scanTokens();
    const found = new Map();
    const add = (text, role, el) => {
      const color = toColor(text);
      if (color.a === 0) return;
      const key = C.hexa(color);
      const entry = found.get(key) ?? { key, color, uses: { text: 0, bg: 0, border: 0 }, total: 0, el, tokens: tokens.get(key) ?? [] };
      entry.uses[role]++;
      entry.total++;
      found.set(key, entry);
    };
    for (const el of document.body.querySelectorAll("*")) {
      if (!pickable(el) || SKIP.has(el.tagName) || !shown(el)) continue;
      const style = getComputedStyle(el);
      if (hasText(el)) add(style.color, "text", el);
      add(style.backgroundColor, "bg", el);
      const borders = new Set();
      for (const edge of ["Top", "Right", "Bottom", "Left"]) {
        if (parseFloat(style[`border${edge}Width`]) > 0 && !["none", "hidden"].includes(style[`border${edge}Style`])) {
          borders.add(style[`border${edge}Color`]);
        }
      }
      borders.forEach((b) => add(b, "border", el));
    }
    const all = [...found.values()].sort((a, b) => b.total - a.total);
    return { all, near: C.nearGroups(all) };
  };
  // Themes give one colour many names (WordPress: six for white): two shown,
  // the rest counted.
  const tokenList = (names) => (names.length > 2 ? `${names.slice(0, 2).join(", ")} +${names.length - 2}` : names.join(", "));
  const describeColor = (c) => `${c.key} (${T.uses(c.total)}${c.tokens.length ? `, ${tokenList(c.tokens)}` : ""})`;

  // --- Notes and the page -----------------------------------------------------
  const selectorOf = (el) => {
    const parts = [];
    for (; el && el !== document.body && el.nodeType === 1; el = el.parentElement) {
      if (el.id) return [`#${CSS.escape(el.id)}`, ...parts].join(" > ");
      const same = [...el.parentElement.children].filter((c) => c.tagName === el.tagName);
      parts.unshift(el.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(el) + 1})` : ""));
    }
    return ["body", ...parts].join(" > ");
  };
  const find = (note) => {
    try { return document.querySelector(note.selector); } catch { return null; }
  };
  const here = (note) => note.path === location.pathname;
  const pickable = (el) => el && el !== host && el.nodeType === 1 && document.body.contains(el);
  const describe = (el) => ({
    selector: selectorOf(el),
    tag: el.tagName.toLowerCase(),
    classes: el.className?.baseVal ?? el.className ?? "",
    text: (el === document.body ? document.title : (el.innerText ?? el.textContent ?? "")).trim().replace(/\s+/g, " ").slice(0, 120),
    html: el === document.body ? "" : el.outerHTML.slice(0, 300),
  });

  const tag = hl.querySelector(".tag");
  const mark = (el) => {
    if (!el || el === document.body) return void (hl.style.display = "none");
    const r = el.getBoundingClientRect();
    Object.assign(hl.style, { display: "block", left: `${r.left + scrollX}px`, top: `${r.top + scrollY}px`, width: `${r.width}px`, height: `${r.height}px` });
    contrastLine(tag, el === draftEl ? draftContrast : contrastOf(el), false);
    // Above the element when there is no room below it.
    tag.classList.toggle("above", r.bottom > innerHeight - 50 && r.top > 50);
    inspect(el);
  };
  // Shows an element from the inspector for a moment.
  let flashing;
  const flash = (el) => {
    if (!el?.isConnected) return;
    el.scrollIntoView({ block: "center" });
    mark(el);
    clearTimeout(flashing);
    flashing = setTimeout(() => mark(draftEl ?? (picking ? current : null)), 1600);
  };
  let clear;
  const say = (text) => {
    status.textContent = text;
    clearTimeout(clear);
    clear = setTimeout(() => (status.textContent = ""), 5000);
  };

  const save = async (done) => {
    render();
    try {
      const response = await fetch("/__annotate/notes", { method: "POST", body: JSON.stringify(notes) });
      if (!response.ok) throw new Error(response.statusText);
      say(done);
    } catch {
      say(T.failed);
    }
  };

  function render() {
    pins.replaceChildren();
    notes.forEach((note, i) => {
      const el = here(note) && note.tag !== "body" && find(note);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const pin = h("button", { className: "pin", textContent: i + 1, title: note.note });
      pin.setAttribute("aria-label", `${T.note} ${i + 1}: ${note.note}`);
      // Hangs off the element's corner so it does not cover its first
      // letters, and stays on the page at the edges.
      pin.style.left = `${Math.max(26, r.left + scrollX)}px`;
      pin.style.top = `${Math.max(18, r.top + scrollY)}px`;
      pin.onclick = () => open(note, el);
      pins.append(pin);
    });
    list.textContent = `${T.notes} (${notes.length})`;
    // Always on show, so it can be found before the first note exists.
    send.disabled = !notes.length;
    send.title = notes.length ? "" : T.empty;
    counters();
    if (tab === "notes") showTab();
  }

  // The notes as a plain Markdown brief, for any assistant that cannot read
  // the notes file itself.
  const brief = () => [
    "# Page annotations",
    "",
    "Each note below was left on an element of a locally running site. Find the source code that renders the element and make the change the note asks for.",
    ...notes.flatMap((note, i) => [
      "",
      `## ${i + 1}. ${note.path}`,
      `- Note: ${note.note}`,
      `- Element: <${note.tag}> ${note.text}`,
      `- Selector (rendered DOM): \`${note.selector}\``,
      ...(note.html ? [`- HTML: \`${note.html.replace(/\s+/g, " ")}\``] : []),
      ...(note.contrast && !note.contrast.unknown
        ? [`- Contrast: ${note.contrast.ratio}:1, text ${note.contrast.fg} on ${note.contrast.bg} (AA needs ${note.contrast.need}:1)`]
        : []),
      `- Seen at: ${note.viewport}, ${note.theme} theme`,
    ]),
  ].join("\n");

  function target(el) {
    draftEl = el;
    draftContrast = contrastOf(el);
    const line = pop.querySelector(".contrast");
    contrastLine(line, draftContrast, true);
    line.hidden = !draftContrast;
    pop.querySelector(".target").textContent = `${T.dialog} <${draft.tag}> ${draft.text}`;
    pop.querySelector(".parent").hidden = !el || el === document.body || !pickable(el.parentElement);
    mark(el);
  }
  const narrow = () => matchMedia("(max-width: 700px)").matches;
  function open(note, el) {
    draft = note;
    // On a phone the sheet and the note do not both fit.
    if (narrow()) setSide(false);
    pop.hidden = false;
    pop.querySelector(".del").hidden = !notes.includes(note);
    area.value = note.note ?? "";
    target(el);
    area.focus();
  }
  const close = () => {
    pop.hidden = true;
    draft = draftEl = draftContrast = null;
    mark(null);
    toggle.focus();
  };
  const setPicking = (on) => {
    picking = on;
    toggle.classList.toggle("on", on);
    toggle.setAttribute("aria-pressed", on);
    toggle.textContent = on ? T.pick : T.annotate;
    if (on) say(T.pickHelp);
    else { current = null; mark(null); status.textContent = ""; }
  };
  let ids = 0; // several notes can be made in the same millisecond
  const fresh = (el) => ({
    id: Date.now().toString(36) + (ids++).toString(36),
    path: location.pathname,
    ...describe(el),
    viewport: `${innerWidth}x${innerHeight}`,
    theme: document.documentElement.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
    created: new Date().toISOString(),
  });
  const choose = (el) => {
    setPicking(false);
    open(fresh(el), el);
  };

  // A note on every pair of colours that fails AA, on its first element. An
  // element that already has a contrast note is left alone.
  const checkContrast = () => {
    contrast = scanContrast();
    let added = 0;
    for (const { m, els, fix } of contrast.groups) {
      const note = fresh(els[0]);
      if (notes.some((n) => n.kind === "contrast" && n.path === note.path && n.selector === note.selector)) continue;
      notes.push({ ...note, kind: "contrast", contrast: m, note: T.contrastNote(m, fix, els.length - 1) });
      added++;
    }
    const result = (added ? T.added(added) : T.clean) + (contrast.count.unknown ? T.unchecked(contrast.count.unknown) : "");
    if (added) save(result);
    else say(result);
    showTab();
  };
  // Palette notes are about the whole page.
  const paletteNote = (kind, colorsOf, text, done) => {
    const keys = colorsOf.map((c) => c.key);
    if (notes.some((n) => n.kind === kind && n.path === location.pathname && n.colors?.join() === keys.join())) return say(T.already);
    notes.push({ ...fresh(document.body), kind, colors: keys, note: text });
    save(done);
  };

  // --- Inspector ---------------------------------------------------------------
  let sideOpen = false;
  let tab = stored("annotate-tab") ?? "element";
  let inspected = null; // element shown in the Element tab
  let contrast = null; // last scanContrast()
  let palette = null; // last scanPalette()

  function setSide(on) {
    sideOpen = on;
    side.hidden = !on;
    strip.hidden = on;
    ui.classList.toggle("lifted", on);
    list.setAttribute("aria-expanded", on && tab === "notes");
    store("annotate-inspector", on ? "open" : "closed");
    applyDock();
    if (on) showTab();
  }
  const setTab = (name, focus) => {
    tab = name;
    store("annotate-tab", name);
    setSide(true);
    if (focus) root.getElementById(`t-${name}`).focus();
  };
  // The bar on one side, the inspector on the other.
  const place = () => {
    const right = ui.classList.contains("left");
    side.classList.toggle("right", right);
    strip.classList.toggle("right", right);
    applyDock();
  };

  // Docked, the page gives up the inspector's width instead of being covered
  // by it: a margin on <html>, in a style element of its own that is removed
  // when the inspector closes. On narrow screens it is always a sheet.
  let docked = stored("annotate-dock") !== "float";
  const dockStyle = document.createElement("style");
  const dockButton = $(".dock");
  function applyDock() {
    const on = sideOpen && docked && !narrow();
    side.classList.toggle("docked", on);
    dockButton.classList.toggle("on", docked);
    dockButton.setAttribute("aria-pressed", docked);
    if (!on) return void dockStyle.remove();
    const edge = side.classList.contains("right") ? "right" : "left";
    dockStyle.textContent = `html { margin-${edge}: ${side.offsetWidth}px !important; width: auto !important; }`;
    if (!dockStyle.isConnected) document.documentElement.append(dockStyle);
  }
  dockButton.onclick = () => {
    docked = !docked;
    store("annotate-dock", docked ? "dock" : "float");
    applyDock();
  };
  matchMedia("(max-width: 700px)").addEventListener("change", () => applyDock());

  function counters() {
    const set = (cls, text, label) => {
      const button = strip.querySelector(cls);
      button.textContent = text;
      button.setAttribute("aria-label", label);
      button.title = label;
    };
    set(".c-notes", `✎ ${notes.length}`, T.countNotes(notes.length));
    const fails = contrast ? contrast.groups.reduce((n, g) => n + g.els.length, 0) : null;
    set(".c-fails", `◐ ${fails ?? "–"}`, fails == null ? T.tabPage : T.countFails(fails));
    set(".c-colors", `● ${palette?.all.length ?? "–"}`, palette ? T.countColors(palette.all.length) : T.tabPalette);
  }

  function inspect(el) {
    if (el && el !== document.body) inspected = el;
    if (sideOpen && tab === "element") showTab();
  }

  const colorValue = (text) => {
    const color = toColor(text);
    if (color.a === 0) return T.transparent;
    const names = tokensOf(color);
    return [swatch(C.hexa(color)), C.hexa(color),
      names.length ? h("span", { className: "mono", title: names.join(", ") }, ` · ${tokenList(names)}`) : ` · ${T.noToken}`];
  };
  const box = (style, prop) => {
    const values = ["Top", "Right", "Bottom", "Left"].map((s) => style[`${prop}${s}`].replace(/^0px$/, "0"));
    return new Set(values).size === 1 ? values[0] : values.join(" ");
  };
  const elementTab = () => {
    const el = inspected?.isConnected ? inspected : null;
    if (!el) return [h("p", { className: "hintp", textContent: T.nothing })];
    const style = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const d = describe(el);
    const rows = [
      [T.selector, h("span", { className: "mono", textContent: d.selector })],
      [T.size, `${Math.round(r.width)} × ${Math.round(r.height)} px`],
      [T.font, `${style.fontFamily.split(",")[0].replace(/["']/g, "").trim()} · ${style.fontSize} · ${style.fontWeight} · ${style.lineHeight}`],
    ];
    if (hasText(el)) rows.push([T.text, colorValue(style.color)]);
    const own = toColor(style.backgroundColor);
    const behind = own.a < 1 ? backdrop(el) : null;
    rows.push([T.background, [
      ...[colorValue(style.backgroundColor)].flat(),
      own.a < 1 ? ` (${T.seen}: ${behind ? C.hex(behind) : T.imageOrGradient})` : "",
    ]]);
    const borders = new Set(["Top", "Right", "Bottom", "Left"]
      .filter((s) => parseFloat(style[`border${s}Width`]) > 0 && !["none", "hidden"].includes(style[`border${s}Style`]))
      .map((s) => `${style[`border${s}Width`]} ${style[`border${s}Style`]} ${style[`border${s}Color`]}`));
    if (borders.size === 1) {
      const [width, kind] = [...borders][0].split(" ");
      rows.push([T.border, [`${width} ${kind} `, ...[colorValue(style.borderTopColor)].flat()]]);
    } else if (borders.size) rows.push([T.border, [...borders].join(" / ")]);
    rows.push([T.margin, box(style, "margin")], [T.padding, box(style, "padding")]);
    const m = contrastOf(el);
    if (m) rows.push([T.contrast, lineNodes(m)]);
    return [
      h("p", { className: "meta" }, h("b", { textContent: `<${d.tag}> ` }), d.text),
      h("dl", {}, rows.flatMap(([label, value]) => [h("dt", { textContent: label }), h("dd", {}, value)])),
    ];
  };
  const lineNodes = (m) => {
    const span = h("span");
    contrastLine(span, m, true);
    return [...span.childNodes];
  };

  const pageTab = () => {
    contrast ??= scanContrast();
    const { count, groups } = contrast;
    const measured = count.AAA + count.AA + count.fail;
    const out = [
      h("h3", { textContent: T.contrast }),
      h("p", { className: "levels" },
        h("span", { textContent: T.texts(measured) }),
        h("span", {}, h("b", { textContent: "AAA " }), count.AAA),
        h("span", {}, h("b", { textContent: "AA " }), count.AA),
        h("span", {}, h("b", { className: "fail", textContent: `${T.fails} ` }), count.fail),
        count.unknown ? h("span", { textContent: `${T.notMeasured}: ${count.unknown}` }) : null),
      h("div", { className: "row" },
        h("button", { textContent: T.remeasure, onclick: () => { contrast = scanContrast(); counters(); showTab(); } }),
        groups.length ? h("button", { className: "primary", textContent: T.makeNotes, onclick: checkContrast }) : null),
    ];
    if (count.unknown) out.push(h("p", { className: "hintp", style: "margin-top:8px", textContent: T.uncheckedHint }));
    if (!groups.length) return [...out, h("p", { className: "hintp", style: "margin-top:12px", textContent: T.allPass })];
    out.push(h("h3", { textContent: T.failing }));
    for (const { m, els, fix } of groups) {
      out.push(h("div", { className: "crow" },
        h("i", { style: `background:${m.bg};color:${m.fg};display:grid;place-items:center;font-weight:700`, textContent: "A" }),
        h("div", {}, h("span", { textContent: `${m.ratio}:1 · ${m.fg} ${T.on} ${m.bg}` }),
          h("small", { textContent: `${T.elements(els.length)}${fix ? ` · ${T.wouldPass} ${fix}` : ""}${m.large ? ` · ${T.large}` : ""}` })),
        h("button", { textContent: T.view, onclick: () => flash(els[0]) })));
    }
    return out;
  };

  const colorRow = (c) => h("div", { className: "crow" },
    h("i", { style: `background:${c.key}` }),
    h("div", {},
      h("span", { className: "mono", textContent: c.key }),
      h("small", { title: c.tokens.join(", "), textContent: [
        c.tokens.length ? tokenList(c.tokens) : T.noToken,
        ...[["text", T.roleText], ["bg", T.roleBg], ["border", T.roleBorder]].filter(([k]) => c.uses[k]).map(([k, label]) => `${label} ${c.uses[k]}`),
      ].join(" · ") })),
    h("button", { textContent: T.view, onclick: () => flash(c.el) }));
  const paletteTab = () => {
    palette ??= scanPalette();
    const { all, near } = palette;
    const withToken = all.filter((c) => c.tokens.length).length;
    const out = [
      h("p", { className: "levels" },
        h("span", { textContent: T.colors(all.length) }),
        h("span", { textContent: `${withToken} ${T.withToken}` }),
        h("span", { textContent: T.nearGroups(near.length) })),
      h("div", { className: "row", style: "justify-content:flex-start" },
        h("button", { textContent: T.remeasure, onclick: () => { palette = scanPalette(); counters(); showTab(); } }),
        h("button", { textContent: T.propose, title: T.proposeHint,
          onclick: () => paletteNote("palette-proposal", all, T.proposeNote(all.slice(0, 24).map(describeColor).join(", ")), T.proposeAdded) })),
    ];
    if (near.length) {
      out.push(h("h3", { textContent: T.near }), h("p", { className: "hintp", textContent: T.nearHint }));
      for (const group of near) {
        out.push(h("div", { className: "group" },
          group.map(colorRow),
          h("div", { className: "row", style: "justify-content:flex-start" },
            h("button", { textContent: T.unify, onclick: () => paletteNote("palette", group, T.unifyNote(group.map(describeColor).join(", ")), T.unifyAdded) }))));
      }
    }
    out.push(h("h3", { textContent: T.used }), ...all.map(colorRow));
    return out;
  };

  const notesTab = () => {
    if (!notes.length) return [h("p", { className: "hintp", textContent: T.empty })];
    const copy = h("button", { textContent: T.copy, style: "margin-bottom:10px",
      onclick: () => navigator.clipboard.writeText(brief()).then(() => say(T.copied), () => say(T.noCopy)) });
    return [copy, ...notes.map((note, i) => {
      const el = here(note) ? find(note) : null;
      return h("div", { className: "item" },
        h("p", { className: "meta" }, h("b", { textContent: `${i + 1} ` }),
          `${note.path} · ${note.text || note.tag}${here(note) && !el ? ` · ${T.missing}` : ""}`),
        h("div", { textContent: note.note }),
        h("div", { className: "row" },
          h("button", { textContent: here(note) ? T.view : T.go, onclick: () => {
            if (!here(note)) return void (location.href = note.path);
            el?.scrollIntoView({ block: "center" });
            open(note, el);
          } }),
          h("button", { textContent: T.del, onclick: () => { notes = notes.filter((n) => n !== note); save(T.deleted); } })));
    })];
  };

  function showTab() {
    if (!sideOpen) return;
    for (const button of side.querySelectorAll("[role=tab]")) {
      const on = button.dataset.tab === tab;
      button.setAttribute("aria-selected", on);
      button.tabIndex = on ? 0 : -1;
    }
    body.setAttribute("aria-labelledby", `t-${tab}`);
    const scroll = body.scrollTop;
    body.replaceChildren(...{ element: elementTab, page: pageTab, palette: paletteTab, notes: notesTab }[tab]());
    body.scrollTop = scroll;
    counters();
  }

  side.querySelector("[role=tablist]").onclick = (event) => {
    const name = event.target.closest("[role=tab]")?.dataset.tab;
    if (name) setTab(name);
  };
  side.querySelector("[role=tablist]").onkeydown = (event) => {
    const order = ["element", "page", "palette", "notes"];
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setTab(order[(order.indexOf(tab) + step + order.length) % order.length], true);
  };
  side.querySelector(".shut").onclick = () => setSide(false);
  strip.onclick = (event) => {
    const name = event.target.closest("[data-tab]")?.dataset.tab;
    if (name) setTab(name);
  };

  // --- Bar and keys --------------------------------------------------------------
  toggle.onclick = () => { if (!pop.hidden) close(); setPicking(!picking); };
  $(".page").onclick = () => choose(document.body);
  list.onclick = () => {
    if (!pop.hidden) close();
    if (sideOpen && tab === "notes") setSide(false);
    else setTab("notes");
  };
  send.onclick = async () => {
    try {
      const response = await fetch("/__annotate/send", { method: "POST" });
      if (!response.ok) throw new Error(response.statusText);
      say((await response.json()).listening ? T.sent : T.queued);
    } catch {
      say(T.noSend);
    }
  };
  $(".move").onclick = () => {
    const left = ui.classList.toggle("left");
    store("annotate-side", left ? "left" : "right");
    place();
  };
  ui.classList.toggle("left", stored("annotate-side") === "left");
  place();

  pop.querySelector(".parent").onclick = () => {
    Object.assign(draft, describe(draftEl.parentElement));
    target(draftEl.parentElement);
    area.focus();
  };
  pop.querySelector(".cancel").onclick = close;
  pop.querySelector(".del").onclick = () => { notes = notes.filter((n) => n !== draft); close(); save(T.deleted); };
  area.onkeydown = (event) => {
    if (!(event.key === "Enter" && (event.ctrlKey || event.metaKey))) return;
    // Saving moves focus to the Annotate button: without this the same Enter presses it.
    event.preventDefault();
    pop.requestSubmit();
  };
  pop.onsubmit = (event) => {
    event.preventDefault();
    draft.note = area.value.trim();
    if (draftContrast) draft.contrast = draftContrast;
    else delete draft.contrast;
    if (!notes.includes(draft)) notes.push(draft);
    close();
    save(T.saved);
  };

  document.addEventListener("mousemove", (event) => {
    if (!picking || !pickable(event.target)) return;
    mark((current = event.target));
  }, true);
  document.addEventListener("click", (event) => {
    if (!picking || !pickable(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    choose(event.target);
  }, true);
  document.addEventListener("keydown", (event) => {
    if (event.altKey && event.code === "KeyA") {
      event.preventDefault();
      return toggle.click();
    }
    // Alt+I, not Alt+D: browsers keep Alt+D for the address bar.
    if (event.altKey && event.code === "KeyI") {
      event.preventDefault();
      return setSide(!sideOpen);
    }
    if (event.key === "Escape") {
      if (!pop.hidden) return close();
      if (picking) return setPicking(false);
      return setSide(false);
    }
    if (!picking) return;
    // Arrow keys walk the page structure: up to the container, down into it,
    // left and right between siblings.
    const from = current ?? document.querySelector("main") ?? document.body.firstElementChild;
    const next = {
      ArrowUp: from.parentElement,
      ArrowDown: from.firstElementChild,
      ArrowLeft: from.previousElementSibling,
      ArrowRight: from.nextElementSibling,
    }[event.key];
    if (event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      return choose(from);
    }
    if (next === undefined) return;
    event.preventDefault();
    // The first key press only shows where the walk starts.
    current = current && pickable(next) ? next : from;
    current.scrollIntoView({ block: "nearest" });
    mark(current);
  }, true);

  // Pins follow the layout: fonts, images and resizes all move elements.
  new ResizeObserver(() => { render(); mark(draftEl ?? current); }).observe(document.body);

  setSide(stored("annotate-inspector") === "open");
  fetch("/__annotate/notes").then((r) => r.json()).then((saved) => { notes = saved; render(); });
  // The counters on the strip, once the page has settled.
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 300));
  idle(() => {
    contrast ??= scanContrast();
    palette ??= scanPalette();
    counters();
    if (sideOpen && tab !== "element") showTab();
  });
})();
