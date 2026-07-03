/**
 * exercise-guide-goals.js — Guía interactiva: programación por metas (Espiga Dorada)
 */
(function () {
  'use strict';

  var currentStep = 0;

  var STEPS = [
    {
      num: 1,
      title: 'Paso 1 — Variables de decisión',
      body: '<p class="mb-2">La gerencia decide cuántos <strong>lotes semanales</strong> producir de cada línea:</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li>\\(x\\) = lotes de <strong>pan artesanal</strong></li>' +
        '<li>\\(y\\) = lotes de <strong>repostería fina</strong></li></ul>' +
        '<p class="mb-0 small text-muted">A diferencia de la PL clásica, aquí no maximizamos una sola ganancia: perseguimos <strong>metas</strong> en orden de importancia.</p>',
      highlight: ['var-x', 'var-y']
    },
    {
      num: 2,
      title: 'Paso 2 — Funciones de aporte por lote',
      body: '<p class="mb-2">Cada lote aporta recursos según funciones lineales:</p>' +
        '<div class="formula-flow flex-column align-items-start mb-2">' +
        '<span class="formula-chip w-100 text-start">Ganancia: \\(G(x,y) = 30x + 50y\\)</span>' +
        '<span class="formula-chip w-100 text-start">Horas: \\(H(x,y) = 2x + 4y\\)</span>' +
        '<span class="formula-chip w-100 text-start">Energía: \\(E(x,y) = 5x + 8y\\) kWh</span></div>' +
        '<p class="mb-0 small">Estas expresiones son el “motor” del modelo: conectan las decisiones \\(x, y\\) con cada meta.</p>',
      highlight: ['fn-g', 'fn-h', 'fn-e']
    },
    {
      num: 3,
      title: 'Paso 3 — Metas y prioridades',
      body: '<p class="mb-2">La empresa fija tres metas, de mayor a menor urgencia:</p>' +
        '<div class="goal-priority-stack mb-2">' +
        '<div class="goal-priority-item goal-priority-item--p1"><span class="badge bg-danger me-2">P1</span> Ganancia = <strong>exactamente $2200</strong></div>' +
        '<div class="goal-priority-item goal-priority-item--p2"><span class="badge bg-warning text-dark me-2">P2</span> Horas = <strong>exactamente 160</strong></div>' +
        '<div class="goal-priority-item goal-priority-item--p3"><span class="badge bg-info text-dark me-2">P3</span> Energía ≤ <strong>300 kWh</strong></div></div>' +
        '<p class="mb-0 small text-muted">P1 y P2 piden igualdad exacta; P3 es un techo (no queremos pasarnos).</p>',
      highlight: ['goal-p1', 'goal-p2', 'goal-p3']
    },
    {
      num: 4,
      title: 'Paso 4 — Variables de desviación',
      body: '<p class="mb-2">Para medir qué tan lejos estamos de cada meta, introducimos desviaciones:</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li>\\(d_1^-\\): dólares que <em>faltan</em> para la meta de ganancia</li>' +
        '<li>\\(d_1^+\\): dólares que <em>sobran</em></li>' +
        '<li>\\(d_2^-, d_2^+\\): horas de faltante o exceso</li>' +
        '<li>\\(d_3^-\\): kWh por debajo del límite (deseable si la meta es ≤ 300)</li>' +
        '<li>\\(d_3^+\\): kWh consumidos por encima del límite</li></ul>' +
        '<p class="mb-0">La idea: convertir metas “blandas” en <strong>ecuaciones de balance</strong> que siempre cierran.</p>',
      highlight: ['dev']
    },
    {
      num: 5,
      title: 'Paso 5 — Ecuaciones de metas',
      body: '<p class="mb-2">Cada meta se reescribe sumando o restando desviaciones:</p>' +
        '<div class="formula-stack mb-2">' +
        '<div class="formula-box small py-2 mb-2">\\(30x + 50y + d_1^- - d_1^+ = 2200\\)</div>' +
        '<div class="formula-box small py-2 mb-2">\\(2x + 4y + d_2^- - d_2^+ = 160\\)</div>' +
        '<div class="formula-box small py-2 mb-0">\\(5x + 8y + d_3^- - d_3^+ = 300\\)</div></div>' +
        '<p class="mb-0 small">Función objetivo: Min \\(Z = P_1(d_1^- + d_1^+) + P_2(d_2^- + d_2^+) + P_3(d_3^+)\\)</p>' +
        '<p class="mt-2 mb-0 small text-muted"><strong>Orden lexicográfico:</strong> primero minimizar desviaciones P1; luego P2 sin empeorar P1; finalmente P3. Para la meta de techo (≤ 300 kWh) solo penalizamos el exceso \\(d_3^+\\).</p>',
      highlight: ['eq-g', 'eq-h', 'eq-e', 'obj-min']
    },
    {
      num: 6,
      title: 'Paso 6 — Resolver P1 y P2 a la vez',
      body: '<p class="mb-2">Las metas P1 y P2 piden <strong>igualdad exacta</strong>. La forma más económica en costo de desviación es \\(d_1^- = d_1^+ = d_2^- = d_2^+ = 0\\). Queda el sistema:</p>' +
        '<div class="formula-box py-2 mb-2 small text-center">' +
        '\\(30x + 50y = 2200\\)<br>\\(2x + 4y = 160\\)</div>' +
        '<p class="mb-2">Simplificamos dividiendo: \\(3x + 5y = 220\\) y \\(x + 2y = 80\\).</p>' +
        '<p class="mb-1">De la segunda: \\(x = 80 - 2y\\).</p>' +
        '<p class="mb-1">Sustituimos: \\(3(80 - 2y) + 5y = 220 \\Rightarrow 240 - 6y + 5y = 220 \\Rightarrow y = 20\\).</p>' +
        '<p class="mb-0">Entonces \\(x = 80 - 2(20) = \\mathbf{40}\\).</p>',
      highlight: ['eq-g', 'eq-h', 'solve']
    },
    {
      num: 7,
      title: 'Paso 7 — Evaluar la meta P3 (energía)',
      body: '<p class="mb-2">Con \\(x = 40\\) y \\(y = 20\\), evaluamos la función de energía:</p>' +
        '<div class="formula-box py-2 mb-2 small text-center">' +
        '\\(E(40, 20) = 5(40) + 8(20) = 200 + 160 = 360\\) kWh</div>' +
        '<p class="mb-2">La meta era 300 kWh. En la ecuación de meta:</p>' +
        '<p class="mb-0">\\(360 + d_3^- - d_3^+ = 300 \\Rightarrow d_3^+ = \\mathbf{60}\\) kWh de exceso (\\(d_3^- = 0\\) porque estamos por encima del límite).</p>' +
        '<p class="mt-2 mb-0 small text-warning"><i class="bi bi-exclamation-triangle me-1"></i>Compromiso inevitable: cumplir P1 y P2 fuerza un consumo energético mayor al deseado.</p>',
      highlight: ['fn-e', 'eq-e', 'goal-p3']
    },
    {
      num: 8,
      title: 'Paso 8 — Plan de producción óptimo',
      body: '<p class="mb-2">Verificamos las tres metas con el plan encontrado:</p>' +
        '<ul class="small mb-3">' +
        '<li><strong>P1:</strong> \\(G(40,20) = 30(40)+50(20) = 2200\\) ✔ meta exacta</li>' +
        '<li><strong>P2:</strong> \\(H(40,20) = 160\\) ✔ jornada exacta</li>' +
        '<li><strong>P3:</strong> 360 kWh → exceso de 60 kWh sobre 300</li></ul>' +
        '<div class="alert alert-success py-2 mb-0">' +
        '<strong>Producir 40 lotes de pan y 20 de repostería</strong> cada semana.</div>',
      highlight: ['result', 'fn-g', 'fn-h']
    }
  ];

  function clearHighlights() {
    document.querySelectorAll('.prog-fn-card, .goal-priority-item').forEach(function (el) {
      el.classList.remove('hl-active', 'hl-active-strong', 'hl-result');
    });
  }

  function applyHighlight(keys) {
    clearHighlights();
    if (!keys) return;
    keys.forEach(function (k, i) {
      var el = document.querySelector('[data-ref="' + k + '"]');
      if (el) {
        el.classList.add('hl-active');
        if (i === 0) el.classList.add('hl-active-strong');
      }
    });
  }

  function typesetMath(el) {
    if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([el]).catch(function () {});
  }

  function renderStepPanel(step) {
    var panel = document.getElementById('exercise-step-panel');
    if (!panel) return;
    panel.innerHTML = '<div class="exercise-step-content fade-in">' + step.body + '</div>';
    document.getElementById('exercise-step-counter').textContent = 'Paso ' + step.num + ' de ' + STEPS.length;
    document.getElementById('exercise-step-progress').style.width = ((step.num / STEPS.length) * 100) + '%';
    document.getElementById('exercise-step-title').textContent = step.title;
    applyHighlight(step.highlight);
    renderStepList();
    updateNavButtons();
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
    goToStep(0);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
