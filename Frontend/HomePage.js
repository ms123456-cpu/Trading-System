let name=localStorage.getItem("username");
document.getElementById("greet").innerText=`Welcome ${name}!`;

let logout=document.getElementById('logout');
logout.addEventListener("click",back)

function back()
{
    window.location.href="LoginPage.html";
}

let trade=document.getElementById('trade');
trade.addEventListener("click",start)

function start()
{
    window.location.href="";
}

function PlaceOrder()
{
  document.getElementById("myModal").style.display = "block";
}

function Confirm() 
{
  document.getElementById("myModal").style.display = "none";
  resetModal();
}

function Cancel() 
{
  document.getElementById("myModal").style.display = "none";
  resetModal();
}

function selectOrderType(clickedBtn, groupSelector) 
{
  document.querySelectorAll(groupSelector).forEach(btn => 
  { btn.classList.remove('active');});
  clickedBtn.classList.add('active');

  updateSummary();
}

document.getElementById('buyBtn').addEventListener('click', function()
{  selectOrderType(this, '#buyBtn, #sellBtn'); });

document.getElementById('sellBtn').addEventListener('click', function() 
{  selectOrderType(this, '#buyBtn, #sellBtn'); });

document.getElementById('marketBtn').addEventListener('click', function()
{  selectOrderType(this, '#marketBtn, #limitBtn'); updateSummary(); updatePriceLabel();});

document.getElementById('limitBtn').addEventListener('click', function()
{  selectOrderType(this, '#marketBtn, #limitBtn'); updateSummary(); updatePriceLabel();});


function resetModal()
{
  document.getElementById("symbol").value = "";
  document.getElementById("volume").value = "";
  document.getElementById("price").value = "";

  document.querySelectorAll('.order-type').forEach(btn => 
  { btn.classList.remove('active'); });

  updateSummary();
  updatePriceLabel();
}

function updateSummary()
{
    let action = document.querySelector('#buyBtn.active') ? "BUY" :
                 document.querySelector('#sellBtn.active') ? "SELL" : "-";

    let type = document.querySelector('#marketBtn.active') ? "Market" :
               document.querySelector('#limitBtn.active') ? "Limit" : "-";

    document.getElementById("summaryAction").innerText = action;
    document.getElementById("summarySymbol").innerText = document.getElementById("symbol").value || "-";
    document.getElementById("summaryVolume").innerText = document.getElementById("volume").value || "-";
    document.getElementById("summaryType").innerText = type;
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