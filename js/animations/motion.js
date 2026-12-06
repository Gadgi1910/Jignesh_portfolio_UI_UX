/* ==========================================================================
   Motion core — shared flags and helpers for every animation module
   Loaded right after GSAP + ScrollTrigger and before the other modules.
   ========================================================================== */

(function () {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const enabled = Boolean(window.gsap && window.ScrollTrigger) && !reduceMotion;

  /* Motion tokens — the one source of timing for every GSAP animation.
     CSS hover/focus transitions use the matching tokens in variables.css
     (--duration-*, --ease-*). */
  const dur = {
    fast: 0.6, // small UI: menu close, exits, counters
    base: 0.9, // fades, meta, curtains
    slow: 1.2, // headings and text reveals
    reveal: 1.4, // clip-path image / card reveals
  };
  const ease = {
    out: "expo.out", // things arriving
    inOut: "expo.inOut", // wipes, curtains, masks
    soft: "power3.out", // fades and small moves
    spring: "elastic.out(1, 0.4)", // magnetic release
  };
  const stagger = {
    letters: 0.035,
    words: 0.04,
    items: 0.08,
    cards: 0.12,
  };
  const distance = { sm: 16, md: 24, lg: 40 }; // px travelled by fade-ups

  if (enabled) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: ease.soft, duration: dur.base });
    root.classList.add("has-motion");
  }

  /* Wrap every word of an element in a mask so it can slide up into view.
     Keeps <br> and nested inline elements; safe to call twice. */
  function splitWords(element) {
    if (element.dataset.split === "true") {
      return Array.from(element.querySelectorAll(".split-word__inner"));
    }

    function walk(node) {
      Array.from(node.childNodes).forEach(function (child) {
        if (child.nodeType === Node.TEXT_NODE) {
          const fragment = document.createDocumentFragment();

          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              fragment.appendChild(document.createTextNode(" "));
              return;
            }
            const outer = document.createElement("span");
            const inner = document.createElement("span");
            outer.className = "split-word";
            inner.className = "split-word__inner";
            inner.textContent = part;
            outer.appendChild(inner);
            fragment.appendChild(outer);
          });

          node.replaceChild(fragment, child);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
          walk(child);
        }
      });
    }

    walk(element);
    element.dataset.split = "true";
    return Array.from(element.querySelectorAll(".split-word__inner"));
  }

  /* "Page entered" signal: the page transition fires it once the curtain
     starts lifting, so intro animations play in view, not under it. */
  let entered = false;
  const queue = [];

  function onEnter(callback) {
    if (entered) callback();
    else queue.push(callback);
  }

  function enter() {
    if (entered) return;
    entered = true;
    queue.splice(0).forEach(function (callback) {
      callback();
    });
  }

  window.Motion = {
    enabled: enabled,
    reduceMotion: reduceMotion,
    finePointer: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    dur: dur,
    ease: ease,
    stagger: stagger,
    distance: distance,
    splitWords: splitWords,
    onEnter: onEnter,
    enter: enter,
  };
})();
