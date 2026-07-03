/**
 * exercise-guide-networks.js — Guía: ruta más corta (Dijkstra) y MST (Kruskal), Limón
 */
(function () {
  'use strict';

  var currentStep = 0;

  var STEPS = [
    {
      num: 1,
      title: 'Paso 1 — Contexto (Parte 1: ruta más corta)',
      body: '<p class="mb-2">En la red logística del <strong>Puerto de Limón</strong> hay nodos A–F. Debemos encontrar el camino más eficiente del puerto <strong>A</strong> al destino <strong>F</strong>, usando solo la ruta que minimice la distancia total.</p>' +
        '<p class="mb-0">Usaremos el algoritmo de <strong>Dijkstra</strong>: desde el origen, vamos fijando distancias mínimas hasta llegar a F.</p>',
      highlight: ['ctx', 'graph']
    },
    {
      num: 2,
      title: 'Paso 2 — Inicializar y salidas desde A',
      body: '<p class="mb-2">Inicializamos distancias: \\(d[A] = 0\\); todos los demás nodos en <strong>∞</strong> (aún no alcanzados). Desde A evaluamos las tres salidas directas:</p>' +
        '<ul class="small mb-0 ps-3">' +
        '<li>A → B: <strong>7 km</strong></li>' +
        '<li>A → C: <strong>5 km</strong></li>' +
        '<li>A → D: <strong>6 km</strong></li></ul>' +
        '<p class="mt-2 mb-0 small text-muted">Pendientes por visitar: B (7), C (5), D (6). El menor es <strong>C</strong>.</p>',
      highlight: ['graph', 'dijk-a']
    },
    {
      num: 3,
      title: 'Paso 3 — Visitar C (5 km)',
      body: '<p class="mb-0">Elegimos el nodo pendiente con menor distancia: <strong>C</strong> (5 km). Lo marcamos como visitado y fijamos \\(d[C] = 5\\). Aún quedan pendientes B (7) y D (6).</p>',
      highlight: ['dijk-a', 'dijk-c']
    },
    {
      num: 4,
      title: 'Paso 4 — Relajar desde C',
      body: '<p class="mb-2">Desde C (5 km) <strong>relajamos</strong> cada vecino: si \\(d[C] + \\text{peso} &lt; d[\\text{vecino}]\\), actualizamos la distancia.</p>' +
        '<ul class="small mb-0 ps-3">' +
        '<li>C → B: 5 + 2 = <strong>7 km</strong> (empata con A→B; se mantiene 7)</li>' +
        '<li>C → D: 5 + 3 = <strong>8 km</strong> (no mejora el 6 directo desde A)</li>' +
        '<li>C → E: 5 + 6 = <strong>11 km</strong></li>' +
        '<li>C → F: 5 + 4 = <strong>9 km</strong> ← primera ruta conocida al destino F</li></ul>',
      highlight: ['dijk-c', 'dijk-path']
    },
    {
      num: 5,
      title: 'Paso 5 — Comprobar rutas alternativas',
      body: '<p class="mb-2">Dijkstra ya fijó \\(d[F] = 9\\) km al relajar C→F. Para <strong>verificar</strong>, comparamos otras rutas completas A→F:</p>' +
        '<ul class="small mb-0 ps-3">' +
        '<li>A → D → F: 6 + 8 = <strong>14 km</strong> (descartada)</li>' +
        '<li>A → B → E → F: 7 + 4 + 3 = <strong>14 km</strong> (descartada)</li></ul>' +
        '<p class="mt-2 mb-0 small">Ninguna supera los 9 km obtenidos por el algoritmo.</p>',
      highlight: ['dijk-alt']
    },
    {
      num: 6,
      title: 'Paso 6 — Conclusión Parte 1',
      body: '<div class="formula-box text-center py-2 mb-2"><strong>A → C → F</strong><br>Distancia total = <strong>9 km</strong></div>' +
        '<p class="mb-0 small text-muted">Dijkstra responde a un par origen–destino. A continuación conectamos <em>toda</em> la red con el árbol de expansión mínima.</p>',
      highlight: ['dijk-result']
    },
    {
      num: 7,
      title: 'Paso 7 — Contexto (Parte 2: árbol mínimo)',
      body: '<p class="mb-2">El <strong>árbol de expansión mínima (MST)</strong> conecta todos los nodos con el menor peso total posible, sin ciclos. Usamos <strong>Kruskal</strong>: ordenar arcos de menor a mayor e ir agregando si no cierran ciclo.</p>' +
        '<p class="mb-0">Los arcos más baratos del mapa son B–C (2 km) y los de 3 km: C–D y E–F.</p>',
      highlight: ['ctx', 'kruskal']
    },
    {
      num: 8,
      title: 'Paso 8 — Arcos de 2 y 3 km',
      body: '<p class="mb-2">Primero tomamos <strong>B–C (2 km)</strong>.</p>' +
        '<p class="mb-0">Luego los empates de <strong>3 km</strong>: <strong>C–D</strong> y <strong>E–F</strong>. Acumulado: 2 + 3 + 3 = <strong>8 km</strong>. Quedan dos grupos: {B,C,D} y {E,F}.</p>',
      highlight: ['kruskal', 'mst-partial']
    },
    {
      num: 9,
      title: 'Paso 9 — Unir componentes (4 km)',
      body: '<p class="mb-2">Quedan dos grupos: {B,C,D} y {E,F}. Entre los arcos de <strong>4 km</strong> (B–E y C–F), <em>ambos</em> conectan los grupos sin ciclo en este punto.</p>' +
        '<p class="mb-2">Elegimos <strong>C–F</strong> para este desarrollo (el peso total seguiría siendo 17 km con B–E). Acumulado: 8 + 4 = <strong>12 km</strong>. Componente único: {A pendiente, B, C, D, E, F}.</p>' +
        '<p class="mb-0 small text-muted">Nota: en empates puede haber más de un MST óptimo con el mismo peso total.</p>',
      highlight: ['mst-partial', 'mst-edges']
    },
    {
      num: 10,
      title: 'Paso 10 — Conectar el puerto A',
      body: '<p class="mb-2">Falta incluir A. Opciones: A–C (5), A–D (6), A–B (7).</p>' +
        '<p class="mb-0">Elegimos <strong>A–C (5 km)</strong>. Acumulado: 12 + 5 = <strong>17 km</strong>. Todos los nodos quedan conectados sin ciclos.</p>',
      highlight: ['mst-edges']
    },
    {
      num: 11,
      title: 'Paso 11 — Verificación MST',
      body: '<p class="mb-2">Arcos construidos: <strong>B–C, C–D, E–F, C–F, A–C</strong>.</p>' +
        '<ul class="small mb-0 ps-3">' +
        '<li>6 nodos → 5 arcos (propiedad de árbol)</li>' +
        '<li>Sin ciclos cerrados</li>' +
        '<li>Peso total mínimo para conectar toda la red</li></ul>',
      highlight: ['mst-edges', 'mst-result']
    },
    {
      num: 12,
      title: 'Paso 12 — Conclusión gerencial',
      body: '<p class="mb-2"><strong>Parte 1:</strong> envío urgente A→F → ruta A–C–F (9 km).</p>' +
        '<p class="mb-2"><strong>Parte 2:</strong> infraestructura mínima que conecte todo el puerto → MST de 17 km.</p>' +
        '<div class="alert alert-success py-2 mb-0 small">Dijkstra optimiza un trayecto puntual; Kruskal diseña la red mínima global. Son preguntas distintas sobre el mismo mapa.</div>',
      highlight: ['dijk-result', 'mst-result']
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
        if (k === 'dijk-result' || k === 'mst-result') el.classList.add('hl-result');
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
