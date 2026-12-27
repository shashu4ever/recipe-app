import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  getAreas,
  getCategories,
  getMealsByArea,
  getMealsByCategory,
  getRandomMeal,
  searchMeals,
} from "../api/mealApi";
import RecipeCard from "../components/RecipeCard";
import SkeletonCard from "../components/SkeletonCard";
import { useFavorites } from "../context/FavoritesContext";

export default function HomeScreen({ navigation }) {
  const { theme, isDark, toggleTheme, recent } = useFavorites();
  const { width } = useWindowDimensions();
  const numColumns = width >= 1000 ? 4 : width >= 680 ? 3 : 2;

  const [filterMode, setFilterMode] = useState("category"); // "category" | "area"
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("Chicken");
  const [meals, setMeals] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [randomLoading, setRandomLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [cats, areaList] = await Promise.all([getCategories(), getAreas()]);
        setCategories(cats.map((c) => c.strCategory));
        setAreas(areaList);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const fetchMeals = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      let data = [];
      if (query.trim()) {
        data = await searchMeals(query.trim());
      } else if (filterMode === "category") {
        data = await getMealsByCategory(selectedFilter);
      } else {
        data = await getMealsByArea(selectedFilter);
      }
      setMeals(data);
    } catch (e) {
      setError("Could not load recipes. Check your internet connection.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [query, filterMode, selectedFilter]);

  // Debounced live search & filter reload
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMeals();
    }, query.trim() ? 400 : 0);
    return () => clearTimeout(timer);
  }, [fetchMeals, query]);

  const handleSurpriseMe = async () => {
    setRandomLoading(true);
    try {
      const randomMeal = await getRandomMeal();
      if (randomMeal) {
        navigation.navigate("RecipeDetail", {
          idMeal: randomMeal.idMeal,
          title: randomMeal.strMeal,
        });
      }
    } catch (e) {
      setError("Failed to fetch a random recipe.");
    } finally {
      setRandomLoading(false);
    }
  };

  const switchMode = (mode) => {
    setQuery("");
    setFilterMode(mode);
    setSelectedFilter(mode === "category" ? categories[0] || "Chicken" : areas[0] || "Indian");
  };

  const activeList = filterMode === "category" ? categories : areas;

  const renderHeader = () => (
    <View>
      {/* Top Action Row */}
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.greeting, { color: theme.text }]}>Discover Recipes</Text>
          <Text style={[styles.subtitle, { color: theme.subtext }]}>
            Search, filter by category or cuisine
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.surpriseBtn, { backgroundColor: theme.accent }]}
          onPress={handleSurpriseMe}
          disabled={randomLoading}
        >
          {randomLoading ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <>
              <Ionicons name="shuffle" size={16} color="#FFF" />
              <Text style={styles.surpriseText}>Surprise Me</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.themeBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={toggleTheme}
        >
          <Ionicons name={isDark ? "sunny" : "moon"} size={18} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Ionicons name="search" size={18} color={theme.subtext} style={{ marginRight: 8 }} />
        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder="Search recipes (e.g., Biryani, Pasta, Curry)..."
          placeholderTextColor={theme.subtext}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Ionicons name="close-circle" size={18} color={theme.subtext} />
          </TouchableOpacity>
        )}
      </View>

      {/* Mode Switcher: Categories vs Cuisines */}
      <View style={styles.modeRow}>
        {["category", "area"].map((mode) => {
          const active = filterMode === mode;
          return (
            <TouchableOpacity
              key={mode}
              style={[
                styles.modeBtn,
                { backgroundColor: active ? theme.accent : theme.pillBg },
              ]}
              onPress={() => switchMode(mode)}
            >
              <Ionicons
                name={mode === "category" ? "grid-outline" : "globe-outline"}
                size={14}
                color={active ? "#FFF" : theme.text}
              />
              <Text style={[styles.modeText, { color: active ? "#FFF" : theme.text }]}>
                {mode === "category" ? "Categories" : "Cuisines"}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillList}
      >
        {activeList.map((item) => {
          const active = item === selectedFilter && !query.trim();
          return (
            <TouchableOpacity
              key={item}
              style={[
                styles.pill,
                { backgroundColor: active ? theme.accent : theme.pillBg },
              ]}
              onPress={() => {
                setQuery("");
                setSelectedFilter(item);
              }}
            >
              <Text style={[styles.pillText, { color: active ? "#FFF" : theme.text }]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Recently Viewed Strip */}
      {recent.length > 0 && !query.trim() && (
        <View style={{ marginBottom: 8 }}>
          <Text style={[styles.sectionLabel, { color: theme.text }]}>Recently Viewed</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12 }}
          >
            {recent.map((item) => (
              <TouchableOpacity
                key={item.idMeal}
                style={[styles.recentChip, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() =>
                  navigation.navigate("RecipeDetail", {
                    idMeal: item.idMeal,
                    title: item.strMeal,
                  })
                }
              >
                <Image source={{ uri: item.strMealThumb }} style={styles.recentImg} />
                <Text style={[styles.recentText, { color: theme.text }]} numberOfLines={1}>
                  {item.strMeal}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Results Header */}
      <Text style={[styles.sectionLabel, { color: theme.text }]}>
        {query.trim()
          ? `Results for "${query.trim()}" (${meals.length})`
          : `${selectedFilter} Recipes (${meals.length})`}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {error ? (
        <View style={styles.centerBox}>
          <Ionicons name="cloud-offline-outline" size={44} color={theme.subtext} />
          <Text style={[styles.empty, { color: theme.text }]}>{error}</Text>
          <TouchableOpacity
            style={[styles.retryBtn, { backgroundColor: theme.accent }]}
            onPress={fetchMeals}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          key={numColumns}
          data={loading ? [] : meals}
          keyExtractor={(item) => item.idMeal}
          numColumns={numColumns}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={{ paddingBottom: 24, paddingHorizontal: 6 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchMeals();
              }}
              tintColor={theme.accent}
            />
          }
          ListEmptyComponent={
            loading ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 2 }}>
                {Array.from({ length: numColumns * 2 }).map((_, i) => (
                  <View key={i} style={{ width: `${100 / numColumns}%` }}>
                    <SkeletonCard />
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.centerBox}>
                <Ionicons name="restaurant-outline" size={40} color={theme.subtext} />
                <Text style={[styles.empty, { color: theme.subtext }]}>
                  No recipes found. Try another keyword or cuisine.
                </Text>
              </View>
            )
          }
          renderItem={({ item }) => (
            <RecipeCard
              meal={item}
              onPress={() =>
                navigation.navigate("RecipeDetail", {
                  idMeal: item.idMeal,
                  title: item.strMeal,
                })
              }
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 8,
  },
  greeting: { fontSize: 20, fontWeight: "800" },
  subtitle: { fontSize: 12, marginTop: 2 },
  surpriseBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  surpriseText: { color: "#FFF", fontSize: 12, fontWeight: "700" },
  themeBtn: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 12,
    marginVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    height: 44,
  },
  input: { flex: 1, fontSize: 14 },
  modeRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 8,
  },
  modeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  modeText: { fontSize: 12, fontWeight: "700" },
  pillList: { paddingHorizontal: 12, paddingBottom: 10 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
  },
  pillText: { fontSize: 13, fontWeight: "600" },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    paddingHorizontal: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  recentChip: {
    flexDirection: "row",
    alignItems: "center",
    padding: 6,
    paddingRight: 12,
    borderRadius: 24,
    borderWidth: 1,
    marginRight: 8,
    maxWidth: 180,
  },
  recentImg: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
  recentText: { fontSize: 12, fontWeight: "600", flexShrink: 1 },
  centerBox: { alignItems: "center", justifyContent: "center", marginTop: 48, padding: 20 },
  empty: { textAlign: "center", marginTop: 12, fontSize: 14 },
  retryBtn: { marginTop: 14, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: "#FFF", fontWeight: "700" },
});