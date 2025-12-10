// utils.mjs

// Header
export async function loadHeader() {
  try {
    const response = await fetch("/header.html");
    if (!response.ok) {
      console.warn("Header not found at /header.html");
      return;
    }
    const headerHTML = await response.text();
    const headerEl = document.getElementById("main-header");
    if (headerEl) {
      headerEl.innerHTML = headerHTML;

      const hamburger = document.querySelector(".hamburger");
      const navLinks = document.querySelector(".header-logo nav ul");

      if (hamburger && navLinks) {
        hamburger.addEventListener("click", () => {
          navLinks.classList.toggle("show");
        });
      }
    }
  } catch (err) {
    console.error("Header load failed:", err);
  }
}

// Footer
export async function loadFooter() {
  try {
    const response = await fetch("/footer.html");
    if (!response.ok) {
      console.warn("Footer not found at /footer.html");
      return;
    }
    const footerHTML = await response.text();
    const footerEl = document.getElementById("main-footer");
    if (footerEl) footerEl.innerHTML = footerHTML;
  } catch (err) {
    console.error("Footer load failed:", err);
  }
}
