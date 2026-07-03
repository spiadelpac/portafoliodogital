/**
 * exercise-guide-spc.js — Guía: control estadístico (corte de alambre)
 */
(function () {
  'use strict';

  var currentStep = 0;

  var SAMPLE_X = [3.25, 3.11, 3.22, 3.39, 3.07, 2.86, 3.05, 2.65, 3.02, 2.85, 2.83, 2.97,
    3.11, 2.83, 3.12, 2.86, 2.86, 2.74, 3.13, 2.89, 2.65, 3.28, 2.94, 2.64];
  var SAMPLE_R = [0.71, 1.18, 1.43, 1.26, 1.17, 0.32, 0.53, 1.13, 0.71, 1.33, 1.17, 0.40,
    0.85, 1.31, 1.06, 0.50, 1.43, 1.29, 1.41, 1.09, 1.08, 0.46, 1.58, 0.97];

  function sumRange(arr, start, end) {
    var s = 0;
    for (var i = start; i < end; i++) s += arr[i];
    return Math.round(s * 100) / 100;
  }

  var SUM_X_FIRST = sumRange(SAMPLE_X, 0, 12);
  var SUM_X_SECOND = sumRange(SAMPLE_X, 12, 24);
  var SUM_X_TOTAL = sumRange(SAMPLE_X, 0, 24);
  var SUM_R_FIRST = sumRange(SAMPLE_R, 0, 12);
  var SUM_R_SECOND = sumRange(SAMPLE_R, 12, 24);
  var SUM_R_TOTAL = sumRange(SAMPLE_R, 0, 24);

  function sampleTableHtml(compact) {
    var rows = '';
    for (var i = 0; i < SAMPLE_X.length; i++) {
      rows += '<tr><td>' + (i + 1) + '</td><td>' + SAMPLE_X[i].toFixed(2) + '</td><td>' + SAMPLE_R[i].toFixed(2) + '</td></tr>';
    }
    var cls = compact ? ' spc-sample-table spc-sample-table--compact' : ' spc-sample-table';
    return '<div class="table-responsive' + cls + '"><table class="table table-sm table-bordered mb-0">' +
      '<thead class="table-light"><tr><th>Hora</th><th>\\(\\bar{X}\\)</th><th>\\(R\\)</th></tr></thead><tbody>' +
      rows + '</tbody></table></div>';
  }

  var STEPS = [
    {
      num: 1,
      title: 'Paso 1 — Contexto del proceso',
      body: '<p class="mb-2">Una planta fabrica alambre y controla la <strong>precisión del corte</strong>. Cada hora se toman <strong>4 piezas</strong> (subgrupo \\(n = 4\\)) y se miden sus longitudes.</p>' +
        '<p class="mb-2">De cada subgrupo se calculan dos estadísticos:</p>' +
        '<ul class="small mb-3 ps-3">' +
        '<li><strong>\\(\\bar{X}\\)</strong> = promedio de las 4 mediciones de esa hora</li>' +
        '<li><strong>\\(R\\)</strong> = rango (máximo − mínimo) de esas 4 piezas</li></ul>' +
        '<p class="mb-2 small"><strong>Ejemplo hora 1:</strong> si las 4 piezas miden 3.0, 3.5, 2.8 y 3.7 cm → \\(\\bar{X} = 3.25\\) y \\(R = 3.7 - 2.8 = 0.9\\) cm (coincide con la fila 1 de la tabla).</p>' +
        '<p class="mb-2">Durante un turno se registraron <strong>24 muestras</strong> (una por hora). La tabla resume los datos del enunciado:</p>' +
        sampleTableHtml(true) +
        '<p class="mb-0 mt-2 small text-muted"><i class="bi bi-cursor-fill me-1"></i>La tabla completa también está arriba de la guía. Usaremos estas columnas para armar los gráficos de control.</p>',
      highlight: ['ctx', 'sample-data']
    },
    {
      num: 2,
      title: 'Paso 2 — Constantes para n = 4',
      body: '<p class="mb-2">Antes de calcular límites, consultamos la <strong>tabla de factores</strong> para subgrupos de tamaño \\(n = 4\\):</p>' +
        '<div class="formula-box text-center py-2 mb-2">\\[A_2 = 0.729,\\quad D_3 = 0,\\quad D_4 = 2.282\\]</div>' +
        '<ul class="small mb-0 ps-3">' +
        '<li>\\(A_2\\) → límites del gráfico \\(\\bar{X}\\)</li>' +
        '<li>\\(D_3, D_4\\) → límites del gráfico \\(R\\)</li></ul>',
      highlight: ['const']
    },
    {
      num: 3,
      title: 'Paso 3 — Gran media \\(\\bar{\\bar{X}}\\)',
      body: '<p class="mb-2">La <strong>gran media</strong> promedia los 24 valores de \\(\\bar{X}\\) de la tabla:</p>' +
        '<div class="formula-box py-2 mb-2 small text-center">\\[\\bar{\\bar{X}} = \\frac{\\sum_{i=1}^{24} \\bar{X}_i}{24}\\]</div>' +
        '<p class="mb-2 small">Sumamos la columna \\(\\bar{X}\\) en dos bloques:</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li>Horas 1–12: <strong>' + SUM_X_FIRST + '</strong></li>' +
        '<li>Horas 13–24: <strong>' + SUM_X_SECOND + '</strong></li>' +
        '<li>Total: ' + SUM_X_FIRST + ' + ' + SUM_X_SECOND + ' = <strong>' + SUM_X_TOTAL + '</strong></li></ul>' +
        '<div class="formula-box text-center py-2 mb-0">\\[\\bar{\\bar{X}} = \\frac{' + SUM_X_TOTAL + '}{24} = 2.972\\]</div>' +
        '<p class="mt-2 mb-0">Este valor es la <strong>línea central</strong> (\\(LC\\)) del gráfico \\(\\bar{X}\\).</p>',
      highlight: ['sample-data', 'xbarbar']
    },
    {
      num: 4,
      title: 'Paso 4 — Rango promedio \\(\\bar{R}\\)',
      body: '<p class="mb-2">De forma análoga, promediamos la columna \\(R\\) de las 24 muestras:</p>' +
        '<div class="formula-box py-2 mb-2 small text-center">\\[\\bar{R} = \\frac{\\sum_{i=1}^{24} R_i}{24}\\]</div>' +
        '<p class="mb-2 small">Sumamos la columna \\(R\\) en dos bloques:</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li>Horas 1–12: <strong>' + SUM_R_FIRST + '</strong></li>' +
        '<li>Horas 13–24: <strong>' + SUM_R_SECOND + '</strong></li>' +
        '<li>Total: ' + SUM_R_FIRST + ' + ' + SUM_R_SECOND + ' = <strong>' + SUM_R_TOTAL + '</strong></li></ul>' +
        '<div class="formula-box text-center py-2 mb-0">\\[\\bar{R} = \\frac{' + SUM_R_TOTAL + '}{24} = 1.015\\]</div>' +
        '<p class="mt-2 mb-0">\\(\\bar{R}\\) es la línea central del gráfico \\(R\\) y también entra en los límites de \\(\\bar{X}\\).</p>',
      highlight: ['sample-data', 'rbar']
    },
    {
      num: 5,
      title: 'Paso 5 — Límites del gráfico \\(\\bar{X}\\)',
      body: '<p class="mb-2">Con \\(\\bar{\\bar{X}} = 2.972\\), \\(\\bar{R} = 1.015\\) y \\(A_2 = 0.729\\):</p>' +
        '<div class="formula-stack">' +
        '<div class="formula-box py-2 mb-2 text-center small">\\[LCS_{\\bar{X}} = \\bar{\\bar{X}} + A_2\\bar{R}\\]</div>' +
        '<div class="formula-box py-2 mb-2 text-center">\\[LCS_{\\bar{X}} = 2.972 + 0.729(1.015) = 3.712\\]</div>' +
        '<div class="formula-box py-2 mb-2 text-center">\\[LC_{\\bar{X}} = 2.972\\]</div>' +
        '<div class="formula-box py-2 mb-0 text-center">\\[LCI_{\\bar{X}} = 2.972 - 0.729(1.015) = 2.231\\]</div></div>',
      highlight: ['lim-x', 'xbarbar', 'rbar']
    },
    {
      num: 6,
      title: 'Paso 6 — Límites del gráfico \\(R\\)',
      body: '<p class="mb-2">Con \\(\\bar{R} = 1.015\\), \\(D_3 = 0\\) y \\(D_4 = 2.282\\):</p>' +
        '<div class="formula-stack">' +
        '<div class="formula-box py-2 mb-2 text-center small">\\[LCS_R = D_4\\bar{R},\\quad LC_R = \\bar{R},\\quad LCI_R = D_3\\bar{R}\\]</div>' +
        '<div class="formula-box py-2 mb-2 text-center">\\[LCS_R = 2.282(1.015) = 2.317\\]</div>' +
        '<div class="formula-box py-2 mb-2 text-center">\\[LC_R = 1.015\\]</div>' +
        '<div class="formula-box py-2 mb-0 text-center">\\[LCI_R = 0(1.015) = 0\\]</div></div>',
      highlight: ['lim-r', 'rbar']
    },
    {
      num: 7,
      title: 'Paso 7 — Comparar puntos vs límites',
      body: '<p class="mb-2">Revisamos cada fila de la tabla de datos contra los límites calculados:</p>' +
        '<div class="calc-box calc-box--compact mb-2">' +
        '<p class="small mb-1"><strong>Gráfico \\(\\bar{X}\\):</strong> límites [2.231 ; 3.712]. Mínimo observado 2.64, máximo 3.39 → todos dentro ✔</p>' +
        '<p class="small mb-0"><strong>Gráfico \\(R\\):</strong> límites [0 ; 2.317]. Mínimo 0.32, máximo 1.58 → todos dentro ✔</p></div>' +
        '<p class="mb-0 small text-muted">Ninguna hora del turno genera un punto fuera de banda en \\(\\bar{X}\\) ni en \\(R\\).</p>',
      highlight: ['check', 'sample-data']
    },
    {
      num: 8,
      title: 'Paso 8 — Conclusión',
      body: '<p class="mb-2">Al contrastar los 24 pares \\((\\bar{X}, R)\\) con sus límites, no hay señales de causa especial.</p>' +
        '<div class="alert alert-success py-2 mb-0 small">' +
        '<strong>El proceso de corte de alambre está bajo control estadístico.</strong> Las variaciones entre horas son propias del proceso; no se requiere acción correctiva inmediata.</div>',
      highlight: ['result']
    }
  ];

  function clearHighlights() {
    document.querySelectorAll('.prog-fn-card').forEach(function (el) {
      el.classList.remove('hl-active', 'hl-active-strong', 'hl-result');
    });
  }

  function applyHighlight(keys) {
    clearHighlights();
    if (!keys || !keys.length) return;
    keys.forEach(function (k, i) {
      var el = document.querySelector('.prog-fn-card[data-ref="' + k + '"]');
      if (el) {
        el.classList.add('hl-active');
        if (i === 0) el.classList.add('hl-active-strong');
        if (k === 'result') el.classList.add('hl-result');
      }
    });
  }

  function typesetGuide() {
    var body = document.querySelector('#pane-ejercicio .exercise-guide-panel .card-body');
    if (window.MathJax && MathJax.typesetPromise && body) {
      MathJax.typesetPromise([body]).catch(function () {});
    }
  }

  function renderStepPanel(step) {
    var panel = document.getElementById('exercise-step-panel');
    var titleEl = document.getElementById('exercise-step-title');
    if (!panel) return;
    panel.innerHTML = '<div class="exercise-step-content fade-in">' + step.body + '</div>';
    document.getElementById('exercise-step-counter').textContent = 'Paso ' + step.num + ' de ' + STEPS.length;
    document.getElementById('exercise-step-progress').style.width = ((step.num / STEPS.length) * 100) + '%';
    if (titleEl) titleEl.innerHTML = step.title;
    applyHighlight(step.highlight);
    renderStepList();
    updateNavButtons();
    typesetGuide();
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
    if (next) next.textContent = currentStep === STEPS.length - 1 ? 'Fin ✓' : 'Siguiente →';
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
    var tabBtn = document.querySelector('[data-bs-target="#pane-ejercicio"]');
    if (tabBtn) {
      tabBtn.addEventListener('shown.bs.tab', typesetGuide);
    }
    goToStep(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
