let user=document.getElementById('username');
let pass=document.getElementById('password');
let login=document.getElementById('login');
let remember=document.getElementById('remember');

login.addEventListener("click",check);

function check()
{
    if(user.value==="" || pass.value==="")
    {
        alert("Please enter both Username and Password");
        return;
    }
    else if(user.value==="mirha" && pass.value==="123")
    {
        localStorage.setItem("username",user.value);
        window.location.href="HomePage.html";
        return;
    }
    else
    {
        alert("Invalid Username or Password");
    }
}