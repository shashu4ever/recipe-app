import React, { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFavorites } from "../context/FavoritesContext";
import RecipeCard from "../components/RecipeCard";

export default function FavoritesScreen({ navigation }) {
  const { favorites, clearFavorites, theme } = useFavorites();
  const { width } = useWindowDimensions();
  const numColumns = width >= 1000 ? 4 : width >= 680 ? 3 : 2;
  const [filter, setFilter] = useState("");

  const filtered = favorites.filter((m) =>
    m.strMeal.toLowerCase().includes(filter.trim().toLowerCase())
  );

  if (favorites.length === 0) {
    return (
      <View style={[styles.emptyBox, { backgroundColor: theme.bg }]}>
        <Ionicons name="heart-outline" size={52} color={theme.subtext} />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>No Favorites Yet</Text>
        <Text style={[styles.emptyText, { color: theme.subtext }]}>
          Tap the heart icon on any recipe to save it here for quick access.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.topRow}>
        <View style={[styles.searchRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="search" size={16} color={theme.subtext} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="Filter saved recipes..."
            placeholderTextColor={theme.subtext}
            value={filter}
            onChangeText={setFilter}
          />
        </View>
        <TouchableOpacity style={styles.clearBtn} onPress={clearFavorites}>
          <Ionicons name="trash-outline" size={18} color="#E63946" />
        </TouchableOpacity>
      </View>

      <FlatList
        key={numColumns}
        data={filtered}
        keyExtractor={(item) => item.idMeal}
        numColumns={numColumns}
        contentContainerStyle={{ padding: 6 }}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: theme.subtext, marginTop: 40 }]}>
            No saved recipes match "{filter}".
          </Text>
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
  searchRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    height: 42,
  },
  input: { flex: 1, fontSize: 14 },
  clearBtn: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(230,57,70,0.12)",
  },
  emptyBox: { flex: 1, justifyContent: "center", alignItems: "center", padding: 28 },
  emptyTitle: { fontSize: 18, fontWeight: "700", marginTop: 12 },
  emptyText: { fontSize: 14, textAlign: "center", marginTop: 6 },
});