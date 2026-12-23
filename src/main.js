/* ===== School settings: confirm with Tender Buds before launch ===== */
const SCHOOL = {
  phone: "919922966552",                 // country code + number, used for calls and WhatsApp
  phoneShown: "+91 99229 66552",
  placeId: "ChIJb13T2SbAwjsRTuPPLKTbLVk", // Google Maps place
  mapsQuery: "Tender Buds Nursery School, Gulmohar Housing Society, Salisbury Park, Pune 411037",
  formEndpoint: "https://script.google.com/macros/s/AKfycbwmzHzb2L3KTFYaPbAD7gk7Zurt78LrTpMzlr6a5614RGKaOMjK4YmBk2cH2ByGdD5bog/exec",                      // Google Apps Script URL; empty = WhatsApp only. Gets the SAME URL as LEADS_URL in lead-popup.js
};
/* ================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wa = (text) => `https://wa.me/${SCHOOL.phone}?text=${encodeURIComponent(text)}`;
const q = encodeURIComponent(SCHOOL.mapsQuery);

/* ---------- contact links, built from one place ---------- */
$$("[data-wa]").forEach((a) => { a.href = wa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
$$("[data-tel]").forEach((a) => { a.href = "tel:+" + SCHOOL.phone; a.textContent = SCHOOL.phoneShown; });
$$("[data-tel-btn]").forEach((a) => { a.href = "tel:+" + SCHOOL.phone; });
$$("[data-dir]").forEach((a) => { a.href = `https://www.google.com/maps/dir/?api=1&destination=${q}&destination_place_id=${SCHOOL.placeId}`; });
$$("[data-maps]").forEach((a) => { a.href = `https://www.google.com/maps/search/?api=1&query=${q}&query_place_id=${SCHOOL.placeId}`; });
$$("[data-review]").forEach((a) => { a.href = `https://search.google.com/local/writereview?placeid=${SCHOOL.placeId}`; });
const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

/* ---------- mobile menu ---------- */
const menu = $("#menu"), nav = $("#nav");
if (menu) {
  menu.onclick = () => menu.setAttribute("aria-expanded", nav.classList.toggle("open"));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); }));
}

/* ---------- reveal on scroll ---------- */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(el); });
} else $$(".reveal").forEach((el) => el.classList.add("in"));

/* ---------- enquiry form ---------- */
const form = $("#enquire");
if (form) {
  $$("[data-pick]").forEach((a) => a.addEventListener("click", () => { $("#f-class").value = a.dataset.pick; }));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const note = $("#f-note"), name = $("#f-name").value.trim(), cls = $("#f-class").value;
    const phone = $("#f-phone").value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    const fail = (t, el) => { note.textContent = t; note.className = "note err"; el.focus(); };
    if (name.length < 2) return fail("Please enter your name.", $("#f-name"));
    if (!/^[6-9]\d{9}$/.test(phone)) return fail("Please enter a 10-digit mobile number.", $("#f-phone"));
    if (!cls) return fail("Please choose a class.", $("#f-class"));
    if (!$("#f-ok").checked) return fail("Please tick the box so we can contact you.", $("#f-ok"));
    if (SCHOOL.formEndpoint) {
      // Also saves the enquiry to the school's Google Sheet. Fire-and-forget: WhatsApp is the fallback.
      fetch(SCHOOL.formEndpoint, { method: "POST", mode: "no-cors", body: JSON.stringify({ name, phone, class: cls, at: new Date().toISOString() }) }).catch(() => {});
    }
    note.textContent = "Opening WhatsApp. Press send there to reach the school."; note.className = "note ok";
    window.open(wa(`Hi, I'm ${name}. I'd like to enquire about ${cls} at Tender Buds and book a visit. My number is ${phone}.`), "_blank", "noopener");
  });
}

/* ---------- Five Petals: layered 3D fan ---------- */
const PETALS = [
  { key: "Feel",   ring: "Feelings",           c: "#58B28A", title: "Feel: a happy, secure child",
    text: "A child who feels safe learns faster. We help children name their feelings, wait their turn and make their first friends.",
    acts: ["Circle time every morning", "Sharing and taking turns", "Talking about feelings", "Buddy play with a friend"],
    icon: "M0 12 C-18 -2 -8 -16 0 -6 C8 -16 18 -2 0 12Z" },
  { key: "Move",   ring: "Body & movement",    c: "#E8604F", title: "Move: strong little bodies",
    text: "Running, climbing and stretching build balance. Beads, clay and pouring build the finger strength needed to hold a pencil.",
    acts: ["Free play and outdoor games", "Yoga and stretches", "Beading, clay and pouring", "Dance and action songs"],
    icon: "M0 -15 a4 4 0 1 0 .01 0 M-12 -2 L12 -2 M0 -6 L0 5 L-9 16 M0 5 L9 16" },
  { key: "Think",  ring: "Language & numbers", c: "#5B8FD6", title: "Think: words, numbers and questions",
    text: "Letter sounds, stories and counting come through games and real objects, so children understand before they memorise.",
    acts: ["Phonics and story time", "Numbers, shapes and patterns", "Nature table and simple science", "Puzzles and sorting games"],
    icon: "M-8 2 a10 10 0 1 1 16 0 c-2 2 -3 4 -3 7 h-10 c0 -3 -1 -5 -3 -7Z M-4 15 h8" },
  { key: "Create", ring: "Art & music",        c: "#B79AD9", title: "Create: hands that make things",
    text: "Paint, paper, music and pretend play let children express ideas before they have all the words for them.",
    acts: ["Painting and craft", "Rhymes and music", "Pretend play corner", "Festival and theme projects"],
    icon: "M0 -15 L4.5 -5 L15 -4 L7 3.5 L9.5 14 L0 8.5 L-9.5 14 L-7 3.5 L-15 -4 L-4.5 -5Z" },
  { key: "Calm",   ring: "Values & calm",      c: "#E0A21F", title: "Calm: kindness and quiet",
    text: "Good habits start small: saying thank you, caring for a plant, sitting quietly for a minute, celebrating every festival together.",
    acts: ["Gratitude and good manners", "Festivals of all faiths", "Quiet time and breathing", "Caring for plants"],
    icon: "M0 14 C-14 6 -12 -8 0 -15 C12 -8 14 6 0 14Z M0 14 V-4" },
];

const fan = $("#fan");
if (fan) {
  const NS = "http://www.w3.org/2000/svg", CX = 550, CY = 610, STEP = 36, GAP = 1.3;
  const pt = (r, deg) => [CX + r * Math.cos(deg * Math.PI / 180), CY - r * Math.sin(deg * Math.PI / 180)];
  const f = (n) => n.toFixed(1);
  const wedge = (r1, r2, a0, a1) => {
    const [x1, y1] = pt(r2, a0), [x2, y2] = pt(r2, a1), [x3, y3] = pt(r1, a1), [x4, y4] = pt(r1, a0);
    return `M${f(x1)} ${f(y1)} A${r2} ${r2} 0 0 1 ${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} A${r1} ${r1} 0 0 0 ${f(x4)} ${f(y4)}Z`;
  };
  const el = (name, attrs, parent) => { const n = document.createElementNS(NS, name); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.append(n); return n; };

  const segs = [], badges = [], tabs = [];
  PETALS.forEach((p, i) => {
    const a0 = 180 - i * STEP - GAP, a1 = 180 - (i + 1) * STEP + GAP, mid = (a0 + a1) / 2;

    el("path", { d: wedge(185, 415, a0, a1), fill: "#23311F" }, $("#g-shadow"));

    // outer ring: label follows the arc
    el("path", { d: wedge(432, 498, a0, a1), fill: p.c, opacity: ".2" }, $("#g-ring"));
    const [sx, sy] = pt(455, a0 - 1), [ex, ey] = pt(455, a1 + 1);
    el("path", { id: "arc" + i, d: `M${f(sx)} ${f(sy)} A455 455 0 0 1 ${f(ex)} ${f(ey)}`, fill: "none" }, $("#defs"));
    const t = el("text", { "text-anchor": "middle", style: "font-size:25px" }, $("#g-ring"));
    el("textPath", { href: "#arc" + i, startOffset: "50%" }, t).textContent = p.ring;

    // segment: a real button
    const g = el("g", { class: "seg", tabindex: "0", role: "button", "aria-label": p.title }, $("#g-seg"));
    g.style.setProperty("--dx", f(18 * Math.cos(mid * Math.PI / 180)) + "px");
    g.style.setProperty("--dy", f(-18 * Math.sin(mid * Math.PI / 180)) + "px");
    el("path", { d: wedge(185, 415, a0, a1), fill: p.c }, g);
    const [tx, ty] = pt(300, mid);
    el("text", { x: f(tx), y: f(ty + 15), "text-anchor": "middle" }, g).textContent = p.key;
    segs.push(g);

    // floating hexagon badge
    const [bx, by] = pt(548, mid);
    const b = el("g", { class: "badge", transform: `translate(${f(bx)} ${f(by)})` }, $("#g-badge"));
    const inner = el("g", { class: "badge-in" }, b);
    const hex = [...Array(6)].map((_, k) => { const a = (60 * k + 30) * Math.PI / 180; return `${f(42 * Math.cos(a))},${f(42 * Math.sin(a))}`; }).join(" ");
    el("polygon", { points: hex, fill: p.c, stroke: "#fff", "stroke-width": "4", style: "filter:drop-shadow(0 5px 0 rgba(35,49,31,.2))" }, inner);
    el("path", { class: "ico", d: p.icon }, inner);
    badges.push(inner);

    const tab = document.createElement("button");
    tab.type = "button"; tab.role = "tab"; tab.textContent = p.key; tab.style.setProperty("--c", p.c);
    $("#petal-tabs").append(tab); tabs.push(tab);

    const pick = () => { stopAuto(); select(i); };
    g.addEventListener("click", pick);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    g.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pick(); });
    tab.addEventListener("click", pick);
  });

  const detail = $("#petal-detail");
  let current = -1;
  function select(i) {
    if (i === current) return;
    current = i;
    const p = PETALS[i];
    segs.forEach((s, k) => { s.classList.toggle("on", k === i); s.setAttribute("aria-pressed", k === i); });
    badges.forEach((b, k) => { b.style.transition = "transform .35s cubic-bezier(.2,1.4,.3,1)"; b.style.transform = k === i ? "scale(1.25)" : "scale(1)"; });
    tabs.forEach((t, k) => t.setAttribute("aria-selected", k === i));
    detail.style.setProperty("--c", p.c);
    detail.innerHTML = `<h3></h3><p></p><ul>${p.acts.map(() => "<li></li>").join("")}</ul>`;
    $("h3", detail).textContent = p.title; $("p", detail).textContent = p.text;
    $$("li", detail).forEach((li, k) => { li.textContent = p.acts[k]; });
  }
  select(2);

  // gentle auto-tour until the visitor touches it
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = null, seen = false;
  const stopAuto = () => { clearInterval(timer); timer = null; seen = true; };
  if (!calm && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen && !timer) timer = setInterval(() => select((current + 1) % PETALS.length), 3200);
      else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
    }, { threshold: 0.4 }).observe(fan);
  }

  // tilt follows the mouse; phones keep the fixed tilt
  const stage = $("#stage");
  if (!calm) {
    stage.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      fan.style.setProperty("--ry", (x * 16).toFixed(1) + "deg");
      fan.style.setProperty("--rx", (16 - y * 14).toFixed(1) + "deg");
    });
    stage.addEventListener("pointerleave", () => { fan.style.setProperty("--ry", "0deg"); fan.style.setProperty("--rx", "16deg"); });
  }
}
