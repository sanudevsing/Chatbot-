const forgotForm = document.querySelector('form');

forgotForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const formData = new FormData(this);
    const response = await fetch('/forgot', {  // FIXED: Correct endpoint
        method: 'POST',
        body: formData
    });

    if (response.ok) {
        const result = await response.text();
        if (result === "1") {
            customAlert("Please check your email for the password.");
        } else if (result === "0") {
            customAlert(" Account Not Found! Please check your details or create a new account.");
        } else {
            customAlert(" Something went wrong. Please try again.");
        }
    } else {
        customAlert(" Server error! Please try again later.");
    }

    forgotForm.reset();
});

//  Define customAlert function
function customAlert(message) {
    alert(message);
}
