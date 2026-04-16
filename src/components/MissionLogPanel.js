import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

export function MissionLogPanel({ logs, title = "Mission Logs" }) {
  const entries = logs?.length ? logs : [{ id: "empty", at: "--:--", label: "No mission logs yet." }];

  return (
    <View style={styles.panel}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {entries.map((entry) => (
        <View key={entry.id} style={styles.row}>
          <Text style={styles.time}>{entry.at}</Text>
          <View style={styles.copyWrap}>
            <View style={styles.dot} />
            <Text style={styles.label}>{entry.label}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.cardMuted,
    borderRadius: 24,
    padding: 18,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 14,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
    alignItems: "flex-start",
  },
  time: {
    color: "#8fe3ff",
    fontWeight: "700",
    width: 52,
    fontSize: 12,
    paddingTop: 2,
  },
  copyWrap: {
    flex: 1,
    flexDirection: "row",
    gap: 10,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 999,
    backgroundColor: colors.success,
    marginTop: 5,
  },
  label: {
    flex: 1,
    color: colors.textMuted,
    lineHeight: 20,
  },
});
