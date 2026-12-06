/* ==========================================================================
   Contact page: enquiry form opens the visitor's email app with the
   message pre-filled (no server needed)
   ========================================================================== */

(function () {
  const form = document.querySelector("[data-enquiry-form]");
  const status = document.querySelector("[data-form-status]");
  if (!form) return;

  const RECIPIENT = "jigneshgadgi1929@gmail.com";

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const typeSelect = form.querySelector("#project-type");
    const projectType = typeSelect.options[typeSelect.selectedIndex].text;

    const subject = projectType + " enquiry from " + data.get("name");
    const body = [
      "Name: " + data.get("name"),
      "Email: " + data.get("email"),
      "Project type: " + projectType,
      "",
      data.get("message"),
    ].join("\n");

    window.location.href =
      "mailto:" + RECIPIENT +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    if (status) {
      status.textContent =
        "Your email app should open with the message ready to send. If it doesn't, email " +
        RECIPIENT + " directly.";
    }
  });
})();
