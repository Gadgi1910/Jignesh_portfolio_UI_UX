/* ==========================================================================
   Pointer interactions — magnetic CTAs and project card tilt / zoom
   Desktop mouse only; skipped on touch and with reduced motion.
   ========================================================================== */

(function () {
  const Motion = window.Motion;
  if (!Motion || !Motion.enabled || !Motion.finePointer) return;

  /* ------------------------------------------------------------------------
     Magnetic buttons: pulled a little toward the pointer, spring back
     ------------------------------------------------------------------------ */

  document.querySelectorAll(".btn, .circle-btn, [data-magnetic]").forEach(function (element) {
    const strength = element.classList.contains("circle-btn") ? 0.35 : 0.25;
    const moveX = gsap.quickTo(element, "x", { duration: Motion.dur.fast, ease: Motion.ease.soft });
    const moveY = gsap.quickTo(element, "y", { duration: Motion.dur.fast, ease: Motion.ease.soft });

    element.addEventListener("pointermove", function (event) {
      const rect = element.getBoundingClientRect();
      moveX((event.clientX - (rect.left + rect.width / 2)) * strength);
      moveY((event.clientY - (rect.top + rect.height / 2)) * strength);
    });

    element.addEventListener("pointerleave", function () {
      gsap.to(element, { x: 0, y: 0, duration: Motion.dur.base, ease: Motion.ease.spring });
    });
  });

  /* ------------------------------------------------------------------------
     Project cards: 3D tilt and image zoom. With the mouse, the custom
     cursor's "View Project" disc replaces the arrow; keyboard focus still
     shows the arrow.
     ------------------------------------------------------------------------ */

  document.querySelectorAll(".project-card").forEach(function (card) {
    const media = card.querySelector(".project-card__media");
    const image = card.querySelector(".project-card__image");
    const arrow = card.querySelector(".project-card__cta");
    if (!media || !image || !arrow) return;

    gsap.set(arrow, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });

    const tiltX = gsap.quickTo(media, "rotationX", { duration: Motion.dur.base, ease: Motion.ease.soft });
    const tiltY = gsap.quickTo(media, "rotationY", { duration: Motion.dur.base, ease: Motion.ease.soft });

    function zoomIn() {
      gsap.to(image, { scale: 1.22, duration: Motion.dur.slow, ease: Motion.ease.out, overwrite: "auto" });
    }

    function zoomOut() {
      gsap.to(image, { scale: 1.15, duration: Motion.dur.slow, ease: Motion.ease.out, overwrite: "auto" });
    }

    media.addEventListener("pointerenter", zoomIn);
    media.addEventListener("pointerleave", function () {
      tiltX(0);
      tiltY(0);
      zoomOut();
    });

    media.addEventListener("pointermove", function (event) {
      const rect = media.getBoundingClientRect();
      tiltY(((event.clientX - rect.left) / rect.width - 0.5) * 8);
      tiltX(-((event.clientY - rect.top) / rect.height - 0.5) * 8);
    });

    card.addEventListener("focus", function () {
      zoomIn();
      gsap.to(arrow, { autoAlpha: 1, scale: 1, duration: Motion.dur.fast, ease: Motion.ease.out, overwrite: "auto" });
    });

    card.addEventListener("blur", function () {
      zoomOut();
      gsap.to(arrow, { autoAlpha: 0, scale: 0.6, duration: Motion.dur.fast, ease: Motion.ease.soft, overwrite: "auto" });
    });
  });
})();
