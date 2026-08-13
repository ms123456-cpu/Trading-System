
/* ------ CONNECTION ------ */
function getAuthHeaders() {
  const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };
}

/* ------ INITIALIZATION ------ */

let name = localStorage.getItem("username");
document.getElementById("greet").innerText = `Welcome ${name}!`;

let logout = document.getElementById('logout');
logout.addEventListener("click", back)


/* ------ ORDER MODAL CONTROLS ------ */

document.getElementById('buyBtn').addEventListener('click', function () { selectOrderType(this, '#buyBtn, #sellBtn'); });

document.getElementById('sellBtn').addEventListener('click', function () { selectOrderType(this, '#buyBtn, #sellBtn'); });

document.getElementById('marketBtn').addEventListener('click', function () { selectOrderType(this, '#marketBtn, #limitBtn'); updateSummary(); updatePriceLabel(); });

document.getElementById('limitBtn').addEventListener('click', function () { selectOrderType(this, '#marketBtn, #limitBtn'); updateSummary(); updatePriceLabel(); });

document.getElementById('symbol').addEventListener('input', function () { this.value = this.value.toUpperCase(); updateCurrentPrice(this.value); updateSummary(); });

document.getElementById('quantity').addEventListener('input', updateSummary);

document.getElementById('price').addEventListener('input', updateSummary);

document.getElementById('indicator').addEventListener('change',toggleIndicatorFields);

document.addEventListener('DOMContentLoaded',toggleIndicatorFields);

/* ------ DASHBOARD INIT ------ */

if (document.getElementById("stat-balance")) {
  renderDashboard();
  refreshStrategyList();
}


/* ------- LIVE TRADING TOGGLE -------*/

let isTrading = false;
let tradeBtn = document.getElementById('trade');
let orderBtn = document.getElementById('order');

if (tradeBtn) {
  tradeBtn.addEventListener("click", function () {
    isTrading = !isTrading;
    let liveSection = document.getElementById('live-trade-section');

    if (isTrading) {
      tradeBtn.innerText = "Stop Trade";
      liveSection.style.display = "block";
      if (orderBtn) orderBtn.disabled = false;
    }
    else {
      tradeBtn.innerText = "Start Trade";
      liveSection.style.display = "none";
      if (orderBtn) orderBtn.disabled = true;

      moveTradesToHistory();
      refreshLiveTrades();
    }
  })
}


/* ---------- NAVIGATION LISTENERS -------------- */

let dashboardLink = document.getElementById('nav-dashboard');
if (dashboardLink) {
  setActiveNav(dashboardLink);
  dashboardLink.addEventListener("click", function (e) {
    e.preventDefault();
    setActiveNav(this);
    showView('dashboard-view');
  });
}

let testLink = document.getElementById('nav-testing');
if (testLink) {
  testLink.addEventListener("click", function (e) {
    e.preventDefault();
    setActiveNav(this);
    showTesting();
  });
}

let historyLink = document.getElementById('nav-trade-history');
if (historyLink) {
  historyLink.addEventListener("click", function (e) {
    e.preventDefault();
    setActiveNav(this);
    showTradeHistory();
  });
}

let strategyLink = document.getElementById('nav-strategy');
if (strategyLink) {
  strategyLink.addEventListener("click", function (e) {
    e.preventDefault();
    setActiveNav(this);
    showStrategy();
  });
}

let instrumentLink = document.getElementById('nav-instruments');
if (instrumentLink) {
  instrumentLink.addEventListener("click", function (e) {
    e.preventDefault();
    setActiveNav(this);
    showInstruments();
  });
}

let hamburger = document.querySelector('.hamburger');
let navMenu = document.querySelector('.nav-menu');
if (hamburger && navMenu) {
  hamburger.addEventListener('click', function () {
    navMenu.classList.toggle('mobile-open');
  });
}

/* -------------- HELPER FUNCTIONS ------------- */

function back() { window.location.href = "LoginPage.html"; }

function PlaceOrder() { document.getElementById("myModal").style.display = "flex"; }

function generateOrderId() { return Math.floor(100000 + Math.random() * 900000); }

function setActiveNav(link) {
  document.querySelectorAll('nav ul li').forEach(li => li.classList.remove('active'));
  if (link) link.closest('li').classList.add('active');
}

function showView(sectionId) {
  document.querySelectorAll('.view-section').forEach(section => { section.style.display = "none"; });
  document.getElementById(sectionId).style.display = "block";

  let tradeButtons = document.getElementById('button');
  tradeButtons.style.display = (sectionId === 'dashboard-view') ? "flex" : "none";
}

// Helper to identify whether a symbol is Crypto or Equity
function getInstrumentType(symbol) {
  let cryptoSymbols = ["BTC", "ETH", "SOL", "XRP", "DOGE", "ADA"];
  return cryptoSymbols.includes(symbol.toUpperCase()) ? "Crypto" : "Equity";
}


/* -------------- STORAGE HELPERS ------------- */

function saveOrder(order) {
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  orders.unshift(order);   // newest order first
  localStorage.setItem("orders", JSON.stringify(orders));
}

function saveStrategy(strategy) {
  let strategies = JSON.parse(localStorage.getItem("strategies")) || [];
  strategies.unshift(strategy); // newewst strategy on top
  localStorage.setItem("strategies", JSON.stringify(strategies));
}

function getRealOrders() { return JSON.parse(localStorage.getItem("orders")) || []; }
function getStrategy() { return JSON.parse(localStorage.getItem("strategies")) || []; }


/* -------------- ORDER PROCESS -------------  */

function Confirm() {
  let errors = validateOrder();
  if (errors.length > 0) {
    alert("Please fix the following:\n- " + errors.join("\n- "));
    return;
  }

  let orderId = generateOrderId();
  let type = document.getElementById("summaryType").innerText;
  let action = document.getElementById("summaryAction").innerText;
  let symbol = document.getElementById("summarySymbol").innerText;
  let quantity = document.getElementById("summaryQuantity").innerText;
  let orderValue = document.getElementById("order-value").innerText;

  let price = document.getElementById("price").value;
  let orderStatus = (type =="Market") ? "Filled" : "Pending";

  let order = {
    id: orderId, symbol: symbol, action: action, quantity: quantity,
    price: price, orderValue: orderValue, status: orderStatus, timestamp: Date.now()
  };
  saveOrder(order);

  document.getElementById("confirmType").innerText = type;
  document.getElementById("confirmAction").innerText = action;
  document.getElementById("confirmSymbol").innerText = symbol;
  document.getElementById("confirmQuantity").innerText = quantity;
  document.getElementById("confirmOrderValue").innerText = orderValue;
  document.getElementById("confirmOrdernum").innerText = orderId;

  document.getElementById("myModal").style.display = "none";
  document.getElementById("pop-up").style.display = "flex";
  resetModal();
}

function closePopup() { document.getElementById("pop-up").style.display = "none"; refreshLiveTrades(); renderDashboard(); }
function Cancel() { document.getElementById("myModal").style.display = "none"; resetModal(); }

function selectOrderType(clickedBtn, groupSelector) {
  document.querySelectorAll(groupSelector).forEach(btn => { btn.classList.remove('active'); });
  clickedBtn.classList.add('active');
  updateSummary();
}

function resetModal() {
  document.getElementById("symbol").value = "";
  document.getElementById("quantity").value = "";
  document.getElementById("price").value = "";

  document.querySelectorAll('.ordertype').forEach(btn => { btn.classList.remove('active'); });

  document.querySelectorAll('.btn-group').forEach(group => { group.classList.remove('chosen'); });

  updateSummary();
  updatePriceLabel();
}

function updateSummary() {
  let action = document.querySelector('#buyBtn.active') ? "BUY" :
    document.querySelector('#sellBtn.active') ? "SELL" : "-";

  let type = document.querySelector('#marketBtn.active') ? "Market" :
    document.querySelector('#limitBtn.active') ? "Limit" : "-";

  let qty = Number(document.getElementById("quantity").value) || 0;
  let price = Number(document.getElementById("price").value) || 0;
  let totalVal = (qty * price).toLocaleString();

  document.getElementById("summaryType").innerText = type;
  document.getElementById("summaryAction").innerText = action;
  document.getElementById("summarySymbol").innerText = document.getElementById("symbol").value || "-";
  document.getElementById("summaryQuantity").innerText = qty || "-";
  document.getElementById("order-value").innerText = `Rs. ${totalVal}`;
}

function updatePriceLabel() {
  let priceLabel = document.getElementById("priceLabel");
  let priceInput = document.getElementById("price");

  if (document.querySelector('#marketBtn.active')) {
    priceLabel.innerText = "Market Price";
    priceInput.placeholder = "Auto-filled at execution";

    let symbol = document.getElementById("symbol").value;
    let prices = getPriceData(symbol);
    if (prices.length > 0) { priceInput.value = prices[prices.length - 1]; }
    else {
      priceLabel.innerText = "Limit Price *";
      priceInput.placeholder = "Enter Limit Price";
    }
  }
}

function updateCurrentPrice(symbol) {
  let currPriceField = document.getElementById("curr-price");
  if (!symbol) { currPriceField.value = ""; return; }

  let prices = getPriceData(symbol);
  currPriceField.value = prices.length > 0 ? prices[prices.length - 1] : "";
}

function validateOrder() {
  let errors = [];

  if (!document.getElementById("symbol").value.trim())
    errors.push("Symbol is required");

  if (!document.getElementById("quantity").value || Number(document.getElementById("quantity").value) <= 0)
    errors.push("Quantity must be greater than 0");

  if (!document.querySelector('#buyBtn.active, #sellBtn.active'))
    errors.push("Select BUY or SELL");

  if (!document.querySelector('#marketBtn.active, #limitBtn.active'))
    errors.push("Select Market or Limit order type");

  if (document.querySelector('#limitBtn.active') && (!document.getElementById("price").value || Number(document.getElementById("price").value) <= 0))
    errors.push("Limit Price must be greater than 0");

  return errors;
}


/* ------------- DASHBOARD VIEW ------------ */

/* ---------- PORTFOLIO ---------- */
function calculatePortfolioStats() {
  const INITIAL_BALANCE = 100000; // Starting virtual cash balance

  let realOrders = getRealOrders();
  let tradeHistory = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  let allTrades = [...realOrders, ...tradeHistory];

  let currentBalance = INITIAL_BALANCE;
  let totalHoldingsValue = 0;
  let holdingsMap = {};

  // Calculate cash flow and open inventory from executed trades
  allTrades.filter(trade => trade.status === "Filled").forEach(trade => {
    let qty = Number(trade.quantity) || 0;
    let price = Number(trade.price) || 0;
    let cost = qty * price;
    let symbol = trade.symbol.toUpperCase();

    if (trade.action === "BUY") {
      currentBalance -= cost;
      holdingsMap[symbol] = (holdingsMap[symbol] || 0) + qty;
    }
    else if (trade.action === "SELL") {
      currentBalance += cost;
      holdingsMap[symbol] = (holdingsMap[symbol] || 0) - qty;
    }
  });

  // Count active symbols with positive share balance
  let openHoldingsCount = 0;
  Object.keys(holdingsMap).forEach(symbol => { 
    if (holdingsMap[symbol] > 0) openHoldingsCount++;

    let prices = getPriceData(symbol);
    let LatestPrice = prices.length>0 ? prices[prices.length - 1] : 0;
    totalHoldingsValue += (holdingsMap[symbol] * LatestPrice); 
  });

  let totalNetWorth = currentBalance + totalHoldingsValue;
  let PNL = totalNetWorth - INITIAL_BALANCE;

  return {
    balance: currentBalance,
    pnl: PNL,
    holdings: openHoldingsCount
  };
}

function renderDashboard() {
  let stats = calculatePortfolioStats();
  document.getElementById("stat-balance").innerText = `Rs. ${stats.balance.toLocaleString()}`;

  let pnlEl = document.getElementById("stat-pnl");
  pnlEl.innerText = `${stats.pnl >= 0 ? "+" : ""}Rs. ${stats.pnl.toLocaleString()}`;
  pnlEl.style.color = stats.pnl >= 0 ? "darkgreen" : "darkred";

  document.getElementById("stat-holdings").innerText = stats.holdings;

  let tbody = document.getElementById("trade-table-body");
  tbody.innerHTML = "";

  let liveTrades = getRealOrders();
  if (liveTrades.length === 0) { tbody.innerHTML = `<tr><td colspan="6" style="color:#888;">No active orders in session.</td></tr>` }
  else {
    liveTrades.forEach(trade => {
      let row = document.createElement("tr");
      row.innerHTML = `
        <td>${trade.symbol}</td>
        <td>${trade.action}</td>
        <td>${trade.quantity}</td>
        <td>${trade.price}</td>
        <td>${trade.orderValue}</td>
        <td>${trade.status}</td>`;
      tbody.appendChild(row);
    });
  }
}


/* --------- TRADING INSTRUMENTS ------------- */

function showInstruments() {
  showView('instruments-section');
  renderInstruments();
}

function renderInstruments() {
  let tbody = document.getElementById("instruments-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  // 1. Gather all active symbols from history and strategies
  let realOrders = JSON.parse(localStorage.getItem("orders")) || [];
  let tradeHistory = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  let allTrades = [...realOrders, ...tradeHistory];

  let uniqueSymbols = [...new Set(allTrades.map(t => t.symbol ? t.symbol.toUpperCase() : ""))].filter(Boolean);

  if (uniqueSymbols.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="color:#888;">No trading instruments available. 
    Place orders to add symbols!</td></tr>`;
    return;
  }

  // 2. Render each symbol row dynamically
  uniqueSymbols.forEach(symbol => {
    let prices = getPriceData(symbol, 20);
    let latestPrice = prices.length > 0 ? prices[prices.length - 1] : "--";

    // Determine Trend
    let prevPrice = prices.length > 1 ? prices[prices.length - 2] : latestPrice;
    let trend = latestPrice >= prevPrice ? "▲ Bullish" : "▼ Bearish";
    let trendColor = latestPrice >= prevPrice ? "darkgreen" : "darkred";

    // Get live RSI Signal
    let rsiVal = calculateRSI(prices, 14);
    let rsiSignal = rsiVal <= 30 ? "BUY" : (rsiVal >= 70 ? "SELL" : "NEUTRAL");

    // Assign uniform badge class
    let badgeClass = "rsi-neutral";
    if (rsiSignal === "BUY") badgeClass = "rsi-buy";
    else if (rsiSignal === "SELL") badgeClass = "rsi-sell";

    // Get live CrossOver Signal
    let fastSMA = calculateSMA(prices, 5);
    let slowSMA = calculateSMA(prices, 20);
    let crossSignal = "NEUTRAL";
    if (fastSMA && slowSMA) { crossSignal = fastSMA > slowSMA ? "BULLISH" : "BEARISH"; }

    let type = getInstrumentType(symbol);

    let row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${symbol}</strong></td>
      <td>${type}</td>
      <td>Rs. ${latestPrice}</td>
      <td style="color: ${trendColor}; font-weight: bold;">${trend}</td>
      <td>
        <span class="rsi-badge ${badgeClass}">${rsiSignal} (${rsiVal})</span>
      </td>
      <td>${crossSignal}</td>
      <td>
        <button type="button" onclick="quickTrade('${symbol}')" style="padding: 4px 10px; font-size: 0.8rem;">Trade</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Quick Trade Helper
function quickTrade(symbol) {
  PlaceOrder();
  let symbolInput = document.getElementById("symbol");
  if (symbolInput) {
    symbolInput.value = symbol;
    updateCurrentPrice(symbol);
    updateSummary();
  }
}


/* ------------------- Configure Strategy ------------- */

let editingStrategyId = null;

function showStrategy() {
  showView('strategy-section');
  renderConfigureStrategy();
}

function toggleIndicatorFields() 
{
  let selectedIndicator = document.getElementById("indicator");
  let rsiFields = document.getElementById("rsi-fields");
  let crossoverFields = document.getElementById("crossover-fields");

  let selectedValue = selectedIndicator.value;

  if (selectedValue === "CrossOver") 
  {
    rsiFields.style.setProperty("display", "none", "important");
    crossoverFields.style.setProperty("display", "grid", "important");
  }
  else 
  {
    rsiFields.style.setProperty("display", "grid", "important");
    crossoverFields.style.setProperty("display", "none", "important");
  }
}

function CreateStrategy() {
  let errors = validateStrategy();
  if (errors.length > 0) { alert("Please fix the following:\n- " + errors.join("\n- ")); return; }

  let name = document.getElementById("name").value;
  let indicator = document.getElementById("indicator").value;
  let instrument = document.getElementById("instrument").value;
  let strategies = getStrategy();

  if(editingStrategyId) {
    let index = strategies.findIndex(s => s.id === editingStrategyId);
    if (index !== -1) {
      strategies[index].name = name;
      strategies[index].instrument = instrument;
      strategies[index].indicator = indicator;

      if (indicator === "RSI") {
        strategies[index].time_frame = document.getElementById("time").value;
        strategies[index].rsi_period = document.getElementById("rsi-period").value;
        strategies[index].over_bought = document.getElementById("over-bought").value;
        strategies[index].over_sold = document.getElementById("over-sold").value;
      } 
      else if (indicator === "CrossOver") {
        strategies[index].time_frame = document.getElementById("crossover-time").value;
        strategies[index].fast_period = document.getElementById("fast-period").value;
        strategies[index].slow_period = document.getElementById("slow-period").value;
      }
      localStorage.setItem("strategies", JSON.stringify(strategies));
    }
  }
  else {
    let strategy = { id: "strat_" + Date.now(), name: name, instrument: instrument,
    indicator: indicator, performance: "+0.0%", status: "running" };

    if (indicator == "RSI") {
      strategy.time_frame = document.getElementById("time").value;
      strategy.rsi_period = document.getElementById("rsi-period").value;
      strategy.over_bought = document.getElementById("over-bought").value;
      strategy.over_sold = document.getElementById("over-sold").value;
    }
    else if (indicator == "CrossOver") {
      strategy.time_frame = document.getElementById("crossover-time").value;
      strategy.fast_period = document.getElementById("fast-period").value;
      strategy.slow_period = document.getElementById("slow-period").value;
    }
    saveStrategy(strategy);
  }

  renderConfigureStrategy();
  refreshStrategyList();
  resetStrategy();
}

function resetStrategy() {
  editingStrategyId = null;

  document.getElementById("name").value = "";
  document.getElementById("instrument").value = "";

  document.getElementById("time").value = "";
  document.getElementById("rsi-period").value = "";
  document.getElementById("over-bought").value = "";
  document.getElementById("over-sold").value = "";

  document.getElementById("crossover-time").value = "";
  document.getElementById("fast-period").value = "";
  document.getElementById("slow-period").value = "";

  document.getElementById("indicator").value = "";
  toggleIndicatorFields();

  let submitBtn = document.querySelector("#strategy-form .btn-primary");
  if (submitBtn) submitBtn.innerText = "Create";
}

function validateStrategy() {
  let errors = [];
  let indicator = document.getElementById("indicator").value;

  if (!document.getElementById("name").value.trim())
    errors.push("Enter Strategy name");

  if (!document.getElementById("instrument").value.trim())
    errors.push("Enter Instrument type");

  if (indicator == "RSI") {
    if (!document.getElementById("time").value)
      errors.push("Select a Time Frame");

    if (!document.getElementById("rsi-period").value || Number(document.getElementById("rsi-period").value) <= 0)
      errors.push("Enter valid RSI Period");

    let overBought = Number(document.getElementById("over-bought").value);
    let overSold = Number(document.getElementById("over-sold").value);

    if (!document.getElementById("over-bought").value || Number(document.getElementById("over-bought").value) <= 0 ||
      Number(document.getElementById("over-bought").value) >= 100)
      errors.push("Enter valid threshold");

    if (!document.getElementById("over-sold").value || Number(document.getElementById("over-sold").value) <= 0 ||
      Number(document.getElementById("over-sold").value) >= 100)
      errors.push("Enter valid threshold");

    if (overSold >= overBought) { errors.push("Oversold threshold must be strictly lower than Overbought threshold"); }
  }

  else if (indicator == "CrossOver") {
    if (!document.getElementById("crossover-time").value)
      errors.push("Select a Time Frame");

    let fastPeriod = Number(document.getElementById("fast-period").value);
    let slowPeriod = Number(document.getElementById("slow-period").value);

    if (!fastPeriod || fastPeriod <= 0)
      errors.push("Enter valid Fast MA Period")

    if (!slowPeriod || slowPeriod <= 0)
      errors.push("Enter valid Slow MA Period");

    if (fastPeriod > slowPeriod) { errors.push("Fast MA Period must be strictly smaller than Slow MA Period"); }
  }

  return errors;
}

function renderConfigureStrategy() {
  let tbody = document.getElementById("strategy-table-body");
  if (!tbody) return;
  let strategies = JSON.parse(localStorage.getItem("strategies")) || [];
  if (strategies.length === 0) { tbody.innerHTML = `<tr><td colspan="7" style="color:#888;">No strategies configured!</td></tr>`; return; }

  tbody.innerHTML = "";
  strategies.forEach(strategy => {
    let row = document.createElement("tr");
    let periodInfo = strategy.indicator === "CrossOver" ? `CrossOver (${strategy.fast_period}/${strategy.slow_period})`:`RSI (${strategy.rsi_period})`;
    
    row.innerHTML = `
      <td>${strategy.name}</td>
      <td>${strategy.instrument}</td>
      <td>${periodInfo}</td>
      <td>${strategy.status}</td>
      <td> <button type="button" onclick="editStrategy('${strategy.id}')" style="padding: 4px 10px; font-size: 0.8rem;">Edit</button>
      </td>`;
    tbody.appendChild(row);
  });
}

function editStrategy(id)
{
  let strategies = getStrategy();
  let strategy = strategies.find(s => s.id === id);
  if (!strategy) return;

  editingStrategyId = id;

  // Fill core fields
  document.getElementById("name").value = strategy.name || "";
  document.getElementById("instrument").value = strategy.instrument || "";
  document.getElementById("indicator").value = strategy.indicator || "";

  // Display correct form fields
  toggleIndicatorFields();

  // Fill indicator specific fields
  if (strategy.indicator === "RSI") {
    document.getElementById("time").value = strategy.time_frame || "";
    document.getElementById("rsi-period").value = strategy.rsi_period || "";
    document.getElementById("over-bought").value = strategy.over_bought || "";
    document.getElementById("over-sold").value = strategy.over_sold || "";
  } else if (strategy.indicator === "CrossOver") {
    document.getElementById("crossover-time").value = strategy.time_frame || "";
    document.getElementById("fast-period").value = strategy.fast_period || "";
    document.getElementById("slow-period").value = strategy.slow_period || "";
  }

  // Change button label
  let submitBtn = document.querySelector("#strategy-form .btn-primary");
  if (submitBtn) submitBtn.innerText = "Update Strategy";
}


function seedMockStrategies() {
  if (getStrategy().length === 0) {
    let mockStrategies = [].map((s, index) => {
      return { ...s, id: "strat_" + Date.now() + "_" + index };
    });
    localStorage.setItem("strategies", JSON.stringify(mockStrategies));
    return mockStrategies;
  }
  return getStrategy();
}

function refreshStrategyList() {
  let strategyList = document.getElementById("strategy-list");
  if (!strategyList) return;

  let userStrategies = seedMockStrategies();

  strategyList.innerHTML = "";
  userStrategies.forEach(strategy => {
    let card = document.createElement("div");
    card.className = "strategy-card";

    let status = (strategy.status || "Stopped").toLowerCase();
    let isRunning = status === "running";

    card.innerHTML = `
    <div style="display: flex; flex-direction: column;">
      <strong>${strategy.name}</strong>
      <small style="color: #444;">${strategy.instrument || 'N/A'} • ${strategy.indicator || ''}</small>
    </div>
    <span>${strategy.performance || '+0.0%'}</span>
    <div style="display: flex; align-items: center; gap: 10px;">
      <span class="status-badge status-${status}">${isRunning ? "Running" : "Stopped"}</span>
      <button type="button" onclick="toggleStrategyStatus('${strategy.id}')" style="padding: 4px 8px; font-size: 0.75rem;">
        ${isRunning ? "Stop" : "Start"}
      </button>
    </div>`;
    strategyList.appendChild(card);
  });
}

function toggleStrategyStatus(strategyId) {
  let strategies = getStrategy();
  let target = strategies.find(s => s.id === strategyId);
  if (target) {
    // Toggle state locally
    target.status = (target.status === "running") ? "stopped" : "running";
    localStorage.setItem("strategies", JSON.stringify(strategies));
  }

  // Re-render UI
  refreshStrategyList();
  renderConfigureStrategy();
}


/* ------------------- FORWARD TESTING ------------- */

function showTesting() {
  showView('testing-section');
  RSI_Analysis();
  CrossOverAnalysis();
}

/* ---------- RSI Analysis -------------*/

function getPriceData(symbol, rsiPeriod = 14) {
  let symbolUpper = symbol.toUpperCase();

  let realOrders = JSON.parse(localStorage.getItem("orders")) || [];
  let tradeHistory = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  let allUserTrades = [...tradeHistory, ...realOrders].sort((a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0));

  let symbolTrades = allUserTrades.filter(t => t.symbol && t.symbol.toUpperCase() === symbolUpper);
  let userPrices = symbolTrades.map(t => parseFloat(t.price)).filter(p => !isNaN(p));

  if (userPrices.length === 0) return [];

  let requiredPoints = rsiPeriod + 1;
  if (userPrices.length < requiredPoints) {
    let earlierPrice = userPrices[0];
    let paddingNeeded = requiredPoints - userPrices.length;
    let paddedPrices = [];

    for (let i = paddingNeeded; i > 0; i--) {
      let noise = (i % 2 === 0 ? 0.002 : -0.002);
      paddedPrices.push(parseFloat((earlierPrice * (1 + noise)).toFixed(2)));
    }
    return [...paddedPrices, ...userPrices];
  }
  return userPrices;
}

function calculateRSI(prices, period = 14) {
  if (!prices || prices.length <= period) return 50;

  let gains = 0, losses = 0;
  for (let i = 1; i <= period; i++) {
    let difference = prices[i] - prices[i - 1];
    if (difference >= 0) { gains += difference; }
    else { losses += Math.abs(difference); }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < prices.length; i++) {
    let difference = prices[i] - prices[i - 1];
    if (difference >= 0) {
      avgGain = (avgGain * (period - 1) + difference) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    }
    else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) + Math.abs(difference)) / period;
    }
  }

  if (avgLoss == 0) return 100;
  let rs = avgGain / avgLoss;
  let rsi = 100 - (100 / (1 + rs));

  return parseFloat(rsi.toFixed(2));
}

function RSI_Analysis() {
  let container = document.getElementById("rsi-container");
  if (!container) return;
  container.innerHTML = "";

  let realOrders = JSON.parse(localStorage.getItem("orders")) || [];
  let tradeHistory = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  let allTrades = [...realOrders, ...tradeHistory];

  if (allTrades.length == 0) {
    container.innerHTML = `<div style="padding: 20px; text-align: center; color: #888;">
    No trade history or active orders found. Place some orders to calculate live RSI!</div>`;
    return;
  }

  let uniqueSymbols = [...new Set(allTrades.map(t => t.symbol ? t.symbol.toUpperCase() : ""))].filter(symbol => symbol !== "");
  let configuredStrategies = typeof getStrategy == "function" ? getStrategy() : [];

  uniqueSymbols.forEach(symbol => {
    let matchedStrategy = configuredStrategies.find(s => s.instrument && s.instrument.toUpperCase() === symbol && s.indicator === "RSI");

    let rsiPeriod = (matchedStrategy && !isNaN(parseInt(matchedStrategy.rsi_period))) ? parseInt(matchedStrategy.rsi_period) : 14;
    let overBought = (matchedStrategy && !isNaN(parseInt(matchedStrategy.over_bought))) ? parseInt(matchedStrategy.over_bought) : 70;
    let overSold = (matchedStrategy && !isNaN(parseInt(matchedStrategy.over_sold))) ? parseInt(matchedStrategy.over_sold) : 30;

    let prices = getPriceData(symbol, rsiPeriod);
    let currentRSI = calculateRSI(prices, rsiPeriod);
    let lastPrice = prices[prices.length - 1];

    let recommendation = "HOLD";
    let badgeClass = "hold-badge";
    let reasoning = `RSI (${currentRSI}) is neutral between ${overSold} and ${overBought}.`;

    if (currentRSI <= overSold) {
      recommendation = "BUY";
      badgeClass = "buy-badge";
      reasoning = `RSI (${currentRSI}) crossed below oversold limit ${overSold}). Asset is undervalued.`;
    }
    else if (currentRSI >= overBought) {
      recommendation = "SELL";
      badgeClass = "sell-badge";
      reasoning = `RSI (${currentRSI}) crossed above overbought limit ${overBought}). Asset is overvalued.`;
    }

    let card = document.createElement("div");
    card.className = "rsi-card";
    card.innerHTML = `
      <div class="rsi-card-header">
        <span class="symbol-title">${symbol}</span>
        <span class="signal-badge ${badgeClass}">${recommendation}</span>
      </div>
      <div class="rsi-card-body">
        <div class="rsi-stat">
          <span class="label">Calculated RSI (${rsiPeriod}-days):</span>
          <span class="value"><strong>${currentRSI}</strong></span>
        </div>
        <div class="rsi-stat">
          <span class="label">Total Historical Entries:</span>
          <span class="value">${prices.length}</span>
        </div>
        <div class="rsi-stat">
          <span class="label">Latest Price:</span>
          <span class="value">Rs. ${lastPrice}</span>
        </div>
        <p class="reasoning-text">${reasoning}</p>
      </div>`;
    container.appendChild(card);
  });
}

/* ---------- CrossOver Analysis -------------*/

function calculateSMA(prices, period, targetIndex = prices.length - 1) {
  if (!prices || targetIndex < period - 1 || period <= 0) return null;

  let sum = 0;
  for (let i = targetIndex - period + 1; i <= targetIndex; i++) { sum += prices[i]; }
  return parseFloat((sum / period).toFixed(2));
}

function CrossOverAnalysis() {
  let container = document.getElementById("crossover-container");
  if (!container) return;
  container.innerHTML = "";

  let realOrders = JSON.parse(localStorage.getItem("orders")) || [];
  let tradeHistory = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  let allTrades = [...realOrders, ...tradeHistory];

  if (allTrades.length === 0) {
    container.innerHTML = `<div style="padding: 20px; text-align: center; color: #888;">
    No trade history or active orders found. Place some orders to run Moving Average Crossover analysis!</div>`;
    return;
  }

  let uniqueSymbols = [...new Set(allTrades.map(t => t.symbol ? t.symbol.toUpperCase() : ""))].filter(symbol => symbol !== "");
  let configuredStrategies = typeof getStrategy === "function" ? getStrategy() : [];

  uniqueSymbols.forEach(symbol => {
    // Find matching strategy for the symbol that uses CrossOver
    let matchedStrategy = configuredStrategies.find(s =>
      s.instrument && s.instrument.toUpperCase() === symbol && s.indicator === "CrossOver"
    );

    // Dynamic extraction: read user-configured Fast & Slow periods, fallback to 5 and 20 if unconfigured
    let fastPeriod = matchedStrategy ? parseInt(matchedStrategy.fast_period) : 5;
    let slowPeriod = matchedStrategy ? parseInt(matchedStrategy.slow_period) : 20;

    // Safety checks for NaN or invalid configuration
    if (isNaN(fastPeriod) || fastPeriod <= 0) fastPeriod = 5;
    if (isNaN(slowPeriod) || slowPeriod <= 0) slowPeriod = 20;
    if (fastPeriod >= slowPeriod) { fastPeriod = 5; slowPeriod = 20; }

    // Fetch price history (ensure array has enough data points for slowPeriod)
    let prices = getPriceData(symbol, slowPeriod);
    if (!prices || prices.length === 0) return;

    let lastPrice = prices[prices.length - 1];

    // Current indicators (at index t)
    let currentFast = calculateSMA(prices, fastPeriod, prices.length - 1);
    let currentSlow = calculateSMA(prices, slowPeriod, prices.length - 1);

    // Previous indicators (at index t-1) to detect crossovers
    let prevFast = calculateSMA(prices, fastPeriod, prices.length - 2);
    let prevSlow = calculateSMA(prices, slowPeriod, prices.length - 2);

    let recommendation = "HOLD";
    let badgeClass = "hold-badge";
    let reasoning = `Fast SMA (${currentFast}) and Slow SMA (${currentSlow}) are tracking smoothly without a crossover.`;

    // 1. Golden Cross Check (Fast crosses ABOVE Slow)
    if (prevFast != null && prevSlow != null && prevFast <= prevSlow && currentFast > currentSlow) {
      recommendation = "BUY";
      badgeClass = "buy-badge";
      reasoning = `Golden Cross! <br> Fast SMA (${currentFast}) crossed above Slow SMA (${currentSlow}), signaling bullish momentum.`;
    }

    // 2. Death Cross Check (Fast crosses BELOW Slow)
    else if (prevFast != null && prevSlow != null && prevFast >= prevSlow && currentFast < currentSlow) {
      recommendation = "SELL";
      badgeClass = "sell-badge";
      reasoning = `Death Cross! <br> Fast SMA (${currentFast}) crossed below Slow SMA (${currentSlow}), signaling bearish momentum.`;
    }

    // 3. Trend Continuation Check
    else if (currentFast > currentSlow) { reasoning = `Bullish Trend: <br> Fast SMA (${currentFast}) is above Slow SMA (${currentSlow}). Currently in an uptrend.`; }
    else if (currentFast < currentSlow) { reasoning = `Bearish Trend: <br> Fast SMA (${currentFast}) is below Slow SMA (${currentSlow}). Currently in a downtrend.`; }

    // Render CrossOver Card
    let card = document.createElement("div");
    card.className = "crossover-card";
    card.innerHTML = `
      <div class="crossover-card-header">
        <span class="symbol-title">${symbol}</span>
        <span class="signal-badge ${badgeClass}">${recommendation}</span>
      </div>
      <div class="crossover-card-body">
        <div class="crossover-stat">
          <span class="label">Fast SMA (${fastPeriod}-period):</span>
          <span class="value"><strong>${currentFast ?? "N/A"}</strong></span>
        </div>
        <div class="crossover-stat">
          <span class="label">Slow SMA (${slowPeriod}-period):</span>
          <span class="value"><strong>${currentSlow ?? "N/A"}</strong></span>
        </div>
        <div class="crossover-stat">
          <span class="label">Latest Price:</span>
          <span class="value">Rs. ${lastPrice}</span>
        </div>
        <p class="reasoning-text">${reasoning}</p>
      </div>`;
    container.appendChild(card);
  });
}


/* --------- TRADE HISTORY ------------- */

function showTradeHistory() {
  showView('trade-history-section');
  renderTradeHistory();
}

function moveTradesToHistory() {
  let currentTrades = getRealOrders();
  if (currentTrades.length === 0) return;
  let history = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  history = [...currentTrades, ...history];   // newest first

  localStorage.setItem("tradeHistory", JSON.stringify(history));
  localStorage.removeItem("orders");         // clear live orders since they moved to history
  renderDashboard();
}

function renderTradeHistory() {
  let tbody = document.getElementById("history-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  let history = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  if (history.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="color:#888;">No trading history available. 
      Place orders to add trades!</td></tr>`;
    return;
  }

  history.forEach(trade => {
    let row = document.createElement("tr");
    row.innerHTML = `
      <td>${trade.symbol}</td>
      <td>${trade.action}</td>
      <td>${trade.quantity}</td>
      <td>${trade.price}</td>
      <td>${trade.orderValue}</td>
      <td>${trade.status}</td>`;
    tbody.appendChild(row);
  });
}

function refreshLiveTrades() 
{
  let tbody = document.getElementById("trade-table-body");
  if (!tbody) return;
  renderDashboard();
}