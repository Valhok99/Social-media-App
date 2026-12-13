// Functii comune pentru toate paginile: salvare in localStorage, utilizatorul curent, notificari (toast).

const STORAGE_KEYS = {
  user: "sma.user",
  posts: "sma.posts",
  notifications: "sma.notifications",
  following: "sma.following",
};

// Citeste o valoare JSON din localStorage; daca nu exista sau e invalida, intoarce valoarea implicita.
function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    // De obicei: memoria localStorage e plina (ex. prea multe imagini)
    showToast("Nu am putut salva datele (memoria browserului e plina).");
    return false;
  }
}

// Utilizatorul logat. "Remember me" il pastreaza in localStorage, altfel doar pana se inchide tab-ul.
function getCurrentUser() {
  const fromSession = sessionStorage.getItem(STORAGE_KEYS.user);
  const fromLocal = localStorage.getItem(STORAGE_KEYS.user);
  const raw = fromSession || fromLocal;
  if (!raw) {
    return { name: "Guest", profession: "Front End Developer" };
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    return { name: "Guest", profession: "Front End Developer" };
  }
}

function setCurrentUser(user, remember) {
  sessionStorage.removeItem(STORAGE_KEYS.user);
  localStorage.removeItem(STORAGE_KEYS.user);
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
}

// Mesaj scurt care apare jos pe ecran si dispare singur.
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("visible"), 2600);
}
