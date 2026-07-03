/**
 * monte-carlo-calc.js — Calculadora Monte Carlo (distribución empírica + RN 1–100)
 */
(function () {
  'use strict';

  var C = window.ProgCalcCommon;
  var calcStep = C ? C.calcStep : function (n, t, b) { return '<div class="mb-3"><strong>' + n + '. ' + t + '</strong>' + b + '</div>'; };
  var typeset = C ? C.typesetMath : function () {};

  var SCENARIOS = {
    a: {
      label: 'Parte A — Tiempos de inspección (min)',
      unit: 'min',
      outcomes: [{ x: 15, count: 20 }, { x: 30, count: 40 }, { x: 45, count: 30 }, { x: 60, count: 10 }],
      rn: [25, 88, 12, 65, 92, 8, 45, 73, 19, 54]
    },
    b: {
      label: 'Parte B — Demanda de marchamos (u/día)',
      unit: 'u',
      outcomes: [{ x: 50, count: 15 }, { x: 100, count: 45 }, { x: 150, count: 30 }, { x: 200, count: 10 }],
      rn: [50, 10, 85, 42, 95, 22, 67, 5, 33, 78]
    },
    c: {
      label: 'Parte C — Días útiles antes de falla',
      unit: 'días',
      outcomes: [{ x: 10, count: 30 }, { x: 20, count: 40 }, { x: 30, count: 20 }, { x: 40, count: 10 }],
      rn: [75, 18, 55, 32, 91, 4, 61, 89, 27, 49]
    }
  };

  function parseNum(str) {
    if (str == null) return NaN;
    var t = String(str).trim().replace(',', '.');
    return t === '' ? NaN : parseFloat(t);
  }

  function round(v, d) { return Math.round(v * Math.pow(10, d)) / Math.pow(10, d); }

  function parseOutcomes() {
    var rows = [];
    document.querySelectorAll('#mc-outcome-body tr').forEach(function (tr) {
      var x = parseNum(tr.querySelector('.mc-x').value);
      var c = parseNum(tr.querySelector('.mc-count').value);
      if (Number.isFinite(x) && Number.isFinite(c) && c > 0) rows.push({ x: x, count: c });
    });
    return rows;
  }

  function parseRN() {
    var raw = document.getElementById('mc-rn-input').value;
    return raw.split(/[,;\s]+/).map(function (s) { return parseInt(s.trim(), 10); })
      .filter(function (n) { return Number.isFinite(n) && n >= 1 && n <= 100; });
  }

  function buildDist(outcomes) {
    var total = 0;
    outcomes.forEach(function (o) { total += o.count; });
    if (total <= 0) return null;
    var cum = 0;
    var ex = 0;
    return outcomes.map(function (o) {
      var p = o.count / total;
      ex += o.x * p;
      var low = cum + 1;
      cum += o.count;
      return { x: o.x, count: o.count, p: p, cumP: cum / total, low: low, high: cum };
    }).map(function (d) {
      d.expected = ex;
      return d;
    });
  }

  function lookup(rn, dist) {
    for (var i = 0; i < dist.length; i++) {
      if (rn >= dist[i].low && rn <= dist[i].high) return dist[i].x;
    }
    return null;
  }

  function simulate(dist, rns) {
    var runs = rns.map(function (rn) {
      return { rn: rn, x: lookup(rn, dist) };
    });
    var total = runs.reduce(function (s, r) { return s + (r.x || 0); }, 0);
    var freq = {};
    runs.forEach(function (r) {
      if (r.x != null) freq[r.x] = (freq[r.x] || 0) + 1;
    });
    return { runs: runs, total: total, avg: rns.length ? total / rns.length : 0, freq: freq };
  }

  function buildOutcomeTable(n) {
    var tbody = document.getElementById('mc-outcome-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < n; i++) {
      tbody.innerHTML += '<tr><td><input type="text" class="form-control form-control-sm mc-x" placeholder="0"></td>' +
        '<td><input type="text" class="form-control form-control-sm mc-count" placeholder="0"></td></tr>';
    }
  }

  function fillOutcomes(outcomes) {
    buildOutcomeTable(outcomes.length);
    var trs = document.querySelectorAll('#mc-outcome-body tr');
    outcomes.forEach(function (o, i) {
      trs[i].querySelector('.mc-x').value = o.x;
      trs[i].querySelector('.mc-count').value = o.count;
    });
  }

  function renderResults(dist, sim, unit) {
    var rc = document.getElementById('mc-results-container');
    if (!rc || !dist.length) return;
    var ex = dist[0].expected;

    var tableRows = dist.map(function (d) {
      return '<tr><td>' + d.x + '</td><td>' + d.count + '</td><td>' + round(d.p, 2) + '</td>' +
        '<td>' + round(d.cumP, 2) + '</td><td>' + d.low + ' – ' + d.high + '</td></tr>';
    }).join('');

    var simRows = sim.runs.map(function (r, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + r.rn + '</td><td><strong>' + r.x + '</strong></td></tr>';
    }).join('');

    var freqLines = Object.keys(sim.freq).sort(function (a, b) { return Number(a) - Number(b); })
      .map(function (k) { return k + ' ' + unit + ': ' + sim.freq[k] + ' veces'; }).join(' · ');

    var html = '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">' +
      '<i class="bi bi-list-ol me-1"></i>Procedimiento paso a paso</div><div class="card-body small" id="mc-procedure-body">';

    html += calcStep(1, 'Probabilidades y valor esperado teórico',
      '<p class="mb-2">\\(P(x) = \\dfrac{\\text{frecuencia histórica}}{100}\\), \\(E(X) = \\sum x \\cdot P(x)\\)</p>' +
      '<div class="table-responsive mb-2"><table class="table table-sm table-bordered mb-0">' +
      '<thead class="table-light"><tr><th>\\(x\\)</th><th>Freq.</th><th>\\(P(x)\\)</th><th>Acum.</th><th>Rango RN</th></tr></thead><tbody>' +
      tableRows + '</tbody></table></div>' +
      '<div class="formula-box text-center py-2 mb-0">\\[E(X) = ' + round(ex, 4) + ' \\text{ ' + unit + '}\\]</div>');

    html += calcStep(2, 'Reglas de asignación (1 – 100)',
      '<p class="mb-0">Cada número aleatorio cae en el intervalo donde la probabilidad acumulada lo cubre. Ejemplo: RN 25 → rango 21–60 → valor asignado según tabla.</p>');

    html += calcStep(3, 'Corrida de simulación',
      '<div class="table-responsive mb-2"><table class="table table-sm table-bordered mb-0">' +
      '<thead class="table-light"><tr><th>#</th><th>RN</th><th>Resultado</th></tr></thead><tbody>' +
      simRows + '</tbody></table></div>' +
      '<p class="mb-0 small text-muted">' + freqLines + '</p>');

    html += calcStep(4, 'Consolidación estadística',
      '<p class="mb-1">Total ponderado = \\(' + sim.runs.map(function (r) { return r.x; }).join(' + ') + ' = ' + round(sim.total, 2) + '\\)</p>' +
      '<div class="formula-box text-center py-2 mb-0">\\[\\bar{X}_{sim} = \\dfrac{' + round(sim.total, 2) + '}{' + sim.runs.length + '} = ' + round(sim.avg, 4) + ' \\text{ ' + unit + '}\\]</div>');

    var diff = sim.avg - ex;
    var cmp = Math.abs(diff) < 0.01 ? 'coincide prácticamente con' : (diff < 0 ? 'es inferior a' : 'es superior a');
    html += calcStep(5, 'Contraste simulado vs teórico',
      '<p class="mb-0">El promedio simulado (<strong>' + round(sim.avg, 2) + '</strong> ' + unit + ') ' + cmp +
      ' el valor esperado teórico (<strong>' + round(ex, 2) + '</strong> ' + unit + '). ' +
      'Con pocas corridas la variabilidad puede desviar el resultado aunque la distribución sea la misma.</p>');

    html += '</div></div>';
    html += '<div class="alert alert-success mb-0" id="mc-summary-alert">' +
      '<span class="fw-semibold">\\(E(X)\\):</span> ' + round(ex, 2) + ' ' + unit +
      ' · <span class="fw-semibold">\\(\\bar{X}_{\\text{sim}}\\):</span> ' + round(sim.avg, 2) + ' ' + unit +
      ' · <span class="fw-semibold">\\(N\\):</span> ' + sim.runs.length + '</div>';

    rc.innerHTML = html;
    typeset(rc);
  }

  function runCalc() {
    var alerts = document.getElementById('mc-alerts');
    var results = document.getElementById('mc-results');
    var outcomes = parseOutcomes();
    var rns = parseRN();
    var unit = document.getElementById('mc-unit').value.trim() || 'u';
    if (alerts) alerts.innerHTML = '';
    if (outcomes.length < 2) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">Ingresa al menos 2 filas con valor y frecuencia.</div>';
      if (results) results.classList.add('d-none');
      return;
    }
    if (rns.length < 1) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">Ingresa números aleatorios entre 1 y 100 separados por coma.</div>';
      if (results) results.classList.add('d-none');
      return;
    }
    var dist = buildDist(outcomes);
    if (!dist) return;
    var sim = simulate(dist, rns);
    renderResults(dist, sim, unit);
    if (results) {
      results.classList.remove('d-none');
      results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function loadScenario(key) {
    var s = SCENARIOS[key];
    if (!s) return;
    document.getElementById('mc-scenario').value = key;
    document.getElementById('mc-unit').value = s.unit;
    fillOutcomes(s.outcomes);
    document.getElementById('mc-rn-input').value = s.rn.join(', ');
    document.getElementById('mc-alerts').innerHTML = '';
    runCalc();
  }

  function init() {
    if (!document.getElementById('mc-outcome-body')) return;
    buildOutcomeTable(4);
    document.getElementById('mc-apply-rows').addEventListener('click', function () {
      var n = parseInt(document.getElementById('mc-num-rows').value, 10);
      if (n >= 2 && n <= 10) buildOutcomeTable(n);
    });
    document.getElementById('btn-mc-calc').addEventListener('click', runCalc);
    document.getElementById('btn-mc-example-a').addEventListener('click', function () { loadScenario('a'); });
    document.getElementById('btn-mc-example-b').addEventListener('click', function () { loadScenario('b'); });
    document.getElementById('btn-mc-example-c').addEventListener('click', function () { loadScenario('c'); });
    document.getElementById('btn-mc-clear').addEventListener('click', function () {
      buildOutcomeTable(4);
      document.getElementById('mc-rn-input').value = '';
      document.getElementById('mc-unit').value = '';
      document.getElementById('mc-scenario').value = '';
      document.getElementById('mc-alerts').innerHTML = '';
      document.getElementById('mc-results').classList.add('d-none');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
