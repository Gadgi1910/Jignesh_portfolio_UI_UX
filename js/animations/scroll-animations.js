/* ==========================================================================
   Page-load timeline + ScrollTrigger reveals
   Initial states are set immediately (under the page-transition curtain);
   the animations start when Motion.onEnter fires.
   ========================================================================== */

(function () {
  const Motion = window.Motion;
  if (!Motion || !Motion.enabled) return;

  const splitWords = Motion.splitWords;
  const dur = Motion.dur;
  const ease = Motion.ease;
  const stagger = Motion.stagger;
  const distance = Motion.distance;
  const HIDDEN_WORD = 110; // yPercent: word sits just under its mask
  const firstSection = document.querySelector("main > :first-child");

  function all(selector, scope) {
    return Array.from((scope || document).querySelectorAll(selector));
  }

  /* ------------------------------------------------------------------------
     Page-load timeline: header, intro heading words, intro content
     ------------------------------------------------------------------------ */

  const headerItems = all(
    "body > .site-header .site-header__logo, body > .site-header .site-header__utilities > *"
  );

  const introHeadings = firstSection ? all("h1, .hero__title", firstSection) : [];
  const introWords = introHeadings.flatMap(splitWords);

  const introFades = firstSection
    ? all(
        [
          ".page-context",
          ".hero > .container > .status-badge",
          ".hero__avatar",
          ".hero__socials li",
          ".hero__description",
          ".portfolio-intro__context",
          ".contact-intro__text",
          ".back-link",
          ".case-intro__disciplines",
          ".case-facts",
          ".case-intro .case-art",
        ].join(","),
        firstSection
      )
    : [];

  gsap.set(headerItems, { autoAlpha: 0, y: -distance.sm });
  gsap.set(introWords, { yPercent: HIDDEN_WORD });
  gsap.set(introFades, { autoAlpha: 0, y: distance.lg });

  /* ------------------------------------------------------------------------
     Scroll reveals: initial states
     ------------------------------------------------------------------------ */

  // Section and subsection headings reveal word by word, like the intro
  const sectionHeadings = all(
    "main h2:is(.t-h1, .t-h2, .t-h3):not(.visually-hidden), .site-footer__name"
  );
  const headingWords = sectionHeadings.map(splitWords);
  headingWords.forEach(function (words) {
    gsap.set(words, { yPercent: HIDDEN_WORD });
  });

  // Content blocks fade up in batches
  const fadeItems = all(
    [
      "main .eyebrow:not(.page-context .eyebrow)",
      ".about__text",
      ".about__stats",
      ".about__cta",
      ".about__socials",
      ".about-bio__content > :not(h2)",
      ".approach__principle",
      ".capabilities__intro > p",
      ".capability",
      ".contact-cta__lead",
      ".contact-cta .btn",
      ".contact-info > *",
      ".enquiry-form",
      ".portfolio-filters__inner",
      ".projects__more",
      ".portfolio-more",
      ".case-section .btn",
      ".case-section__copy",
      ".case-gallery .case-art",
      ".phone-grid img",
      ".phone-rows img",
      ".next-project__inner > *",
      ".site-footer__brand > :not(.site-footer__name)",
      ".site-footer__nav",
      ".site-footer__bottom",
    ].join(",")
  );
  gsap.set(fadeItems, { autoAlpha: 0, y: distance.lg });

  // Large images open with a clip-path mask
  const portraits = all(".about__portrait, .about-bio__portrait");
  portraits.forEach(function (frame) {
    gsap.set(frame, { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(frame.querySelector("img"), { scale: 1.3 });
  });

  // Project cards: masked image + meta
  const cards = all(".project-card");
  cards.forEach(function (card) {
    gsap.set(card.querySelector(".project-card__media"), { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(card.querySelector(".project-card__image"), { scale: 1.35 });
    gsap.set(card.querySelector(".project-card__meta"), { autoAlpha: 0, y: distance.md });
  });

  // Reveal observers that are still waiting (see revealRest)
  const revealGroups = [];

  /* ------------------------------------------------------------------------
     Play everything once the page is in view
     ------------------------------------------------------------------------ */

  Motion.onEnter(function () {
    gsap
      .timeline({ defaults: { ease: ease.out } })
      .to(headerItems, { autoAlpha: 1, y: 0, duration: dur.base, stagger: stagger.items }, 0)
      .to(introWords, { yPercent: 0, duration: dur.slow, stagger: stagger.words }, 0.1)
      .to(introFades, { autoAlpha: 1, y: 0, duration: dur.base, stagger: stagger.items, ease: ease.soft }, 0.45);

    initScrollReveals();
    initParallax();
    // Triggers made after the initial refresh must be measured now, or the
    // ones already in view wait for a scroll before they play
    ScrollTrigger.refresh();
    // Pages that fit the screen never scroll: check the bottom once
    requestAnimationFrame(revealRest);
  });

  /* Play-once reveals: IntersectionObserver fires straight away for content
     already in view and batches what enters together, so each batch can be
     staggered. (ScrollTrigger is kept for the scrubbed parallax below.) */
  function onReveal(elements, callback) {
    if (!elements.length) return;

    const pending = new Set(elements);
    const observer = new IntersectionObserver(
      function (entries) {
        const entering = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .map(function (entry) {
            observer.unobserve(entry.target);
            pending.delete(entry.target);
            return entry.target;
          });
        if (entering.length) callback(entering);
      },
      // Slightly inside the viewport
      { rootMargin: "0px 0px -5% 0px" }
    );

    elements.forEach(function (element) {
      observer.observe(element);
    });
    revealGroups.push({ pending: pending, observer: observer, callback: callback });
  }

  /* At the very bottom of the page nothing else can scroll into view: on tall
     screens the footer's last row stays below the observer's margin, so play
     whatever is still waiting (rendered elements only, so cards hidden behind
     LOAD MORE keep their own reveal) */
  function revealRest() {
    const root = document.documentElement;
    if (window.scrollY + window.innerHeight < root.scrollHeight - 2) return;
    revealGroups.forEach(function (group) {
      const rest = Array.from(group.pending).filter(function (element) {
        return element.getClientRects().length > 0;
      });
      if (!rest.length) return;
      rest.forEach(function (element) {
        group.observer.unobserve(element);
        group.pending.delete(element);
      });
      group.callback(rest);
    });
  }

  window.addEventListener("scroll", revealRest, { passive: true });

  function initScrollReveals() {
    onReveal(sectionHeadings, function (headings) {
      headings.forEach(function (heading) {
        gsap.to(headingWords[sectionHeadings.indexOf(heading)], {
          yPercent: 0,
          duration: dur.slow,
          stagger: stagger.words,
          ease: ease.out,
        });
      });
    });

    onReveal(fadeItems, function (batch) {
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: dur.base, stagger: stagger.items, ease: ease.soft, overwrite: true });
    });

    onReveal(portraits, function (frames) {
      frames.forEach(function (frame) {
        gsap
          .timeline()
          .to(frame, { clipPath: "inset(0% 0% 0% 0%)", duration: dur.reveal, ease: ease.inOut })
          .to(frame.querySelector("img"), { scale: 1.12, duration: dur.reveal, ease: ease.out }, 0.2);
      });
    });

    onReveal(cards, function (batch) {
      batch.forEach(function (card, index) {
        gsap
          .timeline({ delay: index * stagger.cards })
          .to(card.querySelector(".project-card__media"), {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: dur.reveal,
            ease: ease.inOut,
          })
          .to(card.querySelector(".project-card__image"), { scale: 1.15, duration: dur.reveal, ease: ease.out }, 0.15)
          .to(card.querySelector(".project-card__meta"), { autoAlpha: 1, y: 0, duration: dur.base, ease: ease.soft }, 0.6);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Parallax: small, scrubbed movements (yPercent so they never fight the
     y used by the reveals)
     ------------------------------------------------------------------------ */

  function initParallax() {
    // The hero stays put (no drift) so the badge, photo, links and heading
    // keep the spacing from the design while scrolling

    const decor = document.querySelector(".projects__decor");
    if (decor) {
      gsap.set(decor, { xPercent: -50, x: 0 });
      gsap.to(decor, {
        yPercent: 25,
        ease: "none",
        scrollTrigger: { trigger: ".projects", start: "top bottom", end: "bottom top", scrub: true },
      });
    }

    // Images drift inside their frames (they are scaled up to cover the gap)
    portraits.concat(cards.map(function (card) {
      return card.querySelector(".project-card__media");
    })).forEach(function (frame) {
      gsap.fromTo(
        frame.querySelector("img"),
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });
  }

  /* Projects page: re-measure and ease the remaining cards in after filtering */
  document.addEventListener("projects:filtered", function () {
    ScrollTrigger.refresh();
    const visibleCards = cards.filter(function (card) {
      return !card.hidden;
    });
    gsap.fromTo(
      visibleCards,
      { autoAlpha: 0, y: distance.lg },
      { autoAlpha: 1, y: 0, duration: dur.base, stagger: stagger.items, ease: ease.soft, overwrite: true }
    );
  });
})();
