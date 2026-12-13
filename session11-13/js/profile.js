// Pagina de profil: Follow / Unfollow, tab-uri si poze marite (lightbox).

const user = getCurrentUser();
document.getElementById("profileName").textContent = user.name;
document.getElementById("profileProfession").textContent = user.profession;

/* ---------- Follow ---------- */

const BASE_FOLLOWERS = 1000;
const followButton = document.getElementById("followButton");
let following = loadData(STORAGE_KEYS.following, false);

function updateFollow() {
  followButton.textContent = following ? "Following ✓" : "Follow";
  followButton.classList.toggle("following", following);
  followButton.setAttribute("aria-pressed", following);
  document.getElementById("followersCount").textContent = BASE_FOLLOWERS + (following ? 1 : 0);
}

followButton.addEventListener("click", () => {
  following = !following;
  saveData(STORAGE_KEYS.following, following);
  updateFollow();
});

updateFollow();

/* ---------- Tab-uri ---------- */

const tabTexts = {
  galleries: "No galleries yet. Albums you create will appear here.",
  groups: "Member of 3 groups: Front End Developers, QA Romania, Travel Photography.",
  about: "Lives in Cluj-Napoca, Romania. Studying and building projects with HTML, CSS and JavaScript.",
};

const photos = document.getElementById("photos");
const tabPanel = document.getElementById("tabPanel");

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", (event) => {
    event.preventDefault();
    document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");

    const name = tab.dataset.tab;
    photos.hidden = name !== "photos";
    tabPanel.hidden = name === "photos";
    tabPanel.textContent = tabTexts[name] || "";
  });
});

/* ---------- Lightbox ---------- */

const images = Array.from(photos.querySelectorAll("img"));
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
let currentIndex = 0;

function openLightbox(index) {
  currentIndex = (index + images.length) % images.length;
  lightboxImage.src = images[currentIndex].src;
  lightboxImage.alt = images[currentIndex].alt;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
  images[currentIndex].focus();
}

images.forEach((image, index) => {
  image.addEventListener("click", () => openLightbox(index));
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(index);
    }
  });
});

document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
document.getElementById("lightboxPrev").addEventListener("click", () => openLightbox(currentIndex - 1));
document.getElementById("lightboxNext").addEventListener("click", () => openLightbox(currentIndex + 1));

// Click pe fundalul intunecat inchide poza
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") openLightbox(currentIndex - 1);
  if (event.key === "ArrowRight") openLightbox(currentIndex + 1);
});
