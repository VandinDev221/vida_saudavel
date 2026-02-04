/**
 * Vida Saudável - ui.js
 * Modal de registro e dropdown dos cards. Depende de data.js.
 */
(function () {
  'use strict';

  var Store = window.VidaSaudavelStore;
  if (!Store) return;

  var modal = null;
  var dropdown = null;
  var currentMetric = null;

  function createModal() {
    if (modal) return modal;
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-registro';
    overlay.innerHTML =
      '<div class="modal-box" role="dialog" aria-labelledby="modal-title" aria-modal="true">' +
        '<div class="modal-header">' +
          '<h2 class="modal-title" id="modal-title">Registrar</h2>' +
          '<button type="button" class="modal-close" aria-label="Fechar">&times;</button>' +
        '</div>' +
        '<form id="form-registro" class="modal-body">' +
          '<label for="modal-input">Valor</label>' +
          '<input type="number" id="modal-input" step="any" min="0" required placeholder="0">' +
        '</form>' +
        '<div class="modal-footer">' +
          '<button type="button" class="btn btn-outline modal-cancel">Cancelar</button>' +
          '<button type="submit" form="form-registro" class="btn btn-success">Salvar</button>' +
        '</div>' +
      '</div>';
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });
    var closeBtn = overlay.querySelector('.modal-close');
    var cancelBtn = overlay.querySelector('.modal-cancel');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    var form = overlay.querySelector('#form-registro');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = overlay.querySelector('#modal-input');
        var val = parseFloat(input.value, 10);
        if (isNaN(val) || val < 0) return;
        var today = Store.getTodayKey();
        switch (currentMetric) {
          case 'calories':
            Store.addCalories(today, val);
            break;
          case 'water':
            Store.addWater(today, val);
            break;
          case 'weight':
            Store.setWeight(today, val);
            break;
          case 'exercise':
            Store.addExercise(today, val);
            break;
          case 'meditation':
            Store.addMeditation(today, val);
            break;
          default:
            return;
        }
        closeModal();
        window.dispatchEvent(new CustomEvent('vida-saudavel-update'));
      });
    }
    document.body.appendChild(overlay);
    modal = overlay;
    return overlay;
  }

  function openModal(metric, currentValue) {
    currentMetric = metric;
    if (metric === 'macros') {
      openModalMacros();
      return;
    }
    createModal();
    var titles = {
      calories: 'Adicionar calorias',
      water: 'Registrar água (litros)',
      weight: 'Registrar peso (kg)',
      exercise: 'Registrar exercício (minutos)',
      meditation: 'Registrar meditação (minutos)'
    };
    var placeholders = { calories: 'Ex: 350', water: 'Ex: 0.5', weight: 'Ex: 68.5', exercise: 'Ex: 30', meditation: 'Ex: 10' };
    var step = metric === 'water' || metric === 'weight' ? '0.1' : '1';
    var min = '0';
    modal.querySelector('#modal-title').textContent = titles[metric] || 'Registrar';
    var input = modal.querySelector('#modal-input');
    input.placeholder = placeholders[metric] || '0';
    input.step = step;
    input.min = min;
    input.value = currentValue !== undefined && currentValue !== null ? currentValue : '';
    modal.classList.add('is-open');
    input.focus();
  }

  var modalMacros = null;
  function openModalMacros() {
    if (!modalMacros) {
      var overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.id = 'modal-macros';
      overlay.innerHTML =
        '<div class="modal-box modal-metas-box" role="dialog" aria-labelledby="modal-macros-title">' +
          '<div class="modal-header">' +
            '<h2 class="modal-title" id="modal-macros-title">Registrar macronutrientes (hoje)</h2>' +
            '<button type="button" class="modal-close" aria-label="Fechar">&times;</button>' +
          '</div>' +
          '<form id="form-macros" class="modal-body">' +
            '<label for="macros-protein">Proteínas (g)</label>' +
            '<input type="number" id="macros-protein" min="0" step="1" placeholder="Ex: 90">' +
            '<label for="macros-carb">Carboidratos (g)</label>' +
            '<input type="number" id="macros-carb" min="0" step="1" placeholder="Ex: 150">' +
            '<label for="macros-fat">Gorduras (g)</label>' +
            '<input type="number" id="macros-fat" min="0" step="1" placeholder="Ex: 50">' +
          '</form>' +
          '<div class="modal-footer">' +
            '<button type="button" class="btn btn-outline modal-macros-cancel">Cancelar</button>' +
            '<button type="submit" form="form-macros" class="btn btn-success">Salvar</button>' +
          '</div>' +
        '</div>';
      overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModalMacros(); });
      overlay.querySelector('.modal-close').addEventListener('click', closeModalMacros);
      overlay.querySelector('.modal-macros-cancel').addEventListener('click', closeModalMacros);
      overlay.querySelector('#form-macros').addEventListener('submit', function (e) {
        e.preventDefault();
        var p = parseInt(document.getElementById('macros-protein').value, 10);
        var c = parseInt(document.getElementById('macros-carb').value, 10);
        var f = parseInt(document.getElementById('macros-fat').value, 10);
        var today = Store.getTodayKey();
        var log = Store.getToday();
        if (!isNaN(p) && p >= 0) log.protein = p;
        if (!isNaN(c) && c >= 0) log.carb = c;
        if (!isNaN(f) && f >= 0) log.fat = f;
        Store.setLog(today, { protein: log.protein, carb: log.carb, fat: log.fat });
        closeModalMacros();
        window.dispatchEvent(new CustomEvent('vida-saudavel-update'));
      });
      document.body.appendChild(overlay);
      modalMacros = overlay;
    }
    var t = Store.getToday();
    document.getElementById('macros-protein').value = t.protein || '';
    document.getElementById('macros-carb').value = t.carb || '';
    document.getElementById('macros-fat').value = t.fat || '';
    modalMacros.classList.add('is-open');
  }
  function closeModalMacros() {
    if (modalMacros) modalMacros.classList.remove('is-open');
  }

  function closeModal() {
    if (modal) modal.classList.remove('is-open');
    currentMetric = null;
  }

  var modalMetas = null;
  function createModalMetas() {
    if (modalMetas) return modalMetas;
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-metas';
    overlay.innerHTML =
      '<div class="modal-box modal-metas-box" role="dialog" aria-labelledby="modal-metas-title" aria-modal="true">' +
        '<div class="modal-header">' +
          '<h2 class="modal-title" id="modal-metas-title">Definir metas</h2>' +
          '<button type="button" class="modal-close" aria-label="Fechar">&times;</button>' +
        '</div>' +
        '<form id="form-metas" class="modal-body">' +
          '<label for="meta-calories">Calorias (meta diária)</label>' +
          '<input type="number" id="meta-calories" min="0" step="1" placeholder="Ex: 2000">' +
          '<label for="meta-water">Água (litros/dia)</label>' +
          '<input type="number" id="meta-water" min="0" step="0.1" placeholder="Ex: 3">' +
          '<label for="meta-exercise">Exercício (minutos/semana)</label>' +
          '<input type="number" id="meta-exercise" min="0" step="1" placeholder="Ex: 150">' +
          '<label for="meta-meditation">Meditação (minutos/semana)</label>' +
          '<input type="number" id="meta-meditation" min="0" step="1" placeholder="Ex: 70">' +
        '</form>' +
        '<div class="modal-footer">' +
          '<button type="button" class="btn btn-outline modal-metas-cancel">Cancelar</button>' +
          '<button type="submit" form="form-metas" class="btn btn-success">Salvar metas</button>' +
        '</div>' +
      '</div>';
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModalMetas(); });
    overlay.querySelector('.modal-close').addEventListener('click', closeModalMetas);
    overlay.querySelector('.modal-metas-cancel').addEventListener('click', closeModalMetas);
    overlay.querySelector('#form-metas').addEventListener('submit', function (e) {
      e.preventDefault();
      var cal = parseInt(document.getElementById('meta-calories').value, 10);
      var water = parseFloat(document.getElementById('meta-water').value, 10);
      var ex = parseInt(document.getElementById('meta-exercise').value, 10);
      var med = parseInt(document.getElementById('meta-meditation').value, 10);
      var obj = {};
      if (!isNaN(cal) && cal >= 0) obj.calories = cal;
      if (!isNaN(water) && water >= 0) obj.waterL = water;
      if (!isNaN(ex) && ex >= 0) obj.exerciseMinPerWeek = ex;
      if (!isNaN(med) && med >= 0) obj.meditationMinPerWeek = med;
      Store.setGoals(obj);
      closeModalMetas();
      window.dispatchEvent(new CustomEvent('vida-saudavel-update'));
    });
    document.body.appendChild(overlay);
    modalMetas = overlay;
    return overlay;
  }
  function openModalMetas() {
    createModalMetas();
    var g = Store.getGoals();
    document.getElementById('meta-calories').value = g.calories || '';
    document.getElementById('meta-water').value = g.waterL || '';
    document.getElementById('meta-exercise').value = g.exerciseMinPerWeek || '';
    document.getElementById('meta-meditation').value = g.meditationMinPerWeek || '';
    modalMetas.classList.add('is-open');
  }
  function closeModalMetas() {
    if (modalMetas) modalMetas.classList.remove('is-open');
  }

  function createDropdown() {
    if (dropdown) return dropdown;
    dropdown = document.createElement('div');
    dropdown.className = 'dropdown-menu';
    dropdown.id = 'dropdown-registro';
    dropdown.innerHTML = '<button type="button" data-action="registrar">Registrar</button>';
    document.body.appendChild(dropdown);
    dropdown.querySelector('button').addEventListener('click', function () {
      if (currentMetric) openModal(currentMetric);
      closeDropdown();
    });
    document.addEventListener('click', function () { closeDropdown(); });
    return dropdown;
  }

  function closeDropdown() {
    if (dropdown) dropdown.classList.remove('is-open');
  }

  function openDropdown(btn, metric) {
    currentMetric = metric;
    createDropdown();
    var rect = btn.getBoundingClientRect();
    dropdown.style.position = 'fixed';
    dropdown.style.left = rect.right - 160 + 'px';
    dropdown.style.top = (rect.bottom + 4) + 'px';
    dropdown.classList.add('is-open');
  }

  document.addEventListener('DOMContentLoaded', function () {
    createModal();
    document.querySelectorAll('.card-dropdown').forEach(function (btn) {
      var card = btn.closest('.metric-card');
      if (!card) return;
      var metric = card.dataset.metric || (card.classList.contains('calories') ? 'calories' : card.classList.contains('exercises') ? 'exercise' : card.classList.contains('water') ? 'water' : card.classList.contains('weight') ? 'weight' : null);
      if (!metric) return;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        e.preventDefault();
        openDropdown(btn, metric);
      });
    });

    /* Água: clicar no copo define quantidade até aquele copo (cada copo = 0.5 L) */
    document.querySelectorAll('.water-glasses .glass').forEach(function (glass, i) {
      glass.addEventListener('click', function () {
        var liters = (i + 1) * 0.5;
        Store.setLog(Store.getTodayKey(), { waterL: liters });
        window.dispatchEvent(new CustomEvent('vida-saudavel-update'));
      });
    });

    var btnMetas = document.getElementById('btn-metas');
    if (btnMetas) btnMetas.addEventListener('click', openModalMetas);
    var btnMacros = document.getElementById('btn-registro-macros');
    if (btnMacros) btnMacros.addEventListener('click', openModalMacros);
    var btnReceita = document.getElementById('btn-adicionar-receita');
    if (btnReceita) btnReceita.addEventListener('click', openModalReceita);
  });

  var modalReceita = null;
  function openModalReceita() {
    if (!modalReceita) {
      var overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.id = 'modal-receita';
      overlay.innerHTML =
        '<div class="modal-box modal-receita-box" role="dialog" aria-labelledby="modal-receita-title">' +
          '<div class="modal-header">' +
            '<h2 class="modal-title" id="modal-receita-title">Adicionar receita</h2>' +
            '<button type="button" class="modal-close" aria-label="Fechar">&times;</button>' +
          '</div>' +
          '<form id="form-receita" class="modal-body">' +
            '<label for="receita-name">Nome da receita</label>' +
            '<input type="text" id="receita-name" required placeholder="Ex: Salada de Quinoa">' +
            '<label for="receita-category">Categoria</label>' +
            '<select id="receita-category">' +
              '<option value="cafe">Café da Manhã</option>' +
              '<option value="almoco">Almoço</option>' +
              '<option value="jantar">Jantar</option>' +
            '</select>' +
            '<label for="receita-image">URL da imagem (opcional)</label>' +
            '<input type="url" id="receita-image" placeholder="https://...">' +
            '<label for="receita-calories">Calorias</label>' +
            '<input type="number" id="receita-calories" min="0" step="1" placeholder="Ex: 450">' +
            '<label for="receita-time">Tempo (minutos)</label>' +
            '<input type="number" id="receita-time" min="0" step="1" placeholder="Ex: 20">' +
          '</form>' +
          '<div class="modal-footer">' +
            '<button type="button" class="btn btn-outline modal-receita-cancel">Cancelar</button>' +
            '<button type="submit" form="form-receita" class="btn btn-success">Adicionar</button>' +
          '</div>' +
        '</div>';
      overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModalReceita(); });
      overlay.querySelector('.modal-close').addEventListener('click', closeModalReceita);
      overlay.querySelector('.modal-receita-cancel').addEventListener('click', closeModalReceita);
      overlay.querySelector('#form-receita').addEventListener('submit', function (e) {
        e.preventDefault();
        var name = document.getElementById('receita-name').value.trim();
        if (!name) return;
        var category = document.getElementById('receita-category').value;
        var imageUrl = document.getElementById('receita-image').value.trim();
        var calories = parseInt(document.getElementById('receita-calories').value, 10);
        var time = parseInt(document.getElementById('receita-time').value, 10);
        Store.addRecipe({
          name: name,
          category: category,
          imageUrl: imageUrl || '',
          calories: isNaN(calories) ? 0 : calories,
          timeMinutes: isNaN(time) ? 0 : time
        });
        closeModalReceita();
        window.dispatchEvent(new CustomEvent('vida-saudavel-update'));
      });
      document.body.appendChild(overlay);
      modalReceita = overlay;
    }
    document.getElementById('receita-name').value = '';
    document.getElementById('receita-category').value = 'almoco';
    document.getElementById('receita-image').value = '';
    document.getElementById('receita-calories').value = '';
    document.getElementById('receita-time').value = '';
    modalReceita.classList.add('is-open');
  }
  function closeModalReceita() {
    if (modalReceita) modalReceita.classList.remove('is-open');
  }

  window.VidaSaudavelUI = { openModal: openModal, closeModal: closeModal, openModalMetas: openModalMetas };
})();
