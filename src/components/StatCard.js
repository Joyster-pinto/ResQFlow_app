import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

export function StatCard({ label, value, accent }) {
  return (
    <View style={[styles.card, { borderColor: accent }]}>
      <Text style={styles.value} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.5}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.cardMuted,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    minHeight: 88,
  },
  value: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 6,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
});
