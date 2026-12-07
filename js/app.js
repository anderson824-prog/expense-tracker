// Student Expense Tracker
// Expenses are stored in the browser's localStorage so they survive a refresh.

const STORAGE_KEY = 'studentExpenseTracker.expenses';
const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });

const form = document.getElementById('expense-form');
const descInput = document.getElementById('desc');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const errorEl = document.getElementById('form-error');
const listEl = document.getElementById('expense-list');
const emptyEl = document.getElementById('empty');
const totalEl = document.getElementById('grand-total');
const countEl = document.getElementById('entry-count');
const catTotalsEl = document.getElementById('category-totals');
const clearBtn = document.getElementById('clear-all');

let expenses = loadExpenses();

// ---- storage ----
function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // The app still works for this session if saving fails.
  }
}

// ---- helpers ----
function todayString() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ---- actions ----
function addExpense(description, amount, category, date) {
  expenses.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    description,
    amount,
    category,
    date,
  });
  saveExpenses();
  render();
}

function deleteExpense(id) {
  expenses = expenses.filter((e) => e.id !== id);
  saveExpenses();
  render();
}

function clearAll() {
  if (expenses.length === 0) return;
  if (!window.confirm('Delete all expenses? This cannot be undone.')) return;
  expenses = [];
  saveExpenses();
  render();
}

// ---- rendering ----
function renderTotals() {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  totalEl.textContent = money.format(total);
  countEl.textContent = expenses.length === 1 ? '1 expense recorded' : `${expenses.length} expenses recorded`;

  // add up amounts per category
  const byCategory = {};
  expenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const max = entries.length ? entries[0][1] : 0;

  catTotalsEl.replaceChildren();
  if (entries.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = 'Totals appear here once you add an expense.';
    catTotalsEl.appendChild(p);
    return;
  }

  entries.forEach(([name, amount]) => {
    const row = document.createElement('div');
    row.className = 'cat-row';

    const head = document.createElement('div');
    head.className = 'cat-head';
    const n = document.createElement('span');
    n.textContent = name;
    const a = document.createElement('span');
    a.textContent = money.format(amount);
    head.append(n, a);

    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('span');
    fill.style.width = (amount / max) * 100 + '%';
    bar.appendChild(fill);

    row.append(head, bar);
    catTotalsEl.appendChild(row);
  });
}

function renderList() {
  listEl.replaceChildren();
  // newest date first
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  sorted.forEach((exp) => {
    const li = document.createElement('li');
    li.className = 'exp';

    const info = document.createElement('div');
    info.className = 'info';
    const title = document.createElement('span');
    title.textContent = exp.description; // textContent avoids HTML injection
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = `${exp.category} · ${formatDate(exp.date)}`;
    info.append(title, meta);

    const price = document.createElement('span');
    price.className = 'price';
    price.textContent = money.format(exp.amount);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'danger';
    del.textContent = 'Delete';
    del.setAttribute('aria-label', `Delete expense: ${exp.description}`);
    del.addEventListener('click', () => deleteExpense(exp.id));

    li.append(info, price, del);
    listEl.appendChild(li);
  });

  emptyEl.hidden = expenses.length > 0;
  clearBtn.hidden = expenses.length === 0;
}

function render() {
  renderTotals();
  renderList();
}

// ---- events ----
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const description = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const date = dateInput.value || todayString();

  if (!description) {
    errorEl.textContent = 'Enter a description.';
    descInput.focus();
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    errorEl.textContent = 'Enter an amount greater than zero.';
    amountInput.focus();
    return;
  }

  errorEl.textContent = '';
  addExpense(description, Math.round(amount * 100) / 100, categoryInput.value, date);
  form.reset();
  dateInput.value = todayString();
  descInput.focus();
});

clearBtn.addEventListener('click', clearAll);

dateInput.value = todayString();
render();
