import React from "react";
import SkeletonCard from "../components/SkeletonCard";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFavorites } from "../context/FavoritesContext";

export default function RecipeCard({ meal, onPress }) {
  const { isFavorite, toggleFavorite, theme } = useFavorites();
  const fav = isFavorite(meal.idMeal);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.imgWrap}>
        <Image source={{ uri: meal.strMealThumb }} style={styles.image} />
        <TouchableOpacity
          style={styles.favBtn}
          onPress={() => toggleFavorite(meal)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={fav ? "heart" : "heart-outline"}
            size={20}
            color={fav ? "#E63946" : "#222"}
          />
        </TouchableOpacity>
        {meal.strArea ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{meal.strArea}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {meal.strMeal}
        </Text>
        <View style={styles.footerRow}>
          <Text style={[styles.cta, { color: theme.accent }]}>View Recipe</Text>
          <Ionicons name="arrow-forward" size={14} color={theme.accent} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  imgWrap: { position: "relative" },
  image: { width: "100%", height: 145, backgroundColor: "#DDD" },
  favBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 18,
    padding: 6,
  },
  badge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: { color: "#FFF", fontSize: 11, fontWeight: "600" },
  info: { padding: 11, justifyContent: "space-between", flex: 1 },
  title: { fontSize: 14, fontWeight: "700", lineHeight: 19, marginBottom: 6 },
  footerRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  cta: { fontSize: 12, fontWeight: "600" },
});