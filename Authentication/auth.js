
/* =====================================
   SKILLSWAP AI - AUTHENTICATION
===================================== */

// Get registered users
function getUsers() {
    return JSON.parse(localStorage.getItem("skillSwapUsers")) || [];
}


// =====================================
// SIGNUP FUNCTIONALITY
// =====================================

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("signupEmail").value.trim().toLowerCase();
        const password = document.getElementById("signupPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const teachSkills = document.getElementById("teachSkills").value.trim();
        const learnSkills = document.getElementById("learnSkills").value.trim();
        const skillLevel = document.getElementById("skillLevel").value;

        const message = document.getElementById("signupMessage");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        if (password.length < 6) {
            message.textContent = "Password must contain at least 6 characters.";
            return;
        }

        const users = getUsers();

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            message.textContent = "Email already registered. Please login.";
            return;
        }

        const newUser = {
            id: Date.now(),
            fullName,
            email,
            password,
            teachSkills,
            learnSkills,
            skillLevel
        };

        users.push(newUser);

        localStorage.setItem("skillSwapUsers", JSON.stringify(users));

        message.textContent = "Account created successfully!";
        message.style.color = "#70e6a0";

        signupForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1000);

    });

}


// =====================================
// LOGIN FUNCTIONALITY
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    const passwordInput = document.getElementById("password");
    const togglePassword = document.getElementById("togglePassword");
    const message = document.getElementById("message");

    // Show / Hide password
    if (togglePassword) {

        togglePassword.addEventListener("click", function () {

            if (passwordInput.type === "password") {
                passwordInput.type = "text";
                togglePassword.textContent = "Hide";
            } else {
                passwordInput.type = "password";
                togglePassword.textContent = "Show";
            }

        });

    }

    // Login submission
    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = passwordInput.value;

        const users = getUsers();

        const loggedInUser = users.find(user =>
            user.email === email && user.password === password
        );

        if (loggedInUser) {

            localStorage.setItem(
                "skillSwapLoggedInUser",
                JSON.stringify(loggedInUser)
            );

            message.textContent = "Login successful! Welcome " + loggedInUser.fullName;
            message.style.color = "#70e6a0";

            // Redirect to Dashboard
            setTimeout(() => {
                window.location.href = "../Dashboard/dashboard.html";
            }, 1000);

        } else {

            message.textContent = "Invalid email or password.";
            message.style.color = "#ff7777";

        }

    });

    // Forgot password
    const forgotPassword = document.getElementById("forgotPassword");

    if (forgotPassword) {

        forgotPassword.addEventListener("click", function (event) {

            event.preventDefault();

            message.textContent = "Password recovery will be added later.";
            message.style.color = "#b9a6ff";

        });

    }

}
