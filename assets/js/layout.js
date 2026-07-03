/**
 * layout.js — Inyecta navbar y footer reutilizables según profundidad de ruta
 *
 * Uso: <script src="..." data-depth="0" data-active="home"></script>
 *   depth: 0 = raíz, 2 = temas/cadenas-markov/
 *   active: "home" | "resumen" (opcional; en páginas de tema no se resalta ningún enlace)
 */

(function () {
  'use strict';

  var script = document.currentScript;
  var depth = parseInt(script.getAttribute('data-depth') || '0', 10);
  var active = script.getAttribute('data-active') || '';
  var prefix = '';
  for (var d = 0; d < depth; d++) prefix += '../';

  var navItems = [
    { id: 'home', label: 'Inicio', href: prefix + 'index.html', icon: 'bi-house' },
    {
      id: 'resumen',
      label: 'Resumen Ejecutivo de las Exposiciones',
      labelShort: 'Resumen Ejecutivo',
      href: prefix + 'resumen-exposiciones.html',
      icon: 'bi-journal-richtext'
    }
  ];

  function buildNavbar() {
    var links = navItems.map(function (item) {
      var isActive = active && item.id === active;
      var labelHtml = item.labelShort
        ? '<span class="d-none d-xl-inline">' + item.label + '</span><span class="d-inline d-xl-none">' + item.labelShort + '</span>'
        : item.label;
      return (
        '<li class="nav-item">' +
          '<a class="nav-link' + (isActive ? ' active' : '') + '" href="' + item.href + '">' +
            '<i class="bi ' + item.icon + ' me-1"></i>' + labelHtml +
          '</a>' +
        '</li>'
      );
    }).join('');

    return (
      '<nav class="navbar navbar-expand-lg navbar-dark bg-primary sticky-top shadow-sm" aria-label="Navegación principal">' +
        '<div class="container">' +
          '<a class="navbar-brand d-flex align-items-center gap-2" href="' + prefix + 'index.html">' +
            '<span class="logo-badge">MQ</span>' +
            '<span class="d-none d-sm-inline fw-semibold">Métodos Cuantitativos</span>' +
          '</a>' +
          '<button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Abrir menú">' +
            '<span class="navbar-toggler-icon"></span>' +
          '</button>' +
          '<div class="collapse navbar-collapse" id="mainNavbar">' +
            '<ul class="navbar-nav ms-auto">' + links + '</ul>' +
          '</div>' +
        '</div>' +
      '</nav>'
    );
  }

  function buildFooter() {
    return (
      '<footer class="site-footer mt-auto py-4">' +
        '<div class="container text-center">' +
          '<p class="mb-1 fw-medium">Portafolio Digital &mdash; Métodos Cuantitativos para la Toma de Decisiones</p>' +
          '<p class="mb-2 small text-white-50">Herramienta interactiva de estudio. Todos los cálculos se realizan en el navegador.</p>' +
          '<hr class="border-light border-opacity-25 my-3 mx-auto" style="max-width:320px">' +
          '<p class="mb-1 small"><strong>Deymer Jiménez Cordero</strong></p>' +
          '<p class="mb-1 small text-white-50">Informática Empresarial</p>' +
          '<p class="mb-0 small text-white-50">HTML de este portafolio desarrollado por el autor.</p>' +
        '</div>' +
      '</footer>'
    );
  }

  var navbarEl = document.getElementById('site-navbar');
  var footerEl = document.getElementById('site-footer');

  if (navbarEl) navbarEl.innerHTML = buildNavbar();
  if (footerEl) footerEl.innerHTML = buildFooter();
})();
