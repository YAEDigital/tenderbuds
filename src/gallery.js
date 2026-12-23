/* Tap-to-enlarge for the gallery, using a <dialog>. Close: button, Esc, click outside. Next/prev: arrows or keys. */
(() => {
  const dlg = document.getElementById("lightbox");
  const btns = [...document.querySelectorAll("#gal .gbtn")];
  if (!dlg || !btns.length || typeof dlg.showModal !== "function") return;
  const img = document.getElementById("lb-img"), cap = document.getElementById("lb-cap");
  let i = 0, opener = null;
  const show = (n) => {
    i = (n + btns.length) % btns.length;
    const src = btns[i].querySelector("img");
    img.src = src.currentSrc || src.src;
    img.alt = src.alt;
    cap.textContent = src.alt;
  };
  btns.forEach((b, n) => b.addEventListener("click", () => { opener = b; show(n); dlg.showModal(); }));
  dlg.querySelector(".lb-close").addEventListener("click", () => dlg.close());
  dlg.querySelector(".lb-prev").addEventListener("click", () => show(i - 1));
  dlg.querySelector(".lb-next").addEventListener("click", () => show(i + 1));
  // click on the dark backdrop (the dialog itself, not its contents) closes it
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(i - 1);
    else if (e.key === "ArrowRight") show(i + 1);
  });
  dlg.addEventListener("close", () => { img.src = ""; if (opener) opener.focus(); });
})();
