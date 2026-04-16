import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

const roles = [
  {
    id: "dispatcher",
    title: "Dispatcher",
    subtitle: "Create incidents and assign the nearest service unit.",
    accent: colors.medical,
  },
  {
    id: "driver",
    title: "Driver",
    subtitle: "Receive missions, confirm departure, and close the scene.",
    accent: "#ffd166",
  },
  {
    id: "monitor",
    title: "Monitor",
    subtitle: "Track station health, mission state, and traffic load.",
    accent: colors.monitor,
  },
];

export function LandingScreen({ onSelectRole }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>AI-POWERED EMERGENCY RESPONSE</Text>
        <Text style={styles.title}>ResQFlow Mobile</Text>
        <Text style={styles.subtitle}>
          A native mobile control room for medical, fire, and police dispatch operations.
        </Text>
      </View>

      <View style={styles.roleList}>
        {roles.map((role) => (
          <Pressable
            key={role.id}
            style={[styles.roleCard, { borderColor: role.accent }]}
            onPress={() => onSelectRole(role.id)}
          >
            <Text style={styles.roleTitle}>{role.title}</Text>
            <Text style={styles.roleSubtitle}>{role.subtitle}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 18,
  },
  hero: {
    backgroundColor: colors.card,
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  kicker: {
    color: "#8fe3ff",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.1,
    marginBottom: 12,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "900",
    marginBottom: 10,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  roleList: {
    gap: 14,
  },
  roleCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: colors.cardMuted,
    borderWidth: 1,
  },
  roleTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  roleSubtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
});
