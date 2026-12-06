/* ==========================================================================
   Projects page: category filters, "Load more" and staggered layout re-flow
   Cards marked [data-more] stay hidden until "Load more" is pressed. Without
   JavaScript every card shows and the button stays hidden.
   ========================================================================== */

(function () {
  const grid = document.querySelector("[data-project-grid]");
  const chips = document.querySelectorAll("[data-filter]");
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll("[data-category]"));
  const moreWrap = document.querySelector("[data-load-more-wrap]");
  const moreButton = document.querySelector("[data-load-more]");
  // Layout repeats every 3 visible cards: left, offset right, featured
  const pattern = ["", "project-grid__item--offset", "project-grid__item--featured"];

  let category = "all";
  let expanded = false;

  function matches(card) {
    return category === "all" || card.dataset.category === category;
  }

  function render() {
    let index = 0;
    let waiting = 0; // matching cards still behind "Load more"

    cards.forEach(function (card) {
      const behindMore = card.hasAttribute("data-more") && !expanded;
      const visible = matches(card) && !behindMore;
      if (matches(card) && behindMore) waiting += 1;

      card.hidden = !visible;
      card.classList.remove("project-grid__item--offset", "project-grid__item--featured");

      if (visible) {
        const modifier = pattern[index % pattern.length];
        if (modifier) card.classList.add(modifier);
        index += 1;
      }
    });

    if (moreWrap) moreWrap.hidden = waiting === 0;

    chips.forEach(function (chip) {
      chip.setAttribute("aria-pressed", String(chip.dataset.filter === category));
    });
  }

  function announce() {
    // Lets the animation layer re-measure and ease the cards in
    document.dispatchEvent(new CustomEvent("projects:filtered"));
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      category = chip.dataset.filter;
      render();
      announce();
    });
  });

  if (moreButton) {
    moreButton.addEventListener("click", function () {
      const firstNew = cards.find(function (card) {
        return card.hasAttribute("data-more") && matches(card);
      });
      expanded = true;
      render();
      // Keep keyboard users in place: focus moves to the first new project.
      // Done before announce(), whose fade-in briefly hides the cards and
      // a hidden element cannot take focus.
      if (firstNew) firstNew.focus({ preventScroll: true });
      announce();
    });
  }

  render();
})();
