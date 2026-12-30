const MONTHS = 8;
const DAYS = 30;
const TOTAL = MONTHS * DAYS;
const GOAL_MG = 8700;
const STORAGE_KEY = 'pills_tracker_mg_v1';
const CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';

const trackerEl = document.getElementById('tracker');
const doneEl = document.getElementById('doneCount');
const leftMgEl = document.getElementById('leftMg');
const mgEl = document.getElementById('totalMg');
const diffEl = document.getElementById('goalDiff');
const pctEl = document.getElementById('goalPct');
const barEl = document.getElementById('progressBar');
const resetBtn = document.getElementById('resetBtn');

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

let state = loadState();
const mgForMonth = (m) => (m <= 3 ? 30 : 40);

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // На file:// или в строгом режиме хранилище может быть недоступно
  }
}

function updateHud() {
  let done = 0;
  let totalMg = 0;

  for (let m = 1; m <= MONTHS; m++) {
    const dose = mgForMonth(m);
    let monthDone = 0;

    for (let d = 1; d <= DAYS; d++) {
      if (state[`${m}-${d}`]) {
        done++;
        monthDone++;
        totalMg += dose;
      }
    }

    const counter = document.getElementById(`m-count-${m}`);
    if (counter) counter.textContent = `${monthDone}/${DAYS}`;
  }

  const leftMg = Math.max(0, GOAL_MG - totalMg);
  const pct = Math.min(100, (totalMg / GOAL_MG) * 100);

  if (doneEl) doneEl.textContent = `${done}/${TOTAL}`;
  if (leftMgEl) leftMgEl.textContent = `${leftMg.toLocaleString('ru-RU')} мг`;
  if (mgEl) mgEl.textContent = `${totalMg.toLocaleString('ru-RU')} мг`;
  if (diffEl) {
    diffEl.textContent = totalMg >= GOAL_MG
      ? 'Курс закрыт: 8 700 мг'
      : `Осталось дней: ${TOTAL - done}`;
  }
  if (pctEl) pctEl.textContent = `${pct.toFixed(1)}%`;
  if (barEl) barEl.style.width = `${pct}%`;
}

function setCellVisual(cell, dayNum, checked) {
  cell.classList.toggle('checked', checked);
  cell.innerHTML = checked ? CHECK_SVG : String(dayNum);
}

function render() {
  if (!trackerEl) return;
  trackerEl.innerHTML = '';

  const fragment = document.createDocumentFragment();

  for (let m = 1; m <= MONTHS; m++) {
    const card = document.createElement('section');
    card.className = 'month-card';
    card.innerHTML = `
      <div class="month-top">
        <div class="month-title">Месяц ${m}</div>
        <div class="month-meta">
          <span id="m-count-${m}">0/${DAYS}</span>
          <span class="badge">+${mgForMonth(m)} мг</span>
        </div>
      </div>
    `;

    const grid = document.createElement('div');
    grid.className = 'grid';

    for (let d = 1; d <= DAYS; d++) {
      const key = `${m}-${d}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day';
      setCellVisual(btn, d, Boolean(state[key]));

      btn.addEventListener('click', () => {
        state[key] = !state[key];
        save();
        setCellVisual(btn, d, state[key]);
        updateHud();
      });

      grid.appendChild(btn);
    }

    card.appendChild(grid);
    fragment.appendChild(card);
  }

  trackerEl.appendChild(fragment);
  updateHud();
}

if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    if (confirm('Точно сбросить все отметки?')) {
      state = {};
      save();
      render();
    }
  });
}

try {
  render();
} catch (err) {
  if (trackerEl) {
    trackerEl.textContent = `Ошибка рендера: ${err.message}`;
  }
}