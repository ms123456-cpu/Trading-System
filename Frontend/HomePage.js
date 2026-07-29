
/* ------ INITIALIZATION ------ */

let name=localStorage.getItem("username");
document.getElementById("greet").innerText=`Welcome ${name}!`;

let logout=document.getElementById('logout');
logout.addEventListener("click",back)


/* ------ ORDER MODAL CONTROLS ------ */

document.getElementById('buyBtn').addEventListener('click', function()
{  selectOrderType(this, '#buyBtn, #sellBtn'); });

document.getElementById('sellBtn').addEventListener('click', function() 
{  selectOrderType(this, '#buyBtn, #sellBtn'); });

document.getElementById('marketBtn').addEventListener('click', function()
{  selectOrderType(this, '#marketBtn, #limitBtn'); updateSummary(); updatePriceLabel();});

document.getElementById('limitBtn').addEventListener('click', function()
{  selectOrderType(this, '#marketBtn, #limitBtn'); updateSummary(); updatePriceLabel();});

document.getElementById('symbol').addEventListener('input', function() 
{  this.value=this.value.toUpperCase(); updateSummary(); });

document.getElementById('quantity').addEventListener('input', updateSummary);
document.getElementById('price').addEventListener('input', updateSummary);


/* ------ DASHBOARD INIT ------ */

if (document.getElementById("stat-balance"))
{
  let dashboardData = getMockDashboardData();
  dashboardData.trades = [...getRealOrders(), ...dashboardData.trades];
  renderDashboard(dashboardData);
  refreshStrategyList();
}


/* ------- LIVE TRADING TOGGLE -------*/

let isTrading = false;
let tradeBtn = document.getElementById('trade');
let orderBtn=document.getElementById('order');

if (tradeBtn)
{
  tradeBtn.addEventListener("click", function()
  {
    isTrading = !isTrading;
    let liveSection = document.getElementById('live-trade-section');

    if (isTrading)
    {
      tradeBtn.innerText = "Stop Trade";
      liveSection.style.display = "block";
      if(orderBtn) orderBtn.disabled = false;
    }
    else
    {
      tradeBtn.innerText = "Start Trade";
      liveSection.style.display = "none";
      if(orderBtn) orderBtn.disabled = true;

      moveTradesToHistory();
      refreshLiveTrades();
    }
  })
}


/* ---------- NAVIGATION LISTENERS -------------- */

let dashboardLink = document.getElementById('nav-dashboard');
if (dashboardLink)
{
  dashboardLink.addEventListener("click", function(e)
  {
    e.preventDefault();
    showView('dashboard-view');
  });
}

let testLink = document.getElementById('nav-testing');
if(testLink)
{
  testLink.addEventListener("click", function(e) 
  {
    e.preventDefault();
    showTesting();
  });
}

let historyLink = document.getElementById('nav-trade-history');
if (historyLink)
{
  historyLink.addEventListener("click", function(e)
  {
    e.preventDefault();
    showTradeHistory();
  });
}

let strategyLink = document.getElementById('nav-strategy');
if(strategyLink)
{
  strategyLink.addEventListener("click",function(e)
  {
    e.preventDefault();
    showStrategy();
  });
}


/* -------------- HELPER FUNCTIONS ------------- */

function back() { window.location.href="LoginPage.html"; }

function PlaceOrder() { document.getElementById("myModal").style.display = "block"; }

function generateOrderId() { return  Math.floor(100000 + Math.random() * 900000); }

function showView(sectionId)
{
  document.querySelectorAll('.view-section').forEach(section => { section.style.display = "none"; });
  document.getElementById(sectionId).style.display = "block";

  let tradeButtons = document.getElementById('button');
  tradeButtons.style.display = (sectionId === 'dashboard-view') ? "flex" : "none";
}


/* -------------- STORAGE HELPERS ------------- */

function saveOrder(order)
{
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  orders.unshift(order);   // newest order first
  localStorage.setItem("orders", JSON.stringify(orders));
}

function saveStrategy(strategy)
{
  let strategies=JSON.parse(localStorage.getItem("strategies")) || [];
  strategies.unshift(strategy); // newewst strategy on top
  localStorage.setItem("strategies",JSON.stringify(strategies));
}

function getRealOrders() { return JSON.parse(localStorage.getItem("orders")) || []; }
function getStrategy() { return JSON.parse(localStorage.getItem("strategies")) || []; }


/* -------------- ORDER PROCESS -------------  */

function Confirm() 
{
  let errors = validateOrder();
  if (errors.length > 0)
  {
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

  let order = { id: orderId, symbol: symbol, action: action, quantity: quantity, 
  price:price, orderValue:orderValue, status: type === "Market" ? "Filled" : "Pending"};
  saveOrder(order);

  document.getElementById("confirmType").innerText = type;
  document.getElementById("confirmAction").innerText = action;
  document.getElementById("confirmSymbol").innerText = symbol;
  document.getElementById("confirmQuantity").innerText = quantity;
  document.getElementById("confirmOrderValue").innerText = orderValue;
  document.getElementById("confirmOrdernum").innerText = orderId;

  document.getElementById("myModal").style.display = "none";
  document.getElementById("pop-up").style.display = "block";
  resetModal();
}

function closePopup() { document.getElementById("pop-up").style.display="none";  refreshLiveTrades(); }
function Cancel() { document.getElementById("myModal").style.display = "none"; resetModal(); }

function selectOrderType(clickedBtn, groupSelector) 
{
  document.querySelectorAll(groupSelector).forEach(btn => { btn.classList.remove('active'); });
  clickedBtn.classList.add('active');
  clickedBtn.closest('.btn-group').classList.add('chosen');
  updateSummary();
}

function resetModal()
{
  document.getElementById("symbol").value = "";
  document.getElementById("quantity").value = "";
  document.getElementById("price").value = "";

  document.querySelectorAll('.ordertype').forEach(btn => 
  { btn.classList.remove('active'); });

  document.querySelectorAll('.btn-group').forEach(group => 
  { group.classList.remove('chosen'); });

  updateSummary();
  updatePriceLabel();
}

function updateSummary()
{
  let action = document.querySelector('#buyBtn.active') ? "BUY" :
  document.querySelector('#sellBtn.active') ? "SELL" : "-";

  let type = document.querySelector('#marketBtn.active') ? "Market" :
  document.querySelector('#limitBtn.active') ? "Limit" : "-";

  document.getElementById("summaryType").innerText = type;
  document.getElementById("summaryAction").innerText = action;
  document.getElementById("summarySymbol").innerText = document.getElementById("symbol").value || "-";
  document.getElementById("summaryQuantity").innerText = document.getElementById("quantity").value || "-";
  document.getElementById("order-value").innerText = 
  ((document.getElementById("quantity").value)*(document.getElementById("price").value));
}

function updatePriceLabel()
{
    let priceLabel = document.getElementById("priceLabel");
    let priceInput = document.getElementById("price");

    if (document.querySelector('#marketBtn.active'))
    {
      priceLabel.innerText = "Market Price";
      priceInput.placeholder = "Auto-filled at execution";
    }
    else
    {
      priceLabel.innerText = "Limit Price *";
      priceInput.placeholder = "Enter Limit Price";
    }
}

function validateOrder()
{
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

function getMockDashboardData()
{
  return {
    balance: 125430.50, pnl: 1284.75, holdings: 6,
    trades: [
      { symbol: "WTL", action: "BUY", quantity: 50, price: 12.35, orderValue: 50*12.35, status: "Filled" },
      { symbol: "OGDC", action: "SELL", quantity: 20, price: 88.10, orderValue: 20*88.10, status: "Filled" },
      { symbol: "PSO", action: "BUY", quantity: 15, price: 210.60, orderValue: 15*210.60, status: "Pending" }
    ],
    strategies: [
      { name: "Momentum Breakout", status: "running", performance: "+3.2%" },
      { name: "Mean Reversion RSI", status: "stopped", performance: "-0.8%" }
    ]
  };
}

function renderDashboard(data)
{
  document.getElementById("stat-balance").innerText = `$${data.balance.toLocaleString()}`;

  let pnlEl = document.getElementById("stat-pnl");
  pnlEl.innerText = `${data.pnl >= 0 ? "+" : ""}$${data.pnl.toLocaleString()}`;
  pnlEl.style.color = data.pnl >= 0 ? "darkgreen" : "darkred";

  document.getElementById("stat-holdings").innerText = data.holdings;

  let tbody = document.getElementById("trade-table-body");
  tbody.innerHTML = "";
  data.trades.forEach(trade => {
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

  let strategyList = document.getElementById("strategy-list");
  strategyList.innerHTML = "";
  data.strategies.forEach(strategy => {
  let card = document.createElement("div");
  card.className = "strategy-card";
  card.innerHTML = `
    <span>${strategy.name}</span>
    <span>${strategy.performance}</span>
    <span class="status-badge status-${strategy.status}">${strategy.status === "running" ? "Running" : "Stopped"}</span>`;
    strategyList.appendChild(card);
  });
}


/* ------------------- FORWARD TESTING ------------- */

function showTesting()
{
  showView('testing-section');
  RSI_Analysis();
  CrossOverAnalysis();
}

/* ---------- RSI Analysis -------------*/

function getPriceData(symbol, rsiPeriod = 14)
{
  let symbolUpper = symbol.toUpperCase();

  let realOrders = JSON.parse(localStorage.getItem("orders")) || [];
  let tradeHistory = JSON.parse(localStorage.getItem("tradeHistory")) || [];

  let mockDataTrades = [];
  if (typeof getMockDashboardData === "function") 
  {
    let mockData = getMockDashboardData();
    if (mockData && mockData.trades) { mockDataTrades = mockData.trades; }
  } 

  let allUserTrades = [...realOrders, ...tradeHistory, ...mockDataTrades];

  let symbolTrades = allUserTrades.filter(t => t.symbol && t.symbol.toUpperCase() === symbolUpper);
  let userPrices = symbolTrades.map(t => parseFloat(t.price)).filter(p => !isNaN(p));

  if(userPrices.length === 0) return [];
  
  let requiredPoints = rsiPeriod + 1;
  if(userPrices.length < requiredPoints)
  {
    let earlierPrice = userPrices[0];
    let paddingNeeded =  requiredPoints - userPrices.length;
    let paddedPrices = [];

    for(let i = paddingNeeded; i > 0; i--)
    {
      let noise = (i % 2 === 0 ? 0.002 : -0.002);
      paddedPrices.push(parseFloat((earlierPrice* (1 + noise)).toFixed(2)));
    }
    return [...paddedPrices, ...userPrices];
  }
  return userPrices;
}

function calculateRSI(prices, period = 14)
{
  if(!prices || period.length <= period) return 50;

  let gains = 0, losses = 0;
  for(let i=1; i<=period; i++)
  {
    let difference = prices[i] - prices[i - 1];

    if(difference >= 0) { gains += difference; }
    else { losses += Math.abs(difference); }

    let avgGain = gains/period;
    let avgLoss= losses/period;

    for(let i = period + 1; i < prices.length; i++)
    {
      let difference = prices[i] - prices[i - 1];
      if(difference >= 0) 
      { 
        avgGain = (avgGain * (period - 1) + difference) / period ;
        avgLoss = (avgLoss * (period - 1)) / period;
      }
      else 
      { 
        avgGain = (avgGain * (period - 1)) / period;
        avgLoss = (avgLoss * (period - 1) + Math.abs(difference)) / period ;
      }
    }

    if(avgLoss == 0) return 100;
    let rs = avgGain / avgLoss;
    let rsi = 100 - (100 / (1 + rs));

    return parseFloat(rsi.toFixed(2));
  }
}

function RSI_Analysis()
{
  let container = document.getElementById("rsi-container");
  if(!container) return;
  container.innerHTML="";

  let realOrders = JSON.parse(localStorage.getItem("orders")) || [];
  let tradeHistory =  JSON.parse(localStorage.getItem("tradeHistory")) || [];
  let mockDataTrades = [];
  if(typeof getMockDashboardData == "function")
  {
    let mockData = getMockDashboardData();
    if(mockData && mockData.trades) { mockData = mockData.trades; }  
  }

  let allTrades = [...realOrders, ...tradeHistory, ...mockDataTrades];
  
  if(allTrades.length == 0)
  { container.innerHTML = `<div style="padding: 20px; text-align: center; color: #888;">
    No trade history or active orders found. Place some orders to calculate live RSI!</div>`;
    return;
  }

  let uniqueSymbols = [...new Set(allTrades.map(t => t.symbol ? t.symbol.toUpperCase() : ""))].filter(symbol => symbol!=="");
  let configuredStrategies = typeof getStrategy == "function" ? getStrategy() : [];

  uniqueSymbols.forEach(symbol => { 
    let matchedStrategy = configuredStrategies.find(s => s.instrument && s.instrument.toUpperCase() === symbol);

    let rsiPeriod = matchedStrategy ? parseInt(matchedStrategy.rsi_period) : 14;
    let overBought = matchedStrategy ? parseInt(matchedStrategy.over_bought) : 70;
    let overSold = matchedStrategy ? parseInt(matchedStrategy.over_sold) : 30;

    let prices = getPriceData(symbol, rsiPeriod);
    let currentRSI = calculateRSI(prices, rsiPeriod);
    let lastPrice = prices[prices.length - 1];

    let recommendation = "HOLD";
    let badgeClass = "hold-badge";
    let reasoning = `RSI (${currentRSI}) is neutral between ${overSold} and ${overBought}.`;

    if(currentRSI <= overSold)
    {
      recommendation = "BUY";
      badgeClass = "buy-badge";
      reasoning = `RSI (${currentRSI}) crossed below oversold limit ${overSold}). Asset is undervalued.`;
    }
    else if(currentRSI >= overBought)
    {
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
          <span class="value">${prices.length} price points</span>
        </div>
        <div class="rsi-stat">
          <span class="label">Latest Price:</span>
          <span class="value">$${lastPrice}</span>
        </div>
        <p class="reasoning-text">${reasoning}</p>
      </div>`;
    container.appendChild(card); 
  });
}

/* ---------- CrossOver Analysis -------------*/

function calculateSMA (prices, period, targetIndex = prices.length - 1) 
{
  if (!prices || targetIndex < period - 1 || period <= 0) return null;

  let sum = 0;
  for (let i = targetIndex - period + 1; i <= targetIndex; i++) { sum += prices[i]; }
  return parseFloat((sum / period).toFixed(2));
}

function CrossOverAnalysis() 
{
  let container = document.getElementById("crossover-container");
  if (!container) return;
  container.innerHTML = "";

  let realOrders = JSON.parse(localStorage.getItem("orders")) || [];
  let tradeHistory = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  let mockDataTrades = [];
    
  if (typeof getMockDashboardData === "function") 
  {
    let mockData = getMockDashboardData();
    if (mockData && mockData.trades) { mockDataTrades = mockData.trades; }
  }

  let allTrades = [...realOrders, ...tradeHistory, ...mockDataTrades];

  if (allTrades.length === 0) 
  { container.innerHTML = `<div style="padding: 20px; text-align: center; color: #888;">
    No trade history or active orders found. Place some orders to run Moving Average Crossover analysis!</div>`;
    return;
  }

  let uniqueSymbols = [...new Set(allTrades.map(t => t.symbol ? t.symbol.toUpperCase() : ""))].filter(symbol => symbol !== "");
  let configuredStrategies = typeof getStrategy === "function" ? getStrategy() : [];

  uniqueSymbols.forEach(symbol => {
  let matchedStrategy = configuredStrategies.find(s => s.instrument && s.instrument.toUpperCase() === symbol);

  // Retrieve Fast & Slow periods (defaults to 5-period Fast and 20-period Slow if not configured)
  let fastPeriod = matchedStrategy ? parseInt(matchedStrategy.fast_period || matchedStrategy.short_ma) || 5 : 5;
  let slowPeriod = matchedStrategy ? parseInt(matchedStrategy.slow_period || matchedStrategy.long_ma) || 20 : 20;

  // Ensure periods are valid
  if (fastPeriod >= slowPeriod) { fastPeriod = 5; slowPeriod = 20; }

  // Fetch price history (pad using slowPeriod so we have enough data points)
  let prices = getPriceData(symbol, slowPeriod);
  let lastPrice = prices[prices.length - 1];

  // Current indicators (at index t)
  let currentFast = calculateSMA(prices, fastPeriod, prices.length - 1);
  let currentSlow = calculateSMA(prices, slowPeriod, prices.length - 1);

  // Previous indicators (at index t-1) to detect state flips
  let prevFast = calculateSMA(prices, fastPeriod, prices.length - 2);
  let prevSlow = calculateSMA(prices, slowPeriod, prices.length - 2);

  let recommendation = "HOLD";
  let badgeClass = "hold-badge";
  let reasoning = `Fast SMA (${currentFast}) and Slow SMA (${currentSlow}) are tracking smoothly without a state flip.`;

  // 1. Golden Cross Check (Fast crosses ABOVE Slow)
  if (prevFast <= prevSlow && currentFast > currentSlow) 
  {
    recommendation = "BUY";
    badgeClass = "buy-badge";
    reasoning = `Golden Cross! Fast SMA (${currentFast}) crossed above Slow SMA (${currentSlow}), indicating bullish momentum.`;
  } 
  
  // 2. Death Cross Check (Fast crosses BELOW Slow)
  else if (prevFast >= prevSlow && currentFast < currentSlow) 
  {
    recommendation = "SELL";
    badgeClass = "sell-badge";
    reasoning = `Death Cross! Fast SMA (${currentFast}) crossed below Slow SMA (${currentSlow}), indicating bearish momentum.`;
  }
        
  // 3. Trend Alignment Warning (Fast is above Slow, but didn't cross *on this exact tick*)
  else if (currentFast > currentSlow) 
  {  reasoning = `Bullish Trend: Fast SMA (${currentFast}) is above Slow SMA (${currentSlow}). Already in an uptrend.`; } 
  else if (currentFast < currentSlow) 
  {  reasoning = `Bearish Trend: Fast SMA (${currentFast}) is below Slow SMA (${currentSlow}). Already in a downtrend.`; }

  // Generate Card
  let card = document.createElement("div");
  card.className = "crossover-card";
  card.innerHTML = `
    <div class="crossover-card-header">
      <span class="symbol-title">${symbol}</span>
      <span class="signal-badge ${badgeClass}">${recommendation}</span>
    </div>
    <div class="crossover-card-body">
      <div class="crossover-stat">
        <span class="label">Fast SMA (${fastPeriod}-ticks):</span>
        <span class="value"><strong>${currentFast ?? "N/A"}</strong></span>
      </div>
      <div class="crossover-stat">
        <span class="label">Slow SMA (${slowPeriod}-ticks):</span>
        <span class="value"><strong>${currentSlow ?? "N/A"}</strong></span>
      </div>
      <div class="crossover-stat">
        <span class="label">Latest Price:</span>
        <span class="value">$${lastPrice}</span>
      </div>
      <p class="reasoning-text">${reasoning}</p>
    </div>`;
  container.appendChild(card); });
}


/* ------------------- Configure Strategy ------------- */

function showStrategy()
{
  showView('strategy-section');
  renderConfigureStrategy();
}

function CreateStrategy()
{
  let errors = validateStrategy();
  if (errors.length > 0)
  {
    alert("Please fix the following:\n- " + errors.join("\n- "));
    return;
  }

  let name = document.getElementById("name").value;
  let instrument = document.getElementById("instrument").value;
  let time_frame = document.getElementById("time").value;
  let position_size = document.getElementById("position-size").value;
  let rsi_period = document.getElementById("rsi-period").value;
  let over_bought = document.getElementById("over-bought").value;
  let over_sold = document.getElementById("over-sold").value;

  let strategy = { name: name, instrument: instrument, time_frame: time_frame, positon_size: position_size,
  rsi_period: rsi_period, over_bought: over_bought, over_sold: over_sold, status: "Stopped" };
  saveStrategy(strategy);
  renderConfigureStrategy();
  resetStrategy();
}

function resetStrategy()
{
  document.getElementById("name").value="";
  document.getElementById("instrument").value="";
  document.getElementById("time").value="";
  document.getElementById("position-size").value="";
  document.getElementById("rsi-period").value="";
  document.getElementById("over-bought").value="";
  document.getElementById("over-sold").value="";
}

function validateStrategy()
{
  let errors = [];

  if (!document.getElementById("name").value.trim())
    errors.push("Enter Strategy name");

  if (!document.getElementById("instrument").value.trim())
    errors.push("Enter Instrument type");

   if (!document.getElementById("position-size").value.trim())
    errors.push("Enter Position Size");

    if (!document.getElementById("time").value)
    errors.push("Select a time frame");

  if (!document.getElementById("rsi-period").value || Number(document.getElementById("rsi-period").value) <= 0)
    errors.push("Enter valid RSI Period");

  if (!document.getElementById("over-bought").value || Number(document.getElementById("over-bought").value) <= 0 || 
  Number(document.getElementById("over-bought").value) >= 100)
    errors.push("Enter valid threshold");

  if (!document.getElementById("over-sold").value || Number(document.getElementById("over-sold").value) <= 0 || 
  Number(document.getElementById("over-sold").value) >= 100)
    errors.push("Enter valid threshold");

  return errors;
}

function renderConfigureStrategy()
{
  let tbody = document.getElementById("strategy-table-body");
  if (!tbody) return;
  let strategies= JSON.parse(localStorage.getItem("strategies")) || [];

  tbody.innerHTML="";
  strategies.forEach(strategy => {
  let row = document.createElement("tr");
    row.innerHTML = `
      <td>${strategy.name}</td>
      <td>${strategy.instrument}</td>
      <td>${strategy.rsi_period}</td>
      <td>${strategy.status}</td>`;
    tbody.appendChild(row);
  });
}

function refreshStrategyList()
{
  let strategyList = document.getElementById("strategy-list");
  if(!strategyList) return;

  let dashboardData = getMockDashboardData();
  let strategies = [...getStrategy(), ...dashboardData.strategies];

  strategyList.innerHTML = "";
  strategies.forEach(strategy => {
    let card = document.createElement("div");
    card.className = "strategy-card";
    card.innerHTML = `
      <span>${strategy.name}</span>
      <span>${strategy.performance ?? "Not started"}</span>
      <span class="status-badge status-${strategy.status?.toLowerCase()}">${strategy.status}</span>`;
    strategyList.appendChild(card);
  });
}


/* --------- TRADE HISTORY ------------- */

function showTradeHistory()
{
  showView('trade-history-section');
  renderTradeHistory();
}

function moveTradesToHistory()
{
  let currentTrades = getRealOrders();
  if(currentTrades.length===0) return;
  let history = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  history = [...currentTrades, ...history];   // newest first

  localStorage.setItem("tradeHistory", JSON.stringify(history));
  localStorage.removeItem("orders");         // clear live orders since they moved to history
}

function renderTradeHistory()
{
  let tbody = document.getElementById("history-table-body");
  if (!tbody) return;
  tbody.innerHTML="";

  let history = JSON.parse(localStorage.getItem("tradeHistory")) || [];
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

  let dashboardData = getMockDashboardData();
  let trades = [...getRealOrders(), ...dashboardData.trades];

  tbody.innerHTML = "";
  trades.forEach(trade => {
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