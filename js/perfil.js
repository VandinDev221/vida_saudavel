/**
 * Vida Saudável - perfil.js
 * Página perfil.html: carrega e salva dados do perfil no store.
 * Também atualiza o header (avatar e saudação) em qualquer página quando o store existe.
 */
(function () {
  'use strict';

  var Store = window.VidaSaudavelStore;

  function updateHeaderProfile() {
    if (!Store) return;
    var profile = Store.getProfile();
    var greeting = document.getElementById('header-greeting') || document.querySelector('.user-greeting');
    var avatar = document.getElementById('header-avatar') || document.querySelector('.user-avatar');
    var name = (profile.name || '').trim() || 'Usuário';
    if (greeting) greeting.textContent = 'Olá, ' + name + '!';
    if (avatar) {
      avatar.src = (profile.avatarUrl || '').trim() || 'https://i.pravatar.cc/80?img=5';
      avatar.alt = name;
      avatar.onerror = function () {
        this.onerror = null;
        this.src = 'https://i.pravatar.cc/80?img=5';
      };
    }
  }

  if (Store) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', updateHeaderProfile);
    } else {
      updateHeaderProfile();
    }
    window.addEventListener('vida-saudavel-update', updateHeaderProfile);
  }

  /* Página de perfil: formulário */
  var formName = document.getElementById('perfil-name');
  var formAvatar = document.getElementById('perfil-avatar');
  var formAvatarPreview = document.getElementById('perfil-avatar-preview');
  var formHeight = document.getElementById('perfil-height');
  var formWeight = document.getElementById('perfil-weight');
  var formBirth = document.getElementById('perfil-birth');
  var formSave = document.getElementById('perfil-save');
  var formSavedMsg = document.getElementById('perfil-saved-msg');

  if (!formName) return;

  function loadForm() {
    if (!Store) return;
    var p = Store.getProfile();
    formName.value = p.name || '';
    formAvatar.value = p.avatarUrl || '';
    formHeight.value = p.heightCm != null && p.heightCm > 0 ? p.heightCm : '';
    formWeight.value = p.weightKg != null && p.weightKg > 0 ? p.weightKg : '';
    formBirth.value = p.birthDate || '';
    var goalRadios = document.querySelectorAll('input[name="perfil-goal"]');
    goalRadios.forEach(function (r) {
      r.checked = r.value === (p.goal || 'manter');
    });
    updatePreview(formAvatar.value);
  }

  function updatePreview(url) {
    if (!formAvatarPreview) return;
    url = (url || '').trim();
    formAvatarPreview.src = url || 'https://i.pravatar.cc/80?img=5';
    formAvatarPreview.alt = formName.value.trim() || 'Foto';
    formAvatarPreview.onerror = function () {
      this.onerror = null;
      this.src = 'https://i.pravatar.cc/80?img=5';
    };
  }

  if (formAvatar) {
    formAvatar.addEventListener('input', function () {
      updatePreview(this.value);
    });
  }

  if (formSave) {
    formSave.addEventListener('click', function () {
      if (!Store) return;
      var name = (formName.value || '').trim();
      if (!name) {
        formName.focus();
        return;
      }
      var profile = {
        name: name,
        avatarUrl: (formAvatar && formAvatar.value) ? formAvatar.value.trim() : '',
        heightCm: formHeight && formHeight.value ? parseInt(formHeight.value, 10) : null,
        weightKg: formWeight && formWeight.value ? parseFloat(formWeight.value.replace(',', '.'), 10) : null,
        birthDate: formBirth && formBirth.value ? formBirth.value : '',
        goal: (document.querySelector('input[name="perfil-goal"]:checked') || {}).value || 'manter'
      };
      if (!profile.heightCm || profile.heightCm < 100 || profile.heightCm > 250) profile.heightCm = Store.getProfile().heightCm;
      if (!profile.weightKg || profile.weightKg < 30 || profile.weightKg > 300) profile.weightKg = Store.getProfile().weightKg;
      Store.setProfile(profile);
      if (formSavedMsg) {
        formSavedMsg.style.display = 'block';
        setTimeout(function () {
          formSavedMsg.style.display = 'none';
        }, 3000);
      }
      window.dispatchEvent(new CustomEvent('vida-saudavel-update'));
    });
  }

  if (Store) {
    loadForm();
  }
})();
