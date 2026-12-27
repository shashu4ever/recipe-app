import React, { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
import { useFavorites } from "../context/FavoritesContext";

export default function SkeletonCard() {
  const { theme } = useFavorites();
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 700,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 700,
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Animated.View style={[styles.image, { backgroundColor: theme.pillBg, opacity }]} />
      <View style={styles.info}>
        <Animated.View style={[styles.lineLong, { backgroundColor: theme.pillBg, opacity }]} />
        <Animated.View style={[styles.lineShort, { backgroundColor: theme.pillBg, opacity }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  image: { width: "100%", height: 145 },
  info: { padding: 11, gap: 8 },
  lineLong: { height: 14, width: "85%", borderRadius: 6 },
  lineShort: { height: 12, width: "45%", borderRadius: 6 },
});