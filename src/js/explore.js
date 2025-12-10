// explore.js
import { loadHeader, loadFooter } from "./utils.mjs";
import { searchPhotos } from "./unsplash.mjs";
import { fetchGeoDb } from "./geodb.mjs";

document.addEventListener("DOMContentLoaded", () => {
  loadHeader();
  loadFooter();
  setupExploreControls();
});

function setupExploreControls() {
  const container = document.querySelector(".explore-cards");

  async function loadCards(type) {
    try {
      let data;
      let limit = 4;
      if (type === "all") {
        limit = 10;
        data = await fetchGeoDb(
          `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?limit=${limit}&sort=-population`
        );
      } else if (type === "large") {
        data = await fetchGeoDb(
          `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?limit=${limit}&minPopulation=1000000&sort=-population`
        );
      } else if (type === "small") {
        data = await fetchGeoDb(
          `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?limit=${limit}&maxPopulation=50000&sort=-population`
        );
      } else if (type === "random") {
        const offset = Math.floor(Math.random() * 1000);
        data = await fetchGeoDb(
          `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?limit=${limit}&offset=${offset}&sort=-population`
        );
      }

      const items = data.data.slice(0, limit);
      container.innerHTML = "";

      for (const item of items) {
        // Image caching
        const cacheKey = `unsplash:${item.city}`;
        let imgUrl = localStorage.getItem(cacheKey);

        if (!imgUrl) {
          try {
            const photoData = await searchPhotos(item.city, 1);
            const photo = photoData.results[0];
            imgUrl = photo?.urls?.small || "./images/placeholder-image.webp";
            localStorage.setItem(cacheKey, imgUrl);
          } catch (err) {
            console.error("Unsplash error:", err);
            imgUrl = "./images/placeholder-image.webp";
          }
        }

        // Build card
        const card = document.createElement("div");
        card.className = "explore-card horizontal-card";
        card.innerHTML = `
          <img src="${imgUrl}" alt="${item.city}" class="card-img">
          <div class="card-body">
            <h3>${item.city}, ${item.country}</h3>
            <ul class="attributes">
              <li><strong>Population:</strong> ${item.population ?? "N/A"}</li>
              <li><strong>Region:</strong> ${item.region ?? "N/A"}</li>
              <li><strong>Latitude:</strong> ${item.latitude ?? "N/A"}</li>
              <li><strong>Longitude:</strong> ${item.longitude ?? "N/A"}</li>
              <li><strong>Country Code:</strong> ${item.countryCode ?? "N/A"}</li>
              <li><strong>City ID:</strong> ${item.id ?? "N/A"}</li>
              <li><strong>Elevation:</strong> ${item.elevationMeters ?? "N/A"} m</li>
              <li><strong>Capital:</strong> ${item.isCapital ? "Yes" : "No"}</li>
              <li><strong>WikiData:</strong> ${
                item.wikiDataId
                  ? `<a href="https://www.wikidata.org/wiki/${item.wikiDataId}" target="_blank">Link</a>`
                  : "N/A"
              }</li>
            </ul>
            <button class="save-btn">Save to Planner</button>
          </div>
        `;

        card.querySelector(".save-btn").addEventListener("click", () => {
          saveToPlanner(item, imgUrl);
        });

        container.appendChild(card);
      }
    } catch (err) {
      console.error("Explore error:", err);
      container.textContent = "Failed to load explore cards.";
    }
  }

  function saveToPlanner(city, imageUrl) {
    const saved = JSON.parse(localStorage.getItem("plannerDestinations") || "[]");
    saved.push({ ...city, imageUrl, comments: [], tasks: [] });
    localStorage.setItem("plannerDestinations", JSON.stringify(saved));
    alert(`${city.city} saved to planner!`);
  }

  // Buttons
  document.getElementById("btn-all").addEventListener("click", () => loadCards("all"));
  document.getElementById("btn-large").addEventListener("click", () => loadCards("large"));
  document.getElementById("btn-small").addEventListener("click", () => loadCards("small"));
  document.getElementById("btn-random").addEventListener("click", () => loadCards("random"));

  // Default load
  loadCards("all");
}
