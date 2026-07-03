/**
 * exercise-guide-nonlinear.js — Guía interactiva: programación no lineal (productos A y B)
 */
(function () {
  'use strict';

  var currentStep = 0;

  var STEPS = [
    {
      num: 1,
      title: 'Paso 1 — Entender qué se optimiza',
      body: '<p class="mb-2">Una fábrica produce dos productos: <strong>A</strong> y <strong>B</strong>. Del enunciado: ingreso por ventas con rendimiento decreciente → \\(I_A = 40x - x^2\\), \\(I_B = 50y - 2y^2\\); costos unitarios \\(C_A = 5x\\), \\(C_B = 8y\\).</p>' +
        '<p class="mb-2">No buscamos “más unidades siempre”, sino el punto donde el <em>beneficio marginal</em> deja de compensar.</p>' +
        '<p class="mb-0 small text-muted"><i class="bi bi-cursor-fill me-1"></i>Los bloques resaltados son las piezas del modelo que usaremos en los siguientes pasos.</p>',
      highlight: ['income-a', 'income-b']
    },
    {
      num: 2,
      title: 'Paso 2 — Restar costos y armar el beneficio',
      body: '<p class="mb-2">El beneficio no es solo lo que entra por ventas: hay que restar el costo de producción.</p>' +
        '<div class="formula-flow mb-2">' +
        '<span class="formula-chip">Ingreso A</span><span class="formula-op">−</span><span class="formula-chip formula-chip--cost">Costo A = 5x</span>' +
        '<span class="formula-op">→</span><span class="formula-chip formula-chip--result">35x − x²</span></div>' +
        '<div class="formula-flow mb-0">' +
        '<span class="formula-chip">Ingreso B</span><span class="formula-op">−</span><span class="formula-chip formula-chip--cost">Costo B = 8y</span>' +
        '<span class="formula-op">→</span><span class="formula-chip formula-chip--result">42y − 2y²</span></div>',
      highlight: ['cost-a', 'cost-b', 'part-a', 'part-b']
    },
    {
      num: 3,
      title: 'Paso 3 — Función objetivo completa',
      body: '<p class="mb-2">Sumamos ambas contribuciones. Esta es la función que queremos <strong>maximizar</strong>:</p>' +
        '<div class="alert alert-light border py-2 small mb-2">' +
        '\\[Z(x,y) = (40x - x^2 - 5x) + (50y - 2y^2 - 8y)\\]' +
        '</div>' +
        '<p class="mb-2">Agrupando términos semejantes (\\(40x - x^2 - 5x = 35x - x^2\\), etc.):</p>' +
        '<div class="formula-box text-center py-2 mb-0">' +
        '<strong>Max Z = 35x − x² + 42y − 2y²</strong></div>',
      highlight: ['obj']
    },
    {
      num: 4,
      title: 'Paso 4 — Restricciones del taller',
      body: '<p class="mb-2">La fábrica no puede producir cualquier cantidad: hay límites de máquina y materia prima. Se modelan como <strong>desigualdades lineales</strong>:</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li>Horas de máquina: cada unidad de A usa 2 h y de B usa 3 h → \\(2x + 3y \\leq 120\\)</li>' +
        '<li>Materia prima: \\(x + 2y \\leq 80\\)</li>' +
        '<li>No negatividad: \\(x \\geq 0,\\; y \\geq 0\\)</li></ul>' +
        '<p class="mb-0 small text-muted">Primero resolveremos el problema <em>sin</em> restricciones; luego comprobaremos si el punto obtenido cabe aquí.</p>',
      highlight: ['r1', 'r2', 'nn']
    },
    {
      num: 5,
      title: 'Paso 5 — Derivada parcial respecto a x',
      body: '<p class="mb-2">En un máximo interior, la pendiente de \\(Z\\) respecto a \\(x\\) debe ser cero. Separamos la parte que depende de \\(x\\):</p>' +
        '<div class="formula-box py-2 mb-2 small text-center">\\(f(x) = 35x - x^2\\)</div>' +
        '<p class="mb-2">Derivamos e igualamos a cero:</p>' +
        '<p class="mb-1">\\(\\dfrac{\\partial Z}{\\partial x} = 35 - 2x = 0\\)</p>' +
        '<p class="mb-0">Despejando: \\(2x = 35 \\Rightarrow \\mathbf{x = 17.5}\\)</p>',
      highlight: ['deriv-x', 'obj']
    },
    {
      num: 6,
      title: 'Paso 6 — Derivada parcial respecto a y',
      body: '<p class="mb-2">Hacemos lo mismo con la parte que depende de \\(y\\):</p>' +
        '<div class="formula-box py-2 mb-2 small text-center">\\(f(y) = 42y - 2y^2\\)</div>' +
        '<p class="mb-1">\\(\\dfrac{\\partial Z}{\\partial y} = 42 - 4y = 0\\)</p>' +
        '<p class="mb-0">\\(4y = 42 \\Rightarrow \\mathbf{y = 10.5}\\)</p>' +
        '<p class="mt-2 mb-0 small text-success"><i class="bi bi-lightbulb me-1"></i>Candidato sin restricciones: (17.5, 10.5). Como \\(\\partial^2 Z/\\partial x^2 = -2 &lt; 0\\) y \\(\\partial^2 Z/\\partial y^2 = -4 &lt; 0\\), es un <strong>máximo</strong> (curvas cóncavas hacia abajo).</p>',
      highlight: ['deriv-y', 'obj']
    },
    {
      num: 7,
      title: 'Paso 7 — ¿Cumple las restricciones?',
      body: '<p class="mb-2">Sustituimos \\(x = 17.5\\) y \\(y = 10.5\\) en cada restricción:</p>' +
        '<div class="calc-box calc-box--compact mb-2">' +
        '<p class="small mb-1"><strong>Restricción 1:</strong> \\(2(17.5) + 3(10.5) = 35 + 31.5 = 66.5 \\leq 120\\) ✔</p>' +
        '<p class="small mb-0"><strong>Restricción 2:</strong> \\(17.5 + 2(10.5) = 38.5 \\leq 80\\) ✔</p></div>' +
        '<p class="mb-0">Como el punto cumple todo, <strong>no hace falta buscar en la frontera</strong>: el óptimo restringido coincide con el libre.</p>',
      highlight: ['r1', 'r2', 'check']
    },
    {
      num: 8,
      title: 'Paso 8 — Beneficio máximo Z*',
      body: '<p class="mb-2">Evaluamos \\(Z\\) en el óptimo:</p>' +
        '<div class="formula-box py-2 mb-2 small">' +
        '\\[Z^* = 35(17.5) - (17.5)^2 + 42(10.5) - 2(10.5)^2\\]' +
        '\\[= 612.5 - 306.25 + 441 - 220.5 = \\mathbf{526.75}\\]</div>' +
        '<div class="alert alert-success py-2 mb-0 small">' +
        '<strong>Respuesta:</strong> producir <strong>17.5</strong> unidades de A y <strong>10.5</strong> de B, con beneficio máximo de <strong>$526.75</strong>.</div>',
      highlight: ['obj', 'result']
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
