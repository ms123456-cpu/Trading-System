
let name=localStorage.getItem("username");
document.getElementById("greet").innerText=`Welcome ${name}!`;

let logout=document.getElementById('logout');
logout.addEventListener("click",back)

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


if (document.getElementById("stat-balance"))
{
  let dashboardData = getMockDashboardData();
  dashboardData.trades = [...getRealOrders(), ...dashboardData.trades];
  renderDashboard(dashboardData);
}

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
      moveTradesToHistory();
      if(orderBtn) orderBtn.disabled = true;
    }
  })
}

let dashboardLink = document.getElementById('nav-dashboard');
if (dashboardLink)
{
  dashboardLink.addEventListener("click", function(e)
  {
    e.preventDefault();
    showDashboard();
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


/* -------------- FUNCTIONS ------------- */

function back() { window.location.href="LoginPage.html"; }

function PlaceOrder() { document.getElementById("myModal").style.display = "block"; }

function saveOrder(order)
{
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  orders.unshift(order);   // newest order first
  localStorage.setItem("orders", JSON.stringify(orders));
}

function getRealOrders() { return JSON.parse(localStorage.getItem("orders")) || []; }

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
  let price = document.getElementById("price").innerText;

  let order = { id: orderId, symbol: symbol, action: action, Quantity: quantiy, Price:price, OrderValue:orderValue, 
  status: type === "Market" ? "Filled" : "Pending"};
  saveOrder(order);
  refreshLiveTrades();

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

function closePopup() { document.getElementById("pop-up").style.display="none"; }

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

  document.querySelectorAll('.order-type').forEach(btn => 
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

function generateOrderId()
{
  let timestampPart = Date.now().toString(36).slice(-4);        // last 4 characters of base-36 timestamp
  let randomPart = Math.random().toString(36).substring(2, 6);  // 4 random base-36 chars
  return (timestampPart + randomPart).toUpperCase();
}

/* --------- TRADE HISTORY ------------- */

function showTradeHistory()
{
  document.getElementById('dashboard-view').style.display = "none";
  document.getElementById('trade-history-section').style.display = "block";

  document.getElementById('history-table-body').innerHTML = "";
  renderTradeHistory();
}

function moveTradesToHistory()
{
  let currentTrades = getRealOrders();
  let history = JSON.parse(localStorage.getItem("tradeHistory")) || [];
  history = [...currentTrades, ...history];   // newest first
  localStorage.setItem("tradeHistory", JSON.stringify(history));
  localStorage.removeItem("orders");           // clear live orders since they moved to history
}

function renderTradeHistory()
{
  let tbody = document.getElementById("history-table-body");
  if (!tbody) return;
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

/* ------------- DASHBOARD ------------ */

function showDashboard()
{
  document.getElementById('dashboard-view').style.display = "block";
  document.getElementById('trade-history-section').style.display = "none";
}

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