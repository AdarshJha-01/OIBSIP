
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // SELECT HTML ELEMENTS
    // =====================================

    const authScreen = document.getElementById("auth-screen");
    const dashboard = document.getElementById("dashboard");

    const loginContainer = document.getElementById("login-container");
    const signupContainer = document.getElementById("signup-container");

    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");

    const loginMessage = document.getElementById("login-message");
    const signupMessage = document.getElementById("signup-message");

    const showSignup = document.getElementById("show-signup");
    const showLogin = document.getElementById("show-login");

    const logoutButton = document.getElementById("logout-btn");

    const userName = document.getElementById("user-name");
    const userEmail = document.getElementById("user-email");


    // =====================================
    // STORAGE KEYS
    // =====================================

    const USERS_KEY = "securespace-users";
    const SESSION_KEY = "securespace-session";


    // =====================================
    // READ REGISTERED USERS
    // =====================================

    function getUsers() {

        try {
            const storedUsers = JSON.parse(
                localStorage.getItem(USERS_KEY)
            );

            return Array.isArray(storedUsers) ? storedUsers : [];

        } catch (error) {
            return [];
        }

    }


    // =====================================
    // DISPLAY FORM MESSAGES
    // =====================================

    function showMessage(element, message, type) {

        element.textContent = message;

        element.className = `form-message ${type}`;

    }


    // =====================================
    // SWITCH TO LOGIN
    // =====================================

    function openLogin() {

        loginContainer.classList.remove("hidden");

        signupContainer.classList.add("hidden");

        loginMessage.textContent = "";
        signupMessage.textContent = "";

        signupForm.reset();

    }


    // =====================================
    // SWITCH TO REGISTRATION
    // =====================================

    function openSignup() {

        signupContainer.classList.remove("hidden");

        loginContainer.classList.add("hidden");

        loginMessage.textContent = "";
        signupMessage.textContent = "";

        loginForm.reset();

    }


    showSignup.addEventListener("click", openSignup);

    showLogin.addEventListener("click", openLogin);


    // =====================================
    // PASSWORD VISIBILITY
    // =====================================

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const input = document.getElementById(
                button.dataset.target
            );

            const isPassword = input.type === "password";

            input.type = isPassword ? "text" : "password";

            button.textContent = isPassword ? "Hide" : "Show";

        });

    });


    // =====================================
    // PASSWORD VALIDATION
    // =====================================

    function isValidPassword(password) {

        const hasMinimumLength = password.length >= 8;

        const hasLetter = /[A-Za-z]/.test(password);

        const hasNumber = /[0-9]/.test(password);

        return hasMinimumLength && hasLetter && hasNumber;

    }


    // =====================================
    // REGISTER NEW USER
    // =====================================

    signupForm.addEventListener("submit", event => {

        event.preventDefault();

        const name = document.getElementById("signup-name")
            .value.trim();

        const email = document.getElementById("signup-email")
            .value.trim().toLowerCase();

        const password = document.getElementById("signup-password")
            .value;

        const confirmPassword = document.getElementById("confirm-password")
            .value;


        // Check name
        if (name.length < 2) {

            showMessage(
                signupMessage,
                "Please enter a valid name.",
                "error"
            );

            return;

        }


        // Check password strength
        if (!isValidPassword(password)) {

            showMessage(
                signupMessage,
                "Password must contain at least 8 characters, a letter and a number.",
                "error"
            );

            return;

        }


        // Check password confirmation
        if (password !== confirmPassword) {

            showMessage(
                signupMessage,
                "Passwords do not match. Please try again.",
                "error"
            );

            return;

        }


        // Get existing users
        const users = getUsers();


        // Check duplicate email
        const existingUser = users.find(
            user => user.email === email
        );

        if (existingUser) {

            showMessage(
                signupMessage,
                "An account with this email already exists.",
                "error"
            );

            return;

        }


        // Create new account
        const newUser = {

            id: Date.now(),

            name: name,

            email: email,

            // Demo only: password is stored as plain text.
            password: password

        };


        users.push(newUser);


        // Save user data
        try {

            localStorage.setItem(
                USERS_KEY,
                JSON.stringify(users)
            );

        } catch (error) {

            showMessage(
                signupMessage,
                "Unable to save account data in this browser.",
                "error"
            );

            return;

        }


        showMessage(
            signupMessage,
            "Account created successfully! You can now sign in.",
            "success"
        );


        signupForm.reset();

        setTimeout(() => {

            openLogin();

            document.getElementById("login-email").value = email;

            showMessage(
                loginMessage,
                "Your account is ready. Please sign in.",
                "success"
            );

        }, 900);

    });


    // =====================================
    // LOGIN USER
    // =====================================

    loginForm.addEventListener("submit", event => {

        event.preventDefault();

        const email = document.getElementById("login-email")
            .value.trim().toLowerCase();

        const password = document.getElementById("login-password")
            .value;


        // Get registered users
        const users = getUsers();


        // Find matching account
        const user = users.find(item =>
            item.email === email &&
            item.password === password
        );


        if (!user) {

            showMessage(
                loginMessage,
                "Invalid email or password. Please check your details.",
                "error"
            );

            return;

        }


        // Create a demo session
        const session = {
            userId: user.id
        };

        try {

            sessionStorage.setItem(
                SESSION_KEY,
                JSON.stringify(session)
            );

        } catch (error) {

            showMessage(
                loginMessage,
                "Unable to create a session in this browser.",
                "error"
            );

            return;

        }


        loginForm.reset();

        openDashboard(user);

    });


    // =====================================
    // OPEN USER DASHBOARD
    // =====================================

    function openDashboard(user) {

        userName.textContent = user.name;

        userEmail.textContent = user.email;

        authScreen.classList.add("hidden");

        dashboard.classList.remove("hidden");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // =====================================
    // RESTORE EXISTING SESSION
    // =====================================

    function checkExistingSession() {

        try {

            const session = JSON.parse(
                sessionStorage.getItem(SESSION_KEY)
            );

            if (!session) {
                return;
            }

            const users = getUsers();

            const user = users.find(
                item => item.id === session.userId
            );

            if (user) {

                openDashboard(user);

            } else {

                sessionStorage.removeItem(SESSION_KEY);

            }

        } catch (error) {

            sessionStorage.removeItem(SESSION_KEY);

        }

    }


    // =====================================
    // LOGOUT
    // =====================================

    logoutButton.addEventListener("click", () => {

        sessionStorage.removeItem(SESSION_KEY);

        dashboard.classList.add("hidden");

        authScreen.classList.remove("hidden");

        loginForm.reset();

        signupForm.reset();

        loginMessage.textContent = "";

        openLogin();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // =====================================
    // START APPLICATION
    // =====================================

    checkExistingSession();

});
