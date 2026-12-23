/* "Book a school visit" popup. Saves a lead to the school's Google Sheet and always keeps WhatsApp as a way to reach the school. */
const LEADS_URL = "https://script.google.com/macros/s/AKfycbwu6u0UHHDWuHGrM1S5c1pjw1MWEWyaOZsugWUntToIwtGaWFDP7-sFDLVsJhTQ03Oujg/exec"; // Google Apps Script web-app URL (/exec). Empty = open WhatsApp instead. Use the SAME URL as formEndpoint in main.js.

(() => {
  const dlg = document.getElementById("lead-dialog");
  if (!dlg || typeof dlg.showModal !== "function") return; // old browser: buttons keep their #enquire link
  const $ = (s, r = dlg) => r.querySelector(s);
  const form = $("#lead-form"), result = $("#lead-result"), note = $("#lead-note"), send = $("#lead-send");
  const WA = dlg.dataset.wa;
  const SHOWN = "tb_lead_shown", DONE = "tb_lead_done";
  const store = (area, k, v) => { try { return v === undefined ? window[area].getItem(k) : window[area].setItem(k, v); } catch { return null; } };
  let trigger = null, openedAt = 0, busy = false;

  const waLink = (d) => `https://wa.me/${WA}?text=` + encodeURIComponent(
    `Hi, I'm ${d.name}. I'd like to book a visit at Tender Buds for ${d.class}.` + (d.area ? ` Area: ${d.area}.` : "") + ` My number is ${d.phone}.`);

  function show(view) { form.hidden = view !== "form"; result.hidden = view === "form"; }
  function open(from) {
    if (dlg.open) return;
    trigger = from || document.activeElement;
    show("form"); note.textContent = ""; note.className = "note"; send.disabled = false; busy = false;
    store("sessionStorage", SHOWN, "1");
    openedAt = Date.now();
    dlg.showModal();
    $("#lead-name").focus();
  }
  function close() {
    if (!dlg.open) return;
    dlg.close();
    if (trigger && trigger.focus && document.contains(trigger)) trigger.focus();
  }

  /* ---- buttons that open it (href="#enquire" stays as the no-JS fallback) ---- */
  document.querySelectorAll("[data-open-lead]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); open(b); }));

  /* ---- close: X, Esc (native), click outside, Close button ---- */
  $(".lead-x").addEventListener("click", close);
  $(".lead-close2").addEventListener("click", close);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener("keydown", (e) => { // keep Tab inside the dialog
    if (e.key !== "Tab") return;
    const f = [...dlg.querySelectorAll("button, a[href], input, select, textarea")].filter((el) => !el.disabled && !el.closest("[hidden]") && el.tabIndex >= 0 && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---- automatic open: 10 s after load, once per visit, never after a submit ---- */
  const blocked = () => !!document.querySelector("dialog[open]") || !!document.activeElement?.closest?.("#enquire");
  function auto(retry) {
    if (store("sessionStorage", SHOWN) || store("localStorage", DONE) || dlg.open) return;
    if (blocked()) { if (!retry) setTimeout(() => auto(true), 8000); return; }
    open(document.activeElement);
  }
  if (!store("sessionStorage", SHOWN) && !store("localStorage", DONE)) setTimeout(() => auto(false), 10000);

  /* ---- submit ---- */
  const fail = (t, el) => { note.textContent = t; note.className = "note err"; el.focus(); };
  function finish(d, ok) {
    show("result");
    const t = $("#lead-result-title"), p = $("#lead-result-text"), a = $("#lead-wa");
    a.href = waLink(d);
    if (ok) {
      store("localStorage", DONE, "1");
      t.textContent = "Thank you!"; p.textContent = "The school will call you soon.";
      a.textContent = "Message on WhatsApp";
    } else {
      t.textContent = "We couldn't save your details right now"; p.textContent = "Please tap the button to send them to the school on WhatsApp instead.";
      a.textContent = "Send on WhatsApp";
    }
    t.focus();
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    const name = $("#lead-name").value.trim(), cls = $("#lead-class").value, area = $("#lead-area").value.trim();
    const phone = $("#lead-phone").value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (name.length < 2) return fail("Please enter your name.", $("#lead-name"));
    if (!/^[6-9]\d{9}$/.test(phone)) return fail("Please enter a 10-digit mobile number.", $("#lead-phone"));
    if (!cls) return fail("Please choose a class.", $("#lead-class"));
    if (!$("#lead-ok").checked) return fail("Please tick the box so the school can contact you.", $("#lead-ok"));
    const d = { name, phone, class: cls, area };
    const hp = $("#lead-web").value;
    if (hp) return finish(d, true); // a bot filled the hidden field: pretend it worked, save nothing

    if (!LEADS_URL) { // no sheet connected yet: open WhatsApp right now, inside the tap
      window.open(waLink(d), "_blank", "noopener");
      return finish(d, true);
    }
    busy = true; send.disabled = true; note.className = "note"; note.textContent = "Sending…";
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 10000);
    fetch(LEADS_URL, { method: "POST", signal: ctl.signal,
      body: JSON.stringify({ ...d, source: "popup", page: location.href, hp, ms: Date.now() - openedAt }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => finish(d, !!(j && j.ok)))
      .catch(() => finish(d, false))
      .finally(() => { clearTimeout(timer); busy = false; send.disabled = false; });
  });
})();
