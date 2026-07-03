/**
 * exercise-guide.js — Guía lineal interactiva del ejercicio resuelto
 * Resalta en las tablas los datos usados en cada paso (hover y navegación).
 */

(function () {
  'use strict';

  var currentStep = 0;

  var PI0 = [0.45, 0.35, 0.20];
  var P = [
    [0.88, 0.07, 0.05],
    [0.10, 0.85, 0.05],
    [0.15, 0.10, 0.75]
  ];
  var PI1 = [0.4610, 0.3490, 0.1900];
  var LABELS = ['M — Maxi Palí', 'G — Megasuper', 'L — Locales'];
  var KEYS = ['M', 'G', 'L'];

  function fmt(n, d) {
    return Number(n).toFixed(d !== undefined ? d : 4);
  }

  function buildCalcStep(key, colIdx, stepNum, opts) {
    opts = opts || {};
    var vector = opts.vector || PI0;
    var vectorLabel = opts.vectorLabel || 'π(0)';
    var periodLabel = opts.periodLabel || 'π(1)';
    var vectorSource = opts.vectorSource || 'pi0';

    var terms = [];
    for (var i = 0; i < 3; i++) {
      terms.push({
        vRow: i, mRow: i, mCol: colIdx,
        v: vector[i], m: P[i][colIdx],
        product: vector[i] * P[i][colIdx],
        from: KEYS[i],
        vectorSource: vectorSource
      });
    }
    var formulaParts = terms.map(function (t) {
      return fmt(t.v, 4) + ' × ' + fmt(t.m, 2);
    });
    var result = terms.reduce(function (s, t) { return s + t.product; }, 0);
    var name = LABELS[colIdx].split('—')[1].trim();

    return {
      num: stepNum,
      title: 'Paso ' + stepNum + ' — Calcular ' + key + ' en ' + periodLabel,
      intro: 'Para obtener <strong>' + key + '</strong> en ' + periodLabel + ', multiplicamos cada valor de <strong>' + vectorLabel + '</strong> por la columna <strong>' + key + '</strong> de P y sumamos.',
      col: colIdx,
      key: key,
      vectorLabel: vectorLabel,
      periodLabel: periodLabel,
      vectorSource: vectorSource,
      terms: terms,
      formula: key + ' = ' + formulaParts.join(' + '),
      result: fmt(result, vectorSource === 'pi1' ? 5 : 4),
      interpret: name + ' tendría <strong>' + fmt(result * 100, 2) + '%</strong> de participación en el ' + (periodLabel === 'π(2)' ? 'período 2' : 'período 1') + '.',
      highlight: { type: 'column', col: colIdx, vectorSource: vectorSource }
    };
  }

  function buildPi2SubCalc(key, colIdx) {
    var calc = buildCalcStep(key, colIdx, 7, {
      vector: PI1,
      vectorLabel: 'π(1)',
      periodLabel: 'π(2)',
      vectorSource: 'pi1'
    });
    calc.subTitle = 'Calcular ' + key;
    return calc;
  }

  var STEPS = [
    {
      num: 1,
      title: 'Paso 1 — Leer los datos del ejercicio',
      body: '<p class="mb-2">El comercio minorista en Limón tiene <strong>tres estados</strong>: Maxi Palí (M), Megasuper (G) y Locales (L).</p>' +
        '<p class="mb-2">A la izquierda tienes dos tablas de referencia:</p>' +
        '<ul class="small mb-2">' +
        '<li><span class="legend-dot legend-dot--vector"></span> <strong>π(0)</strong> — participación actual de cada alternativa (debe sumar 1).</li>' +
        '<li><span class="legend-dot legend-dot--matrix"></span> <strong>Matriz P</strong> — probabilidad de pasar de un estado a otro en un año.</li>' +
        '</ul>' +
        '<p class="mb-0 small text-muted">En los siguientes pasos, al pasar el mouse sobre cada término de la fórmula, verás resaltados en color los números que se usan.</p>',
      highlight: { type: 'all-data' }
    },
    {
      num: 2,
      title: 'Paso 2 — Entender la fórmula',
      body: '<p class="mb-2">Para proyectar el siguiente período usamos:</p>' +
        '<div class="formula-box text-center py-2 mb-2"><strong>π(1) = π(0) · P</strong></div>' +
        '<p class="mb-2">Cada valor del nuevo vector se obtiene así:</p>' +
        '<p class="mb-0 small"><strong>Nuevo valor del estado j</strong> = (π(0) del estado 1 × P<sub>1→j</sub>) + (π(0) del estado 2 × P<sub>2→j</sub>) + (π(0) del estado 3 × P<sub>3→j</sub>)</p>' +
        '<p class="mt-2 mb-0 small text-muted">Es decir: se toma el vector actual y se combina con <em>una columna</em> de la matriz — la columna del estado que queremos calcular.</p>' +
        '<p class="mt-2 mb-0 small"><strong>¿Por qué columna?</strong> Porque π es un vector <em>fila</em>: el nuevo peso del estado j suma aportes desde todos los estados que pueden llegar a j en un solo paso.</p>',
      highlight: { type: 'none' }
    },
    buildCalcStep('M', 0, 3),
    buildCalcStep('G', 1, 4),
    buildCalcStep('L', 2, 5),
    {
      num: 6,
      title: 'Paso 6 — Resultado completo de π(1)',
      body: '<p class="mb-2">Uniendo los tres cálculos anteriores:</p>' +
        '<div class="alert alert-success py-2 mb-2"><strong>π(1) = [0.4610, 0.3490, 0.1900]</strong></div>' +
        '<ul class="small mb-0">' +
        '<li><strong>M (Maxi Palí):</strong> 46.10% — sube respecto al 45% inicial.</li>' +
        '<li><strong>G (Megasuper):</strong> 34.90% — se mantiene cerca del 35%.</li>' +
        '<li><strong>L (Locales):</strong> 19.00% — baja respecto al 20% inicial.</li>' +
        '</ul>' +
        '<p class="mb-0 small text-muted"><strong>Comprobación:</strong> 0.4610 + 0.3490 + 0.1900 = 1.0000 ✓ (sigue siendo una distribución válida).</p>',
      highlight: { type: 'result', period: 1 }
    },
    {
      num: 7,
      title: 'Paso 7 — Calcular π(2)',
      body: '<p class="mb-2">Ya tenemos π(1). Ahora proyectamos un año más con la <strong>misma matriz P</strong>:</p>' +
        '<div class="formula-box text-center py-2 mb-2"><strong>π(2) = π(1) · P</strong></div>' +
        '<p class="mb-0 small text-muted">El procedimiento es idéntico al de π(1), pero ahora el vector de partida es π(1) (tabla izquierda). Calcula M, G y L uno por uno:</p>',
      multiCalcs: [
        buildPi2SubCalc('M', 0),
        buildPi2SubCalc('G', 1),
        buildPi2SubCalc('L', 2)
      ],
      highlight: { type: 'none' }
    },
    {
      num: 8,
      title: 'Paso 8 — Estado estable de largo plazo',
      body: '<p class="mb-2">Del paso 7 ya tenemos <strong>π(2) = [0.46908, 0.34792, 0.18300]</strong>. Si las probabilidades se mantienen constantes muchos años, el sistema tiende a un equilibrio donde ya no cambia: <strong>π = π · P</strong> y <strong>Σπᵢ = 1</strong>.</p>' +
        '<p class="mb-2 small">Planteamos el sistema (una ecuación por estado más la suma = 1). Por ejemplo, para M y G:</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li>π<sub>M</sub> = 0.88π<sub>M</sub> + 0.10π<sub>G</sub> + 0.15π<sub>L</sub></li>' +
        '<li>π<sub>G</sub> = 0.07π<sub>M</sub> + 0.85π<sub>G</sub> + 0.10π<sub>L</sub></li>' +
        '<li>π<sub>M</sub> + π<sub>G</sub> + π<sub>L</sub> = 1</li></ul>' +
        '<p class="mb-3 small text-muted">Resolviendo (sustitución o calculadora):</p>' +
        '<div class="row g-2 mb-2">' +
        '<div class="col-4 text-center"><div class="p-2 bg-light rounded"><div class="small text-muted">M</div><strong>0.4924</strong><br><small>49.24%</small></div></div>' +
        '<div class="col-4 text-center"><div class="p-2 bg-light rounded"><div class="small text-muted">G</div><strong>0.3409</strong><br><small>34.09%</small></div></div>' +
        '<div class="col-4 text-center"><div class="p-2 bg-light rounded"><div class="small text-muted">L</div><strong>0.1667</strong><br><small>16.67%</small></div></div>' +
        '</div>' +
        '<p class="mb-0 small">Maxi Palí consolidaría la mayor participación a largo plazo (~49%). Los comercios locales perderían terreno hacia ~17%, aunque el cambio desde π(0) sea gradual.</p>',
      highlight: { type: 'steady' }
    }
  ];

  /* --- Resaltado en tablas --- */

  function clearHighlights() {
    document.querySelectorAll('.hl-active, .hl-active-strong, .hl-result').forEach(function (el) {
      el.classList.remove('hl-active', 'hl-active-strong', 'hl-result');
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

  function highlightVectorRow(row, strong) {
    setHighlight(document.querySelector('.ref-vector [data-v-row="' + row + '"]'), strong);
  }

  function highlightPi1Row(row, strong) {
    setHighlight(document.querySelector('.hl-pi1[data-pi1-row="' + row + '"]'), strong);
  }

  function highlightMatrixCell(row, col, strong) {
    setHighlight(document.querySelector('.ref-matrix [data-m-row="' + row + '"][data-m-col="' + col + '"]'), strong);
  }

  function highlightColumn(col, vectorSource) {
    document.querySelectorAll('.ref-matrix [data-m-col="' + col + '"]').forEach(function (cell) {
      setHighlight(cell, false);
    });
    var th = document.querySelector('.ref-matrix th[data-col="' + col + '"]');
    if (th) th.classList.add('hl-col-header');
    for (var i = 0; i < 3; i++) {
      if (vectorSource === 'pi1') highlightPi1Row(i, false);
      else highlightVectorRow(i, false);
    }
  }

  function highlightTerm(vRow, mRow, mCol, vectorSource) {
    clearHighlights();
    if (vectorSource === 'pi1') highlightPi1Row(vRow, true);
    else highlightVectorRow(vRow, true);
    highlightMatrixCell(mRow, mCol, true);
  }

  function applyStepHighlight(step) {
    clearHighlights();
    var h = step.highlight;
    if (!h || h.type === 'none') return;
    if (step.multiCalcs) {
      /* En pasos con varios cálculos, solo resaltar al pasar el mouse */
      return;
    }
    if (step.col !== undefined && h.type !== 'column') return;

    if (h.type === 'all-data') {
      for (var i = 0; i < 3; i++) highlightVectorRow(i, false);
    } else if (h.type === 'column' || step.col !== undefined) {
      var src = h.vectorSource || step.vectorSource || 'pi0';
      highlightColumn(h.col !== undefined ? h.col : step.col, src);
    } else if (h.type === 'result' && h.period === 1) {
      document.querySelectorAll('.ref-result-pi1').forEach(function (c) {
        c.classList.add('hl-result');
      });
    } else if (h.type === 'steady') {
      document.querySelectorAll('.ref-result-steady').forEach(function (c) {
        c.classList.add('hl-result');
      });
    }
  }

  function updateReferenceVisibility(stepNum) {
    var pi1Block = document.getElementById('exercise-ref-pi1');
    var finalBlock = document.getElementById('exercise-ref-final');
    if (pi1Block) pi1Block.classList.toggle('d-none', stepNum < 6);
    if (finalBlock) finalBlock.classList.toggle('d-none', stepNum < 8);
  }

  /* --- Renderizado --- */

  function renderFlowBadge(label, type) {
    return '<span class="badge badge-flow badge-flow--' + type + '">' + label + '</span>';
  }

  function renderTermsHtml(terms, vectorLabel) {
    return terms.map(function (t, idx) {
      var src = t.vectorSource || 'pi0';
      return '<span class="term-link" data-v-row="' + t.vRow + '" data-m-row="' + t.mRow + '" data-m-col="' + t.mCol + '" data-vector-source="' + src + '" title="Desde ' + t.from + ': ' + vectorLabel + '=' + fmt(t.v, src === 'pi1' ? 4 : 2) + ' × P=' + fmt(t.m, 2) + '">' +
        fmt(t.v, src === 'pi1' ? 4 : 2) + ' × ' + fmt(t.m, 2) +
        '</span>' +
        (idx < terms.length - 1 ? ' <span class="text-muted">+</span> ' : '');
    }).join('');
  }

  function renderCalcBox(calc, compact) {
    var vLabel = calc.vectorLabel || 'π(0)';
    var html = '<div class="calc-box' + (compact ? ' calc-box--compact' : '') + '">';
    if (compact) {
      html += '<p class="small fw-semibold mb-2">' + calc.subTitle + '</p>';
    }
    if (calc.interpret && compact) {
      html += '<p class="small text-muted mb-2">' + calc.interpret + '</p>';
    }
    html += '<p class="small text-muted mb-2"><i class="bi bi-cursor-fill me-1"></i>Pasa el mouse sobre cada término para ver qué números se usan:</p>';
    html += '<div class="d-flex flex-wrap align-items-center gap-2 mb-3 small">';
    html += renderFlowBadge(vLabel, 'vector');
    html += '<span class="text-muted">→</span>';
    html += renderFlowBadge('Columna ' + calc.key, 'matrix');
    html += '<span class="text-muted">→</span>';
    html += renderFlowBadge(calc.result, 'result');
    html += '</div>';
    html += '<p class="mb-2 small fw-semibold">' + calc.key + ' = ' + renderTermsHtml(calc.terms, vLabel) + '</p>';
    html += '<p class="mb-1"><code class="fs-6">' + calc.formula + ' = <strong class="text-success">' + calc.result + '</strong></code></p>';
    html += '<ul class="small mb-0 ps-3">';
    calc.terms.forEach(function (t) {
      html += '<li class="term-link-row" data-v-row="' + t.vRow + '" data-m-row="' + t.mRow + '" data-m-col="' + t.mCol + '" data-vector-source="' + (t.vectorSource || 'pi0') + '">' +
        'Desde <strong>' + t.from + '</strong>: ' + fmt(t.v, t.vectorSource === 'pi1' ? 4 : 2) + ' × ' + fmt(t.m, 2) + ' = <strong>' + fmt(t.product, t.vectorSource === 'pi1' ? 5 : 4) + '</strong></li>';
    });
    html += '<li class="fw-semibold text-success">Suma = ' + calc.result + '</li></ul>';
    if (!compact) {
      html += '<p class="small text-muted mt-2 mb-0">' + calc.interpret + '</p>';
    }
    html += '</div>';
    return html;
  }

  function bindTermHover(panel, step) {
    panel.querySelectorAll('.term-link, .term-link-row').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        highlightTerm(
          parseInt(el.getAttribute('data-v-row'), 10),
          parseInt(el.getAttribute('data-m-row'), 10),
          parseInt(el.getAttribute('data-m-col'), 10),
          el.getAttribute('data-vector-source') || 'pi0'
        );
      });
      el.addEventListener('mouseleave', function () {
        applyStepHighlight(step);
      });
    });
  }

  function renderStepPanel(step) {
    var panel = document.getElementById('exercise-step-panel');
    var counter = document.getElementById('exercise-step-counter');
    var progress = document.getElementById('exercise-step-progress');
    if (!panel) return;

    var html = '<div class="exercise-step-content fade-in">';
    html += step.body || '';

    if (step.intro && !step.multiCalcs) {
      html += '<p class="mb-0 small">' + step.intro + '</p>';
    }

    if (step.terms) {
      html += renderCalcBox(step, false);
    }

    if (step.multiCalcs) {
      html += '<div class="mt-3 d-flex flex-column gap-3">';
      step.multiCalcs.forEach(function (calc) {
        html += renderCalcBox(calc, true);
      });
      html += '</div>';
      html += '<div class="alert alert-success py-2 mt-3 mb-0"><strong>π(2) = [0.46908, 0.34792, 0.18300]</strong><br><span class="small">Comprobación: 0.46908 + 0.34792 + 0.18300 = 1.0000 ✓</span></div>';
    }

    html += '</div>';
    panel.innerHTML = html;

    if (counter) counter.textContent = 'Paso ' + step.num + ' de ' + STEPS.length;
    if (progress) progress.style.width = ((step.num / STEPS.length) * 100) + '%';

    document.getElementById('exercise-step-title').textContent = step.title;

    bindTermHover(panel, step);
    applyStepHighlight(step);
    updateReferenceVisibility(step.num);
    updateNavButtons();
    renderStepList();
  }

  function renderStepList() {
    var list = document.getElementById('exercise-step-list');
    if (!list) return;
    list.innerHTML = STEPS.map(function (s, i) {
      return '<button type="button" class="exercise-step-pill' + (i === currentStep ? ' active' : '') + (i < currentStep ? ' done' : '') + '" data-step-index="' + i + '">' +
        s.num + '</button>';
    }).join('');
    list.querySelectorAll('.exercise-step-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        goToStep(parseInt(btn.getAttribute('data-step-index'), 10));
      });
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

  function initNavigation() {
    var prev = document.getElementById('exercise-prev');
    var next = document.getElementById('exercise-next');
    if (prev) prev.addEventListener('click', function () { goToStep(currentStep - 1); });
    if (next) next.addEventListener('click', function () {
      if (currentStep < STEPS.length - 1) goToStep(currentStep + 1);
    });
    renderStepList();
    goToStep(0);
  }

  function init() {
    if (!document.getElementById('exercise-step-panel')) return;
    initNavigation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
