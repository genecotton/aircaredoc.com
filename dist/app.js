const menu = document.querySelector(".menu");
const navigation = document.querySelector("#navigation");
const serviceChoice = document.querySelector("#service-choice");
const form = document.querySelector("#request-form");
const result = document.querySelector("#request-result");
const submitButton = form.querySelector("button");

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

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const fields = new URLSearchParams(new FormData(form));
  submitButton.disabled = true;
  result.hidden = false;
  result.textContent = "Sending your request…";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: fields,
    });
    const data = await response.json();
    result.textContent = data.message;
    if (response.ok) form.reset();
  } catch {
    result.textContent = "We couldn’t confirm that your request was sent. Please try again later.";
  } finally {
    submitButton.disabled = false;
    result.hidden = false;
    result.focus();
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
