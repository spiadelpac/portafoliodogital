/**
 * transport.js — Calculadora de modelos de transporte y asignación
 */

(function () {
  'use strict';

  var TOLERANCE = 0.001;

  var EXAMPLE = {
    origins: ['Moín', 'Cieneguita', 'Liverpool'],
    destinations: ['Limón Centro', 'Siquirres', 'Guápiles', 'Talamanca'],
    supply: [120, 100, 80],
    demand: [70, 90, 80, 60],
    profit: [
      [16, 11, 8, 5],
      [15, 12, 9, 6],
      [14, 13, 10, 7]
    ],
    trucks: ['Camión 1', 'Camión 2', 'Camión 3', 'Camión 4'],
    routes: ['Limón Centro', 'Siquirres', 'Guápiles', 'Talamanca'],
    performance: [
      [90, 75, 70, 60],
      [80, 88, 82, 74],
      [70, 78, 92, 85],
      [75, 80, 86, 95]
    ]
  };

  function round(v, d) { return Math.round(v * Math.pow(10, d)) / Math.pow(10, d); }

  function parseInputValue(str) {
    if (str == null) return NaN;
    var t = String(str).trim().replace(',', '.');
    return t === '' ? NaN : parseFloat(t);
  }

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

  function profitToCost(profit) {
    var maxP = -Infinity;
    profit.forEach(function (row) {
      row.forEach(function (v) { if (Number.isFinite(v) && v > maxP) maxP = v; });
    });
    return profit.map(function (row) {
      return row.map(function (v) { return Number.isFinite(v) ? maxP - v : NaN; });
    });
  }

  function sum(arr) { return arr.reduce(function (s, x) { return s + x; }, 0); }

  /** Método de Vogel (minimización) */
  function vogelMethod(cost, supplyIn, demandIn) {
    var m = cost.length, n = cost[0].length;
    var s = supplyIn.slice(), d = demandIn.slice();
    var alloc = [];
    var steps = [];
    for (var i = 0; i < m; i++) alloc.push(new Array(n).fill(0));

    function activeRows() {
      var r = [];
      for (var i = 0; i < m; i++) if (s[i] > TOLERANCE) r.push(i);
      return r;
    }
    function activeCols() {
      var c = [];
      for (var j = 0; j < n; j++) if (d[j] > TOLERANCE) c.push(j);
      return c;
    }

    while (activeRows().length && activeCols().length) {
      var rows = activeRows(), cols = activeCols();
      var bestPen = -1, pickType = '', pickIdx = -1;

      rows.forEach(function (i) {
        var vals = cols.map(function (j) { return cost[i][j]; }).sort(function (a, b) { return a - b; });
        var pen = vals.length >= 2 ? vals[1] - vals[0] : vals[0];
        if (pen > bestPen || (pen === bestPen && pickType !== 'row')) {
          bestPen = pen; pickType = 'row'; pickIdx = i;
        }
      });

      cols.forEach(function (j) {
        var vals = rows.map(function (i) { return cost[i][j]; }).sort(function (a, b) { return a - b; });
        var pen = vals.length >= 2 ? vals[1] - vals[0] : vals[0];
        if (pen > bestPen) {
          bestPen = pen; pickType = 'col'; pickIdx = j;
        }
      });

      var ri = -1, cj = -1, minC = Infinity;
      if (pickType === 'row') {
        ri = pickIdx;
        cols.forEach(function (j) {
          if (cost[ri][j] < minC) { minC = cost[ri][j]; cj = j; }
        });
      } else {
        cj = pickIdx;
        rows.forEach(function (i) {
          if (cost[i][cj] < minC) { minC = cost[i][cj]; ri = i; }
        });
      }

      var qty = Math.min(s[ri], d[cj]);
      alloc[ri][cj] += qty;
      s[ri] -= qty;
      d[cj] -= qty;
      steps.push({
        row: ri, col: cj, qty: qty,
        remainingSupply: s[ri], remainingDemand: d[cj],
        pickType: pickType, pickIdx: pickIdx, bestPen: bestPen,
        rowPenalties: rows.map(function (i) {
          var vals = cols.map(function (j) { return cost[i][j]; }).sort(function (a, b) { return a - b; });
          return { index: i, penalty: vals.length >= 2 ? vals[1] - vals[0] : vals[0] };
        }),
        colPenalties: cols.map(function (j) {
          var vals = rows.map(function (i) { return cost[i][j]; }).sort(function (a, b) { return a - b; });
          return { index: j, penalty: vals.length >= 2 ? vals[1] - vals[0] : vals[0] };
        }),
        minCost: minC, supplyBefore: s[ri] + qty, demandBefore: d[cj] + qty
      });
    }

    return { allocation: alloc, steps: steps };
  }

  function totalProfit(profit, alloc) {
    var total = 0;
    for (var i = 0; i < alloc.length; i++) {
      for (var j = 0; j < alloc[i].length; j++) {
        total += profit[i][j] * alloc[i][j];
      }
    }
    return round(total, 2);
  }

  /** Asignación: reducción por filas/columnas + asignación por ceros */
  function assignHungarianSimple(perf) {
    return solveAssignmentProblem(perf).greedyResult;
  }

  function matrixMax(perf) {
    var maxV = -Infinity;
    perf.forEach(function (row) {
      row.forEach(function (v) {
        if (Number.isFinite(v) && v > maxV) maxV = v;
      });
    });
    return maxV;
  }

  function bruteForceMaxAssignment(perf) {
    var n = perf.length;
    var indices = [];
    for (var i = 0; i < n; i++) indices.push(i);
    var bestAssign = null, bestSum = -Infinity;

    function permute(arr, l) {
      if (l === n) {
        var sum = 0;
        for (var i = 0; i < n; i++) sum += perf[i][arr[i]];
        if (sum > bestSum) {
          bestSum = sum;
          bestAssign = arr.slice();
        }
        return;
      }
      for (var k = l; k < n; k++) {
        var tmp = arr[l]; arr[l] = arr[k]; arr[k] = tmp;
        permute(arr, l + 1);
        tmp = arr[l]; arr[l] = arr[k]; arr[k] = tmp;
      }
    }
    permute(indices, 0);
    return { assignment: bestAssign, total: round(bestSum, 2) };
  }

  function greedyZeroAssignment(reduced) {
    var n = reduced.length;
    var assignment = new Array(n).fill(-1);
    var usedCol = new Array(n).fill(false);
    var picks = [];
    var complete = true;
    for (var i = 0; i < n; i++) {
      var found = false;
      for (var j = 0; j < n; j++) {
        if (Math.abs(reduced[i][j]) <= TOLERANCE && !usedCol[j]) {
          assignment[i] = j;
          usedCol[j] = true;
          picks.push({ row: i, col: j });
          found = true;
          break;
        }
      }
      if (!found) complete = false;
    }
    return { assignment: assignment, picks: picks, complete: complete };
  }

  function solveAssignmentProblem(perf) {
    var n = perf.length;
    var maxV = matrixMax(perf);
    var cost = perf.map(function (row) {
      return row.map(function (v) { return round(maxV - v, 4); });
    });
    var rowMins = cost.map(function (row) { return Math.min.apply(null, row); });
    var afterRows = cost.map(function (row, i) {
      return row.map(function (v) { return round(v - rowMins[i], 4); });
    });
    var colMins = [];
    for (var j = 0; j < n; j++) {
      var col = afterRows.map(function (row) { return row[j]; });
      colMins.push(Math.min.apply(null, col));
    }
    var reduced = afterRows.map(function (row) {
      return row.map(function (v, j) { return round(v - colMins[j], 4); });
    });
    var greedy = greedyZeroAssignment(reduced);
    var optimal = bruteForceMaxAssignment(perf);
    var finalAssign = greedy.complete ? greedy.assignment : optimal.assignment;
    return {
      maxV: maxV,
      cost: cost,
      rowMins: rowMins,
      afterRows: afterRows,
      colMins: colMins,
      reduced: reduced,
      greedyResult: { assignment: greedy.assignment, reduced: reduced, maxPerf: maxV },
      greedyPicks: greedy.picks,
      greedyComplete: greedy.complete,
      optimal: optimal,
      finalAssignment: finalAssign,
      totalPerf: optimal.total
    };
  }

  function renderNumMatrixTable(rowLabels, colLabels, matrix, opts) {
    opts = opts || {};
    var html = '<div class="table-responsive"><table class="table table-bordered table-sm mb-0 calc-matrix-table"><thead class="table-light"><tr><th>Desde \\ Hacia</th>';
    colLabels.forEach(function (lbl) { html += '<th>' + escapeHtml(lbl) + '</th>'; });
    html += '</tr></thead><tbody>';
    for (var i = 0; i < matrix.length; i++) {
      html += '<tr><th scope="row" class="fw-semibold table-light">' + escapeHtml(rowLabels[i]) + '</th>';
      for (var j = 0; j < matrix[i].length; j++) {
        var val = matrix[i][j];
        var cls = 'text-center';
        if (opts.highlightZeros && Math.abs(val) <= TOLERANCE) cls += ' table-warning fw-semibold';
        if (opts.highlightCell && opts.highlightCell.row === i && opts.highlightCell.col === j) cls += ' table-success fw-semibold';
        if (opts.highlightAssign && opts.highlightAssign[i] === j) cls += ' table-success fw-semibold';
        html += '<td class="' + cls + '">' + (Number.isFinite(val) ? val : '—') + '</td>';
      }
      html += '</tr>';
    }
    html += '</tbody></table></div>';
    return html;
  }

  function renderProcedureStep(num, title, body) {
    return '<div class="calc-procedure-step mb-3">' +
      '<div class="d-flex align-items-start gap-2 mb-2">' +
      '<span class="calc-step-num rounded-circle bg-primary text-white fw-semibold flex-shrink-0">' + num + '</span>' +
      '<h4 class="h6 fw-semibold mb-0">' + title + '</h4></div>' +
      '<div class="ps-5">' + body + '</div></div>';
  }

  function renderTransportProcedure(d, profit, cost, result, profitTotal) {
    var maxP = matrixMax(d.profit);
    var html = '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">' +
      '<i class="bi bi-list-ol me-1"></i>Procedimiento paso a paso</div><div class="card-body">';

    html += renderProcedureStep(1, 'Verificar balance',
      '<p class="small mb-2">Oferta total = <strong>' + sum(d.supply) + '</strong> · Demanda total = <strong>' + sum(d.demand) + '</strong>.</p>' +
      '<span class="badge bg-success">Modelo balanceado — se puede resolver.</span>');

    html += renderProcedureStep(2, 'Convertir ganancias a costos de oportunidad',
      '<p class="small mb-2">Como el objetivo es <strong>maximizar ganancia</strong>, usamos la mayor ganancia del problema como referencia:</p>' +
      '<div class="formula-box text-center py-2 mb-2 small"><strong>Costo = ' + maxP + ' − ganancia</strong></div>' +
      '<p class="small mb-2 text-muted">Minimizar costo equivale a maximizar ganancia. Ejemplo: ' +
      escapeHtml(d.origins[0]) + ' → ' + escapeHtml(d.destinations[0]) + ': costo = ' + maxP + ' − ' + d.profit[0][0] + ' = <strong>' + cost[0][0] + '</strong>.</p>' +
      renderNumMatrixTable(d.origins, d.destinations, cost));

    html += renderProcedureStep(3, 'Aplicar método de Vogel',
      '<p class="small mb-3">En cada iteración: (1) calcular penalizaciones por fila y columna, (2) elegir la fila o columna con mayor penalización, (3) asignar en la celda de menor costo, (4) cantidad = min(oferta restante, demanda restante).</p>');

    result.steps.forEach(function (st, idx) {
      var pickLabel = st.pickType === 'row'
        ? 'Fila «' + d.origins[st.pickIdx] + '» (penalización ' + st.bestPen + ')'
        : 'Columna «' + d.destinations[st.pickIdx] + '» (penalización ' + st.bestPen + ')';
      var penRows = st.rowPenalties.map(function (p) {
        return d.origins[p.index] + ': ' + p.penalty;
      }).join(' · ');
      var penCols = st.colPenalties.map(function (p) {
        return d.destinations[p.index] + ': ' + p.penalty;
      }).join(' · ');
      html += '<div class="calc-box calc-box--compact mb-3 ms-5">' +
        '<p class="small fw-semibold mb-1">Iteración ' + (idx + 1) + ' — Asignar en «' + escapeHtml(d.origins[st.row]) + ' → ' + escapeHtml(d.destinations[st.col]) + '»</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li>Penalizaciones fila: ' + escapeHtml(penRows) + '</li>' +
        '<li>Penalizaciones columna: ' + escapeHtml(penCols) + '</li>' +
        '<li>Se elige <strong>' + escapeHtml(pickLabel) + '</strong></li>' +
        '<li>Celda de menor costo: costo = <strong>' + st.minCost + '</strong></li>' +
        '<li>min(' + st.supplyBefore + ', ' + st.demandBefore + ') = <strong>' + st.qty + '</strong></li>' +
        '</ul></div>';
    });

    var step4Body = '<p class="small mb-2">Multiplica cada asignación por su ganancia unitaria y suma:</p><ul class="small mb-0">';
    for (var i = 0; i < d.m; i++) {
      for (var j = 0; j < d.n; j++) {
        if (result.allocation[i][j] > TOLERANCE) {
          step4Body += '<li>' + escapeHtml(d.origins[i]) + ' → ' + escapeHtml(d.destinations[j]) + ': ' +
            d.profit[i][j] + ' × ' + result.allocation[i][j] + ' = <strong>' + round(d.profit[i][j] * result.allocation[i][j], 2) + '</strong></li>';
        }
      }
    }
    step4Body += '</ul><div class="alert alert-success py-2 mt-2 mb-0 small"><strong>Ganancia total = ' + profitTotal + ' miles de colones</strong></div>';
    html += renderProcedureStep(4, 'Calcular ganancia total', step4Body);

    html += '</div></div>';
    return html;
  }

  function renderAssignmentProcedure(agents, tasks, perf, sol) {
    var html = '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">' +
      '<i class="bi bi-list-ol me-1"></i>Procedimiento paso a paso</div><div class="card-body">';

    html += renderProcedureStep(1, 'Leer la matriz de rendimiento',
      '<p class="small mb-2">Cada celda indica qué tan bueno es asignar el recurso de la fila a la tarea de la columna (a mayor número, mejor).</p>' +
      renderNumMatrixTable(agents, tasks, perf));

    html += renderProcedureStep(2, 'Identificar el máximo global',
      '<p class="small mb-2">El valor más alto de toda la matriz es <strong>' + sol.maxV + '</strong>. Se usará para convertir maximización en minimización.</p>');

    html += renderProcedureStep(3, 'Construir matriz de costos',
      '<p class="small mb-2">Fórmula: <strong>costo = ' + sol.maxV + ' − rendimiento</strong>. A mayor rendimiento, menor costo.</p>' +
      renderNumMatrixTable(agents, tasks, sol.cost));

    var step4Body = '<p class="small mb-2">Restar el mínimo de cada fila (aparece al menos un cero por fila):</p><ul class="small mb-2">';
    sol.rowMins.forEach(function (m, i) {
      step4Body += '<li>«' + escapeHtml(agents[i]) + '»: mínimo = <strong>' + m + '</strong></li>';
    });
    step4Body += '</ul>' + renderNumMatrixTable(agents, tasks, sol.afterRows, { highlightZeros: true });
    html += renderProcedureStep(4, 'Reducción por filas', step4Body);

    var step5Body = '<p class="small mb-2">Restar el mínimo de cada columna sobre la matriz ya reducida:</p><ul class="small mb-2">';
    sol.colMins.forEach(function (m, j) {
      step5Body += '<li>«' + escapeHtml(tasks[j]) + '»: mínimo = <strong>' + m + '</strong></li>';
    });
    step5Body += '</ul>' + renderNumMatrixTable(agents, tasks, sol.reduced, { highlightZeros: true });
    html += renderProcedureStep(5, 'Reducción por columnas', step5Body);

    var step6Body = '<p class="small mb-2">Busca una asignación donde cada fila y cada columna tenga exactamente un cero seleccionado (sin repetir fila ni columna).</p>';
    if (sol.greedyComplete) {
      step6Body += '<ul class="small mb-2">';
      sol.greedyPicks.forEach(function (p) {
        step6Body += '<li><strong>' + escapeHtml(agents[p.row]) + '</strong> → <strong>' + escapeHtml(tasks[p.col]) + '</strong> (rendimiento ' + perf[p.row][p.col] + ')</li>';
      });
      step6Body += '</ul>';
    } else {
      step6Body += '<div class="alert alert-info py-2 small mb-2">La asignación directa por ceros no cubrió todas las filas. Se verificó la solución óptima comparando todas las permutaciones posibles.</div>';
    }
    step6Body += renderNumMatrixTable(agents, tasks, sol.reduced, {
      highlightZeros: true,
      highlightAssign: sol.finalAssignment
    });
    html += renderProcedureStep(6, 'Asignar en las celdas con costo cero', step6Body);

    var step7Body = '<ul class="small mb-2">';
    for (var i = 0; i < sol.finalAssignment.length; i++) {
      var col = sol.finalAssignment[i];
      step7Body += '<li><strong>' + escapeHtml(agents[i]) + '</strong> → <strong>' + escapeHtml(tasks[col]) + '</strong> (rendimiento ' + perf[i][col] + ')</li>';
    }
    step7Body += '</ul><div class="alert alert-success py-2 mb-0 small"><strong>Rendimiento total = ' + sol.totalPerf + '</strong></div>';
    html += renderProcedureStep(7, 'Resultado óptimo', step7Body);

    html += '</div></div>';
    return html;
  }

  function originLabel(i, name) {
    var t = name != null ? String(name).trim() : '';
    return t || ('Origen ' + (i + 1));
  }

  function destLabel(j, name) {
    var t = name != null ? String(name).trim() : '';
    return t || ('Destino ' + (j + 1));
  }

  function getTransportInput() {
    var m = parseInt(document.getElementById('trans-num-origins').value, 10) || 3;
    var n = parseInt(document.getElementById('trans-num-dests').value, 10) || 4;
    m = Math.max(2, Math.min(6, m));
    n = Math.max(2, Math.min(6, n));
    var origins = [], destinations = [], supply = [], demand = [], profit = [];
    var i, j;
    for (i = 0; i < m; i++) {
      var ne = document.getElementById('origin-name-' + i);
      var se = document.getElementById('supply-' + i);
      origins.push(ne && ne.value.trim() ? ne.value.trim() : ('Origen ' + (i + 1)));
      supply.push(parseInputValue(se ? se.value : ''));
    }
    for (j = 0; j < n; j++) {
      var de = document.getElementById('dest-name-' + j);
      var dme = document.getElementById('demand-' + j);
      destinations.push(de && de.value.trim() ? de.value.trim() : ('Destino ' + (j + 1)));
      demand.push(parseInputValue(dme ? dme.value : ''));
    }
    for (i = 0; i < m; i++) {
      profit.push([]);
      for (j = 0; j < n; j++) {
        var pe = document.getElementById('profit-' + i + '-' + j);
        profit[i].push(parseInputValue(pe ? pe.value : ''));
      }
    }
    return { m: m, n: n, origins: origins, destinations: destinations, supply: supply, demand: demand, profit: profit };
  }

  function syncProfitMatrixLabels() {
    var m = parseInt(document.getElementById('trans-num-origins').value, 10) || 3;
    var n = parseInt(document.getElementById('trans-num-dests').value, 10) || 4;
    var i, j;
    for (i = 0; i < m; i++) {
      var ne = document.getElementById('origin-name-' + i);
      var lbl = document.getElementById('profit-origin-label-' + i);
      if (lbl) lbl.textContent = originLabel(i, ne ? ne.value : '');
    }
    for (j = 0; j < n; j++) {
      var de = document.getElementById('dest-name-' + j);
      var th = document.getElementById('profit-col-label-' + j);
      if (th) th.textContent = destLabel(j, de ? de.value : '');
    }
  }

  function renderTransportTables(data) {
    var oc = document.getElementById('transport-data-container');
    if (!oc) return;
    var m = data.m, n = data.n;
    var i, j;
    var html = '<div class="row g-3 mb-3">';
    html += '<div class="col-md-6"><label class="form-label small fw-semibold">Orígenes (oferta)</label>';
    html += '<table class="table table-bordered table-sm"><thead class="table-light"><tr><th>Origen</th><th>Oferta</th></tr></thead><tbody>';
    for (i = 0; i < m; i++) {
      html += '<tr><td><input type="text" class="form-control form-control-sm" id="origin-name-' + i + '" value="' + escapeHtml(data.origins[i] || '') + '" placeholder="Nombre"></td>';
      html += '<td><input type="text" class="form-control form-control-sm text-center calc-input" id="supply-' + i + '" value="' + inputDisplayValue(data.supply[i]) + '" placeholder="0"></td></tr>';
    }
    html += '</tbody></table></div>';
    html += '<div class="col-md-6"><label class="form-label small fw-semibold">Destinos (demanda)</label>';
    html += '<table class="table table-bordered table-sm"><thead class="table-light"><tr><th>Destino</th><th>Demanda</th></tr></thead><tbody>';
    for (j = 0; j < n; j++) {
      html += '<tr><td><input type="text" class="form-control form-control-sm" id="dest-name-' + j + '" value="' + escapeHtml(data.destinations[j] || '') + '" placeholder="Nombre"></td>';
      html += '<td><input type="text" class="form-control form-control-sm text-center calc-input" id="demand-' + j + '" value="' + inputDisplayValue(data.demand[j]) + '" placeholder="0"></td></tr>';
    }
    html += '</tbody></table></div></div>';

    html += '<p class="small fw-semibold mb-1">Ganancia por unidad (miles ₡)</p>';
    html += '<div class="table-responsive"><table class="table table-bordered table-sm" id="profit-matrix-table"><thead class="table-light"><tr><th>Desde \\ Hacia</th>';
    for (j = 0; j < n; j++) {
      html += '<th id="profit-col-label-' + j + '">' + escapeHtml(destLabel(j, data.destinations[j])) + '</th>';
    }
    html += '</tr></thead><tbody>';
    for (i = 0; i < m; i++) {
      html += '<tr><th scope="row" id="profit-origin-label-' + i + '" class="fw-semibold table-light">' + escapeHtml(originLabel(i, data.origins[i])) + '</th>';
      for (j = 0; j < n; j++) {
        var v = data.profit[i] && data.profit[i][j];
        html += '<td><input type="text" class="form-control form-control-sm text-center calc-input" id="profit-' + i + '-' + j + '" value="' + inputDisplayValue(v) + '" placeholder="0.00"></td>';
      }
      html += '</tr>';
    }
    html += '</tbody></table></div>';
    html += '<div id="transport-balance-display" class="small"></div>';
    oc.innerHTML = html;
    attachTransportListeners();
    syncProfitMatrixLabels();
    updateBalanceDisplay();
  }

  function updateBalanceDisplay() {
    var el = document.getElementById('transport-balance-display');
    if (!el) return;
    var d = getTransportInput();
    var sOk = d.supply.every(Number.isFinite);
    var dOk = d.demand.every(Number.isFinite);
    if (!sOk || !dOk) { el.innerHTML = ''; return; }
    var ts = sum(d.supply), td = sum(d.demand);
    if (Math.abs(ts - td) <= TOLERANCE) {
      el.innerHTML = '<span class="badge bg-success mt-2">Modelo balanceado: oferta = demanda = ' + ts + '</span>';
    } else {
      el.innerHTML = '<span class="badge bg-warning text-dark mt-2">Desbalanceado: oferta ' + ts + ' vs demanda ' + td + '</span>';
    }
  }

  function attachTransportListeners() {
    var container = document.getElementById('transport-data-container');
    if (!container) return;
    container.querySelectorAll('.calc-input, input[type=text]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        if (inp.id.indexOf('origin-name-') === 0 || inp.id.indexOf('dest-name-') === 0) {
          syncProfitMatrixLabels();
        }
        updateBalanceDisplay();
      });
    });
  }

  function renderResults(d, cost, result, profitTotal) {
    var rc = document.getElementById('transport-results-container');
    if (!rc) return;
    var html = renderTransportProcedure(d, d.profit, cost, result, profitTotal);

    html += '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">Matriz de costo de oportunidad</div><div class="card-body p-0">';
    html += renderNumMatrixTable(d.origins, d.destinations, cost).replace('table-responsive', 'table-responsive p-0');
    html += '</div></div>';

    html += '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">Solución inicial (Vogel)</div><div class="card-body p-0">';
    html += '<div class="table-responsive"><table class="table table-bordered table-sm mb-0"><thead class="table-light"><tr><th>Desde \\ Hacia</th>';
    d.destinations.forEach(function (name) { html += '<th>' + escapeHtml(name) + '</th>'; });
    html += '<th>Oferta</th></tr></thead><tbody>';
    for (var i = 0; i < d.m; i++) {
      html += '<tr><td class="fw-semibold">' + escapeHtml(d.origins[i]) + '</td>';
      for (var j = 0; j < d.n; j++) {
        var val = result.allocation[i][j];
        html += '<td class="text-center' + (val > 0 ? ' table-success fw-semibold' : '') + '">' + (val > 0 ? val : '—') + '</td>';
      }
      html += '<td class="text-center">' + d.supply[i] + '</td></tr>';
    }
    html += '<tr class="table-light"><td class="fw-semibold">Demanda</td>';
    for (var j = 0; j < d.n; j++) html += '<td class="text-center fw-semibold">' + d.demand[j] + '</td>';
    html += '<td></td></tr></tbody></table></div></div></div>';

    html += '<div class="alert alert-success"><strong>Ganancia total:</strong> ' + profitTotal + ' miles de colones (' + (profitTotal * 1000).toLocaleString('es-CR') + ' ₡)</div>';

    rc.innerHTML = html;
  }

  function validateTransport(d) {
    var errs = [];
    d.supply.forEach(function (v, i) {
      if (!Number.isFinite(v) || v < 0) errs.push('Complete la oferta de «' + d.origins[i] + '».');
    });
    d.demand.forEach(function (v, i) {
      if (!Number.isFinite(v) || v < 0) errs.push('Complete la demanda de «' + d.destinations[i] + '».');
    });
    d.profit.forEach(function (row, i) {
      row.forEach(function (v, j) {
        if (!Number.isFinite(v)) {
          errs.push('Complete la ganancia de «' + d.origins[i] + '» hacia «' + d.destinations[j] + '».');
        }
      });
    });
    if (!errs.length && Math.abs(sum(d.supply) - sum(d.demand)) > TOLERANCE) {
      errs.push('El modelo debe estar balanceado: oferta total (' + sum(d.supply) + ') = demanda total (' + sum(d.demand) + ').');
    }
    return errs;
  }

  function runTransportCalculation() {
    var alerts = document.getElementById('transport-alerts');
    var results = document.getElementById('transport-results');
    syncProfitMatrixLabels();
    var d;
    try {
      d = getTransportInput();
    } catch (err) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-danger py-2 small mb-0">Error al leer los datos. Recargue la página e intente de nuevo.</div>';
      return;
    }
    if (alerts) alerts.innerHTML = '';
    var errs = validateTransport(d);
    if (errs.length) {
      if (alerts) {
        alerts.innerHTML = errs.map(function (e) {
          return '<div class="alert alert-warning py-2 small mb-2">' + e + '</div>';
        }).join('');
      }
      if (results) results.classList.add('d-none');
      return;
    }
    var cost = profitToCost(d.profit);
    var result = vogelMethod(cost, d.supply, d.demand);
    var profitTotal = totalProfit(d.profit, result.allocation);
    renderResults(d, cost, result, profitTotal);
    if (results) {
      results.classList.remove('d-none');
      if (typeof results.scrollIntoView === 'function') {
        results.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function loadExample() {
    document.getElementById('trans-num-origins').value = 3;
    document.getElementById('trans-num-dests').value = 4;
    renderTransportTables({
      m: 3, n: 4,
      origins: EXAMPLE.origins.slice(),
      destinations: EXAMPLE.destinations.slice(),
      supply: EXAMPLE.supply.slice(),
      demand: EXAMPLE.demand.slice(),
      profit: EXAMPLE.profit.map(function (r) { return r.slice(); })
    });
    document.getElementById('transport-alerts').innerHTML = '';
    runTransportCalculation();
  }

  function clearTransport() {
    var m = parseInt(document.getElementById('trans-num-origins').value, 10) || 3;
    var n = parseInt(document.getElementById('trans-num-dests').value, 10) || 4;
    renderTransportTables({
      m: m, n: n,
      origins: new Array(m).fill(''),
      destinations: new Array(n).fill(''),
      supply: new Array(m).fill(''),
      demand: new Array(n).fill(''),
      profit: new Array(m).fill(null).map(function () { return new Array(n).fill(''); })
    });
    document.getElementById('transport-alerts').innerHTML = '';
    var results = document.getElementById('transport-results');
    if (results) results.classList.add('d-none');
  }

  function resizeTables() {
    var m = parseInt(document.getElementById('trans-num-origins').value, 10) || 3;
    var n = parseInt(document.getElementById('trans-num-dests').value, 10) || 4;
    var d = getTransportInput();
    d.m = Math.max(2, Math.min(6, m));
    d.n = Math.max(2, Math.min(6, n));
    while (d.origins.length < d.m) { d.origins.push(''); d.supply.push(''); d.profit.push(new Array(d.n).fill('')); }
    while (d.destinations.length < d.n) { d.destinations.push(''); d.demand.push(''); }
    d.origins = d.origins.slice(0, d.m);
    d.supply = d.supply.slice(0, d.m);
    d.destinations = d.destinations.slice(0, d.n);
    d.demand = d.demand.slice(0, d.n);
    d.profit = d.profit.slice(0, d.m).map(function (row) {
      var r = row.slice(0, d.n);
      while (r.length < d.n) r.push('');
      return r;
    });
    renderTransportTables(d);
  }

  function getAssignmentInput() {
    var n = parseInt(document.getElementById('assign-n').value, 10) || 4;
    n = Math.max(2, Math.min(6, n));
    var agents = [], tasks = [], perf = [];
    var i, j;
    for (i = 0; i < n; i++) {
      var ae = document.getElementById('assign-agent-' + i);
      agents.push(ae && ae.value.trim() ? ae.value.trim() : ('Camión ' + (i + 1)));
    }
    for (j = 0; j < n; j++) {
      var te = document.getElementById('assign-task-' + j);
      tasks.push(te && te.value.trim() ? te.value.trim() : ('Ruta ' + (j + 1)));
    }
    for (i = 0; i < n; i++) {
      perf.push([]);
      for (j = 0; j < n; j++) {
        var pe = document.getElementById('assign-perf-' + i + '-' + j);
        perf[i].push(parseInputValue(pe ? pe.value : ''));
      }
    }
    return { n: n, agents: agents, tasks: tasks, perf: perf };
  }

  function renderAssignMatrix(data) {
    var oc = document.getElementById('assign-data-container');
    if (!oc) return;
    var n = data.n;
    var html = '<p class="small text-muted mb-3">Escribe el nombre de cada camión (filas), cada ruta (encabezados de columna) y el rendimiento en cada celda.</p>';
    html += '<div class="table-responsive"><table class="table table-bordered table-sm" id="assign-matrix-table"><thead class="table-light"><tr><th>Camión \\ Ruta</th>';
    for (var j = 0; j < n; j++) {
      html += '<th class="assign-col-header"><input type="text" class="form-control form-control-sm text-center" id="assign-task-' + j + '" value="' + escapeHtml(data.tasks[j] || '') + '" placeholder="Ruta ' + (j + 1) + '"></th>';
    }
    html += '</tr></thead><tbody>';
    for (var i = 0; i < n; i++) {
      html += '<tr><th scope="row" class="table-light"><input type="text" class="form-control form-control-sm" id="assign-agent-' + i + '" value="' + escapeHtml(data.agents[i] || '') + '" placeholder="Camión ' + (i + 1) + '"></th>';
      for (j = 0; j < n; j++) {
        var v = data.perf[i] && data.perf[i][j];
        html += '<td><input type="text" class="form-control form-control-sm text-center calc-input assign-perf-input" id="assign-perf-' + i + '-' + j + '" value="' + inputDisplayValue(v) + '" placeholder="0"></td>';
      }
      html += '</tr>';
    }
    html += '</tbody></table></div>';
    html += '<p class="small text-muted mb-0 mt-2"><i class="bi bi-info-circle me-1"></i>Los nombres de filas y columnas se usan en el procedimiento y en el resultado final.</p>';
    oc.innerHTML = html;
    attachAssignListeners();
  }

  function attachAssignListeners() {
    /* Los nombres se leen directamente de los inputs al resolver. */
  }

  function validateAssignment(d) {
    var errs = [];
    d.perf.forEach(function (row, i) {
      row.forEach(function (v, j) {
        if (!Number.isFinite(v)) {
          errs.push('Complete el rendimiento de «' + d.agents[i] + '» en «' + d.tasks[j] + '».');
        }
      });
    });
    return errs;
  }

  function renderAssignResults(d, sol) {
    var rc = document.getElementById('assign-results-container');
    if (!rc) return;
    var html = renderAssignmentProcedure(d.agents, d.tasks, d.perf, sol);

    html += '<div class="card border-0 shadow-sm mb-3"><div class="card-header bg-light fw-semibold small">Tabla de asignación final</div><div class="card-body p-0">';
    html += '<div class="table-responsive"><table class="table table-bordered table-sm mb-0"><thead class="table-light"><tr><th>Camión</th><th>Ruta asignada</th><th>Rendimiento</th></tr></thead><tbody>';
    for (var i = 0; i < d.n; i++) {
      var j = sol.finalAssignment[i];
      html += '<tr><td class="fw-semibold">' + escapeHtml(d.agents[i]) + '</td>' +
        '<td>' + escapeHtml(d.tasks[j]) + '</td>' +
        '<td class="text-center table-success fw-semibold">' + d.perf[i][j] + '</td></tr>';
    }
    html += '</tbody></table></div></div></div>';

    html += '<div class="alert alert-success"><strong>Rendimiento total:</strong> ' + sol.totalPerf + '</div>';
    rc.innerHTML = html;
  }

  function runAssignmentCalculation() {
    var alerts = document.getElementById('assign-alerts');
    var results = document.getElementById('assign-results');
    var d;
    try {
      d = getAssignmentInput();
    } catch (err) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-danger py-2 small mb-0">Error al leer los datos. Recargue la página e intente de nuevo.</div>';
      return;
    }
    if (alerts) alerts.innerHTML = '';
    var errs = validateAssignment(d);
    if (errs.length) {
      if (alerts) {
        alerts.innerHTML = errs.map(function (e) {
          return '<div class="alert alert-warning py-2 small mb-2">' + e + '</div>';
        }).join('');
      }
      if (results) results.classList.add('d-none');
      return;
    }
    var sol = solveAssignmentProblem(d.perf);
    renderAssignResults(d, sol);
    if (results) {
      results.classList.remove('d-none');
      if (typeof results.scrollIntoView === 'function') {
        results.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function loadAssignExample() {
    var n = EXAMPLE.trucks.length;
    document.getElementById('assign-n').value = n;
    renderAssignMatrix({
      n: n,
      agents: EXAMPLE.trucks.slice(),
      tasks: EXAMPLE.routes.slice(),
      perf: EXAMPLE.performance.map(function (r) { return r.slice(); })
    });
    document.getElementById('assign-alerts').innerHTML = '';
    runAssignmentCalculation();
  }

  function clearAssign() {
    var n = parseInt(document.getElementById('assign-n').value, 10) || 4;
    renderAssignMatrix({
      n: n,
      agents: new Array(n).fill(''),
      tasks: new Array(n).fill(''),
      perf: new Array(n).fill(null).map(function () { return new Array(n).fill(''); })
    });
    document.getElementById('assign-alerts').innerHTML = '';
    var results = document.getElementById('assign-results');
    if (results) results.classList.add('d-none');
  }

  function resizeAssignMatrix() {
    var n = parseInt(document.getElementById('assign-n').value, 10) || 4;
    n = Math.max(2, Math.min(6, n));
    document.getElementById('assign-n').value = n;
    var d = getAssignmentInput();
    d.n = n;
    while (d.agents.length < n) { d.agents.push(''); d.perf.push(new Array(n).fill('')); }
    while (d.tasks.length < n) d.tasks.push('');
    d.agents = d.agents.slice(0, n);
    d.tasks = d.tasks.slice(0, n);
    d.perf = d.perf.slice(0, n).map(function (row) {
      var r = row.slice(0, n);
      while (r.length < n) r.push('');
      return r;
    });
    renderAssignMatrix(d);
  }

  function initAssignmentCalculator() {
    if (!document.getElementById('assign-data-container')) return;
    var calcBtn = document.getElementById('btn-assign-calculate');
    var loadBtn = document.getElementById('btn-assign-example');
    var clearBtn = document.getElementById('btn-assign-clear');
    var resizeBtn = document.getElementById('btn-assign-resize');
    if (calcBtn) calcBtn.addEventListener('click', runAssignmentCalculation);
    if (loadBtn) loadBtn.addEventListener('click', loadAssignExample);
    if (clearBtn) clearBtn.addEventListener('click', clearAssign);
    if (resizeBtn) resizeBtn.addEventListener('click', resizeAssignMatrix);
    renderAssignMatrix({
      n: 4,
      agents: new Array(4).fill(''),
      tasks: new Array(4).fill(''),
      perf: new Array(4).fill(null).map(function () { return new Array(4).fill(''); })
    });
  }

  function initCalculator() {
    if (!document.getElementById('transport-data-container')) return;
    var calcBtn = document.getElementById('btn-trans-calculate');
    var loadBtn = document.getElementById('btn-trans-example');
    var clearBtn = document.getElementById('btn-trans-clear');
    var resizeBtn = document.getElementById('btn-trans-resize');
    if (calcBtn) calcBtn.addEventListener('click', runTransportCalculation);
    if (loadBtn) loadBtn.addEventListener('click', loadExample);
    if (clearBtn) clearBtn.addEventListener('click', clearTransport);
    if (resizeBtn) resizeBtn.addEventListener('click', resizeTables);
    var calcTab = document.getElementById('tab-calculadora');
    if (calcTab) {
      calcTab.addEventListener('shown.bs.tab', syncProfitMatrixLabels);
    }
    renderTransportTables({
      m: 3, n: 4,
      origins: new Array(3).fill(''),
      destinations: new Array(4).fill(''),
      supply: new Array(3).fill(''),
      demand: new Array(4).fill(''),
      profit: new Array(3).fill(null).map(function () { return new Array(4).fill(''); })
    });
    initAssignmentCalculator();
  }

  window.TransportCalculator = {
    EXAMPLE: EXAMPLE,
    vogelMethod: vogelMethod,
    profitToCost: profitToCost,
    totalProfit: totalProfit,
    assignHungarianSimple: assignHungarianSimple,
    solveAssignmentProblem: solveAssignmentProblem
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCalculator);
  } else {
    initCalculator();
  }
})();
