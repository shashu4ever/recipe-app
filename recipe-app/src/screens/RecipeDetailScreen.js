import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFavorites } from "../context/FavoritesContext";
import CookModeModal from "../components/CookModeModal";

const scaleMeasure = (measure, mult) => {
  if (!measure || mult === 1) return measure;
  return measure.replace(
    /^(\d+)\s+(\d+)\/(\d+)|^(\d+)\/(\d+)|^(\d+(?:\.\d+)?)/,
    (_, w, n1, d1, n2, d2, dec) => {
      const val = w
        ? Number(w) + Number(n1) / Number(d1)
        : n2
        ? Number(n2) / Number(d2)
        : Number(dec);
      const scaled = Math.round(val * mult * 100) / 100;
      return String(scaled);
    }
  );
};

export default function RecipeDetailScreen({ route, navigation }) {
  const initialMeal = route.params?.meal || null;
  const mealId = initialMeal?.idMeal || route.params?.mealId;

  const {
    theme,
    toggleFavorite,
    isFavorite,
    addToRecent,
    notes,
    saveNote,
    ratings,
    saveRating,
    addToGrocery,
  } = useFavorites();

  const [meal, setMeal] = useState(initialMeal);
  const [loading, setLoading] = useState(!initialMeal?.strInstructions);
  const [checkedMap, setCheckedMap] = useState({});
  const [multiplier, setMultiplier] = useState(1);
  const [cookVisible, setCookVisible] = useState(false);
  const [addedBanner, setAddedBanner] = useState(false);
  const [noteText, setNoteText] = useState(notes?.[mealId] || "");

  useEffect(() => {
    setNoteText(notes?.[mealId] || "");
  }, [mealId, notes]);

  useEffect(() => {
    let active = true;

    const loadFullMeal = async () => {
      if (initialMeal?.strInstructions) {
        setMeal(initialMeal);
        addToRecent(initialMeal);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`
        );
        const data = await res.json();
        const fullMeal = data?.meals?.[0] || initialMeal;
        if (active && fullMeal) {
          setMeal(fullMeal);
          addToRecent(fullMeal);
        }
      } catch (err) {
        // Fallback to cached meal object when offline
        if (active && initialMeal) setMeal(initialMeal);
      } finally {
        if (active) setLoading(false);
      }
    };

    if (mealId) loadFullMeal();
    return () => {
      active = false;
    };
  }, [mealId]);

  const saved = meal ? isFavorite(meal.idMeal) : false;

  useEffect(() => {
    if (!meal) return;
    navigation.setOptions({
      title: meal.strMeal,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => toggleFavorite(meal)}
          style={{ paddingHorizontal: 8 }}
        >
          <Ionicons
            name={saved ? "heart" : "heart-outline"}
            size={24}
            color={saved ? "#EF4444" : theme.text}
          />
        </TouchableOpacity>
      ),
    });
  }, [meal, saved, theme, navigation]);

  const ingredients = useMemo(() => {
    if (!meal) return [];
    const list = [];
    for (let i = 1; i <= 20; i++) {
      const name = meal[`strIngredient${i}`]?.trim();
      const measure = meal[`strMeasure${i}`]?.trim() || "";
      if (name) list.push({ key: `${i}-${name}`, name, measure });
    }
    return list;
  }, [meal]);

  const steps = useMemo(() => {
    if (!meal?.strInstructions) return [];
    return meal.strInstructions
      .split(/\r?\n+/)
      .map((s) => s.replace(/^step\s*\d+[:.)-]?\s*/i, "").trim())
      .filter((s) => s.length > 3);
  }, [meal]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  if (!meal) {
    return (
      <View style={[styles.center, { backgroundColor: theme.bg }]}>
        <Text style={{ color: theme.text }}>Recipe not available offline.</Text>
      </View>
    );
  }

  const readyCount = ingredients.filter((i) => checkedMap[i.key]).length;
  const currentRating = ratings?.[meal.idMeal] || 0;

  const handleAddMissingToGrocery = () => {
    const missing = ingredients.filter((i) => !checkedMap[i.key]);
    const target = missing.length > 0 ? missing : ingredients;
    addToGrocery(
      target.map((i) => ({
        name: i.name,
        measure: scaleMeasure(i.measure, multiplier),
        recipeTitle: meal.strMeal,
      }))
    );
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 2500);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.content}
    >
      <Image source={{ uri: meal.strMealThumb }} style={styles.hero} />

      <Text style={[styles.title, { color: theme.text }]}>{meal.strMeal}</Text>

      <View style={styles.tagRow}>
        {!!meal.strCategory && (
          <View style={[styles.tag, { backgroundColor: theme.pillBg }]}>
            <Text style={[styles.tagText, { color: theme.accent }]}>
              {meal.strCategory}
            </Text>
          </View>
        )}
        {!!meal.strArea && (
          <View style={[styles.tag, { backgroundColor: theme.pillBg }]}>
            <Text style={[styles.tagText, { color: theme.text }]}>
              {meal.strArea}
            </Text>
          </View>
        )}
      </View>

      {/* Primary Action Bar: Cook Mode + YouTube */}
      <View style={styles.actionRow}>
        {steps.length > 0 && (
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.accent }]}
            onPress={() => setCookVisible(true)}
          >
            <Ionicons name="flame" size={18} color="#FFF" />
            <Text style={styles.primaryBtnText}>Start Cook Mode</Text>
          </TouchableOpacity>
        )}

        {!!meal.strYoutube && (
          <TouchableOpacity
            style={[
              styles.secondaryBtn,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
            onPress={() => Linking.openURL(meal.strYoutube)}
          >
            <Ionicons name="logo-youtube" size={18} color="#EF4444" />
            <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
              Watch Video
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Ingredients + Serving Scaler + Grocery Export */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Ingredients ({readyCount}/{ingredients.length} ready)
          </Text>
        </View>

        {/* Serving Size Multiplier Pills */}
        <View style={styles.scalerRow}>
          <Text style={[styles.scalerLabel, { color: theme.subtext }]}>
            Servings:
          </Text>
          {[0.5, 1, 2, 3].map((mult) => (
            <TouchableOpacity
              key={mult}
              style={[
                styles.multPill,
                {
                  backgroundColor:
                    multiplier === mult ? theme.accent : theme.pillBg,
                },
              ]}
              onPress={() => setMultiplier(mult)}
            >
              <Text
                style={{
                  color: multiplier === mult ? "#FFF" : theme.text,
                  fontWeight: "700",
                  fontSize: 12,
                }}
              >
                {mult}x
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {ingredients.map((item) => {
          const checked = !!checkedMap[item.key];
          const scaled = scaleMeasure(item.measure, multiplier);
          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.ingRow, { borderBottomColor: theme.border }]}
              onPress={() =>
                setCheckedMap((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
              }
            >
              <Ionicons
                name={checked ? "checkbox" : "square-outline"}
                size={20}
                color={checked ? theme.accent : theme.subtext}
              />
              <Text
                style={[
                  styles.ingName,
                  {
                    color: checked ? theme.subtext : theme.text,
                    textDecorationLine: checked ? "line-through" : "none",
                  },
                ]}
              >
                {item.name}
              </Text>
              <Text style={[styles.ingMeasure, { color: theme.accent }]}>
                {scaled}
              </Text>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={[styles.groceryBtn, { backgroundColor: theme.pillBg }]}
          onPress={handleAddMissingToGrocery}
        >
          <Ionicons
            name={addedBanner ? "checkmark-circle" : "cart-outline"}
            size={18}
            color={theme.accent}
          />
          <Text style={[styles.groceryBtnText, { color: theme.text }]}>
            {addedBanner
              ? "Added to Grocery List!"
              : "Add Unchecked to Grocery List"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Step-by-Step Instructions */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 10 }]}>
          Instructions
        </Text>
        {steps.map((step, idx) => (
          <View key={idx} style={styles.stepRow}>
            <View style={[styles.stepBadge, { backgroundColor: theme.accent }]}>
              <Text style={styles.stepBadgeText}>{idx + 1}</Text>
            </View>
            <Text style={[styles.stepBody, { color: theme.text }]}>{step}</Text>
          </View>
        ))}
      </View>

      {/* Star Rating & Personal Cooking Notes */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Your Rating & Kitchen Notes
        </Text>
        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => saveRating(meal.idMeal, star)}
            >
              <Ionicons
                name={star <= currentRating ? "star" : "star-outline"}
                size={26}
                color="#F59E0B"
              />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={[
            styles.noteInput,
            {
              backgroundColor: theme.bg,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          multiline
          placeholder="Save personal tweaks (e.g., less chili, extra garlic)..."
          placeholderTextColor={theme.subtext}
          value={noteText}
          onChangeText={(txt) => {
            setNoteText(txt);
            saveNote(meal.idMeal, txt);
          }}
        />
      </View>

      <CookModeModal
        visible={cookVisible}
        steps={steps}
        title={meal.strMeal}
        theme={theme}
        onClose={() => setCookVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 820,
    width: "100%",
    alignSelf: "center",
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  hero: { width: "100%", height: 240, borderRadius: 16, marginBottom: 14 },
  title: { fontSize: 24, fontWeight: "800" },
  tagRow: { flexDirection: "row", gap: 8, marginTop: 8, marginBottom: 14 },
  tag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 16 },
  tagText: { fontSize: 12, fontWeight: "700" },
  actionRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  primaryBtnText: { color: "#FFF", fontWeight: "800", fontSize: 14 },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  secondaryBtnText: { fontWeight: "700", fontSize: 14 },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 17, fontWeight: "800" },
  scalerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  scalerLabel: { fontSize: 13, fontWeight: "600" },
  multPill: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 14 },
  ingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  ingName: { flex: 1, fontSize: 14, fontWeight: "600" },
  ingMeasure: { fontSize: 13, fontWeight: "700" },
  groceryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  groceryBtnText: { fontSize: 13, fontWeight: "700" },
  stepRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  stepBadgeText: { color: "#FFF", fontSize: 12, fontWeight: "800" },
  stepBody: { flex: 1, fontSize: 14, lineHeight: 21 },
  starRow: { flexDirection: "row", gap: 8, marginVertical: 10 },
  noteInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 74,
    fontSize: 14,
    textAlignVertical: "top",
  },
});