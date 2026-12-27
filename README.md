# 🍳 Recipe App

A cross-platform **React Native & Expo** recipe discovery app powered by [TheMealDB API](https://www.themealdb.com/), built for mobile and web with local persistence, responsive layouts, and a dark/light theme.

🔗 **Live Demo:** [https://recipe-app-red-hat6.vercel.app](https://shashank-kitchen-99.vercel.app/)

---

## ✨ Features

- **Live Debounced Search:** Search recipes by name (e.g., *Biryani, Pasta, Curry*) with instant results.
- **Category & Cuisine Filters:** Switch between meal categories (Chicken, Dessert, Seafood, etc.) and global cuisines (Indian, Italian, Mexican, etc.).
- **Surprise Me:** Fetch a random recipe with one tap.
- **Interactive Ingredients Checklist:** Check off ingredients as you prep with a live readiness counter.
- **Step-by-Step Instructions & Video:** Numbered cooking steps plus direct links to YouTube tutorials.
- **Star Ratings & Cooking Notes:** Rate recipes (1–5 stars) and save personal cooking notes locally via `AsyncStorage`.
- **Favorites & Recently Viewed:** Bookmark favorite meals and revisit your last 8 viewed recipes.
- **Dark & Light Mode:** Persistent theme switcher across all screens.
- **Animated Skeleton Loaders:** Shimmering placeholders while fetching API data.
- **Responsive Grid:** Automatically adapts between 2, 3, and 4 columns across mobile, tablet, and desktop.

---

## 🛠️ Tech Stack

- **Framework:** React Native, Expo (Web + Mobile)
- **Navigation:** React Navigation (Bottom Tabs & Native Stack)
- **State & Storage:** React Context API, `@react-native-async-storage/async-storage`
- **API:** TheMealDB REST API
- **Icons:** `@expo/vector-icons` (Ionicons)
- **Deployment:** Vercel (Static Web Export)

---

## 📂 Project Structure

```text
recipe-app/
├── App.js
├── app.json
├── package.json
└── src/
    ├── api/
    │   └── mealApi.js            # TheMealDB API requests
    ├── components/
    │   ├── RecipeCard.js         # Responsive recipe card
    │   └── SkeletonCard.js       # Animated loading placeholder
    ├── context/
    │   └── FavoritesContext.js   # Global state (Favorites, Recent, Notes, Theme)
    └── screens/
        ├── HomeScreen.js         # Search, filters, recently viewed, recipe grid
        ├── RecipeDetailScreen.js # Checklist, steps, ratings, notes, YouTube link
        └── FavoritesScreen.js    # Saved recipes manager
```

---

## 🚀 Run Locally

```bash
git clone https://github.com/shashu4ever/recipe-app.git
cd recipe-app/recipe-app
npm install
npx expo start --web
```

To run on a phone, run `npx expo start` and scan the QR code with **Expo Go**.

---

## 📦 Build for Web

```bash
npx expo export --platform web
```

Outputs a static production bundle to the `dist/` directory, ready for Vercel or Netlify.

---

## 👤 Author

**Shashankgowda G K**  
GitHub: [@shashu4ever](https://github.com/shashu4ever)
