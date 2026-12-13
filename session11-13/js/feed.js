// Logica paginii Feed: afisarea postarilor, like-uri, comentarii, postari noi, cautare, share.
// Toate datele se salveaza in localStorage, deci raman si dupa refresh.

const currentUser = getCurrentUser();
const CURRENT_USER_AVATAR = "img/profile.jpg";
const LONG_TEXT_LIMIT = 220; // peste atatea caractere afisam "Read more"

// Postarile de inceput (folosite doar prima data, cand localStorage e gol)
const SEED_POSTS = [
  {
    id: "p1",
    author: "Sergiu Savin",
    avatar: "assests/profile.png",
    date: "2024-07-31T10:00:00",
    title: "Titlul postarii",
    text: "Aceasta este prima mea postare facuta pe reteaua de socializare creata de mine in cadrul cursului de Front End Development. Am invatat HTML, CSS si acum adaug JavaScript ca aplicatia sa devina interactiva: like-uri, comentarii, postari noi si cautare. Toate datele sunt salvate in browser, asa ca raman si dupa ce dai refresh la pagina.",
    image: "assests/post.png",
    likes: 10,
    liked: false,
    comments: [
      { id: "c1", author: "Ana Popescu", avatar: "img/1.jpg", text: "Arata foarte bine! 🥳", date: "2024-07-31T12:00:00", likes: 3, liked: false },
      { id: "c2", author: "Mihai Ionescu", avatar: "img/2.jpg", text: "Felicitari pentru proiect, abia astept urmatoarea postare.", date: "2024-08-01T09:30:00", likes: 1, liked: false },
    ],
  },
  {
    id: "p2",
    author: "Ioana Rusu",
    avatar: "img/5.jpg",
    date: "2024-08-05T18:20:00",
    title: "Summer party",
    text: "Ne vedem la petrecerea de vara! Rezerva-ti locul din pagina de evenimente.",
    image: "img/4.jpg",
    likes: 24,
    liked: false,
    comments: [
      { id: "c3", author: "Andrei Pop", avatar: "img/6.jpg", text: "Vin si eu!", date: "2024-08-05T19:00:00", likes: 0, liked: false },
    ],
  },
];

let posts = loadData(STORAGE_KEYS.posts, null) || SEED_POSTS;
let searchTerm = "";
let pendingImage = ""; // imaginea aleasa in formularul de postare (data URL)

const postsContainer = document.getElementById("postsContainer");
const postTemplate = document.getElementById("postTemplate");
const commentTemplate = document.getElementById("commentTemplate");

function savePosts() {
  saveData(STORAGE_KEYS.posts, posts);
}

function createId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function plural(count, word) {
  return count + " " + word + (count === 1 ? "" : "s");
}

// "just now", "5 min ago", "3 h ago", altfel data: "31 Jul 2024"
function formatDate(isoDate) {
  const date = new Date(isoDate);
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return minutes + " min ago";
  if (minutes < 24 * 60) return Math.floor(minutes / 60) + " h ago";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function findPost(postId) {
  return posts.find((post) => post.id === postId);
}

function matchesSearch(post) {
  if (!searchTerm) return true;
  const haystack = (post.author + " " + post.title + " " + post.text).toLowerCase();
  return haystack.includes(searchTerm);
}

/* ---------- Afisare (render) ---------- */

function renderPosts() {
  postsContainer.innerHTML = "";
  const visiblePosts = posts.filter(matchesSearch);
  visiblePosts.forEach((post) => postsContainer.appendChild(buildPost(post)));
  document.getElementById("emptyMessage").hidden = visiblePosts.length > 0 || posts.length === 0;
}

function buildPost(post) {
  const element = postTemplate.content.firstElementChild.cloneNode(true);
  element.dataset.id = post.id;
  element.id = "post-" + post.id;

  element.querySelector(".postAvatar").src = post.avatar;
  element.querySelector(".postAvatar").alt = post.author;
  element.querySelector(".postAuthor").textContent = post.author;
  element.querySelector(".postDate").textContent = formatDate(post.date);

  // Doar autorul isi poate sterge postarea
  if (post.author !== currentUser.name) {
    element.querySelector('[data-action="delete-post"]').parentElement.remove();
  }

  const imgWrapper = element.querySelector(".imgWrapper");
  if (post.image) {
    const image = element.querySelector(".imgContent");
    image.src = post.image;
    image.alt = post.title || "Post image";
  } else {
    imgWrapper.remove();
  }

  const title = element.querySelector(".postTitle");
  if (post.title) {
    title.textContent = post.title;
  } else {
    title.remove();
  }

  // textContent (nu innerHTML) ca textul scris de utilizator sa nu poata rula cod
  const description = element.querySelector(".postDescription");
  description.textContent = post.text;
  if (post.text.length > LONG_TEXT_LIMIT) {
    description.classList.add("clamped");
    element.querySelector(".readMoreButton").hidden = false;
  }

  updateLikeUI(element, post);
  renderComments(element, post);
  return element;
}

function updateLikeUI(element, post) {
  element.querySelector(".likesCount").textContent = plural(post.likes, "like");
  const likeButton = element.querySelector(".likeButton");
  likeButton.classList.toggle("active", post.liked);
  likeButton.setAttribute("aria-pressed", post.liked);
  likeButton.querySelector("i").className = post.liked ? "bi bi-hand-thumbs-up-fill" : "bi bi-hand-thumbs-up";
}

function renderComments(element, post) {
  const list = element.querySelector(".userComments");
  list.innerHTML = "";
  post.comments.forEach((comment) => list.appendChild(buildComment(comment)));
  element.querySelector(".commentsCount").textContent = plural(post.comments.length, "comment");
}

function buildComment(comment) {
  const element = commentTemplate.content.firstElementChild.cloneNode(true);
  element.dataset.id = comment.id;
  element.querySelector(".commentAvatar").src = comment.avatar;
  element.querySelector(".commentAvatar").alt = comment.author;
  element.querySelector(".commentAuthor").textContent = comment.author;
  element.querySelector(".commentText").textContent = comment.text;

  const likeButton = element.querySelector(".commentLike");
  likeButton.classList.toggle("active", comment.liked);
  likeButton.textContent = comment.liked ? "Liked" : "Like";

  const meta = formatDate(comment.date) + (comment.likes ? " · 👍 " + comment.likes : "");
  element.querySelector(".commentMeta").textContent = meta;

  if (comment.author !== currentUser.name) {
    element.querySelector(".commentDelete").remove();
  }
  return element;
}

/* ---------- Actiuni pe postari (un singur event listener pentru toate postarile) ---------- */

function toggleLike(postId) {
  const post = findPost(postId);
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  savePosts();
  updateLikeUI(document.getElementById("post-" + postId), post);
}

function addComment(postId, text) {
  const post = findPost(postId);
  post.comments.push({
    id: createId("c"),
    author: currentUser.name,
    avatar: CURRENT_USER_AVATAR,
    text: text,
    date: new Date().toISOString(),
    likes: 0,
    liked: false,
  });
  savePosts();
  const element = document.getElementById("post-" + postId);
  element.querySelector(".userComments").hidden = false;
  renderComments(element, post);
}

async function sharePost(postId) {
  const post = findPost(postId);
  const url = location.href.split("#")[0] + "#post-" + postId;
  if (navigator.share) {
    try {
      await navigator.share({ title: post.title || post.author, text: post.text.slice(0, 100), url: url });
      return;
    } catch (error) {
      if (error.name === "AbortError") return; // utilizatorul a inchis fereastra de share
    }
  }
  copyLink(url);
}

async function copyLink(url) {
  try {
    await navigator.clipboard.writeText(url);
    showToast("Link copied to clipboard");
  } catch (error) {
    showToast("Could not copy the link");
  }
}

function closeAllMenus() {
  document.querySelectorAll(".optionsMenu").forEach((menu) => (menu.hidden = true));
}

postsContainer.addEventListener("click", (event) => {
  const postElement = event.target.closest(".post");
  if (!postElement) return;
  const postId = postElement.dataset.id;
  const post = findPost(postId);

  if (event.target.closest(".likeButton")) {
    toggleLike(postId);
  } else if (event.target.closest(".commentButton")) {
    postElement.querySelector(".newCommentField").focus();
  } else if (event.target.closest(".shareButton")) {
    sharePost(postId);
  } else if (event.target.closest(".commentsInfo")) {
    const list = postElement.querySelector(".userComments");
    list.hidden = !list.hidden;
  } else if (event.target.closest(".readMoreButton")) {
    const description = postElement.querySelector(".postDescription");
    const expanded = description.classList.toggle("clamped") === false;
    event.target.closest(".readMoreButton").textContent = expanded ? "Show less" : "Read more";
  } else if (event.target.closest(".profileOptions")) {
    const menu = postElement.querySelector(".optionsMenu");
    const wasHidden = menu.hidden;
    closeAllMenus();
    menu.hidden = !wasHidden;
    event.stopPropagation();
  } else if (event.target.closest('[data-action="copy-link"]')) {
    closeAllMenus();
    copyLink(location.href.split("#")[0] + "#post-" + postId);
  } else if (event.target.closest('[data-action="delete-post"]')) {
    closeAllMenus();
    if (confirm("Delete this post?")) {
      posts = posts.filter((item) => item.id !== postId);
      savePosts();
      renderPosts();
      showToast("Post deleted");
    }
  } else if (event.target.closest(".commentContent")) {
    handleCommentClick(event, postElement, post);
  }
});

function handleCommentClick(event, postElement, post) {
  const commentId = event.target.closest(".commentContent").dataset.id;
  const comment = post.comments.find((item) => item.id === commentId);

  if (event.target.closest(".commentLike")) {
    comment.liked = !comment.liked;
    comment.likes += comment.liked ? 1 : -1;
  } else if (event.target.closest(".commentReply")) {
    const field = postElement.querySelector(".newCommentField");
    field.value = "@" + comment.author + " ";
    field.focus();
    return;
  } else if (event.target.closest(".commentDelete")) {
    post.comments = post.comments.filter((item) => item.id !== commentId);
  } else {
    return;
  }
  savePosts();
  renderComments(postElement, post);
}

// Dublu-click pe imagine = like (ca pe Instagram)
postsContainer.addEventListener("dblclick", (event) => {
  const wrapper = event.target.closest(".imgWrapper");
  if (!wrapper) return;
  const postId = wrapper.closest(".post").dataset.id;
  if (!findPost(postId).liked) toggleLike(postId);
  const heart = wrapper.querySelector(".bigHeart");
  heart.classList.remove("pop");
  void heart.offsetWidth; // reporneste animatia
  heart.classList.add("pop");
});

postsContainer.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target.closest(".commentSection");
  const field = form.querySelector(".newCommentField");
  const text = field.value.trim();
  if (!text) {
    field.focus();
    return;
  }
  addComment(form.closest(".post").dataset.id, text);
  field.value = "";
});

document.addEventListener("click", closeAllMenus);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeAllMenus();
});

/* ---------- Postare noua ---------- */

const composer = document.getElementById("composer");
const composerTitle = document.getElementById("composerTitle");
const composerText = document.getElementById("composerText");
const composerImage = document.getElementById("composerImage");
const publishButton = document.getElementById("publishButton");

function updatePublishButton() {
  publishButton.disabled = !composerText.value.trim() && !pendingImage;
}

// Micsoram imaginea inainte s-o salvam, altfel localStorage (~5 MB) se umple repede
function resizeImage(file, maxSize) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function clearPendingImage() {
  pendingImage = "";
  composerImage.value = "";
  document.getElementById("composerPreview").hidden = true;
  updatePublishButton();
}

composerImage.addEventListener("change", async () => {
  const file = composerImage.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    showToast("Please choose an image file");
    return;
  }
  try {
    pendingImage = await resizeImage(file, 900);
    document.getElementById("composerPreviewImage").src = pendingImage;
    document.getElementById("composerPreview").hidden = false;
  } catch (error) {
    showToast("Could not read this image");
  }
  updatePublishButton();
});

document.getElementById("removeImageButton").addEventListener("click", clearPendingImage);
composerText.addEventListener("input", () => {
  updatePublishButton();
  // textarea-ul creste odata cu textul
  composerText.style.height = "auto";
  composerText.style.height = composerText.scrollHeight + "px";
});

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = composerText.value.trim();
  if (!text && !pendingImage) return;

  const newPost = {
    id: createId("p"),
    author: currentUser.name,
    avatar: CURRENT_USER_AVATAR,
    date: new Date().toISOString(),
    title: composerTitle.value.trim(),
    text: text,
    image: pendingImage,
    likes: 0,
    liked: false,
    comments: [],
  };
  posts.unshift(newPost);
  if (!saveData(STORAGE_KEYS.posts, posts)) {
    posts.shift();
    return;
  }

  composer.reset();
  composerText.style.height = "";
  clearPendingImage();
  searchInput.value = "";
  searchTerm = "";
  renderPosts();
  showToast("Your post was published");
});

document.getElementById("newPostNavButton").addEventListener("click", (event) => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
  composerText.focus({ preventScroll: true });
});

/* ---------- Cautare ---------- */

const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim().toLowerCase();
  renderPosts();
});

/* ---------- Notificari si utilizator ---------- */

const notificationCount = document.getElementById("notificationCount");
let unread = loadData(STORAGE_KEYS.notifications, 12);

function updateBell() {
  notificationCount.textContent = unread > 99 ? "99+" : unread;
  notificationCount.hidden = unread === 0;
}

document.getElementById("bellButton").addEventListener("click", () => {
  showToast(unread ? "You read " + plural(unread, "notification") : "No new notifications");
  unread = 0;
  saveData(STORAGE_KEYS.notifications, unread);
  updateBell();
});

document.getElementById("logoutLink").addEventListener("click", () => {
  sessionStorage.removeItem(STORAGE_KEYS.user);
  localStorage.removeItem(STORAGE_KEYS.user);
});

document.querySelectorAll(".currentUserName").forEach((el) => (el.textContent = currentUser.name));
document.querySelectorAll(".currentUserProfession").forEach((el) => (el.textContent = currentUser.profession));

updateBell();
renderPosts();

// Daca adresa contine #post-..., mergem direct la postarea respectiva
if (location.hash.startsWith("#post-")) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView();
}
