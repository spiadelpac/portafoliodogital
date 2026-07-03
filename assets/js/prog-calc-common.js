/**
 * prog-calc-common.js — Utilidades compartidas para calculadoras de programación
 */
(function () {
  'use strict';

  function typesetMath(el) {
    if (window.MathJax && MathJax.typesetPromise && el) {
      MathJax.typesetPromise([el]).catch(function () {});
    }
  }

  function calcStep(num, title, body) {
    return '<div class="calc-procedure-step mb-3">' +
      '<div class="d-flex align-items-start gap-2 mb-2">' +
      '<span class="calc-step-num rounded-circle bg-primary text-white fw-semibold flex-shrink-0">' + num + '</span>' +
      '<h4 class="h6 fw-semibold mb-0">' + title + '</h4></div>' +
      '<div class="ps-5 calc-step-body">' + body + '</div></div>';
  }

  function fmtSigned(n) {
    if (n >= 0) return '+' + n;
    return String(n);
  }

  function quadTerm(coef, v, power) {
    if (coef === 0) return '';
    var abs = Math.abs(coef);
    var sign = coef < 0 ? ' - ' : ' + ';
    if (power === 1) return sign + (abs === 1 ? v : abs + v);
    if (power === 2) return sign + (abs === 1 ? v + '^2' : abs + v + '^2');
    return '';
  }

  /** LaTeX: Z = c_x x + c_{x2} x^2 + ... */
  function objZlatex(p) {
    var parts = [];
    if (p.objX) parts.push(p.objX + 'x');
    if (p.objX2) parts.push(p.objX2 + 'x^2');
    if (p.objY) parts.push((parts.length ? (p.objY > 0 ? '+' : '') : '') + p.objY + 'y');
    if (p.objY2) parts.push((p.objY2 > 0 ? '+' : '') + p.objY2 + 'y^2');
    return 'Z = ' + parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  window.ProgCalcCommon = {
    typesetMath: typesetMath,
    calcStep: calcStep,
    fmtSigned: fmtSigned,
    objZlatex: objZlatex
  };
})();
