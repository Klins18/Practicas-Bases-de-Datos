const menuToggle = document.querySelector("#menuToggle");
const sidebar = document.querySelector("#sidebar");
const backdrop = document.querySelector("#sidebarBackdrop");
const todayDate = document.querySelector("#todayDate");

document.querySelectorAll("img[src^='assets/images/']").forEach((image) => {
  image.addEventListener("error", () => {
    image.hidden = true;
    if (image.classList.contains("hero-photo")) {
      image.closest(".hero-art")?.classList.remove("has-photo");
    }
  }, { once: true });
  image.addEventListener("load", () => {
    if (image.classList.contains("hero-photo")) {
      image.closest(".hero-art")?.classList.add("has-photo");
    }
  }, { once: true });
});

if (todayDate) {
  todayDate.textContent = new Intl.DateTimeFormat("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());
}

function cerrarMenu() {
  sidebar?.classList.remove("is-open");
  backdrop?.classList.remove("is-visible");
  menuToggle?.setAttribute("aria-expanded", "false");
}

menuToggle?.addEventListener("click", () => {
  const abierto = sidebar.classList.toggle("is-open");
  backdrop?.classList.toggle("is-visible", abierto);
  menuToggle.setAttribute("aria-expanded", String(abierto));
});

backdrop?.addEventListener("click", cerrarMenu);
document.querySelectorAll(".app-nav .nav-link").forEach((link) => {
  link.addEventListener("click", cerrarMenu);
});
