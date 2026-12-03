
const loginForm = document.getElementById("loginForm");

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

const message = document.getElementById("message");

// Show and hide password
togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        togglePassword.textContent = "Show";
    }

});

// Login form validation
loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        message.textContent = "Please fill in all the required fields.";
        return;
    }

    message.textContent =
        "Your login interface is ready. Account verification will be connected after we build the signup functionality.";

});

// Forgot password placeholder
document.getElementById("forgotPassword").addEventListener("click", function (event) {

    event.preventDefault();

    message.textContent =
        "Forgot password functionality will be added in a later update.";

});

// =====================================
// SKILLSWAP AI - AUTHENTICATION
// Signup and Login using LocalStorage
// =====================================


// Get saved users from LocalStorage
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

        // Get form values
        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("signupEmail").value.trim().toLowerCase();
        const password = document.getElementById("signupPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const teachSkills = document.getElementById("teachSkills").value.trim();
        const learnSkills = document.getElementById("learnSkills").value.trim();
        const skillLevel = document.getElementById("skillLevel").value;

        const message = document.getElementById("signupMessage");

        // Check password match
        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            message.style.color = "#ff7777";
            return;
        }

        // Check password length
        if (password.length < 6) {
            message.textContent = "Password must contain at least 6 characters.";
            message.style.color = "#ff7777";
            return;
        }

        // Get existing users
        const users = getUsers();

        // Check duplicate email
        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            message.textContent = "This email is already registered. Please login.";
            message.style.color = "#ff7777";
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now(),
            fullName: fullName,
            email: email,
            password: password,
            teachSkills: teachSkills,
            learnSkills: learnSkills,
            skillLevel: skillLevel
        };

        // Save user
        users.push(newUser);

        localStorage.setItem("skillSwapUsers", JSON.stringify(users));

        message.textContent = "Account created successfully! Redirecting to login...";
        message.style.color = "#70e6a0";

        signupForm.reset();

        // Redirect to login page
        setTimeout(function () {
            window.location.href = "login.html";
        }, 1500);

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

    // Show or hide password
    if (togglePassword && passwordInput) {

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

    // Login form submission
    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = passwordInput.value;

        const users = getUsers();

        // Find matching account
        const loggedInUser = users.find(function (user) {
            return user.email === email && user.password === password;
        });

        if (loggedInUser) {

            localStorage.setItem(
                "skillSwapLoggedInUser",
                JSON.stringify({
                    id: loggedInUser.id,
                    fullName: loggedInUser.fullName,
                    email: loggedInUser.email
                })
            );

            message.textContent = "Login successful! Welcome back, " + loggedInUser.fullName + "!";
            message.style.color = "#70e6a0";

            // Dashboard will be connected later
        } else {

            message.textContent = "Invalid email or password. Please try again.";
            message.style.color = "#ff7777";

        }

    });

    // Forgot password message
    const forgotPassword = document.getElementById("forgotPassword");

    if (forgotPassword) {

        forgotPassword.addEventListener("click", function (event) {

            event.preventDefault();

            message.textContent = "Password recovery will be added in a later update.";
            message.style.color = "#b9a6ff";

        });

    }

}
