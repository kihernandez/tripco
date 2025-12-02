// utils.mjs

// Load header
export async function loadHeader() {
  try {
    const response = await fetch("/header.html");
    if (!response.ok) return;
    const headerHTML = await response.text();
    const headerEl = document.getElementById("main-header");
    if (headerEl) {
      headerEl.innerHTML = headerHTML;
    }
  } catch {
    // fail
  }
}

// Load footer
export async function loadFooter() {
  try {
    const response = await fetch("/footer.html");
    if (!response.ok) return;
    const footerHTML = await response.text();
    const footerEl = document.getElementById("main-footer");
    if (footerEl) {
      footerEl.innerHTML = footerHTML;
    }
  } catch {
    // fail
  }
}
