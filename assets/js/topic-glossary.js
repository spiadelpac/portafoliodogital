/**
 * topic-glossary.js — Glosario modal reutilizable por tema
 * Uso: <div data-glossary-id="markov"></div> + glossary-data.js
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s);
  }

  function buildPreview(preview) {
    if (!preview || !preview.length) return '';
    return '<div class="row g-2 small">' + preview.map(function (p) {
      return '<div class="col-md-4"><div class="p-2 bg-light rounded h-100"><strong>' + p.html +
        '</strong> — ' + esc(p.label) + '</div></div>';
    }).join('') + '</div>';
  }

  function buildSections(sections) {
    return sections.map(function (sec) {
      var terms = sec.terms.map(function (t) {
        return '<dt>' + t.dt + '</dt><dd>' + t.dd + '</dd>';
      }).join('');
      return '<h3 class="h6 text-primary mt-3 mb-2">' + esc(sec.title) + '</h3>' +
        '<dl class="glossary-dl mb-4">' + terms + '</dl>';
    }).join('');
  }

  function buildCard(cfg) {
    var id = cfg.id;
    return '<div class="card border-0 shadow-sm topic-glossary-card">' +
      '<div class="card-body p-4">' +
      '<div class="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">' +
      '<div><h3 class="h5 text-primary mb-2">Simbolología y abreviaciones</h3>' +
      '<p class="small text-muted mb-0">' + esc(cfg.intro) + '</p></div>' +
      '<button type="button" class="btn btn-outline-primary btn-sm flex-shrink-0" data-bs-toggle="modal" data-bs-target="#glossary-modal-' + id + '">' +
      '<i class="bi bi-journal-bookmark me-1"></i>Consultar glosario</button></div>' +
      buildPreview(cfg.preview) +
      '</div></div>';
  }

  function buildModal(cfg) {
    var sections = cfg.sections;
    if (sections.length && sections[sections.length - 1].terms) {
      sections[sections.length - 1]._last = true;
    }
    var body = '<p class="small text-muted">' + esc(cfg.modalIntro || cfg.intro) + '</p>' +
      sections.map(function (sec, i) {
        var terms = sec.terms.map(function (t) {
          return '<dt>' + t.dt + '</dt><dd>' + t.dd + '</dd>';
        }).join('');
        var mb = i === sections.length - 1 ? ' mb-0' : ' mb-4';
        return '<h3 class="h6 text-primary mt-3 mb-2">' + esc(sec.title) + '</h3>' +
          '<dl class="glossary-dl' + mb + '">' + terms + '</dl>';
      }).join('');

    return '<div class="modal fade topic-glossary-modal" id="glossary-modal-' + cfg.id + '" tabindex="-1" aria-labelledby="glossary-title-' + cfg.id + '" aria-hidden="true">' +
      '<div class="modal-dialog modal-dialog-scrollable modal-lg">' +
      '<div class="modal-content">' +
      '<div class="modal-header">' +
      '<h2 class="modal-title h5 font-serif text-primary" id="glossary-title-' + cfg.id + '">' +
      '<i class="bi bi-journal-bookmark me-2"></i>Glosario — ' + esc(cfg.title) + '</h2>' +
      '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div>' +
      '<div class="modal-body glossary-modal-body">' + body + '</div>' +
      '<div class="modal-footer"><button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cerrar</button></div>' +
      '</div></div></div>';
  }

  function mount(el) {
    var id = el.getAttribute('data-glossary-id');
    var registry = window.GlossaryRegistry;
    if (!id || !registry || !registry[id]) return;
    var cfg = registry[id];
    cfg.id = id;
    el.innerHTML = buildCard(cfg) + buildModal(cfg);
    var modal = document.getElementById('glossary-modal-' + id);
    if (modal) {
      modal.addEventListener('shown.bs.modal', function () {
        var body = modal.querySelector('.glossary-modal-body');
        if (window.MathJax && MathJax.typesetPromise && body) {
          MathJax.typesetPromise([body]).catch(function () {});
        }
      });
    }
    if (window.MathJax && MathJax.typesetPromise) {
      MathJax.typesetPromise([el]).catch(function () {});
    }
  }

  function initAll() {
    document.querySelectorAll('[data-glossary-id]').forEach(mount);
  }

  window.TopicGlossary = { mount: mount, initAll: initAll };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
