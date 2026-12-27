const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

async function fetchJson(endpoint) {
  const res = await fetch(`${BASE_URL}${endpoint}`);
  if (!res.ok) throw new Error(`API Error: ${res.status}`);
  return res.json();
}

export async function getCategories() {
  const data = await fetchJson("/categories.php");
  return data.categories || [];
}

export async function getAreas() {
  const data = await fetchJson("/list.php?a=list");
  return (data.meals || []).map((a) => a.strArea);
}

export async function getMealsByCategory(category) {
  const data = await fetchJson(`/filter.php?c=${encodeURIComponent(category)}`);
  return data.meals || [];
}

export async function getMealsByArea(area) {
  const data = await fetchJson(`/filter.php?a=${encodeURIComponent(area)}`);
  return data.meals || [];
}

export async function searchMeals(query) {
  const data = await fetchJson(`/search.php?s=${encodeURIComponent(query)}`);
  return data.meals || [];
}

export async function getMealById(id) {
  const data = await fetchJson(`/lookup.php?i=${id}`);
  return data.meals ? data.meals[0] : null;
}

export async function getRandomMeal() {
  const data = await fetchJson("/random.php");
  return data.meals ? data.meals[0] : null;
}