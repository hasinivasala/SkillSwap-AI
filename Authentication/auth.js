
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

    const signupEmailInput = document.getElementById("signupEmail");
    const signupPasswordInput = document.getElementById("signupPassword");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const signupEmailError = document.getElementById("signupEmailError");
    const signupPasswordError = document.getElementById("signupPasswordError");
    const confirmPasswordError = document.getElementById("confirmPasswordError");

    function setFieldError(input, errorElement, errorText) {
        errorElement.textContent = errorText;
        input.setAttribute("aria-invalid", errorText ? "true" : "false");
    }

    function validateSignupEmail(showRequiredError) {
        const email = signupEmailInput.value.trim().toLowerCase();
        let error = "";

        if (!email && showRequiredError) {
            error = "Please enter your email address.";
        } else if (email && !signupEmailInput.validity.valid) {
            error = "Please enter a valid email address.";
        } else if (email && getUsers().some(user => user.email === email)) {
            error = "This email is already registered. Please login.";
        }

        setFieldError(signupEmailInput, signupEmailError, error);
        return !error;
    }

    function validateSignupPassword(showRequiredError) {
        const password = signupPasswordInput.value;
        let error = "";

        if (!password && showRequiredError) {
            error = "Please enter a password.";
        } else if (password && password.length < 6) {
            error = "Password must contain at least 6 characters.";
        }

        setFieldError(signupPasswordInput, signupPasswordError, error);
        return !error;
    }

    function validateConfirmPassword(showRequiredError) {
        const password = signupPasswordInput.value;
        const confirmation = confirmPasswordInput.value;
        let error = "";

        if (!confirmation && showRequiredError) {
            error = "Please confirm your password.";
        } else if (confirmation && password !== confirmation) {
            error = "Passwords do not match.";
        }

        setFieldError(confirmPasswordInput, confirmPasswordError, error);
        return !error;
    }

    signupEmailInput.addEventListener("input", function () {
        validateSignupEmail(false);
    });
    signupEmailInput.addEventListener("blur", function () {
        validateSignupEmail(true);
    });
    signupPasswordInput.addEventListener("input", function () {
        validateSignupPassword(false);
        if (confirmPasswordInput.value) {
            validateConfirmPassword(false);
        }
    });
    signupPasswordInput.addEventListener("blur", function () {
        validateSignupPassword(true);
        if (confirmPasswordInput.value) {
            validateConfirmPassword(false);
        }
    });
    confirmPasswordInput.addEventListener("input", function () {
        validateConfirmPassword(false);
    });
    confirmPasswordInput.addEventListener("blur", function () {
        validateConfirmPassword(true);
    });

    signupForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const validEmail = validateSignupEmail(true);
        const validPassword = validateSignupPassword(true);
        const validConfirmation = validateConfirmPassword(true);

        if (!validEmail || !validPassword || !validConfirmation) {
            return;
        }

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

            window.location.href = "../Dashboard/dashboard.html";
        } else {

            message.textContent = "Invalid email or password. Please try again.";
            message.style.color = "#ff7777";

        }

    });

}