import "./style.css";
import pastaHero from "./assets/pasta-hero.png";

const CATEGORIES = [
  { name: "Pasta", apiCategory: "Pasta", description: "Silky, saucy, satisfying", color: "#FFD96A", icon: "pasta" },
  { name: "Soup", apiCategory: "Starter", description: "Warm bowls, happy souls", color: "#FF9F7A", icon: "soup" },
  { name: "Salad", apiCategory: "Vegetarian", description: "Fresh, crisp & colorful", color: "#9FD2A7", icon: "salad" },
  { name: "Dessert", apiCategory: "Dessert", description: "A little sweet something", color: "#D7B9F2", icon: "dessert" },
  { name: "Breakfast", apiCategory: "Breakfast", description: "Good mornings start here", color: "#96CDE8", icon: "breakfast" },
  { name: "Quick bites", apiCategory: "Side", description: "Big flavor, little time", color: "#F4B6C3", icon: "quick" },
];

const ICONS = {
  pasta: `<path d="M8 20h32c0 11-6 18-16 18S8 31 8 20Z" /><path d="M13 16c5-5 8 4 13-1s8 4 11-1M11 25h26" />`,
  soup: `<path d="M8 20h32c0 11-6 18-16 18S8 31 8 20Z" /><path d="M13 15c0-3 3-3 3-6M23 15c0-3 3-3 3-6M33 15c0-3 3-3 3-6" />`,
  salad: `<path d="M9 21h30c0 10-6 17-15 17S9 31 9 21Z" /><path d="M16 20c-5-5 1-10 7-4 1-7 9-8 10-1 5-1 7 2 5 6" />`,
  dessert: `<path d="M13 22h22l-3 16H16l-3-16Z" /><path d="M16 22c0-6 4-10 9-10s8 4 8 10M24 12c0-3 2-5 5-5" /><circle cx="29" cy="7" r="2" />`,
  breakfast: `<circle cx="22" cy="24" r="14" /><path d="M36 13v25M40 13v9c0 3-2 5-4 5" /><circle cx="22" cy="24" r="5" />`,
  quick: `<path d="M10 33h28M13 33c1-11 6-17 13-17s11 6 12 17" /><path d="M26 16v-4M22 12h8M17 26h13" />`,
};

let selectedCategory = "Pasta";
let currentMealId = null;
let isLoading = false;

const heroImg = document.getElementById("hero-img");
const mainNav = document.getElementById("main-nav");
const menuButton = document.getElementById("menu-button");
const navCta = document.getElementById("nav-cta");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");
const categoryGrid = document.getElementById("category-grid");
const pickLabel = document.getElementById("pick-label");
const pickImg = document.getElementById("pick-img");
const pickBadge = document.getElementById("pick-badge");
const pickStatus = document.getElementById("pick-status");
const pickTitle = document.getElementById("pick-title");
const pickNote = document.getElementById("pick-note");
const pickMeta = document.getElementById("pick-meta");
const pickIngredients = document.getElementById("pick-ingredients");
const surpriseButton = document.getElementById("surprise-button");

heroImg.src = pastaHero;
pickImg.src = pastaHero;

function createFoodSvg(type) {
  return `
    <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#152E2A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      ${ICONS[type] || ""}
    </svg>
  `;
}

function renderCategories() {
  categoryGrid.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = `category-card ${selectedCategory === cat.name ? "active" : ""}`;
    btn.style.setProperty("--card-color", cat.color);
    btn.innerHTML = `
      <span class="category-icon">${createFoodSvg(cat.icon)}</span>
      <span class="category-name">${cat.name}</span>
      <span class="category-description">${cat.description}</span>
      <span class="card-arrow">↗</span>
    `;
    btn.addEventListener("click", () => chooseCategory(cat));
    categoryGrid.appendChild(btn);
  });
}

function updatePickCard(meal) {
  pickLabel.textContent = `Your ${meal.category.toLowerCase()} pick`;
  pickImg.src = meal.image || pastaHero;
  pickImg.alt = meal.name;
  pickBadge.textContent = meal.category;
  pickStatus.textContent = "Yummigo suggests";
  pickTitle.textContent = meal.name;
  pickNote.textContent = meal.note;

  pickMeta.innerHTML = `
    <span><b>${meal.area || "Classic"}</b> cuisine</span>
    <span><b>${meal.ingredients.length}</b> key ingredients</span>
  `;

  pickIngredients.innerHTML = meal.ingredients
    .map((item) => `<span>${item}</span>`)
    .join("");
}

async function fetchRandomMeal(displayLabel, searchTerm) {
  const term = (searchTerm || displayLabel).trim();
  if (!term || isLoading) return;

  isLoading = true;
  selectedCategory = displayLabel;
  renderCategories();

  pickStatus.textContent = "Cooking up an idea...";
  pickTitle.textContent = "Finding your next meal...";
  surpriseButton.disabled = true;
  surpriseButton.innerHTML = `<span class="dice">◆</span> Shuffling...`;

  try {
    // 1. Search by category first
    let res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(term)}`
    );
    let data = await res.json();

    if (!data.meals) {
      res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(term)}`
      );
      data = await res.json();
    }

    if (data.meals && data.meals.length > 0) {
      const pool =
        data.meals.length > 1
          ? data.meals.filter((m) => m.idMeal !== currentMealId)
          : data.meals;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      currentMealId = pick.idMeal;

      const detailRes = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${pick.idMeal}`
      );
      const detailData = await detailRes.json();
      const fullMeal = detailData.meals?.[0] || pick;

      const ingredients = [];
      for (let i = 1; i <= 20; i++) {
        const ing = fullMeal[`strIngredient${i}`];
        if (ing && ing.trim()) ingredients.push(ing.trim());
        if (ingredients.length === 5) break;
      }

      updatePickCard({
        name: fullMeal.strMeal,
        category: displayLabel,
        image: fullMeal.strMealThumb || pastaHero,
        area: fullMeal.strArea || "International",
        ingredients: ingredients.length ? ingredients : [displayLabel],
        note: `A delicious ${fullMeal.strArea ? fullMeal.strArea + " " : ""}${displayLabel.toLowerCase()} idea picked just for you.`,
      });
    } else {
      updatePickCard({
        name: `No recipes found for "${displayLabel}"`,
        category: displayLabel,
        image: pastaHero,
        area: "—",
        ingredients: ["Try another keyword"],
        note: "Try searching a broader category like Pasta, Chicken, Soup, or Dessert.",
      });
    }
  } catch {
    pickStatus.textContent = "Oops";
    pickTitle.textContent = "Couldn't reach the kitchen right now";
    pickNote.textContent = "Check your connection and try shuffling again.";
  } finally {
    isLoading = false;
    surpriseButton.disabled = false;
    surpriseButton.innerHTML = `<span class="dice">◆</span> Give me another idea`;
  }
}

function chooseCategory(cat, shouldScroll = true) {
  searchInput.value = "";
  searchResults.hidden = true;
  mainNav.classList.remove("nav-open");
  fetchRandomMeal(cat.name, cat.apiCategory);

  if (shouldScroll) {
    setTimeout(() => {
      document.getElementById("pick")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }
}

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim();
  if (!q) {
    searchResults.hidden = true;
    return;
  }

  const matches = CATEGORIES.filter((c) =>
    c.name.toLowerCase().includes(q.toLowerCase())
  );

  searchResults.innerHTML = "";
  if (matches.length) {
    matches.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML = `${cat.name}<span>${cat.description}</span>`;
      btn.addEventListener("click", () => chooseCategory(cat));
      searchResults.appendChild(btn);
    });
  } else {
    const btn = document.createElement("button");
    btn.type = "submit";
    btn.innerHTML = `Search “${q}”<span>Find a random ${q} recipe</span>`;
    searchResults.appendChild(btn);
  }
  searchResults.hidden = false;
});

// Search Form Submit
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = searchInput.value.trim();
  if (!q) return;

  const matched = CATEGORIES.find((c) => c.name.toLowerCase() === q.toLowerCase());
  if (matched) {
    chooseCategory(matched);
  } else {
    searchInput.value = "";
    searchResults.hidden = true;
    fetchRandomMeal(q, q);
    setTimeout(() => {
      document.getElementById("pick")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }
});

surpriseButton.addEventListener("click", () => {
  const matched = CATEGORIES.find((c) => c.name === selectedCategory);
  fetchRandomMeal(selectedCategory, matched ? matched.apiCategory : selectedCategory);
});

menuButton.addEventListener("click", () => {
  mainNav.classList.toggle("nav-open");
});

navCta.addEventListener("click", () => {
  document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" });
});

renderCategories();
fetchRandomMeal("Pasta", "Pasta");