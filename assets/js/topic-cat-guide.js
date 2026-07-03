/**
 * topic-cat-guide.js — Gato consejero anclado en zonas vacías de cada pestaña
 */
(function () {
  'use strict';

  var SCRIPT_EL = document.currentScript;

  function getScriptEl() {
    return SCRIPT_EL || document.querySelector('script[src*="topic-cat-guide.js"]');
  }

  function getDepth() {
    var script = getScriptEl();
    if (script && script.getAttribute('data-depth')) {
      return parseInt(script.getAttribute('data-depth'), 10);
    }
    var layout = document.querySelector('script[src*="layout.js"]');
    return layout ? parseInt(layout.getAttribute('data-depth') || '2', 10) : 2;
  }

  function pathPrefix(depth) {
    var p = '';
    for (var i = 0; i < depth; i++) p += '../';
    return p;
  }

  function getActivePane() {
    return document.querySelector('.tab-content .tab-pane.active');
  }

  function getActivePaneId() {
    var active = getActivePane();
    if (active && active.id) return active.id;
    return 'hub';
  }

  function pickTip(config, paneId) {
    var tips = config.tips || {};
    if (tips[paneId]) return tips[paneId];
    if (tips.hub) return tips.hub;
    var keys = Object.keys(tips);
    return keys.length ? tips[keys[0]] : '¡Miau! Explora cada pestaña del tema para aprender paso a paso.';
  }

  /** Dónde colocar el hueco del gato según la pestaña activa */
  function getSlotParent(pane) {
    var id = pane.id || '';

    if (id === 'pane-ejercicio') {
      var guideBody = pane.querySelector('.exercise-guide-panel .card-body');
      if (guideBody) return guideBody;
    }

    if (id === 'pane-interpretacion') {
      var interpBody = pane.querySelector('.card .card-body');
      if (interpBody) return interpBody;
    }

    if (id === 'pane-calculadora') {
      return pane;
    }

    if (id === 'pane-teoria') {
      var glossary = pane.querySelector('[data-glossary-id]');
      if (glossary) return glossary.parentElement || pane;
    }

    return pane;
  }

  function ensureSlot(pane) {
    var parent = getSlotParent(pane);
    var slot = parent.querySelector(':scope > .topic-cat-slot');
    if (!slot) {
      slot = document.createElement('div');
      slot.className = 'topic-cat-slot';
      parent.appendChild(slot);
    } else if (slot.parentElement !== parent) {
      parent.appendChild(slot);
    }

    var wide = pane.id !== 'pane-ejercicio';
    slot.classList.toggle('topic-cat-slot--wide', wide);
    slot.classList.toggle('topic-cat-slot--inline', !wide);
    return slot;
  }

  function ensureHubSlot() {
    var container = document.querySelector('#contenido-principal .container');
    if (!container) return null;
    var slot = container.querySelector(':scope > .topic-cat-slot');
    if (!slot) {
      slot = document.createElement('div');
      slot.className = 'topic-cat-slot topic-cat-slot--wide';
      container.appendChild(slot);
    }
    return slot;
  }

  function mountMascot(mascot, pane) {
    var slot = pane ? ensureSlot(pane) : ensureHubSlot();
    if (slot) slot.appendChild(mascot);
  }

  function buildMascot(config, imgSrc, side) {
    var wrap = document.createElement('div');
    wrap.className = 'topic-cat-mascot topic-cat-mascot--' + side;
    wrap.setAttribute('role', 'complementary');
    wrap.setAttribute('aria-label', 'Consejero: ' + (config.label || 'Gato'));

    wrap.innerHTML =
      '<div class="topic-cat-inner">' +
        '<div class="topic-cat-bubble" aria-live="polite">' +
          '<span class="topic-cat-bubble-spark" aria-hidden="true"></span>' +
          '<p class="topic-cat-bubble-text"></p>' +
        '</div>' +
        '<div class="topic-cat-figure">' +
          '<img class="topic-cat-img" src="' + imgSrc + '" alt="Gato consejero" width="88" height="88" decoding="async">' +
          '<span class="topic-cat-name">' + (config.label || '') + '</span>' +
        '</div>' +
      '</div>';

    return wrap;
  }

  function setTip(mascot, text) {
    var el = mascot.querySelector('.topic-cat-bubble-text');
    if (!el) return;
    if (el.textContent && el.textContent === text) return;
    if (el.textContent) mascot.classList.add('topic-cat-mascot--changing');
    el.textContent = text;
    window.setTimeout(function () {
      mascot.classList.remove('topic-cat-mascot--changing');
    }, 350);
  }

  function init() {
    var script = getScriptEl();
    if (!script) return;
    var catId = script.getAttribute('data-cat-id');
    if (!catId || !window.CAT_TIPS || !window.CAT_TIPS[catId]) return;

    var config = window.CAT_TIPS[catId];
    var imgSrc = pathPrefix(getDepth()) + 'gatos/' + config.file;
    var side = config.side || 'right';

    var mascot = document.querySelector('.topic-cat-mascot');
    if (!mascot) {
      mascot = buildMascot(config, imgSrc, side);
    }

    function refresh() {
      var pane = getActivePane();
      mountMascot(mascot, pane);
      setTip(mascot, pickTip(config, getActivePaneId()));
    }

    refresh();

    document.querySelectorAll('[data-bs-toggle="pill"], [data-bs-toggle="tab"]').forEach(function (btn) {
      btn.addEventListener('shown.bs.tab', refresh);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
