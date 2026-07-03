/**
 * exercise-guide-integer.js — Guía interactiva: programación entera pura (taller textil)
 */
(function () {
  'use strict';

  var currentStep = 0;

  var STEPS = [
    {
      num: 1,
      title: 'Paso 1 — Definir las variables',
      body: '<p class="mb-2">El taller confecciona prendas <strong>completas</strong>: no se pueden producir 2.7 camisas. Por eso las variables son enteras:</p>' +
        '<ul class="small mb-0 ps-3">' +
        '<li>\\(x_1\\) = número de <strong>camisas</strong> a producir esta semana</li>' +
        '<li>\\(x_2\\) = número de <strong>pantalones</strong> a producir esta semana</li></ul>',
      highlight: ['var-x1', 'var-x2']
    },
    {
      num: 2,
      title: 'Paso 2 — Función objetivo',
      body: '<p class="mb-2">Queremos maximizar la ganancia total. Cada prenda aporta un monto fijo:</p>' +
        '<div class="formula-box text-center py-3 mb-2">' +
        '<strong>Max Z(x₁, x₂) = 60x₁ + 50x₂</strong></div>' +
        '<p class="mb-0 small text-muted">Es lineal: duplicar camisas duplica su contribución a \\(Z\\), sin rendimientos decrecientes.</p>',
      highlight: ['obj']
    },
    {
      num: 3,
      title: 'Paso 3 — Restricciones como funciones',
      body: '<p class="mb-2">Cada recurso limita lo que se puede usar. Lo consumido no puede superar lo disponible:</p>' +
        '<div class="formula-stack mb-2">' +
        '<div class="prog-fn-card-inline" data-ref="r1"><strong>Tela:</strong> \\(x_1 + 2x_2 \\leq 10\\)</div>' +
        '<div class="prog-fn-card-inline" data-ref="r2"><strong>Tiempo:</strong> \\(2x_1 + x_2 \\leq 11\\)</div>' +
        '<div class="prog-fn-card-inline" data-ref="r3"><strong>Botones:</strong> \\(x_1 + x_2 \\leq 9\\)</div></div>' +
        '<p class="mb-0">Además: \\(x_1, x_2 \\geq 0\\) y <strong>enteros</strong>.</p>',
      highlight: ['r1', 'r2', 'r3', 'nn']
    },
    {
      num: 4,
      title: 'Paso 4 — Fronteras: de desigualdad a recta',
      body: '<p class="mb-2">Para graficar, igualamos cada restricción activa a su límite (la recta frontera):</p>' +
        '<ul class="small mb-2 ps-3">' +
        '<li><strong>R1 (tela):</strong> \\(x_1 + 2x_2 = 10\\) → si \\(x_1 = 0\\): \\(x_2 = 5\\); si \\(x_2 = 0\\): \\(x_1 = 10\\)</li>' +
        '<li><strong>R2 (tiempo):</strong> \\(2x_1 + x_2 = 11\\) → si \\(x_1 = 0\\): \\(x_2 = 11\\); si \\(x_2 = 0\\): \\(x_1 = 5.5\\)</li>' +
        '<li><strong>R3 (botones):</strong> \\(x_1 + x_2 = 9\\) → si \\(x_1 = 0\\): \\(x_2 = 9\\); si \\(x_2 = 0\\): \\(x_1 = 9\\)</li></ul>' +
        '<p class="mb-0 small">La región factible es el polígono donde se cumplen <em>todas</em> las desigualdades a la vez.</p>',
      highlight: ['r1', 'r2', 'r3']
    },
    {
      num: 5,
      title: 'Paso 5 — Intersección tela ∩ tiempo',
      body: '<p class="mb-2">El vértice más prometedor suele estar donde se cruzan dos restricciones “apretadas”. Resolvemos R1 y R2:</p>' +
        '<p class="mb-1">De R2 despejamos: \\(x_2 = 11 - 2x_1\\)</p>' +
        '<p class="mb-1">Sustituimos en R1: \\(x_1 + 2(11 - 2x_1) = 10\\)</p>' +
        '<p class="mb-1">\\(x_1 + 22 - 4x_1 = 10 \\Rightarrow -3x_1 = -12 \\Rightarrow x_1 = 4\\)</p>' +
        '<p class="mb-0">\\(x_2 = 11 - 2(4) = \\mathbf{3}\\) → punto candidato <strong>(4, 3)</strong></p>',
      highlight: ['r1', 'r2', 'vertex']
    },
    {
      num: 6,
      title: 'Paso 6 — ¿Es factible para botones?',
      body: '<p class="mb-2">Comprobamos la tercera restricción en (4, 3):</p>' +
        '<div class="formula-box py-2 mb-2 text-center small">' +
        '\\(x_1 + x_2 = 4 + 3 = 7 \\leq 9\\) ✔</div>' +
        '<p class="mb-0">El punto está dentro de la región. Como \\(x_1\\) y \\(x_2\\) son <strong>enteros</strong>, no hace falta redondear: (4, 3) ya es solución entera válida.</p>',
      highlight: ['r3', 'vertex']
    },
    {
      num: 7,
      title: 'Paso 7 — Evaluar Z en los vértices clave',
      body: '<p class="mb-2">Evaluamos la función objetivo en los vértices factibles más relevantes:</p>' +
        '<div class="vertex-eval-stack mb-2">' +
        '<div class="vertex-eval-item" data-ref="v00"><span class="vertex-point">(0, 0)</span> → \\(Z = 60(0)+50(0) = 0\\)</div>' +
        '<div class="vertex-eval-item" data-ref="v50"><span class="vertex-point">(5, 0)</span> → \\(Z = 60(5) = 300\\) ✔ entero</div>' +
        '<div class="vertex-eval-item" data-ref="v55"><span class="vertex-point">(5.5, 0)</span> → \\(Z = 330\\) <span class="text-muted">(no entero en x₁)</span></div>' +
        '<div class="vertex-eval-item" data-ref="v05"><span class="vertex-point">(0, 5)</span> → \\(Z = 50(5) = 250\\)</div>' +
        '<div class="vertex-eval-item vertex-eval-item--best" data-ref="v43"><span class="vertex-point">(4, 3)</span> → \\(Z = 60(4)+50(3) = 240+150 = \\mathbf{390}\\) ★</div></div>' +
        '<p class="mb-0 small text-success"><i class="bi bi-trophy me-1"></i>El mayor valor entero factible es <strong>$390</strong> en (4, 3). Como el óptimo del relajamiento continuo \\((4,3)\\) ya es entero, no hace falta branch-and-bound en este caso.</p>',
      highlight: ['obj', 'vertex', 'v43']
    },
    {
      num: 8,
      title: 'Paso 8 — Verificación y conclusión',
      body: '<p class="mb-2">Confirmamos el plan (4 camisas, 3 pantalones) en cada recurso:</p>' +
        '<ul class="small mb-3">' +
        '<li><strong>Tela:</strong> \\(4 + 2(3) = 10\\) — usa todo (cuello de botella) ✔</li>' +
        '<li><strong>Tiempo:</strong> \\(2(4) + 3 = 11\\) — usa todo (cuello de botella) ✔</li>' +
        '<li><strong>Botones:</strong> \\(4 + 3 = 7 \\leq 9\\) — sobran 2 cajas ✔</li></ul>' +
        '<div class="alert alert-success py-2 mb-0">' +
        '<strong>Producir 4 camisas y 3 pantalones</strong> por semana · Ganancia máxima <strong>$390</strong>.</div>',
      highlight: ['result', 'r1', 'r2']
    }
  ];

  function clearHighlights() {
    document.querySelectorAll('.prog-fn-card, .prog-fn-card-inline, .vertex-eval-item').forEach(function (el) {
      el.classList.remove('hl-active', 'hl-active-strong', 'hl-result');
    });
  }

  function applyHighlight(keys) {
    clearHighlights();
    if (!keys) return;
    keys.forEach(function (k, i) {
      document.querySelectorAll('[data-ref="' + k + '"]').forEach(function (el) {
        el.classList.add('hl-active');
        if (i === 0) el.classList.add('hl-active-strong');
      });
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
