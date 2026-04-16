import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { appTheme, colors } from "../theme";

const demoCreds = {
  dispatcher: "dispatch_med / Med@108",
  driver: "driver_kr / Drv@01Mys",
  monitor: "monitor_kr / Mon@01Mys",
};

export function LoginScreen({ role, loading, message, onBack, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const accent = appTheme.roles[role]?.accent || "#8fe3ff";

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={onBack}>
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <View style={[styles.panel, { borderColor: accent }]}>
        <Text style={styles.title}>{role?.toUpperCase()} LOGIN</Text>
        <Text style={styles.subtitle}>Use the original ResQFlow credentials or the mock demo user.</Text>

        <Text style={styles.helpText}>Demo: {demoCreds[role]}</Text>

        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor={colors.textMuted}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {!!message && <Text style={styles.message}>{message}</Text>}

        <Pressable
          style={[styles.button, { backgroundColor: accent, opacity: loading ? 0.7 : 1 }]}
          onPress={() => onLogin({ username, password, role })}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Signing in..." : "Continue"}</Text>
        </Pressable>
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
    gap: 16,
  },
  backText: {
    color: "#8fe3ff",
    fontSize: 15,
    fontWeight: "700",
  },
  panel: {
    backgroundColor: colors.card,
    borderRadius: 28,
    borderWidth: 1,
    padding: 24,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 10,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  helpText: {
    color: "#d7e5ff",
    fontSize: 13,
    marginBottom: 18,
  },
  input: {
    backgroundColor: "#0a1527",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  button: {
    paddingVertical: 15,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#08111f",
    fontSize: 15,
    fontWeight: "900",
  },
  message: {
    color: colors.danger,
    marginTop: 4,
    marginBottom: 8,
    fontSize: 13,
  },
});
