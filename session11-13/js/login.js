// Login / Create account. Nu exista server, asa ca doar validam campurile si salvam numele
// utilizatorului in browser (parola NU se salveaza nicaieri).

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const infoMessage = document.getElementById("infoMessage");
let isRegisterMode = false;

function setError(input, message) {
  document.getElementById(input.id + "Error").textContent = message;
  input.classList.toggle("invalid", Boolean(message));
  input.setAttribute("aria-invalid", Boolean(message));
}

function validate() {
  let valid = true;
  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (username.length < 3) {
    setError(usernameInput, "Username must have at least 3 characters.");
    valid = false;
  } else {
    setError(usernameInput, "");
  }

  const minLength = isRegisterMode ? 8 : 4;
  if (password.length < minLength) {
    setError(passwordInput, "Password must have at least " + minLength + " characters.");
    valid = false;
  } else if (isRegisterMode && !/\d/.test(password)) {
    setError(passwordInput, "Password must contain at least one number.");
    valid = false;
  } else {
    setError(passwordInput, "");
  }
  return valid;
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validate()) return;

  const remember = document.getElementById("rememberUser").checked;
  setCurrentUser({ name: usernameInput.value.trim(), profession: "Front End Developer" }, remember);
  infoMessage.textContent = isRegisterMode ? "Account created! Redirecting..." : "Welcome! Redirecting...";
  setTimeout(() => (location.href = "feed.html"), 700);
});

// Erorile dispar pe masura ce utilizatorul corecteaza campul
[usernameInput, passwordInput].forEach((input) => {
  input.addEventListener("input", () => {
    if (input.classList.contains("invalid")) validate();
  });
});

document.getElementById("togglePassword").addEventListener("click", (event) => {
  const show = passwordInput.type === "password";
  passwordInput.type = show ? "text" : "password";
  event.target.textContent = show ? "Hide" : "Show";
  event.target.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

document.getElementById("forgotPassword").addEventListener("click", (event) => {
  event.preventDefault();
  infoMessage.textContent = "Password reset is not available in this demo.";
});

document.getElementById("switchModeButton").addEventListener("click", (event) => {
  isRegisterMode = !isRegisterMode;
  document.getElementById("formTitle").textContent = isRegisterMode ? "Create an account" : "Login";
  document.getElementById("submitButton").value = isRegisterMode ? "Sign up" : "Log in";
  passwordInput.autocomplete = isRegisterMode ? "new-password" : "current-password";
  event.target.textContent = isRegisterMode ? "I already have an account" : "Create an account";
  document.getElementById("forgotPassword").hidden = isRegisterMode;
  infoMessage.textContent = "";
  setError(usernameInput, "");
  setError(passwordInput, "");
});
