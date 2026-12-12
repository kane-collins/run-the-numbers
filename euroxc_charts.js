// Euro XC medal timelines for Run the Numbers.
// Adds to the shared RTN object (same pattern as indiv_charts.js). Needs no d3.
//
//   RTN.euroMedalLegend(el)
//   RTN.euroMedalTimeline(el, XC_EURO_MEDALS, { event: 'team', aria: '...' })
//
// event: 'team' (tooltip lists the scorers) or 'individual' (tooltip shows the medallist).
// Optional overrides: first, last, skip, since, markers.
(function (RTN) {

  var DEFAULTS = {
    first: 1994, last: 2025, skip: [2020], since: 2019,
    markers: { 1997: 'U20 races added', 2006: 'U23 races added' }
  };
  var MINCOL = 42, MAXCOL = 58, STEP = 38, R = 16.5;
  var ORDER = { Gold: 0, Silver: 1, Bronze: 2 };

  var CSS = [
    '.xcm-chart, .xcm-legend {',
    '  --xc-ink: #2B2622; --xc-muted: #6E655C; --xc-band: #F1E5D0; --xc-rule: #A89C8E; --xc-dot: #C9BFB2;',
    '  --xc-gold: #E3B93C; --xc-gold-rim: #B38B17; --xc-silver: #C4C4C4; --xc-silver-rim: #8F8F8F;',
    '  --xc-bronze: #C98A55; --xc-bronze-rim: #955C2E; --xc-tip-bg: #2B2622; --xc-tip-ink: #FBF7F0; }',
    '.xcm-chart { position: relative; }',
    '.xcm-chart svg { display: block; overflow: visible; max-width: 100%; }',
    '.xcm-chart .xc-yr  { font-family: inherit; font-size: 11px; fill: var(--xc-ink); text-anchor: middle; }',
    '.xcm-chart .xc-lab { font-family: inherit; font-size: 9.5px; font-weight: 700; fill: var(--xc-ink); text-anchor: middle; pointer-events: none; }',
    '.xcm-chart .xc-mk  { font-family: inherit; font-size: 11px; fill: var(--xc-muted); }',
    '.xcm-chart .xc-coin { cursor: pointer; outline: none; }',
    '.xcm-chart .xc-coin circle { stroke-width: 2; transition: stroke-width .12s; }',
    '.xcm-chart .xc-coin:hover circle, .xcm-chart .xc-coin:focus-visible circle, .xcm-chart .xc-coin.on circle { stroke-width: 3.5; }',
    '.xcm-chart .xc-coin:focus-visible circle { stroke: var(--xc-ink); }',
    '.xcm-chart .xc-Gold circle   { fill: var(--xc-gold);   stroke: var(--xc-gold-rim); }',
    '.xcm-chart .xc-Silver circle { fill: var(--xc-silver); stroke: var(--xc-silver-rim); }',
    '.xcm-chart .xc-Bronze circle { fill: var(--xc-bronze); stroke: var(--xc-bronze-rim); }',
    '.xcm-tip { position: absolute; z-index: 5; pointer-events: none; opacity: 0; background: var(--xc-tip-bg);',
    '  color: var(--xc-tip-ink); border-radius: 8px; padding: 9px 12px; font-size: 14px; line-height: 1.4;',
    '  max-width: 260px; box-shadow: 0 4px 14px rgba(43,38,34,.25); transition: opacity .1s; }',
    '.xcm-tip.show { opacity: 1; }',
    '.xcm-tip b { display: block; font-size: 15px; }',
    '.xcm-tip .xc-tm { display: flex; align-items: center; gap: 6px; margin: 2px 0 4px; }',
    '.xcm-tip .xc-tm i, .xcm-legend i { border-radius: 50%; border: 2px solid; display: inline-block; }',
    '.xcm-tip .xc-tm i { width: 11px; height: 11px; }',
    '.xcm-tip .xc-names { display: block; color: #E9E1D5; }',
    '.xcm-tip small { display: block; margin-top: 4px; color: #C9BFB2; }',
    '.xcm-legend { display: flex; gap: 18px; justify-content: center; flex-wrap: wrap; margin: 6px 0 10px; font-size: 14px; }',
    '.xcm-legend span { display: inline-flex; align-items: center; gap: 7px; }',
    '.xcm-legend i { width: 16px; height: 16px; }',
    '.xcm-chart, .xcm-legend, .xcm-tablewrap { --xc-good: #1F8A4C; --xc-bad: #C8553D; --xc-base: #9A9187; --xc-line: #E6DFD3; }',
    '.xcm-tablewrap { --xc-ink: #2B2622; --xc-muted: #6E655C; --xc-band: #F1E5D0; --xc-gold: #E3B93C; --xc-gold-rim: #B38B17;',
    '  --xc-silver: #C4C4C4; --xc-silver-rim: #8F8F8F; --xc-bronze: #C98A55; --xc-bronze-rim: #955C2E; overflow-x: auto; }',
    '.xcm-table { width: 100%; border-collapse: collapse; font-size: 15px; font-variant-numeric: tabular-nums; color: var(--xc-ink); }',
    '.xcm-table th { padding: 8px 10px; border-bottom: 2px solid var(--xc-ink); font-weight: 600; text-align: right; white-space: nowrap; }',
    '.xcm-table td { padding: 8px 10px; border-bottom: 1px solid var(--xc-line); text-align: right; }',
    '.xcm-table .l { text-align: left; }',
    '.xcm-table td.z { color: #B3AA9F; }',
    '.xcm-table td.code { color: var(--xc-muted); font-size: 13px; padding-left: 0; }',
    '.xcm-table tr.hi td { background: var(--xc-band); font-weight: 600; }',
    '.xcm-table th i { width: 12px; height: 12px; border-radius: 50%; border: 2px solid; display: inline-block; margin-right: 6px; vertical-align: -1px; }',
    '.xcm-table caption { position: absolute; left: -9999px; }',
    '@media (max-width: 480px) { .xcm-table { font-size: 14px; } .xcm-table th, .xcm-table td { padding: 7px 6px; } .xcm-table .xc-gl { display: none; } .xcm-table th i { margin-right: 0; } }',
    '.xcm-chart .xc-seg { stroke-width: 3; stroke-linecap: butt; }',
    '.xcm-chart .xc-rowlab { font-family: inherit; font-size: 12px; fill: var(--xc-muted); text-anchor: end; }',
    '.xcm-chart .xc-rowlab.hi { fill: var(--xc-ink); font-weight: 700; }',
    '.xcm-chart .xc-row { outline: none; cursor: default; }',
    '.xcm-chart .xc-row .hit { fill: transparent; }',
    '.xcm-chart .xc-row:hover .hit, .xcm-chart .xc-row:focus-visible .hit, .xcm-chart .xc-row.on .hit { fill: rgba(43,38,34,.06); }',
    '.xcm-chart .xc-grid { stroke: var(--xc-line); stroke-width: 1; }',
    '.xcm-chart .xc-tick { font-family: inherit; font-size: 11px; fill: var(--xc-muted); text-anchor: middle; }',
    '.xcm-chart .xc-axlab { font-family: inherit; font-size: 12px; fill: var(--xc-ink); }',
    '.xcm-chart .xc-None circle { fill: none; stroke: var(--xc-rule); stroke-dasharray: 3 3; }',
    '.xcm-tip em { font-style: italic; color: #fff; text-decoration: underline; }'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('xcm-css')) return;
    var s = document.createElement('style');
    s.id = 'xcm-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function abbr(key) { var p = key.split(' '); return [p[0] === 'Senior' ? 'Sr' : p[0], p[1].charAt(0)]; }

  RTN.euroMedalLegend = function (el) {
    injectCss();
    el.classList.add('xcm-legend');
    el.innerHTML = ['Gold', 'Silver', 'Bronze'].map(function (m) {
      var k = m.toLowerCase();
      return '<span><i style="background:var(--xc-' + k + ');border-color:var(--xc-' + k + '-rim)"></i>' + m + '</span>';
    }).join('');
  };

  RTN.euroMedalTimeline = function (el, data, opts) {
    injectCss();
    opts = opts || {};
    var event = opts.event || 'team';
    var o = {};
    Object.keys(DEFAULTS).forEach(function (k) { o[k] = opts[k] != null ? opts[k] : DEFAULTS[k]; });
    var skip = [].concat(o.skip);

    var years = [];
    for (var y = o.first; y <= o.last; y++) if (skip.indexOf(y) < 0) years.push(y);

    var items = data[event].map(function (m) { return Object.assign({}, m); }).sort(function (a, b) {
      return a.year - b.year || ORDER[a.medal] - ORDER[b.medal] || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
    });
    var by = {};
    items.forEach(function (m, i) { m.i = i; (by[m.year] = by[m.year] || []).push(m); });

    el.classList.add('xcm-chart');
    el.innerHTML = '<div class="xcm-plot"></div><div class="xcm-tip" role="tooltip"></div>';
    var host = el.querySelector('.xcm-plot'), tip = el.querySelector('.xcm-tip');
    var pinned = null, COL = MINCOL;

    function kind(m) { return (event === 'team' ? 'Team ' : 'Individual ') + m.medal.toLowerCase(); }

    function show(g) {
      var m = items[+g.getAttribute('data-i')], k = m.medal.toLowerCase();
      var html = '<b>' + m.year + ' · ' + esc(m.key) + '</b><span class="xc-tm"><i style="background:var(--xc-' + k +
        ');border-color:var(--xc-' + k + '-rim)"></i>' + esc(kind(m)) + '</span>';
      if (event === 'team') {
        html += '<span class="xc-names">' + (m.athletes && m.athletes.length ? esc(m.athletes.join(', ')) : 'Scorers not available') + '</span>';
        if (m.confirmed === false) html += '<small>Scorers inferred from finishing places.</small>';
      } else if (m.athlete) {
        html += '<span class="xc-names">' + esc(m.athlete) + '</span>';
      }
      tip.innerHTML = html;
      var f = el.getBoundingClientRect(), c = g.querySelector('circle').getBoundingClientRect();
      var cx = c.left + c.width / 2 - f.left, top = c.top - f.top, w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(w / 2 + 4, Math.min(f.width - w / 2 - 4, cx)) + 'px';
      tip.style.top = (top - h - 10 > 0 ? top - h - 10 : c.bottom - f.top + 10) + 'px';
      tip.style.transform = 'translateX(-50%)';
      tip.classList.add('show');
    }
    function hide() {
      tip.classList.remove('show');
      var on = host.querySelector('.xc-coin.on'); if (on) on.classList.remove('on');
      pinned = null;
    }
    function coinOf(t) {
      while (t && t !== host) { if (t.classList && t.classList.contains('xc-coin')) return t; t = t.parentNode; }
      return null;
    }
    host.addEventListener('mouseover', function (e) { var g = coinOf(e.target); if (g && !pinned) show(g); });
    host.addEventListener('mouseout',  function (e) { if (coinOf(e.target) && !pinned) hide(); });
    host.addEventListener('focusin',   function (e) { var g = coinOf(e.target); if (g) show(g); });
    host.addEventListener('focusout',  function () { if (!pinned) hide(); });
    host.addEventListener('click', function (e) {            // tap on touch screens
      var g = coinOf(e.target);
      if (g && g !== pinned) { hide(); pinned = g; g.classList.add('on'); show(g); e.stopPropagation(); }
      else hide();
    });
    document.addEventListener('click', function (e) { if (!el.contains(e.target)) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });

    function draw() {
      hide();
      var avail = host.clientWidth || 600, n = years.length;
      var perRow = Math.max(6, Math.min(n, Math.floor((avail - 4) / MINCOL)));
      var rows = Math.ceil(n / perRow); perRow = Math.ceil(n / rows);
      COL = Math.max(MINCOL, Math.min(MAXCOL, Math.floor((avail - 4) / perRow)));
      var W = perRow * COL + 4, y = 0, out = [];
      for (var r = 0; r < rows; r++) {
        var ys = years.slice(r * perRow, (r + 1) * perRow);
        var stack = Math.max.apply(null, [1].concat(ys.map(function (yy) { return (by[yy] || []).length; })));
        var hasMk = ys.some(function (yy) { return o.markers[yy]; });
        var top = y + (hasMk ? 24 : 8), base = top + stack * STEP;
        var first = ys.findIndex(function (yy) { return yy >= o.since; });
        if (first >= 0) out.push('<rect x="' + (2 + first * COL) + '" y="' + (top - 8) + '" width="' + ((ys.length - first) * COL) +
          '" height="' + (base - top + 14) + '" fill="var(--xc-band)"/>');
        ys.forEach(function (yy, k) {
          if (o.markers[yy]) {
            var x = 2 + k * COL;
            out.push('<line x1="' + x + '" x2="' + x + '" y1="' + (y + 6) + '" y2="' + base +
              '" stroke="var(--xc-rule)" stroke-dasharray="1 3" stroke-width="1.4"/>');
            out.push('<text class="xc-mk" x="' + (x + 5) + '" y="' + (y + 16) + '">' + esc(o.markers[yy]) + '</text>');
          }
        });
        out.push('<line x1="2" x2="' + (2 + ys.length * COL) + '" y1="' + (base + 3) + '" y2="' + (base + 3) +
          '" stroke="var(--xc-ink)" stroke-width="1.2"/>');
        ys.forEach(function (yy, k) {
          var cx = 2 + k * COL + COL / 2, list = by[yy] || [];
          out.push('<text class="xc-yr" x="' + cx + '" y="' + (base + 20) + '">' + yy + '</text>');
          if (!list.length) out.push('<circle cx="' + cx + '" cy="' + (base - STEP / 2) + '" r="3.2" fill="var(--xc-dot)"/>');
          list.forEach(function (m, j) {
            var cy = base - STEP * (j + 0.5), a = abbr(m.key);
            var aria = yy + ' ' + m.key + ' ' + kind(m) +
              (event === 'team' && m.athletes ? ': ' + m.athletes.join(', ') : (m.athlete ? ': ' + m.athlete : ''));
            out.push('<g class="xc-coin xc-' + m.medal + '" tabindex="0" role="img" data-i="' + m.i + '" aria-label="' + esc(aria) +
              '"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>' +
              '<text class="xc-lab" x="' + cx + '" y="' + (cy - 1) + '">' + a[0] + '</text>' +
              '<text class="xc-lab" x="' + cx + '" y="' + (cy + 10) + '">' + a[1] + '</text></g>');
          });
        });
        y = base + 34;
      }
      host.innerHTML = '<svg width="' + W + '" height="' + (y - 14) + '" viewBox="0 0 ' + W + ' ' + (y - 14) +
        '" role="group" aria-label="' + esc(opts.aria || 'Irish medals at the European Cross Country Championships') + '">' +
        out.join('') + '</svg>';
    }
    draw();
    if (window.ResizeObserver) {
      var last = host.clientWidth, t;
      new ResizeObserver(function () {
        if (host.clientWidth === last) return;
        last = host.clientWidth; cancelAnimationFrame(t); t = requestAnimationFrame(draw);
      }).observe(host);
    }
  };

  // ---- Medal table ---------------------------------------------------------
  //   RTN.euroMedalTable(el, XC_EURO_TABLE, { highlight: 'IRL', caption: '...' })
  RTN.euroMedalTable = function (el, rows, opts) {
    injectCss();
    opts = opts || {};
    var hi = opts.highlight || 'IRL';
    var count = {};
    rows.forEach(function (r) { count[r.rank] = (count[r.rank] || 0) + 1; });
    var head = ['Gold', 'Silver', 'Bronze'].map(function (m) {
      var k = m.toLowerCase();
      return '<th aria-label="' + m + '"><i style="background:var(--xc-' + k + ');border-color:var(--xc-' + k + '-rim)"></i><span class="xc-gl">' + m + '</span></th>';
    }).join('');
    var body = rows.map(function (r) {
      function num(v) { return '<td' + (v === 0 ? ' class="z"' : '') + '>' + v + '</td>'; }
      return '<tr' + (r.code === hi ? ' class="hi"' : '') + '><td class="l">' + r.rank + (count[r.rank] > 1 ? '=' : '') +
        '</td><td class="l">' + esc(r.nation) + '</td>' + num(r.gold) + num(r.silver) + num(r.bronze) +
        '<td><b>' + r.total + '</b></td></tr>';
    }).join('');
    el.classList.add('xcm-tablewrap');
    el.innerHTML = '<table class="xcm-table"><caption>' + esc(opts.caption || 'Medal table') + '</caption><thead><tr>' +
      '<th class="l">#</th><th class="l">Nation</th>' + head + '<th>Total</th></tr></thead><tbody>' + body + '</tbody></table>';
  };

  // ---- Host-year effect (dumbbell chart) -----------------------------------
  //   RTN.euroHostLegend(el)
  //   RTN.euroHostChart(el, XC_EURO_HOST, { highlight: 'IRL', aria: '...' })
  RTN.euroHostLegend = function (el) {
    injectCss();
    el.classList.add('xcm-legend');
    el.innerHTML =
      '<span><i style="background:var(--xc-base);border-color:var(--xc-base)"></i>Years either side</span>' +
      '<span><i style="background:var(--xc-good);border-color:var(--xc-good)"></i>Hosting: better</span>' +
      '<span><i style="background:var(--xc-bad);border-color:var(--xc-bad)"></i>Hosting: worse</span>';
  };

  RTN.euroHostChart = function (el, events, opts) {
    injectCss();
    opts = opts || {};
    var mine = opts.highlight || 'IRL';
    var ev = events.slice().sort(function (a, b) { return a.year - b.year || (a.nation < b.nation ? -1 : 1); });
    el.classList.add('xcm-chart');
    el.innerHTML = '<div class="xcm-plot"></div><div class="xcm-tip" role="tooltip"></div>';
    var host = el.querySelector('.xcm-plot'), tip = el.querySelector('.xcm-tip'), pinned = null;

    function fmt(v) { return v.toFixed(2); }
    function show(g) {
      var e = ev[+g.getAttribute('data-i')], d = e.base - e.host;   // positive = better when hosting
      var verdict = Math.abs(d) < 0.005 ? 'About the same' : (d > 0 ? 'Better by ' : 'Worse by ') + fmt(Math.abs(d));
      tip.innerHTML = '<b>' + esc(e.nation) + ' ' + e.year + ' (hosts)</b>' +
        '<span class="xc-names">Host year: ' + fmt(e.host) + '<br>Years either side: ' + fmt(e.base) + '</span><small>' + verdict + '</small>';
      var f = el.getBoundingClientRect(), c = g.getBoundingClientRect();
      var w = tip.offsetWidth, h = tip.offsetHeight, cx = c.left + c.width / 2 - f.left, top = c.top - f.top;
      tip.style.left = Math.max(w / 2 + 4, Math.min(f.width - w / 2 - 4, cx)) + 'px';
      tip.style.top = (top - h - 6 > 0 ? top - h - 6 : c.bottom - f.top + 6) + 'px';
      tip.style.transform = 'translateX(-50%)';
      tip.classList.add('show');
    }
    function hide() {
      tip.classList.remove('show');
      var on = host.querySelector('.xc-row.on'); if (on) on.classList.remove('on');
      pinned = null;
    }
    function rowOf(t) {
      while (t && t !== host) { if (t.classList && t.classList.contains('xc-row')) return t; t = t.parentNode; }
      return null;
    }
    host.addEventListener('mouseover', function (e) { var g = rowOf(e.target); if (g && !pinned) show(g); });
    host.addEventListener('mouseout',  function (e) { if (rowOf(e.target) && !pinned) hide(); });
    host.addEventListener('focusin',   function (e) { var g = rowOf(e.target); if (g) show(g); });
    host.addEventListener('focusout',  function () { if (!pinned) hide(); });
    host.addEventListener('click', function (e) {
      var g = rowOf(e.target);
      if (g && g !== pinned) { hide(); pinned = g; g.classList.add('on'); show(g); e.stopPropagation(); }
      else hide();
    });
    document.addEventListener('click', function (e) { if (!el.contains(e.target)) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });

    function draw() {
      hide();
      var W = Math.max(300, host.clientWidth || 600), L = 72, RM = 14, T = 6, RH = 22;
      var vals = []; ev.forEach(function (e) { vals.push(e.host, e.base); });
      var vmin = Math.floor(Math.min.apply(null, vals) * 10) / 10, vmax = Math.ceil(Math.max.apply(null, vals) * 10) / 10;
      var pw = W - L - RM, n = ev.length, axisY = T + n * RH + 4;
      function x(v) { return L + (vmax - v) / (vmax - vmin) * pw; }     // reversed: further right is better
      var out = [];
      for (var t = vmin; t <= vmax + 1e-9; t += 0.1) {
        out.push('<line class="xc-grid" x1="' + x(t) + '" x2="' + x(t) + '" y1="' + T + '" y2="' + axisY + '"/>');
        out.push('<text class="xc-tick" x="' + x(t) + '" y="' + (axisY + 16) + '">' + t.toFixed(1) + '</text>');
      }
      ev.forEach(function (e, i) {
        var cy = T + RH * (i + 0.5), d = e.base - e.host;
        var col = Math.abs(d) < 0.005 ? 'var(--xc-base)' : (d > 0 ? 'var(--xc-good)' : 'var(--xc-bad)');
        var aria = e.nation + ' ' + e.year + ': host year ' + fmt(e.host) + ', years either side ' + fmt(e.base);
        out.push('<g class="xc-row" tabindex="0" role="img" data-i="' + i + '" aria-label="' + esc(aria) + '">' +
          '<rect class="hit" x="0" y="' + (cy - RH / 2) + '" width="' + W + '" height="' + RH + '"/>' +
          (e.nation === mine ? '<rect x="0" y="' + (cy - RH / 2) + '" width="' + W + '" height="' + RH + '" fill="var(--xc-band)" opacity=".55"/>' : '') +
          '<text class="xc-rowlab' + (e.nation === mine ? ' hi' : '') + '" x="' + (L - 8) + '" y="' + (cy + 4) + '">' + esc(e.nation) + ' ' + e.year + '</text>' +
          '<line class="xc-seg" x1="' + x(e.base) + '" x2="' + x(e.host) + '" y1="' + cy + '" y2="' + cy + '" stroke="' + col + '"/>' +
          '<circle cx="' + x(e.base) + '" cy="' + cy + '" r="4.5" fill="var(--xc-base)"/>' +
          '<circle cx="' + x(e.host) + '" cy="' + cy + '" r="6" fill="' + col + '"/></g>');
      });
      out.push('<line x1="' + L + '" x2="' + (W - RM) + '" y1="' + axisY + '" y2="' + axisY + '" stroke="var(--xc-ink)" stroke-width="1.2"/>');
      out.push('<text class="xc-axlab" x="' + L + '" y="' + (axisY + 36) + '">← worse</text>');
      out.push('<text class="xc-axlab" x="' + (W - RM) + '" y="' + (axisY + 36) + '" text-anchor="end">better →</text>');
      out.push('<text class="xc-axlab" x="' + (L + pw / 2) + '" y="' + (axisY + 36) + '" text-anchor="middle">Relative top-3 position</text>');
      var H = axisY + 46;
      host.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' +
        esc(opts.aria || 'Finishing position in the year each nation hosted the championships') + '">' + out.join('') + '</svg>';
    }
    draw();
    if (window.ResizeObserver) {
      var last = host.clientWidth, t;
      new ResizeObserver(function () {
        if (host.clientWidth === last) return;
        last = host.clientWidth; cancelAnimationFrame(t); t = requestAnimationFrame(draw);
      }).observe(host);
    }
  };

  // ---- Scoring-rule what-if (mirrored timeline) -----------------------------
  //   RTN.euroRulesChart(el, XC_EURO_RULES, { aria: '...' })
  // Top: what happened. Bottom: the same finishing places under another rule.
  // Dashed ring = no medal. Hover or tap a coin for the team and its scorers.
  RTN.euroRulesChart = function (el, data, opts) {
    injectCss();
    opts = opts || {};
    var meta = data.meta || {};
    var labels = meta.labels || { actual: 'What happened', alt: 'Alternative rule' };
    var AGE = { Senior: 0, U23: 1, U20: 2 };
    var from = opts.from != null ? opts.from : (meta.from != null ? meta.from : 0);   // first year to show
    var races = data.races.filter(function (r) { return r.year >= from; })
      .map(function (r) { return Object.assign({}, r); }).sort(function (a, b) {
      return a.year - b.year || AGE[a.key.split(' ')[0]] - AGE[b.key.split(' ')[0]] || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
    });
    var by = {};
    races.forEach(function (r, i) { r.i = i; (by[r.year] = by[r.year] || []).push(r); });

    var years = meta.years ? [].concat(meta.years) : [];
    if (!years.length) { for (var yy = 1994; yy <= 2025; yy++) if (yy !== 2020) years.push(yy); }
    years = years.filter(function (v) { return v >= from; });
    var shade = [].concat(meta.shade || []);
    if (years.every(function (v) { return shade.indexOf(v) >= 0; })) shade = [];   // no point shading the whole chart

    function medalOf(s) { return s && s.medal ? s.medal : null; }
    function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
    function total(side) {
      return races.filter(function (r) { return medalOf(r[side]); }).length;
    }

    el.classList.add('xcm-chart');
    el.innerHTML = '<div class="xcm-plot"></div><div class="xcm-tip" role="tooltip"></div>';
    var host = el.querySelector('.xcm-plot'), tip = el.querySelector('.xcm-tip'), pinned = null;

    function show(g) {
      var r = races[+g.getAttribute('data-r')], isA = g.getAttribute('data-s') === 'a';
      var s = isA ? r.actual : r.alt, o = isA ? r.alt : r.actual;
      var thisLabel = isA ? labels.actual : labels.alt, otherLabel = isA ? labels.alt : labels.actual;
      var m = medalOf(s), k = m ? m.toLowerCase() : null;
      var html = '<b>' + r.year + ' · ' + esc(r.key) + '</b>' +
        '<span class="xc-tm">' + (m ? '<i style="background:var(--xc-' + k + ');border-color:var(--xc-' + k + '-rim)"></i>' + m
          : '<i style="border-color:#C9BFB2;border-style:dashed"></i>No medal') + '</span>' +
        '<span class="xc-names">' + esc(thisLabel) + (s && s.k ? ' (' + s.k + ' to score)' : '') + '</span>';
      var list = s && Array.isArray(s.scorers) ? s.scorers : [];
      if (list.length) {
        var added = (!isA && o && o.k && s.k > o.k) ? o.k : list.length;       // scorers beyond the other rule's k are the extras
        html += '<span class="xc-names">' + list.map(function (p, i) {
          var t = esc(p.name) + (p.place != null ? ' (' + ord(p.place) + ')' : '');
          return i >= added ? '<em>' + t + '</em>' : t;
        }).join(', ') + '</span>';
      }
      if (s && s.points != null) {
        var line = s.points + ' points';
        if (s.rank != null) line += ' · ' + ord(s.rank) + (s.n_teams ? ' of ' + s.n_teams : '');
        if (!m && s.third_points != null) line += ' · ' + (s.points - s.third_points) + ' off bronze';
        html += '<small>' + line + '</small>';
      } else if (!m) {
        html += '<small>No complete Irish team</small>';
      }
      html += '<small>' + esc(otherLabel) + ': ' + (medalOf(o) || 'no medal') + '</small>';
      if (list.length && !isA && o && o.k && s.k > o.k) html += '<small>Italics: the extra scorer added by this rule</small>';
      tip.innerHTML = html;
      var f = el.getBoundingClientRect(), c = g.querySelector('circle').getBoundingClientRect();
      var cx = c.left + c.width / 2 - f.left, top = c.top - f.top, w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(w / 2 + 4, Math.min(f.width - w / 2 - 4, cx)) + 'px';
      tip.style.top = (top - h - 10 > 0 ? top - h - 10 : c.bottom - f.top + 10) + 'px';
      tip.style.transform = 'translateX(-50%)';
      tip.classList.add('show');
    }
    function hide() {
      tip.classList.remove('show');
      var on = host.querySelector('.xc-coin.on'); if (on) on.classList.remove('on');
      pinned = null;
    }
    function coinOf(t) {
      while (t && t !== host) { if (t.classList && t.classList.contains('xc-coin')) return t; t = t.parentNode; }
      return null;
    }
    host.addEventListener('mouseover', function (e) { var g = coinOf(e.target); if (g && !pinned) show(g); });
    host.addEventListener('mouseout',  function (e) { if (coinOf(e.target) && !pinned) hide(); });
    host.addEventListener('focusin',   function (e) { var g = coinOf(e.target); if (g) show(g); });
    host.addEventListener('focusout',  function () { if (!pinned) hide(); });
    host.addEventListener('click', function (e) {
      var g = coinOf(e.target);
      if (g && g !== pinned) { hide(); pinned = g; g.classList.add('on'); show(g); e.stopPropagation(); }
      else hide();
    });
    document.addEventListener('click', function (e) { if (!el.contains(e.target)) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });

    function draw() {
      hide();
      var avail = host.clientWidth || 600, n = years.length, BAND = 26;
      var perRow = Math.max(6, Math.min(n, Math.floor((avail - 4) / MINCOL)));
      var rows = Math.ceil(n / perRow); perRow = Math.ceil(n / rows);
      var COL = Math.max(MINCOL, Math.min(years.length <= 12 ? 100 : MAXCOL, Math.floor((avail - 4) / perRow)));
      var W = perRow * COL + 4, y = 0, out = [];
      for (var r = 0; r < rows; r++) {
        var ys = years.slice(r * perRow, (r + 1) * perRow);
        var stack = Math.max.apply(null, [1].concat(ys.map(function (v) { return (by[v] || []).length; })));
        var topY = y + 26, axisY = topY + stack * STEP, botY = axisY + BAND, endY = botY + stack * STEP;
        var sh = ys.map(function (v, k) { return shade.indexOf(v) >= 0 ? k : -1; }).filter(function (k) { return k >= 0; });
        if (sh.length) out.push('<rect x="' + (2 + sh[0] * COL) + '" y="' + (topY - 4) + '" width="' + ((sh[sh.length - 1] - sh[0] + 1) * COL) +
          '" height="' + (endY - topY + 8) + '" fill="var(--xc-band)"/>');
        out.push('<text class="xc-axlab" x="2" y="' + (y + 14) + '" font-weight="700">' + esc(labels.actual) + ' · ' + total('actual') + ' medals</text>');
        out.push('<text class="xc-axlab" x="2" y="' + (endY + 20) + '" font-weight="700">' + esc(labels.alt) + ' · ' + total('alt') + ' medals</text>');
        [axisY, botY].forEach(function (yl) {
          out.push('<line x1="2" x2="' + (2 + ys.length * COL) + '" y1="' + yl + '" y2="' + yl + '" stroke="var(--xc-rule)" stroke-width=".8" opacity=".6"/>');
        });
        ys.forEach(function (v, k) {
          var cx = 2 + k * COL + COL / 2, list = by[v] || [];
          out.push('<text class="xc-yr" x="' + cx + '" y="' + (axisY + 17) + '">' + v + '</text>');
          list.forEach(function (rc, j) {
            var a = abbr(rc.key);
            [['a', axisY - STEP * (j + 0.5), rc.actual, labels.actual], ['b', botY + STEP * (j + 0.5), rc.alt, labels.alt]].forEach(function (x) {
              var m = medalOf(x[2]);
              out.push('<g class="xc-coin xc-' + (m || 'None') + '" tabindex="0" role="img" data-r="' + rc.i + '" data-s="' + x[0] +
                '" aria-label="' + esc(v + ' ' + rc.key + ', ' + x[3] + ': ' + (m ? m.toLowerCase() + ' medal' : 'no medal')) + '">' +
                '<circle cx="' + cx + '" cy="' + x[1] + '" r="' + R + '"/>' +
                '<text class="xc-lab" x="' + cx + '" y="' + (x[1] - 1) + '">' + a[0] + '</text>' +
                '<text class="xc-lab" x="' + cx + '" y="' + (x[1] + 10) + '">' + a[1] + '</text></g>');
            });
          });
        });
        y = endY + 40;
      }
      host.innerHTML = '<svg width="' + W + '" height="' + (y - 18) + '" viewBox="0 0 ' + W + ' ' + (y - 18) + '" role="group" aria-label="' +
        esc(opts.aria || 'Irish team medals under two scoring rules') + '">' + out.join('') + '</svg>';
    }
    draw();
    if (window.ResizeObserver) {
      var last = host.clientWidth, t;
      new ResizeObserver(function () {
        if (host.clientWidth === last) return;
        last = host.clientWidth; cancelAnimationFrame(t); t = requestAnimationFrame(draw);
      }).observe(host);
    }
  };

  // ---- Average top-3 position over time (line chart) ------------------------
  //   RTN.euroAvgChart(el, XC_EURO_AVG, { highlight: ['IRL','GBR','ESP','NOR'], aria: '...' })
  // rows: [{ year, nation, value, n_races }]. Lower is better, so the axis runs downwards.
  // Hover or tap a line for the numbers; click a nation chip to highlight or un-highlight it.
  var AVG_CSS = [
    '.xca-chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 10px; }',
    '.xca-chip { font: inherit; font-size: 12.5px; padding: 3px 9px; border-radius: 999px; border: 1.5px solid #D8CEBF;',
    '  background: transparent; color: #6E655C; cursor: pointer; line-height: 1.3; }',
    '.xca-chip:hover { border-color: #6E655C; }',
    '.xca-more { display: block; margin: 8px auto 0; font: inherit; font-size: 13px; color: #6E655C; background: none;',
    '  border: 1.5px solid #D8CEBF; border-radius: 999px; padding: 4px 12px; cursor: pointer; }',
    '.xca-more[hidden] { display: none; }',
    '.xca-chip.on { color: #fff; font-weight: 700; }',
    '.xcm-chart .xa-n .vis { fill: none; stroke-linejoin: round; stroke-linecap: round; transition: opacity .12s; }',
    '.xcm-chart .xa-n .hit { fill: none; stroke: transparent; stroke-width: 12; cursor: pointer; pointer-events: stroke; }',
    '.xcm-chart .xa-n .dot { pointer-events: none; }',
    '.xcm-chart .xa-n .lab { font-family: inherit; font-size: 10.5px; fill: #9A9187; pointer-events: none; }',
    '.xcm-chart .xa-n.hl .lab { font-size: 12.5px; font-weight: 700; }',
    '.xcm-chart.xa-hov .xa-n:not(.hv) .vis, .xcm-chart.xa-hov .xa-n:not(.hv) .dot { opacity: .25; }',
    '.xcm-chart.xa-hov .xa-n:not(.hv) .lab { opacity: .35; }',
    '.xcm-chart .xa-n.hv .vis { stroke-width: 3.2 !important; }'
  ].join('\n');
  var AVG_COLS = ['#C8553D', '#4F7FB5', '#D9902F', '#7A5BA6', '#2F9E9E', '#B5568A', '#8A7A2F', '#5C6B73'];
  var AVG_GREY = '#C9BFB2';

  RTN.euroAvgChart = function (el, rows, opts) {
    injectCss();
    if (!document.getElementById('xca-css')) {
      var st = document.createElement('style'); st.id = 'xca-css'; st.textContent = AVG_CSS; document.head.appendChild(st);
    }
    opts = opts || {};
    var mine = opts.mine || 'IRL';
    var wide = (opts.highlight || [mine, 'GBR', 'ESP', 'NOR']).slice();
    var on = wide.slice();
    // On narrow screens: highlight only Ireland and drop the rarely-seen and lower-ranked nations.
    var compact = opts.compact || { minYears: 25, maxMean: 30 };
    var showAll = false, touched = false, wasNarrow = null;
    var byN = {}, nations = [];
    rows.forEach(function (r) { (byN[r.nation] = byN[r.nation] || []).push(r); });
    Object.keys(byN).forEach(function (n) { byN[n].sort(function (a, b) { return a.year - b.year; }); nations.push(n); });
    nations.sort();
    var keep = {};
    nations.forEach(function (n) {
      var v = byN[n], mean = v.reduce(function (a, r) { return a + r.value; }, 0) / v.length;
      keep[n] = n === mine || (v.length >= compact.minYears && mean <= compact.maxMean);
    });
    var years = {}; rows.forEach(function (r) { years[r.year] = 1; });
    var yrs = Object.keys(years).map(Number).sort(function (a, b) { return a - b; });
    var y0 = yrs[0], y1 = yrs[yrs.length - 1];
    var vmax = Math.max.apply(null, rows.map(function (r) { return r.value; }));
    var ymax = Math.ceil(vmax / 25) * 25;

    el.classList.add('xcm-chart');
    el.innerHTML = '<div class="xca-chips"></div><div class="xcm-plot"></div><button type="button" class="xca-more" hidden></button><div class="xcm-tip" role="tooltip"></div>';
    var more = el.querySelector('.xca-more');
    var chips = el.querySelector('.xca-chips'), host = el.querySelector('.xcm-plot'), tip = el.querySelector('.xcm-tip');
    var hov = null, pinned = false;

    function isNarrow() { return (host.clientWidth || el.clientWidth || 700) < 520; }
    function shown(n) { return !(isNarrow() && !showAll) || keep[n]; }
    function syncMode() {
      var nar = isNarrow();
      if (nar !== wasNarrow) {
        wasNarrow = nar;
        if (!touched) on = nar ? [mine] : wide.slice();
      }
      more.hidden = !nar;
      more.textContent = showAll ? 'Show fewer countries' : 'Show all ' + nations.length + ' countries';
    }
    more.addEventListener('click', function () { showAll = !showAll; syncMode(); drawChips(); draw(); });
    function colour(n) {
      if (on.indexOf(n) < 0) return null;
      if (n === mine) return '#1F8A4C';
      var k = 0;
      for (var i = 0; i < on.length; i++) { if (on[i] === n) break; if (on[i] !== mine) k++; }
      return AVG_COLS[k % AVG_COLS.length];
    }
    function drawChips() {
      chips.innerHTML = nations.filter(shown).map(function (n) {
        var c = colour(n);
        return '<button type="button" class="xca-chip' + (c ? ' on' : '') + '" data-n="' + n + '" aria-pressed="' + (c ? 'true' : 'false') + '"' +
          (c ? ' style="background:' + c + ';border-color:' + c + '"' : '') + '>' + n + '</button>';
      }).join('');
    }
    chips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.xca-chip') : null; if (!b) return;
      var n = b.getAttribute('data-n'), i = on.indexOf(n);
      touched = true;
      if (i >= 0) on.splice(i, 1); else on.push(n);
      drawChips(); draw();
    });

    function hideTip() { tip.classList.remove('show'); var m = host.querySelector('.xa-mark'); if (m) m.setAttribute('r', 0); }
    function setHover(n) {
      hov = n;
      el.classList.toggle('xa-hov', !!n);
      var gs = host.querySelectorAll('.xa-n');
      for (var i = 0; i < gs.length; i++) gs[i].classList.toggle('hv', gs[i].getAttribute('data-n') === n);
      if (!n) hideTip();
    }
    var X, Y;
    function nearest(ev) {
      var svg = host.querySelector('svg'), b = svg.getBoundingClientRect(), px = ev.clientX - b.left, best = null, bd = 1e9;
      byN[hov].forEach(function (r) { var d = Math.abs(X(r.year) - px); if (d < bd) { bd = d; best = r; } });
      return best;
    }
    function showTip(ev) {
      if (!hov) return;
      var r = nearest(ev); if (!r) return;
      var f = el.getBoundingClientRect(), svg = host.querySelector('svg'), sb = svg.getBoundingClientRect();
      var m = host.querySelector('.xa-mark'); m.setAttribute('cx', X(r.year)); m.setAttribute('cy', Y(r.value)); m.setAttribute('r', 6);
      m.setAttribute('stroke', colour(hov) || '#6E655C');
      tip.innerHTML = '<b>' + esc(hov) + ' ' + r.year + '</b><span class="xc-names">Average place of the three best: ' + r.value.toFixed(1) +
        '</span><small>' + r.n_races + (r.n_races === 1 ? ' race' : ' races') + ' averaged</small>';
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var cx = sb.left - f.left + X(r.year), cy = sb.top - f.top + Y(r.value);
      tip.style.left = Math.max(w / 2 + 4, Math.min(f.width - w / 2 - 4, cx)) + 'px';
      tip.style.top = (cy - h - 12 > 0 ? cy - h - 12 : cy + 14) + 'px';
      tip.style.transform = 'translateX(-50%)';
      tip.classList.add('show');
    }
    function nOf(t) {
      while (t && t !== host) { if (t.classList && t.classList.contains('xa-n')) return t; t = t.parentNode; }
      return null;
    }
    host.addEventListener('mouseover', function (e) { var g = nOf(e.target); if (g && !pinned) setHover(g.getAttribute('data-n')); });
    host.addEventListener('mousemove', function (e) { if (nOf(e.target) && hov && !pinned) showTip(e); });
    host.addEventListener('mouseout', function (e) { if (nOf(e.target) && !pinned) setHover(null); });
    host.addEventListener('click', function (e) {
      var g = nOf(e.target);
      if (g) { pinned = false; setHover(g.getAttribute('data-n')); showTip(e); pinned = true; e.stopPropagation(); }
      else { pinned = false; setHover(null); }
    });
    document.addEventListener('click', function (e) { if (!el.contains(e.target)) { pinned = false; setHover(null); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { pinned = false; setHover(null); } });

    function draw() {
      pinned = false; hov = null; el.classList.remove('xa-hov'); hideTip();
      var vis = nations.filter(shown);
      ymax = Math.max(25, Math.ceil(Math.max.apply(null, vis.map(function (n) { return Math.max.apply(null, byN[n].map(function (r) { return r.value; })); })) / 25) * 25);
      var W = Math.max(300, host.clientWidth || 700), narrow = W < 520;
      var L = 40, RM = narrow ? 34 : 40, T = 8, B = 30, H = Math.round(Math.max(340, Math.min(540, W * 0.6)));
      var pw = W - L - RM, ph = H - T - B;
      X = function (yr) { return L + (yr - y0) / (y1 - y0 || 1) * pw; };
      Y = function (v) { return T + v / ymax * ph; };
      var out = [];
      for (var g = 0; g <= ymax; g += 25) {
        out.push('<line class="xc-grid" x1="' + L + '" x2="' + (W - RM) + '" y1="' + Y(g) + '" y2="' + Y(g) + '"/>');
        out.push('<text class="xc-tick" style="text-anchor:end" x="' + (L - 6) + '" y="' + (Y(g) + 4) + '">' + (g === 0 ? '' : g) + '</text>');
      }
      var step = narrow ? 10 : 5;
      yrs.forEach(function (yr) {
        if (yr % step !== 0) return;
        out.push('<text class="xc-tick" x="' + X(yr) + '" y="' + (H - B + 18) + '">' + yr + '</text>');
      });
      // labels: de-overlap among nations that end in the same year
      var ends = {};
      vis.forEach(function (n) {
        var last = byN[n][byN[n].length - 1];
        (ends[last.year] = ends[last.year] || []).push({ n: n, y: Y(last.value), v: last });
      });
      var labY = {};
      Object.keys(ends).forEach(function (k) {
        var a = ends[k].sort(function (p, q) { return p.y - q.y; }), gap = 11.5, i;
        a.forEach(function (o) { o.ly = o.y; });
        for (var pass = 0; pass < 40; pass++) {
          for (i = 1; i < a.length; i++) {
            var d = a[i].ly - a[i - 1].ly;
            if (d < gap) { var m = (gap - d) / 2; a[i - 1].ly -= m; a[i].ly += m; }
          }
        }
        a.forEach(function (o) { labY[o.n] = o.ly; });
      });
      function lineFor(n) {
        // break the line where a championship year is missing (2020 was not held)
        var pts = byN[n], segs = [], cur = [];
        pts.forEach(function (r, i) {
          if (i > 0) {
            var gap = yrs.indexOf(r.year) - yrs.indexOf(pts[i - 1].year);
            if (gap > 1) { segs.push(cur); cur = []; }
          }
          cur.push(r);
        });
        segs.push(cur);
        return segs;
      }
      function nationG(n) {
        var c = colour(n), hl = !!c, col = c || AVG_GREY, lw = n === mine ? 3.6 : (hl ? 2.4 : 1.1);
        var segs = lineFor(n), paths = '', dots = '';
        segs.forEach(function (sg) {
          if (sg.length > 1) paths += sg.map(function (r, i) { return (i ? 'L' : 'M') + X(r.year).toFixed(1) + ' ' + Y(r.value).toFixed(1); }).join('');
          else dots += '<circle class="dot" cx="' + X(sg[0].year) + '" cy="' + Y(sg[0].value) + '" r="' + (hl ? 3 : 2) + '" fill="' + col + '"/>';
        });
        if (hl) byN[n].forEach(function (r) {
          if (n === mine) dots += '<circle class="dot" cx="' + X(r.year) + '" cy="' + Y(r.value) + '" r="3.6" fill="' + col + '"/>';
        });
        var last = byN[n][byN[n].length - 1], lx = X(last.year) + 6, ly = labY[n] + 3.5;
        var lead = Math.abs(labY[n] - Y(last.value)) > 3 ? '<line x1="' + (X(last.year) + 1) + '" x2="' + (lx - 1) + '" y1="' + Y(last.value) + '" y2="' + (labY[n]) + '" stroke="' + AVG_GREY + '" stroke-width=".8"/>' : '';
        return '<g class="xa-n' + (hl ? ' hl' : '') + '" data-n="' + n + '" role="img" aria-label="' + esc(n + ': ' + byN[n].map(function (r) { return r.year + ' ' + r.value.toFixed(1); }).join(', ')) + '">' +
          '<path class="vis" d="' + paths + '" stroke="' + col + '" stroke-width="' + lw + '"/>' + dots + lead +
          '<path class="hit" d="' + paths + '"/>' +
          '<text class="lab" x="' + lx + '" y="' + ly + '"' + (hl ? ' fill="' + col + '" style="fill:' + col + '"' : '') + '>' + n + '</text></g>';
      }
      // grey first, then highlighted in the order chosen, Ireland last (on top)
      var rest = vis.filter(function (n) { return !colour(n); });
      var hi = on.filter(function (n) { return n !== mine && byN[n] && shown(n); }); if (byN[mine] && on.indexOf(mine) >= 0) hi.push(mine);
      rest.concat(hi).forEach(function (n) { out.push(nationG(n)); });
      out.push('<circle class="xa-mark" r="0" fill="#FBF7F0" stroke-width="2.5" pointer-events="none"/>');
      host.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' +
        esc(opts.aria || 'Average finishing position of each nation\'s three best runners, by year') + '">' + out.join('') + '</svg>';
    }
    syncMode(); drawChips(); draw();
    if (window.ResizeObserver) {
      var lastW = host.clientWidth, t;
      new ResizeObserver(function () {
        if (host.clientWidth === lastW) return;
        lastW = host.clientWidth; cancelAnimationFrame(t);
        t = requestAnimationFrame(function () { syncMode(); drawChips(); draw(); });
      }).observe(host);
    }
  };

  // ---- Most appearances (one dot per championship) --------------------------
  //   RTN.euroAppearances(el, XC_EURO_APPEARANCES, { aria: '...' })
  // rows: [{ name, first, last, n }]. Each dot is one championship raced.
  var APP_CSS = [
    '.xcp { --xc-ink:#2B2622; --xc-muted:#6E655C; --xc-line:#E6DFD3; --xc-green:#1F8A4C; --xc-green-rim:#146636; --xc-band:#F1E5D0; }',
    '.xcp-row { display: grid; grid-template-columns: minmax(120px, 210px) 1fr; align-items: center; gap: 10px; padding: 5px 6px;',
    '  border-bottom: 1px solid var(--xc-line); border-radius: 6px; outline: none; }',
    '.xcp-row:hover, .xcp-row:focus-visible { background: rgba(43,38,34,.05); }',
    '.xcp-row.top { background: var(--xc-band); }',
    '.xcp-name { text-align: right; font-size: 14.5px; color: var(--xc-ink); line-height: 1.2; }',
    '.xcp-name small { display: block; font-size: 12px; color: var(--xc-muted); }',
    '.xcp-row.top .xcp-name { font-weight: 700; }',
    '.xcp-dots { display: flex; align-items: center; flex-wrap: wrap; gap: 3px; }',
    '.xcp-dots i { width: 15px; height: 15px; border-radius: 50%; background: var(--xc-green); border: 2px solid var(--xc-green-rim); box-sizing: border-box; }',
    '.xcp-row.top .xcp-dots i { background: var(--xc-gold, #E3B93C); border-color: var(--xc-gold-rim, #B38B17); }',
    '.xcp-n { margin-left: 8px; font-size: 15px; font-weight: 700; color: var(--xc-ink); font-variant-numeric: tabular-nums; }',
    '@media (max-width: 480px) { .xcp-row { grid-template-columns: 1fr; gap: 3px; } .xcp-name { text-align: left; }',
    '  .xcp-dots i { width: 12px; height: 12px; } }'
  ].join('\n');

  RTN.euroAppearances = function (el, rows, opts) {
    injectCss();
    if (!document.getElementById('xcp-css')) {
      var st = document.createElement('style'); st.id = 'xcp-css'; st.textContent = APP_CSS; document.head.appendChild(st);
    }
    opts = opts || {};
    el.classList.add('xcp');
    el.setAttribute('role', 'list');
    if (opts.aria) el.setAttribute('aria-label', opts.aria);
    var top = Math.max.apply(null, rows.map(function (r) { return r.n; }));
    el.innerHTML = rows.map(function (r) {
      var dots = ''; for (var i = 0; i < r.n; i++) dots += '<i></i>';
      var span = r.first + (r.last !== r.first ? '–' + r.last : '');
      return '<div class="xcp-row' + (r.n === top ? ' top' : '') + '" role="listitem" tabindex="0" title="' + esc(r.name + ': ' + r.n + ' championships, ' + span) + '" ' +
        'aria-label="' + esc(r.name + ', ' + r.n + ' championships, ' + span) + '">' +
        '<div class="xcp-name">' + esc(r.name) + '<small>' + span + '</small></div>' +
        '<div class="xcp-dots">' + dots + '<span class="xcp-n">' + r.n + '</span></div></div>';
    }).join('');
  };
})(typeof RTN !== 'undefined' ? RTN : (window.RTN = {}));
