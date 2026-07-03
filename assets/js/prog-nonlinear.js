/**
 * prog-nonlinear.js — Calculadora de programación no lineal (2 variables)
 */
(function () {
  'use strict';

  var C = window.ProgCalcCommon;
  var calcStep = C ? C.calcStep : function (n, t, b) { return '<div class="mb-3"><strong>' + n + '. ' + t + '</strong>' + b + '</div>'; };
  var typeset = C ? C.typesetMath : function () {};

  var EXAMPLE = {
    xLabel: 'Producto A (x)',
    yLabel: 'Producto B (y)',
    objX: 35, objX2: -1, objY: 42, objY2: -2,
    r1a: 2, r1b: 3, r1rhs: 120,
    r2a: 1, r2b: 2, r2rhs: 80
  };

  function parseNum(str) {
    if (str == null) return NaN;
    var t = String(str).trim().replace(',', '.');
    return t === '' ? NaN : parseFloat(t);
  }

  function round(v, d) { return Math.round(v * Math.pow(10, d)) / Math.pow(10, d); }

  function objValue(p, x, y) {
    return p.objX * x + p.objX2 * x * x + p.objY * y + p.objY2 * y * y;
  }

  function objLatex(p) {
    function t(coef, v, pow) {
      if (!coef) return '';
      var s = coef < 0 ? ' - ' : (pow === 1 && !String(p.objX).length ? '' : ' + ');
      var a = Math.abs(coef);
      if (pow === 1) return (coef < 0 ? '-' : '+') + (a === 1 ? '' : a) + v;
      return (coef < 0 ? '-' : '+') + (a === 1 ? '' : a) + v + '^{2}';
    }
    var s = 'Z = ';
    var parts = [];
    if (Number.isFinite(p.objX)) parts.push((p.objX >= 0 ? '' : '-') + (Math.abs(p.objX) === 1 ? '' : Math.abs(p.objX)) + 'x');
    if (Number.isFinite(p.objX2)) parts.push((p.objX2 >= 0 ? '+' : '-') + (Math.abs(p.objX2) === 1 ? '' : Math.abs(p.objX2)) + 'x^{2}');
    if (Number.isFinite(p.objY)) parts.push((p.objY >= 0 ? '+' : '-') + (Math.abs(p.objY) === 1 ? '' : Math.abs(p.objY)) + 'y');
    if (Number.isFinite(p.objY2)) parts.push((p.objY2 >= 0 ? '+' : '-') + (Math.abs(p.objY2) === 1 ? '' : Math.abs(p.objY2)) + 'y^{2}');
    return s + parts.join(' ').replace(/^Z = \+/, 'Z = ').replace(/\+-/g, '- ');
  }

  function solveUnconstrained(p) {
    if (p.objX2 === 0 || p.objY2 === 0) return null;
    return { x: -p.objX / (2 * p.objX2), y: -p.objY / (2 * p.objY2) };
  }

  function feasible(p, x, y) {
    if (x < -0.0001 || y < -0.0001) return false;
    if (p.r1a * x + p.r1b * y > p.r1rhs + 0.0001) return false;
    if (p.r2a * x + p.r2b * y > p.r2rhs + 0.0001) return false;
    return true;
  }

  function getParams() {
    return {
      xLabel: document.getElementById('nl-x-label').value.trim() || 'x',
      yLabel: document.getElementById('nl-y-label').value.trim() || 'y',
      objX: parseNum(document.getElementById('nl-coef-x').value),
      objX2: parseNum(document.getElementById('nl-coef-x2').value),
      objY: parseNum(document.getElementById('nl-coef-y').value),
      objY2: parseNum(document.getElementById('nl-coef-y2').value),
      r1a: parseNum(document.getElementById('nl-r1a').value),
      r1b: parseNum(document.getElementById('nl-r1b').value),
      r1rhs: parseNum(document.getElementById('nl-r1rhs').value),
      r2a: parseNum(document.getElementById('nl-r2a').value),
      r2b: parseNum(document.getElementById('nl-r2b').value),
      r2rhs: parseNum(document.getElementById('nl-r2rhs').value)
    };
  }

  function validate(p) {
    var errs = [];
    ['objX', 'objX2', 'objY', 'objY2', 'r1a', 'r1b', 'r1rhs', 'r2a', 'r2b', 'r2rhs'].forEach(function (k) {
      if (!Number.isFinite(p[k])) errs.push('Complete todos los coeficientes numéricos.');
    });
    if (p.objX2 >= 0 || p.objY2 >= 0) {
      errs.push('Para un máximo interior, los coeficientes cuadráticos (c_{x2} y c_{y2}) deben ser negativos.');
    }
    return errs.filter(function (e, i, a) { return a.indexOf(e) === i; });
  }

  function renderResults(p, pt, z) {
    var rc = document.getElementById('nl-results-container');
    if (!rc) return;
    var r1use = p.r1a * pt.x + p.r1b * pt.y;
    var r2use = p.r2a * pt.x + p.r2b * pt.y;
    var ddx = 2 * p.objX2;
    var ddy = 2 * p.objY2;
    var zParts = [
      p.objX + '(' + round(pt.x, 2) + ')',
      p.objX2 + '(' + round(pt.x, 2) + ')^2',
      p.objY + '(' + round(pt.y, 2) + ')',
      p.objY2 + '(' + round(pt.y, 2) + ')^2'
    ];
    var zExpanded = round(p.objX * pt.x, 2) + ' + (' + round(p.objX2 * pt.x * pt.x, 2) + ') + ' +
      round(p.objY * pt.y, 2) + ' + (' + round(p.objY2 * pt.y * pt.y, 2) + ')';

    var html = '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">' +
      '<i class="bi bi-list-ol me-1"></i>Procedimiento paso a paso</div><div class="card-body small" id="nl-procedure-body">';

    html += calcStep(1, 'Función objetivo',
      '<p class="mb-2">Maximizamos la función cuadrática que ingresaste:</p>' +
      '<div class="formula-box text-center py-2 mb-0">\\[' + objLatex(p) + '\\]</div>');

    html += calcStep(2, 'Restricciones del modelo',
      '<p class="mb-2">El candidato óptimo debe cumplir:</p>' +
      '<div class="formula-stack">' +
      '<div class="formula-box py-2 mb-2 text-center">\\[' + p.r1a + 'x + ' + p.r1b + 'y \\leq ' + p.r1rhs + '\\]</div>' +
      '<div class="formula-box py-2 mb-0 text-center">\\[' + p.r2a + 'x + ' + p.r2b + 'y \\leq ' + p.r2rhs + '\\]</div></div>');

    html += calcStep(3, 'Derivada parcial respecto a x',
      '<p class="mb-2">El símbolo <strong>∂</strong> (se lee «partial» o «d parcial») indica derivada parcial: derivamos \\(Z\\) solo respecto a \\(x\\), tratando \\(y\\) como constante.</p>' +
      '<p class="mb-1">Separamos la parte en \\(x\\): \\(f(x) = ' + p.objX + 'x ' + (p.objX2 >= 0 ? '+' : '') + p.objX2 + 'x^2\\)</p>' +
      '<div class="formula-box py-2 mb-2 text-center">\\[\\frac{\\partial Z}{\\partial x} = ' + p.objX + ' + ' + ddx + 'x = 0\\]</div>' +
      '<p class="mb-0">Despejamos: \\(' + ddx + 'x = ' + (-p.objX) + '\\) → \\(x = \\dfrac{' + (-p.objX) + '}{' + ddx + '} = <strong>' + round(pt.x, 4) + '</strong>\\)</p>');

    html += calcStep(4, 'Derivada parcial respecto a y',
      '<p class="mb-1">Análogamente, derivamos respecto a \\(y\\):</p>' +
      '<div class="formula-box py-2 mb-2 text-center">\\[\\frac{\\partial Z}{\\partial y} = ' + p.objY + ' + ' + ddy + 'y = 0\\]</div>' +
      '<p class="mb-0">\\(' + ddy + 'y = ' + (-p.objY) + '\\) → \\(y = <strong>' + round(pt.y, 4) + '</strong>\\)</p>');

    html += calcStep(5, 'Verificar factibilidad',
      '<p class="mb-2">Sustituimos \\(x = ' + round(pt.x, 2) + '\\), \\(y = ' + round(pt.y, 2) + '\\) en cada restricción:</p>' +
      '<ul class="mb-0 ps-3">' +
      '<li>\\(' + p.r1a + '\\cdot ' + round(pt.x, 2) + ' + ' + p.r1b + '\\cdot ' + round(pt.y, 2) + ' = ' + round(r1use, 2) + ' \\leq ' + p.r1rhs + '\\) ✔</li>' +
      '<li>\\(' + p.r2a + '\\cdot ' + round(pt.x, 2) + ' + ' + p.r2b + '\\cdot ' + round(pt.y, 2) + ' = ' + round(r2use, 2) + ' \\leq ' + p.r2rhs + '\\) ✔</li></ul>');

    html += calcStep(6, 'Evaluar el beneficio máximo Z*',
      '<p class="mb-2">Reemplazamos en la función objetivo:</p>' +
      '<div class="formula-box py-2 mb-2 text-center">\\[Z^* = ' + zParts.join(' + ').replace(/\+ -/g, '- ') + '\\]</div>' +
      '<p class="mb-0">\\(Z^* = ' + zExpanded + ' = <strong>' + round(z, 2) + '</strong>\\)</p>');

    html += '</div></div>';
    html += '<div class="alert alert-success mb-0"><strong>' + p.xLabel + ':</strong> ' + round(pt.x, 2) +
      ' · <strong>' + p.yLabel + ':</strong> ' + round(pt.y, 2) +
      ' · <strong>Z*:</strong> ' + round(z, 2) + '</div>';

    rc.innerHTML = html;
    typeset(document.getElementById('nl-procedure-body'));
  }

  function runCalc() {
    var alerts = document.getElementById('nl-alerts');
    var results = document.getElementById('nl-results');
    var p = getParams();
    var errs = validate(p);
    if (alerts) alerts.innerHTML = '';
    if (errs.length) {
      if (alerts) alerts.innerHTML = errs.map(function (e) {
        return '<div class="alert alert-warning py-2 small mb-2">' + e + '</div>';
      }).join('');
      if (results) results.classList.add('d-none');
      return;
    }
    var pt = solveUnconstrained(p);
    if (!pt || !feasible(p, pt.x, pt.y)) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">El óptimo sin restricciones no es factible. Este calculador resuelve el caso del PDF (óptimo interior factible).</div>';
      if (results) results.classList.add('d-none');
      return;
    }
    var z = objValue(p, pt.x, pt.y);
    renderResults(p, pt, z);
    if (results) {
      results.classList.remove('d-none');
      if (typeof results.scrollIntoView === 'function') results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function setField(id, v) {
    var el = document.getElementById(id);
    if (el) el.value = v;
  }

  function loadExample() {
    setField('nl-x-label', EXAMPLE.xLabel);
    setField('nl-y-label', EXAMPLE.yLabel);
    setField('nl-coef-x', EXAMPLE.objX);
    setField('nl-coef-x2', EXAMPLE.objX2);
    setField('nl-coef-y', EXAMPLE.objY);
    setField('nl-coef-y2', EXAMPLE.objY2);
    setField('nl-r1a', EXAMPLE.r1a);
    setField('nl-r1b', EXAMPLE.r1b);
    setField('nl-r1rhs', EXAMPLE.r1rhs);
    setField('nl-r2a', EXAMPLE.r2a);
    setField('nl-r2b', EXAMPLE.r2b);
    setField('nl-r2rhs', EXAMPLE.r2rhs);
    document.getElementById('nl-alerts').innerHTML = '';
    runCalc();
  }

  function init() {
    if (!document.getElementById('nl-coef-x')) return;
    document.getElementById('btn-nl-calc').addEventListener('click', runCalc);
    document.getElementById('btn-nl-example').addEventListener('click', loadExample);
    document.getElementById('btn-nl-clear').addEventListener('click', function () {
      setField('nl-x-label', '');
      setField('nl-y-label', '');
      ['nl-coef-x', 'nl-coef-x2', 'nl-coef-y', 'nl-coef-y2', 'nl-r1a', 'nl-r1b', 'nl-r1rhs', 'nl-r2a', 'nl-r2b', 'nl-r2rhs'].forEach(function (id) { setField(id, ''); });
      document.getElementById('nl-alerts').innerHTML = '';
      document.getElementById('nl-results').classList.add('d-none');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
