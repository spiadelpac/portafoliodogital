/**
 * spc-calc.js — Calculadora de gráficos X̄ y R (control estadístico)
 */
(function () {
  'use strict';

  var C = window.ProgCalcCommon;
  var calcStep = C ? C.calcStep : function (n, t, b) { return '<div class="mb-3"><strong>' + n + '. ' + t + '</strong>' + b + '</div>'; };
  var typeset = C ? C.typesetMath : function () {};

  var SPC_N = {
    2: { A2: 1.880, D3: 0, D4: 3.267 },
    3: { A2: 1.023, D3: 0, D4: 2.574 },
    4: { A2: 0.729, D3: 0, D4: 2.282 },
    5: { A2: 0.577, D3: 0, D4: 2.114 },
    6: { A2: 0.483, D3: 0, D4: 2.004 },
    7: { A2: 0.419, D3: 0.076, D4: 1.924 },
    8: { A2: 0.373, D3: 0.136, D4: 1.864 }
  };

  var EXAMPLE = {
    n: 4,
    xbars: [3.25, 3.11, 3.22, 3.39, 3.07, 2.86, 3.05, 2.65, 3.02, 2.85, 2.83, 2.97,
      3.11, 2.83, 3.12, 2.86, 2.86, 2.74, 3.13, 2.89, 2.65, 3.28, 2.94, 2.64],
    ranges: [0.71, 1.18, 1.43, 1.26, 1.17, 0.32, 0.53, 1.13, 0.71, 1.33, 1.17, 0.40,
      0.85, 1.31, 1.06, 0.50, 1.43, 1.29, 1.41, 1.09, 1.08, 0.46, 1.58, 0.97]
  };

  var chartX = null;
  var chartR = null;

  function parseNum(str) {
    if (str == null) return NaN;
    var t = String(str).trim().replace(',', '.');
    return t === '' ? NaN : parseFloat(t);
  }

  function round(v, d) { return Math.round(v * Math.pow(10, d)) / Math.pow(10, d); }

  function getRows() {
    var rows = [];
    document.querySelectorAll('#spc-sample-body tr').forEach(function (tr) {
      var x = parseNum(tr.querySelector('.spc-xbar').value);
      var r = parseNum(tr.querySelector('.spc-range').value);
      if (Number.isFinite(x) && Number.isFinite(r)) rows.push({ x: x, r: r });
    });
    return rows;
  }

  function buildSampleTable(count) {
    var tbody = document.getElementById('spc-sample-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < count; i++) {
      tbody.innerHTML += '<tr><td class="text-muted small">' + (i + 1) + '</td>' +
        '<td><input type="text" class="form-control form-control-sm spc-xbar" placeholder="0"></td>' +
        '<td><input type="text" class="form-control form-control-sm spc-range" placeholder="0"></td></tr>';
    }
  }

  function fillSampleData(xbars, ranges) {
    buildSampleTable(Math.max(xbars.length, ranges.length));
    var trs = document.querySelectorAll('#spc-sample-body tr');
    for (var i = 0; i < trs.length; i++) {
      if (xbars[i] != null) trs[i].querySelector('.spc-xbar').value = xbars[i];
      if (ranges[i] != null) trs[i].querySelector('.spc-range').value = ranges[i];
    }
  }

  function compute(rows, n) {
    var k = SPC_N[n];
    if (!k || !rows.length) return null;
    var sumX = 0, sumR = 0;
    rows.forEach(function (row) { sumX += row.x; sumR += row.r; });
    var m = rows.length;
    var xbarbar = sumX / m;
    var rbar = sumR / m;
    var uclX = xbarbar + k.A2 * rbar;
    var lclX = xbarbar - k.A2 * rbar;
    var uclR = k.D4 * rbar;
    var lclR = k.D3 * rbar;
    var outX = [], outR = [];
    rows.forEach(function (row, i) {
      if (row.x > uclX + 1e-9 || row.x < lclX - 1e-9) outX.push(i + 1);
      if (row.r > uclR + 1e-9 || row.r < lclR - 1e-9) outR.push(i + 1);
    });
    return {
      m: m, n: n, consts: k,
      xbarbar: xbarbar, rbar: rbar,
      uclX: uclX, clX: xbarbar, lclX: lclX,
      uclR: uclR, clR: rbar, lclR: lclR,
      sumX: sumX, sumR: sumR,
      minX: Math.min.apply(null, rows.map(function (r) { return r.x; })),
      maxX: Math.max.apply(null, rows.map(function (r) { return r.x; })),
      minR: Math.min.apply(null, rows.map(function (r) { return r.r; })),
      maxR: Math.max.apply(null, rows.map(function (r) { return r.r; })),
      outX: outX, outR: outR,
      inControl: outX.length === 0 && outR.length === 0,
      rows: rows
    };
  }

  function renderCharts(res) {
    var labels = res.rows.map(function (_, i) { return String(i + 1); });
    if (chartX) chartX.destroy();
    if (chartR) chartR.destroy();
    var ctxX = document.getElementById('spc-chart-xbar');
    var ctxR = document.getElementById('spc-chart-r');
    if (!ctxX || !ctxR || !window.Chart) return;

    var linePlugin = function (yVal, color, label) {
      return { type: 'line', label: label, data: labels.map(function () { return yVal; }),
        borderColor: color, borderWidth: 1.5, borderDash: label.indexOf('LC') >= 0 ? [] : [6, 4],
        pointRadius: 0, fill: false, tension: 0 };
    };

    chartX = new Chart(ctxX, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          { label: 'X̄', data: res.rows.map(function (r) { return r.x; }),
            borderColor: '#0d6efd', backgroundColor: 'rgba(13,110,253,0.1)', tension: 0.1, fill: false },
          linePlugin(res.uclX, '#dc3545', 'LCS'),
          linePlugin(res.clX, '#198754', 'LC'),
          linePlugin(res.lclX, '#dc3545', 'LCI')
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } },
        scales: { y: { title: { display: true, text: 'X̄' } } } }
    });

    chartR = new Chart(ctxR, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          { label: 'R', data: res.rows.map(function (r) { return r.r; }),
            borderColor: '#6f42c1', backgroundColor: 'rgba(111,66,193,0.1)', tension: 0.1, fill: false },
          linePlugin(res.uclR, '#dc3545', 'LCS'),
          linePlugin(res.clR, '#198754', 'LC'),
          linePlugin(res.lclR, '#dc3545', 'LCI')
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } },
        scales: { y: { title: { display: true, text: 'R' }, min: 0 } } }
    });
  }

  function renderResults(res) {
    var rc = document.getElementById('spc-results-container');
    if (!rc) return;
    var k = res.consts;
    var html = '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">' +
      '<i class="bi bi-list-ol me-1"></i>Procedimiento paso a paso</div><div class="card-body small" id="spc-procedure-body">';

    html += calcStep(1, 'Constantes para n = ' + res.n,
      '<p class="mb-0">Del tablero de constantes: \\(A_2 = ' + k.A2 + '\\), \\(D_3 = ' + k.D3 + '\\), \\(D_4 = ' + k.D4 + '\\)</p>');

    html += calcStep(2, 'Gran media \\(\\bar{\\bar{X}}\\)',
      '<p class="mb-2">\\(\\sum \\bar{X} = ' + round(res.sumX, 4) + '\\), \\(m = ' + res.m + '\\) muestras</p>' +
      '<div class="formula-box text-center py-2 mb-0">\\[\\bar{\\bar{X}} = \\frac{' + round(res.sumX, 4) + '}{' + res.m + '} = ' + round(res.xbarbar, 3) + '\\]</div>');

    html += calcStep(3, 'Rango promedio \\(\\bar{R}\\)',
      '<p class="mb-2">\\(\\sum R = ' + round(res.sumR, 4) + '\\)</p>' +
      '<div class="formula-box text-center py-2 mb-0">\\[\\bar{R} = \\frac{' + round(res.sumR, 4) + '}{' + res.m + '} = ' + round(res.rbar, 3) + '\\]</div>');

    html += calcStep(4, 'Límites del gráfico \\(\\bar{X}\\)',
      '<div class="formula-stack">' +
      '<div class="formula-box py-2 mb-2 text-center">\\[LCS_{\\bar{X}} = \\bar{\\bar{X}} + A_2\\bar{R} = ' + round(res.uclX, 3) + '\\]</div>' +
      '<div class="formula-box py-2 mb-2 text-center">\\[LC_{\\bar{X}} = ' + round(res.clX, 3) + '\\]</div>' +
      '<div class="formula-box py-2 mb-0 text-center">\\[LCI_{\\bar{X}} = \\bar{\\bar{X}} - A_2\\bar{R} = ' + round(res.lclX, 3) + '\\]</div></div>');

    html += calcStep(5, 'Límites del gráfico \\(R\\)',
      '<div class="formula-stack">' +
      '<div class="formula-box py-2 mb-2 text-center">\\[LCS_R = D_4\\bar{R} = ' + round(res.uclR, 3) + '\\]</div>' +
      '<div class="formula-box py-2 mb-2 text-center">\\[LC_R = ' + round(res.clR, 3) + '\\]</div>' +
      '<div class="formula-box py-2 mb-0 text-center">\\[LCI_R = D_3\\bar{R} = ' + round(res.lclR, 3) + '\\]</div></div>');

    var checkX = res.outX.length ? 'Muestras fuera: ' + res.outX.join(', ') : 'Todos los \\(\\bar{X}\\) entre ' + round(res.lclX, 3) + ' y ' + round(res.uclX, 3) + ' ✔';
    var checkR = res.outR.length ? 'Muestras fuera: ' + res.outR.join(', ') : 'Todos los \\(R\\) entre ' + round(res.lclR, 3) + ' y ' + round(res.uclR, 3) + ' ✔';

    html += calcStep(6, 'Verificación',
      '<ul class="mb-0 ps-3"><li>Gráfico \\(\\bar{X}\\): mín ' + round(res.minX, 2) + ', máx ' + round(res.maxX, 2) + ' — ' + checkX + '</li>' +
      '<li>Gráfico \\(R\\): mín ' + round(res.minR, 2) + ', máx ' + round(res.maxR, 2) + ' — ' + checkR + '</li></ul>');

    html += '</div></div>';

    html += '<div class="row g-3 mb-3"><div class="col-md-6"><div class="chart-wrapper chart-wrapper--compact"><canvas id="spc-chart-xbar"></canvas></div>' +
      '<p class="small text-center text-muted mb-0">Gráfico \\(\\bar{X}\\)</p></div>' +
      '<div class="col-md-6"><div class="chart-wrapper chart-wrapper--compact"><canvas id="spc-chart-r"></canvas></div>' +
      '<p class="small text-center text-muted mb-0">Gráfico \\(R\\)</p></div></div>';

    html += '<div class="alert alert-' + (res.inControl ? 'success' : 'warning') + ' mb-0">' +
      (res.inControl
        ? '<strong>Proceso bajo control estadístico.</strong> No hay puntos fuera de los límites; las variaciones son propias del proceso.'
        : '<strong>Proceso fuera de control.</strong> Revisa las muestras señaladas para buscar causas especiales.') + '</div>';

    rc.innerHTML = html;
    typeset(document.getElementById('spc-procedure-body'));
    renderCharts(res);
  }

  function runCalc() {
    var alerts = document.getElementById('spc-alerts');
    var results = document.getElementById('spc-results');
    var n = parseInt(document.getElementById('spc-n').value, 10);
    var rows = getRows();
    if (alerts) alerts.innerHTML = '';
    if (!SPC_N[n]) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">Selecciona un tamaño de subgrupo \\(n\\) entre 2 y 8.</div>';
      if (results) results.classList.add('d-none');
      return;
    }
    if (rows.length < 2) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">Ingresa al menos 2 muestras con \\(\\bar{X}\\) y \\(R\\) válidos.</div>';
      if (results) results.classList.add('d-none');
      return;
    }
    var res = compute(rows, n);
    renderResults(res);
    if (results) {
      results.classList.remove('d-none');
      results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function loadExample() {
    document.getElementById('spc-n').value = EXAMPLE.n;
    document.getElementById('spc-num-samples').value = EXAMPLE.xbars.length;
    fillSampleData(EXAMPLE.xbars, EXAMPLE.ranges);
    document.getElementById('spc-alerts').innerHTML = '';
    runCalc();
  }

  function init() {
    if (!document.getElementById('spc-n')) return;
    buildSampleTable(5);
    document.getElementById('spc-apply-count').addEventListener('click', function () {
      var c = parseInt(document.getElementById('spc-num-samples').value, 10);
      if (c >= 2 && c <= 50) buildSampleTable(c);
    });
    document.getElementById('btn-spc-calc').addEventListener('click', runCalc);
    document.getElementById('btn-spc-example').addEventListener('click', loadExample);
    document.getElementById('btn-spc-clear').addEventListener('click', function () {
      document.getElementById('spc-n').value = '';
      document.getElementById('spc-num-samples').value = '5';
      buildSampleTable(5);
      document.getElementById('spc-alerts').innerHTML = '';
      document.getElementById('spc-results').classList.add('d-none');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
