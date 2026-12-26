/* Homepage sections unfold each time you scroll down from the top. Content stays visible if this file fails to load. */
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var SELECTOR = [".fx-hero-grid>*", ".fx-trust>*", ".fx-head", ".fx-h2", "#fx-final-h", ".fx-res-grid>*", ".fx-nck-grid>*",
    ".fx-plan-grid>*", ".fx-drug-grid>*", ".fx-buy-grid>*", ".fx-phone-grid>*", ".fx-faq-grid>*",
    ".fx-support-grid>*", ".fx-shop", ".fx-cta-row", ".fx-foot-grid>*"].map(function (s) { return ".shell-main .fx " + s; }).join(",");

  function settle(el) {
    el.classList.remove("nv-fold", "nv-open");
    el.style.removeProperty("--nv-delay");
  }

  var seen = new IntersectionObserver(function (entries) {
    var order = 0;
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      seen.unobserve(el);
      el.style.setProperty("--nv-delay", Math.min(order++ * 110, 660) + "ms");
      el.classList.add("nv-open");
      el.addEventListener("animationend", function done(e) {
        if (e.target !== el || e.animationName !== "nv-unfold") return;
        el.removeEventListener("animationend", done);
        settle(el);
      });
    });
  }, { rootMargin: "0px 0px -40px 0px" });

  var items = document.querySelectorAll(SELECTOR);

  /* Fold only what is below the screen, so nothing animates just because the page opened. */
  function fold() {
    items.forEach(function (el) {
      if (el.classList.contains("nv-fold") || el.getBoundingClientRect().top <= window.innerHeight) return;
      el.classList.add("nv-fold");
      seen.observe(el);
    });
  }
  fold();

  /* Back at the top: fold again, so the next scroll down replays it. */
  window.addEventListener("scroll", function () {
    if (window.scrollY < 80) fold();
  }, { passive: true });

  window.addEventListener("beforeprint", function () {
    document.querySelectorAll(".nv-fold").forEach(settle);
  });
})();
