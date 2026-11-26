/* BudgetScope — store.js : state + localStorage persistence. No network. */
window.BS = (function () {
  var KEY = "budgetscope-v1";
  var D = window.BS_DATA;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function freshState() {
    return {
      budgets: {},            // catId -> edited budget (only overrides)
      extraTx: [],            // transactions added by the user
      deletedTx: [],          // ids of seed transactions the user removed
      goalExtra: {},          // goalId -> extra contributed
      billsPaid: {}           // billId -> true when marked paid by the user
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return freshState();
      var s = JSON.parse(raw);
      if (!s || typeof s !== "object") return freshState();
      var f = freshState();
      Object.keys(f).forEach(function (k) { if (s[k] !== undefined) f[k] = s[k]; });
      return f;
    } catch (e) { return freshState(); }
  }

  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function money(n) {
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }
  function money2(n) {
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function pct(n) { return (Math.round(n * 10) / 10) + "%"; }

  function categories() {
    return D.categories.map(function (c) {
      var b = (state.budgets[c.id] !== undefined) ? state.budgets[c.id] : c.budget;
      return { id: c.id, name: c.name, budget: b, actual: c.actual, over: c.actual > b };
    });
  }

  function transactions() {
    var list = D.transactions.filter(function (t) { return state.deletedTx.indexOf(t.id) === -1; });
    return list.concat(state.extraTx).slice().sort(function (a, b) {
      return (a.date < b.date ? 1 : a.date > b.date ? -1 : b.amount - a.amount);
    });
  }

  function catActual(id) {
    // Actuals stay anchored to the dataset; user-added transactions add on top.
    var base = 0;
    D.categories.forEach(function (c) { if (c.id === id) base = c.actual; });
    var extra = 0;
    state.extraTx.forEach(function (t) { if (t.cat === id) extra += t.amount; });
    var removed = 0;
    D.transactions.forEach(function (t) {
      if (t.cat === id && state.deletedTx.indexOf(t.id) !== -1) removed += t.amount;
    });
    return Math.round((base + extra - removed) * 100) / 100;
  }

  function goals() {
    return D.goals.map(function (g) {
      var saved = g.saved + (state.goalExtra[g.id] || 0);
      var left = Math.max(0, g.target - saved);
      var months = g.auto > 0 ? Math.ceil(left / g.auto) : null;
      return { id: g.id, name: g.name, target: g.target, saved: saved, auto: g.auto, note: g.note, left: left, months: months, pct: Math.round(saved / g.target * 1000) / 10 };
    });
  }

  function bills() {
    return D.bills.map(function (b) {
      var status = (state.billsPaid[b.id] === true) ? "paid" : b.status;
      return { id: b.id, name: b.name, amount: b.amount, day: b.day, status: status };
    });
  }

  function upcomingTotal() {
    var t = 0;
    bills().forEach(function (b) { if (b.status === "scheduled") t += b.amount; });
    return t;
  }

  function resetAll() { state = freshState(); save(); }

  return {
    D: D, state: state, save: save, money: money, money2: money2, pct: pct,
    categories: categories, transactions: transactions, catActual: catActual,
    goals: goals, bills: bills, upcomingTotal: upcomingTotal, resetAll: resetAll
  };
})();
