
// =========================
// ToDoアプリ
// 保存先：ブラウザ内のlocalStorage
// =========================

const STORAGE_KEY = 'class-todo-items-v1';
const POINTS_PER_TASK = 10;

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const categoryInput = document.getElementById('todo-category');
const dateInput = document.getElementById('todo-date');

const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');
const todoCount = document.getElementById('todo-count');

const warningSection = document.getElementById('warning-section');
const warningList = document.getElementById('warning-list');

const currentTime = document.getElementById('current-time');
const currentDate = document.getElementById('current-date');

const calendarMonth = document.getElementById('calendar-month');
const calendarDays = document.getElementById('calendar-days');

const prevMonthButton = document.getElementById('prev-month');
const nextMonthButton = document.getElementById('next-month');

// ポイント表示
const weeklyPoints = document.getElementById('weekly-points');
const monthlyPoints = document.getElementById('monthly-points');
const yearlyPoints = document.getElementById('yearly-points');

const categories = {
  '勉強': 'category-study',
  '趣味': 'category-hobby',
  '雑事': 'category-misc'
};

// =========================
// 日付関連
// =========================

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  if (!dateString) return '';

  const [year, month, day] = dateString.split('-');

  return `${year}年${Number(month)}月${Number(day)}日`;
}

function getTomorrowDate() {
  const tomorrow = new Date();

  tomorrow.setDate(tomorrow.getDate() + 1);

  return getLocalDateString(tomorrow);
}

// =========================
// 現在時刻の表示
// =========================

function updateClock() {
  const now = new Date();

  currentTime.textContent = now.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  currentDate.textContent = now.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  });
}

updateClock();

setInterval(updateClock, 1000);

// =========================
// ToDoデータの読み込み
// =========================

let todos = loadTodos();

function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    return stored.map(todo => ({
      ...todo,
      category: categories[todo.category]
        ? todo.category
        : '雑事',
      date: typeof todo.date === 'string'
        ? todo.date
        : '',
      completedAt: typeof todo.completedAt === 'string'
        ? todo.completedAt
        : ''
    }));

  } catch {
    return [];
  }
}

// =========================
// 保存と再描画
// =========================

function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}

// =========================
// ToDoの追加
// =========================

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  const category = categoryInput.value;
  const date = dateInput.value;

  todos.push({
    id: crypto.randomUUID(),
    text,
    category,
    date,
    completed: false,
    completedAt: ''
  });

  input.value = '';

  saveAndRender();

  input.focus();
});

// =========================
// ToDoの完了・削除
// =========================

function createTodoItem(todo) {
  const item = document.createElement('li');

  item.className =
    'todo-item' + (todo.completed ? ' completed' : '');

  // チェックボックス
  const check = document.createElement('input');

  check.type = 'checkbox';
  check.className = 'todo-checkbox';
  check.checked = Boolean(todo.completed);

  check.setAttribute(
    'aria-label',
    todo.text + 'を完了にする'
  );

  check.addEventListener('change', () => {

    todo.completed = check.checked;

    if (check.checked) {
      // 完了した日付を記録
      todo.completedAt = getLocalDateString();
    } else {
      // 未完了に戻したらポイントを取り消す
      todo.completedAt = '';
    }

    saveAndRender();
  });

  // ToDo情報
  const info = document.createElement('div');

  info.className = 'todo-info';

  const text = document.createElement('span');

  text.className = 'todo-text';
  text.textContent = todo.text;

  info.append(text);

  // カテゴリーと期限
  const details = document.createElement('div');

  details.className = 'todo-details';

  const category = document.createElement('span');

  category.className =
    'category-label ' +
    (categories[todo.category] || categories['雑事']);

  category.textContent = todo.category || '雑事';

  details.append(category);

  if (todo.date) {
    const date = document.createElement('span');

    date.className = 'todo-date';

    if (todo.date === getTomorrowDate() && !todo.completed) {
      date.classList.add('tomorrow');
      date.textContent = '⚠ 明日期限';
    } else {
      date.textContent = '期限：' + formatDate(todo.date);
    }

    details.append(date);
  }

  info.append(details);

  // 削除ボタン
  const deleteButton = document.createElement('button');

  deleteButton.type = 'button';
  deleteButton.className = 'delete-button';
  deleteButton.textContent = '削除';

  deleteButton.setAttribute(
    'aria-label',
    todo.text + 'を削除'
  );

  deleteButton.addEventListener('click', () => {
    todos = todos.filter(
      item => item.id !== todo.id
    );

    saveAndRender();
  });

  item.append(check, info, deleteButton);

  return item;
}

// =========================
// 期限警告
// =========================

function renderWarnings() {
  warningList.replaceChildren();

  const tomorrow = getTomorrowDate();

  const warningTodos = todos.filter(todo => {
    return (
      !todo.completed &&
      todo.date === tomorrow
    );
  });

  warningSection.hidden = warningTodos.length === 0;

  for (const todo of warningTodos) {
    const item = document.createElement('div');

    item.className = 'warning-item';

    const icon = document.createElement('span');

    icon.className = 'warning-icon';
    icon.textContent = '⚠';

    const text = document.createElement('span');

    text.className = 'warning-text';
    text.textContent = todo.text;

    const category = document.createElement('span');

    category.className = 'warning-category';
    category.textContent = todo.category;

    item.append(icon, text, category);

    warningList.append(item);
  }
}

// =========================
// ポイント集計
// =========================

// 指定した期間に獲得したポイントを計算
function calculatePoints(startDate, endDate) {

  const completedTodos = todos.filter(todo => {
    return (
      todo.completed &&
      todo.completedAt &&
      todo.completedAt >= startDate &&
      todo.completedAt <= endDate
    );
  });

  return completedTodos.length * POINTS_PER_TASK;
}

// =========================
// 週間・月間・年間ポイント
// =========================

function renderPoints() {
  const now = new Date();

  // 週間：月曜日から日曜日
  const weekStart = new Date(now);

  const dayOfWeek = weekStart.getDay();

  const daysFromMonday = (dayOfWeek + 6) % 7;

  weekStart.setDate(
    weekStart.getDate() - daysFromMonday
  );

  const weekEnd = new Date(weekStart);

  weekEnd.setDate(weekEnd.getDate() + 6);

  const weeklyTotal = calculatePoints(
    getLocalDateString(weekStart),
    getLocalDateString(weekEnd)
  );

  // 月間：1日から末日
  const monthStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  );

  const monthEnd = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  );

  const monthlyTotal = calculatePoints(
    getLocalDateString(monthStart),
    getLocalDateString(monthEnd)
  );

  // 年間：1月1日から12月31日
  const yearStart = `${now.getFullYear()}-01-01`;

  const yearEnd = `${now.getFullYear()}-12-31`;

  const yearlyTotal = calculatePoints(
    yearStart,
    yearEnd
  );

  weeklyPoints.textContent = weeklyTotal;
  monthlyPoints.textContent = monthlyTotal;
  yearlyPoints.textContent = yearlyTotal;
}

// =========================
// カレンダー
// =========================

let displayedYear = new Date().getFullYear();
let displayedMonth = new Date().getMonth();

function renderCalendar() {
  calendarDays.replaceChildren();

  calendarMonth.textContent =
    `${displayedYear}年${displayedMonth + 1}月`;

  const firstDay = new Date(
    displayedYear,
    displayedMonth,
    1
  ).getDay();

  const lastDate = new Date(
    displayedYear,
    displayedMonth + 1,
    0
  ).getDate();

  const today = getLocalDateString();

  // 月初までの空白
  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement('span');

    blank.className = 'calendar-empty';

    calendarDays.append(blank);
  }

  // 日付の表示
  for (let day = 1; day <= lastDate; day++) {
    const dateString = [
      displayedYear,
      String(displayedMonth + 1).padStart(2, '0'),
      String(day).padStart(2, '0')
    ].join('-');

    const dayTodos = todos.filter(todo => {
      return (
        todo.date === dateString &&
        !todo.completed
      );
    });

    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'calendar-day';
    button.textContent = day;

    // 今日
    if (dateString === today) {
      button.classList.add('today');
    }

    // ToDoのある日
    if (dayTodos.length > 0) {
      button.classList.add('has-todo');

      button.title =
        `${dayTodos.length}件のToDoがあります`;
    }

    // 日付クリックで期限を設定
    button.addEventListener('click', () => {
      dateInput.value = dateString;

      input.focus();
    });

    calendarDays.append(button);
  }
}

// =========================
// カレンダーの月移動
// =========================

prevMonthButton.addEventListener('click', () => {
  displayedMonth--;

  if (displayedMonth < 0) {
    displayedMonth = 11;
    displayedYear--;
  }

  renderCalendar();
});

nextMonthButton.addEventListener('click', () => {
  displayedMonth++;

  if (displayedMonth > 11) {
    displayedMonth = 0;
    displayedYear++;
  }

  renderCalendar();
});

// =========================
// 全体の描画
// =========================

function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = createTodoItem(todo);

    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;

  todoCount.textContent = `${todos.length}件`;

  renderWarnings();

  renderCalendar();

  renderPoints();
}

// 初期表示
render();
