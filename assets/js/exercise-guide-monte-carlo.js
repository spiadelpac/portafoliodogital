/**
 * exercise-guide-monte-carlo.js — Guía Parte A: tiempos de inspección (Limón)
 */
(function () {
  'use strict';

  var currentStep = 0;

  var STEPS = [
    {
      num: 1,
      title: 'Paso 1 — Contexto operativo',
      body: '<p class="mb-2">En la <strong>Terminal de Aduanas de Limón</strong>, los contenedores inspeccionados tardan tiempos muy variables (15 a 60 min), lo que genera filas en las casetas.</p>' +
        '<p class="mb-0">Del historial de <strong>100 contenedores</strong> construiremos la distribución empírica y simularemos los próximos <strong>10</strong> con números aleatorios dados.</p>',
      highlight: ['ctx']
    },
    {
      num: 2,
      title: 'Paso 2 — Probabilidades P(x)',
      body: '<p class="mb-2">Dividimos cada frecuencia entre 100:</p>' +
        '<ul class="small mb-0 ps-3">' +
        '<li>15 min → 20/100 = <strong>0.20</strong></li>' +
        '<li>30 min → 40/100 = <strong>0.40</strong></li>' +
        '<li>45 min → 30/100 = <strong>0.30</strong></li>' +
        '<li>60 min → 10/100 = <strong>0.10</strong></li></ul>',
      highlight: ['hist', 'prob']
    },
    {
      num: 3,
      title: 'Paso 3 — Probabilidad acumulada y rangos',
      body: '<p class="mb-2">Acumulamos y asignamos rangos del 1 al 100. Regla: <strong>límite superior = probabilidad acumulada × 100</strong> (entero).</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li>15 min: 0.20 × 100 = 20 → rango <strong>1 – 20</strong></li>' +
        '<li>30 min: (0.20 + 0.40) × 100 = 60 → rango <strong>21 – 60</strong></li>' +
        '<li>45 min: 0.90 × 100 = 90 → rango <strong>61 – 90</strong></li>' +
        '<li>60 min: 1.00 × 100 = 100 → rango <strong>91 – 100</strong></li></ul>' +
        '<div class="table-responsive"><table class="table table-sm table-bordered mb-0">' +
        '<thead class="table-light"><tr><th>x</th><th>Acum.</th><th>Rango RN</th></tr></thead><tbody>' +
        '<tr><td>15</td><td>0.20</td><td>1 – 20</td></tr>' +
        '<tr><td>30</td><td>0.60</td><td>21 – 60</td></tr>' +
        '<tr><td>45</td><td>0.90</td><td>61 – 90</td></tr>' +
        '<tr><td>60</td><td>1.00</td><td>91 – 100</td></tr></tbody></table></div>',
      highlight: ['range']
    },
    {
      num: 4,
      title: 'Paso 4 — Valor esperado teórico E(X)',
      body: '<div class="formula-box text-center py-2 mb-2">\\[E(X) = \\sum x \\cdot P(x)\\]</div>' +
        '<p class="mb-1 small">\\(E(X) = 15(0.20) + 30(0.40) + 45(0.30) + 60(0.10)\\)</p>' +
        '<p class="mb-2 small">\\(= 3 + 12 + 13.5 + 6 = 34.5\\) minutos</p>' +
        '<div class="formula-box text-center py-2 mb-0">\\[E(X) = 34.5 \\text{ minutos}\\]</div>',
      highlight: ['expected']
    },
    {
      num: 5,
      title: 'Paso 5 — Simular 10 eventos',
      body: '<p class="mb-2"><strong>RN</strong> = número aleatorio entero del 1 al 100. Valores dados: 25, 88, 12, 65, 92, 8, 45, 73, 19, 54</p>' +
        '<div class="table-responsive mb-0"><table class="table table-sm table-bordered small">' +
        '<thead class="table-light"><tr><th>RN</th><th>Rango</th><th>x (min)</th></tr></thead><tbody>' +
        '<tr><td>25</td><td>21–60</td><td><strong>30</strong></td></tr>' +
        '<tr><td>88</td><td>61–90</td><td><strong>45</strong></td></tr>' +
        '<tr><td>12</td><td>1–20</td><td><strong>15</strong></td></tr>' +
        '<tr><td>65</td><td>61–90</td><td><strong>45</strong></td></tr>' +
        '<tr><td>92</td><td>91–100</td><td><strong>60</strong></td></tr>' +
        '<tr><td>8</td><td>1–20</td><td><strong>15</strong></td></tr>' +
        '<tr><td>45</td><td>21–60</td><td><strong>30</strong></td></tr>' +
        '<tr><td>73</td><td>61–90</td><td><strong>45</strong></td></tr>' +
        '<tr><td>19</td><td>1–20</td><td><strong>15</strong></td></tr>' +
        '<tr><td>54</td><td>21–60</td><td><strong>30</strong></td></tr>' +
        '</tbody></table></div>',
      highlight: ['sim']
    },
    {
      num: 6,
      title: 'Paso 6 — Frecuencias simuladas',
      body: '<p class="mb-2">Conteo de los 10 valores simulados:</p>' +
        '<div class="table-responsive mb-2"><table class="table table-sm table-bordered small">' +
        '<thead class="table-light"><tr><th>x (min)</th><th>Frecuencia</th></tr></thead><tbody>' +
        '<tr><td>15</td><td>3</td></tr><tr><td>30</td><td>3</td></tr><tr><td>45</td><td>3</td></tr><tr><td>60</td><td>1</td></tr>' +
        '</tbody></table></div>' +
        '<p class="mb-0">Hubo un valor extremo de <strong>60 min</strong> que podría saturar la caseta, aunque la muestra sea pequeña.</p>',
      highlight: ['sim', 'result']
    },
    {
      num: 7,
      title: 'Paso 7 — Promedio simulado',
      body: '<p class="mb-1">Total = \\(3\\cdot15 + 3\\cdot30 + 3\\cdot45 + 1\\cdot60 = 330\\)</p>' +
        '<div class="formula-box text-center py-2 mb-0">\\[\\bar{X}_{sim} = \\dfrac{330}{10} = 33 \\text{ min}\\]</div>',
      highlight: ['result']
    },
    {
      num: 8,
      title: 'Paso 8 — Conclusión gerencial (Parte A)',
      body: '<p class="mb-2">El promedio simulado (<strong>33 min</strong>) queda <strong>por debajo</strong> del teórico (34.5 min) porque los trámites rápidos (15 min) compensaron el valor atípico de 60 min.</p>' +
        '<div class="alert alert-success py-2 mb-2 small">Con solo 10 corridas el resultado puede diferir de \\(E(X)\\); la simulación muestra la variabilidad real del turno.</div>' +
        '<p class="mb-0 small text-muted"><i class="bi bi-arrow-right-circle me-1"></i>Las <strong>Partes B y C</strong> del mismo taller (marchamos y mantenimiento) usan los mismos pasos con otros datos. Sus resultados están resumidos al final de esta pestaña y desarrollados en <strong>Interpretación</strong> y <strong>Calculadora</strong>.</p>',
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
    if (!keys) return;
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
    if (window.MathJax && MathJax.typesetPromise && body) MathJax.typesetPromise([body]).catch(function () {});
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
    if (tabBtn) tabBtn.addEventListener('shown.bs.tab', typesetGuide);
    goToStep(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
