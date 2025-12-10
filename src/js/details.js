// details.js
import { loadHeader, loadFooter } from "./utils.mjs";
import { searchPhotos } from "./unsplash.mjs";

document.addEventListener("DOMContentLoaded", async () => {
  loadHeader();
  loadFooter();

  const container = document.getElementById("city-details");
  const city = JSON.parse(localStorage.getItem("selectedCity") || "null");

  if (!city) {
    container.innerHTML = `
      <div class="details-card">
        <h2>No city selected</h2>
        <p>Go back to the homepage and choose a city from the search.</p>
        <a href="/index.html" class="cta-button">Back to Home</a>
      </div>
    `;
    return;
  }

  try {
    // Get a relevant photo using the city name
    const photoData = await searchPhotos(city.city, 1);
    const photo = photoData?.results?.[0];
    const imgUrl = photo?.urls?.regular || photo?.urls?.small || "/images/placeholder.jpg";

    container.innerHTML = `
      <article class="details-card">
        <img class="details-hero" src="${imgUrl}" alt="${city.city}">
        <div class="details-body">
          <h2>${city.city}, ${city.country}</h2>
          <ul class="attributes">
            <li><strong>Population:</strong> ${city.population ?? "N/A"}</li>
            <li><strong>Region:</strong> ${city.region ?? "N/A"}</li>
            <li><strong>Latitude:</strong> ${city.latitude ?? "N/A"}</li>
            <li><strong>Longitude:</strong> ${city.longitude ?? "N/A"}</li>
            <li><strong>Country code:</strong> ${city.countryCode ?? "N/A"}</li>
            <li><strong>City ID:</strong> ${city.id ?? "N/A"}</li>
            <li><strong>Timezone:</strong> ${city.timezone ?? "N/A"}</li>
            <li><strong>Currency:</strong> ${city.currencyCodes?.join(", ") || "N/A"}</li>
            <li><strong>Wiki:</strong> ${
              city.wikiDataId
                ? `<a href="https://www.wikidata.org/wiki/${city.wikiDataId}" target="_blank" rel="noopener">Wikidata</a>`
                : "N/A"
            }</li>
          </ul>
          <button id="save-planner" class="cta-button">Save to Planner</button>
        </div>
      </article>
    `;

    // Add save button functionality
    document.getElementById("save-planner").addEventListener("click", () => {
      let planner = JSON.parse(localStorage.getItem("plannerDestinations")) || [];
      // Avoid duplicates
      if (!planner.some((p) => p.id === city.id)) {
        planner.push(city);
        localStorage.setItem("plannerDestinations", JSON.stringify(planner));
        alert(`${city.city} has been saved to your planner!`);
      } else {
        alert(`${city.city} is already in your planner.`);
      }
    });
  } catch (err) {
    console.error("Details image error:", err);
    container.innerHTML = `
      <article class="details-card">
        <div class="details-body">
          <h2>${city.city}, ${city.country}</h2>
          <p>Could not load image, but here is the city information.</p>
          <ul class="attributes">
            <li><strong>Population:</strong> ${city.population ?? "N/A"}</li>
            <li><strong>Region:</strong> ${city.region ?? "N/A"}</li>
            <li><strong>Latitude:</strong> ${city.latitude ?? "N/A"}</li>
            <li><strong>Longitude:</strong> ${city.longitude ?? "N/A"}</li>
            <li><strong>Country code:</strong> ${city.countryCode ?? "N/A"}</li>
            <li><strong>City ID:</strong> ${city.id ?? "N/A"}</li>
            <li><strong>Timezone:</strong> ${city.timezone ?? "N/A"}</li>
            <li><strong>Currency:</strong> ${city.currencyCodes?.join(", ") || "N/A"}</li>
          </ul>
          <button id="save-planner" class="cta-button">Save to Planner</button>
        </div>
      </article>
    `;

    // Add save button functionality even if image fails
    document.getElementById("save-planner").addEventListener("click", () => {
      let planner = JSON.parse(localStorage.getItem("plannerDestinations")) || [];
      if (!planner.some((p) => p.id === city.id)) {
        planner.push(city);
        localStorage.setItem("plannerDestinations", JSON.stringify(planner));
        alert(`${city.city} has been saved to your planner!`);
      } else {
        alert(`${city.city} is already in your planner.`);
      }
    });
  }
});
