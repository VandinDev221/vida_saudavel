/**
 * Vida Saudável - meditacao.js
 * Usado em: meditacao.html
 * - Respiração 4-7-8: inspire 4s, segure 7s, expire 8s
 */
(function () {
  'use strict';

  var btn = document.getElementById('btn-respiracao');
  var faseEl = document.getElementById('respiracao-fase');
  var circuloEl = document.getElementById('respiracao-circulo');
  if (!btn || !faseEl || !circuloEl) return;

  var FASES = [
    { nome: 'Inspire 4s', duracao: 4, escala: 1.4 },
    { nome: 'Segure 7s', duracao: 7, escala: 1.4 },
    { nome: 'Expire 8s', duracao: 8, escala: 0.6 }
  ];
  var timer = null;
  var rodando = false;
  var indiceFase = 0;

  function atualizarFase(fase) {
    faseEl.textContent = fase.nome;
    circuloEl.style.transform = 'scale(' + fase.escala + ')';
  }

  function proximaFase() {
    indiceFase = (indiceFase + 1) % FASES.length;
    var fase = FASES[indiceFase];
    atualizarFase(fase);
    timer = setTimeout(proximaFase, fase.duracao * 1000);
  }

  function iniciar() {
    if (rodando) return;
    rodando = true;
    btn.textContent = 'Pausar Respiração';
    indiceFase = 0;
    var fase = FASES[0];
    atualizarFase(fase);
    timer = setTimeout(proximaFase, fase.duracao * 1000);
  }

  function pausar() {
    if (!rodando) return;
    rodando = false;
    if (timer) clearTimeout(timer);
    timer = null;
    btn.textContent = 'Começar Respiração';
    circuloEl.style.transform = 'scale(1)';
    faseEl.textContent = 'Inspire 4s';
  }

  function toggle() {
    if (rodando) pausar(); else iniciar();
  }

  btn.addEventListener('click', toggle);

  circuloEl.style.transition = 'transform 0.5s ease-in-out';

  /* Atualizar cards de sessões, sequência e meta a partir do store */
  var Store = window.VidaSaudavelStore;
  function updateMeditationCards() {
    if (!Store) return;
    var weekData = Store.getWeekData();
    var sessions = weekData.filter(function (d) { return (d.meditationMin || 0) >= 1; }).length;
    var streak = Store.getMeditationStreak();
    var totalMin = weekData.reduce(function (s, d) { return s + (d.meditationMin || 0); }, 0);
    var goals = Store.getGoals();
    var metaMin = goals.meditationMinPerWeek || 70;

    var cards = document.querySelectorAll('.page-meditacao .metrics-row .metric-card');
    if (cards[1]) {
      var v1 = cards[1].querySelector('.metric-value');
      if (v1) v1.textContent = sessions;
      var u1 = cards[1].querySelector('.metric-unit');
      if (u1) u1.textContent = 'sessões';
    }
    if (cards[2]) {
      var v2 = cards[2].querySelector('.metric-value');
      if (v2) v2.textContent = streak;
      var u2 = cards[2].querySelector('.metric-unit');
      if (u2) u2.textContent = 'dias';
    }
    if (cards[3]) {
      var v3 = cards[3].querySelector('.metric-value');
      if (v3) v3.textContent = totalMin;
      var u3 = cards[3].querySelector('.metric-unit');
      if (u3) u3.textContent = 'min';
    }
  }

  function openMeditationModal() {
    if (window.VidaSaudavelUI) VidaSaudavelUI.openModal('meditation');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btnSessao = document.querySelector('.card-sessao-destaque .btn');
    if (btnSessao) btnSessao.addEventListener('click', openMeditationModal);
    document.querySelectorAll('.sessoes-grid .btn').forEach(function (btn) {
      btn.addEventListener('click', openMeditationModal);
    });
  });

  if (Store) {
    window.addEventListener('vida-saudavel-update', updateMeditationCards);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', updateMeditationCards);
    } else {
      updateMeditationCards();
    }
  }
})();
