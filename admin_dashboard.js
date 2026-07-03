document.addEventListener("DOMContentLoaded", function () {
    if (window.location.pathname === "/admin/dashboard") {
        const logoutBtn = document.getElementById("logoutBtn");
        if (logoutBtn) {
            logoutBtn.addEventListener("click", function () {
                window.location.href = "/admin/logout";
            });
        }
//        loadUsers();
    }
});
//
//function loadUsers() {
//    fetch("/api/users")
//        .then(response => {
//            if (!response.ok) throw new Error("API Error: " + response.statusText);
//            return response.json();
//        })
//        .then(users => {
//            const usersTableBody = document.getElementById("userTableBody");
//            if (!usersTableBody) return;
//            usersTableBody.innerHTML = "";
//
//            users.forEach(user => {
//                const row = document.createElement("tr");
//                row.innerHTML = `
//                    <td>${user._id}</td>
//                    <td>${user.email}</td>
//                    <td><button class="delete-btn" data-id="${user._id}">Delete</button></td>
//                `;
//                usersTableBody.appendChild(row);
//            });
//        })
//        .catch(error => console.error("Error fetching users:", error));
//}

//document.body.addEventListener("click", function (event) {
//    if (event.target.classList.contains("delete-btn")) {
//        const userId = event.target.dataset.id;
//        if (confirm("Are you sure you want to delete this user?")) {
//            deleteUser(userId);
//        }
//    }
//});

function deleteUser(email) {
    console.log("Attempting to delete:", email);

    fetch(`/admin/delete/${email}`, {  // Proper encoding
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
    })
    .then(response => response.json().catch(() => ({})))
    .then(data => {
        console.log("Server response:", data);
        if (data.message) {
            alert("User deleted successfully!");
//            loadUsers(); // Refresh user list
        } else {
            alert("Error deleting user: " + (data.error || "Unknown error"));
        }
    })
    .catch(error => console.error("Fetch error:", error));
}
