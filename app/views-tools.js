/* BudgetScope — views-tools.js */
window.BSViews = window.BSViews || {};
window.BSViews.tools = function () {
  var BS = window.BS, D = BS.D, C = window.BSCharts;
  var s = D.split503020;

  var html =
    '<div class="page-head"><h1>Planning tools</h1><p>Four calculators that work on the Marlowe numbers — change any input and the result updates live.</p></div>' +

    '<div class="card"><h2>1 · The 50/30/20 check</h2>' +
    '<p>Needs are housing, groceries, utilities, transport, health, kids and debt. Wants are dining, entertainment, clothing, personal, subscriptions and home.</p>' +
    C.stackedBar([
      { label: "Needs", value: s.needs },
      { label: "Wants", value: s.wants },
      { label: "Savings", value: s.savings },
      { label: "Unallocated", value: s.unallocated }
    ], "$6,485 income") +
    '<div class="form-row" style="margin-top:14px"><div><label for="t-income">Monthly income ($)</label><input id="t-income" type="number" min="0" step="10" value="6485"></div></div>' +
    '<div class="tool-result" id="t-503020"></div>' +
    '<p class="muted small">Today: Needs $4,187 (64.6%) — above the 50% guide because housing is $1,850. Wants $883 (13.6%) — well under 30%. Savings $900 (13.9%). Move the unallocated $515 to savings and the savings rate becomes 21.8%.</p></div>' +

    '<div class="card" style="margin-top:16px"><h2>2 · Emergency fund</h2>' +
    '<p>Essential spending is $4,187 a month. The emergency fund holds $8,450 — that is <strong>2.0 months</strong> of cover.</p>' +
    '<div class="form-row"><div><label for="t-ess">Essential spending / month ($)</label><input id="t-ess" type="number" min="0" step="10" value="4187"></div>' +
    '<div><label for="t-saved">Already saved ($)</label><input id="t-saved" type="number" min="0" step="10" value="8450"></div>' +
    '<div><label for="t-months">Target cover (months)</label><input id="t-months" type="number" min="1" max="12" step="1" value="6"></div></div>' +
    '<div class="tool-result" id="t-emergency"></div></div>' +

    '<div class="card" style="margin-top:16px"><h2>3 · Pay off the credit card</h2>' +
    '<p>Balance $1,850 at 21.9% APR. Change the monthly payment and see the payoff time and total interest move.</p>' +
    '<div class="form-row"><div><label for="t-bal">Card balance ($)</label><input id="t-bal" type="number" min="0" step="10" value="1850"></div>' +
    '<div><label for="t-apr">APR (%)</label><input id="t-apr" type="number" min="0" step="0.1" value="21.9"></div>' +
    '<div><label for="t-pay">Monthly payment ($)</label><input id="t-pay" type="number" min="1" step="10" value="200"></div></div>' +
    '<div class="tool-result" id="t-debt"></div>' +
    '<p class="muted small">At $200/month the card clears in about 10 months with about $190 of interest. Paying $300/month clears it in about 7 months with about $120 of interest.</p></div>' +

    '<div class="card" style="margin-top:16px"><h2>4 · Weekly grocery planner</h2>' +
    '<p>Groceries are $720 a month — $180 a week. Set your own monthly figure and the weekly budget follows.</p>' +
    '<div class="form-row"><div><label for="t-groc">Groceries / month ($)</label><input id="t-groc" type="number" min="0" step="10" value="720"></div>' +
    '<div><label for="t-weeks">Weeks in the month</label><select id="t-weeks"><option value="4">4 weeks</option><option value="4.33" selected>4.33 weeks (average month)</option><option value="5">5 weeks</option></select></div></div>' +
    '<div class="tool-result" id="t-weekly"></div></div>';

  return {
    html: html,
    bind: function () {
      function num(id, def) { var el = document.getElementById(id); var v = el ? Number(el.value) : def; return (isFinite(v) && v >= 0) ? v : def; }

      function calc503020() {
        var income = num("t-income", 6485) || 6485;
        var el = document.getElementById("t-503020");
        if (!el) return;
        var needsT = income * 0.5, wantsT = income * 0.3, saveT = income * 0.2;
        el.innerHTML = '<div class="big">50/30/20 targets on ' + BS.money(income) + '</div>' +
          '<div class="kv"><span>Needs target (50%)</span><b>' + BS.money(needsT) + '</b></div>' +
          '<div class="kv"><span>Wants target (30%)</span><b>' + BS.money(wantsT) + '</b></div>' +
          '<div class="kv"><span>Savings target (20%)</span><b>' + BS.money(saveT) + '</b></div>' +
          '<p style="margin:8px 0 0">Actual: Needs ' + BS.money(4187) + ' (' + BS.pct(4187 / income * 100) + ') · Wants ' + BS.money(883) + ' (' + BS.pct(883 / income * 100) + ') · Savings ' + BS.money(900) + ' (' + BS.pct(900 / income * 100) + ').</p>';
      }

      function calcEmergency() {
        var ess = num("t-ess", 4187), saved = num("t-saved", 8450), months = num("t-months", 6) || 6;
        var el = document.getElementById("t-emergency");
        if (!el) return;
        var target = ess * months;
        var cover = ess > 0 ? saved / ess : 0;
        el.innerHTML = '<div class="big">' + BS.money(target) + ' needed for ' + months + ' months</div>' +
          '<div class="kv"><span>Already saved</span><b>' + BS.money(saved) + " (" + (Math.round(cover * 10) / 10) + ' months of cover)</b></div>' +
          '<div class="kv"><span>Still to save</span><b>' + BS.money(Math.max(0, target - saved)) + "</b></div>" +
          '<div class="kv"><span>3 months would need</span><b>' + BS.money(ess * 3) + "</b></div>" +
          '<div class="kv"><span>6 months would need</span><b>' + BS.money(ess * 6) + "</b></div>";
      }

      function calcDebt() {
        var bal = num("t-bal", 1850), apr = num("t-apr", 21.9), pay = num("t-pay", 200) || 1;
        var el = document.getElementById("t-debt");
        if (!el) return;
        var r = apr / 100 / 12, b = bal, months = 0, interest = 0;
        if (pay <= b * r) {
          el.innerHTML = '<div class="big">Payment too small</div><p>A payment of ' + BS.money(pay) + " does not cover the monthly interest (" + BS.money(b * r) + ") — the balance would never fall. Raise the payment.</p>";
          return;
        }
        while (b > 0 && months < 600) {
          var intr = b * r; interest += intr; b = b + intr - pay; months++;
          if (b < 0) b = 0;
        }
        el.innerHTML = '<div class="big">Debt-free in ' + months + ' month' + (months === 1 ? "" : "s") + '</div>' +
          '<div class="kv"><span>Total interest paid</span><b>' + BS.money(Math.round(interest)) + '</b></div>' +
          '<div class="kv"><span>Total paid overall</span><b>' + BS.money(Math.round(bal + interest)) + "</b></div>";
      }

      function calcWeekly() {
        var groc = num("t-groc", 720);
        var sel = document.getElementById("t-weeks");
        var weeks = sel ? Number(sel.value) : 4.33;
        var el = document.getElementById("t-weekly");
        if (!el) return;
        el.innerHTML = '<div class="big">' + BS.money(Math.round(groc / weeks)) + ' per week</div>' +
          '<div class="kv"><span>Per day</span><b>' + BS.money(Math.round(groc / 30)) + '</b></div>' +
          '<div class="kv"><span>Per shop (2 shops a week)</span><b>' + BS.money(Math.round(groc / weeks / 2)) + "</b></div>";
      }

      ["t-income"].forEach(function (id) { var e = document.getElementById(id); if (e) e.addEventListener("input", calc503020); });
      ["t-ess", "t-saved", "t-months"].forEach(function (id) { var e = document.getElementById(id); if (e) e.addEventListener("input", calcEmergency); });
      ["t-bal", "t-apr", "t-pay"].forEach(function (id) { var e = document.getElementById(id); if (e) e.addEventListener("input", calcDebt); });
      ["t-groc"].forEach(function (id) { var e = document.getElementById(id); if (e) e.addEventListener("input", calcWeekly); });
      var w = document.getElementById("t-weeks"); if (w) w.addEventListener("change", calcWeekly);
      calc503020(); calcEmergency(); calcDebt(); calcWeekly();
    }
  };
};
