// home.js
import { loadHeader, loadFooter } from "./utils.mjs";
import { searchCitiesByName } from "./geodb.mjs";
import { convertCurrency, getCurrencies } from "./frankfurter.mjs";
import { searchPhotos } from "./unsplash.mjs";

document.addEventListener("DOMContentLoaded", () => {
  loadHeader();
  loadFooter();
  setupSearch();
  setupCurrencyConverter();
  renderRecentlyViewed();
});

// City Search with Autocomplete
function setupSearch() {
  const form = document.getElementById("city-search-form");
  const input = document.getElementById("city-input");
  const suggestions = document.getElementById("city-suggestions");
  const results = document.createElement("div");
  results.id = "search-results";
  form.parentNode.appendChild(results);

  let typingTimer;
  input.addEventListener("input", () => {
    clearTimeout(typingTimer);
    const q = input.value.trim();
    if (q.length < 1) {
      suggestions.innerHTML = "";
      return;
    }

    typingTimer = setTimeout(async () => {
      try {
        const cities = await searchCitiesByName(q);
        suggestions.innerHTML = "";
        cities.data.slice(0, 8).forEach((city) => {
          const li = document.createElement("li");
          li.textContent = `${city.city}, ${city.country}`;
          li.addEventListener("click", () => {
            input.value = city.city;
            suggestions.innerHTML = "";
            saveRecentlyViewed(city);
            localStorage.setItem("selectedCity", JSON.stringify(city));
            window.location.href = "/details.html";
          });
          suggestions.appendChild(li);
        });

        if (!suggestions.children.length) {
          const li = document.createElement("li");
          li.textContent = "No matches found";
          suggestions.appendChild(li);
        }
      } catch (err) {
        console.error("Suggestions error:", err);
        suggestions.innerHTML = "<li>Error loading suggestions</li>";
      }
    }, 300);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    try {
      const data = await searchCitiesByName(query);
      if (data.data && data.data.length) {
        const city = data.data[0];
        saveRecentlyViewed(city);
        localStorage.setItem("selectedCity", JSON.stringify(city));
        window.location.href = "/details.html";
      } else {
        results.textContent = "No cities found.";
      }
    } catch (err) {
      console.error("Search submit error:", err);
      results.textContent = "Error fetching cities.";
    }
  });
}

// Currency Converter
async function setupCurrencyConverter() {
  const fromEl = document.getElementById("from-currency");
  const toEl = document.getElementById("to-currency");
  const form = document.getElementById("currency-form");
  const resultEl = document.getElementById("conversion-result");

  try {
    const currencies = await getCurrencies();
    Object.entries(currencies).forEach(([code, name]) => {
      const opt1 = new Option(`${code} - ${name}`, code);
      const opt2 = new Option(`${code} - ${name}`, code);
      fromEl.add(opt1);
      toEl.add(opt2);
    });
    fromEl.value = "USD";
    toEl.value = "EUR";
  } catch {
    resultEl.textContent = "Failed to load currencies.";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const amount = document.getElementById("amount").value;
    const from = fromEl.value;
    const to = toEl.value;

    try {
      const data = await convertCurrency(amount, from, to);
      resultEl.textContent = `${amount} ${from} = ${data.rates[to]} ${to}`;
    } catch {
      resultEl.textContent = "Conversion failed.";
    }
  });
}

// Recently Viewed with Images
async function renderRecentlyViewed() {
  const container = document.getElementById("recent-cards");
  if (!container) return;
  container.innerHTML = "";
  const viewed = JSON.parse(localStorage.getItem("recentlyViewed")) || [];

  for (const city of viewed) {
    let imgUrl = "/images/placeholder.jpg";
    try {
      const photoData = await searchPhotos(city.city, 1);
      const photo = photoData?.results?.[0];
      imgUrl = photo?.urls?.small || imgUrl;
    } catch (err) {
      console.error("Image fetch error:", err);
    }

    const card = document.createElement("div");
    card.className = "recent-card";
    card.innerHTML = `
      <img src="${imgUrl}" alt="${city.city}" class="card-img">
      <div class="card-body">
        <h4>${city.city}, ${city.country}</h4>
        <p><strong>Population:</strong> ${city.population ?? "N/A"}</p>
      </div>
    `;
    container.appendChild(card);
  }
}

function saveRecentlyViewed(city) {
  const key = `${city.id || ""}-${city.city}-${city.country}`;
  let viewed = JSON.parse(localStorage.getItem("recentlyViewed")) || [];
  viewed = viewed.filter((c) => `${c.id || ""}-${c.city}-${c.country}` !== key);
  viewed.unshift(city);
  viewed = viewed.slice(0, 5);
  localStorage.setItem("recentlyViewed", JSON.stringify(viewed));
  renderRecentlyViewed();
}
