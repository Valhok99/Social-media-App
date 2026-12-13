// Formularele "Book now": validam numele si afisam confirmarea. Rezervarea se tine minte in browser.

const BOOKING_KEY = "sma.booking";

function showBooked(form, name) {
  const message = form.querySelector(".bookingMessage");
  message.textContent = "Thanks, " + name + "! Your spot at the Summer party is booked. 🎉";
  message.className = "bookingMessage success";
  form.querySelector(".callToActionButton").value = "Booked ✓";
}

document.querySelectorAll(".bookingForm").forEach((form) => {
  const input = form.querySelector('input[type="text"]');
  const message = form.querySelector(".bookingMessage");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = input.value.trim();

    if (name.length < 3) {
      message.textContent = "Please enter your name (at least 3 characters).";
      message.className = "bookingMessage error";
      input.classList.add("invalid");
      input.focus();
      return;
    }

    input.classList.remove("invalid");
    saveData(BOOKING_KEY, { name: name, date: new Date().toISOString() });
    // Actualizam ambele formulare din pagina
    document.querySelectorAll(".bookingForm").forEach((item) => {
      item.querySelector('input[type="text"]').value = name;
      showBooked(item, name);
    });
  });

  input.addEventListener("input", () => {
    input.classList.remove("invalid");
    if (message.classList.contains("error")) message.textContent = "";
  });
});

// Completam automat numele: din rezervarea anterioara sau din utilizatorul logat
const booking = loadData(BOOKING_KEY, null);
const user = getCurrentUser();
document.querySelectorAll(".bookingForm").forEach((form) => {
  const input = form.querySelector('input[type="text"]');
  if (booking) {
    input.value = booking.name;
    showBooked(form, booking.name);
  } else if (user.name !== "Guest") {
    input.value = user.name;
  }
});
