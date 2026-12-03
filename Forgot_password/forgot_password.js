const resetPasswordForm = document.getElementById("resetPasswordForm");

if (resetPasswordForm) {
    const emailInput = document.getElementById("resetEmail");
    const passwordInput = document.getElementById("newPassword");
    const confirmationInput = document.getElementById("confirmNewPassword");
    const passwordError = document.getElementById("newPasswordError");
    const confirmationError = document.getElementById("confirmPasswordError");
    const message = document.getElementById("resetMessage");

    function setFieldError(input, errorElement, errorText) {
        errorElement.textContent = errorText;
        input.setAttribute("aria-invalid", errorText ? "true" : "false");
    }

    function validatePassword() {
        const error = passwordInput.value && passwordInput.value.length < 6
            ? "Password must contain at least 6 characters."
            : "";

        setFieldError(passwordInput, passwordError, error);
        return !error;
    }

    function validateConfirmation() {
        const error = confirmationInput.value && confirmationInput.value !== passwordInput.value
            ? "Passwords do not match."
            : "";

        setFieldError(confirmationInput, confirmationError, error);
        return !error;
    }

    passwordInput.addEventListener("input", function () {
        validatePassword();
        if (confirmationInput.value) {
            validateConfirmation();
        }
    });

    confirmationInput.addEventListener("input", validateConfirmation);

    resetPasswordForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const passwordValid = validatePassword();
        const confirmationValid = validateConfirmation();

        if (!passwordValid || !confirmationValid) {
            message.textContent = "Please correct the highlighted fields.";
            message.style.color = "#ff8888";
            return;
        }

        const email = emailInput.value.trim().toLowerCase();
        const users = JSON.parse(localStorage.getItem("skillSwapUsers")) || [];
        const user = users.find(function (savedUser) {
            return savedUser.email === email;
        });

        if (!user) {
            message.textContent = "No account was found with that email address.";
            message.style.color = "#ff8888";
            return;
        }

        user.password = passwordInput.value;
        localStorage.setItem("skillSwapUsers", JSON.stringify(users));

        message.textContent = "Password updated. Redirecting to login...";
        message.style.color = "#70e6a0";
        resetPasswordForm.reset();

        setTimeout(function () {
            window.location.href = "../Authentication/login.html";
        }, 1500);
    });
}
