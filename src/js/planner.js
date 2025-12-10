// planner.js
import { loadHeader, loadFooter } from "./utils.mjs";
import { searchPhotos } from "./unsplash.mjs";

document.addEventListener("DOMContentLoaded", () => {
  loadHeader();
  loadFooter();
  renderPlanner();
});

function getPlanner() {
  return JSON.parse(localStorage.getItem("plannerDestinations")) || [];
}

function setPlanner(planner) {
  localStorage.setItem("plannerDestinations", JSON.stringify(planner));
}

// Render a list with edit/delete buttons
function renderList(listEl, items, updateFn, save, type = "") {
  listEl.innerHTML = "";
  items.forEach((item, index) => {
    const li = document.createElement("li");

    // Label text
    let text = typeof item === "string" ? item : item.text;
    if (type === "itinerary") {
      text = `Day ${index + 1}: ${text}`;
    }

    const span = document.createElement("span");
    span.textContent = text;
    li.appendChild(span);

    // Edit button
    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️";
    editBtn.classList.add("edit-btn");
    editBtn.addEventListener("click", () => {
      const input = document.createElement("input");
      input.type = "text";
      input.value = typeof item === "string" ? item : item.text;
      input.classList.add("inline-edit");

      li.insertBefore(input, span);
      li.removeChild(span);
      input.focus();

      const saveEdit = () => {
        updateFn(index, input.value);
        save();
      };
      input.addEventListener("blur", saveEdit);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") saveEdit();
      });
    });

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "🗑️";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.addEventListener("click", () => {
      items.splice(index, 1);
      save();
    });

    li.appendChild(editBtn);
    li.appendChild(deleteBtn);
    listEl.appendChild(li);
  });
}

async function renderPlanner() {
  const container = document.getElementById("planner-cards");
  container.innerHTML = "";

  const planner = getPlanner();

  if (!planner.length) {
    container.innerHTML = "<p>No destinations saved yet. Go and save some!</p>";
    return;
  }

  for (const [index, city] of planner.entries()) {
    city.comments = city.comments || [];
    city.tasks = city.tasks || [];
    city.itinerary = city.itinerary || [];
    city.flipped = city.flipped || false;

    // Image caching
    let imgUrl = city.imageUrl || "/images/placeholder-image.webp";
    if (!city.imageUrl) {
      try {
        const photoData = await searchPhotos(city.city, 1);
        const photo = photoData?.results?.[0];
        imgUrl = photo?.urls?.small || imgUrl;
        city.imageUrl = imgUrl;
        planner[index] = city;
        setPlanner(planner);
      } catch (err) {
        console.error("Image fetch error:", err);
      }
    }

    const card = document.createElement("div");
    card.className = "planner-card flip-card";
    card.innerHTML = `
      <div class="flip-card-inner ${city.flipped ? "flipped" : ""}">
        <div class="flip-card-front">
          <img src="${imgUrl}" alt="${city.city}" class="card-img">
          <div class="card-body">
            <div class="planner-header">
              <h3>${city.city}, ${city.country}</h3>
              <button class="delete-destination-btn" aria-label="Remove destination">❌</button>
            </div>
            <ul class="attributes">
              <li><strong>Population:</strong> ${city.population ?? "N/A"}</li>
              <li><strong>Region:</strong> ${city.region ?? "N/A"}</li>
              <li><strong>Latitude:</strong> ${city.latitude ?? "N/A"}</li>
              <li><strong>Longitude:</strong> ${city.longitude ?? "N/A"}</li>
              <li><strong>Country code:</strong> ${city.countryCode ?? "N/A"}</li>
              <li><strong>City ID:</strong> ${city.id ?? "N/A"}</li>
              <li><strong>Elevation:</strong> ${city.elevationMeters ?? "N/A"} m</li>
              <li><strong>Capital:</strong> ${city.isCapital ? "Yes" : "No"}</li>
              <li><strong>Wiki:</strong> ${
                city.wikiDataId
                  ? `<a href="https://www.wikidata.org/wiki/${city.wikiDataId}" target="_blank">Wikidata</a>`
                  : "N/A"
              }</li>
            </ul>
            <button class="flip-btn">Plan Trip ➡️</button>
          </div>
        </div>

        <div class="flip-card-back">
          <div class="card-body">
            <button class="flip-btn">⬅️ Back</button>

            <div class="comments-section">
              <h4>Comments</h4>
              <ul class="comments-list"></ul>
              <div class="inline-form">
                <input type="text" class="comment-input" placeholder="Add a comment..." />
                <button class="add-comment-btn">Add Comment</button>
              </div>
            </div>

            <div class="tasks-section">
              <h4>Tasks</h4>
              <ul class="tasks-list"></ul>
              <div class="inline-form">
                <input type="text" class="task-input" placeholder="Add a task..." />
                <button class="add-task-btn">Add Task</button>
              </div>
            </div>

            <div class="itinerary-section">
              <h4>Itinerary</h4>
              <ul class="itinerary-list"></ul>
              <div class="inline-form">
                <input type="text" class="itinerary-input" placeholder="Add itinerary note..." />
                <button class="add-itinerary-btn">Add Day</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Save callback tied to current planner
    const save = () => {
      setPlanner(planner);
      renderPlanner();
    };

    // Destination delete
    card.querySelector(".delete-destination-btn").addEventListener("click", () => {
      planner.splice(index, 1);
      save();
    });

    // Flip buttons
    card.querySelectorAll(".flip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const inner = card.querySelector(".flip-card-inner");
        inner.classList.toggle("flipped");
        planner[index].flipped = inner.classList.contains("flipped");
        save();
      });
    });

    // Render lists
    renderList(
      card.querySelector(".comments-list"),
      city.comments,
      (i, newText) => {
        city.comments[i] = newText;
      },
      save
    );

    renderList(
      card.querySelector(".tasks-list"),
      city.tasks,
      (i, newText) => {
        city.tasks[i].text = newText;
      },
      save
    );

    renderList(
      card.querySelector(".itinerary-list"),
      city.itinerary,
      (i, newText) => {
        city.itinerary[i] = newText;
      },
      save,
      "itinerary"
    );

    // Add comment
    card.querySelector(".add-comment-btn").addEventListener("click", () => {
      const input = card.querySelector(".comment-input");
      const comment = input.value.trim();
      if (!comment) return;
      city.comments.push(comment);
      save();
    });

    // Add task
    card.querySelector(".add-task-btn").addEventListener("click", () => {
      const input = card.querySelector(".task-input");
      const task = input.value.trim();
      if (!task) return;
      city.tasks.push({ text: task, done: false });
      save();
    });

    // Add itinerary
    card.querySelector(".add-itinerary-btn").addEventListener("click", () => {
      const input = card.querySelector(".itinerary-input");
      const note = input.value.trim();
      if (!note) return;
      city.itinerary.push(note);
      save();
    });

    container.appendChild(card);
  }
}
