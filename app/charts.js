/* BudgetScope — charts.js : every chart is hand-built SVG. No libraries, no network. */
window.BSCharts = (function () {
  var PALETTE = ["#1e4a7a", "#2f7fb8", "#e8912d", "#2f9e6e", "#7a5fb0", "#c25b7a", "#4a9aa8", "#8a6d3b", "#5b8c5a", "#b3543f", "#6b7fa3", "#d97b4f", "#3f7d5c", "#946b2d"];
  var fmt = window.BS ? window.BS.money : function (n) { return "$" + n; };

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  function donut(items, size, centerTop, centerBottom) {
    size = size || 260;
    var total = 0; items.forEach(function (i) { total += i.value; });
    var cx = size / 2, cy = size / 2, r = size / 2 - 14, ir = r - 30;
    var a0 = -Math.PI / 2, out = "", legend = "";
    items.forEach(function (item, idx) {
      var frac = total ? item.value / total : 0;
      var a1 = a0 + frac * Math.PI * 2;
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
      var xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
      if (frac > 0) {
        out += '<path d="M ' + x0.toFixed(1) + " " + y0.toFixed(1) + " A " + r + " " + r + " 0 " + large + " 1 " + x1.toFixed(1) + " " + y1.toFixed(1) +
          " L " + xi1.toFixed(1) + " " + yi1.toFixed(1) + " A " + ir + " " + ir + " 0 " + large + " 0 " + xi0.toFixed(1) + " " + yi0.toFixed(1) +
          ' Z" fill="' + PALETTE[idx % PALETTE.length] + '"/>';
      }
      a0 = a1;
      legend += '<div class="legend-row"><span class="swatch" style="background:' + PALETTE[idx % PALETTE.length] + '"></span>' +
        '<span class="legend-name">' + esc(item.label) + '</span><span class="legend-val">' + fmt(item.value) + " · " + (Math.round(frac * 1000) / 10) + "%</span></div>";
    });
    return '<div class="chart-flex"><svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Donut chart of spending by category">' + out +
      '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-center-top">' + esc(centerTop) + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="donut-center-bottom">' + esc(centerBottom) + "</text></svg>" +
      '<div class="legend">' + legend + "</div></div>";
  }

  function barChart(labels, values, opts) {
    opts = opts || {};
    var W = opts.width || 560, H = opts.height || 240, padL = 52, padB = 28, padT = 26, padR = 10;
    var max = Math.max.apply(null, values.concat([opts.floor || 0])) * 1.12;
    var bw = (W - padL - padR) / values.length;
    var barW = Math.min(44, bw * 0.62);
    var out = "";
    var grid = opts.grid || 4;
    for (var g = 0; g <= grid; g++) {
      var v = max * g / grid, y = padT + (H - padB - padT) * (1 - g / grid);
      out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" class="grid-line"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="axis-label">$' + Math.round(v).toLocaleString("en-US") + "</text>";
    }
    values.forEach(function (val, i) {
      var h = (H - padB - padT) * val / max;
      var x = padL + i * bw + (bw - barW) / 2;
      var y = H - padB - h;
      var color = (opts.highlight !== undefined && i === opts.highlight) ? "#e8912d" : (opts.color || "#1e4a7a");
      out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="' + color + '"/>' +
        '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" class="bar-value">' + fmt(val) + "</text>" +
        '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" class="axis-label">' + esc(labels[i]) + "</text>";
    });
    return '<svg width="100%" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Bar chart">' + out + "</svg>";
  }

  function lineChart(labels, values, opts) {
    opts = opts || {};
    var W = opts.width || 560, H = opts.height || 230, padL = 52, padB = 28, padT = 26, padR = 16;
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var span = (max - min) || 1; min -= span * 0.18; max += span * 0.18;
    var X = function (i) { return padL + i * (W - padL - padR) / (values.length - 1); };
    var Y = function (v) { return padT + (H - padB - padT) * (1 - (v - min) / (max - min)); };
    var out = "", pts = "";
    var grid = 4;
    for (var g = 0; g <= grid; g++) {
      var v = min + (max - min) * g / grid, y = Y(v);
      out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" class="grid-line"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="axis-label">$' + Math.round(v).toLocaleString("en-US") + "</text>";
    }
    values.forEach(function (val, i) { pts += X(i).toFixed(1) + "," + Y(val).toFixed(1) + " "; });
    out += '<polyline points="' + pts + '" fill="none" stroke="' + (opts.color || "#2f9e6e") + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
    values.forEach(function (val, i) {
      out += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(val).toFixed(1) + '" r="4.5" fill="#fff" stroke="' + (opts.color || "#2f9e6e") + '" stroke-width="2.5"/>' +
        '<text x="' + X(i).toFixed(1) + '" y="' + (Y(val) - 10).toFixed(1) + '" text-anchor="middle" class="bar-value">' + fmt(val) + "</text>" +
        '<text x="' + X(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" class="axis-label">' + esc(labels[i]) + "</text>";
    });
    return '<svg width="100%" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Line chart">' + out + "</svg>";
  }

  function gauge(percent, label) {
    // Semi-circular gauge, 0–30% scale (savings rate context).
    var W = 260, H = 150, cx = 130, cy = 132, r = 104;
    var maxScale = 30;
    var frac = Math.max(0, Math.min(1, percent / maxScale));
    var ang = Math.PI * (1 - frac);
    var x = cx + r * Math.cos(ang), y = cy - r * Math.sin(ang);
    var arc = frac > 0.5 ? 1 : 0;
    var ticks = "";
    [0, 10, 20, 30].forEach(function (t) {
      var a = Math.PI * (1 - t / maxScale);
      var tx = cx + (r + 14) * Math.cos(a), ty = cy - (r + 14) * Math.sin(a) + 4;
      ticks += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" class="axis-label">' + t + "%</text>";
    });
    return '<svg width="100%" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Savings rate gauge">' +
      '<path d="M ' + (cx - r) + " " + cy + " A " + r + " " + r + ' 0 0 1 ' + (cx + r) + " " + cy + '" fill="none" stroke="#e2e8f0" stroke-width="18" stroke-linecap="round"/>' +
      (frac > 0 ? '<path d="M ' + (cx - r) + " " + cy + " A " + r + " " + r + " 0 0 1 " + x.toFixed(1) + " " + y.toFixed(1) + '" fill="none" stroke="#2f9e6e" stroke-width="18" stroke-linecap="round"/>' : "") +
      ticks +
      '<text x="' + cx + '" y="' + (cy - 26) + '" text-anchor="middle" class="gauge-big">' + percent + "%</text>" +
      '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="axis-label">' + esc(label || "savings rate") + "</text></svg>";
  }

  function stackedBar(segments, totalLabel) {
    var W = 560, H = 64;
    var total = 0; segments.forEach(function (s) { total += s.value; });
    var x = 0, out = "", labels = "";
    segments.forEach(function (s, i) {
      var w = total ? (s.value / total) * W : 0;
      out += '<rect x="' + x.toFixed(1) + '" y="8" width="' + w.toFixed(1) + '" height="34" fill="' + PALETTE[i % PALETTE.length] + '"' + (i === 0 ? ' rx="4"' : "") + "/>";
      var cxp = x + w / 2;
      if (w > 64) out += '<text x="' + cxp.toFixed(1) + '" y="30" text-anchor="middle" class="stack-label">' + (Math.round(s.value / total * 1000) / 10) + "%</text>";
      labels += '<div class="legend-row"><span class="swatch" style="background:' + PALETTE[i % PALETTE.length] + '"></span><span class="legend-name">' + esc(s.label) + '</span><span class="legend-val">' + fmt(s.value) + "</span></div>";
      x += w;
    });
    return '<svg width="100%" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Stacked bar">' + out + "</svg>" +
      '<div class="legend legend-inline">' + labels + '</div><p class="muted small">Total shown: ' + esc(totalLabel || fmt(total)) + "</p>";
  }

  function miniBar(value, max, color) {
    var p = max > 0 ? Math.min(100, value / max * 100) : 0;
    return '<div class="minibar"><div class="minibar-fill" style="width:' + p.toFixed(1) + "%;background:" + (color || "#1e4a7a") + '"></div></div>';
  }

  function divergingBar(rows) {
    // rows: {label, nov, oct} — change in dollars, Nov vs Oct.
    var out = "";
    var maxAbs = 1;
    rows.forEach(function (r) { maxAbs = Math.max(maxAbs, Math.abs(r.nov - r.oct)); });
    rows.forEach(function (r) {
      var d = r.nov - r.oct;
      var w = Math.abs(d) / maxAbs * 46;
      var left = d < 0 ? (50 - w) : 50;
      var color = d > 0 ? "#c25b3f" : "#2f9e6e";
      var sign = d > 0 ? "+" : "";
      out += '<div class="div-row"><span class="div-label">' + esc(r.label) + '</span><div class="div-track"><div class="div-mid"></div>' +
        '<div class="div-fill" style="left:' + left.toFixed(1) + "%;width:" + w.toFixed(1) + "%;background:" + color + '"></div></div>' +
        '<span class="div-val">' + sign + fmt(d) + " <em>(" + fmt(r.oct) + " → " + fmt(r.nov) + ")</em></span></div>";
    });
    return '<div class="diverging">' + out + '<p class="muted small">Red = spent more than October · Green = spent less than October</p></div>';
  }

  function projectionLine(goal) {
    // Monthly projection: saved + auto each month until target.
    var labels = [], values = [];
    var cur = goal.saved, m = 0;
    labels.push("Now"); values.push(cur);
    while (cur < goal.target && m < 24) { cur = Math.min(goal.target, cur + goal.auto); m++; labels.push("+" + m + " mo"); values.push(cur); }
    if (values.length < 2) { values.push(goal.target); labels.push("+1 mo"); }
    var html = lineChart(labels, values, { color: "#1e4a7a", height: 190 });
    return html + '<p class="muted small">At ' + fmt(goal.auto) + '/month, this goal is fully funded in ' + goal.months + " month" + (goal.months === 1 ? "" : "s") + " (" + fmt(goal.left) + " to go).</p>";
  }

  return { PALETTE: PALETTE, donut: donut, barChart: barChart, lineChart: lineChart, gauge: gauge, stackedBar: stackedBar, miniBar: miniBar, divergingBar: divergingBar, projectionLine: projectionLine, esc: esc };
})();
