 document.addEventListener("DOMContentLoaded", () => {
    console.log("Script loaded successfully!");
  
    const loginForm = document.getElementById("login-form");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const forgotPasswordLink = document.getElementById("forgot-password");
    const signUpLink = document.getElementById("sign-up");
    const guestLoginLink = document.getElementById("guest-login");
    
    
    if (!loginForm || !emailInput || !passwordInput) {
        console.error("Login form or input fields are missing!");
        return;
    }
  
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
  
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
  
        if (!email || !password) {
            alert("Please enter both email and password.");
            return;
        }
  
        console.log("Login attempt:", { email, password });
  
        const formData = new FormData(loginForm);
  
        try {
            const response = await fetch("/login", {
                method: "POST",
                body: formData
            });
  
            if (response.ok) {
                const result = await response.json();
                console.log("Login Response:", result);
  
                if (result['status'] === "success") {
                    alert("Login Successful! Welcome back!");
                    window.location.href = "index";
                } else if (result['status'] === "invalid_credentials") {
                    alert("Please check your details.");
                } else {
                    alert("Something went wrong. Please try again.");
                }
            } else {
                alert("Server error. Please try again.");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Network error. Please try again.");
        }
  
        loginForm.reset();
    });

});
