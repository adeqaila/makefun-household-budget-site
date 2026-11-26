/* BudgetScope — views-goals.js */
window.BSViews = window.BSViews || {};
window.BSViews.goals = function () {
  var BS = window.BS, C = window.BSCharts;
  var goals = BS.goals();
  var totalSaved = 0, totalTarget = 0;
  goals.forEach(function (g) { totalSaved += g.saved; totalTarget += g.target; });

  var cards = goals.map(function (g) {
    return '<div class="card"><div class="goal-head"><h2>' + C.esc(g.name) + '</h2><strong>' + g.pct + '%</strong></div>' +
      '<p class="muted">' + BS.money(g.saved) + " saved of " + BS.money(g.target) + " · " + BS.money(g.left) + " to go · auto-save " + BS.money(g.auto) + "/month</p>" +
      '<div class="progress"><div class="progress-fill" style="width:' + Math.min(100, g.pct) + '%"></div></div>' +
      '<p style="margin-top:10px">' + C.esc(g.note) + ". Fully funded in about <strong>" + g.months + " month" + (g.months === 1 ? "" : "s") + "</strong> at the current auto-save.</p>" +
      C.projectionLine(g) +
      '<form class="contribute" data-goal="' + g.id + '"><div class="form-row"><div><label for="amt-' + g.id + '">Add a contribution ($)</label>' +
      '<input id="amt-' + g.id + '" type="number" min="1" step="1" placeholder="e.g. 100" required></div></div>' +
      '<button type="submit">Add contribution</button></form></div>';
  }).join("");

  var html =
    '<div class="page-head"><h1>Goals</h1><p>' + BS.money(totalSaved) + " saved toward " + BS.money(totalTarget) + " across 4 goals (" + Math.round(totalSaved / totalTarget * 100) + "% overall). Each chart projects the month the goal is fully funded.</p></div>" +
    '<div class="callout green"><p><strong>Emergency fund first:</strong> $8,450 saved covers 2.0 months of essential spending ($4,187/month). Three months needs $12,561; six months needs $25,122. The emergency goal ($12,000) is the 3-month cushion, near enough.</p></div>' +
    '<div class="grid grid-2">' + cards + "</div>";

  return {
    html: html,
    bind: function () {
      document.querySelectorAll("form.contribute").forEach(function (form) {
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          var id = form.getAttribute("data-goal");
          var inp = form.querySelector("input");
          var amt = Math.round(Number(inp.value) || 0);
          if (amt <= 0) return;
          BS.state.goalExtra[id] = (BS.state.goalExtra[id] || 0) + amt;
          BS.save();
          window.BSRouter.render();
        });
      });
    }
  };
};
