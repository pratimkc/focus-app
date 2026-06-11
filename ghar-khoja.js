const whatsappUrl = "https://wa.me/9779807977197?text=Hello%20GharKhoja%2C%20I%20want%20to%20list%20my%20property";

document.querySelectorAll(".js-whatsapp").forEach((button) => {
  button.setAttribute("href", whatsappUrl);
  button.setAttribute("target", "_blank");
  button.setAttribute("rel", "noopener noreferrer");
});

const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-link");

function closeMenu() {
  if (!menuToggle || !navMenu) {
    return;
  }

  menuToggle.classList.remove("is-open");
  navMenu.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");

    menuToggle.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

const filterControls = document.querySelectorAll("[data-filter]");
const rentalCards = document.querySelectorAll(".rental-card");
const emptyState = document.querySelector("#empty-state");

function priceMatches(cardPrice, selectedRange) {
  if (selectedRange === "all") {
    return true;
  }

  const [min, max] = selectedRange.split("-").map(Number);
  return cardPrice >= min && cardPrice <= max;
}

function filterListings() {
  if (!filterControls.length || !rentalCards.length) {
    return;
  }

  const selectedArea = document.querySelector("#area-filter")?.value || "all";
  const selectedPrice = document.querySelector("#price-filter")?.value || "all";
  const selectedType = document.querySelector("#type-filter")?.value || "all";
  let visibleCount = 0;

  rentalCards.forEach((card) => {
    const cardArea = card.dataset.area;
    const cardPrice = Number(card.dataset.price);
    const cardType = card.dataset.type;
    const isVisible =
      (selectedArea === "all" || cardArea === selectedArea) &&
      priceMatches(cardPrice, selectedPrice) &&
      (selectedType === "all" || cardType === selectedType);

    card.hidden = !isVisible;

    if (isVisible) {
      visibleCount += 1;
    }
  });

  if (emptyState) {
    emptyState.hidden = visibleCount > 0;
  }
}

filterControls.forEach((control) => {
  control.addEventListener("change", filterListings);
});

filterListings();
