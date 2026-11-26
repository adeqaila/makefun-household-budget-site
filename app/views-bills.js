/* BudgetScope — views-bills.js */
window.BSViews = window.BSViews || {};
window.BSViews.bills = function () {
  var BS = window.BS, C = window.BSCharts;
  var bills = BS.bills();
  var paidTotal = 0, schedTotal = 0, paidCount = 0;
  bills.forEach(function (b) {
    if (b.status === "paid") { paidTotal += b.amount; paidCount++; } else schedTotal += b.amount;
  });

  var rows = bills.map(function (b) {
    return '<div class="bill-row"><div><strong>' + C.esc(b.name) + '</strong><div class="muted small">Due Nov ' + b.day + '</div></div>' +
      '<div style="display:flex;gap:12px;align-items:center"><span class="tx-amount">' + BS.money(b.amount) + "</span>" +
      (b.status === "paid"
        ? '<span class="badge paid">Paid</span>'
        : '<span class="badge scheduled">Scheduled</span> <button class="small" data-bill="' + b.id + '">Mark paid</button>') +
      "</div></div>";
  }).join("");

  var html =
    '<div class="page-head"><h1>Bills — November</h1><p>9 bills. ' + paidCount + ' paid (' + BS.money(paidTotal) + '), ' + BS.money(schedTotal) + ' still scheduled. Marking a bill paid updates the totals below instantly.</p></div>' +
    '<div class="grid grid-3">' +
    '<div class="card stat"><div class="stat-label">Paid so far</div><div class="stat-value">' + BS.money(paidTotal) + '</div><div class="stat-sub">' + paidCount + " of 9 bills</div></div>" +
    '<div class="card stat warn"><div class="stat-label">Still scheduled</div><div class="stat-value">' + BS.money(schedTotal) + '</div><div class="stat-sub">Total of unpaid bills</div></div>' +
    '<div class="card stat"><div class="stat-label">Due after 18 Nov</div><div class="stat-value">' + BS.money(BS.upcomingTotal()) + '</div><div class="stat-sub">Phone $42 + home insurance $187 = $229</div></div>' +
    "</div>" +
    '<div class="card" style="margin-top:16px"><h2>All bills</h2>' + rows +
    '<p class="muted small" style="margin-top:12px">Note: the “due after 18 Nov” figure counts only bills dated after the 18th. The gym ($38, 8 Nov) and subscriptions ($68, 1 Nov) are already paid, so they are not in the $229.</p></div>';

  return {
    html: html,
    bind: function () {
      document.querySelectorAll("[data-bill]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          BS.state.billsPaid[btn.getAttribute("data-bill")] = true;
          BS.save();
          window.BSRouter.render();
        });
      });
    }
  };
};
