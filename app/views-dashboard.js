/* BudgetScope — views-dashboard.js */
window.BSViews = window.BSViews || {};
window.BSViews.dashboard = function () {
  var BS = window.BS, D = BS.D, C = window.BSCharts;
  var cats = BS.categories();
  var over = cats.filter(function (c) { return c.over; });
  var spendCats = cats.filter(function (c) { return c.id !== "savings"; });
  var donutItems = spendCats.map(function (c) { return { label: c.name, value: c.actual }; });
  var upcoming = BS.bills().filter(function (b) { return b.status === "scheduled"; });
  var goals = BS.goals();

  var alerts = over.map(function (c) {
    var diff = c.actual - c.budget;
    return '<li><strong>' + C.esc(c.name) + '</strong> is ' + BS.money(diff) + ' over budget (' + BS.money(c.actual) + " of " + BS.money(c.budget) + ").</li>";
  }).join("");

  var goalRows = goals.map(function (g) {
    return '<div class="kv"><span>' + C.esc(g.name) + '</span><b>' + BS.money(g.saved) + " of " + BS.money(g.target) + " · " + g.pct + "%</b></div>" +
      '<div class="progress" style="margin:2px 0 10px"><div class="progress-fill" style="width:' + Math.min(100, g.pct) + '%"></div></div>';
  }).join("");

  var billRows = upcoming.map(function (b) {
    return '<div class="kv"><span>' + C.esc(b.name) + " · Nov " + b.day + "</span><b>" + BS.money(b.amount) + "</b></div>";
  }).join("");

  var html =
    '<div class="page-head"><h1>November at a glance</h1><p>Income $6,485 · spending $5,070 · saved $900 · $515 still unallocated. The story of the month, told in charts.</p></div>' +
    '<div class="grid grid-4">' +
    '<div class="card stat"><div class="stat-label">Income · Nov</div><div class="stat-value">$6,485</div><div class="stat-sub">Alex $3,900 + Sam $2,500 + cashback $85</div></div>' +
    '<div class="card stat"><div class="stat-label">Spending · Nov</div><div class="stat-value">$5,070</div><div class="stat-sub">of $5,128 budgeted (excl. savings)</div></div>' +
    '<div class="card stat good"><div class="stat-label">Saved · Nov</div><div class="stat-value">$900</div><div class="stat-sub">Emergency $350 · Holiday $250 · Car $200 · Renovation $100</div></div>' +
    '<div class="card stat warn"><div class="stat-label">Still unallocated</div><div class="stat-value">$515</div><div class="stat-sub">Total out $5,970 of $6,485 income</div></div>' +
    "</div>" +
    '<div class="grid grid-2w" style="margin-top:16px">' +
    '<div class="card"><h2>Where the $5,070 went</h2>' + C.donut(donutItems, 250, "Spending", "$5,070") +
    '<p class="muted small">Housing alone is 36.5% of spending. The three biggest slices — housing, groceries, transport — are 67.7% of the month.</p></div>' +
    '<div class="card"><h2>Savings rate</h2>' + C.gauge(D.savingsRate, "of income saved") +
    '<p><strong>13.9%</strong> of income went to savings in November ($900 of $6,485). The 50/30/20 guide suggests 20% — moving the unallocated $515 to savings would lift the rate to <strong>21.8%</strong>.</p>' +
    '<div class="callout"><p><strong>3 categories over budget:</strong> Dining out +$28, Health &amp; pharmacy +$34, Home &amp; household +$38. Together $100 over — still $58 under the total budget of $6,028.</p></div></div>' +
    "</div>" +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<div class="card"><h2>Spending, last 6 months</h2>' + C.barChart(D.months, D.spendingTrend, { highlight: 5 }) +
    '<p class="muted small">Six-month average: $5,043. November ($5,070) sits $27 above the average and $140 below the September peak ($5,210).</p></div>' +
    '<div class="card"><h2>Money left over each month</h2>' + C.lineChart(D.months, D.savedTrend, { color: "#2f9e6e" }) +
    '<p class="muted small">Income minus spending. November left $1,415 — of which $900 was moved to savings and $515 is still unallocated.</p></div>' +
    "</div>" +
    '<div class="grid grid-3" style="margin-top:16px">' +
    '<div class="card"><h2>Over budget — act now</h2><ul class="alert-list">' + alerts + '</ul><p><a href="#/budget">Open the budget table →</a></p></div>' +
    '<div class="card"><h2>Goals</h2>' + goalRows + '<p><a href="#/goals">See projections →</a></p></div>' +
    '<div class="card"><h2>Bills coming up</h2>' + billRows +
    '<div class="kv"><span><strong>Total still to come</strong></span><b>' + BS.money(BS.upcomingTotal()) + "</b></div>" +
    '<p class="muted small">Phone $42 on 20 Nov + home insurance $187 on 25 Nov = $229 after 18 Nov.</p><p><a href="#/bills">Manage bills →</a></p></div>' +
    "</div>";

  return { html: html, bind: function () {} };
};
