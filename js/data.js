/**
 * Vida Saudável - data.js
 * Store central: localStorage para logs diários e metas.
 * Usado em todas as páginas para ler/escrever dados.
 */
window.VidaSaudavelStore = (function () {
  'use strict';

  var STORAGE_KEY = 'vida-saudavel-data';

  function getTodayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getWeekDates() {
    var today = new Date();
    var day = today.getDay();
    var diff = today.getDate() - day + (day === 0 ? -6 : 1);
    var seg = new Date(today);
    seg.setDate(diff);
    var out = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(seg);
      d.setDate(seg.getDate() + i);
      out.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
    }
    return out;
  }

  function defaultGoals() {
    return {
      calories: 2000,
      waterL: 3,
      exerciseMinPerWeek: 150,
      meditationMinPerWeek: 70
    };
  }

  function defaultProfile() {
    return {
      name: 'Ana',
      avatarUrl: 'https://i.pravatar.cc/80?img=5',
      heightCm: 170,
      weightKg: 65,
      birthDate: '',
      goal: 'manter'
    };
  }

  function defaultLog() {
    return {
      calories: 0,
      waterL: 0,
      exerciseMin: 0,
      meditationMin: 0,
      weight: null,
      protein: 0,
      carb: 0,
      fat: 0
    };
  }

  function getData() {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { goals: defaultGoals(), logs: {}, recipes: [], profile: defaultProfile() };
    }
    try {
      var data = JSON.parse(raw);
      data.logs = data.logs || {};
      data.goals = data.goals || defaultGoals();
      data.recipes = data.recipes || [];
      data.profile = data.profile || defaultProfile();
      return data;
    } catch (e) {
      return { goals: defaultGoals(), logs: {}, recipes: [], profile: defaultProfile() };
    }
  }

  function setData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function getLog(date) {
    var data = getData();
    if (!data.logs[date]) data.logs[date] = defaultLog();
    return data.logs[date];
  }

  function setLog(date, log) {
    var data = getData();
    data.logs[date] = Object.assign({}, defaultLog(), data.logs[date], log);
    setData(data);
  }

  function getGoals() {
    return getData().goals || defaultGoals();
  }

  function setGoals(goals) {
    var data = getData();
    data.goals = Object.assign({}, defaultGoals(), data.goals, goals);
    setData(data);
  }

  function getProfile() {
    return Object.assign({}, defaultProfile(), getData().profile || {});
  }

  function setProfile(profile) {
    var data = getData();
    data.profile = Object.assign({}, defaultProfile(), data.profile, profile);
    setData(data);
  }

  function getToday() {
    return getLog(getTodayKey());
  }

  function addCalories(date, amount) {
    var log = getLog(date);
    log.calories = (log.calories || 0) + amount;
    setLog(date, log);
  }

  function addWater(date, amount) {
    var log = getLog(date);
    log.waterL = Math.round(((log.waterL || 0) + amount) * 10) / 10;
    setLog(date, log);
  }

  function setWeight(date, kg) {
    if (kg == null || kg === '') { setLog(date, { weight: null }); return; }
    var n = typeof kg === 'number' ? kg : parseFloat(String(kg).replace(',', '.'), 10);
    if (isNaN(n) || n < 20 || n > 300) return;
    setLog(date, { weight: n });
  }

  function addExercise(date, minutes) {
    var log = getLog(date);
    log.exerciseMin = (log.exerciseMin || 0) + minutes;
    setLog(date, log);
  }

  function addMeditation(date, minutes) {
    var log = getLog(date);
    log.meditationMin = (log.meditationMin || 0) + minutes;
    setLog(date, log);
  }

  function getWeekData() {
    var keys = getWeekDates();
    return keys.map(function (k) { return getLog(k); });
  }

  /** Retorna as chaves dos últimos 28 dias (4 semanas) para relatório mensal */
  function getMonthDates() {
    var out = [];
    var d = new Date();
    for (var i = 27; i >= 0; i--) {
      var x = new Date(d);
      x.setDate(d.getDate() - i);
      var key = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
      out.push(key);
    }
    return out;
  }

  function getMonthData() {
    var keys = getMonthDates();
    return keys.map(function (k) { return getLog(k); });
  }

  /** Agrega dados do mês em 4 semanas (cada semana = soma dos 7 dias) */
  function getMonthDataByWeeks() {
    var keys = getMonthDates();
    var weeks = [];
    for (var w = 0; w < 4; w++) {
      var weekKeys = keys.slice(w * 7, (w + 1) * 7);
      var logs = weekKeys.map(function (k) { return getLog(k); });
      weeks.push({
        calories: logs.reduce(function (s, l) { return s + (l.calories || 0); }, 0),
        exerciseMin: logs.reduce(function (s, l) { return s + (l.exerciseMin || 0); }, 0),
        waterL: logs.reduce(function (s, l) { return s + (l.waterL || 0); }, 0),
        meditationMin: logs.reduce(function (s, l) { return s + (l.meditationMin || 0); }, 0),
        weight: (logs[logs.length - 1] && logs[logs.length - 1].weight != null) ? logs[logs.length - 1].weight : null
      });
    }
    return weeks;
  }

  function getWeightHistory(weeks) {
    weeks = weeks || 4;
    var out = [];
    var d = new Date();
    for (var w = 0; w < weeks; w++) {
      var weekStart = new Date(d);
      weekStart.setDate(d.getDate() - 7 * (weeks - w));
      var key = weekStart.getFullYear() + '-' + String(weekStart.getMonth() + 1).padStart(2, '0') + '-' + String(weekStart.getDate()).padStart(2, '0');
      var log = getLog(key);
      out.push({ key: key, weight: log.weight });
    }
    return out;
  }

  function getMeditationStreak() {
    var keys = getWeekDates();
    var streak = 0;
    for (var i = keys.length - 1; i >= 0; i--) {
      var log = getLog(keys[i]);
      if ((log.meditationMin || 0) >= 1) streak++; else break;
    }
    return streak;
  }

  function getRecipes() {
    return (getData().recipes || []).slice();
  }

  /** Receitas sugeridas para perfil: 1,70m, 65kg, foco em ganhar massa. Imagens: Picsum (estável) + Unsplash. */
  function getDefaultRecipesMassGain() {
    var pic = 'https://picsum.photos/seed/';
    var u = 'https://images.unsplash.com/photo-';
    return [
      { id: 'mass-1', name: 'Omelete com aveia e banana', category: 'cafe', imageUrl: pic + 'omelete1/400/260', calories: 420, timeMinutes: 15 },
      { id: 'mass-2', name: 'Panqueca de proteína com mel', category: 'cafe', imageUrl: pic + 'panqueca2/400/260', calories: 380, timeMinutes: 20 },
      { id: 'mass-3', name: 'Tapioca com ovo, queijo e frango', category: 'cafe', imageUrl: pic + 'tapioca3/400/260', calories: 480, timeMinutes: 12 },
      { id: 'mass-4', name: 'Mingau de aveia com whey e banana', category: 'cafe', imageUrl: pic + 'aveia4/400/260', calories: 520, timeMinutes: 10 },
      { id: 'mass-5', name: 'Frango com batata doce e brócolis', category: 'almoco', imageUrl: u + '1546069901-ba9599a7e63c?w=400&h=260&fit=crop&q=80', calories: 580, timeMinutes: 35 },
      { id: 'mass-6', name: 'Arroz integral com frango e feijão', category: 'almoco', imageUrl: pic + 'arroz6/400/260', calories: 620, timeMinutes: 45 },
      { id: 'mass-7', name: 'Carne magra com arroz e salada verde', category: 'almoco', imageUrl: pic + 'carne7/400/260', calories: 650, timeMinutes: 40 },
      { id: 'mass-8', name: 'Salmão com quinoa e legumes', category: 'almoco', imageUrl: u + '1467003909585-2f8a727002ee?w=400&h=260&fit=crop&q=80', calories: 540, timeMinutes: 30 },
      { id: 'mass-9', name: 'Frango grelhado com massa integral', category: 'almoco', imageUrl: pic + 'frango9/400/260', calories: 590, timeMinutes: 25 },
      { id: 'mass-10', name: 'Atum com grão-de-bico e salada', category: 'jantar', imageUrl: pic + 'atum10/400/260', calories: 470, timeMinutes: 20 },
      { id: 'mass-11', name: 'Frango ao curry com arroz basmati', category: 'jantar', imageUrl: pic + 'curry11/400/260', calories: 560, timeMinutes: 35 },
      { id: 'mass-12', name: 'Omelete de claras com queijo e espinafre', category: 'jantar', imageUrl: pic + 'omelete12/400/260', calories: 320, timeMinutes: 15 },
      { id: 'mass-13', name: 'Peito de peru com batata e aspargos', category: 'jantar', imageUrl: pic + 'peru13/400/260', calories: 450, timeMinutes: 30 },
      { id: 'mass-14', name: 'Salmão grelhado com abacate', category: 'jantar', imageUrl: u + '1467003909585-2f8a727002ee?w=400&h=260&fit=crop&q=80', calories: 510, timeMinutes: 25 }
    ];
  }

  function seedRecipesForMassGainIfEmpty() {
    var data = getData();
    if (!data.recipes || data.recipes.length === 0) {
      data.recipes = getDefaultRecipesMassGain();
      setData(data);
    }
  }

  /** Registra treinos de exemplo na semana atual se ainda não houver nenhum. */
  function seedTreinosSemanaIfEmpty() {
    var keys = getWeekDates();
    var total = keys.reduce(function (s, k) { return s + (getLog(k).exerciseMin || 0); }, 0);
    if (total > 0) return;
    var minutosPorDia = [30, 0, 45, 40, 35, 0, 45];
    keys.forEach(function (key, i) {
      var min = minutosPorDia[i] || 0;
      if (min > 0) addExercise(key, min);
    });
  }

  function addRecipe(recipe) {
    var data = getData();
    var r = {
      id: String(Date.now()),
      name: recipe.name || 'Receita',
      category: recipe.category || 'almoco',
      imageUrl: recipe.imageUrl || '',
      calories: recipe.calories || 0,
      timeMinutes: recipe.timeMinutes || 0
    };
    data.recipes = data.recipes || [];
    data.recipes.push(r);
    setData(data);
    return r.id;
  }

  function deleteRecipe(id) {
    var data = getData();
    data.recipes = (data.recipes || []).filter(function (r) { return r.id !== id; });
    setData(data);
  }

  return {
    getTodayKey: getTodayKey,
    getWeekDates: getWeekDates,
    getData: getData,
    setData: setData,
    getLog: getLog,
    setLog: setLog,
    getGoals: getGoals,
    setGoals: setGoals,
    getProfile: getProfile,
    setProfile: setProfile,
    getToday: getToday,
    addCalories: addCalories,
    addWater: addWater,
    setWeight: setWeight,
    addExercise: addExercise,
    addMeditation: addMeditation,
    getWeekData: getWeekData,
    getMonthDates: getMonthDates,
    getMonthData: getMonthData,
    getMonthDataByWeeks: getMonthDataByWeeks,
    getWeightHistory: getWeightHistory,
    getMeditationStreak: getMeditationStreak,
    getRecipes: getRecipes,
    addRecipe: addRecipe,
    deleteRecipe: deleteRecipe,
    seedRecipesForMassGainIfEmpty: seedRecipesForMassGainIfEmpty,
    seedTreinosSemanaIfEmpty: seedTreinosSemanaIfEmpty
  };
})();
