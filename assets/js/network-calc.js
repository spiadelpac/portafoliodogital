/**
 * network-calc.js — Ruta más corta (Dijkstra) y árbol de expansión mínima (Kruskal)
 */
(function () {
  'use strict';

  var C = window.ProgCalcCommon;
  var calcStep = C ? C.calcStep : function (n, t, b) { return '<div class="mb-3"><strong>' + n + '. ' + t + '</strong>' + b + '</div>'; };
  var typeset = C ? C.typesetMath : function () {};

  var LIMON_EDGES = [
    { a: 'A', b: 'B', w: 7 }, { a: 'A', b: 'C', w: 5 }, { a: 'A', b: 'D', w: 6 },
    { a: 'B', b: 'C', w: 2 }, { a: 'B', b: 'E', w: 4 },
    { a: 'C', b: 'D', w: 3 }, { a: 'C', b: 'E', w: 6 }, { a: 'C', b: 'F', w: 4 },
    { a: 'D', b: 'F', w: 8 }, { a: 'E', b: 'F', w: 3 }
  ];

  function parseNum(str) {
    if (str == null) return NaN;
    var t = String(str).trim().replace(',', '.');
    return t === '' ? NaN : parseFloat(t);
  }

  function parseEdges() {
    var edges = [];
    document.querySelectorAll('#net-edge-body tr').forEach(function (tr) {
      var a = tr.querySelector('.net-a').value.trim().toUpperCase();
      var b = tr.querySelector('.net-b').value.trim().toUpperCase();
      var w = parseNum(tr.querySelector('.net-w').value);
      if (a && b && Number.isFinite(w) && w >= 0) {
        edges.push({ a: a, b: b, w: w });
      }
    });
    return edges;
  }

  function buildAdj(edges) {
    var adj = {};
    edges.forEach(function (e) {
      if (!adj[e.a]) adj[e.a] = [];
      if (!adj[e.b]) adj[e.b] = [];
      adj[e.a].push({ node: e.b, w: e.w });
      adj[e.b].push({ node: e.a, w: e.w });
    });
    return adj;
  }

  function collectNodes(edges) {
    var set = {};
    edges.forEach(function (e) { set[e.a] = true; set[e.b] = true; });
    return Object.keys(set).sort();
  }

  function edgeKey(a, b) {
    return a < b ? a + '-' + b : b + '-' + a;
  }

  function dijkstra(edges, origin, dest) {
    var adj = buildAdj(edges);
    if (!adj[origin] || !adj[dest]) return null;
    var dist = {};
    var prev = {};
    var visited = {};
    var nodes = collectNodes(edges);
    nodes.forEach(function (n) { dist[n] = Infinity; prev[n] = null; });
    dist[origin] = 0;
    var steps = [];

    steps.push({ label: 'Inicio', detail: 'Origen ' + origin + ' con distancia 0.' });

    for (var k = 0; k < nodes.length; k++) {
      var u = null;
      var best = Infinity;
      nodes.forEach(function (n) {
        if (!visited[n] && dist[n] < best) { best = dist[n]; u = n; }
      });
      if (u == null || best === Infinity) break;
      visited[u] = true;
      if (u === dest) {
        steps.push({ label: 'Destino alcanzado', detail: 'Se fija ' + dest + ' con distancia mínima ' + dist[dest] + '.' });
        break;
      }
      var relax = [];
      (adj[u] || []).forEach(function (e) {
        if (visited[e.node]) return;
        var nd = dist[u] + e.w;
        if (nd < dist[e.node]) {
          dist[e.node] = nd;
          prev[e.node] = u;
          relax.push(u + ' → ' + e.node + ': ' + nd);
        }
      });
      if (relax.length) {
        steps.push({ label: 'Desde ' + u + ' (' + dist[u] + ')', detail: relax.join(' · ') });
      }
    }

    if (dist[dest] === Infinity) return null;

    var path = [];
    var cur = dest;
    while (cur != null) {
      path.unshift(cur);
      cur = prev[cur];
    }

    return { distance: dist[dest], path: path, steps: steps, dist: dist };
  }

  function UnionFind(n, idMap) {
    var parent = {};
    var rank = {};
    idMap.forEach(function (id) { parent[id] = id; rank[id] = 0; });
    function find(x) {
      if (parent[x] !== x) parent[x] = find(parent[x]);
      return parent[x];
    }
    function unite(a, b) {
      var ra = find(a);
      var rb = find(b);
      if (ra === rb) return false;
      if (rank[ra] < rank[rb]) parent[ra] = rb;
      else if (rank[ra] > rank[rb]) parent[rb] = ra;
      else { parent[rb] = ra; rank[ra]++; }
      return true;
    }
    return { find: find, unite: unite };
  }

  function kruskal(edges) {
    var sorted = edges.slice().sort(function (x, y) { return x.w - y.w || edgeKey(x.a, x.b).localeCompare(edgeKey(y.a, y.b)); });
    var nodes = collectNodes(edges);
    var uf = UnionFind(nodes.length, nodes);
    var mst = [];
    var total = 0;
    var steps = [];

    sorted.forEach(function (e) {
      if (uf.unite(e.a, e.b)) {
        mst.push(e);
        total += e.w;
        steps.push({ edge: e, action: 'aceptada', total: total });
      } else {
        steps.push({ edge: e, action: 'rechazada (ciclo)', total: total });
      }
    });

    return { mst: mst, total: total, steps: steps, sorted: sorted };
  }

  function pathStr(path) { return path.join(' → '); }

  function renderDijkstraResult(result, origin, dest, unit) {
    var distRows = Object.keys(result.dist).sort().map(function (n) {
      var d = result.dist[n];
      return '<tr><td>' + n + '</td><td>' + (d === Infinity ? '∞' : d) + '</td></tr>';
    }).join('');

    var stepRows = result.steps.map(function (s, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + s.label + '</td><td>' + s.detail + '</td></tr>';
    }).join('');

    var html = calcStep(1, 'Datos del problema',
      '<p class="mb-0">Origen <strong>' + origin + '</strong> · Destino <strong>' + dest + '</strong> · Unidad: ' + unit + '</p>');

    html += calcStep(2, 'Iteraciones de Dijkstra',
      '<div class="table-responsive mb-0"><table class="table table-sm table-bordered mb-2">' +
      '<thead class="table-light"><tr><th>#</th><th>Nodo</th><th>Actualización</th></tr></thead><tbody>' +
      stepRows + '</tbody></table></div>');

    html += calcStep(3, 'Distancias mínimas desde ' + origin,
      '<div class="table-responsive mb-0"><table class="table table-sm table-bordered mb-0">' +
      '<thead class="table-light"><tr><th>Nodo</th><th>Distancia</th></tr></thead><tbody>' +
      distRows + '</tbody></table></div>');

    html += calcStep(4, 'Ruta óptima',
      '<div class="formula-box text-center py-2 mb-0"><strong>' + pathStr(result.path) + '</strong><br>' +
      'Distancia total = <strong>' + result.distance + '</strong> ' + unit + '</div>');

    return html;
  }

  function renderKruskalResult(result, unit) {
    var sortedRows = result.sorted.map(function (e) {
      return '<tr><td>' + e.a + ' – ' + e.b + '</td><td>' + e.w + '</td></tr>';
    }).join('');

    var procRows = result.steps.map(function (s, i) {
      var e = s.edge;
      var cls = s.action.indexOf('aceptada') === 0 ? 'table-success' : 'table-light text-muted';
      return '<tr class="' + cls + '"><td>' + (i + 1) + '</td><td>' + e.a + ' – ' + e.b + ' (' + e.w + ')</td>' +
        '<td>' + (s.action.indexOf('aceptada') === 0 ? '✔ Incluir' : '✘ Ciclo') + '</td><td>' + s.total + '</td></tr>';
    }).join('');

    var mstList = result.mst.map(function (e) { return e.a + '–' + e.b + ' (' + e.w + ')'; }).join(', ');

    var html = calcStep(1, 'Arcos ordenados por peso',
      '<div class="table-responsive mb-0"><table class="table table-sm table-bordered mb-0">' +
      '<thead class="table-light"><tr><th>Arco</th><th>' + unit + '</th></tr></thead><tbody>' +
      sortedRows + '</tbody></table></div>');

    html += calcStep(2, 'Algoritmo de Kruskal (unión–encuentro)',
      '<div class="table-responsive mb-0"><table class="table table-sm table-bordered mb-0">' +
      '<thead class="table-light"><tr><th>#</th><th>Arco</th><th>Decisión</th><th>Acum.</th></tr></thead><tbody>' +
      procRows + '</tbody></table></div>');

    html += calcStep(3, 'Árbol de expansión mínima',
      '<p class="mb-2">' + mstList + '</p>' +
      '<div class="formula-box text-center py-2 mb-0">Peso total = <strong>' + result.total + '</strong> ' + unit + '</div>');

    return html;
  }

  function renderResults(mode, data, origin, dest, unit) {
    var rc = document.getElementById('net-results-container');
    if (!rc) return;
    var html = mode === 'dijkstra' ? renderDijkstraResult(data, origin, dest, unit) : renderKruskalResult(data, unit);
    html += '<div class="alert alert-success mb-0" id="net-summary-alert">';
    if (mode === 'dijkstra') {
      html += '<span class="fw-semibold">Ruta:</span> ' + pathStr(data.path) +
        ' · <span class="fw-semibold">Distancia:</span> ' + data.distance + ' ' + unit;
    } else {
      html += '<span class="fw-semibold">Arcos MST:</span> ' + data.mst.length +
        ' · <span class="fw-semibold">Peso total:</span> ' + data.total + ' ' + unit;
    }
    html += '</div>';
    rc.innerHTML = html;
    typeset(rc);
  }

  function buildEdgeTable(n) {
    var tbody = document.getElementById('net-edge-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (var i = 0; i < n; i++) {
      tbody.innerHTML += '<tr><td><input type="text" class="form-control form-control-sm net-a" placeholder="A"></td>' +
        '<td><input type="text" class="form-control form-control-sm net-b" placeholder="B"></td>' +
        '<td><input type="text" class="form-control form-control-sm net-w" placeholder="0"></td></tr>';
    }
  }

  function fillEdges(edges) {
    buildEdgeTable(edges.length);
    var trs = document.querySelectorAll('#net-edge-body tr');
    edges.forEach(function (e, i) {
      trs[i].querySelector('.net-a').value = e.a;
      trs[i].querySelector('.net-b').value = e.b;
      trs[i].querySelector('.net-w').value = e.w;
    });
  }

  function runCalc() {
    var alerts = document.getElementById('net-alerts');
    var results = document.getElementById('net-results');
    var mode = document.getElementById('net-mode').value;
    var unit = document.getElementById('net-unit').value.trim() || 'km';
    var edges = parseEdges();
    if (alerts) alerts.innerHTML = '';

    if (edges.length < 2) {
      if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">Ingresa al menos 2 arcos con nodos y peso.</div>';
      if (results) results.classList.add('d-none');
      return;
    }

    if (mode === 'dijkstra') {
      var origin = document.getElementById('net-origin').value.trim().toUpperCase();
      var dest = document.getElementById('net-dest').value.trim().toUpperCase();
      if (!origin || !dest) {
        if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">Indica nodo origen y destino.</div>';
        if (results) results.classList.add('d-none');
        return;
      }
      var dr = dijkstra(edges, origin, dest);
      if (!dr) {
        if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">No hay ruta entre ' + origin + ' y ' + dest + ' (revisa nodos y arcos).</div>';
        if (results) results.classList.add('d-none');
        return;
      }
      renderResults('dijkstra', dr, origin, dest, unit);
    } else {
      var kr = kruskal(edges);
      if (kr.mst.length < collectNodes(edges).length - 1) {
        if (alerts) alerts.innerHTML = '<div class="alert alert-warning py-2 small">La red no es conexa; el MST no conecta todos los nodos.</div>';
      }
      renderResults('kruskal', kr, null, null, unit);
    }

    if (results) {
      results.classList.remove('d-none');
      results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function loadExample() {
    fillEdges(LIMON_EDGES);
    document.getElementById('net-mode').value = 'dijkstra';
    document.getElementById('net-origin').value = 'A';
    document.getElementById('net-dest').value = 'F';
    document.getElementById('net-unit').value = 'km';
    toggleModeFields();
    document.getElementById('net-alerts').innerHTML = '';
    runCalc();
  }

  function toggleModeFields() {
    var isD = document.getElementById('net-mode').value === 'dijkstra';
    document.getElementById('net-dijkstra-fields').classList.toggle('d-none', !isD);
  }

  function init() {
    if (!document.getElementById('net-edge-body')) return;
    buildEdgeTable(6);
    document.getElementById('net-apply-rows').addEventListener('click', function () {
      var n = parseInt(document.getElementById('net-num-rows').value, 10);
      if (n >= 2 && n <= 20) buildEdgeTable(n);
    });
    document.getElementById('net-mode').addEventListener('change', toggleModeFields);
    document.getElementById('btn-net-calc').addEventListener('click', runCalc);
    document.getElementById('btn-net-example').addEventListener('click', loadExample);
    document.getElementById('btn-net-clear').addEventListener('click', function () {
      buildEdgeTable(6);
      document.getElementById('net-origin').value = '';
      document.getElementById('net-dest').value = '';
      document.getElementById('net-unit').value = '';
      document.getElementById('net-alerts').innerHTML = '';
      document.getElementById('net-results').classList.add('d-none');
    });
    toggleModeFields();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
