5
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
{  this.value=this.value.toUpperCase(); updateCurrentPrice(this.value); updateSummary(); });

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
  setActiveNav(dashboardLink);
  dashboardLink.addEventListener("click", function(e)
  {
    e.preventDefault();
    setActiveNav(this);
    showView('dashboard-view');
  });
}

let testLink = document.getElementById('nav-testing');
if(testLink)
{
  testLink.addEventListener("click", function(e) 
  {
    e.preventDefault();
    setActiveNav(this);
    showTesting();
  });
}

let historyLink = document.getElementById('nav-trade-history');
if (historyLink)
{
  historyLink.addEventListener("click", function(e)
  {
    e.preventDefault();
    setActiveNav(this);
    showTradeHistory();
  });
}

let strategyLink = document.getElementById('nav-strategy');
if(strategyLink)
{
  strategyLink.addEventListener("click",function(e)
  {
    e.preventDefault();
    setActiveNav(this);
    showStrategy();
  });
}

let hamburger = document.querySelector('.hamburger');
let navMenu = document.querySelector('.nav-menu');
if (hamburger && navMenu) 
{ 
  hamburger.addEventListener('click', function() 
  { 
    navMenu.classList.toggle('mobile-open'); 
  }); 
}

/* -------------- HELPER FUNCTIONS ------------- */

function back() { window.location.href="LoginPage.html"; }

function PlaceOrder() { document.getElementById("myModal").style.display = "flex"; }

function generateOrderId() { return  Math.floor(100000 + Math.random() * 900000); }

function setActiveNav(link)
{
  document.querySelectorAll('nav ul li').forEach(li => li.classList.remove('active'));
  if (link) link.closest('li').classList.add('active');
}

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
  document.getElementById("pop-up").style.display = "flex";
  resetModal();
}

function closePopup() { document.getElementById("pop-up").style.display="none";  refreshLiveTrades(); }
function Cancel() { document.getElementById("myModal").style.display = "none"; resetModal(); }

function selectOrderType(clickedBtn, groupSelector) 
{
  document.querySelectorAll(groupSelector).forEach(btn => { btn.classList.remove('active'); });
  clickedBtn.classList.add('active');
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

  let qty = Number(document.getElementById("quantity").value) || 0;
  let price = Number(document.getElementById("price").value) || 0;
  let totalVal = (qty * price).toLocaleString();

  document.getElementById("summaryType").innerText = type;
  document.getElementById("summaryAction").innerText = action;
  document.getElementById("summarySymbol").innerText = document.getElementById("symbol").value || "-";
  document.getElementById("summaryQuantity").innerText = qty || "-";
  document.getElementById("order-value").innerText = `Rs. ${totalVal}`;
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

function updateCurrentPrice(symbol)
{
  let currPriceField = document.getElementById("curr-price");
  if (!symbol) { currPriceField.value = ""; return; }

  let prices = getPriceData(symbol);
  currPriceField.value = prices.length > 0 ? prices[prices.length - 1] : "";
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
    balance: 125430, pnl: 1284, holdings: 3,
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
  document.getElementById("stat-balance").innerText = `Rs. ${data.balance.toLocaleString()}`;

  let pnlEl = document.getElementById("stat-pnl");
  pnlEl.innerText = `${data.pnl >= 0 ? "+" : ""}Rs. ${data.pnl.toLocaleString()}`;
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

  let allUserTrades = [...mockDataTrades, ...[...tradeHistory].reverse(), ...[...realOrders].reverse()];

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
  if(!prices || prices.length <= period) return 50;

  let gains = 0, losses = 0;
  for(let i=1; i<=period; i++)
  {
    let difference = prices[i] - prices[i - 1];
    if(difference >= 0) { gains += difference; }
    else { losses += Math.abs(difference); }
  }
    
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
    if(mockData && mockData.trades) { mockDataTrades = mockData.trades; }  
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

    let rsiPeriod = (matchedStrategy && !isNaN(parseInt(matchedStrategy.rsi_period))) ? parseInt(matchedStrategy.rsi_period) : 14;
    let overBought = (matchedStrategy && !isNaN(parseInt(matchedStrategy.over_bought))) ? parseInt(matchedStrategy.over_bought) : 70;
    let overSold = (matchedStrategy && !isNaN(parseInt(matchedStrategy.over_sold))) ? parseInt(matchedStrategy.over_sold) : 30;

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
          <span class="value">Rs. ${lastPrice}</span>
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

/* ---------- CrossOver Analysis -------------*/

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
    if (prevFast != null && prevSlow != null && prevFast <= prevSlow && currentFast > currentSlow) 
    {
      recommendation = "BUY";
      badgeClass = "buy-badge";
      reasoning = `Golden Cross! Fast SMA (${currentFast}) crossed above Slow SMA (${currentSlow}), signaling bullish momentum.`;
    } 
    
    // 2. Death Cross Check (Fast crosses BELOW Slow)
    else if (prevFast != null && prevSlow != null && prevFast >= prevSlow && currentFast < currentSlow) 
    {
      recommendation = "SELL";
      badgeClass = "sell-badge";
      reasoning = `Death Cross! Fast SMA (${currentFast}) crossed below Slow SMA (${currentSlow}), signaling bearish momentum.`;
    }
          
    // 3. Trend Continuation Check
    else if (currentFast > currentSlow) 
    {  reasoning = `Bullish Trend: Fast SMA (${currentFast}) is above Slow SMA (${currentSlow}). Currently in an uptrend.`; }
    else if (currentFast < currentSlow) 
    {  reasoning = `Bearish Trend: Fast SMA (${currentFast}) is below Slow SMA (${currentSlow}). Currently in a downtrend.`; }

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


/* ------------------- Configure Strategy ------------- */

document.getElementById("indicator").addEventListener("change",toggleIndicatorFields)

function showStrategy()
{
  showView('strategy-section');
  renderConfigureStrategy();
}

function toggleIndicatorFields()
{
  let selectedIndicator = document.getElementById("indicator").value;
  let rsiFields = document.getElementById("rsi-fields");
  let crossoverFields = document.getElementById("crossover-fields");

  if(selectedIndicator == "CrossOver")
  {
    rsiFields.style.display="none";
    crossoverFields.style.display="flex";
  }
  else
  {
    rsiFields.style.display="flex";
    crossoverFields.style.display="none";
  }
}

function CreateStrategy()
{
  let errors = validateStrategy();
  if (errors.length > 0) { alert("Please fix the following:\n- " + errors.join("\n- ")); return; }

  let name = document.getElementById("name").value;
  let indicator = document.getElementById("indicator").value;
  let instrument = document.getElementById("instrument").value;
  let position_size = document.getElementById("position-size").value;

  let strategy = { id:"strat_"+ Date.now(), name: name, instrument: instrument, indicator:indicator,
  position_size: position_size, performance:"+0.0%", status: "running" };

  if(indicator=="RSI")
  {
    strategy.time_frame = document.getElementById("time").value;
    strategy.rsi_period = document.getElementById("rsi-period").value;
    strategy.over_bought = document.getElementById("over-bought").value;
    strategy.over_sold = document.getElementById("over-sold").value;
  }
  else if(indicator=="CrossOver")
  {
    strategy.time_frame = document.getElementById("crossover-time").value;
    strategy.fast_period = document.getElementById("fast-period").value;
    strategy.slow_period = document.getElementById("slow-period").value;
  }

  saveStrategy(strategy);
  renderConfigureStrategy();
  refreshStrategyList();
  resetStrategy();
}

function resetStrategy()
{
  document.getElementById("name").value="";
  document.getElementById("instrument").value="";
  document.getElementById("position-size").value="";

  document.getElementById("time").value="";
  document.getElementById("rsi-period").value="";
  document.getElementById("over-bought").value="";
  document.getElementById("over-sold").value="";

  document.getElementById("crossover-time").value="";
  document.getElementById("fast-period").value="";
  document.getElementById("slow-period").value="";

  document.getElementById("indicator").value="";
  toggleIndicatorFields();
}

function validateStrategy()
{
  let errors = [];
  let indicator = document.getElementById("indicator").value;

  if (!document.getElementById("name").value.trim())
    errors.push("Enter Strategy name");

  if (!document.getElementById("instrument").value.trim())
    errors.push("Enter Instrument type");

  if (!document.getElementById("position-size").value.trim())
    errors.push("Enter Position Size");


  if(indicator=="RSI")
  {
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

    if(overSold >= overBought) { errors.push("Oversold threshold must be strictly lower than Overbought threshold"); }
  }

  else if(indicator="CrossOver")
  {
    if (!document.getElementById("crossover-time").value)
      errors.push("Select a Time Frame");

    let fastPeriod = Number(document.getElementById("fast-period").value); 
    let slowPeriod = Number(document.getElementById("fast-period").value); 

    if(!fastPeriod && fastPeriod<=0)
      errors.push("Enter valid Fast MA Period")

    if(!slowPeriod && slowPeriod<=0)
      errors.push("Enter valid Slow MA Period");

    if(fastPeriod>slowPeriod) { errors.push("Fast MA Period must be strictly smaller than Slow MA Period"); }
  }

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

    let periodInfo = strategy.indicator === "CrossOver" ? `CrossOver (${strategy.fast_period}/${strategy.slow_period})`
    : `RSI (${strategy.rsi_period})`;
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

  let userStrategies = getStrategy();
  if(userStrategies.length === 0)
  {
    let dashboardData = getMockDashboardData();
    userStrategies = dashboardData.strategies.map((s,index) => ({ id:"mock_"+index, ...s}));
  }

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

  function toggleStrategyStatus(strategyId)
  {
    let strategies = getStrategy();
    let target = strategies.find(s => s.id === strategyId);
    if (target) 
    {
      // Toggle state locally
      target.status = (target.status === "running") ? "stopped" : "running";
      localStorage.setItem("strategies", JSON.stringify(strategies));
    }
  
    // Re-render UI
    refreshStrategyList();
    renderConfigureStrategy();
  }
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