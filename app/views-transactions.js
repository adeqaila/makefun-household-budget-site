/* BudgetScope — views-transactions.js */
window.BSViews = window.BSViews || {};
window.BSViews.transactions = function () {
  var BS = window.BS, D = BS.D, C = window.BSCharts;
  var cats = BS.categories();
  var options = cats.map(function (c) { return '<option value="' + c.id + '">' + C.esc(c.name) + "</option>"; }).join("");

  function rowsHtml(list) {
    if (!list.length) return '<tr><td colspan="5">No transactions match. Try clearing the search or filter.</td></tr>';
    return list.map(function (t) {
      var cat = cats.find(function (c) { return c.id === t.cat; });
      return "<tr><td>Nov " + t.day + "</td><td><strong>" + C.esc(t.merchant) + "</strong>" + (t.note ? ' <span class="badge scheduled">' + C.esc(t.note) + "</span>" : "") + "</td>" +
        "<td>" + C.esc(cat ? cat.name : t.cat) + "</td>" +
        '<td class="num tx-amount">' + BS.money2(t.amount) + '</td>' +
        '<td><button class="secondary small" data-del="' + C.esc(t.id) + '">Delete</button></td></tr>';
    }).join("");
  }

  var all = BS.transactions();
  var total = 0; all.forEach(function (t) { total += t.amount; });

  var html =
    '<div class="page-head"><h1>Transactions — November</h1><p><span id="tx-count">' + all.length + '</span> transactions · total <strong id="tx-total">' + BS.money2(total) + '</strong>. Search, filter, add or delete — everything updates live.</p></div>' +
    '<div class="card"><h2>Add a transaction</h2>' +
    '<form id="add-tx"><div class="form-row">' +
    '<div><label for="tx-day">Day (Nov)</label><input id="tx-day" type="number" min="1" max="30" value="18" required></div>' +
    '<div><label for="tx-merchant">Merchant / description</label><input id="tx-merchant" type="text" placeholder="e.g. FreshMart" required></div>' +
    '<div><label for="tx-cat">Category</label><select id="tx-cat">' + options + "</select></div>" +
    '<div><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
    '</div><button type="submit">Add transaction</button> <span id="tx-msg" class="muted small" role="status"></span></form></div>' +
    '<div class="card" style="margin-top:16px"><h2>All transactions</h2>' +
    '<div class="toolbar"><div class="field"><label for="tx-filter">Filter by category</label><select id="tx-filter"><option value="">All categories</option>' + options + '</select></div>' +
    '<div class="field"><label for="tx-search">Search</label><input id="tx-search" type="text" placeholder="Search merchant…"></div></div>' +
    '<table><thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody id="tx-body">' + rowsHtml(all) + "</tbody></table></div>";

  return {
    html: html,
    bind: function () {
      var body = document.getElementById("tx-body");
      var filter = document.getElementById("tx-filter");
      var search = document.getElementById("tx-search");
      var count = document.getElementById("tx-count");
      var totalEl = document.getElementById("tx-total");

      function refresh() {
        var list = BS.transactions();
        var f = filter ? filter.value : "";
        var q = search ? search.value.trim().toLowerCase() : "";
        if (f) list = list.filter(function (t) { return t.cat === f; });
        if (q) list = list.filter(function (t) { return t.merchant.toLowerCase().indexOf(q) !== -1; });
        body.innerHTML = rowsHtml(list);
        var t2 = 0; list.forEach(function (t) { t2 += t.amount; });
        if (count) count.textContent = list.length;
        if (totalEl) totalEl.textContent = BS.money2(t2);
        bindDeletes();
      }
      function bindDeletes() {
        body.querySelectorAll("[data-del]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var id = btn.getAttribute("data-del");
            var idx = BS.state.deletedTx.indexOf(id);
            if (idx === -1) BS.state.deletedTx.push(id);
            var ex = BS.state.extraTx.findIndex(function (t) { return t.id === id; });
            if (ex !== -1) BS.state.extraTx.splice(ex, 1);
            BS.save(); refresh();
          });
        });
      }
      if (filter) filter.addEventListener("change", refresh);
      if (search) search.addEventListener("input", refresh);
      bindDeletes();

      var form = document.getElementById("add-tx");
      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        var day = Math.max(1, Math.min(30, Number(document.getElementById("tx-day").value) || 18));
        var merchant = document.getElementById("tx-merchant").value.trim();
        var cat = document.getElementById("tx-cat").value;
        var amount = Math.round(Number(document.getElementById("tx-amount").value) * 100) / 100;
        if (!merchant || !(amount > 0)) return;
        var t = { id: "user-" + Date.now(), date: "2026-11-" + String(day).padStart(2, "0"), day: day, cat: cat, merchant: merchant, amount: amount, note: "" };
        BS.state.extraTx.push(t); BS.save();
        var m = document.getElementById("tx-msg");
        if (m) m.textContent = "Added: " + merchant + " " + BS.money2(amount) + ".";
        form.reset();
        document.getElementById("tx-day").value = 18;
        refresh();
      });
    }
  };
};
