/* ==========================================================================
   Custom cursor — dot + trailing ring, grows on interactive elements and
   shows a label for [data-cursor-label] targets ("View Project", "Explore").
   Desktop mouse only; skipped on touch and with reduced motion.
   ========================================================================== */

(function () {
  const Motion = window.Motion;
  if (!Motion || !Motion.enabled || !Motion.finePointer) return;

  const INTERACTIVE = "a, button, [role='button'], label, .filter-chip";
  const TEXT_ENTRY = "input, textarea, select";

  // Project cards get their label here so the markup stays clean
  document.querySelectorAll(".project-card").forEach(function (card) {
    if (!card.dataset.cursorLabel) card.dataset.cursorLabel = "View Project";
  });

  const cursor = document.createElement("div");
  cursor.className = "cursor is-hidden";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML =
    '<div class="cursor__ring"><span class="cursor__label"></span></div>' +
    '<div class="cursor__dot"></div>';
  document.body.appendChild(cursor);
  document.documentElement.classList.add("has-cursor");

  const dot = cursor.querySelector(".cursor__dot");
  const ring = cursor.querySelector(".cursor__ring");
  const label = cursor.querySelector(".cursor__label");

  // quickTo reuses one tween per axis: cheap enough for every pointermove
  const dotX = gsap.quickTo(dot, "x", { duration: 0.15, ease: "power3" });
  const dotY = gsap.quickTo(dot, "y", { duration: 0.15, ease: "power3" });
  const ringX = gsap.quickTo(ring, "x", { duration: 0.6, ease: "power3" });
  const ringY = gsap.quickTo(ring, "y", { duration: 0.6, ease: "power3" });

  let visible = false;

  function setState(state, text) {
    cursor.classList.toggle("is-hover", state === "hover");
    cursor.classList.toggle("is-label", state === "label");
    cursor.classList.toggle("is-hidden", state === "hidden");
    if (state === "label") label.textContent = text;
  }

  window.addEventListener(
    "pointermove",
    function (event) {
      if (event.pointerType !== "mouse") return;

      if (!visible) {
        gsap.set([dot, ring], { x: event.clientX, y: event.clientY });
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
        cursor.classList.remove("is-hidden");
        visible = true;
      }

      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    },
    { passive: true }
  );

  document.addEventListener("pointerover", function (event) {
    const target = event.target;
    if (!(target instanceof Element)) return;

    // Light ring over dark sections (e.g. the black contact band)
    cursor.classList.toggle("is-on-dark", Boolean(target.closest("[data-cursor-theme=\"dark\"]")));

    if (target.closest(TEXT_ENTRY)) return setState("hidden");

    const labelled = target.closest("[data-cursor-label]");
    if (labelled) return setState("label", labelled.dataset.cursorLabel);

    if (target.closest(INTERACTIVE)) return setState("hover");
    setState("");
  });

  document.documentElement.addEventListener("pointerleave", function () {
    gsap.to([dot, ring], { opacity: 0, duration: 0.3 });
    visible = false;
  });

  document.addEventListener("pointerdown", function () {
    gsap.to(ring, { scale: 0.85, duration: 0.2 });
  });

  document.addEventListener("pointerup", function () {
    gsap.to(ring, { scale: 1, duration: 0.4, ease: "back.out(3)" });
  });
})();
