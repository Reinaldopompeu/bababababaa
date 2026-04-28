const STORAGE_KEY = "livro-caixa-dashboard";

const categoryMap = {
  "Venda": ["Recebimentos"],
  "Duplicatas a receber": ["Recebimentos"],
  "Custo e despesas com vendas e administração": ["Pagamento da despesa"],
  "Compras de matéria prima": ["Pagamento de compras"],
  "Fornecedores": ["Pagamento de fornecedores"],
  "Ativo fixo": ["Aquisição", "Venda de itens de ativo fixo"],
  "Instituições financeiras": ["Empréstimos e financiamentos", "Juros e amortização"],
  "Acionistas": ["Dividendos", "Investimentos"],
  "Governo": ["Impostos"]
};

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric"
});

const moneyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const elements = {
  form: document.getElementById("entryForm"),
  flow: document.getElementById("flow"),
  date: document.getElementById("date"),
  history: document.getElementById("history"),
  category: document.getElementById("category"),
  subcategory: document.getElementById("subcategory"),
  amount: document.getElementById("amount"),
  saldoCard: document.getElementById("saldoCard"),
  entradasCard: document.getElementById("entradasCard"),
  saidasCard: document.getElementById("saidasCard"),
  mesCard: document.getElementById("mesCard"),
  headerMonth: document.getElementById("headerMonth"),
  tableTitle: document.getElementById("tableTitle"),
  recordCount: document.getElementById("recordCount"),
  entriesTable: document.getElementById("entriesTable")
};

let state = loadState();

bootstrap();

function bootstrap() {
  populateCategories();
  bindEvents();
  if (!elements.date.value) {
    elements.date.value = getTodayIso();
  }
  render();
}

function bindEvents() {
  elements.category.addEventListener("change", updateSubcategories);
  elements.form.addEventListener("submit", handleSubmit);
  elements.entriesTable.addEventListener("click", handleTableClick);
}

function handleSubmit(event) {
  event.preventDefault();

  const amount = parseFloat(elements.amount.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    return;
  }

  const entry = {
    id: crypto.randomUUID(),
    flow: elements.flow.value,
    date: elements.date.value,
    history: elements.history.value.trim(),
    category: elements.category.value,
    subcategory: elements.subcategory.value,
    amount,
    createdAt: Date.now()
  };

  if (!entry.date || !entry.history || !entry.category || !entry.subcategory) {
    return;
  }

  state.entries.push(entry);
  state.activeMonth = getMonthKey(entry.date);

  saveState();
  elements.form.reset();
  elements.flow.value = "Entrada";
  elements.date.value = entry.date;
  populateCategories();
  render();
}

function populateCategories() {
  const categories = Object.keys(categoryMap);
  elements.category.innerHTML = categories
    .map((category) => `<option value="${category}">${category}</option>`)
    .join("");

  const selectedCategory = state.lastCategory && categoryMap[state.lastCategory]
    ? state.lastCategory
    : categories[0];

  elements.category.value = selectedCategory;
  updateSubcategories();
}

function updateSubcategories() {
  const category = elements.category.value;
  const subcategories = categoryMap[category] || [];

  elements.subcategory.innerHTML = subcategories
    .map((subcategory) => `<option value="${subcategory}">${subcategory}</option>`)
    .join("");

  state.lastCategory = category;
  elements.subcategory.value = subcategories[0] || "";
}

function render() {
  const sortedEntries = [...state.entries].sort(sortEntries);
  const totals = getTotals(sortedEntries);
  const activeMonth = resolveActiveMonth(sortedEntries);
  const monthlyEntries = sortedEntries.filter((entry) => getMonthKey(entry.date) === activeMonth.key);

  elements.entradasCard.textContent = moneyFormatter.format(totals.totalIn);
  elements.saidasCard.textContent = moneyFormatter.format(totals.totalOut);
  elements.saldoCard.textContent = moneyFormatter.format(totals.balance);
  elements.mesCard.textContent = activeMonth.label;
  elements.headerMonth.textContent = activeMonth.label;
  elements.tableTitle.textContent = `Lançamentos Registros - ${activeMonth.label}`;
  elements.recordCount.textContent = `${monthlyEntries.length} registro${monthlyEntries.length === 1 ? "" : "s"}`;

  renderTable(sortedEntries, monthlyEntries);
}

function renderTable(sortedEntries, monthlyEntries) {
  if (monthlyEntries.length === 0) {
    elements.entriesTable.innerHTML = `
      <tr>
        <td colspan="8" class="empty-state">Nenhum lançamento encontrado para o mês selecionado.</td>
      </tr>
    `;
    return;
  }

  elements.entriesTable.innerHTML = monthlyEntries.map((entry) => {
    const runningBalance = getRunningBalanceForEntry(sortedEntries, entry.id);
    const inputValue = entry.flow === "Entrada" ? moneyFormatter.format(entry.amount) : moneyFormatter.format(0);
    const outputValue = entry.flow === "Saída" ? moneyFormatter.format(entry.amount) : moneyFormatter.format(0);

    return `
      <tr>
        <td data-label="Data">${formatDate(entry.date)}</td>
        <td data-label="Histórico">${escapeHtml(entry.history)}</td>
        <td data-label="Categoria">${escapeHtml(entry.category)}</td>
        <td data-label="Subcategoria">${escapeHtml(entry.subcategory)}</td>
        <td data-label="Entrada" class="money-in">${inputValue}</td>
        <td data-label="Saída" class="money-out">${outputValue}</td>
        <td data-label="Saldo" class="money-balance">${moneyFormatter.format(runningBalance)}</td>
        <td data-label="Ações">
          <button type="button" class="action-button" data-action="delete" data-id="${entry.id}">Excluir</button>
        </td>
      </tr>
    `;
  }).join("");
}

function handleTableClick(event) {
  const button = event.target.closest("[data-action='delete']");
  if (!button) {
    return;
  }

  const entryId = button.dataset.id;
  if (!entryId) {
    return;
  }

  state.entries = state.entries.filter((entry) => entry.id !== entryId);
  saveState();
  render();
}

function getRunningBalanceForEntry(sortedEntries, entryId) {
  let balance = 0;

  for (const entry of sortedEntries) {
    balance += entry.flow === "Entrada" ? entry.amount : -entry.amount;
    if (entry.id === entryId) {
      return balance;
    }
  }

  return balance;
}

function getTotals(entries) {
  return entries.reduce((accumulator, entry) => {
    if (entry.flow === "Entrada") {
      accumulator.totalIn += entry.amount;
      accumulator.balance += entry.amount;
    } else {
      accumulator.totalOut += entry.amount;
      accumulator.balance -= entry.amount;
    }

    return accumulator;
  }, { totalIn: 0, totalOut: 0, balance: 0 });
}

function resolveActiveMonth(entries) {
  if (entries.length === 0) {
    const today = getTodayIso();
    return {
      key: getMonthKey(today),
      label: formatMonth(today)
    };
  }

  const fallbackDate = entries[entries.length - 1].date;
  const activeKey = state.activeMonth || getMonthKey(fallbackDate);
  const activeEntry = entries.find((entry) => getMonthKey(entry.date) === activeKey);
  const referenceDate = activeEntry ? activeEntry.date : fallbackDate;

  state.activeMonth = getMonthKey(referenceDate);
  saveState();

  return {
    key: state.activeMonth,
    label: formatMonth(referenceDate)
  };
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return {
      activeMonth: "2026-01",
      lastCategory: "Venda",
      entries: [
        {
          id: crypto.randomUUID(),
          flow: "Entrada",
          date: "2026-01-27",
          history: "Venda de castanha",
          category: "Venda",
          subcategory: "Recebimentos",
          amount: 100,
          createdAt: Date.now()
        }
      ]
    };
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      activeMonth: parsed.activeMonth || "2026-01",
      lastCategory: parsed.lastCategory || "Venda",
      entries: Array.isArray(parsed.entries) ? parsed.entries : []
    };
  } catch (error) {
    return {
      activeMonth: "2026-01",
      lastCategory: "Venda",
      entries: []
    };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function sortEntries(first, second) {
  if (first.date === second.date) {
    return first.createdAt - second.createdAt;
  }

  return first.date.localeCompare(second.date);
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

function formatMonth(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const formatted = monthFormatter.format(new Date(year, month - 1, day));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function getMonthKey(isoDate) {
  return isoDate.slice(0, 7);
}

function getTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
