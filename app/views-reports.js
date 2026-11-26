/* BudgetScope — views-reports.js */
window.BSViews = window.BSViews || {};
window.BSViews.reports = function () {
  var BS = window.BS, D = BS.D, C = window.BSCharts;
  var cats = BS.categories().filter(function (c) { return c.id !== "savings"; });
  var rows = cats.map(function (c) {
    return { label: c.name, nov: c.actual, oct: D.october[c.id] };
  }).sort(function (a, b) { return (b.nov - b.oct) - (a.nov - a.oct); });

  var html =
    '<div class="page-head"><h1>Reports — six months in charts</h1><p>November spending $5,070 vs October $5,030 (+$40). Six-month average $5,043. Download the month as a CSV file below.</p></div>' +
    '<div class="grid grid-2">' +
    '<div class="card"><h2>Spending by month</h2>' + C.barChart(D.months, D.spendingTrend, { highlight: 5 }) +
    '<p class="muted small">Highest: September $5,210. Lowest: August $4,890. Range across six months: $320.</p></div>' +
    '<div class="card"><h2>Money left over by month</h2>' + C.lineChart(D.months, D.savedTrend, { color: "#2f9e6e" }) +
    '<p class="muted small">Income is a flat $6,485 every month, so this line is the mirror of spending: September left the least ($1,275), August the most ($1,595).</p></div>' +
    "</div>" +
    '<div class="card" style="margin-top:16px"><h2>November vs October, by category (October estimated)</h2>' + C.divergingBar(rows) +
    '<p class="muted small">October by category is an estimate: only the October total ($5,030) is recorded, split across categories in proportion to November. Biggest rise: Health &amp; pharmacy, $176 → $214 (+$38, the dentist visit). Biggest fall: Clothing, $118 → $96 (−$22). Home &amp; household rose $152 → $178 (+$26). Overall the month is $40 heavier than October.</p></div>' +
    '<div class="grid grid-3" style="margin-top:16px">' +
    '<div class="card"><h2>Insight 1 — three over</h2><p>Dining out (+$28), Health (+$34) and Home (+$38) ran $100 over budget combined. The dentist ($85) explains health; the other two are small, repeatable leaks.</p></div>' +
    '<div class="card"><h2>Insight 2 — savings rate</h2><p>13.9% in November. The unallocated $515 is the opportunity: moving it to savings lifts the rate to 21.8%, above the 20% guide.</p></div>' +
    '<div class="card"><h2>Insight 3 — steady base</h2><p>Fixed costs (housing $1,850 + debt $510 + subscriptions $68) are $2,428 — 37.5% of income — and never move. Every saving has to come from the flexible $2,642.</p></div>' +
    "</div>" +
    '<div class="card" style="margin-top:16px"><h2>Export</h2><p>Download every November transaction as a CSV file (date, merchant, category, amount).</p>' +
    '<p><button id="export-csv">Download November CSV</button> <span id="csv-msg" class="muted small" role="status"></span></p></div>';

  return {
    html: html,
    bind: function () {
      var btn = document.getElementById("export-csv");
      if (btn) btn.addEventListener("click", function () {
        var lines = ["date,merchant,category,amount"];
        BS.transactions().slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (t) {
          var cat = BS.categories().find(function (c) { return c.id === t.cat; });
          var m = '"' + t.merchant.replace(/"/g, '""') + '"';
          lines.push(t.date + "," + m + "," + (cat ? cat.name : t.cat) + "," + t.amount.toFixed(2));
        });
        var blob = new Blob([lines.join("\n")], { type: "text/csv" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = "budgetscope-november-2026.csv";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        var m = document.getElementById("csv-msg");
        if (m) m.textContent = "Downloaded " + (lines.length - 1) + " transactions as CSV.";
      });
    }
  };
};
