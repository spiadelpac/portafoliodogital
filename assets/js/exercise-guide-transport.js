/**
 * exercise-guide-transport.js — Guía lineal del ejercicio de transporte y asignación
 */

(function () {
  'use strict';

  var currentStep = 0;

  var ORIGINS = ['Moín', 'Cieneguita', 'Liverpool'];
  var DESTS = ['Limón Centro', 'Siquirres', 'Guápiles', 'Talamanca'];
  var COST = [
    [0, 5, 8, 11],
    [1, 4, 7, 10],
    [2, 3, 6, 9]
  ];
  var SOLUTION = [
    [70, 50, 0, 0],
    [0, 40, 60, 0],
    [0, 0, 20, 60]
  ];
  var VOGEL_STEPS = [
    { row: 0, col: 0, qty: 70, supply: 120, demand: 70, remSupply: 50, remDemand: 0 },
    { row: 0, col: 1, qty: 50, supply: 50, demand: 90, remSupply: 0, remDemand: 40 },
    { row: 1, col: 1, qty: 40, supply: 100, demand: 40, remSupply: 60, remDemand: 0 },
    { row: 1, col: 2, qty: 60, supply: 60, demand: 80, remSupply: 0, remDemand: 20 },
    { row: 2, col: 2, qty: 20, supply: 80, demand: 20, remSupply: 60, remDemand: 0 },
    { row: 2, col: 3, qty: 60, supply: 60, demand: 60, remSupply: 0, remDemand: 0 }
  ];
  var PROFIT_TERMS = [
    { row: 0, col: 0, profit: 16, qty: 70, product: 1120 },
    { row: 0, col: 1, profit: 11, qty: 50, product: 550 },
    { row: 1, col: 1, profit: 12, qty: 40, product: 480 },
    { row: 1, col: 2, profit: 9, qty: 60, product: 540 },
    { row: 2, col: 2, profit: 10, qty: 20, product: 200 },
    { row: 2, col: 3, profit: 7, qty: 60, product: 420 }
  ];
  var TRUCKS = ['Camión 1', 'Camión 2', 'Camión 3', 'Camión 4'];
  var ASSIGN = [
    { truck: 0, route: 0, perf: 90 },
    { truck: 1, route: 1, perf: 88 },
    { truck: 2, route: 2, perf: 92 },
    { truck: 3, route: 3, perf: 95 }
  ];

  function fmt(n) { return Number(n).toLocaleString('es-CR'); }

  var VOGEL_DETAIL = [
    {
      pen: 'Filas: Moín 5−0=<strong>5</strong>, Cieneguita 4−1=<strong>3</strong>, Liverpool 3−2=<strong>1</strong>. Columnas: todas <strong>1</strong>.',
      pick: 'Mayor penalización: <strong>fila Moín (5)</strong> → menor costo en esa fila: Limón Centro (0).'
    },
    {
      pen: 'Moín aún tiene 50 t. Filas activas: Moín 8−5=<strong>3</strong>, Cieneguita y Liverpool <strong>3</strong>. Columnas: Siquirres, Guápiles, Talamanca → penalización <strong>1</strong> cada una.',
      pick: 'Empate en filas (3): se elige <strong>fila Moín</strong> → celda Moín→Siquirres (costo 5).'
    },
    {
      pen: 'Moín agotado. Filas: Cieneguita y Liverpool (penalización <strong>3</strong> en ambas). Columna Siquirres pendiente (40 t).',
      pick: 'Se elige <strong>fila Cieneguita</strong> → Cieneguita→Siquirres (costo 4).'
    },
    {
      pen: 'Cieneguita con 60 t restantes. Filas activas con penalización <strong>3</strong>.',
      pick: 'Fila Cieneguita → Guápiles (costo 7), min(60, 80) = <strong>60</strong>.'
    },
    {
      pen: 'Solo queda Liverpool (60 t) y demanda Guápiles (20 t).',
      pick: 'Fila Liverpool → Guápiles (costo 6), asignación <strong>20</strong>.'
    },
    {
      pen: 'Liverpool (60 t) y Talamanca (60 t) — una fila y una columna activas.',
      pick: 'Asignación directa Liverpool→Talamanca (costo 9), <strong>60</strong> toneladas.'
    }
  ];

  function buildVogelSubCalc(st, idx) {
    var o = ORIGINS[st.row], d = DESTS[st.col];
    var detail = VOGEL_DETAIL[idx] || {};
    return {
      subTitle: 'Asignación ' + (idx + 1) + ' — ' + o + ' → ' + d,
      row: st.row,
      col: st.col,
      qty: st.qty,
      body:
        '<p class="small mb-2"><strong>Penalizaciones:</strong> ' + (detail.pen || '') + '</p>' +
        '<p class="small mb-2">' + (detail.pick || '') + '</p>' +
        '<ul class="small mb-0 ps-3">' +
        '<li>Celda <strong>' + o + ' → ' + d + '</strong> (costo = ' + COST[st.row][st.col] + ').</li>' +
        '<li>Oferta en ' + o + ': <strong>' + st.supply + '</strong> · Demanda en ' + d + ': <strong>' + st.demand + '</strong>.</li>' +
        '<li>Cantidad: min(' + st.supply + ', ' + st.demand + ') = <strong>' + st.qty + '</strong> toneladas.</li>' +
        '</ul>'
    };
  }

  var STEPS = [
    {
      num: 1,
      title: 'Paso 1 — Leer los datos del ejercicio',
      body: '<p class="mb-2">Una distribuidora en Limón envía mercancía desde <strong>3 bodegas</strong> hacia <strong>4 centros</strong>.</p>' +
        '<p class="mb-0 small text-muted">Todas las cantidades están en <strong>toneladas</strong>. Las ganancias están en miles de colones por tonelada. Pasa el mouse sobre los pasos siguientes para ver qué números se usan.</p>',
      highlight: { type: 'all-profit' }
    },
    {
      num: 2,
      title: 'Paso 2 — Verificar balance y formulación',
      body: '<p class="mb-2"><strong>Oferta total</strong> = 120 + 100 + 80 = <strong>300</strong><br>' +
        '<strong>Demanda total</strong> = 70 + 90 + 80 + 60 = <strong>300</strong></p>' +
        '<div class="alert alert-success py-2 mb-3 small">El modelo está <strong>balanceado</strong> (oferta = demanda).</div>' +
        '<p class="small mb-1"><strong>Variables:</strong> \\(X_{ij}\\) = toneladas del origen \\(i\\) al destino \\(j\\).</p>' +
        '<p class="small mb-1"><strong>Objetivo:</strong> Max \\(Z = \\sum \\sum g_{ij} X_{ij}\\)</p>' +
        '<p class="small mb-0"><strong>Restricciones:</strong> una ecuación de oferta por fila, una de demanda por columna, \\(X_{ij} \\geq 0\\).</p>',
      highlight: { type: 'supply-demand' }
    },
    {
      num: 3,
      title: 'Paso 3 — Matriz de costo de oportunidad',
      body: '<p class="mb-2">Como es <strong>maximización</strong>, convertimos ganancias a costos con la fórmula de abajo. La celda resaltada en amarillo es la <strong>mayor ganancia (16)</strong>; de ahí sale el número 16.</p>' +
        '<div class="formula-box text-center py-2 mb-2"><strong>Costo = 16 − ganancia</strong></div>' +
        '<p class="mb-0 small text-muted">Ejemplo: Moín → Limón Centro → costo = 16 − 16 = <strong>0</strong>. Liverpool → Siquirres → costo = 16 − 13 = <strong>3</strong>. Minimizar costo equivale a maximizar ganancia.</p>',
      highlight: { type: 'max-profit-cost' }
    },
    {
      num: 4,
      title: 'Paso 4 — Método de Vogel (solución inicial)',
      body: '<p class="mb-2">Usa la tabla de <strong>costo de oportunidad</strong> (izquierda). En cada asignación:</p>' +
        '<ol class="small mb-2">' +
        '<li>Calcula penalizaciones por fila y columna (diferencia entre los dos costos más bajos).</li>' +
        '<li>Elige la fila o columna con mayor penalización.</li>' +
        '<li>Asigna en la celda de <strong>menor costo</strong> de esa fila/columna.</li>' +
        '<li>Cantidad asignada = mínimo entre oferta restante y demanda restante.</li>' +
        '</ol>' +
        '<p class="mb-0 small text-muted"><i class="bi bi-cursor-fill me-1"></i>Pasa el mouse sobre cada asignación para ver la celda en las tablas. <strong>Empates:</strong> si dos filas tienen la misma penalización máxima, se elige la fila; dentro de ella, la celda de menor costo.</p>',
      multiVogel: VOGEL_STEPS.map(buildVogelSubCalc),
      highlight: { type: 'none' }
    },
    {
      num: 5,
      title: 'Paso 5 — Tabla de asignación y ganancia total',
      body: '<p class="mb-2">Solución inicial de Vogel (toneladas asignadas por ruta):</p>',
      showSolution: true,
      profitTerms: PROFIT_TERMS,
      highlight: { type: 'solution' }
    },
    {
      num: 6,
      title: 'Paso 6 — Salto de piedra (¿es óptima?)',
      body: '<p class="mb-2">Celdas básicas: \\(m + n - 1 = 3 + 4 - 1 = 6\\). La solución no es degenerada.</p>' +
        '<p class="mb-2"><strong>Método salto de piedra:</strong> sobre la matriz de <em>costo</em> (no ganancia), fijamos \\(u_{\\text{Moín}} = 0\\). En cada celda básica cumplimos \\(u_i + v_j = c_{ij}\\) para obtener potenciales \\(u_i\\) y \\(v_j\\). Para una celda vacía \\((i,j)\\):</p>' +
        '<div class="formula-box text-center py-2 mb-2 small"><strong>Índice = \\(c_{ij} - u_i - v_j\\)</strong></div>' +
        '<p class="mb-2 small">Los índices se calculan sobre la matriz de costo de oportunidad. Tras convertir ganancia a costo, índice ≤ 0 confirma que no hay celda vacía que aumente la ganancia total.</p>' +
        '<div class="table-responsive mb-2"><table class="table table-sm table-bordered small">' +
        '<thead class="table-light"><tr><th>Celda vacía</th><th>Ruta</th><th>Índice</th><th>Conclusión</th></tr></thead><tbody>' +
        '<tr><td>\\(X_{13}\\)</td><td>Moín → Guápiles</td><td>0</td><td>Alternativa óptima</td></tr>' +
        '<tr><td>\\(X_{14}\\)</td><td>Moín → Talamanca</td><td>0</td><td>Alternativa óptima</td></tr>' +
        '<tr><td>\\(X_{21}\\)</td><td>Cieneguita → Limón Centro</td><td>−2</td><td>No mejora</td></tr>' +
        '<tr><td>\\(X_{24}\\)</td><td>Cieneguita → Talamanca</td><td>0</td><td>Alternativa óptima</td></tr>' +
        '<tr><td>\\(X_{31}\\)</td><td>Liverpool → Limón Centro</td><td>−4</td><td>No mejora</td></tr>' +
        '<tr><td>\\(X_{32}\\)</td><td>Liverpool → Siquirres</td><td>0</td><td>Alternativa óptima</td></tr>' +
        '</tbody></table></div>' +
        '<div class="alert alert-success py-2 mb-0 small">No hay índices positivos → la solución de Vogel es <strong>óptima</strong> con \\(Z = 3310\\) miles de colones (3&nbsp;310&nbsp;000 ₡).</div>',
      highlight: { type: 'solution' }
    },
    {
      num: 7,
      title: 'Paso 7 — Parte II: Asignación de camiones',
      body: '<p class="mb-2">Problema distinto: <strong>4 camiones</strong> y <strong>4 rutas</strong>. Cada camión va a una sola ruta.</p>' +
        '<p class="small mb-2"><strong>Variable:</strong> \\(Y_{ij} = 1\\) si el camión \\(i\\) cubre la ruta \\(j\\); \\(0\\) si no.</p>' +
        '<p class="small mb-2"><strong>Objetivo:</strong> maximizar la suma de rendimientos. <strong>Restricción:</strong> un camión por ruta y una ruta por camión.</p>' +
        '<p class="small mb-2"><strong>Paso A — Matriz de costo:</strong> costo = 95 − rendimiento (95 es el máximo de la matriz).</p>' +
        '<p class="small mb-2"><strong>Paso B — Reducción por filas:</strong> restar el mínimo de cada fila → mínimos: Camión 1 = <strong>5</strong>, Camión 2 = <strong>7</strong>, Camión 3 = <strong>3</strong>, Camión 4 = <strong>0</strong>.</p>' +
        '<p class="small mb-2"><strong>Paso C — Reducción por columnas:</strong> sobre la matriz ya reducida, restar el mínimo de cada columna (aquí ya hay al menos un cero por columna).</p>' +
        '<p class="small mb-2"><strong>Paso D — Asignación:</strong> un cero por fila y columna sin repetir.</p>' +
        '<div class="table-responsive mb-0"><table class="table table-sm table-bordered small">' +
        '<thead class="table-light"><tr><th>Transformación</th><th>Ejemplo</th></tr></thead><tbody>' +
        '<tr><td>Máximo rendimiento</td><td><strong>95</strong> (Camión 4 → Talamanca)</td></tr>' +
        '<tr><td>Costo Camión 1 → Limón C.</td><td>95 − 90 = <strong>5</strong></td></tr>' +
        '<tr><td>Tras reducir filas</td><td>Queda un 0 en cada fila</td></tr>' +
        '</tbody></table></div>' +
        '<p class="mt-2 mb-0 small text-muted">La matriz de rendimiento está a la izquierda.</p>',
      highlight: { type: 'all-assign' }
    },
    {
      num: 8,
      title: 'Paso 8 — Asignación óptima de camiones',
      body: '<p class="mb-2">Tras la reducción por filas y columnas, asignamos un cero por fila sin repetir columna:</p>' +
        '<ul class="small mb-2">' +
        ASSIGN.map(function (a) {
          return '<li><strong>' + TRUCKS[a.truck] + '</strong> → ' + DESTS[a.route] + ' (rendimiento ' + a.perf + ')</li>';
        }).join('') +
        '</ul>' +
        '<p class="small mb-2">Verificación: cada camión y cada ruta aparece exactamente una vez.</p>' +
        '<div class="alert alert-success py-2 mb-0"><strong>Rendimiento total = 90 + 88 + 92 + 95 = 365</strong></div>',
      highlight: { type: 'assign-result' }
    }
  ];

  function clearHighlights() {
    document.querySelectorAll('.hl-active, .hl-active-strong, .hl-result, .hl-max').forEach(function (el) {
      el.classList.remove('hl-active', 'hl-active-strong', 'hl-result', 'hl-max');
    });
    document.querySelectorAll('.ref-matrix th').forEach(function (th) {
      th.classList.remove('hl-col-header');
    });
  }

  function setHighlight(el, strong) {
    if (!el) return;
    el.classList.add('hl-active');
    if (strong) el.classList.add('hl-active-strong');
    else el.classList.remove('hl-active-strong');
  }

  function highlightCell(tableClass, row, col, strong) {
    setHighlight(document.querySelector('.' + tableClass + ' [data-t-row="' + row + '"][data-t-col="' + col + '"]'), strong);
  }

  function highlightVogelCell(row, col, strong) {
    clearHighlights();
    highlightCell('ref-cost', row, col, strong);
    highlightCell('ref-profit', row, col, false);
    setHighlight(document.querySelector('.ref-supply [data-s-row="' + row + '"]'), strong);
    setHighlight(document.querySelector('.ref-demand [data-d-col="' + col + '"]'), strong);
    var th = document.querySelector('.ref-cost th[data-col="' + col + '"]');
    if (th) th.classList.add('hl-col-header');
  }

  function highlightProfitTerm(row, col) {
    clearHighlights();
    highlightCell('ref-profit', row, col, true);
    highlightCell('ref-solution', row, col, true);
  }

  function applyStepHighlight(step) {
    clearHighlights();
    var h = step.highlight;
    if (!h || h.type === 'none') return;
    if (step.multiVogel) return;

    if (h.type === 'all-profit') {
      document.querySelectorAll('.ref-profit [data-t-row]').forEach(function (c) { setHighlight(c, false); });
    } else if (h.type === 'supply-demand') {
      document.querySelectorAll('.ref-supply [data-s-row], .ref-demand [data-d-col]').forEach(function (c) { setHighlight(c, false); });
    } else if (h.type === 'max-profit-cost') {
      var maxCell = document.querySelector('.ref-profit [data-max-profit="1"]');
      if (maxCell) maxCell.classList.add('hl-max');
      highlightCell('ref-cost', 0, 0, false);
      document.querySelectorAll('.ref-cost [data-t-row]').forEach(function (c) { setHighlight(c, false); });
    } else if (h.type === 'solution') {
      document.querySelectorAll('.ref-solution [data-t-row]').forEach(function (c) {
        var t = c.textContent.trim();
        if (t !== '—' && t !== '0') c.classList.add('hl-result');
      });
    } else if (h.type === 'all-assign') {
      document.querySelectorAll('.ref-assign [data-t-row]').forEach(function (c) { setHighlight(c, false); });
    } else if (h.type === 'assign-result') {
      ASSIGN.forEach(function (a) {
        var cell = document.querySelector('.ref-assign [data-t-row="' + a.truck + '"][data-t-col="' + a.route + '"]');
        if (cell) cell.classList.add('hl-result');
      });
    }
  }

  function updateReferenceVisibility(stepNum) {
    var arrow = document.getElementById('exercise-ref-arrow');
    var costBlock = document.getElementById('exercise-ref-cost');
    var solBlock = document.getElementById('exercise-ref-solution');
    var assignBlock = document.getElementById('exercise-ref-assign');
    if (arrow) arrow.classList.toggle('d-none', stepNum < 3);
    if (costBlock) costBlock.classList.toggle('d-none', stepNum < 3);
    if (solBlock) solBlock.classList.toggle('d-none', stepNum < 5);
    if (assignBlock) assignBlock.classList.toggle('d-none', stepNum < 7);
  }

  function typesetMath(el) {
    if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise([el]).catch(function () {});
    }
  }

  function renderProfitTerms(terms) {
    return terms.map(function (t, idx) {
      return '<span class="term-link" data-p-row="' + t.row + '" data-p-col="' + t.col + '">' +
        t.profit + ' × ' + t.qty + '</span>' +
        (idx < terms.length - 1 ? ' <span class="text-muted">+</span> ' : '');
    }).join('');
  }

  function renderStepPanel(step) {
    var panel = document.getElementById('exercise-step-panel');
    if (!panel) return;

    var html = '<div class="exercise-step-content fade-in">' + (step.body || '');

    if (step.showSolution) {
      html += '<div class="table-responsive mb-3"><table class="table table-bordered table-sm"><tbody><tr class="small">';
      for (var si = 0; si < SOLUTION.length; si++) {
        for (var sj = 0; sj < SOLUTION[si].length; sj++) {
          if (SOLUTION[si][sj] > 0) {
            html += '<td><strong>' + ORIGINS[si] + ' → ' + DESTS[sj] + ':</strong> ' + SOLUTION[si][sj] + '</td>';
          }
        }
      }
      html += '</tr></tbody></table></div>';
    }

    if (step.profitTerms) {
      html += '<div class="mt-2 p-3 bg-light rounded border">';
      html += '<p class="small text-muted mb-2"><i class="bi bi-cursor-fill me-1"></i>Pasa el mouse sobre cada término:</p>';
      html += '<p class="mb-2"><code>Z = ' + renderProfitTerms(step.profitTerms) + '</code></p><ul class="small mb-2">';
      step.profitTerms.forEach(function (t) {
        html += '<li class="term-link-row" data-p-row="' + t.row + '" data-p-col="' + t.col + '">' +
          ORIGINS[t.row] + ' → ' + DESTS[t.col] + ': ' + t.profit + ' × ' + t.qty + ' = <strong>' + fmt(t.product) + '</strong></li>';
      });
      html += '<li class="fw-semibold text-success">Z = 3 310 miles de colones (3 310 000 ₡)</li></ul></div>';
    }

    if (step.multiVogel) {
      html += '<div class="mt-3 d-flex flex-column gap-3">';
      step.multiVogel.forEach(function (v) {
        html += '<div class="calc-box calc-box--compact vogel-step-box" data-v-row="' + v.row + '" data-v-col="' + v.col + '">';
        html += '<p class="small fw-semibold mb-2">' + v.subTitle + '</p>' + v.body;
        html += '<p class="small mb-0 mt-2 d-flex flex-wrap align-items-center gap-2">';
        html += '<span class="badge badge-flow badge-flow--matrix">Costo ' + COST[v.row][v.col] + '</span>';
        html += '<span class="text-muted">→</span>';
        html += '<span class="badge badge-flow badge-flow--result">Asignar ' + v.qty + '</span></p></div>';
      });
      html += '</div>';
    }

    html += '</div>';
    panel.innerHTML = html;

    document.getElementById('exercise-step-counter').textContent = 'Paso ' + step.num + ' de ' + STEPS.length;
    document.getElementById('exercise-step-progress').style.width = ((step.num / STEPS.length) * 100) + '%';
    document.getElementById('exercise-step-title').textContent = step.title;

    panel.querySelectorAll('.term-link, .term-link-row').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        highlightProfitTerm(parseInt(el.getAttribute('data-p-row'), 10), parseInt(el.getAttribute('data-p-col'), 10));
      });
      el.addEventListener('mouseleave', function () { applyStepHighlight(step); });
    });

    panel.querySelectorAll('.vogel-step-box').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        highlightVogelCell(parseInt(el.getAttribute('data-v-row'), 10), parseInt(el.getAttribute('data-v-col'), 10), true);
      });
      el.addEventListener('mouseleave', function () { applyStepHighlight(step); });
    });

    applyStepHighlight(step);
    updateReferenceVisibility(step.num);
    updateNavButtons();
    renderStepList();
    typesetMath(panel);
  }

  function renderStepList() {
    var list = document.getElementById('exercise-step-list');
    if (!list) return;
    list.innerHTML = STEPS.map(function (s, i) {
      return '<button type="button" class="exercise-step-pill' + (i === currentStep ? ' active' : '') + (i < currentStep ? ' done' : '') + '" data-step-index="' + i + '">' + s.num + '</button>';
    }).join('');
    list.querySelectorAll('.exercise-step-pill').forEach(function (btn) {
      btn.addEventListener('click', function () { goToStep(parseInt(btn.getAttribute('data-step-index'), 10)); });
    });
  }

  function updateNavButtons() {
    var prev = document.getElementById('exercise-prev');
    var next = document.getElementById('exercise-next');
    if (prev) prev.disabled = currentStep === 0;
    if (next) next.textContent = currentStep === STEPS.length - 1 ? 'Fin' : 'Siguiente →';
  }

  function goToStep(index) {
    currentStep = Math.max(0, Math.min(index, STEPS.length - 1));
    renderStepPanel(STEPS[currentStep]);
  }

  function init() {
    if (!document.getElementById('exercise-step-panel')) return;
    document.getElementById('exercise-prev').addEventListener('click', function () { goToStep(currentStep - 1); });
    document.getElementById('exercise-next').addEventListener('click', function () {
      if (currentStep < STEPS.length - 1) goToStep(currentStep + 1);
    });
    goToStep(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
