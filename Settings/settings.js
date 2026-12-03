const logoutButton = document.getElementById("logoutBtn");

if (logoutButton) {
    logoutButton.addEventListener("click", function () {
        localStorage.removeItem("skillSwapLoggedInUser");
        window.location.href = "../Authentication/login.html";
    });
}

const loggedInUser = JSON.parse(localStorage.getItem("skillSwapLoggedInUser"));

if (!loggedInUser) {
    window.location.href = "../Authentication/login.html";
} else {
    const users = JSON.parse(localStorage.getItem("skillSwapUsers")) || [];
    const currentUser = users.find(function (user) {
        return user.id === loggedInUser.id;
    });

    if (!currentUser) {
        localStorage.removeItem("skillSwapLoggedInUser");
        window.location.href = "../Authentication/login.html";
    } else {
        const passwordForm = document.getElementById("passwordForm");
        const passwordMessage = document.getElementById("passwordMessage");

        document.getElementById("headerUserName").textContent = currentUser.fullName;
        document.getElementById("userAvatar").textContent =
            currentUser.fullName.charAt(0).toUpperCase();

        passwordForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const currentPassword = document.getElementById("currentPassword").value;
            const newPassword = document.getElementById("newPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (currentPassword !== currentUser.password) {
                passwordMessage.textContent = "Your current password is incorrect.";
                passwordMessage.style.color = "#ff8888";
                return;
            }

            if (newPassword.length < 6) {
                passwordMessage.textContent = "Your new password must contain at least 6 characters.";
                passwordMessage.style.color = "#ff8888";
                return;
            }

            if (newPassword !== confirmPassword) {
                passwordMessage.textContent = "The new passwords do not match.";
                passwordMessage.style.color = "#ff8888";
                return;
            }

            currentUser.password = newPassword;
            localStorage.setItem("skillSwapUsers", JSON.stringify(users));
            passwordForm.reset();
            passwordMessage.textContent = "Password updated successfully.";
            passwordMessage.style.color = "#70e6a0";
        });
    }
}