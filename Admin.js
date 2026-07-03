document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById("login-form");

    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value.trim();
            if (!email || !password) {
                alert("Please enter both email and password!");
                return;
            }
            const response = await fetch("/admin", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ "email":email, "password":password }),
            });

            const result = await response.json();
            if (response.ok) {
                window.location.href = "/admin/dashboard";
            } else {
                alert(result.error || "Invalid Credentials! Please try again.");
            }
        });
    }
});
