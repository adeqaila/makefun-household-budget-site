/* BudgetScope — main.js : boot + render. */
(function () {
  function boot() {
    if (window.BSRouter) window.BSRouter.start();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
