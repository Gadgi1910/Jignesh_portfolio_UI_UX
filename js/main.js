/* ==========================================================================
   Header: live date/time and full-screen menu overlay
   ========================================================================== */

(function () {
  const dateEls = document.querySelectorAll("[data-date]");
  const timeEls = document.querySelectorAll("[data-time]");

  const dateFormat = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timeFormat = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  function updateDateTime() {
    const now = new Date();
    dateEls.forEach(function (el) {
      el.textContent = dateFormat.format(now);
    });
    timeEls.forEach(function (el) {
      el.textContent = timeFormat.format(now);
    });
  }

  updateDateTime();
  setInterval(updateDateTime, 30 * 1000);

  const menuToggle = document.querySelector("[data-menu-toggle]");
  const menu = document.getElementById("site-menu");
  if (!menuToggle || !menu) return;

  const closeButton = menu.querySelector("[data-menu-close]");
  const M = window.Motion;
  const motion = Boolean(M && M.enabled);
  const OPEN_CLIP = "inset(0% 0% 0% 0%)";
  const CLOSED_CLIP = "inset(0% 0% 100% 0%)";
  let menuTimeline = null;

  function openMenu() {
    menu.hidden = false;
    document.body.classList.add("is-menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    if (closeButton) closeButton.focus();

    if (!motion) return;
    if (menuTimeline) menuTimeline.kill();

    // Panel wipes down, then the big links rise into place
    // (clearProps: GSAP leaves inline transform / translate / rotate behind,
    // which would block the CSS hover shift and arrow turn)
    menuTimeline = gsap
      .timeline()
      .fromTo(menu, { clipPath: CLOSED_CLIP }, { clipPath: OPEN_CLIP, duration: M.dur.base, ease: M.ease.inOut })
      .fromTo(
        menu.querySelectorAll(".menu-link__label"),
        { yPercent: 110 },
        { yPercent: 0, duration: M.dur.slow, stagger: M.stagger.items, ease: M.ease.out, clearProps: "all" },
        "-=0.35"
      )
      .fromTo(
        menu.querySelectorAll(
          ".menu-link__index, .menu-link__arrow, .menu-overlay__context, .menu-overlay__footer-inner"
        ),
        { autoAlpha: 0, y: M.distance.sm },
        { autoAlpha: 1, y: 0, duration: M.dur.base, stagger: M.stagger.words, ease: M.ease.soft, clearProps: "all" },
        "<0.1"
      );
  }

  function closeMenu(returnFocus) {
    menuToggle.setAttribute("aria-expanded", "false");

    function finish() {
      menu.hidden = true;
      document.body.classList.remove("is-menu-open");
      if (returnFocus !== false) menuToggle.focus();
    }

    if (!motion) return finish();
    if (menuTimeline) menuTimeline.kill();
    menuTimeline = gsap.to(menu, { clipPath: CLOSED_CLIP, duration: M.dur.fast, ease: M.ease.inOut, onComplete: finish });
  }

  menuToggle.addEventListener("click", openMenu);
  if (closeButton) closeButton.addEventListener("click", closeMenu);

  // Links to anchors on the current page need the overlay closed
  menu.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeMenu(false);
  });

  menu.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMenu();
      return;
    }

    // Keep focus inside the dialog
    if (event.key !== "Tab") return;
    const focusable = menu.querySelectorAll("a[href], button:not([disabled])");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
})();
