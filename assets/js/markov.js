/**
 * markov.js — Calculadora guiada de Cadenas de Markov
 */

(function () {
  'use strict';

  var TOLERANCE = 0.001;
  var DECIMALS_DISPLAY = 4;
  var DECIMALS_STEPS = 4;
  var CHART_COLORS = ['#1a3a5c', '#0891b2', '#059669', '#d97706', '#7c3aed', '#db2777'];

  var EXAMPLE = {
    stateNames: ['Maxi Palí', 'Megasuper', 'Locales'],
    initialVector: [0.45, 0.35, 0.20],
    transitionMatrix: [
      [0.88, 0.07, 0.05],
      [0.10, 0.85, 0.05],
      [0.15, 0.10, 0.75]
    ],
    periods: 2,
    expected: {
      pi1: [0.4610, 0.3490, 0.1900],
      pi2: [0.46908, 0.34792, 0.18300],
      steady: [0.4924, 0.3409, 0.1667]
    }
  };

  var evolutionChart = null;
  var lastDistributions = null;
  var lastMatrix = null;
  var lastStateNames = null;
  var cachedSteps = null;

  function round(v, d) { return Math.round(v * Math.pow(10, d)) / Math.pow(10, d); }

  function formatDecimal(v, d) {
    return Number.isFinite(v) ? round(v, d).toFixed(d) : '—';
  }

  function formatPercent(v, d) { return formatDecimal(v * 100, d) + '%'; }

  function sumArray(a) { return a.reduce(function (s, x) { return s + x; }, 0); }

  function arraysMatch(a, b, t) {
    return a && b && a.length === b.length && a.every(function (v, i) { return Math.abs(v - b[i]) <= t; });
  }

  function parseInputValue(str) {
    if (str == null) return NaN;
    var t = String(str).trim().replace(',', '.');
    return t === '' ? NaN : parseFloat(t);
  }

  /** Valor mostrado en inputs: nunca "NaN", vacío si no hay número válido */
  function inputDisplayValue(v) {
    if (v === '' || v == null) return '';
    if (typeof v === 'number' && !Number.isFinite(v)) return '';
    var s = String(v).trim();
    return s === '' || s === 'NaN' ? '' : s;
  }

  function escapeHtml(str) {
    var d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function getStateCount() {
    var n = parseInt(document.getElementById('num-states').value, 10);
    return Number.isFinite(n) && n >= 2 && n <= 8 ? n : 3;
  }

  function getStateLabel(i, raw) {
    var t = raw ? raw.trim() : '';
    return t || ('Estado ' + (i + 1));
  }

  function getInputData() {
    var n = getStateCount();
    var stateNames = [], initialVector = [], matrix = [];
    for (var i = 0; i < n; i++) {
      var ne = document.getElementById('state-name-' + i);
      var ie = document.getElementById('init-' + i);
      stateNames.push(getStateLabel(i, ne ? ne.value : ''));
      initialVector.push(parseInputValue(ie ? ie.value : ''));
      matrix.push([]);
      for (var j = 0; j < n; j++) {
        var te = document.getElementById('trans-' + i + '-' + j);
        matrix[i].push(parseInputValue(te ? te.value : ''));
      }
    }
    return {
      n: n,
      stateNames: stateNames,
      initialVector: initialVector,
      matrix: matrix,
      numPeriods: parseInt(document.getElementById('num-periods').value, 10) || 0
    };
  }

  function getDominantState(dist, names) {
    var idx = 0;
    dist.forEach(function (v, i) { if (v > dist[idx]) idx = i; });
    return { index: idx, name: names[idx], value: dist[idx] };
  }

  function getWeakestState(dist, names) {
    var idx = 0;
    dist.forEach(function (v, i) { if (v < dist[idx]) idx = i; });
    return { index: idx, name: names[idx], value: dist[idx] };
  }

  function calculateChanges(dists) {
    var ch = [];
    for (var p = 1; p < dists.length; p++) {
      ch.push(dists[p].map(function (v, i) { return round(v - dists[p - 1][i], 6); }));
    }
    return ch;
  }

  function computeRowSum(row) {
    var sum = 0, empty = false;
    row.forEach(function (v) {
      if (!Number.isFinite(v)) empty = true;
      else sum += v;
    });
    return { sum: round(sum, 4), empty: empty };
  }

  function explainValidationError(type, sum, diff, rowName) {
    if (type === 'vector') {
      if (sum < 1 - TOLERANCE) {
        return 'Revisar: la suma actual es ' + formatDecimal(sum, 4) + '. Faltan ' + formatDecimal(Math.abs(diff), 4) + ' para completar el 100%.';
      }
      return 'Revisar: la suma actual es ' + formatDecimal(sum, 4) + '. Sobran ' + formatDecimal(Math.abs(diff), 4) + ' respecto al 100%.';
    }
    if (type === 'matrix-row') {
      var lbl = "La fila 'Desde " + rowName + "'";
      if (sum > 1 + TOLERANCE) {
        return lbl + ' suma ' + formatDecimal(sum, 4) + '. Esto supera el 100%. Debe sumar exactamente 1.';
      }
      return lbl + ' suma ' + formatDecimal(sum, 4) + '. Faltan ' + formatDecimal(Math.abs(diff), 4) + ' para completar el 100% de probabilidades.';
    }
    if (type === 'empty') return 'Hay valores vacíos. Complete todos los datos antes de calcular.';
    if (type === 'range') return 'Todas las probabilidades deben estar entre 0 y 1. Recuerde: 45% se escribe como 0.45.';
    return 'Revise los datos ingresados.';
  }

  function validateInitialVector(vector) {
    var sum = sumArray(vector);
    var valid = Math.abs(sum - 1) <= TOLERANCE;
    return {
      valid: valid,
      sum: round(sum, 4),
      message: valid ? 'Suma correcta: ' + formatDecimal(sum, 4) : explainValidationError('vector', sum, round(1 - sum, 4), null)
    };
  }

  function validateTransitionMatrix(matrix, stateNames) {
    var rowSums = matrix.map(function (row) { return round(sumArray(row.filter(Number.isFinite)), 4); });
    var messages = [], allValid = true;
    rowSums.forEach(function (rs, i) {
      if (Math.abs(rs - 1) > TOLERANCE) {
        allValid = false;
        messages.push(explainValidationError('matrix-row', rs, round(1 - rs, 4), stateNames[i]));
      }
    });
    return { valid: allValid, rowSums: rowSums, messages: messages };
  }

  function validateNumericInputs(vector, matrix) {
    var errors = [], empty = false;
    vector.forEach(function (v) {
      if (!Number.isFinite(v)) empty = true;
      else if (v < 0 || v > 1) errors.push(explainValidationError('range'));
    });
    matrix.forEach(function (row) {
      row.forEach(function (v) {
        if (!Number.isFinite(v)) empty = true;
        else if (v < 0 || v > 1) errors.push(explainValidationError('range'));
      });
    });
    if (empty && !errors.length) errors.push(explainValidationError('empty'));
    return errors;
  }

  function multiplyVectorByMatrix(vector, matrix) {
    var n = vector.length, r = new Array(n).fill(0);
    for (var j = 0; j < n; j++) {
      for (var i = 0; i < n; i++) r[j] += vector[i] * matrix[i][j];
    }
    return r;
  }

  function gaussianElimination(A, b) {
    var n = A.length, aug = A.map(function (row, i) { return row.slice().concat([b[i]]); });
    for (var col = 0; col < n; col++) {
      var mx = col;
      for (var row = col + 1; row < n; row++) {
        if (Math.abs(aug[row][col]) > Math.abs(aug[mx][col])) mx = row;
      }
      var tmp = aug[col]; aug[col] = aug[mx]; aug[mx] = tmp;
      if (Math.abs(aug[col][col]) < 1e-12) continue;
      for (row = col + 1; row < n; row++) {
        var f = aug[row][col] / aug[col][col];
        for (var j = col; j <= n; j++) aug[row][j] -= f * aug[col][j];
      }
    }
    var x = new Array(n).fill(0);
    for (row = n - 1; row >= 0; row--) {
      var s = aug[row][n];
      for (var c = row + 1; c < n; c++) s -= aug[row][c] * x[c];
      x[row] = Math.abs(aug[row][row]) < 1e-12 ? 0 : s / aug[row][row];
    }
    return x;
  }

  function calculateSteadyState(matrix) {
    var n = matrix.length, A = [];
    for (var j = 0; j < n; j++) {
      var row = [];
      for (var i = 0; i < n; i++) row.push(matrix[i][j] - (i === j ? 1 : 0));
      A.push(row);
    }
    var b = new Array(n).fill(0);
    A[n - 1] = new Array(n).fill(1);
    b[n - 1] = 1;
    return gaussianElimination(A, b).map(function (v) { return Math.max(0, round(v, 6)); });
  }

  function buildStepDetails(prev, matrix, names, period) {
    var n = names.length, steps = [];
    for (var j = 0; j < n; j++) {
      var products = [], total = 0;
      for (var i = 0; i < n; i++) {
        var p = prev[i] * matrix[i][j];
        total += p;
        products.push({ vectorVal: prev[i], matrixVal: matrix[i][j], product: round(p, 6), fromState: names[i] });
      }
      var terms = products.map(function (x) {
        return formatDecimal(x.vectorVal, DECIMALS_STEPS) + '(' + formatDecimal(x.matrixVal, DECIMALS_STEPS) + ')';
      });
      steps.push({
        state: names[j], expression: names[j] + ' = ' + terms.join(' + ') + ' = ' + formatDecimal(total, DECIMALS_STEPS),
        value: round(total, 6), products: products
      });
    }
    return { period: period, prevPeriod: period - 1, steps: steps };
  }

  function calculateForecast(initial, matrix, periods, names) {
    var dists = [initial.slice()], steps = [], cur = initial.slice();
    for (var p = 1; p <= periods; p++) {
      steps.push(buildStepDetails(cur, matrix, names, p));
      cur = multiplyVectorByMatrix(cur, matrix);
      dists.push(cur.map(function (v) { return round(v, 6); }));
    }
    return { distributions: dists, steps: steps };
  }

  function generateChartInterpretation(dists, names) {
    if (dists.length < 2) return '';
    var last = dists.length - 1;
    var dom = getDominantState(dists[last], names);
    var maxLoss = { name: '', change: 0 };
    var maxGain = { name: '', change: 0 };
    names.forEach(function (name, i) {
      var c = dists[last][i] - dists[0][i];
      if (c < maxLoss.change) maxLoss = { name: name, change: c };
      if (c > maxGain.change) maxGain = { name: name, change: c };
    });
    var html = '<p class="small text-muted mb-0 mt-2">';
    html += 'En la gráfica se observa que <strong>' + escapeHtml(dom.name) + '</strong> mantiene la mayor participación al final del período ' + last;
    if (maxLoss.change < -0.0001) {
      html += ', mientras que <strong>' + escapeHtml(maxLoss.name) + '</strong> muestra la disminución más fuerte';
    }
    html += '.</p>';
    return html;
  }

  function generateAutomaticInterpretation(dists, steady, names, periods) {
    var init = dists[0], final_ = dists[dists.length - 1];
    var domInit = getDominantState(init, names);
    var weakInit = getWeakestState(init, names);
    var domFinal = getDominantState(final_, names);
    var maxG = { name: '', c: -Infinity }, maxL = { name: '', c: Infinity };

    names.forEach(function (name, i) {
      var c = final_[i] - init[i];
      if (c > maxG.c) maxG = { name: name, c: c };
      if (c < maxL.c) maxL = { name: name, c: c };
    });

    var html = '<p>Al inicio, <strong>' + escapeHtml(domInit.name) + '</strong> tiene la mayor participación con ' + formatPercent(domInit.value, 2);
    if (domInit.index !== weakInit.index) {
      html += ' y <strong>' + escapeHtml(weakInit.name) + '</strong> la menor con ' + formatPercent(weakInit.value, 2);
    }
    html += '.</p>';

    if (periods > 0) {
      html += '<p>Después de ' + periods + ' período' + (periods > 1 ? 's' : '') + ', <strong>' + escapeHtml(domFinal.name) + '</strong> domina con ' + formatPercent(domFinal.value, 2) + '.</p>';
      if (maxL.c < -0.0001) {
        html += '<p><strong>' + escapeHtml(maxL.name) + '</strong> baja de ' + formatPercent(init[names.indexOf(maxL.name)], 2) + ' a ' + formatPercent(final_[names.indexOf(maxL.name)], 2) + ', perdiendo ' + formatDecimal(Math.abs(maxL.c) * 100, 2) + ' puntos porcentuales.</p>';
      }
      if (maxG.c > 0.0001 && maxG.name !== maxL.name) {
        html += '<p><strong>' + escapeHtml(maxG.name) + '</strong> gana ' + formatDecimal(maxG.c * 100, 2) + ' puntos porcentuales en el período analizado.</p>';
      }
    }

    var steadyTxt = names.map(function (n, i) { return escapeHtml(n) + ' = ' + formatPercent(steady[i], 2); }).join(', ');
    html += '<p>El estado estable indica que, si estas probabilidades se mantienen, el sistema tenderá a estabilizarse en ' + steadyTxt + '.</p>';

    var sorted = steady.map(function (v, i) { return { name: names[i], value: v }; }).sort(function (a, b) { return b.value - a.value; });
    var top = sorted.filter(function (s) { return s.value >= sorted[0].value - 0.0001; });
    html += '<div class="alert alert-primary mb-0"><strong>Conclusión:</strong> ';
    if (top.length === 1) {
      html += 'A largo plazo, <strong>' + escapeHtml(top[0].name) + '</strong> es el estado más fuerte';
      if (sorted[sorted.length - 1].value < init[names.indexOf(sorted[sorted.length - 1].name)] - 0.0001) {
        html += ', mientras que <strong>' + escapeHtml(sorted[sorted.length - 1].name) + '</strong> pierde participación';
      }
      html += '.';
    } else {
      html += 'A largo plazo, ' + top.map(function (s) { return '<strong>' + escapeHtml(s.name) + '</strong>'; }).join(' y ') + ' son los estados más fuertes.';
    }
    html += '</div>';
    return html;
  }

  function showValidationMessages(id, msgs, type) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '';
    var bs = type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'info';
    msgs.forEach(function (m) {
      el.insertAdjacentHTML('beforeend', '<div class="alert alert-' + bs + ' py-2 mb-2 small">' + m + '</div>');
    });
  }

  function renderStatesAndVectorTable(n, names, vector) {
    var c = document.getElementById('states-vector-container');
    if (!c) return;
    var html = '<p class="small text-muted mb-2">Representa cómo está dividido el sistema al inicio.</p>';
    html += '<div class="table-responsive"><table class="table table-bordered table-sm align-middle mb-2">';
    html += '<thead class="table-light"><tr><th>Estado</th><th>Nombre del estado</th><th>Distribución inicial π(0)</th><th>Porcentaje</th></tr></thead><tbody>';
    for (var i = 0; i < n; i++) {
      var val = inputDisplayValue(vector && vector[i]);
      var pct = Number.isFinite(parseFloat(val)) ? formatPercent(parseFloat(val), 2) : '—';
      html += '<tr><td>Estado ' + (i + 1) + '</td>';
      html += '<td><input type="text" class="form-control form-control-sm state-name-input" id="state-name-' + i + '" value="' + escapeHtml(names[i] || '') + '" placeholder="Nombre del estado" maxlength="30"></td>';
      html += '<td><input type="text" class="form-control form-control-sm text-center calc-input init-input" id="init-' + i + '" value="' + val + '" placeholder="0.00" inputmode="decimal"></td>';
      html += '<td class="text-center text-muted" id="pct-' + i + '">' + pct + '</td></tr>';
    }
    html += '</tbody></table></div>';
    html += '<p class="small text-muted mb-2">Ingrese las participaciones en formato decimal. Ejemplo: 45% se escribe como 0.45.</p>';
    html += '<p class="small text-muted mb-2">La suma del vector inicial debe ser 1 porque representa el 100% del sistema analizado.</p>';
    html += '<div id="vector-sum-display"></div>';
    c.innerHTML = html;
    attachInputListeners();
    updateVectorSumDisplay();
  }

  function renderTransitionMatrixTable(n, names, matrix) {
    var c = document.getElementById('transition-matrix-container');
    if (!c) return;
    var html = '<p class="small text-muted mb-2">Indica las probabilidades de permanecer o cambiar de estado en cada período.</p>';
    html += '<p class="small text-muted mb-3">Cada fila representa todas las posibilidades que tiene un estado para el siguiente período. Por eso, cada fila debe sumar 1.</p>';
    html += '<div class="table-responsive"><table class="table table-bordered table-sm align-middle mb-2">';
    html += '<thead class="table-light"><tr><th>Desde \\ Hacia</th>';
    for (var j = 0; j < n; j++) html += '<th>' + escapeHtml(names[j]) + '</th>';
    html += '<th>Suma fila</th></tr></thead><tbody>';
    for (var i = 0; i < n; i++) {
      html += '<tr><td class="fw-semibold">Desde ' + escapeHtml(names[i]) + '</td>';
      for (j = 0; j < n; j++) {
        var cv = inputDisplayValue(matrix && matrix[i] && matrix[i][j]);
        html += '<td><input type="text" class="form-control form-control-sm text-center calc-input" id="trans-' + i + '-' + j + '" value="' + cv + '" placeholder="0.00" inputmode="decimal"></td>';
      }
      html += '<td class="text-center"><span class="badge" id="row-sum-' + i + '">0.0000</span></td></tr>';
    }
    html += '</tbody></table></div>';
    html += '<div id="matrix-row-alerts"></div>';
    html += '<p class="small text-muted mb-0">Ejemplo: si la fila &ldquo;Desde A&rdquo; suma 1, el 100% de A se distribuye entre todos los estados destino posibles.</p>';
    c.innerHTML = html;
    attachInputListeners();
    updateRowSumsDisplay(matrix);
  }

  function renderEditableTables(n, names, vector, matrix) {
    renderStatesAndVectorTable(n, names, vector);
    renderTransitionMatrixTable(n, names, matrix);
  }

  function updatePercentColumn() {
    var n = getStateCount();
    for (var i = 0; i < n; i++) {
      var pe = document.getElementById('pct-' + i);
      var ie = document.getElementById('init-' + i);
      if (pe && ie) pe.textContent = Number.isFinite(parseInputValue(ie.value)) ? formatPercent(parseInputValue(ie.value), 2) : '—';
    }
    updateVectorSumDisplay();
  }

  function updateVectorSumDisplay() {
    var c = document.getElementById('vector-sum-display');
    if (!c) return;
    var n = getStateCount(), vec = [], ok = true;
    for (var i = 0; i < n; i++) {
      var v = parseInputValue(document.getElementById('init-' + i).value);
      vec.push(v);
      if (!Number.isFinite(v)) ok = false;
    }
    if (!ok) { c.innerHTML = ''; return; }
    var val = validateInitialVector(vec);
    c.innerHTML = val.valid
      ? '<span class="badge bg-success">Suma correcta: ' + formatDecimal(val.sum, 4) + '</span>'
      : '<div class="alert alert-warning py-2 mb-0 small">' + val.message + '</div>';
  }

  function updateRowSumsDisplay(matrix) {
    if (!matrix) matrix = getInputData().matrix;
    var names = getInputData().stateNames;
    var alerts = [];
    var allRowsValid = true;
    var anyValue = false;

    matrix.forEach(function (row, i) {
      var rs = computeRowSum(row);
      var el = document.getElementById('row-sum-' + i);
      if (!el) return;

      if (row.some(Number.isFinite)) anyValue = true;

      el.textContent = formatDecimal(rs.sum, 4);

      var rowComplete = !rs.empty;
      var rowValid = rowComplete && Math.abs(rs.sum - 1) <= TOLERANCE;

      if (rowValid) {
        el.className = 'badge bg-success';
      } else if (!rowComplete && rs.sum === 0) {
        el.className = 'badge bg-secondary';
        allRowsValid = false;
      } else {
        el.className = 'badge bg-warning text-dark';
        allRowsValid = false;
        if (rowComplete && Math.abs(rs.sum - 1) > TOLERANCE) {
          alerts.push(explainValidationError('matrix-row', rs.sum, round(1 - rs.sum, 4), names[i]));
        }
      }
    });

    var ac = document.getElementById('matrix-row-alerts');
    if (ac) {
      if (alerts.length) {
        ac.innerHTML = alerts.map(function (a) {
          return '<div class="alert alert-warning py-2 mb-2 small">' + a + '</div>';
        }).join('');
      } else if (allRowsValid && anyValue) {
        ac.innerHTML = '<span class="badge bg-success">Todas las filas suman 1 correctamente</span>';
      } else if (anyValue) {
        ac.innerHTML = '<p class="small text-muted mb-0">Complete cada fila hasta que la suma sea 1.</p>';
      } else {
        ac.innerHTML = '';
      }
    }
    updateVectorSumDisplay();
  }

  function attachInputListeners() {
    document.querySelectorAll('.calc-input').forEach(function (inp) {
      inp.removeEventListener('input', onCalcInput);
      inp.addEventListener('input', onCalcInput);
    });
    document.querySelectorAll('.state-name-input').forEach(function (inp) {
      inp.removeEventListener('input', onNameInput);
      inp.addEventListener('input', onNameInput);
    });
    document.querySelectorAll('.init-input').forEach(function (inp) {
      inp.removeEventListener('input', updatePercentColumn);
      inp.addEventListener('input', updatePercentColumn);
    });
  }

  function onCalcInput() { updateRowSumsDisplay(getInputData().matrix); }

  function onNameInput() {
    var d = getInputData();
    var mat = [];
    for (var i = 0; i < d.n; i++) {
      mat.push([]);
      for (var j = 0; j < d.n; j++) {
        var te = document.getElementById('trans-' + i + '-' + j);
        mat[i].push(te ? te.value.trim() : '');
      }
    }
    renderTransitionMatrixTable(d.n, d.stateNames, mat);
  }

  function renderForecastTable(dists, names) {
    var c = document.getElementById('forecast-table-container');
    if (!c) return;
    var changes = calculateChanges(dists);
    var html = '<div class="table-responsive"><table class="table table-striped table-bordered table-sm align-middle mb-0">';
    html += '<thead class="table-light"><tr><th>Período</th>';
    names.forEach(function (n) { html += '<th>' + escapeHtml(n) + '</th><th>%</th>'; });
    html += '<th>Mayor participación</th><th>Cambio vs anterior</th></tr></thead><tbody>';
    dists.forEach(function (dist, p) {
      var dom = getDominantState(dist, names);
      html += '<tr><td class="fw-semibold">π(' + p + ')</td>';
      dist.forEach(function (v) {
        html += '<td>' + formatDecimal(v, DECIMALS_DISPLAY) + '</td><td>' + formatPercent(v, 2) + '</td>';
      });
      html += '<td><span class="badge bg-primary">' + escapeHtml(dom.name) + '</span></td><td class="small">';
      if (p === 0) html += '—';
      else {
        html += names.map(function (nm, i) {
          var ch = changes[p - 1][i];
          if (Math.abs(ch) < 0.0001) return escapeHtml(nm) + ': ↔';
          return escapeHtml(nm) + ': ' + (ch > 0 ? '+' : '−') + formatDecimal(Math.abs(ch) * 100, 2) + ' pp';
        }).join('<br>');
      }
      html += '</td></tr>';
    });
    html += '</tbody></table></div>';
    c.innerHTML = html;
  }

  function renderStepByStep(steps) {
    var c = document.getElementById('steps-container');
    if (!c || !steps.length) return;
    var html = '<div class="accordion" id="stepsAccordion">';
    steps.forEach(function (pd, idx) {
      var open = idx === 0 ? ' show' : '';
      html += '<div class="accordion-item border-0 mb-2 shadow-sm">';
      html += '<h2 class="accordion-header"><button class="accordion-button' + (idx ? ' collapsed' : '') + '" type="button" data-bs-toggle="collapse" data-bs-target="#step-period-' + pd.period + '">Período ' + pd.period + ' — π(' + pd.period + ')</button></h2>';
      html += '<div id="step-period-' + pd.period + '" class="accordion-collapse collapse' + open + '" data-bs-parent="#stepsAccordion"><div class="accordion-body p-0">';
      html += '<div class="table-responsive"><table class="table table-sm mb-0 align-middle">';
      html += '<thead class="table-light"><tr><th>Estado</th><th>Fórmula</th><th>Resultado</th><th>Interpretación</th><th></th></tr></thead><tbody>';
      pd.steps.forEach(function (st, si) {
        var cid = 'breakdown-' + pd.period + '-' + si;
        html += '<tr><td class="fw-semibold">' + escapeHtml(st.state) + '</td>';
        html += '<td><code class="small">' + st.expression.split(' = ')[0] + ' = …</code></td>';
        html += '<td><strong class="text-success">' + formatDecimal(st.value, DECIMALS_STEPS) + '</strong></td>';
        html += '<td class="small text-muted">' + escapeHtml(st.state) + ' alcanza ' + formatPercent(st.value, 2) + ' en π(' + pd.period + ')</td>';
        html += '<td><button class="btn btn-sm btn-outline-secondary" type="button" data-bs-toggle="collapse" data-bs-target="#' + cid + '">Ver desglose</button></td></tr>';
        html += '<tr class="collapse" id="' + cid + '"><td colspan="5" class="bg-light small py-2">';
        st.products.forEach(function (p) {
          html += formatDecimal(p.vectorVal, 4) + ' × ' + formatDecimal(p.matrixVal, 4) + ' = ' + formatDecimal(p.product, 4) + '<br>';
        });
        html += '<strong>Suma = ' + formatDecimal(st.value, DECIMALS_STEPS) + '</strong></td></tr>';
      });
      html += '</tbody></table></div></div></div></div>';
    });
    html += '</div>';
    c.innerHTML = html;
  }

  function renderSteadyState(steady, names, init) {
    var c = document.getElementById('steady-state-container');
    if (!c) return;
    var dom = getDominantState(steady, names);
    var html = '<p class="small text-muted mb-3">El estado estable representa la distribución a la que tiende el sistema después de muchos períodos, si las probabilidades se mantienen constantes.</p>';
    html += '<div class="row g-2 mb-3">';
    names.forEach(function (nm, i) {
      var ch = init ? round(steady[i] - init[i], 4) : 0;
      html += '<div class="col-md-4"><div class="card border-0 bg-light text-center py-3">';
      html += '<div class="small text-muted">' + escapeHtml(nm) + '</div>';
      html += '<div class="fw-bold text-primary fs-4">' + formatDecimal(steady[i], 4) + '</div>';
      html += '<div class="small text-success">' + formatPercent(steady[i], 2) + '</div>';
      if (init && Math.abs(ch) > 0.0001) {
        html += '<div class="small text-muted">vs inicio: ' + (ch > 0 ? '+' : '−') + formatDecimal(Math.abs(ch) * 100, 2) + ' pp</div>';
      }
      html += '</div></div>';
    });
    html += '</div><p class="small mb-0">A largo plazo, el estado dominante es <strong>' + escapeHtml(dom.name) + '</strong> con ' + formatPercent(dom.value, 2) + '.</p>';
    c.innerHTML = html;
  }

  function renderChart(dists, names) {
    var canvas = document.getElementById('evolution-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    if (evolutionChart) evolutionChart.destroy();
    evolutionChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: dists.map(function (_, i) { return 'π(' + i + ')'; }),
        datasets: names.map(function (nm, i) {
          return {
            label: nm,
            data: dists.map(function (d) { return round(d[i], 6); }),
            borderColor: CHART_COLORS[i % CHART_COLORS.length],
            backgroundColor: CHART_COLORS[i % CHART_COLORS.length] + '22',
            borderWidth: 2, tension: 0.3, pointRadius: 4
          };
        })
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
          tooltip: { callbacks: { label: function (ctx) { return ctx.dataset.label + ': ' + (ctx.parsed.y * 100).toFixed(2) + '%'; } } }
        },
        scales: {
          y: { beginAtZero: true, max: 1, ticks: { callback: function (v) { return (v * 100) + '%'; } } }
        }
      }
    });
    var before = document.getElementById('chart-before-text');
    if (before) before.textContent = 'La gráfica muestra cómo cambia la participación de cada estado con el paso de los períodos.';
    var after = document.getElementById('chart-interpretation-container');
    if (after) after.innerHTML = generateChartInterpretation(dists, names);
  }

  function renderInterpretation(dists, steady, names, periods) {
    var c = document.getElementById('auto-interpretation-container');
    if (c) c.innerHTML = generateAutomaticInterpretation(dists, steady, names, periods);
  }

  function renderValidationBlock(dists, steady, isEx) {
    var c = document.getElementById('validation-container');
    if (!c) return;
    if (!isEx) { c.innerHTML = ''; return; }
    var ok = arraysMatch(dists[1], EXAMPLE.expected.pi1, 0.0001) &&
      arraysMatch(dists[2], EXAMPLE.expected.pi2, 0.0001) &&
      arraysMatch(steady, EXAMPLE.expected.steady, 0.001);
    c.innerHTML = ok
      ? '<div class="alert alert-success py-2 mb-0 small"><i class="bi bi-check-circle me-1"></i> Validación correcta: resultados coinciden con el ejemplo de supermercados.</div>'
      : '<div class="alert alert-warning py-2 mb-0 small">Los resultados difieren del ejemplo base.</div>';
  }

  function renderEmptyTables() {
    var n = getStateCount(), empty = new Array(n).fill(''), mat = [];
    for (var i = 0; i < n; i++) mat.push(new Array(n).fill(''));
    renderEditableTables(n, empty, empty, mat);
  }

  function hideResults() {
    var r = document.getElementById('calc-results');
    if (r) r.classList.add('d-none');
    if (evolutionChart) { evolutionChart.destroy(); evolutionChart = null; }
  }

  function loadExample() {
    document.getElementById('num-states').value = 3;
    document.getElementById('num-periods').value = EXAMPLE.periods;
    renderEditableTables(3, EXAMPLE.stateNames, EXAMPLE.initialVector, EXAMPLE.transitionMatrix);
    document.getElementById('calc-alerts').innerHTML = '';
    runCalculation();
  }

  function clearInputs() {
    document.getElementById('calc-alerts').innerHTML = '';
    renderEmptyTables();
    hideResults();
  }

  function runCalculation() {
    var d = getInputData();
    document.getElementById('calc-alerts').innerHTML = '';
    var errs = validateNumericInputs(d.initialVector, d.matrix);
    if (errs.length) { showValidationMessages('calc-alerts', errs, 'error'); return; }
    var vv = validateInitialVector(d.initialVector);
    var mv = validateTransitionMatrix(d.matrix, d.stateNames);
    if (!vv.valid || !mv.valid) {
      showValidationMessages('calc-alerts', [vv.message].concat(mv.messages), 'error');
      return;
    }
    var fc = calculateForecast(d.initialVector, d.matrix, d.numPeriods, d.stateNames);
    lastDistributions = fc.distributions;
    lastMatrix = d.matrix;
    lastStateNames = d.stateNames;
    cachedSteps = fc.steps;
    var steady = calculateSteadyState(d.matrix);
    var isEx = d.n === 3 && arraysMatch(d.initialVector, EXAMPLE.initialVector, 0.0001) &&
      d.matrix.every(function (row, i) { return arraysMatch(row, EXAMPLE.transitionMatrix[i], 0.0001); });

    document.getElementById('calc-results').classList.remove('d-none');
    renderForecastTable(fc.distributions, d.stateNames);
    renderChart(fc.distributions, d.stateNames);
    renderStepByStep(fc.steps);
    renderSteadyState(steady, d.stateNames, d.initialVector);
    renderInterpretation(fc.distributions, steady, d.stateNames, d.numPeriods);
    renderValidationBlock(fc.distributions, steady, isEx);

    document.getElementById('calc-results').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (typeof window.initPortfolioTooltips === 'function') window.initPortfolioTooltips();
  }

  function changeStateCount() {
    var n = getStateCount();
    var names = [], vector = [], mat = [];
    for (var i = 0; i < n; i++) {
      var ne = document.getElementById('state-name-' + i);
      var ie = document.getElementById('init-' + i);
      names.push(ne ? ne.value.trim() : '');
      vector.push(ie ? (Number.isFinite(parseInputValue(ie.value)) ? ie.value.trim() : '') : '');
      mat.push([]);
      for (var j = 0; j < n; j++) {
        var te = document.getElementById('trans-' + i + '-' + j);
        mat[i].push(te && Number.isFinite(parseInputValue(te.value)) ? te.value.trim() : '');
      }
    }
    renderEditableTables(n, names, vector, mat);
  }

  function scrollToInterpretation() {
    var el = document.getElementById('auto-interpretation-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  function initCalculator() {
    var calcBtn = document.getElementById('btn-calculate');
    var loadBtn = document.getElementById('btn-load-example');
    var clearBtn = document.getElementById('btn-clear');
    var numStates = document.getElementById('num-states');
    var explainBtn = document.getElementById('btn-explain');
    if (calcBtn) calcBtn.addEventListener('click', runCalculation);
    if (loadBtn) loadBtn.addEventListener('click', loadExample);
    if (clearBtn) clearBtn.addEventListener('click', clearInputs);
    if (numStates) numStates.addEventListener('change', changeStateCount);
    if (explainBtn) explainBtn.addEventListener('click', scrollToInterpretation);
    if (document.getElementById('states-vector-container')) {
      renderEmptyTables();
      hideResults();
    }
    var tab = document.getElementById('tab-calculadora');
    if (tab) tab.addEventListener('shown.bs.tab', function () { if (evolutionChart) evolutionChart.resize(); });
  }

  window.MarkovCalculator = {
    getInputData: getInputData,
    loadExample: loadExample,
    clearInputs: clearInputs,
    validateInitialVector: validateInitialVector,
    validateTransitionMatrix: validateTransitionMatrix,
    calculateForecast: calculateForecast,
    multiplyVectorByMatrix: multiplyVectorByMatrix,
    calculateSteadyState: calculateSteadyState,
    runCalculation: runCalculation,
    EXAMPLE: EXAMPLE
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCalculator);
  } else {
    initCalculator();
  }
})();
