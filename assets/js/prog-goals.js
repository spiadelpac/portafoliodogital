/**
 * prog-goals.js — Calculadora de programación por metas (2 vars, 3 metas)
 */
(function () {
  'use strict';

  var C = window.ProgCalcCommon;
  var calcStep = C ? C.calcStep : function (n, t, b) { return '<div class="mb-3"><strong>' + n + '. ' + t + '</strong>' + b + '</div>'; };
  var typeset = C ? C.typesetMath : function () {};

  var EXAMPLE = {
    xLabel: 'Pan artesanal (x)',
    yLabel: 'Repostería fina (y)',
    profitX: 30, profitY: 50, goalProfit: 2200,
    hoursX: 2, hoursY: 4, goalHours: 160,
    energyX: 5, energyY: 8, goalEnergy: 300,
    p1: 1, p2: 1, p3: 1
  };

  function parseNum(str) {
    if (str == null) return NaN;
    var t = String(str).trim().replace(',', '.');
    return t === '' ? NaN : parseFloat(t);
  }

  function round(v, d) { return Math.round(v * Math.pow(10, d)) / Math.pow(10, d); }

  function getParams() {
    return {
      xLabel: document.getElementById('gp-x-label').value.trim() || 'x',
      yLabel: document.getElementById('gp-y-label').value.trim() || 'y',
      profitX: parseNum(document.getElementById('gp-profit-x').value),
      profitY: parseNum(document.getElementById('gp-profit-y').value),
      goalProfit: parseNum(document.getElementById('gp-goal-profit').value),
      hoursX: parseNum(document.getElementById('gp-hours-x').value),
      hoursY: parseNum(document.getElementById('gp-hours-y').value),
      goalHours: parseNum(document.getElementById('gp-goal-hours').value),
      energyX: parseNum(document.getElementById('gp-energy-x').value),
      energyY: parseNum(document.getElementById('gp-energy-y').value),
      goalEnergy: parseNum(document.getElementById('gp-goal-energy').value)
    };
  }

  function validate(p) {
    var keys = ['profitX', 'profitY', 'goalProfit', 'hoursX', 'hoursY', 'goalHours', 'energyX', 'energyY', 'goalEnergy'];
    for (var i = 0; i < keys.length; i++) {
      if (!Number.isFinite(p[keys[i]])) return ['Complete todos los parámetros numéricos.'];
    }
    return [];
  }

  function solveGoals(p) {
    var a1 = p.profitX, b1 = p.profitY, c1 = p.goalProfit;
    var a2 = p.hoursX, b2 = p.hoursY, c2 = p.goalHours;
    var det = a1 * b2 - a2 * b1;
    if (Math.abs(det) < 1e-9) return null;
    var x = (c1 * b2 - c2 * b1) / det;
    var y = (a1 * c2 - a2 * c1) / det;
    var profit = p.profitX * x + p.profitY * y;
    var hours = p.hoursX * x + p.hoursY * y;
    var energy = p.energyX * x + p.energyY * y;
    return {
      x: x, y: y, profit: profit, hours: hours, energy: energy,
      d1m: Math.max(0, p.goalProfit - profit), d1p: Math.max(0, profit - p.goalProfit),
      d2m: Math.max(0, p.goalHours - hours), d2p: Math.max(0, hours - p.goalHours),
      d3m: Math.max(0, p.goalEnergy - energy), d3p: Math.max(0, energy - p.goalEnergy),
      det: det
    };
  }

  function renderResults(p, sol) {
    var rc = document.getElementById('gp-results-container');
    if (!rc) return;
    var a1 = p.profitX, b1 = p.profitY, c1 = p.goalProfit;
    var a2 = p.hoursX, b2 = p.hoursY, c2 = p.goalHours;
    var det = sol.det;
    var numX = round(c1 * b2 - c2 * b1, 2);
    var numY = round(a1 * c2 - a2 * c1, 2);

    var html = '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">' +
      '<i class="bi bi-list-ol me-1"></i>Procedimiento paso a paso</div><div class="card-body small" id="gp-procedure-body">';

    html += calcStep(1, 'Variables de decisión',
      '<p class="mb-0">\\(x\\) = «' + p.xLabel + '», \\(y\\) = «' + p.yLabel + '». Las desviaciones \\(d_i^-\\) y \\(d_i^+\\) miden déficit o exceso respecto a cada meta.</p>');

    html += calcStep(2, 'Formular las ecuaciones de metas',
      '<p class="mb-2">Cada meta se escribe como igualdad con desviaciones:</p>' +
      '<div class="formula-stack">' +
      '<div class="formula-box py-2 mb-2 text-center">\\[' + p.profitX + 'x + ' + p.profitY + 'y + d_1^- - d_1^+ = ' + p.goalProfit + '\\]</div>' +
      '<div class="formula-box py-2 mb-2 text-center">\\[' + p.hoursX + 'x + ' + p.hoursY + 'y + d_2^- - d_2^+ = ' + p.goalHours + '\\]</div>' +
      '<div class="formula-box py-2 mb-0 text-center">\\[' + p.energyX + 'x + ' + p.energyY + 'y + d_3^- - d_3^+ = ' + p.goalEnergy + '\\]</div></div>');

    html += calcStep(3, 'Prioridades lexicográficas',
      '<p class="mb-0"><strong>P1</strong> (ganancia): minimizar \\(d_1^- + d_1^+\\). <strong>P2</strong> (horas): minimizar \\(d_2^- + d_2^+\\) sin empeorar P1. <strong>P3</strong> (energía): minimizar \\(d_3^+\\) sin empeorar P1 ni P2.</p>');

    html += calcStep(4, 'Resolver P1 y P2 simultáneamente',
      '<p class="mb-2">Si P1 y P2 se cumplen exactamente, \\(d_1^- = d_1^+ = d_2^- = d_2^+ = 0\\). Queda el sistema:</p>' +
      '<div class="formula-stack">' +
      '<div class="formula-box py-2 mb-2 text-center">\\[' + a1 + 'x + ' + b1 + 'y = ' + c1 + '\\]</div>' +
      '<div class="formula-box py-2 mb-0 text-center">\\[' + a2 + 'x + ' + b2 + 'y = ' + c2 + '\\]</div></div>');

    html += calcStep(5, 'Regla de Cramer (determinante)',
      '<p class="mb-2">\\(\\Delta = a_1 b_2 - a_2 b_1 = ' + a1 + '\\cdot' + b2 + ' - ' + a2 + '\\cdot' + b1 + ' = <strong>' + round(det, 2) + '</strong>\\)</p>' +
      '<p class="mb-1">\\(x = \\dfrac{c_1 b_2 - c_2 b_1}{\\Delta} = \\dfrac{' + numX + '}{' + round(det, 2) + '} = <strong>' + round(sol.x, 2) + '</strong>\\)</p>' +
      '<p class="mb-0">\\(y = \\dfrac{a_1 c_2 - a_2 c_1}{\\Delta} = \\dfrac{' + numY + '}{' + round(det, 2) + '} = <strong>' + round(sol.y, 2) + '</strong>\\)</p>');

    html += calcStep(6, 'Verificar P1 y P2',
      '<ul class="mb-0 ps-3">' +
      '<li>Ganancia: \\(' + p.profitX + '\\cdot' + round(sol.x, 2) + ' + ' + p.profitY + '\\cdot' + round(sol.y, 2) + ' = ' + round(sol.profit, 2) + ' = ' + p.goalProfit + '\\) → \\(d_1^- = d_1^+ = 0\\) ✔</li>' +
      '<li>Horas: \\(' + p.hoursX + '\\cdot' + round(sol.x, 2) + ' + ' + p.hoursY + '\\cdot' + round(sol.y, 2) + ' = ' + round(sol.hours, 2) + ' = ' + p.goalHours + '\\) → \\(d_2^- = d_2^+ = 0\\) ✔</li></ul>');

    html += calcStep(7, 'Evaluar meta P3 (energía)',
      '<p class="mb-2">Sustituimos el plan en la meta de energía:</p>' +
      '<div class="formula-box py-2 mb-2 text-center">\\[' + p.energyX + '\\cdot' + round(sol.x, 2) + ' + ' + p.energyY + '\\cdot' + round(sol.y, 2) + ' = ' + round(sol.energy, 2) + '\\]</div>' +
      '<p class="mb-0">Meta = ' + p.goalEnergy + ' kWh → exceso \\(d_3^+ = ' + round(sol.d3p, 2) + '\\) kWh (no se puede reducir sin violar P1 o P2).</p>');

    html += '</div></div>';
    html += '<div class="prog-ref-panel mb-3">' +
      '<div class="prog-fn-card prog-fn-card--obj">P1: G = ' + round(sol.profit, 2) + ' → d₁⁻=' + round(sol.d1m, 2) + ', d₁⁺=' + round(sol.d1p, 2) + '</div>' +
      '<div class="prog-fn-card prog-fn-card--obj">P2: H = ' + round(sol.hours, 2) + ' → d₂⁻=' + round(sol.d2m, 2) + ', d₂⁺=' + round(sol.d2p, 2) + '</div>' +
      '<div class="prog-fn-card prog-fn-card--constraint">P3: E = ' + round(sol.energy, 2) + ' kWh → d₃⁺=' + round(sol.d3p, 2) + '</div></div>' +
      '<div class="alert alert-success mb-0"><strong>Plan óptimo:</strong> ' + round(sol.x, 0) + ' de «' + p.xLabel + '» y ' + round(sol.y, 0) + ' de «' + p.yLabel + '».</div>';

    rc.innerHTML = html;
    typeset(document.getElementById('gp-procedure-body'));
  }

  function runCalc() {
    var alerts = document.getElementById('gp-alerts');
    var results = document.getElementById('gp-results');
    var p = getParams();
    var errs = validate(p);
    if (alerts) alerts.innerHTML = '';
    if (errs.length) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">' + errs[0] + '</div>';
      if (results) results.classList.add('d-none');
      return;
    }
    var sol = solveGoals(p);
    if (!sol || sol.x < -0.001 || sol.y < -0.001) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">No hay solución factible con las metas P1 y P2 simultáneas.</div>';
      if (results) results.classList.add('d-none');
      return;
    }
    renderResults(p, sol);
    if (results) {
      results.classList.remove('d-none');
      if (typeof results.scrollIntoView === 'function') results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function setField(id, v) { var el = document.getElementById(id); if (el) el.value = v; }

  function loadExample() {
    setField('gp-x-label', EXAMPLE.xLabel);
    setField('gp-y-label', EXAMPLE.yLabel);
    setField('gp-profit-x', EXAMPLE.profitX);
    setField('gp-profit-y', EXAMPLE.profitY);
    setField('gp-goal-profit', EXAMPLE.goalProfit);
    setField('gp-hours-x', EXAMPLE.hoursX);
    setField('gp-hours-y', EXAMPLE.hoursY);
    setField('gp-goal-hours', EXAMPLE.goalHours);
    setField('gp-energy-x', EXAMPLE.energyX);
    setField('gp-energy-y', EXAMPLE.energyY);
    setField('gp-goal-energy', EXAMPLE.goalEnergy);
    document.getElementById('gp-alerts').innerHTML = '';
    runCalc();
  }

  function init() {
    if (!document.getElementById('gp-profit-x')) return;
    document.getElementById('btn-gp-calc').addEventListener('click', runCalc);
    document.getElementById('btn-gp-example').addEventListener('click', loadExample);
    document.getElementById('btn-gp-clear').addEventListener('click', function () {
      setField('gp-x-label', '');
      setField('gp-y-label', '');
      ['gp-profit-x', 'gp-profit-y', 'gp-goal-profit', 'gp-hours-x', 'gp-hours-y', 'gp-goal-hours', 'gp-energy-x', 'gp-energy-y', 'gp-goal-energy'].forEach(function (id) { setField(id, ''); });
      document.getElementById('gp-alerts').innerHTML = '';
      document.getElementById('gp-results').classList.add('d-none');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
