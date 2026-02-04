/**
 * Vida Saudável - dashboard.js
 * Usado em: index.html
 * Atualiza cards de métricas, água e gráficos a partir do store.
 */
(function () {
  'use strict';

  var Store = window.VidaSaudavelStore;
  if (!Store) return;
  if (Store.seedTreinosSemanaIfEmpty) Store.seedTreinosSemanaIfEmpty();

  function formatCalories(n) {
    return n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + '' : String(n);
  }
  function formatWeight(kg) {
    return kg != null ? kg.toFixed(1).replace('.', ',') : '--';
  }

  function updateMetricCards() {
    var today = Store.getToday();
    var goals = Store.getGoals();

    var calCard = document.querySelector('.content .metric-card.calories');
    if (calCard) {
      var v = calCard.querySelector('.metric-value');
      if (v) v.textContent = formatCalories(today.calories || 0);
    }
    var exCard = document.querySelector('.content .metric-card.exercises');
    if (exCard) {
      var v = exCard.querySelector('.metric-value');
      if (v) v.textContent = String(today.exerciseMin || 0);
    }
    var waterCard = document.querySelector('.content .metric-card.water');
    if (waterCard) {
      var v = waterCard.querySelector('.metric-value');
      if (v) v.textContent = String((today.waterL || 0).toFixed(1).replace('.', ','));
    }
    var weightCard = document.querySelector('.content .metric-card.weight');
    if (weightCard) {
      var v = weightCard.querySelector('.metric-value');
      if (v) v.textContent = formatWeight(today.weight);
    }
  }

  function updateWaterSection() {
    var today = Store.getToday();
    var goals = Store.getGoals();
    var waterL = today.waterL || 0;
    var goalL = goals.waterL || 3;
    var textEl = document.getElementById('water-text');
    if (textEl) textEl.textContent = waterL.toFixed(1).replace('.', ',') + ' / ' + goalL + ' Litros Bebidos';

    var container = document.getElementById('water-glasses');
    if (!container) return;
    var glasses = container.querySelectorAll('.glass');
    var fullCount = Math.floor(waterL / 0.5);
    var hasPartial = waterL - fullCount * 0.5 > 0.01;
    glasses.forEach(function (glass, i) {
      glass.classList.remove('full', 'partial');
      if (i < fullCount) glass.classList.add('full');
      else if (i === fullCount && hasPartial) glass.classList.add('partial');
    });
  }

  function updateCharts() {
    var goals = Store.getGoals();
    var metaCal = document.getElementById('chart-calories-meta');
    if (metaCal) metaCal.textContent = 'Meta: ' + (goals.calories || 2000) + ' Kcal/dia';
    var weekData = Store.getWeekData();
    var weekDates = Store.getWeekDates();
    var labels = weekDates.map(function (d) {
      var dt = new Date(d);
      var days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      return days[dt.getDay()];
    });

    var caloriesCanvas = document.getElementById('chartCalories');
    if (caloriesCanvas && typeof Chart !== 'undefined') {
      var ch = Chart.getChart(caloriesCanvas);
      if (ch && ch.data && ch.data.datasets[0]) {
        ch.data.labels = labels;
        ch.data.datasets[0].data = weekData.map(function (d) { return d.calories || 0; });
        ch.update('none');
      }
    }

    var weightCanvas = document.getElementById('chartWeight');
    if (weightCanvas && typeof Chart !== 'undefined') {
      var wh = Chart.getChart(weightCanvas);
      var history = Store.getWeightHistory(4);
      if (wh && wh.data && wh.data.datasets[0]) {
        wh.data.labels = history.map(function (h) {
          var d = new Date(h.key);
          return d.getDate() + '/' + (d.getMonth() + 1);
        });
        wh.data.datasets[0].data = history.map(function (h) { return h.weight; });
        var valid = history.map(function (h) { return h.weight; }).filter(function (w) { return w != null && !isNaN(w); });
        if (valid.length) {
          wh.options.scales.y.min = Math.min.apply(null, valid) - 1;
          wh.options.scales.y.max = Math.max.apply(null, valid) + 1;
        }
        wh.update('none');
      }
    }
  }

  function updateMealCard() {
    var recipes = Store.getRecipes();
    var mealName = document.getElementById('meal-name');
    var mealKcal = document.getElementById('meal-kcal');
    var mealImage = document.getElementById('meal-image');
    if (!mealName) return;
    if (!recipes || recipes.length === 0) {
      mealName.textContent = 'Nenhuma receita ainda';
      if (mealKcal) mealKcal.textContent = '-- Kcal';
      if (mealImage) { mealImage.style.backgroundImage = ''; mealImage.classList.add('meal-image-placeholder'); }
      return;
    }
    var h = new Date().getHours();
    var cat = h < 11 ? 'cafe' : h < 17 ? 'almoco' : 'jantar';
    var suggested = recipes.filter(function (r) { return r.category === cat; });
    var recipe = (suggested.length ? suggested[0] : recipes[0]);
    mealName.textContent = recipe.name;
    if (mealKcal) mealKcal.textContent = (recipe.calories || 0) + ' Kcal';
    if (mealImage) {
      mealImage.classList.remove('meal-image-placeholder');
      if (recipe.imageUrl) mealImage.style.backgroundImage = 'url(' + recipe.imageUrl + ')';
      else mealImage.style.backgroundImage = 'url(https://picsum.photos/400/260)';
    }
  }

  function updateActivityCard() {
    var today = Store.getToday();
    var min = today.exerciseMin || 0;
    var estimatedKcal = Math.round(min * 8);
    var titleEl = document.getElementById('workout-title');
    var metaEl = document.getElementById('workout-meta');
    if (titleEl) titleEl.textContent = min >= 1 ? 'Treino de Hoje' : 'Nenhum treino ainda';
    if (metaEl) metaEl.textContent = min + ' min · ' + estimatedKcal + ' Kcal';
    var btn = document.getElementById('btn-iniciar-treino');
    if (btn && window.VidaSaudavelUI) {
      btn.onclick = function () { VidaSaudavelUI.openModal('exercise'); };
    }
  }

  function refresh() {
    updateMetricCards();
    updateWaterSection();
    updateCharts();
    updateMealCard();
    updateActivityCard();
  }

  window.addEventListener('vida-saudavel-update', refresh);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', refresh);
  } else {
    refresh();
  }
})();
