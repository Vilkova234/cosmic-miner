let STATE = {
  ore: 0,
  perClick: 1,
  autoOre: 0,
  heat: 0, // 0–100
  isOverheated: false,
  upgrades: {
    perClick: { level: 0 },
    autoOre: { level: 0 }
  },
  target: 500,
  gameActive: false
};

let autoTickTimer = null;

// DOM-элементы
const el = {
  startScreen: document.getElementById('start-screen'),
  gameScreen: document.getElementById('game-screen'),
  winScreen: document.getElementById('win-screen'),
  oreCount: document.getElementById('ore-count'),
  heatPercent: document.getElementById('heat-percent'),
  btnMine: document.getElementById('btn-mine'),
  heatWarning: document.getElementById('heat-warning'),
  btnStart: document.getElementById('btn-start'),
  btnRestart: document.getElementById('btn-restart'),
  upgradeItems: document.querySelectorAll('.upgrade-item')
};

function updateUI() {
  el.oreCount.textContent = STATE.ore;
  el.heatPercent.textContent = Math.round(STATE.heat);

  // Кнопка добычи блокируется при перегреве
  el.btnMine.disabled = STATE.isOverheated;
  el.heatWarning.classList.toggle('hidden', !STATE.isOverheated);
  el.btnMine.textContent = STATE.isOverheated ? 'Перегрев!' : 'Добыть';

  // Цены улучшений: базовая цена × (текущий уровень + 1)
  STATE.upgrades.perClick.price = 10 * (STATE.upgrades.perClick.level + 1);
  STATE.upgrades.autoOre.price = 20 * (STATE.upgrades.autoOre.level + 1);

  el.upgradeItems.forEach(item => {
    const type = item.dataset.type;
    const costEl = item.querySelector('.cost');
    const btnBuy = item.querySelector('.btn-buy');
    const price = type === 'per-click'
      ? STATE.upgrades.perClick.price
      : STATE.upgrades.autoOre.price;

    costEl.textContent = price;
    btnBuy.disabled = STATE.ore < price;
  });
}

function switchScreen(from, to) {
  if (from) from.classList.add('hidden');
  if (to) to.classList.remove('hidden');
}

function startGame() {
  STATE = {
    ore: 0,
    perClick: 1,
    autoOre: 0,
    heat: 0,
    isOverheated: false,
    upgrades: { perClick: { level: 0 }, autoOre: { level: 0 } },
    target: 500,
    gameActive: true
  };

  // Перезапускаем таймер авто-добычи (старый гасим, чтобы не плодить копии)
  if (autoTickTimer) clearInterval(autoTickTimer);
  autoTickTimer = setInterval(autoTick, 1000);

  updateUI();
  switchScreen(el.startScreen, el.gameScreen);
}

function autoTick() {
  if (!STATE.gameActive || STATE.isOverheated) return;
  STATE.ore += STATE.autoOre;
  checkWin();
  updateUI();
}

function mine() {
  if (!STATE.gameActive || STATE.isOverheated) return;

  STATE.ore += STATE.perClick;
  STATE.heat += 15; // перегрев за каждый клик
  if (STATE.heat > 100) STATE.heat = 100;

  if (STATE.heat >= 100) overheatStart();

  checkWin();
  updateUI();
}

function overheatStart() {
  STATE.isOverheated = true;
  setTimeout(overheatEnd, 5000); // 5 секунд охлаждения
}

function overheatEnd() {
  STATE.isOverheated = false;
  STATE.heat = 0;
  updateUI();
}

function buyUpgrade(type) {
  const key = type === 'per-click' ? 'perClick' : 'autoOre';
  const price = STATE.upgrades[key].price;

  if (STATE.ore < price) return;

  STATE.ore -= price;
  STATE.upgrades[key].level++;
  if (key === 'perClick') STATE.perClick++;
  else STATE.autoOre++;

  updateUI();
}

function checkWin() {
  if (STATE.ore >= STATE.target && STATE.gameActive) {
    STATE.gameActive = false;
    if (autoTickTimer) clearInterval(autoTickTimer);
    switchScreen(el.gameScreen, el.winScreen);
  }
}

// Слушатели событий
el.btnStart.addEventListener('click', startGame);
el.btnRestart.addEventListener('click', startGame);
el.btnMine.addEventListener('click', mine);

el.upgradeItems.forEach(item => {
  const btn = item.querySelector('.btn-buy');
  btn.addEventListener('click', () => buyUpgrade(item.dataset.type));
});
