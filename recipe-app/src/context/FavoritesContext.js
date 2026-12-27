import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FAV_KEY = "@recipe_app_favorites";
const RECENT_KEY = "@recipe_app_recent";
const THEME_KEY = "@recipe_app_theme";
const NOTES_KEY = "@recipe_app_notes";

const FavoritesContext = createContext();

export const LIGHT_THEME = {
  dark: false,
  bg: "#F6F7FB",
  card: "#FFFFFF",
  text: "#1A1D26",
  subtext: "#6B7280",
  border: "#E5E7EB",
  accent: "#FF6B35",
  pillBg: "#EAECEF",
};

export const DARK_THEME = {
  dark: true,
  bg: "#12141A",
  card: "#1E212B",
  text: "#F3F4F6",
  subtext: "#9CA3AF",
  border: "#2E3342",
  accent: "#FF7F50",
  pillBg: "#2A2E3B",
};

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [recent, setRecent] = useState([]);
  const [notes, setNotes] = useState({});
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [storedFav, storedRec, storedTheme, storedNotes] = await Promise.all([
          AsyncStorage.getItem(FAV_KEY),
          AsyncStorage.getItem(RECENT_KEY),
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(NOTES_KEY),
        ]);
        if (storedFav) setFavorites(JSON.parse(storedFav));
        if (storedRec) setRecent(JSON.parse(storedRec));
        if (storedTheme) setIsDark(storedTheme === "dark");
        if (storedNotes) setNotes(JSON.parse(storedNotes));
      } catch (e) {
        console.error("Storage load error:", e);
      }
    })();
  }, []);

  const isFavorite = (idMeal) => favorites.some((item) => item.idMeal === idMeal);

  const toggleFavorite = async (meal) => {
    const exists = isFavorite(meal.idMeal);
    const updated = exists
      ? favorites.filter((item) => item.idMeal !== meal.idMeal)
      : [
          {
            idMeal: meal.idMeal,
            strMeal: meal.strMeal,
            strMealThumb: meal.strMealThumb,
            strCategory: meal.strCategory || "",
            strArea: meal.strArea || "",
          },
          ...favorites,
        ];
    setFavorites(updated);
    try {
      await AsyncStorage.setItem(FAV_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save favorites:", e);
    }
  };

  const clearFavorites = async () => {
    setFavorites([]);
    try {
      await AsyncStorage.removeItem(FAV_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  const addRecent = async (meal) => {
    if (!meal?.idMeal) return;
    const compact = {
      idMeal: meal.idMeal,
      strMeal: meal.strMeal,
      strMealThumb: meal.strMealThumb,
    };
    const updated = [compact, ...recent.filter((r) => r.idMeal !== meal.idMeal)].slice(0, 8);
    setRecent(updated);
    try {
      await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const getRecipeMeta = (idMeal) => notes[idMeal] || { rating: 0, note: "" };

  const saveRecipeMeta = async (idMeal, rating, note) => {
    const updated = { ...notes, [idMeal]: { rating, note } };
    setNotes(updated);
    try {
      await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save notes:", e);
    }
  };

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    try {
      await AsyncStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch (e) {
      console.error(e);
    }
  };

  const theme = isDark ? DARK_THEME : LIGHT_THEME;

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        recent,
        isFavorite,
        toggleFavorite,
        clearFavorites,
        addRecent,
        getRecipeMeta,
        saveRecipeMeta,
        isDark,
        toggleTheme,
        theme,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);