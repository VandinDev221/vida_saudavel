/**
 * Vida Saudável - nutricao.js
 * Usado em: nutricao.html
 * - Gráfico de macronutrientes (store)
 * - Abas da seção Receitas Saudáveis
 */
(function () {
  'use strict';

  var Store = window.VidaSaudavelStore;
  var today = Store ? Store.getToday() : { protein: 0, carb: 0, fat: 0 };
  var p = today.protein || 0;
  var c = today.carb || 0;
  var f = today.fat || 0;
  var totalKcal = p * 4 + c * 4 + f * 9;
  var pctP = totalKcal ? Math.round((p * 4 / totalKcal) * 100) : 33;
  var pctC = totalKcal ? Math.round((c * 4 / totalKcal) * 100) : 33;
  var pctF = totalKcal ? Math.round((f * 9 / totalKcal) * 100) : 34;
  if (totalKcal && pctP + pctC + pctF !== 100) pctF = 100 - pctP - pctC;

  var ctx = document.getElementById('chartMacros');
  if (ctx) {
    var chartMacros = new Chart(ctx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['Proteínas', 'Carboidratos', 'Gorduras'],
        datasets: [{
          data: [pctP, pctC, pctF],
          backgroundColor: ['#22c55e', '#f97316', '#3b82f6'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        cutout: '60%',
        plugins: { legend: { display: false } }
      }
    });

    function updateMacros() {
      if (!Store) return;
      var t = Store.getToday();
      var p2 = t.protein || 90;
      var c2 = t.carb || 150;
      var f2 = t.fat || 50;
      var tk = p2 * 4 + c2 * 4 + f2 * 9;
      var pp = tk ? Math.round((p2 * 4 / tk) * 100) : 25;
      var pc = tk ? Math.round((c2 * 4 / tk) * 100) : 55;
      var pf = 100 - pp - pc;
      chartMacros.data.datasets[0].data = [pp, pc, pf];
      chartMacros.update('none');
      var items = document.querySelectorAll('.card-resumo .resumo-item strong');
      if (items[0]) items[0].textContent = p2 + 'g';
      if (items[1]) items[1].textContent = c2 + 'g';
      if (items[2]) items[2].textContent = f2 + 'g';
      var legendItems = document.querySelectorAll('.resumo-legend .legend-item');
      if (legendItems[0]) legendItems[0].innerHTML = '<i class="dot dot-protein"></i> Proteínas ' + pp + '%';
      if (legendItems[1]) legendItems[1].innerHTML = '<i class="dot dot-carb"></i> Carboidratos ' + pc + '%';
      if (legendItems[2]) legendItems[2].innerHTML = '<i class="dot dot-fat"></i> Gorduras ' + pf + '%';
      var barSegs = document.querySelectorAll('.bar-seg');
      if (barSegs[0]) barSegs[0].style.width = pp + '%';
      if (barSegs[1]) barSegs[1].style.width = pc + '%';
      if (barSegs[2]) barSegs[2].style.width = pf + '%';
    }
    if (Store) window.addEventListener('vida-saudavel-update', updateMacros);
  }

  var currentReceitaCategory = 'todas';
  var gridEl = document.getElementById('receitas-grid');
  var emptyEl = document.getElementById('receitas-empty');

  var fallbackImg = 'https://picsum.photos/400/260';
  function renderReceitas() {
    if (!Store || !gridEl) return;
    var recipes = Store.getRecipes();
    var filtered = currentReceitaCategory === 'todas'
      ? recipes
      : recipes.filter(function (r) { return r.category === currentReceitaCategory; });
    gridEl.innerHTML = '';
    filtered.forEach(function (r) {
      var imgUrl = (r.imageUrl || '').trim();
      var meta = (r.calories || 0) + ' Kcal' + (r.timeMinutes ? ' · ' + r.timeMinutes + ' min' : '');
      var card = document.createElement('article');
      card.className = 'receita-card';
      card.dataset.id = r.id;
      card.innerHTML =
        '<div class="receita-img">' +
          (imgUrl ? '<img src="' + imgUrl.replace(/"/g, '&quot;') + '" alt="" loading="lazy">' : '<span class="receita-img-placeholder"></span>') +
        '</div>' +
        '<h4 class="receita-name">' + (r.name || 'Receita').replace(/</g, '&lt;') + '</h4>' +
        '<p class="receita-meta">' + meta + '</p>' +
        '<div class="receita-card-actions">' +
          '<button type="button" class="btn btn-success btn-sm btn-receita-ver">Ver Receita</button>' +
          '<button type="button" class="btn btn-outline btn-sm btn-receita-excluir" aria-label="Excluir">Excluir</button>' +
        '</div>';
      gridEl.appendChild(card);
      if (imgUrl) {
        var img = card.querySelector('.receita-img img');
        if (img) {
          img.onerror = function () {
            this.onerror = null;
            this.src = fallbackImg;
          };
        }
      }
      card.querySelector('.btn-receita-excluir').addEventListener('click', function (e) {
        e.stopPropagation();
        if (confirm('Excluir esta receita?')) {
          Store.deleteRecipe(r.id);
          window.dispatchEvent(new CustomEvent('vida-saudavel-update'));
        }
      });
    });
    if (emptyEl) emptyEl.style.display = filtered.length ? 'none' : 'block';
  }

  var tabs = document.querySelectorAll('.receita-tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      currentReceitaCategory = tab.dataset.category || 'todas';
      renderReceitas();
    });
  });

  var planoScroll = document.getElementById('plano-scroll');
  var fallbackPlanoImg = 'https://picsum.photos/280/180';
  var categoryLabels = { cafe: 'Café da Manhã', almoco: 'Almoço', jantar: 'Jantar' };

  function updatePlanoAlimentar() {
    if (!Store || !planoScroll) return;
    var recipes = Store.getRecipes();
    var byCat = { cafe: [], almoco: [], jantar: [] };
    recipes.forEach(function (r) {
      if (byCat[r.category]) byCat[r.category].push(r);
    });
    var toShow = [];
    ['cafe', 'almoco', 'jantar'].forEach(function (cat) {
      if (byCat[cat].length) toShow.push(byCat[cat][0]);
    });
    if (toShow.length === 0) toShow = recipes.slice(0, 5);
    planoScroll.innerHTML = '';
    toShow.forEach(function (r) {
      var label = categoryLabels[r.category] || r.category;
      var sub = r.timeMinutes ? label + ' · ' + r.timeMinutes + ' min' : label;
      var imgUrl = (r.imageUrl || '').trim() || fallbackPlanoImg;
      var card = document.createElement('article');
      card.className = 'plano-card';
      card.innerHTML =
        '<div class="plano-img"></div>' +
        '<p class="plano-type">' + (r.name || sub).replace(/</g, '&lt;') + '</p>' +
        '<button type="button" class="btn btn-success btn-pill">' + (r.calories || 0) + ' Kcal</button>';
      var imgDiv = card.querySelector('.plano-img');
      if (imgDiv) imgDiv.style.backgroundImage = 'url("' + String(imgUrl).replace(/"/g, '%22') + '")';
      planoScroll.appendChild(card);
    });
    if (toShow.length === 0) {
      planoScroll.innerHTML = '<p style="color:var(--text-muted);padding:16px;text-align:center;">Nenhuma receita. Adicione receitas acima para montar seu plano.</p>';
    }
  }

  if (Store) {
    Store.seedRecipesForMassGainIfEmpty();
    window.addEventListener('vida-saudavel-update', function () {
      renderReceitas();
      updatePlanoAlimentar();
    });
    renderReceitas();
    updatePlanoAlimentar();
  }
})();
