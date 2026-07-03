document.getElementById('signupForm').addEventListener('submit', async function (event) {
    event.preventDefault();

    const emailPhone = document.getElementById('emailPhone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    if (!emailPhone || !password) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ reg_email: emailPhone, reg_pass: password })
        });

        const data = await response.json();
        if (response.status === 201) {
            alert("Sign up successful!");
            window.location.href = "/login";
        } else if (response.status === 409) {
            alert("Email already exists. Try logging in.");
        } else {
            alert("Signup failed. Please try again.");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred. Please try again later.");
    }
    signupModalBtn.addEventListener('click', () => {
        window.location.href = '/';
        hideLimitModal();
    });
});
