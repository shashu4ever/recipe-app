import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FavoritesContext = createContext();

const lightTheme = {
  isDark: false,
  bg: "#F8FAFC",
  card: "#FFFFFF",
  text: "#0F172A",
  subtext: "#64748B",
  accent: "#EA580C",
  pillBg: "#F1F5F9",
  border: "#E2E8F0",
};

const darkTheme = {
  isDark: true,
  bg: "#0B1120",
  card: "#1E293B",
  text: "#F8FAFC",
  subtext: "#94A3B8",
  accent: "#F97316",
  pillBg: "#334155",
  border: "#334155",
};

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [recent, setRecent] = useState([]);
  const [notes, setNotes] = useState({});
  const [ratings, setRatings] = useState({});
  const [isDark, setIsDark] = useState(false);
  const [groceryList, setGroceryList] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [
          savedFavs,
          savedRecent,
          savedNotes,
          savedRatings,
          savedTheme,
          savedGrocery,
        ] = await Promise.all([
          AsyncStorage.getItem("@favorites"),
          AsyncStorage.getItem("@recent_meals"),
          AsyncStorage.getItem("@recipe_notes"),
          AsyncStorage.getItem("@recipe_ratings"),
          AsyncStorage.getItem("@theme_dark"),
          AsyncStorage.getItem("@grocery_list"),
        ]);

        if (savedFavs) setFavorites(JSON.parse(savedFavs));
        if (savedRecent) setRecent(JSON.parse(savedRecent));
        if (savedNotes) setNotes(JSON.parse(savedNotes));
        if (savedRatings) setRatings(JSON.parse(savedRatings));
        if (savedTheme !== null) setIsDark(JSON.parse(savedTheme));
        if (savedGrocery) setGroceryList(JSON.parse(savedGrocery));
      } catch (e) {
        console.error("Failed to load storage:", e);
      }
    })();
  }, []);

  const toggleFavorite = async (meal) => {
    if (!meal?.idMeal) return;
    const exists = favorites.some((item) => item.idMeal === meal.idMeal);
    const updated = exists
      ? favorites.filter((item) => item.idMeal !== meal.idMeal)
      : [meal, ...favorites];
    setFavorites(updated);
    await AsyncStorage.setItem("@favorites", JSON.stringify(updated));
  };

  const isFavorite = (idMeal) =>
    favorites.some((item) => item.idMeal === idMeal);

  const addToRecent = async (meal) => {
    if (!meal?.idMeal) return;
    const filtered = recent.filter((item) => item.idMeal !== meal.idMeal);
    const updated = [meal, ...filtered].slice(0, 8);
    setRecent(updated);
    await AsyncStorage.setItem("@recent_meals", JSON.stringify(updated));
  };

  const saveNote = async (idMeal, text) => {
    const updated = { ...notes, [idMeal]: text };
    setNotes(updated);
    await AsyncStorage.setItem("@recipe_notes", JSON.stringify(updated));
  };

  const saveRating = async (idMeal, stars) => {
    const updated = { ...ratings, [idMeal]: stars };
    setRatings(updated);
    await AsyncStorage.setItem("@recipe_ratings", JSON.stringify(updated));
  };

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    await AsyncStorage.setItem("@theme_dark", JSON.stringify(next));
  };

  const saveGrocery = async (updated) => {
    setGroceryList(updated);
    await AsyncStorage.setItem("@grocery_list", JSON.stringify(updated));
  };

  const addToGrocery = (items) => {
    const existingNames = new Set(
      groceryList.map((i) => i.name.toLowerCase())
    );
    const fresh = items
      .filter(
        (item) => item.name && !existingNames.has(item.name.toLowerCase())
      )
      .map((item) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: item.name.trim(),
        measure: item.measure?.trim() || "",
        recipeTitle: item.recipeTitle || "",
        checked: false,
      }));
    if (fresh.length > 0) saveGrocery([...fresh, ...groceryList]);
  };

  const toggleGroceryItem = (id) => {
    saveGrocery(
      groceryList.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const removeGroceryItem = (id) => {
    saveGrocery(groceryList.filter((item) => item.id !== id));
  };

  const clearCheckedGrocery = () => {
    saveGrocery(groceryList.filter((item) => !item.checked));
  };

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite,
        recent,
        recentMeals: recent,
        addToRecent,
        addRecent: addToRecent,
        notes,
        saveNote,
        ratings,
        saveRating,
        isDark,
        darkMode: isDark,
        toggleTheme,
        theme,
        groceryList,
        addToGrocery,
        toggleGroceryItem,
        removeGroceryItem,
        clearCheckedGrocery,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);
export default FavoritesContext;