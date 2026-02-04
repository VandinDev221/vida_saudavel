/**
 * Vida Saudável - relatorios.js
 * Usado em: relatorios.html
 * - Dados do store: resumo, gráficos
 * - Exportar PDF (jsPDF)
 * - Tabs Semana/Mês
 */
(function () {
  'use strict';

  var Store = window.VidaSaudavelStore;

  function getColors() {
    var isDark = document.body.classList.contains('theme-dark');
    return {
      text: isDark ? '#94a3b8' : '#9ca3af',
      grid: isDark ? 'rgba(51, 65, 85, 0.5)' : '#f3f4f6'
    };
  }

  var periodoAtual = 'semana';

  function formatPeriod(isMonth) {
    if (!Store) return '28 Jan – 3 Fev 2025';
    if (isMonth && Store.getMonthDates) {
      var keys = Store.getMonthDates();
      if (keys.length < 2) return '';
      var d0 = new Date(keys[0]);
      var d1 = new Date(keys[keys.length - 1]);
      var fmt = function (d) { return d.getDate() + ' ' + ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'][d.getMonth()] + ' ' + d.getFullYear(); };
      return fmt(d0) + ' – ' + fmt(d1);
    }
    var keys = Store.getWeekDates();
    if (keys.length < 2) return '';
    var d0 = new Date(keys[0]);
    var d1 = new Date(keys[keys.length - 1]);
    var fmt = function (d) { return d.getDate() + ' ' + ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'][d.getMonth()] + ' ' + d.getFullYear(); };
    return fmt(d0) + ' – ' + fmt(d1);
  }

  function updateSummary() {
    if (!Store) return;
    var isMonth = periodoAtual === 'mes';
    var goals = Store.getGoals();
    var weekData, daysCount, titleEl;
    if (isMonth && Store.getMonthData) {
      weekData = Store.getMonthData();
      daysCount = 28;
      titleEl = document.querySelector('.card-relatorio-resumo .card-title');
      if (titleEl) titleEl.textContent = 'Resumo do Mês';
    } else {
      weekData = Store.getWeekData();
      daysCount = 7;
      titleEl = document.querySelector('.card-relatorio-resumo .card-title');
      if (titleEl) titleEl.textContent = 'Resumo da Semana';
    }
    var avgCal = weekData.length ? weekData.reduce(function (s, d) { return s + (d.calories || 0); }, 0) / daysCount : 0;
    var calDays = weekData.filter(function (d) { return (d.calories || 0) >= (goals.calories || 2000) * 0.8; }).length;
    var totalEx = weekData.reduce(function (s, d) { return s + (d.exerciseMin || 0); }, 0);
    var exCount = weekData.filter(function (d) { return (d.exerciseMin || 0) >= 1; }).length;
    var exGoal = (goals.exerciseMinPerWeek || 150) * (isMonth ? 4 : 1);
    var exGoalPct = exGoal > 0 ? Math.round((totalEx / exGoal) * 100) : (totalEx > 0 ? 100 : 0);
    var avgWater = weekData.length ? weekData.reduce(function (s, d) { return s + (d.waterL || 0); }, 0) / daysCount : 0;
    var waterGoal = goals.waterL || 3;
    var waterDays = weekData.filter(function (d) { return (d.waterL || 0) >= waterGoal * 0.8; }).length;
    var lastLog = weekData[weekData.length - 1];
    var weight = lastLog && lastLog.weight != null ? lastLog.weight : (Store.getToday().weight);
    var firstLog = weekData[0];
    var prevWeight = firstLog && firstLog.weight != null ? firstLog.weight : weight;
    var weightVar = weight != null && prevWeight != null ? (weight - prevWeight).toFixed(1).replace('.', ',') : '--';
    var totalMed = weekData.reduce(function (s, d) { return s + (d.meditationMin || 0); }, 0);
    var streak = Store.getMeditationStreak();
    var daysLabel = isMonth ? '/28 dias' : '/7 dias';

    var sub = document.querySelector('.card-relatorio-resumo .card-subtitle');
    if (sub) sub.textContent = formatPeriod(isMonth);

    var items = {
      nutricao: Math.round(avgCal) + ' kcal/dia em média · Meta atingida ' + calDays + daysLabel,
      exercicio: totalEx + ' min total · ' + exCount + ' treinos' + (exGoal > 0 ? ' · Meta ' + (isMonth ? 'mensal ' : 'semanal ') + exGoalPct + '%' : ''),
      agua: avgWater.toFixed(1).replace('.', ',') + ' L/dia em média · Meta atingida ' + waterDays + daysLabel,
      peso: (weight != null ? weight.toFixed(1).replace('.', ',') : '--') + ' kg · Variação ' + (weightVar !== '--' ? (parseFloat(weightVar) >= 0 ? '+' : '') + weightVar + ' kg' : '--') + ' no período',
      meditacao: totalMed + ' min total · ' + streak + ' dias de sequência'
    };
    document.querySelectorAll('.relatorio-resumo-item[data-item]').forEach(function (el) {
      var p = el.querySelector('.relatorio-resumo-p');
      if (p && items[el.dataset.item]) p.textContent = items[el.dataset.item];
    });

    var emptyMsg = document.getElementById('relatorio-empty-msg');
    if (emptyMsg) {
      var hasData = totalEx > 0 || avgCal > 0 || avgWater > 0 || weight != null || totalMed > 0;
      emptyMsg.style.display = hasData ? 'none' : 'block';
    }

    var subAtividade = document.getElementById('chart-atividade-subtitle');
    var subPeso = document.getElementById('chart-peso-subtitle');
    if (subAtividade) subAtividade.textContent = isMonth ? 'Calorias, exercício e meditação por semana' : 'Calorias, exercício e meditação';
    if (subPeso) subPeso.textContent = isMonth ? 'Peso ao final de cada semana' : 'Últimas 4 semanas';
  }

  var chartBarras = null;
  var chartPeso = null;

  function getChartData() {
    var isMonth = periodoAtual === 'mes';
    if (isMonth && Store && Store.getMonthDataByWeeks) {
      var weeks = Store.getMonthDataByWeeks();
      return {
        labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
        calData: weeks.map(function (w) { return Math.round((w.calories || 0) / 100); }),
        exData: weeks.map(function (w) { return w.exerciseMin || 0; }),
        medData: weeks.map(function (w) { return w.meditationMin || 0; }),
        pesoData: weeks.map(function (w) { return w.weight; }),
        pesoLabels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4']
      };
    }
    var weekData = Store ? Store.getWeekData() : [];
    var labels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    var calData = weekData.length ? weekData.map(function (d) { return Math.round((d.calories || 0) / 100); }) : [0, 0, 0, 0, 0, 0, 0];
    var exData = weekData.length ? weekData.map(function (d) { return d.exerciseMin || 0; }) : [0, 0, 0, 0, 0, 0, 0];
    var medData = weekData.length ? weekData.map(function (d) { return d.meditationMin || 0; }) : [0, 0, 0, 0, 0, 0, 0];
    var history = Store ? Store.getWeightHistory(4) : [];
    return {
      labels: labels,
      calData: calData,
      exData: exData,
      medData: medData,
      pesoData: history.map(function (h) { return h.weight; }),
      pesoLabels: history.map(function (h, i) { return 'Sem ' + (i + 1); })
    };
  }

  function updateChartsData() {
    if (!chartBarras || !chartPeso) return;
    var data = getChartData();
    chartBarras.data.labels = data.labels;
    chartBarras.data.datasets[0].data = data.calData;
    chartBarras.data.datasets[1].data = data.exData;
    chartBarras.data.datasets[2].data = data.medData;
    chartBarras.update('none');
    chartPeso.data.labels = data.pesoLabels;
    chartPeso.data.datasets[0].data = data.pesoData;
    var valid = data.pesoData.filter(function (w) { return w != null && !isNaN(w); });
    if (valid.length) {
      chartPeso.options.scales.y.min = Math.min.apply(null, valid) - 1;
      chartPeso.options.scales.y.max = Math.max.apply(null, valid) + 1;
    }
    chartPeso.update('none');
  }

  function initCharts() {
    var colors = getColors();
    var data = getChartData();

    var ctxBarras = document.getElementById('chartRelatorioBarras');
    if (ctxBarras) {
      chartBarras = new Chart(ctxBarras.getContext('2d'), {
        type: 'bar',
        data: {
          labels: data.labels,
          datasets: [
            { label: 'Calorias (centenas)', data: data.calData, backgroundColor: 'rgba(234, 88, 12, 0.7)', borderColor: '#ea580c', borderWidth: 1 },
            { label: 'Exercício (min)', data: data.exData, backgroundColor: 'rgba(34, 197, 94, 0.7)', borderColor: '#22c55e', borderWidth: 1 },
            { label: 'Meditação (min)', data: data.medData, backgroundColor: 'rgba(124, 58, 237, 0.7)', borderColor: '#7c3aed', borderWidth: 1 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, color: colors.text } } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 11 }, color: colors.text } },
            y: { grid: { color: colors.grid }, ticks: { font: { size: 11 }, color: colors.text }, beginAtZero: true }
          }
        }
      });
    }

    var validWeights = data.pesoData.filter(function (w) { return w != null && !isNaN(w); });
    var yMin = validWeights.length ? Math.min.apply(null, validWeights) - 1 : 50;
    var yMax = validWeights.length ? Math.max.apply(null, validWeights) + 1 : 100;

    var ctxPeso = document.getElementById('chartRelatorioPeso');
    if (ctxPeso) {
      chartPeso = new Chart(ctxPeso.getContext('2d'), {
        type: 'line',
        data: {
          labels: data.pesoLabels,
          datasets: [{
            label: 'Peso (kg)',
            data: data.pesoData,
            borderColor: '#7c3aed',
            backgroundColor: 'rgba(124, 58, 237, 0.1)',
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: '#7c3aed',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 11 }, color: colors.text } },
            y: { grid: { color: colors.grid }, ticks: { font: { size: 11 }, color: colors.text }, min: yMin, max: yMax }
          }
        }
      });
    }
  }

  function downloadPDF() {
    if (typeof jspdf === 'undefined') {
      alert('Biblioteca PDF não carregada. Tente novamente.');
      return;
    }
    var isMonth = periodoAtual === 'mes';
    var doc = new jspdf.jsPDF();
    doc.setFontSize(18);
    doc.text('Relatório Vida Saudável', 14, 22);
    doc.setFontSize(11);
    doc.text('Período: ' + formatPeriod(isMonth), 14, 32);
    var weekData = isMonth && Store.getMonthData ? Store.getMonthData() : (Store ? Store.getWeekData() : []);
    var goals = Store ? Store.getGoals() : {};
    var days = isMonth ? 28 : 7;
    var y = 42;
    doc.text('Nutrição: ' + (weekData.length ? Math.round(weekData.reduce(function (s, d) { return s + (d.calories || 0); }, 0) / days) : 0) + ' kcal/dia média', 14, y); y += 8;
    doc.text('Exercícios: ' + (weekData.length ? weekData.reduce(function (s, d) { return s + (d.exerciseMin || 0); }, 0) : 0) + ' min total (meta ' + (goals.exerciseMinPerWeek || 150) + ' min/sem)', 14, y); y += 8;
    doc.text('Água: ' + (weekData.length ? (weekData.reduce(function (s, d) { return s + (d.waterL || 0); }, 0) / days).toFixed(1) : 0) + ' L/dia média', 14, y); y += 8;
    var lastWeight = weekData.length && weekData[weekData.length - 1].weight != null ? weekData[weekData.length - 1].weight : (Store && Store.getToday().weight);
    doc.text('Peso: ' + (lastWeight != null ? lastWeight.toFixed(1) : '--') + ' kg', 14, y); y += 8;
    doc.text('Meditação: ' + (Store ? Store.getMeditationStreak() : 0) + ' dias de sequência', 14, y);
    var filename = 'relatorio-vida-saudavel-' + (periodoAtual === 'mes' ? 'mes' : 'semana') + '.pdf';
    doc.save(filename);
  }

  /* Tabs Semana / Mês */
  document.querySelectorAll('.relatorio-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.relatorio-tab').forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      this.classList.add('active');
      this.setAttribute('aria-selected', 'true');
      periodoAtual = this.getAttribute('data-periodo') || 'semana';
      updateSummary();
      updateChartsData();
    });
  });

  var btnPdf = document.getElementById('btn-download-pdf');
  if (btnPdf) btnPdf.addEventListener('click', downloadPDF);
  var btnPrint = document.getElementById('btn-print');
  if (btnPrint) btnPrint.addEventListener('click', function () { window.print(); });

  var STORAGE_KEY = 'vida-saudavel-data';

  function updateLastUpdateBadge() {
    var el = document.getElementById('relatorio-ultima-atualizacao');
    if (!el) return;
    var now = new Date();
    var h = now.getHours();
    var m = now.getMinutes();
    var timeStr = (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
    el.textContent = 'Atualizado às ' + timeStr;
  }

  function refreshAll() {
    updateSummary();
    updateChartsData();
    updateLastUpdateBadge();
  }

  if (Store) {
    updateSummary();
    updateLastUpdateBadge();
    window.addEventListener('vida-saudavel-update', function () {
      refreshAll();
    });
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY) {
        refreshAll();
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        refreshAll();
      }
    });
  } else {
    document.querySelectorAll('.relatorio-resumo-p').forEach(function (p) {
      p.textContent = 'Carregue dados na Home para ver o resumo.';
    });
    var emptyMsg = document.getElementById('relatorio-empty-msg');
    if (emptyMsg) emptyMsg.style.display = 'block';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btnRefreshResumo = document.getElementById('btn-refresh-resumo');
    var btnRefreshChart = document.getElementById('btn-refresh-relatorio');
    if (btnRefreshResumo) btnRefreshResumo.addEventListener('click', refreshAll);
    if (btnRefreshChart) btnRefreshChart.addEventListener('click', refreshAll);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initCharts();
    });
  } else {
    initCharts();
  }
})();
