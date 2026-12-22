// Demos for /blog/responsive-tables/ and /blog/responsive-tables-examples/:
// tabs, width presets and the drag bar, the "Scroll →" hint, column pickers.
// Examples as tabs: one example at a time, Jira first. Without JS they're all shown
// in order. #ex-workday etc. open a tab directly.
for (const box of document.querySelectorAll(".examples")) {
  const panels = [...box.querySelectorAll(":scope > .example")];
  const list = Object.assign(document.createElement("div"), { className: "ex-tabs" });
  list.setAttribute("role", "tablist");
  list.setAttribute("aria-label", "Examples");
  const tabs = panels.map((panel, i) => {
    const t = document.createElement("button");
    t.type = "button";
    t.dataset.track = `tab:${panel.id}`;
    t.id = `${panel.id}-tab`;
    t.textContent = panel.dataset.tab;
    t.setAttribute("role", "tab");
    t.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", t.id);
    panel.tabIndex = 0;
    t.addEventListener("click", () => { select(i, true); toTop(); });
    t.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { select((i + step + panels.length) % panels.length, true); tabs[(i + step + panels.length) % panels.length].focus(); }
    });
    list.append(t);
    return t;
  });
  const select = (n, push) => {
    panels.forEach((p, i) => { p.hidden = i !== n; });
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", String(i === n)); t.tabIndex = i === n ? 0 : -1; });
    if (push) history.replaceState(null, "", n ? `#${panels[n].id}` : location.pathname);
  };
  box.prepend(list);
  box.classList.add("tabbed");
  // The afters' header rows stick just under the title and tabs (--ex-bar-h).
  new ResizeObserver(() => box.style.setProperty("--ex-tabs-h", `${list.offsetHeight}px`)).observe(list);
  // The section's title and the tabs stay on top while you read an example; the
  // intro between them scrolls away. Both stick only inside the examples.
  const title = box.parentElement.querySelector(":scope > h2#examples") ?? [...box.parentElement.children].slice(0, [...box.parentElement.children].indexOf(box)).reverse().find((e) => e.tagName === "H2");
  if (title) {
    const wrap = Object.assign(document.createElement("div"), { className: "examples-wrap" });
    title.before(wrap);
    let n = title;
    while (n) { const next = n.nextElementSibling; wrap.append(n); if (n === box) break; n = next; }
    title.classList.add("ex-title");
    new ResizeObserver(() => wrap.style.setProperty("--ex-title-h", `${title.offsetHeight}px`)).observe(title);
  }
  // Switching tabs while scrolled into an example starts the new one at its top.
  const toTop = () => {
    const stuck = (title?.offsetHeight ?? 0) + list.offsetHeight;
    const y = list.parentElement.getBoundingClientRect().top + scrollY - (title?.offsetHeight ?? 0);
    if (box.getBoundingClientRect().top < stuck) scrollTo({ top: y });
  };
  const fromHash = panels.findIndex((p) => `#${p.id}` === location.hash);
  select(Math.max(fromHash, 0), false);
}
// Narrow windows (below the 60rem demo column): each example's "before" (its
// heading, intro and demo) scrolls sideways in its own box, like a page that an
// unresponsive table has pushed wide. There the buttons and the bar set the width
// of that box's sheet: Full makes the section scroll, Phone fits it to the screen
// and leaves the table to scroll in its frame.
const narrowMQ = matchMedia("(max-width: 62.5rem)");
for (const ex of document.querySelectorAll(".example")) {
  const first = ex.querySelector(":scope > figure.demo");
  if (!first) continue;
  const kids = [...ex.children].slice(0, [...ex.children].indexOf(first) + 1);
  const page = Object.assign(document.createElement("div"), { className: "bp bp-before" });
  const sheet = Object.assign(document.createElement("div"), { className: "bp-sheet" });
  kids[0].before(page);
  page.append(sheet);
  sheet.append(...kids);
  const note = Object.assign(document.createElement("p"), {
    className: "bp-note",
    textContent: "On a phone, an unresponsive table costs you one of two things: the whole page scrolls sideways (Full), or the table is squashed into the screen and scrolls on its own (Phone).",
  });
  (sheet.querySelector(":scope > h3") ?? sheet.firstChild).after(note);
  // The "afters" get no box: one that scrolls sideways would also be the
  // scroller their sticky header rows stick to, and they'd stop sticking to the
  // page. They stay within the screen, as on a desktop (Full is the window's width).
}
// Width presets, and a drag bar on each frame's right edge. The frame sits in a
// stage that holds the width; the buttons follow it, dragged or not. Every demo
// starts at the viewport's width (Full on a desktop, Phone in a narrow window).
// Full is the app's own content width in a 1440px window (data-app on the
// figure: 1200px beside a sidebar, 1440px for top-nav apps, less for a side pane).
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
// Phones and touch screens get the presets only: no bar, so no "drag here" either.
const touch = matchMedia("(max-width: 30rem), (hover: none) and (pointer: coarse)");
for (const demo of document.querySelectorAll(".demo")) {
  const frame = demo.querySelector(".demo-frame");
  const bar = demo.querySelector(".demo-widths");
  const appW = Number(demo.dataset.app) || 960;
  const stage = Object.assign(document.createElement("div"), { className: "demo-stage full" });
  stage.style.setProperty("--app-w", `${appW}px`);
  frame.before(stage);
  const drag = Object.assign(document.createElement("div"), { className: "demo-drag", tabIndex: 0 });
  drag.dataset.track = "width:drag";
  drag.setAttribute("role", "separator");
  drag.setAttribute("aria-orientation", "vertical");
  drag.setAttribute("aria-label", "Frame width: drag, or use the arrow keys");
  stage.append(frame, drag);
  // In a narrow window a "before" sizes its sheet instead (see above).
  const page = demo.closest(".bp");
  const sheet = page?.firstElementChild;
  const narrow = () => !!page && narrowMQ.matches;
  const before = page?.classList.contains("bp-before");
  const box = () => (narrow() ? sheet : stage);
  // On a phone Full has no cap: the sheet grows to the whole table (at least the
  // app's width), so the table never scrolls in its frame and the section does.
  // On a desktop Full is the app's width, within the window.
  let fitW = appW;
  const fit = () => {
    sheet.style.setProperty("--sheet-w", `${appW}px`);
    const edges = frame.offsetWidth - frame.clientWidth; // borders (and a scrollbar)
    fitW = before ? Math.max(appW, Math.ceil(frame.scrollWidth + edges)) : appW;
    sheet.style.setProperty("--sheet-w", `${fitW}px`);
  };
  let atFull = true;
  const fullW = () => (narrow() ? fitW : Math.min(appW, innerWidth - 2.5 * rem()));
  // A narrower width tells the "Scroll →" hint (it waits to see if you scroll).
  const shrunk = (from) => { if (box().offsetWidth < from) frame.dispatchEvent(new Event("demo-shrunk")); };
  // "← drag here" stays until the reader touches this demo's bar or buttons; it
  // bounces now and then, only while the bar is on screen. Full leaves room for it (.room)
  // until a width button is pressed; a drag starts from there.
  const hint = Object.assign(document.createElement("span"), { className: "demo-drag-hint" });
  hint.setAttribute("aria-hidden", "true");
  hint.innerHTML = '<span class="arr">←</span> drag here';
  drag.append(hint);
  let hinting = true;
  // One short bounce, then a pause of 12–15s (random, so the demos don't bounce
  // in step). A bounce that falls due off screen is skipped; the next one comes
  // a second after the bar is back on screen.
  let onScreen = false;
  let timer = 0;
  const bounce = () => {
    timer = 0;
    if (!hinting || !onScreen) return;
    hint.classList.remove("bounce");
    void hint.offsetWidth; // restart the animation
    hint.classList.add("bounce");
    timer = setTimeout(bounce, 12000 + Math.random() * 3000);
  };
  const stopTug = () => { hinting = false; clearTimeout(timer); stage.classList.remove("hint"); };
  new IntersectionObserver(([e]) => {
    if (!hinting || touch.matches) return stage.classList.remove("hint");
    stage.classList.add("hint");
    onScreen = e.isIntersecting;
    if (onScreen && !timer) timer = setTimeout(bounce, 1000);
  }).observe(drag);
  const presets = [[`Full (${appW})`, ""], ["Tablet", "34rem"], ["Phone", "22rem"]];
  const set = (width) => {
    // Room for "← drag here" beside a desktop Full (not a narrow window's sheet).
    stage.classList.toggle("room", hinting && width === "" && !narrow() && !touch.matches);
    atFull = width === "";
    if (narrow()) {
      // Phone fits the sheet to the screen: no sideways scroll but the table's.
      if (atFull) fit();
      else sheet.style.setProperty("--sheet-w", width === "22rem" ? "100%" : width);
      stage.style.width = stage.style.marginLeft = "";
      stage.classList.add("full");
      return;
    }
    sheet?.style.removeProperty("--sheet-w");
    stage.style.width = width;
    stage.classList.toggle("full", width === "");
    stage.style.marginLeft = "";
  };
  // Each demo opens at the viewport's width: Full on a desktop (the app's width,
  // within the window), Phone in a narrow window (the sheet fits the screen).
  const start = () => set(narrow() ? "22rem" : "");
  narrowMQ.addEventListener("change", start);
  start();
  const buttons = presets.map(([label, width]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.dataset.track = `width:${label.split(" ")[0].toLowerCase()}`;
    b.addEventListener("click", () => {
      stopTug();
      const from = box().offsetWidth;
      set(width);
      shrunk(from);
    });
    bar.append(b);
    return b;
  });
  // An "after" fits any width, so its Full is a ceiling: "Full (max 1200)". A
  // before's Full is the app's width, except in a narrow window, where it's the
  // whole table (see fit) and says just "Full".
  const isAfter = /^After/.test(demo.querySelector(".demo-bar strong")?.textContent ?? "");
  const label = () => {
    buttons[0].textContent = isAfter ? `Full (max ${appW})` : narrowMQ.matches ? "Full" : presets[0][0];
  };
  narrowMQ.addEventListener("change", label);
  label();
  // Dragging: the right edge follows the pointer and the left edge stays put,
  // until the right edge reaches the window's margin; wider than that grows to
  // the left. Never past the app's width or the window.
  const resizeTo = (right, left) => {
    const margin = 1.25 * rem();
    const w = Math.round(Math.min(fullW(), Math.max(15 * rem(), right - left)));
    const l = Math.max(margin, Math.min(left, innerWidth - margin - w));
    stage.classList.remove("full");
    stage.style.width = `${w}px`;
    stage.style.marginLeft = `${l - stage.parentElement.getBoundingClientRect().left}px`;
  };
  // In a narrow window the bar is the sheet's edge: it widens or narrows the
  // sheet, and held near the screen's edge it scrolls the section along.
  const sheetTo = (w) => {
    atFull = false;
    sheet.style.setProperty("--sheet-w", `${Math.round(Math.min(fitW, Math.max(15 * rem(), w)))}px`);
  };
  drag.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    stopTug();
    drag.setPointerCapture(e.pointerId);
    drag.classList.add("dragging");
    document.documentElement.classList.add("demo-dragging");
    const r = stage.getBoundingClientRect();
    const from = box().offsetWidth;
    let x = e.clientX;
    let raf = 0;
    let move;
    if (narrow()) {
      // Only the scrolling the drag does counts: the box also scrolls back on its
      // own when the sheet narrows, and counting that would shrink it to nothing.
      const startX = e.clientX;
      let carried = 0;
      const apply = () => sheetTo(from + (x - startX) + carried);
      const edge = 2 * rem();
      const tick = () => {
        const step = x > innerWidth - edge ? 8 : x < edge ? -8 : 0;
        if (step) {
          const before = page.scrollLeft;
          page.scrollLeft += step;
          carried += page.scrollLeft - before;
        }
        apply();
        raf = requestAnimationFrame(tick);
      };
      move = (ev) => { x = ev.clientX; apply(); };
      raf = requestAnimationFrame(tick);
    } else {
      const grab = e.clientX - r.right;
      move = (ev) => resizeTo(ev.clientX - grab, r.left);
    }
    const up = () => {
      cancelAnimationFrame(raf);
      drag.classList.remove("dragging");
      document.documentElement.classList.remove("demo-dragging");
      drag.removeEventListener("pointermove", move);
      drag.removeEventListener("pointerup", up);
      drag.removeEventListener("pointercancel", up);
      shrunk(from);
    };
    drag.addEventListener("pointermove", move);
    drag.addEventListener("pointerup", up);
    drag.addEventListener("pointercancel", up);
  });
  drag.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key] * (e.shiftKey ? 80 : 16);
    if (!step) return;
    e.preventDefault();
    stopTug();
    const from = box().offsetWidth;
    if (narrow()) sheetTo(from + step);
    else {
      const r = stage.getBoundingClientRect();
      resizeTo(r.right + step, r.left);
    }
    shrunk(from);
  });
  // A width that matches a preset (within 1px) presses it; any other presses none
  // and shows the size.
  const now = Object.assign(document.createElement("span"), { className: "now" });
  bar.append(now);
  const sync = () => {
    const w = box().offsetWidth;
    const phone = narrow() ? page.clientWidth - 2.5 * rem() : 22 * rem();
    const targets = [fullW(), 34 * rem(), phone];
    let pressed = !narrow() && stage.classList.contains("full") ? 0 : -1;
    targets.forEach((t, i) => { if (pressed < 0 && Math.abs(w - t) <= 1) pressed = i; });
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === pressed)));
    now.textContent = pressed < 0 ? `${w}px` : "";
    drag.setAttribute("aria-valuenow", String(w));
    drag.setAttribute("aria-valuetext", `${w}px wide`);
  };
  const ro = new ResizeObserver(sync);
  ro.observe(stage);
  if (sheet) {
    ro.observe(sheet);
    // Full follows the table: when columns are turned on or off, and when a
    // hidden tab is first shown (its table had no width before).
    const refit = () => { if (narrow() && atFull) { fit(); sync(); } };
    demo.addEventListener("change", () => requestAnimationFrame(refit));
    demo.addEventListener("click", (e) => { if (e.target.closest("[data-cols]")) requestAnimationFrame(refit); });
    const table = frame.querySelector("table");
    if (table) new ResizeObserver(() => { if (table.offsetWidth) requestAnimationFrame(refit); }).observe(table);
  }
}
// A shadow on the frame's right edge while there's more table to the right
// (see .more-right): from the first load until it's scrolled to the end.
for (const frame of document.querySelectorAll(".demo-frame")) {
  const stage = frame.parentElement;
  if (!stage?.classList.contains("demo-stage")) continue;
  const update = () => {
    const more = frame.scrollWidth - frame.clientWidth - Math.abs(frame.scrollLeft) > 1;
    stage.classList.toggle("more-right", more);
    // Keep it inside a vertical scrollbar (the frame's border is 1px a side).
    stage.style.setProperty("--sb", `${Math.max(0, frame.offsetWidth - frame.clientWidth - 2)}px`);
  };
  frame.addEventListener("scroll", update, { passive: true });
  const ro = new ResizeObserver(update);
  ro.observe(frame);
  for (const el of frame.children) ro.observe(el);
  update();
}
// A bouncing "Scroll →" on a "before" table, only once the reader has narrowed it
// until it overflows and then left it 10s without scrolling. Scrolling hides it.
for (const frame of document.querySelectorAll(".demo-frame")) {
  if (!frame.querySelector(":scope > table")) continue;
  const nudge = document.createElement("span");
  nudge.className = "scroll-nudge";
  nudge.setAttribute("aria-hidden", "true");
  nudge.textContent = "Scroll →";
  nudge.hidden = true;
  frame.append(nudge);
  let timer;
  const overflows = () => frame.scrollWidth > frame.clientWidth + 1;
  frame.addEventListener("demo-shrunk", () => {
    clearTimeout(timer);
    nudge.hidden = true;
    timer = setTimeout(() => { nudge.hidden = !overflows(); }, 10000);
  });
  frame.addEventListener("scroll", () => {
    if (Math.abs(frame.scrollLeft) < 4) return;
    clearTimeout(timer);
    nudge.hidden = true;
  }, { passive: true });
  new ResizeObserver(() => { if (!overflows()) nudge.hidden = true; }).observe(frame);
}
// Version 1 / Version 2 in a demo's bar: one version of the after at a time
// (its list and the note above it). In Jira's after the versions differ only in
// the grouped list (Version 2 keeps the narrow layout at every width), so picking
// one while the designed rows show turns on all columns to bring the list up.
for (const demo of document.querySelectorAll(".demo:has([data-ver])")) {
  const buttons = [...demo.querySelectorAll("[data-ver]")];
  const sc = demo.querySelector(".jall");
  const show = (v) => {
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ver === v)));
    for (const el of demo.querySelectorAll("[data-version]")) el.hidden = el.dataset.version !== v;
    if (!sc) return;
    sc.classList.toggle("v2", v === "2");
    if (sc.hidden) demo.querySelector('.demo-bar [data-cols="all"]')?.click();
    for (const li of sc.querySelectorAll("li:has(> .extra:not([hidden]))")) {
      li.style.setProperty("--row-h", `${li.querySelector(".card").offsetHeight}px`);
    }
    sc.dispatchEvent(new Event("jall-change"));
  };
  for (const b of buttons) b.addEventListener("click", () => show(b.dataset.ver));
}
// ⋯ opens the panel with the fields left out of the list.
// Row checkboxes with a select-all in the header (Workday's list starts with all selected).
for (const list of document.querySelectorAll(".cands")) {
  const all = list.querySelector(".head .pick");
  const rows = [...list.querySelectorAll("li:not(.head) .pick")];
  all?.addEventListener("change", () => rows.forEach((r) => (r.checked = all.checked)));
  for (const r of rows)
    r.addEventListener("change", () => {
      const n = rows.filter((x) => x.checked).length;
      all.checked = n === rows.length;
      all.indeterminate = n > 0 && n < rows.length;
    });
}
for (const btn of document.querySelectorAll(".expand")) {
  btn.addEventListener("click", () => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    // Group names stick just under the open row, so they need its height.
    if (open && panel.closest(".jall")) {
      const li = btn.closest("li");
      li.style.setProperty("--row-h", `${li.querySelector(".card").offsetHeight}px`);
    }
  });
}
// Columns: Default / All in the bar, and Pick… for one field at a time. The before
// shows or hides real columns. The after keeps its designed rows for the default set
// and switches to the grouped list for any other; there a group with nothing picked
// isn't drawn (no page, no ⋯ section), and ⋯ shows only what's picked.
for (const demo of document.querySelectorAll(".demo:has(.cols-pop)")) {
  const pop = demo.querySelector(".cols-pop");
  const frame = demo.querySelector(".demo-frame");
  const btn = demo.querySelector(".cols-btn");
  // Default / All sit in the bar and again at the top of the picker.
  const presets = [...demo.querySelectorAll("[data-cols]")];
  const fields = [...pop.querySelectorAll("input[value]")];
  const groups = [...pop.querySelectorAll("input[data-group]")];
  const defaults = new Set(pop.dataset.default.split(" "));
  const rows = frame.querySelector(":scope > ul.jira");
  const sc = frame.querySelector(".jall");
  const set = (all) => {
    for (const f of fields) f.checked = f.disabled || all || defaults.has(f.value);
  };
  const apply = () => {
    for (const f of fields) {
      for (const el of frame.querySelectorAll(`[data-f="${f.value}"]`)) el.hidden = !f.checked;
    }
    const isDefault = fields.every((f) => f.checked === (f.disabled || defaults.has(f.value)));
    const isAll = fields.every((f) => f.checked);
    for (const b of presets) {
      b.setAttribute("aria-pressed", String(b.dataset.cols === "all" ? isAll : isDefault));
    }
    const picked = fields.reduce((n, f) => n + (f.checked ? Number(f.dataset.n || 1) : 0), 0);
    pop.querySelector(".cols-count").textContent = `${picked} of 46`;
    if (!sc) return;
    let pages = 0;
    for (const g of groups) {
      const items = [...g.closest("li").querySelectorAll("input[value]")];
      const on = items.filter((i) => i.checked).length;
      g.checked = on === items.length;
      g.indeterminate = on > 0 && on < items.length;
      const name = g.dataset.group;
      if (name === "Issue") {
        sc.querySelector(".head .card .n").textContent = on + 1; // key and summary are two fields
        continue;
      }
      for (const el of sc.querySelectorAll(`[data-group="${name}"]`)) el.hidden = on === 0;
      sc.querySelector(`.head .pg[data-group="${name}"] .n`).textContent = on;
      if (on) pages++;
    }
    const list = sc.querySelector(".jall-list");
    list.style.setProperty("--groups", Math.max(pages, 1));
    list.classList.toggle("no-pages", pages === 0);
    // Nothing outside the card picked: no ⋯ either.
    for (const b of sc.querySelectorAll(".expand")) {
      b.hidden = pages === 0;
      if (pages === 0 && b.getAttribute("aria-expanded") === "true") b.click();
    }
    // The designed rows take the default set, with or without the flag: the flag
    // has its own spot on the row, so turning it on changes nothing else.
    const fitsRows = fields.every((f) => f.value === "Flagged" || f.checked === (f.disabled || defaults.has(f.value)));
    rows.hidden = !fitsRows;
    sc.hidden = fitsRows;
    sc.dispatchEvent(new Event("jall-change"));
  };
  for (const g of groups) {
    g.addEventListener("change", () => {
      for (const i of g.closest("li").querySelectorAll("input[value]:not(:disabled)")) i.checked = g.checked;
      apply();
    });
  }
  for (const f of fields) f.addEventListener("change", apply);
  for (const b of presets) b.addEventListener("click", () => { set(b.dataset.cols === "all"); apply(); });
  // The picker sits in the top layer (the frame scrolls), placed under its button.
  // Pick… or the gear in the app's own bar opens it; the gear's sits under its right edge.
  let from = btn;
  for (const b of demo.querySelectorAll(`[popovertarget="${pop.id}"]`)) {
    b.addEventListener("click", () => { from = b; });
  }
  // Placed in the frame before the popup's first paint. "toggle" fires as its own
  // task after the popup is shown, so a paint can slip in first and show it, for a
  // frame, where the page flow puts it (the frame's top left). beforetoggle comes
  // while it's still hidden (no width to measure yet), and a frame callback queued
  // from there runs once it's shown but before anything is painted.
  pop.addEventListener("beforetoggle", (e) => {
    if (e.newState !== "open") return;
    requestAnimationFrame(() => {
      const r = from.getBoundingClientRect();
      const x = from === btn ? r.left : r.right - pop.offsetWidth;
      pop.style.top = `${r.bottom + 6}px`;
      pop.style.left = `${Math.max(8, Math.min(x, innerWidth - pop.offsetWidth - 8))}px`;
    });
  });
  addEventListener("scroll", () => pop.matches(":popover-open") && pop.hidePopover(), { passive: true });
  set(false);
  apply();
}
// ‹ › on the grouped list: no scroll box, the pages slide (--at, in pages). The
// buttons and arrow keys move a whole page; a sideways wheel or swipe follows the
// fingers and stops where they stop, no snapping. Tabbing to a field on a page
// that's out of view brings it in.
for (const sc of document.querySelectorAll(".jall")) {
  const list = sc.querySelector(".jall-list");
  const prev = sc.querySelector(".prev");
  const next = sc.querySelector(".next");
  let at = 0;
  const pages = () => [...sc.querySelectorAll(".head .pg")].filter((p) => !p.hidden && p.offsetWidth);
  const pageW = () => pages()[0]?.offsetWidth || 1;
  const perScreen = () => {
    const p = pages()[0];
    if (!p) return 0;
    return Math.max(1, Math.round((sc.clientWidth - sc.querySelector(".head .card").offsetWidth) / p.offsetWidth));
  };
  const go = (to, glide = true) => {
    const last = Math.max(0, pages().length - perScreen());
    at = Math.max(0, Math.min(to, last));
    list.classList.toggle("sliding", !glide);
    list.style.setProperty("--at", at);
    prev.disabled = at < 0.01;
    next.disabled = at > last - 0.01;
  };
  const step = (dir) => go(dir < 0 ? Math.ceil(at - 0.01) - 1 : Math.floor(at + 0.01) + 1);
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  sc.addEventListener("keydown", (e) => {
    if (e.target !== sc) return;
    if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
    else return;
    e.preventDefault();
  });
  sc.addEventListener("wheel", (e) => {
    if (!pages().length || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const px = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
    go(at + px / pageW(), false);
  }, { passive: false });
  let drag = null;
  sc.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") drag = { x: e.clientX, at };
  });
  sc.addEventListener("pointermove", (e) => {
    if (drag) go(drag.at - (e.clientX - drag.x) / pageW(), false);
  });
  const end = () => { drag = null; };
  sc.addEventListener("pointerup", end);
  sc.addEventListener("pointercancel", end);
  sc.addEventListener("focusin", (e) => {
    const pg = e.target.closest("li:not(.head) .pg");
    if (!pg) return;
    const i = [...pg.parentElement.querySelectorAll(".pg:not([hidden])")].indexOf(pg);
    if (i < at - 0.01 || i + 1 > at + perScreen() + 0.01) go(i);
  });
  // Version 1 has no ⋯ on wide frames: a row left open (from a narrow frame or
  // Version 2) closes when its button goes.
  const closeHidden = () => {
    if (!sc.offsetWidth) return; // the list itself isn't showing
    for (const b of sc.querySelectorAll('.expand[aria-expanded="true"]')) {
      if (!b.offsetParent) b.click();
    }
  };
  sc.addEventListener("jall-change", () => { go(at); closeHidden(); });
  new ResizeObserver(() => {
    go(at);
    closeHidden();
    for (const li of sc.querySelectorAll("li:has(> .extra:not([hidden]))")) {
      li.style.setProperty("--row-h", `${li.querySelector(".card").offsetHeight}px`);
    }
  }).observe(sc);
  go(0);
}
// The "after" lists' header rows stick to the page under the tabs; an open row
// sticks just under them, so it needs their height.
for (const head of document.querySelectorAll(".demo-frame li.head")) {
  const list = head.parentElement;
  new ResizeObserver(() => list.style.setProperty("--head-h", `${head.offsetHeight}px`)).observe(head);
}
// The Jira "before": drag a header's right edge to resize its column, as in Jira.
// The first drag fixes every column at the width it has (table-layout: fixed),
// so a column can then be made narrower than its text, which clips. Turning
// columns on or off lets the table lay out again, keeping the widths dragged.
for (const table of document.querySelectorAll("table.jb")) {
  const set = new Map(); // th → width dragged to
  const visible = () => [...table.tHead.rows[0].cells].filter((th) => !th.hidden);
  const fix = () => {
    table.classList.remove("fixed");
    table.style.width = "";
    for (const th of visible()) th.style.width = "";
    const ws = visible().map((th) => set.get(th) ?? th.offsetWidth);
    visible().forEach((th, i) => (th.style.width = `${ws[i]}px`));
    table.style.width = `${ws.reduce((a, b) => a + b, 0)}px`;
    table.classList.add("fixed");
  };
  for (const th of table.tHead.rows[0].cells) {
    if (th.classList.contains("cbc")) continue;
    const h = document.createElement("span");
    h.className = "col-rz";
    h.setAttribute("aria-hidden", "true");
    th.append(h);
    h.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!table.classList.contains("fixed")) fix();
      h.setPointerCapture(e.pointerId);
      h.classList.add("on");
      const x0 = e.clientX;
      const w0 = th.offsetWidth;
      const t0 = table.offsetWidth;
      const move = (e) => {
        const w = Math.max(48, w0 + e.clientX - x0);
        set.set(th, w);
        th.style.width = `${w}px`;
        table.style.width = `${t0 - w0 + w}px`;
      };
      const up = () => {
        h.classList.remove("on");
        h.removeEventListener("pointermove", move);
        h.removeEventListener("pointerup", up);
        h.removeEventListener("pointercancel", up);
      };
      h.addEventListener("pointermove", move);
      h.addEventListener("pointerup", up);
      h.addEventListener("pointercancel", up);
    });
    h.addEventListener("click", (e) => e.stopPropagation());
  }
  // Columns turned on or off: lay out again, then fix at the new widths.
  table.closest(".demo")?.addEventListener("change", () => {
    if (table.classList.contains("fixed")) requestAnimationFrame(fix);
  });
  table.closest(".demo")?.addEventListener("click", (e) => {
    if (e.target.closest("[data-cols]") && table.classList.contains("fixed")) requestAnimationFrame(fix);
  });
}
