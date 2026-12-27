import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFavorites } from "../context/FavoritesContext";

const API_BASE =
  typeof window !== "undefined" && window.location?.origin?.includes("vercel.app")
    ? ""
    : "https://YOUR-VERCEL-URL.vercel.app";

export default function AiChefScreen() {
  const { theme, addToGrocery } = useFavorites();
  const [ingredients, setIngredients] = useState("");
  const [diet, setDiet] = useState("Any");
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState("");

  const generateRecipe = async () => {
    if (!ingredients.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/chef`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients, diet }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setRecipe(data);
    } catch (e) {
      setError(e.message || "Could not reach AI Chef.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.bg }]}
      contentContainerStyle={{ padding: 16 }}
    >
      <Text style={[styles.title, { color: theme.text }]}>AI Sous-Chef</Text>
      <Text style={[styles.sub, { color: theme.subtext }]}>
        Enter ingredients in your fridge to generate a custom recipe
      </Text>

      <TextInput
        style={[
          styles.input,
          { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
        ]}
        placeholder="e.g., paneer, tomato, onion, curd, rice"
        placeholderTextColor={theme.subtext}
        value={ingredients}
        onChangeText={setIngredients}
      />

      <View style={styles.dietRow}>
        {["Any", "Vegetarian", "High-Protein", "Under 20 Mins"].map((item) => (
          <TouchableOpacity
            key={item}
            style={[styles.pill, { backgroundColor: diet === item ? theme.accent : theme.pillBg }]}
            onPress={() => setDiet(item)}
          >
            <Text
              style={{
                color: diet === item ? "#FFF" : theme.text,
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.genBtn, { backgroundColor: theme.accent }]}
        onPress={generateRecipe}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <>
            <Ionicons name="sparkles" size={18} color="#FFF" />
            <Text style={styles.genText}>Generate Recipe</Text>
          </>
        )}
      </TouchableOpacity>

      {!!error && <Text style={{ color: "#ef4444", marginTop: 12 }}>{error}</Text>}

      {recipe && (
        <View
          style={[
            styles.resultCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.recipeTitle, { color: theme.text }]}>{recipe.title}</Text>
          <Text style={[styles.meta, { color: theme.accent }]}>
            ⏱ {recipe.time} • 🔥 {recipe.macros}
          </Text>

          <View style={styles.secHeader}>
            <Text style={[styles.secTitle, { color: theme.text }]}>Ingredients</Text>
            <TouchableOpacity
              onPress={() =>
                addToGrocery(
                  (recipe.ingredients || []).map((i) => ({
                    ...i,
                    recipeTitle: recipe.title,
                  }))
                )
              }
            >
              <Text style={{ color: theme.accent, fontWeight: "700", fontSize: 12 }}>
                + Add All to Grocery
              </Text>
            </TouchableOpacity>
          </View>

          {(recipe.ingredients || []).map((ing, idx) => (
            <Text key={idx} style={[styles.line, { color: theme.text }]}>
              • {ing.measure} {ing.name}
            </Text>
          ))}

          <Text style={[styles.secTitle, { color: theme.text, marginTop: 14 }]}>Steps</Text>
          {(recipe.steps || []).map((step, idx) => (
            <Text key={idx} style={[styles.line, { color: theme.text }]}>
              {idx + 1}. {step}
            </Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 22, fontWeight: "800" },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 14 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 14 },
  dietRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 12 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 18 },
  genBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  genText: { color: "#FFF", fontWeight: "800", fontSize: 15 },
  resultCard: { marginTop: 18, padding: 16, borderRadius: 16, borderWidth: 1 },
  recipeTitle: { fontSize: 18, fontWeight: "800" },
  meta: { fontSize: 12, fontWeight: "700", marginTop: 4, marginBottom: 12 },
  secHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  secTitle: { fontSize: 15, fontWeight: "800", marginBottom: 6 },
  line: { fontSize: 14, lineHeight: 21, marginBottom: 4 },
});