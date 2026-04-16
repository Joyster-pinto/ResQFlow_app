import React from "react";
import { StyleSheet, Text, View } from "react-native";

const tones = {
  LIGHT: "#2ee6a6",
  MODERATE: "#ffbf69",
  HEAVY: "#ff8a3d",
  SEVERE: "#ff6b6b",
};

export function StatusBadge({ label }) {
  const tone = tones[label] || "#9cb4d8";

  return (
    <View style={[styles.badge, { borderColor: tone, backgroundColor: `${tone}22` }]}>
      <Text style={[styles.text, { color: tone }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
});
