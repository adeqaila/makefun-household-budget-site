/* BudgetScope — views-budget.js */
window.BSViews = window.BSViews || {};
window.BSViews.budget = function () {
  var BS = window.BS, D = BS.D, C = window.BSCharts;
  var cats = BS.categories();
  var bTotal = 0, aTotal = 0;
  cats.forEach(function (c) { bTotal += c.budget; aTotal += c.actual; });
  var maxActual = Math.max.apply(null, cats.map(function (c) { return c.actual; }));

  var rows = cats.map(function (c) {
    var left = c.budget - c.actual;
    var used = c.budget > 0 ? Math.round(c.actual / c.budget * 100) : 0;
    var barColor = c.over ? "#c25b3f" : (used > 90 ? "#e8912d" : "#2f9e6e");
    return '<tr class="' + (c.over ? "over" : "") + '"><td><strong>' + C.esc(c.name) + "</strong></td>" +
      '<td class="num"><input class="budget-input" type="number" min="0" step="1" data-cat="' + c.id + '" value="' + c.budget + '" aria-label="Budget for ' + C.esc(c.name) + '"></td>' +
      '<td class="num">' + BS.money(c.actual) + '</td>' +
      '<td class="num">' + (left >= 0 ? BS.money(left) : "−" + BS.money(-left)) + '</td>' +
      '<td style="min-width:130px">' + C.miniBar(c.actual, maxActual, barColor) + '<span class="small muted">' + used + "% used</span></td>" +
      '<td>' + (c.over ? '<span class="badge over">Over ' + BS.money(c.actual - c.budget) + "</span>" : '<span class="badge ok">On track</span>') + "</td></tr>";
  }).join("");

  var html =
    '<div class="page-head"><h1>Budget vs actual — November</h1><p>Edit any budget figure and press Save. Changes are stored in this browser only.</p></div>' +
    '<div class="grid grid-4">' +
    '<div class="card stat"><div class="stat-label">Total budget</div><div class="stat-value" id="b-total">' + BS.money(bTotal) + '</div><div class="stat-sub">14 categories</div></div>' +
    '<div class="card stat"><div class="stat-label">Total actual</div><div class="stat-value" id="a-total">' + BS.money(aTotal) + '</div><div class="stat-sub">Spending $5,070 + savings $900</div></div>' +
    '<div class="card stat good"><div class="stat-label">Under budget by</div><div class="stat-value" id="diff-total">' + BS.money(bTotal - aTotal) + '</div><div class="stat-sub">Budget $6,028 vs actual $5,970</div></div>' +
    '<div class="card stat warn"><div class="stat-label">Categories over</div><div class="stat-value">3</div><div class="stat-sub">Dining out · Health · Home</div></div>' +
    "</div>" +
    '<div class="card" style="margin-top:16px"><h2>All 14 categories</h2>' +
    '<table><thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Actual</th><th class="num">Left</th><th>Share of spending</th><th>Status</th></tr></thead><tbody>' + rows +
    '<tr class="total-row"><td>Total</td><td class="num" id="b-total2">' + BS.money(bTotal) + '</td><td class="num">' + BS.money(aTotal) + '</td><td class="num">' + BS.money(bTotal - aTotal) + "</td><td></td><td></td></tr>" +
    "</tbody></table>" +
    '<p style="margin-top:14px"><button id="save-budgets">Save budgets</button> <button class="secondary" id="reset-budgets">Reset to original</button> <span id="budget-msg" class="muted small" role="status"></span></p>' +
    '<p class="muted small">Mini bars are scaled to the largest category (Housing, $1,850). Red = over budget, amber = over 90% used, green = comfortably inside.</p></div>';

  return {
    html: html,
    bind: function () {
      var saveBtn = document.getElementById("save-budgets");
      var msg = document.getElementById("budget-msg");
      if (saveBtn) saveBtn.addEventListener("click", function () {
        var total = 0;
        document.querySelectorAll(".budget-input").forEach(function (inp) {
          var v = Math.max(0, Math.round(Number(inp.value) || 0));
          BS.state.budgets[inp.getAttribute("data-cat")] = v;
          total += v;
        });
        BS.save();
        var el = document.getElementById("b-total");
        if (el) el.textContent = BS.money(total);
        var el2 = document.getElementById("b-total2");
        if (el2) el2.textContent = BS.money(total);
        var d = document.getElementById("diff-total");
        if (d) d.textContent = BS.money(total - aTotal);
        if (msg) msg.textContent = "Saved — budgets updated. Total budget is now " + BS.money(total) + ".";
        window.BSRouter.render();
        var m2 = document.getElementById("budget-msg");
        if (m2) m2.textContent = "Saved — budgets updated. Total budget is now " + BS.money(total) + ".";
      });
      var resetBtn = document.getElementById("reset-budgets");
      if (resetBtn) resetBtn.addEventListener("click", function () {
        BS.state.budgets = {}; BS.save(); window.BSRouter.render();
        var m2 = document.getElementById("budget-msg");
        if (m2) m2.textContent = "Budgets reset to the original November figures (total $6,028).";
      });
    }
  };
};
