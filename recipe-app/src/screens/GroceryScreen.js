import React, { useState } from "react";
import {
  FlatList,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFavorites } from "../context/FavoritesContext";

export default function GroceryScreen() {
  const {
    theme,
    groceryList = [],
    addToGrocery,
    toggleGroceryItem,
    clearCheckedGrocery,
  } = useFavorites();
  const [customItem, setCustomItem] = useState("");

  const handleAddCustom = () => {
    if (!customItem.trim()) return;
    addToGrocery([{ name: customItem.trim(), measure: "", recipeTitle: "Custom" }]);
    setCustomItem("");
  };

  const handleShareList = async () => {
    if (groceryList.length === 0) return;
    const text = groceryList
      .map((i) => `${i.checked ? "✅" : "⬜"} ${i.measure ? `${i.measure} ` : ""}${i.name}`)
      .join("\n");
    await Share.share({ message: `🛒 Grocery List:\n\n${text}` });
  };

  const checkedCount = groceryList.filter((i) => i.checked).length;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.text }]}>
          Grocery List ({groceryList.length})
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {checkedCount > 0 && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: theme.pillBg }]}
              onPress={clearCheckedGrocery}
            >
              <Text style={[styles.actionText, { color: theme.text }]}>
                Clear Done ({checkedCount})
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.accent }]}
            onPress={handleShareList}
          >
            <Ionicons name="share-outline" size={16} color="#FFF" />
            <Text style={[styles.actionText, { color: "#FFF" }]}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.inputRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <TextInput
          style={[styles.input, { color: theme.text }]}
          placeholder="Add item (e.g., 500g Paneer, Garlic)..."
          placeholderTextColor={theme.subtext}
          value={customItem}
          onChangeText={setCustomItem}
          onSubmitEditing={handleAddCustom}
        />
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: theme.accent }]}
          onPress={handleAddCustom}
        >
          <Ionicons name="add" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={groceryList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 24 }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="cart-outline" size={44} color={theme.subtext} />
            <Text style={[styles.emptyText, { color: theme.subtext }]}>
              Your grocery list is empty. Add missing ingredients from any recipe!
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.row, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => toggleGroceryItem(item.id)}
          >
            <Ionicons
              name={item.checked ? "checkbox" : "square-outline"}
              size={22}
              color={item.checked ? theme.accent : theme.subtext}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text
                style={[
                  styles.itemName,
                  {
                    color: item.checked ? theme.subtext : theme.text,
                    textDecorationLine: item.checked ? "line-through" : "none",
                  },
                ]}
              >
                {item.measure ? `${item.measure} ` : ""}
                {item.name}
              </Text>
              {!!item.recipeTitle && (
                <Text style={[styles.recipeTag, { color: theme.subtext }]}>
                  For: {item.recipeTitle}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  title: { fontSize: 20, fontWeight: "800" },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  actionText: { fontSize: 12, fontWeight: "700" },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 14,
    marginBottom: 12,
    paddingLeft: 12,
    paddingRight: 6,
    borderRadius: 12,
    borderWidth: 1,
    height: 46,
  },
  input: { flex: 1, fontSize: 14 },
  addBtn: { padding: 8, borderRadius: 9 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  itemName: { fontSize: 15, fontWeight: "600" },
  recipeTag: { fontSize: 11, marginTop: 2 },
  emptyBox: { alignItems: "center", marginTop: 60, paddingHorizontal: 24 },
  emptyText: { textAlign: "center", marginTop: 12, fontSize: 14 },
});