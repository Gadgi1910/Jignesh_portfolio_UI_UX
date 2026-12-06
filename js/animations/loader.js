/* ==========================================================================
   Website loader — counts 0 → 100% from real loading progress
   1. Progress = eager images + web fonts that have settled (failed ones
      count too, so it can never stall)
   2. The number never runs ahead of a minimum pace, so it reads as a count
      even when everything is cached, and is forced to 100% after MAX_WAIT
   3. At 100% the loader wipes upward and Motion.enter() starts the page's
      own entrance animations
   ========================================================================== */

(function () {
  const root = document.documentElement;
  const loader = document.querySelector(".loader");
  const Motion = window.Motion;
  const MIN_DURATION = 1.6; // seconds for a full 0 → 100 count
  const MAX_WAIT = 8000; // never hold the page longer than this

  if (!loader || !root.classList.contains("has-loader")) {
    if (loader) loader.remove();
    return;
  }

  loader.classList.add("is-ready"); // JS is in charge: stop the CSS fallback

  function release() {
    root.classList.remove("has-loader");
    try {
      sessionStorage.setItem("jg-loaded", "1");
    } catch (error) {}
    if (Motion) Motion.enter();
  }

  // No GSAP or reduced motion: get out of the way immediately
  if (!Motion || !Motion.enabled) {
    loader.remove();
    release();
    return;
  }

  const count = loader.querySelector("[data-loader-count]");
  const bar = loader.querySelector("[data-loader-bar]");
  const status = loader.querySelector("[data-loader-status]");
  const content = loader.querySelectorAll(".loader__meta, .loader__footer");

  // Keep the loader on screen after html.has-loader is removed mid-exit
  gsap.set(loader, { display: "flex" });

  /* ------------------------------------------------------------------------
     Real progress: eager images + fonts
     ------------------------------------------------------------------------ */

  const images = Array.from(document.images).filter(function (image) {
    return image.loading !== "lazy" && !loader.contains(image);
  });
  const total = images.length + 1;
  let settled = 0;
  let forced = false;

  function settle() {
    settled += 1;
  }

  images.forEach(function (image) {
    if (image.complete) {
      settle();
    } else {
      image.addEventListener("load", settle, { once: true });
      image.addEventListener("error", settle, { once: true });
    }
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(settle, settle);

  const deadline = window.setTimeout(function () {
    forced = true;
  }, MAX_WAIT);

  /* ------------------------------------------------------------------------
     Count: eases toward the lower of real progress and the minimum pace
     ------------------------------------------------------------------------ */

  const start = performance.now();
  let shown = 0;
  let finished = false;

  gsap.set(content, { autoAlpha: 0, y: Motion.distance.sm });
  gsap.to(content, {
    autoAlpha: 1,
    y: 0,
    duration: Motion.dur.base,
    stagger: Motion.stagger.items,
    ease: Motion.ease.soft,
  });

  function render(value) {
    count.textContent = String(Math.round(value * 100));
    gsap.set(bar, { scaleX: value });
  }

  function tick(time, deltaTime) {
    const real = forced ? 1 : settled / total;
    const pace = Math.min(1, (performance.now() - start) / (MIN_DURATION * 1000));
    const target = Math.min(real, pace);

    // Frame-rate independent ease toward the target
    shown += (target - shown) * (1 - Math.pow(0.88, deltaTime / 16.67));
    if (target >= 1 && shown > 0.995) shown = 1;
    render(shown);

    if (shown === 1 && !finished) {
      finished = true;
      gsap.ticker.remove(tick);
      window.clearTimeout(deadline);
      if (status) status.textContent = "Ready";
      exit();
    }
  }

  gsap.ticker.add(tick);

  /* ------------------------------------------------------------------------
     Exit: content lifts, the panel wipes upward to reveal the page
     ------------------------------------------------------------------------ */

  function exit() {
    gsap
      .timeline({
        delay: 0.25, // let 100% land
        onComplete: function () {
          loader.remove();
        },
      })
      .to(content, {
        autoAlpha: 0,
        y: -Motion.distance.md,
        duration: Motion.dur.fast,
        stagger: 0.05,
        ease: "power2.in",
      })
      .fromTo(
        loader,
        { clipPath: "inset(0% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 100% 0%)", duration: Motion.dur.reveal, ease: Motion.ease.inOut },
        0.3
      )
      // Start the page entrance while the wipe uncovers it
      .call(release, null, 0.9);
  }
})();
