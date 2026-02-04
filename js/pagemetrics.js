/**
 * Vida Saudável - pagemetrics.js
 * Atualiza cards de métricas (.metric-card[data-metric]) a partir do store.
 * Incluir em: nutricao.html, exercicios.html, meditacao.html (e relatorios se tiver cards).
 */
(function () {
  'use strict';

  var Store = window.VidaSaudavelStore;
  if (!Store) return;

  function formatVal(metric, value) {
    if (value == null || value === '') return '--';
    if (metric === 'weight') return Number(value).toFixed(1).replace('.', ',');
    if (metric === 'water') return Number(value).toFixed(1).replace('.', ',');
    if (metric === 'calories' && value >= 1000) return (value / 1000).toFixed(1).replace('.', ',') + '';
    return String(value);
  }

  function updateCards() {
    var today = Store.getToday();
    document.querySelectorAll('.metric-card[data-metric]').forEach(function (card) {
      var m = card.dataset.metric;
      var val = m === 'calories' ? today.calories : m === 'water' ? today.waterL : m === 'weight' ? today.weight : m === 'exercise' ? today.exerciseMin : m === 'meditation' ? today.meditationMin : null;
      var vEl = card.querySelector('.metric-value');
      if (!vEl) return;
      if (m === 'macros') {
        var p = today.protein || 0, c = today.carb || 0, f = today.fat || 0;
        vEl.textContent = p + '/' + c + '/' + f;
        var uEl = card.querySelector('.metric-unit');
        if (uEl) uEl.textContent = 'g';
      } else {
        vEl.textContent = formatVal(m, val);
      }
    });
  }

  window.addEventListener('vida-saudavel-update', updateCards);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateCards);
  } else {
    updateCards();
  }
})();
