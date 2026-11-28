const menu = document.querySelector(".menu");
const navigation = document.querySelector("#navigation");
const serviceChoice = document.querySelector("#service-choice");
const form = document.querySelector("#request-form");
const result = document.querySelector("#request-result");
const summary = document.querySelector("#request-summary");

function setMenuOpen(isOpen) {
  menu.setAttribute("aria-expanded", String(isOpen));
  navigation.classList.toggle("open", isOpen);
}

menu.addEventListener("click", () => {
  setMenuOpen(menu.getAttribute("aria-expanded") !== "true");
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menu.focus();
  }
});

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    serviceChoice.value = link.dataset.service;
    result.hidden = true;
  });
});

form.addEventListener("input", () => {
  result.hidden = true;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  summary.textContent = [
    fields.get("name"),
    [fields.get("email"), fields.get("phone")].filter(Boolean).join(" · "),
    fields.get("service") + " · ZIP " + fields.get("zip"),
    fields.get("details"),
  ].join("\n");
  result.hidden = false;
  result.focus();
});

document.querySelector("#year").textContent = new Date().getFullYear();
