let user = document.getElementById('username');
let pass = document.getElementById('password');
let login = document.getElementById('login');
let remember = document.getElementById('remember');

login.addEventListener("click",check);

async function check(event)
{
    if(event) event.preventDefault();

    const usernameValue = user.value.trim();
    const passwordValue = pass.value.trim();

    if(user.value==="" || pass.value==="") {
        alert("Please enter both Username and Password");
        return;
    }
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: usernameValue,
                password: passwordValue
            })
        });

        const data = await response.json();
        if(response.ok) {
            localStorage.setItem("username", usernameValue);
            if(data.token) localStorage.setItem("token", data.token);

            alert(data.message);
            window.location.href = "HomePage.html";
        }
        else {
            alert(data.message || "Authentication failed");
        }
    }
    catch(error) {
        console.error("Authnetication error:", error);
        alert("Unable to reach the server");
    }
}