const toast = document.getElementById("toast");
const exportDemo = document.getElementById("exportDemo");
const startDemo = document.getElementById("startDemo");
const themeToggle = document.getElementById("themeToggle");

const rendaRange = document.getElementById("rendaRange");
const gastosRange = document.getElementById("gastosRange");
const investRange = document.getElementById("investRange");
const taxaRange = document.getElementById("taxaRange");
const metaRange = document.getElementById("metaRange");
const rendaValue = document.getElementById("rendaValue");
const gastosValue = document.getElementById("gastosValue");
const investValue = document.getElementById("investValue");
const taxaValue = document.getElementById("taxaValue");
const metaValue = document.getElementById("metaValue");
const periodFilter = document.getElementById("periodFilter");
const donutTotal = document.getElementById("donutTotal");
const donutLegend = document.getElementById("donutLegend");
const categoryTable = document.getElementById("categoryTable");
const trendLine = document.getElementById("trendLine");
const trendLabel1 = document.getElementById("trendLabel1");
const trendLabel2 = document.getElementById("trendLabel2");
const trendLabel3 = document.getElementById("trendLabel3");
const trendLabel4 = document.getElementById("trendLabel4");
const diagnosticList = document.getElementById("diagnosticList");
const alertList = document.getElementById("alertList");
const subsTotal = document.getElementById("subsTotal");
const subsCount = document.getElementById("subsCount");
const subsNext = document.getElementById("subsNext");
const subscriptionCards = document.querySelectorAll("[data-subscription]");

const ecoMensal = document.getElementById("ecoMensal");
const saldoFuturo = document.getElementById("saldoFuturo");
const tempoMeta = document.getElementById("tempoMeta");
const metaProgress = document.getElementById("metaProgress");

const kpiSaldo = document.getElementById("kpiSaldo");
const kpiGastos = document.getElementById("kpiGastos");
const kpiEconomia = document.getElementById("kpiEconomia");

const formatMoney = (value) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });

const formatPercent = (value) => `${value.toFixed(1).replace(".", ",")}%`;
const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
};

const setTheme = (theme) => {
  document.body.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "Modo claro" : "Modo escuro";
  themeToggle.setAttribute("aria-pressed", theme === "light");
  localStorage.setItem("theme", theme);
};

const storedTheme = localStorage.getItem("theme");
if (storedTheme) {
  setTheme(storedTheme);
} else {
  setTheme("dark");
}

const calcSimulation = () => {
  const renda = Number(rendaRange.value);
  const gastos = Number(gastosRange.value);
  const investimento = Number(investRange.value);
  const taxa = Number(taxaRange.value) / 100;
  const meta = Number(metaRange.value);

  const economia = renda - gastos - investimento;
  const meses = 24;
  const saldo = economia * meses + investimento * (((1 + taxa) ** meses - 1) / taxa || meses);
  const tempo = investimento > 0 ? Math.log(1 + (meta * taxa) / investimento) / Math.log(1 + taxa) : 0;

  ecoMensal.textContent = formatMoney(Math.max(economia, 0));
  saldoFuturo.textContent = formatMoney(Math.max(saldo, 0));
  tempoMeta.textContent = `${Math.max(Math.round(tempo), 0)} meses`;

  const progresso = Math.min((saldo / meta) * 100, 100);
  metaProgress.style.width = `${Math.max(progresso, 8)}%`;

  rendaValue.textContent = formatMoney(renda);
  gastosValue.textContent = formatMoney(gastos);
  investValue.textContent = formatMoney(investimento);
  taxaValue.textContent = formatPercent(Number(taxaRange.value));
  metaValue.textContent = formatMoney(meta);
};

[rendaRange, gastosRange, investRange, taxaRange, metaRange].forEach((el) => {
  el.addEventListener("input", calcSimulation);
});

calcSimulation();

const mockDashboard = {
  summary: { total_income: 5300, total_expense: 3180, saldo: 2120 },
  by_category: [
    { name: "Moradia", color: "#FFD300", total: 1400, monthly_limit: 1600 },
    { name: "Alimentação", color: "#AFCBFF", total: 980, monthly_limit: 1000 },
    { name: "Transporte", color: "#00E5FF", total: 620, monthly_limit: 550 },
    { name: "Lazer", color: "#FF2ED1", total: 180, monthly_limit: 400 },
  ],
  trend: [
    { month: "2024-05", income: 4800, expense: 3200 },
    { month: "2024-06", income: 5100, expense: 3400 },
    { month: "2024-07", income: 5000, expense: 3100 },
    { month: "2024-08", income: 5400, expense: 3300 },
    { month: "2024-09", income: 5600, expense: 3500 },
    { month: "2024-10", income: 5300, expense: 3180 },
  ],
};

const mockDiagnostics = {
  alerts: [
    { name: "Transporte", total: 620, monthly_limit: 550 },
  ],
  diagnostics: [
    "Gastos com delivery subiram 18% em 30 dias.",
    "Taxa de poupança estabilizada acima de 22%.",
    "Entrada recorrente de renda extra nos finais de semana.",
  ],
};

const updateDonut = (categories = []) => {
  if (!donutTotal) return;
  const top = categories.slice(0, 4);
  const total = top.reduce((acc, item) => acc + Number(item.total || 0), 0);
  donutTotal.textContent = formatMoney(total || 0);

  if (donutLegend) {
    donutLegend.innerHTML = "";
    top.forEach((item, idx) => {
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", "0");
      text.setAttribute("y", String(idx * 20));
      text.textContent = item.name;
      donutLegend.appendChild(text);
    });
  }

  const segments = document.querySelectorAll(".donut-seg");
  const r = 46;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  segments.forEach((seg, idx) => {
    const item = top[idx];
    const slice = item ? (Number(item.total || 0) / (total || 1)) * circumference : 0;
    seg.style.strokeDasharray = `${slice} ${circumference}`;
    seg.style.strokeDashoffset = `${-offset}`;
    offset += slice;
  });
};

const updateTrend = (trend = []) => {
  if (!trendLine || trend.length === 0) return;
  const values = trend.map((t) => Number(t.income || 0) - Number(t.expense || 0));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const width = 240;
  const height = 70;
  const xStep = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map((val, idx) => {
    const ratio = (val - min) / (max - min || 1);
    const y = 90 - ratio * height;
    const x = idx * xStep;
    return `${x},${y}`;
  });
  trendLine.setAttribute("points", points.join(" "));

  const labels = trend.map((t) => t.month.split("-")[1]);
  trendLabel1.textContent = labels[0] ? `M${labels[0]}` : "M1";
  const mid1 = Math.floor(labels.length / 3);
  const mid2 = Math.floor((labels.length * 2) / 3);
  trendLabel2.textContent = labels[mid1] ? `M${labels[mid1]}` : "M2";
  trendLabel3.textContent = labels[mid2] ? `M${labels[mid2]}` : "M3";
  trendLabel4.textContent = labels[labels.length - 1] ? `M${labels[labels.length - 1]}` : "M4";
};

const updateTable = (categories = []) => {
  if (!categoryTable) return;
  const rows = categories.map((item) => {
    const total = Number(item.total || 0);
    const limit = Number(item.monthly_limit || 0);
    let status = "Dentro";
    let cls = "ok";
    if (limit > 0 && total > limit) {
      status = "Excedido";
      cls = "danger";
    } else if (limit > 0 && total > limit * 0.85) {
      status = "Atenção";
      cls = "warn";
    }
    return `\n      <div class="table-row">\n        <span>${item.name}</span>\n        <span>${formatMoney(total)}</span>\n        <span>${limit ? formatMoney(limit) : "—"}</span>\n        <span class="tag ${cls}">${status}</span>\n      </div>`;
  });
  categoryTable.innerHTML = `\n    <div class="table-row table-head">\n      <span>Categoria</span>\n      <span>Gasto</span>\n      <span>Limite</span>\n      <span>Status</span>\n    </div>${rows.join("")}`;
};

const updateDiagnostics = (data) => {
  if (diagnosticList) {
    diagnosticList.innerHTML = data.diagnostics
      .map((text) => `<li>${text}</li>`)
      .join("");
  }
  if (alertList) {
    if (!data.alerts || data.alerts.length === 0) {
      alertList.innerHTML = `<div class="alert success">Nenhum limite ultrapassado no período.</div>`;
      return;
    }
    alertList.innerHTML = data.alerts
      .map((alert) => {
        const total = Number(alert.total || 0);
        const limit = Number(alert.monthly_limit || 0);
        const percent = limit > 0 ? Math.round((total / limit) * 100) : 0;
        return `<div class="alert danger">${alert.name} acima do limite (${percent}%).</div>`;
      })
      .join("");
  }
};

const updateSummary = (summary) => {
  kpiSaldo.textContent = formatMoney(summary.saldo || 0);
  kpiGastos.textContent = formatMoney(summary.total_expense || 0);
  kpiEconomia.textContent = formatMoney(summary.saldo || 0);
};

const loadDashboard = () => {
  updateSummary(mockDashboard.summary);
  updateTable(mockDashboard.by_category);
  updateDonut(mockDashboard.by_category);
  updateTrend(mockDashboard.trend);
  updateDiagnostics(mockDiagnostics);
};

if (periodFilter) {
  periodFilter.addEventListener("change", loadDashboard);
}

loadDashboard();

const updateSubscriptions = () => {
  let total = 0;
  let count = 0;
  let next = "Hoje";
  subscriptionCards.forEach((card, idx) => {
    const priceInput = card.querySelector("[data-price]");
    const priceLabel = card.querySelector(".sub-price");
    const activeToggle = card.querySelector("[data-active]");
    const isActive = activeToggle?.checked;
    const value = Number(priceInput?.value || 0);
    if (priceLabel) {
      priceLabel.textContent = formatMoney(value);
    }
    if (isActive) {
      total += value;
      count += 1;
    }
    if (idx === 0) next = "5 dias";
    if (idx === 1) next = "12 dias";
    if (idx === 2) next = "Hoje";
  });
  if (subsTotal) subsTotal.textContent = formatMoney(total);
  if (subsCount) subsCount.textContent = String(count);
  if (subsNext) subsNext.textContent = next;
};

subscriptionCards.forEach((card) => {
  const priceInput = card.querySelector("[data-price]");
  const activeToggle = card.querySelector("[data-active]");
  if (priceInput) priceInput.addEventListener("input", updateSubscriptions);
  if (activeToggle) activeToggle.addEventListener("change", updateSubscriptions);
});

updateSubscriptions();

exportDemo.addEventListener("click", () => showToast("Relatório exportado com sucesso."));
startDemo.addEventListener("click", () =>
  document.getElementById("dashboard").scrollIntoView({ behavior: "smooth" })
);
themeToggle.addEventListener("click", () => {
  const current = document.body.getAttribute("data-theme");
  setTheme(current === "dark" ? "light" : "dark");
});

const heroMedia = document.querySelector(".hero-media");
window.addEventListener("scroll", () => {
  const offset = window.scrollY * 0.12;
  heroMedia.style.transform = `scale(1.08) translateY(${offset}px)`;
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      }
    });
  },
  { threshold: 0.2 }
);

document.querySelectorAll("section, .app-shell, .sim-output, .diagnostic-panel").forEach((el) => {
  el.classList.add("reveal");
  observer.observe(el);
});
