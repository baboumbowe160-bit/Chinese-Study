/* Smooth page changes: a gentle fade-in whenever a screen is swapped for another one. */
(function () {
  "use strict";
  function watch(id) {
    const c = document.getElementById(id); if (!c || !window.MutationObserver) return;
    let first = c.firstElementChild;
    new MutationObserver(() => {
      const f = c.firstElementChild;
      if (f && f !== first) { c.classList.remove("pgin"); void c.offsetWidth; c.classList.add("pgin"); }
      first = f;
    }).observe(c, { childList: true });
  }
  ["hpane", "cpane", "bpane", "upane", "paneA"].forEach(watch);
})();
