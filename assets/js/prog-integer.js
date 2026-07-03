/**
 * prog-integer.js — Calculadora de programación entera pura (2 variables)
 */
(function () {
  'use strict';

  var C = window.ProgCalcCommon;
  var calcStep = C ? C.calcStep : function (n, t, b) { return '<div class="mb-3"><strong>' + n + '. ' + t + '</strong>' + b + '</div>'; };
  var typeset = C ? C.typesetMath : function () {};

  var EXAMPLE = {
    xLabel: 'Camisas (x₁)',
    yLabel: 'Pantalones (x₂)',
    c1: 60, c2: 50,
    constraints: [
      { a: 1, b: 2, rhs: 10, name: 'Tela' },
      { a: 2, b: 1, rhs: 11, name: 'Tiempo' },
      { a: 1, b: 1, rhs: 9, name: 'Botones' }
    ]
  };

  function parseNum(str) {
    if (str == null) return NaN;
    var t = String(str).trim().replace(',', '.');
    return t === '' ? NaN : parseFloat(t);
  }

  function round(v, d) { return Math.round(v * Math.pow(10, d)) / Math.pow(10, d); }

  function getParams() {
    return {
      xLabel: document.getElementById('ip-x-label').value.trim() || 'x₁',
      yLabel: document.getElementById('ip-y-label').value.trim() || 'x₂',
      c1: parseNum(document.getElementById('ip-c1').value),
      c2: parseNum(document.getElementById('ip-c2').value),
      constraints: [
        { a: parseNum(document.getElementById('ip-r1a').value), b: parseNum(document.getElementById('ip-r1b').value), rhs: parseNum(document.getElementById('ip-r1rhs').value), name: document.getElementById('ip-r1name').value.trim() || 'R1' },
        { a: parseNum(document.getElementById('ip-r2a').value), b: parseNum(document.getElementById('ip-r2b').value), rhs: parseNum(document.getElementById('ip-r2rhs').value), name: document.getElementById('ip-r2name').value.trim() || 'R2' },
        { a: parseNum(document.getElementById('ip-r3a').value), b: parseNum(document.getElementById('ip-r3b').value), rhs: parseNum(document.getElementById('ip-r3rhs').value), name: document.getElementById('ip-r3name').value.trim() || 'R3' }
      ]
    };
  }

  function validate(p) {
    if (!Number.isFinite(p.c1) || !Number.isFinite(p.c2)) return ['Complete los coeficientes de la función objetivo.'];
    for (var i = 0; i < p.constraints.length; i++) {
      var c = p.constraints[i];
      if (!Number.isFinite(c.a) || !Number.isFinite(c.b) || !Number.isFinite(c.rhs)) {
        return ['Complete todas las restricciones.'];
      }
    }
    return [];
  }

  function feasible(p, x, y) {
    if (x < 0 || y < 0) return false;
    for (var i = 0; i < p.constraints.length; i++) {
      var c = p.constraints[i];
      if (c.a * x + c.b * y > c.rhs + 0.0001) return false;
    }
    return true;
  }

  function zValue(p, x, y) { return p.c1 * x + p.c2 * y; }

  function intersect(c1, c2) {
    var det = c1.a * c2.b - c2.a * c1.b;
    if (Math.abs(det) < 1e-9) return null;
    var x = (c1.rhs * c2.b - c2.rhs * c1.b) / det;
    var y = (c1.a * c2.rhs - c2.a * c1.rhs) / det;
    return { x: x, y: y, det: det };
  }

  function solveInteger(p) {
    var candidates = [{ x: 0, y: 0 }];
    var cs = p.constraints;
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].a > 0) candidates.push({ x: cs[i].rhs / cs[i].a, y: 0 });
      if (cs[i].b > 0) candidates.push({ x: 0, y: cs[i].rhs / cs[i].b });
    }
    for (var a = 0; a < cs.length; a++) {
      for (var b = a + 1; b < cs.length; b++) {
        var pt = intersect(cs[a], cs[b]);
        if (pt) candidates.push(pt);
      }
    }
    var best = null, bestZ = -Infinity;
    var maxX = 0, maxY = 0;
    cs.forEach(function (c) {
      if (c.a > 0) maxX = Math.max(maxX, c.rhs / c.a);
      if (c.b > 0) maxY = Math.max(maxY, c.rhs / c.b);
    });
    maxX = Math.ceil(maxX) + 1;
    maxY = Math.ceil(maxY) + 1;
    for (var xi = 0; xi <= maxX; xi++) {
      for (var yi = 0; yi <= maxY; yi++) {
        if (!feasible(p, xi, yi)) continue;
        var z = zValue(p, xi, yi);
        if (z > bestZ) { bestZ = z; best = { x: xi, y: yi, z: z }; }
      }
    }
    return { best: best, vertices: candidates, maxX: maxX, maxY: maxY };
  }

  function renderResults(p, sol) {
    var rc = document.getElementById('ip-results-container');
    if (!rc || !sol.best) return;
    var b = sol.best;
    var c0 = p.constraints[0];
    var c1 = p.constraints[1];
    var vert = intersect(c0, c1);
    var vertX = vert ? round(vert.x, 4) : '—';
    var vertY = vert ? round(vert.y, 4) : '—';
    var det = vert ? round(vert.det, 2) : '—';

    var restrLatex = p.constraints.map(function (c) {
      return c.a + 'x_1 + ' + c.b + 'x_2 \\leq ' + c.rhs;
    }).join(' \\\\ ');

    var evalCards = '';
    for (var xi = 0; xi <= Math.min(5, sol.maxX); xi++) {
      for (var yi = 0; yi <= Math.min(5, sol.maxY); yi++) {
        if (!feasible(p, xi, yi)) continue;
        var z = zValue(p, xi, yi);
        var isBest = xi === b.x && yi === b.y;
        evalCards += '<div class="vertex-eval-item' + (isBest ? ' vertex-eval-item--best' : '') + '">' +
          '<span class="vertex-point">(' + xi + ', ' + yi + ')</span> → \\(Z = ' + p.c1 + '\\cdot' + xi + ' + ' + p.c2 + '\\cdot' + yi + ' = ' + z + '\\)' +
          (isBest ? ' ★ óptimo' : '') + '</div>';
      }
    }

    var html = '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">' +
      '<i class="bi bi-list-ol me-1"></i>Procedimiento paso a paso</div><div class="card-body small" id="ip-procedure-body">';

    html += calcStep(1, 'Función objetivo',
      '<p class="mb-0">Maximizar (variables enteras \\(x_1, x_2 \\geq 0\\)):</p>' +
      '<div class="formula-box text-center py-2 mt-2 mb-0">\\[\\max Z = ' + p.c1 + 'x_1 + ' + p.c2 + 'x_2\\]</div>');

    html += calcStep(2, 'Restricciones del taller',
      '<div class="formula-box text-center py-2 mb-0">\\[\\begin{aligned}' + restrLatex + '\\end{aligned}\\]</div>');

    if (vert) {
      html += calcStep(3, 'Intersección de ' + c0.name + ' y ' + c1.name,
        '<p class="mb-2">Igualamos las dos restricciones como ecuaciones (borde del polígono factible):</p>' +
        '<div class="formula-stack">' +
        '<div class="formula-box py-2 mb-2 text-center">\\[' + c0.a + 'x_1 + ' + c0.b + 'x_2 = ' + c0.rhs + '\\]</div>' +
        '<div class="formula-box py-2 mb-2 text-center">\\[' + c1.a + 'x_1 + ' + c1.b + 'x_2 = ' + c1.rhs + '\\]</div></div>' +
        '<p class="mb-1">\\(\\Delta = ' + c0.a + '\\cdot' + c1.b + ' - ' + c1.a + '\\cdot' + c0.b + ' = ' + det + '\\)</p>' +
        '<p class="mb-1">\\(x_1 = \\dfrac{' + c0.rhs + '\\cdot' + c1.b + ' - ' + c1.rhs + '\\cdot' + c0.b + '}{\\Delta} = <strong>' + vertX + '</strong>\\) (no entero → descartado)</p>' +
        '<p class="mb-0">\\(x_2 = \\dfrac{' + c0.a + '\\cdot' + c1.rhs + ' - ' + c1.a + '\\cdot' + c0.rhs + '}{\\Delta} = <strong>' + vertY + '</strong>\\)</p>');
    }

    html += calcStep(vert ? 4 : 3, 'Evaluar puntos enteros factibles',
      '<p class="mb-2">Como las variables deben ser enteras, probamos cada par \\((x_1, x_2)\\) que cumple las tres restricciones y calculamos \\(Z\\):</p>' +
      '<div class="vertex-eval-stack mb-0">' + evalCards + '</div>');

    html += calcStep(vert ? 5 : 4, 'Solución óptima',
      '<p class="mb-2">El mayor beneficio factible ocurre en:</p>' +
      '<div class="formula-box py-2 mb-2 text-center">\\[Z^* = ' + p.c1 + '\\cdot' + b.x + ' + ' + p.c2 + '\\cdot' + b.y + ' = ' + b.z + '\\]</div>' +
      '<p class="mb-0">Plan: <strong>' + b.x + '</strong> «' + p.xLabel + '» y <strong>' + b.y + '</strong> «' + p.yLabel + '».</p>');

    html += '</div></div>';
    html += '<div class="alert alert-success mb-0"><strong>' + p.xLabel + ':</strong> ' + b.x +
      ' · <strong>' + p.yLabel + ':</strong> ' + b.y + ' · <strong>Z = $' + b.z + '</strong></div>';

    rc.innerHTML = html;
    typeset(document.getElementById('ip-procedure-body'));
  }

  function runCalc() {
    var alerts = document.getElementById('ip-alerts');
    var results = document.getElementById('ip-results');
    var p = getParams();
    var errs = validate(p);
    if (alerts) alerts.innerHTML = '';
    if (errs.length) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">' + errs[0] + '</div>';
      if (results) results.classList.add('d-none');
      return;
    }
    var sol = solveInteger(p);
    if (!sol.best) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">No se encontró solución entera factible.</div>';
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
    var e = EXAMPLE;
    setField('ip-x-label', e.xLabel);
    setField('ip-y-label', e.yLabel);
    setField('ip-c1', e.c1);
    setField('ip-c2', e.c2);
    e.constraints.forEach(function (c, i) {
      setField('ip-r' + (i + 1) + 'a', c.a);
      setField('ip-r' + (i + 1) + 'b', c.b);
      setField('ip-r' + (i + 1) + 'rhs', c.rhs);
      setField('ip-r' + (i + 1) + 'name', c.name);
    });
    document.getElementById('ip-alerts').innerHTML = '';
    runCalc();
  }

  function init() {
    if (!document.getElementById('ip-c1')) return;
    document.getElementById('btn-ip-calc').addEventListener('click', runCalc);
    document.getElementById('btn-ip-example').addEventListener('click', loadExample);
    document.getElementById('btn-ip-clear').addEventListener('click', function () {
      setField('ip-x-label', '');
      setField('ip-y-label', '');
      ['ip-c1', 'ip-c2', 'ip-r1a', 'ip-r1b', 'ip-r1rhs', 'ip-r2a', 'ip-r2b', 'ip-r2rhs', 'ip-r3a', 'ip-r3b', 'ip-r3rhs'].forEach(function (id) { setField(id, ''); });
      ['ip-r1name', 'ip-r2name', 'ip-r3name'].forEach(function (id) { setField(id, ''); });
      document.getElementById('ip-alerts').innerHTML = '';
      document.getElementById('ip-results').classList.add('d-none');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
