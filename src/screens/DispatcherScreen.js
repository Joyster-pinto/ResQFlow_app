import React, { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { IncidentMapPicker } from "../components/IncidentMapPicker";
import { MissionLogPanel } from "../components/MissionLogPanel";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { appTheme, colors } from "../theme";

export function DispatcherScreen({
  mission,
  stations,
  personnel,
  traffic,
  missionLogs,
  loading,
  user,
  serviceType,
  message,
  onDispatch,
  onLogout,
}) {
  const [incidentLabel,    setIncidentLabel]    = useState("Temple Road accident");
  const [notes,            setNotes]            = useState("Multiple civilians reported. Unit required immediately.");
  const [incidentLocation, setIncidentLocation] = useState(null);
  const [countdown,        setCountdown]        = useState(null);   // seconds left for driver accept
  const countdownRef = React.useRef(null);
  const accent = appTheme.serviceAccents[serviceType] || colors.medical;
  const matchingStations = stations.filter((station) => station.type === serviceType);
  const activeTraffic = traffic[0];

  function startCountdown() {
    clearInterval(countdownRef.current);
    setCountdown(60);
    countdownRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(countdownRef.current);
          return null;
        }
        return c - 1;
      });
    }, 1000);
  }

  function handleDispatch() {
    startCountdown();
    onDispatch({ serviceType, incidentLabel, notes, priority: "HIGH", incidentLocation });
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { borderColor: accent }]}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.title}>Dispatch Console</Text>
            <Text style={styles.subtitle}>{user?.label || "Dispatcher"} online</Text>
          </View>
          <Pressable onPress={onLogout}>
            <Text style={styles.logout}>Logout</Text>
          </Pressable>
        </View>

        {activeTraffic ? <StatusBadge label={activeTraffic.status} /> : null}

        <View style={styles.statRow}>
          <StatCard
            label="Active Phase"
            value={mission?.phase || "IDLE"}
            accent={accent}
          />
        </View>
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>Create Emergency Mission</Text>
        <TextInput
          style={styles.input}
          value={incidentLabel}
          onChangeText={setIncidentLabel}
          placeholder="Incident title"
          placeholderTextColor={colors.textMuted}
        />
        <TextInput
          style={[styles.input, styles.notesInput]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Incident notes"
          placeholderTextColor={colors.textMuted}
          multiline
        />

        <IncidentMapPicker
          accent={accent}
          selectedLocation={incidentLocation}
          onLocationSelect={setIncidentLocation}
        />

        <Pressable
          style={[styles.button, { backgroundColor: accent, opacity: loading ? 0.7 : 1 }]}
          onPress={handleDispatch}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Dispatching..." : "Dispatch Unit"}</Text>
        </Pressable>

        {/* Acceptance countdown banner */}
        {countdown !== null && (
          <View style={[styles.countdownBanner, {
            borderColor: countdown > 15 ? accent + "66" : countdown > 8 ? "#ffbf6966" : "#ff5a5f66",
            backgroundColor: countdown > 15 ? accent + "10" : countdown > 8 ? "#ffbf6910" : "#ff5a5f10",
          }]}>
            <View style={styles.countdownInner}>
              <Text style={[styles.countdownNum, {
                color: countdown > 15 ? accent : countdown > 8 ? "#ffbf69" : "#ff5a5f",
              }]}>{countdown}s</Text>
              <View style={styles.countdownInfo}>
                <Text style={styles.countdownTitle}>Waiting for driver to accept</Text>
                <Text style={styles.countdownSub}>Auto-reassigns to next station if not accepted</Text>
              </View>
            </View>
            <View style={styles.countdownBarTrack}>
              <View style={[styles.countdownBarFill, {
                width: `${(countdown / 60) * 100}%`,
                backgroundColor: countdown > 15 ? accent : countdown > 8 ? "#ffbf69" : "#ff5a5f",
              }]} />
            </View>
          </View>
        )}

        {!!message && <Text style={styles.message}>{message}</Text>}
      </View>



      <View style={styles.missionPanel}>
        <Text style={styles.sectionTitle}>Current Mission / Unit</Text>
        {mission && mission.phase !== "IDLE" && mission.phase !== "MISSION COMPLETE" ? (
          <View style={styles.infoBox}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>STATION NAME</Text>
              <Text style={styles.infoValue}>{mission.stationName || "—"}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>DRIVER NAME</Text>
              <Text style={styles.infoValue}>{mission.driverName || "—"}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>PHONE NUMBER</Text>
              <Text 
                style={[styles.infoValue, mission.driverPhone && { textDecorationLine: 'underline', color: accent }]}
                onPress={() => mission.driverPhone && Linking.openURL(`tel:${mission.driverPhone}`)}
              >
                {mission.driverPhone || "—"}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>VEHICLE NO.</Text>
              <Text style={[styles.infoValue, { color: accent }]}>{mission.vehicleNumber || "—"}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.infoBox}>
            <Text style={styles.noMissionText}>No active mission right now. Units are on standby.</Text>
          </View>
        )}
      </View>

      <MissionLogPanel logs={missionLogs} title="Mission Log Ledger" />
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
    paddingBottom: 40,
  },
  hero: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderRadius: 28,
    padding: 20,
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: 6,
    fontSize: 14,
  },
  logout: {
    color: "#d7e5ff",
    fontWeight: "700",
  },
  statRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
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
  input: {
    backgroundColor: "#0a1527",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.stroke,
    marginBottom: 12,
  },
  notesInput: {
    minHeight: 92,
    textAlignVertical: "top",
  },
  button: {
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  buttonText: {
    color: "#08111f",
    fontWeight: "900",
    fontSize: 15,
  },
  message: {
    color: "#d7e5ff",
    marginTop: 12,
    lineHeight: 20,
  },
  // Countdown banner styles
  countdownBanner: {
    borderWidth: 1,
    borderRadius: 18,
    marginTop: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    gap: 10,
  },
  countdownInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  countdownNum: {
    fontSize: 32,
    fontWeight: "900",
    minWidth: 52,
    textAlign: "center",
  },
  countdownInfo: {
    flex: 1,
    gap: 3,
  },
  countdownTitle: {
    color: "#f6f8ff",
    fontWeight: "700",
    fontSize: 13,
  },
  countdownSub: {
    color: "#97a8c4",
    fontSize: 11,
  },
  countdownBarTrack: {
    height: 4,
    backgroundColor: "#0a1527",
    borderRadius: 4,
    overflow: "hidden",
  },
  countdownBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  missionPanel: {
    backgroundColor: colors.cardMuted,
    borderRadius: 24,
    padding: 18,
  },
  infoBox: {
    backgroundColor: "#0a1527",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.stroke,
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  infoValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
  },
  noMissionText: {
    color: colors.textMuted,
    fontSize: 13,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 10,
  },
});
