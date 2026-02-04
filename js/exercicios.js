/**
 * Vida Saudável - exercicios.js
 * Usado em: exercicios.html
 * - Gráfico de atividade semanal (minutos por dia) a partir do store
 * - Treino de Hoje dinâmico; botões abrem modal de registro
 */
(function () {
  'use strict';

  var Store = window.VidaSaudavelStore;
  if (Store) Store.seedTreinosSemanaIfEmpty();
  var ctx = document.getElementById('chartExercicios');
  if (!ctx) return;

  function getColors() {
    return document.body.classList.contains('theme-dark')
      ? { text: '#94a3b8', grid: 'rgba(51, 65, 85, 0.5)' }
      : { text: '#9ca3af', grid: '#f3f4f6' };
  }

  var weekData = Store ? Store.getWeekData().map(function (d) { return d.exerciseMin || 0; }) : [25, 35, 0, 45, 30, 0, 45];
  var colors = getColors();

  var chartInstance = new Chart(ctx.getContext('2d'), {
    type: 'line',
    data: {
      labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
      datasets: [{
        label: 'Min',
        data: weekData,
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.35,
        pointRadius: 4,
        pointBackgroundColor: '#22c55e',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 }, color: colors.text }
        },
        y: {
          grid: { color: colors.grid },
          ticks: { font: { size: 11 }, color: colors.text, stepSize: 15 },
          min: 0,
          max: 60
        }
      }
    }
  });

  function updateChart() {
    if (!Store || !chartInstance) return;
    var data = Store.getWeekData().map(function (d) { return d.exerciseMin || 0; });
    chartInstance.data.datasets[0].data = data;
    chartInstance.options.scales.y.ticks.color = getColors().text;
    chartInstance.options.scales.y.grid.color = getColors().grid;
    chartInstance.update('none');
  }

  function updateExercisePageCards() {
    if (!Store) return;
    var today = Store.getToday();
    var weekData = Store.getWeekData();
    var goals = Store.getGoals();
    var min = today.exerciseMin || 0;
    var estimatedKcal = Math.round(min * 8);
    var treinosSemana = weekData.filter(function (d) { return (d.exerciseMin || 0) >= 1; }).length;
    var metaSemanal = goals.exerciseMinPerWeek || 150;
    var totalSemana = weekData.reduce(function (s, d) { return s + (d.exerciseMin || 0); }, 0);

    var cards = document.querySelectorAll('.page-exercicios .metrics-row .metric-card');
    if (cards[0]) {
      var v0 = cards[0].querySelector('.metric-value');
      if (v0) v0.textContent = min;
    }
    if (cards[1]) {
      var v1 = cards[1].querySelector('.metric-value');
      if (v1) v1.textContent = estimatedKcal;
    }
    if (cards[2]) {
      var v2 = cards[2].querySelector('.metric-value');
      var u2 = cards[2].querySelector('.metric-unit');
      if (v2) v2.textContent = treinosSemana;
      if (u2) u2.textContent = '/ 7';
    }
    if (cards[3]) {
      var v3 = cards[3].querySelector('.metric-value');
      if (v3) v3.textContent = metaSemanal;
    }

    var treinoNome = document.querySelector('.card-treino-hoje .treino-hoje-nome');
    var treinoMeta = document.querySelector('.card-treino-hoje .treino-hoje-meta');
    if (treinoNome) treinoNome.textContent = min >= 1 ? 'Treino de Hoje' : 'Nenhum treino registrado';
    if (treinoMeta) treinoMeta.textContent = min + ' min · ' + estimatedKcal + ' Kcal queimadas';
  }

  function openExerciseModal(suggestedMin) {
    if (window.VidaSaudavelUI) {
      window.VidaSaudavelUI.openModal('exercise', suggestedMin);
    }
  }

  function bindTiposTreino() {
    var btnTreino = document.getElementById('btn-iniciar-treino-exercicios');
    if (btnTreino) {
      btnTreino.onclick = function () { openExerciseModal(); };
    }
    document.querySelectorAll('.btn-ver-treinos').forEach(function (btn) {
      btn.onclick = function () {
        var min = parseInt(btn.getAttribute('data-min'), 10);
        openExerciseModal(isNaN(min) ? undefined : min);
      };
    });
    var linkTodos = document.getElementById('link-ver-todos-treinos');
    if (linkTodos) {
      linkTodos.addEventListener('click', function (e) {
        var dest = document.getElementById('card-treino-hoje');
        if (dest) {
          e.preventDefault();
          dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  if (Store) {
    window.addEventListener('vida-saudavel-update', function () {
      updateChart();
      updateExercisePageCards();
    });
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        updateExercisePageCards();
        bindTiposTreino();
      });
    } else {
      updateExercisePageCards();
      bindTiposTreino();
    }
  }
})();
