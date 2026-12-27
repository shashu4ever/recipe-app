import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getMealById } from "../api/mealApi";
import { useFavorites } from "../context/FavoritesContext";

export default function RecipeDetailScreen({ route }) {
  const { idMeal } = route.params;
  const { isFavorite, toggleFavorite, addRecent, getRecipeMeta, saveRecipeMeta, theme } =
    useFavorites();

  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checked, setChecked] = useState({});

  const existingMeta = getRecipeMeta(idMeal);
  const [rating, setRating] = useState(existingMeta.rating || 0);
  const [note, setNote] = useState(existingMeta.note || "");
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await getMealById(idMeal);
        setMeal(data);
        if (data) addRecent(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [idMeal]);

  const handleStarPress = (star) => {
    setRating(star);
    saveRecipeMeta(idMeal, star, note);
  };

  const handleSaveNote = () => {
    saveRecipeMeta(idMeal, rating, note.trim());
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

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
        <Text style={{ color: theme.text }}>Recipe not found.</Text>
      </View>
    );
  }

  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      ingredients.push({
        key: `${i}`,
        label: `${measure ? measure.trim() + " " : ""}${ing.trim()}`,
      });
    }
  }

  const steps = (meal.strInstructions || "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const tags = meal.strTags ? meal.strTags.split(",").map((t) => t.trim()).filter(Boolean) : [];
  const fav = isFavorite(meal.idMeal);
  const checkedCount = Object.values(checked).filter(Boolean).length;

  const toggleIngredient = (key) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleShare = async () => {
    const message = `Check out this recipe: ${meal.strMeal}\nCategory: ${meal.strCategory} (${meal.strArea})${
      meal.strYoutube ? `\nVideo: ${meal.strYoutube}` : ""
    }`;
    try {
      if (Platform.OS === "web" && typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        alert("Recipe copied to clipboard!");
      } else {
        await Share.share({ message });
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.bg }]}>
      <Image source={{ uri: meal.strMealThumb }} style={styles.image} />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: theme.text }]}>{meal.strMeal}</Text>
          <View style={styles.iconActions}>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={handleShare}
            >
              <Ionicons name="share-social-outline" size={20} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => toggleFavorite(meal)}
            >
              <Ionicons
                name={fav ? "heart" : "heart-outline"}
                size={22}
                color={fav ? "#E63946" : theme.text}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Meta Badges */}
        <View style={styles.metaRow}>
          <View style={[styles.chip, { backgroundColor: theme.accent }]}>
            <Text style={styles.chipText}>{meal.strCategory}</Text>
          </View>
          <View style={[styles.chip, { backgroundColor: theme.pillBg }]}>
            <Text style={[styles.chipTextDark, { color: theme.text }]}>{meal.strArea}</Text>
          </View>
          {tags.slice(0, 3).map((tag) => (
            <View key={tag} style={[styles.chip, { backgroundColor: theme.pillBg }]}>
              <Text style={[styles.chipTextDark, { color: theme.subtext }]}>#{tag}</Text>
            </View>
          ))}
        </View>

        {/* YouTube Video Button */}
        {meal.strYoutube ? (
          <TouchableOpacity style={styles.ytBtn} onPress={() => Linking.openURL(meal.strYoutube)}>
            <Ionicons name="logo-youtube" size={20} color="#FFF" />
            <Text style={styles.ytText}>Watch Video Tutorial</Text>
          </TouchableOpacity>
        ) : null}

        {/* Interactive Ingredients Checklist */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Ingredients</Text>
          <Text style={[styles.counter, { color: theme.subtext }]}>
            {checkedCount}/{ingredients.length} ready
          </Text>
        </View>

        <View style={[styles.box, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {ingredients.map((item) => {
            const done = !!checked[item.key];
            return (
              <TouchableOpacity
                key={item.key}
                style={styles.checkRow}
                onPress={() => toggleIngredient(item.key)}
              >
                <Ionicons
                  name={done ? "checkbox" : "square-outline"}
                  size={20}
                  color={done ? theme.accent : theme.subtext}
                />
                <Text
                  style={[
                    styles.ingredientText,
                    { color: done ? theme.subtext : theme.text },
                    done && styles.strike,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Step-by-Step Instructions */}
        <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 18 }]}>
          Cooking Steps
        </Text>
        {steps.map((step, idx) => (
          <View
            key={idx}
            style={[styles.stepCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={[styles.stepNum, { backgroundColor: theme.accent }]}>
              <Text style={styles.stepNumText}>{idx + 1}</Text>
            </View>
            <Text style={[styles.stepText, { color: theme.text }]}>{step}</Text>
          </View>
        ))}

        {/* Personal Rating & Cooking Notes */}
        <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 18 }]}>
          My Rating & Cooking Notes
        </Text>
        <View style={[styles.box, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => handleStarPress(star)}>
                <Ionicons
                  name={star <= rating ? "star" : "star-outline"}
                  size={28}
                  color={star <= rating ? "#F59E0B" : theme.subtext}
                />
              </TouchableOpacity>
            ))}
            {rating > 0 && (
              <Text style={[styles.ratingLabel, { color: theme.subtext }]}>{rating}/5</Text>
            )}
          </View>

          <TextInput
            style={[
              styles.noteInput,
              { backgroundColor: theme.bg, color: theme.text, borderColor: theme.border },
            ]}
            placeholder="Add personal tweaks (e.g., use less salt, cook 5 min longer)..."
            placeholderTextColor={theme.subtext}
            multiline
            numberOfLines={3}
            value={note}
            onChangeText={setNote}
          />

          <View style={styles.noteFooter}>
            {savedMsg ? (
              <Text style={styles.savedText}>Saved!</Text>
            ) : (
              <View />
            )}
            <TouchableOpacity
              style={[styles.saveNoteBtn, { backgroundColor: theme.accent }]}
              onPress={handleSaveNote}
            >
              <Text style={styles.saveNoteText}>Save Note</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  image: { width: "100%", height: 270, backgroundColor: "#DDD" },
  content: { padding: 16, paddingBottom: 36, maxWidth: 820, width: "100%", alignSelf: "center" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  title: { fontSize: 22, fontWeight: "800", flex: 1 },
  iconActions: { flexDirection: "row", gap: 8 },
  iconBtn: { padding: 9, borderRadius: 12, borderWidth: 1 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10, marginBottom: 14 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  chipText: { color: "#FFF", fontSize: 12, fontWeight: "700" },
  chipTextDark: { fontSize: 12, fontWeight: "600" },
  ytBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#E62117",
    paddingVertical: 11,
    borderRadius: 12,
    marginBottom: 18,
  },
  ytText: { color: "#FFF", fontWeight: "700", fontSize: 14 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "800", marginBottom: 8 },
  counter: { fontSize: 13, fontWeight: "600" },
  box: { borderRadius: 14, borderWidth: 1, padding: 12 },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  ingredientText: { fontSize: 15, flex: 1 },
  strike: { textDecorationLine: "line-through" },
  stepCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  stepNumText: { color: "#FFF", fontWeight: "700", fontSize: 12 },
  stepText: { flex: 1, fontSize: 14, lineHeight: 22 },
  starRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 },
  ratingLabel: { fontSize: 14, fontWeight: "700", marginLeft: 6 },
  noteInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    minHeight: 74,
    textAlignVertical: "top",
    fontSize: 14,
  },
  noteFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  savedText: { color: "#10B981", fontWeight: "700", fontSize: 13 },
  saveNoteBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  saveNoteText: { color: "#FFF", fontWeight: "700", fontSize: 13 },
});