// The site's visit log (server: tracker/record.js, report: npm run visits): the page opened and
// what was clicked. Only names written in the code and link addresses are sent, never the text or
// label of a control nor anything typed (/privacy says so):
//
// - data-track-section: the part of the page a click fell in; else the id of the example around it.
// - data-track: the control; else a link's address, a button's class, or the kind of control.
//
// data-path on the script tag replaces the address (the 404 page: any address can be typed there).
(() => {
  const ENDPOINT = "/api/visits";
  const MAX_BATCH = 20;
  const FLUSH_MS = 5000;
  const NAME = /^[\w.:/#-]{1,80}$/;
  const CONTROL = "[data-track], a[href], button, summary, input, select, textarea, [role='button']";

  const path = document.currentScript.dataset.path ?? location.pathname;
  const arrival = { src: new URLSearchParams(location.search).get("src"), referrer: null };
  // The origin only: the full address is their business.
  if (URL.canParse(document.referrer)) {
    const from = new URL(document.referrer);
    arrival.referrer = `${from.protocol}//${from.host}`;
  }

  let pending = [];
  let timer;

  const send = () => {
    clearTimeout(timer);
    timer = undefined;
    const body = JSON.stringify({ ...arrival, events: pending });
    pending = [];
    navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }));
  };

  const log = (event) => {
    pending.push({ path, ...event });
    if (pending.length >= MAX_BATCH) send();
    else timer ??= setTimeout(send, FLUSH_MS);
  };

  const named = (raw) => (raw && NAME.test(raw) ? raw : null);

  const linkName = (a) => {
    const url = new URL(a.href);
    if (url.origin === location.origin) {
      const here = url.pathname === location.pathname;
      return named(here && url.hash ? `link:${url.hash}` : `link:${url.pathname}`) ?? "link";
    }
    if (/^https?:$/.test(url.protocol)) return named(`out:${url.host}`) ?? "out";
    return url.protocol.slice(0, -1);
  };

  const controlName = (el) => {
    const own = named(el.dataset.track);
    if (own) return own;
    if (el instanceof HTMLAnchorElement) return el.getAttribute("href") === "#" ? "link" : linkName(el);
    return named(el.classList[0]) ?? el.tagName.toLowerCase();
  };

  const onClick = (e) => {
    const target = e.target;
    // A script's click isn't the visitor's; auxclick is also the right button.
    if (!e.isTrusted || e.button > 1 || !(target instanceof Element)) return;
    const control = target.closest(CONTROL);
    // A label's click comes again as its input's.
    if (!control && target.closest("label")) return;
    const section = named(target.closest("[data-track-section]")?.dataset.trackSection) ?? named(target.closest(".example[id]")?.id);
    if (!control && !section) return;
    log({ kind: "click", section, control: control && controlName(control) });
    // Following a link leaves the page.
    if (control instanceof HTMLAnchorElement) send();
  };

  const view = () => {
    log({ kind: "view" });
    send();
  };

  // In the capture phase: a control may stop its click.
  document.addEventListener("click", onClick, { capture: true });
  document.addEventListener("auxclick", onClick, { capture: true });
  // Sent even with nothing pending: it dates the end of the visit.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") send();
  });
  // Back to a page the browser kept in memory: the script doesn't run again.
  addEventListener("pageshow", (e) => {
    if (e.persisted) view();
  });
  if (document.prerendering) document.addEventListener("prerenderingchange", view, { once: true });
  else view();
})();
