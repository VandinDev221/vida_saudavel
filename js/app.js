/**
 * Vida Saudável - app.js
 * Usado em: index.html (Dashboard) e nutricao.html
 * - Tema claro/escuro (localStorage + preferência do sistema)
 * - Gráficos do Dashboard (index): calorias queimadas, peso (só criados se os canvas existirem)
 */
(function () {
  'use strict';

  const STORAGE_THEME = 'vida-saudavel-theme';
  const metaThemeColor = document.getElementById('meta-theme-color');

  function getPreferredTheme() {
    return localStorage.getItem(STORAGE_THEME) ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }

  function applyTheme(theme) {
    var isDark = theme === 'dark';
    document.body.classList.toggle('theme-dark', isDark);
    if (metaThemeColor) metaThemeColor.setAttribute('content', isDark ? '#0f172a' : '#22c55e');
    localStorage.setItem(STORAGE_THEME, theme);
  }

  function isDarkMode() {
    return document.body.classList.contains('theme-dark');
  }

  function getChartColors() {
    return {
      textColor: isDarkMode() ? '#94a3b8' : '#9ca3af',
      gridColor: isDarkMode() ? 'rgba(51, 65, 85, 0.5)' : '#f3f4f6'
    };
  }

  applyTheme(getPreferredTheme());

  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(isDarkMode() ? 'light' : 'dark');
      updateChartsTheme();
    });
  }

  var chartCaloriesInstance = null;
  var chartWeightInstance = null;

  function updateChartsTheme() {
    var colors = getChartColors();
    if (chartCaloriesInstance) {
      chartCaloriesInstance.options.scales.x.ticks.color = colors.textColor;
      chartCaloriesInstance.options.scales.y.ticks.color = colors.textColor;
      chartCaloriesInstance.options.scales.y.grid.color = colors.gridColor;
      chartCaloriesInstance.update('none');
    }
    if (chartWeightInstance) {
      chartWeightInstance.options.scales.x.ticks.color = colors.textColor;
      chartWeightInstance.options.scales.y.ticks.color = colors.textColor;
      chartWeightInstance.options.scales.y.grid.color = colors.gridColor;
      chartWeightInstance.update('none');
    }
  }

  var colors = getChartColors();
  var chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: colors.textColor }
      },
      y: {
        grid: { color: colors.gridColor },
        ticks: { font: { size: 11 }, color: colors.textColor }
      }
    }
  };

  var caloriesCtx = document.getElementById('chartCalories');
  if (caloriesCtx) {
    var ctx = caloriesCtx.getContext('2d');
    var gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(34, 197, 94, 0.4)');
    gradient.addColorStop(0.5, 'rgba(251, 146, 60, 0.2)');
    gradient.addColorStop(1, 'rgba(239, 68, 68, 0.05)');
    var borderGradient = ctx.createLinearGradient(0, 0, 400, 0);
    borderGradient.addColorStop(0, '#22c55e');
    borderGradient.addColorStop(0.5, '#f97316');
    borderGradient.addColorStop(1, '#ef4444');
    chartCaloriesInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
        datasets: [{
          label: 'Kcal',
          data: [120, 220, 280, 320, 350, 380, 420],
          borderColor: borderGradient,
          backgroundColor: gradient,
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
          x: { grid: { display: false }, ticks: { font: { size: 11 }, color: colors.textColor } },
          y: {
            grid: { color: colors.gridColor },
            ticks: { font: { size: 11 }, color: colors.textColor },
            min: 0,
            max: 900,
            ticks: { stepSize: 200 }
          }
        }
      }
    });
  }

  var weightCtx = document.getElementById('chartWeight');
  if (weightCtx) {
    chartWeightInstance = new Chart(weightCtx, {
      type: 'line',
      data: {
        labels: ['01 Jan', '10 Jan', '20 Jan', '30 Jan'],
        datasets: [{
          label: 'Peso (kg)',
          data: [64, 63.2, 62.8, 62.3],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.08)',
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#3b82f6'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 }, color: colors.textColor } },
          y: {
            grid: { color: colors.gridColor },
            ticks: { font: { size: 11 }, color: colors.textColor },
            min: 60,
            max: 66
          }
        }
      }
    });
  }

  /* Busca: filtra cards e métricas pelo texto */
  var searchInput = document.querySelector('.search-bar input');
  if (searchInput) {
    function filterBySearch() {
      var q = (searchInput.value || '').trim().toLowerCase();
      var cards = document.querySelectorAll('.content .card, .content .metrics-row, .content .metric-card, .content .grid-row-2, .content .grid-row-3');
      if (!cards.length) return;
      cards.forEach(function (el) {
        if (!q) {
          el.style.display = '';
          return;
        }
        var text = (el.textContent || '').toLowerCase();
        el.style.display = text.indexOf(q) !== -1 ? '' : 'none';
      });
    }
    searchInput.addEventListener('input', filterBySearch);
    searchInput.addEventListener('keyup', function (e) {
      if (e.key === 'Escape') { searchInput.value = ''; filterBySearch(); }
    });
  }
})();
