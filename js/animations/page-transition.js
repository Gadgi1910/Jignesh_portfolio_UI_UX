/* ==========================================================================
   Page transitions — orange curtain lifts on load, drops before navigating
   ========================================================================== */

(function () {
  const Motion = window.Motion;
  const curtain = document.querySelector(".page-transition");

  if (!curtain) {
    Motion.enter();
    return;
  }

  // Stop the CSS safety-net animation; JS is in control now
  curtain.classList.add("is-ready");

  if (!Motion.enabled) {
    curtain.style.display = "none";
    Motion.enter();
    return;
  }

  if (document.documentElement.classList.contains("has-loader")) {
    // First page of a visit: the loader reveals the page and calls Motion.enter()
    gsap.set(curtain, { autoAlpha: 0, yPercent: -100 });
  } else {
    /* Enter: curtain slides up and away */
    const enterTimeline = gsap
      .timeline()
      .set(curtain, { autoAlpha: 1, yPercent: 0 })
      .to(curtain, { yPercent: -100, duration: Motion.dur.base, ease: Motion.ease.inOut, delay: 0.15 })
      .call(Motion.enter, null, 0.5)
      .set(curtain, { autoAlpha: 0 });

    // Safety net: never leave the page covered if frames stall
    window.setTimeout(function () {
      if (enterTimeline.progress() < 1) enterTimeline.progress(1);
    }, 3000);
  }

  /* Exit: curtain rises from the bottom, then the next page loads */
  function isPageLink(link, event) {
    if (event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (link.target === "_blank" || link.hasAttribute("download")) return false;

    const url = new URL(link.href, window.location.href);
    if (url.protocol !== window.location.protocol || url.host !== window.location.host) return false;
    // Same document (anchors, "#") scroll instead of transitioning
    return url.pathname !== window.location.pathname;
  }

  document.addEventListener("click", function (event) {
    const link = event.target.closest("a[href]");
    if (!link || !isPageLink(link, event)) return;

    event.preventDefault();
    gsap
      .timeline({
        onComplete: function () {
          window.location.href = link.href;
        },
      })
      .set(curtain, { autoAlpha: 1, yPercent: 100 })
      .to(curtain, { yPercent: 0, duration: Motion.dur.fast, ease: Motion.ease.inOut });
  });

  /* Back/forward cache restores the covered page: uncover it */
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) gsap.set(curtain, { autoAlpha: 0, yPercent: -100 });
  });
})();
