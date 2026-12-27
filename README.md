# 🍳 Recipe App

A cross-platform **React Native & Expo** recipe discovery app powered by [TheMealDB API](https://www.themealdb.com/), built for mobile and web with local persistence, responsive layouts, and a polished dark/light UI.

🔗 **Live Web Demo:** [https://recipe-app-red-hat6.vercel.app](https://recipe-app-red-hat6.vercel.app)

---

## ✨ Features

- **Live Debounced Search:** Search recipes by name (e.g., *Biryani, Pasta, Curry*) with instant results.
- **Category & Cuisine Filters:** Switch seamlessly between meal categories (Chicken, Dessert, Seafood, etc.) and global cuisines (Indian, Italian, Mexican, etc.).
- **Surprise Me:** Fetch a random recipe with one tap when you can't decide what to cook.
- **Interactive Ingredients Checklist:** Check off ingredients as you prep, with a live readiness counter.
- **Step-by-Step Instructions & Video:** Clean numbered cooking steps plus direct links to YouTube video tutorials.
- **Personal Star Ratings & Cooking Notes:** Rate any recipe (1–5 stars) and save custom tweaks locally using `AsyncStorage`.
- **Favorites & Recently Viewed:** Bookmark favorite recipes and quickly revisit your last 8 viewed meals.
- **Dark & Light Mode:** Persistent theme switcher across all screens.
- **Animated Skeleton Loaders:** Shimmering card placeholders while fetching API data.
- **Responsive Grid:** Adapts automatically between 2, 3, and 4 columns across mobile, tablet, and desktop screens.

---

## 🛠️ Tech Stack

- **Framework:** React Native, Expo (Web + Mobile)
- **Navigation:** React Navigation (Bottom Tabs & Native Stack)
- **State & Persistence:** React Context API, `@react-native-async-storage/async-storage`
- **API:** TheMealDB REST API
- **Icons:** `@expo/vector-icons` (Ionicons)
- **Deployment:** Vercel (Static Web Export via Metro)

---

## 📂 Project Structure

```text
recipe-app/
├── App.js
├── app.json
├── package.json
└── src/
    ├── api/
    │   └── mealApi.js           # TheMealDB API requests
    ├── components/
    │   ├── RecipeCard.js        # Responsive recipe grid card
    │   └── SkeletonCard.js      # Animated loading placeholder
    ├── context/
    │   └── FavoritesContext.js  # Global state (Favorites, Recent, Notes, Theme)
    └── screens/
        ├── HomeScreen.js        # Search, filters, recently viewed, recipe grid
        ├── RecipeDetailScreen.js# Checklist, steps, ratings, notes, YouTube link
        └── FavoritesScreen.js   # Saved recipes manager
