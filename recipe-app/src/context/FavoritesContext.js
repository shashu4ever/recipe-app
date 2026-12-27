import React from "react";
import { StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { FavoritesProvider, useFavorites } from "./src/context/FavoritesContext";

import HomeScreen from "./src/screens/HomeScreen";
import FavoritesScreen from "./src/screens/FavoritesScreen";
import GroceryScreen from "./src/screens/GroceryScreen";
import AiChefScreen from "./src/screens/AiChefScreen";
import RecipeDetailScreen from "./src/screens/RecipeDetailScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const { theme, groceryList = [] } = useFavorites();
  const uncheckedCount = groceryList.filter((item) => !item.checked).length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: theme.card },
        headerTintColor: theme.text,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
        },
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.subtext,
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Discover: focused ? "restaurant" : "restaurant-outline",
            Favorites: focused ? "heart" : "heart-outline",
            Grocery: focused ? "cart" : "cart-outline",
            "AI Chef": focused ? "sparkles" : "sparkles-outline",
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Discover" component={HomeScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen
        name="Grocery"
        component={GroceryScreen}
        options={{
          tabBarBadge: uncheckedCount > 0 ? uncheckedCount : undefined,
        }}
      />
      <Tab.Screen name="AI Chef" component={AiChefScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { theme } = useFavorites();

  return (
    <NavigationContainer>
      <StatusBar barStyle={theme.isDark ? "light-content" : "dark-content"} />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.card },
          headerTintColor: theme.text,
          contentStyle: { backgroundColor: theme.bg },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="RecipeDetail"
          component={RecipeDetailScreen}
          options={{ title: "Recipe Details" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <FavoritesProvider>
      <RootNavigator />
    </FavoritesProvider>
  );
}