/* BudgetScope — router.js : hash routes, no framework. */
window.BSRouter = (function () {
  var ROUTES = {
    "/": { view: "dashboard", title: "Dashboard" },
    "/budget": { view: "budget", title: "Budget" },
    "/transactions": { view: "transactions", title: "Transactions" },
    "/goals": { view: "goals", title: "Goals" },
    "/bills": { view: "bills", title: "Bills" },
    "/reports": { view: "reports", title: "Reports" },
    "/tools": { view: "tools", title: "Tools" }
  };

  function currentPath() {
    var h = window.location.hash || "#/";
    var p = h.slice(1) || "/";
    return ROUTES[p] ? p : "/";
  }

  function navHtml(active) {
    var links = [
      ["/", "Dashboard"], ["/budget", "Budget"], ["/transactions", "Transactions"],
      ["/goals", "Goals"], ["/bills", "Bills"], ["/reports", "Reports"], ["/tools", "Tools"]
    ];
    return links.map(function (l) {
      return '<a href="#' + l[0] + '" class="' + (l[0] === active ? "active" : "") + '">' + l[1] + "</a>";
    }).join("");
  }

  function render() {
    var path = currentPath();
    var route = ROUTES[path];
    var views = window.BSViews || {};
    var fn = views[route.view];
    var main = document.getElementById("app");
    if (!main) return;
    if (typeof fn !== "function") { main.innerHTML = "<p>Page not found.</p>"; return; }
    var out = fn();
    main.innerHTML = out.html;
    var nav = document.getElementById("main-nav");
    if (nav) nav.innerHTML = navHtml(path);
    if (typeof out.bind === "function") out.bind();
    window.scrollTo(0, 0);
  }

  function start() {
    window.addEventListener("hashchange", render);
    render();
  }

  return { start: start, render: render, currentPath: currentPath };
})();
