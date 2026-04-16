import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MissionLogPanel } from "../components/MissionLogPanel";
import { SharedMapCard } from "../components/SharedMapCard";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { colors } from "../theme";

export function MonitorScreen({ mission, traffic, missionLogs, pastJourneys = [], user, onLogout }) {
  const topTraffic = traffic[0];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.title}>Station Monitor</Text>
            <Text style={styles.subtitle}>{user?.label || "Monitor"} overseeing live ops</Text>
          </View>
          <Pressable onPress={onLogout}>
            <Text style={styles.logout}>Logout</Text>
          </Pressable>
        </View>

        {topTraffic ? <StatusBadge label={topTraffic.status} /> : null}

        <View style={styles.statRow}>
          <StatCard label="Station" value={mission?.stationName || "KR Hospital"} accent={colors.monitor} />
          <StatCard label="Mission Phase" value={mission?.phase || "READY"} accent={colors.monitor} />
        </View>
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>Live Mission Feed</Text>
        <Text style={styles.feedTitle}>{mission?.incidentLabel || "No mission in progress"}</Text>
        <Text style={styles.feedCopy}>
          {mission?.notes || "Your dashboard will show telemetry, live phase updates, and route context here."}
        </Text>

        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Progress</Text>
          <Text style={styles.metricValue}>{mission?.progressPct || 0}%</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Speed</Text>
          <Text style={styles.metricValue}>{mission?.speed || 0} km/h</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>ETA</Text>
          <Text style={styles.metricValue}>{mission?.etaSeconds || 0}s</Text>
        </View>
      </View>

      <SharedMapCard
        mission={mission}
        traffic={traffic}
        accent={colors.monitor}
        title="Live Operations Map"
      />



      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>Past Journeys Logs</Text>
        {pastJourneys.length === 0 ? (
          <Text style={styles.feedCopy}>No completed journeys on record for this station.</Text>
        ) : (
          pastJourneys.map(j => (
            <View key={j.id} style={styles.trafficCard}>
              <View>
                <Text style={styles.trafficName}>{j.incident_label}</Text>
                <Text style={styles.trafficMeta}>Driver: {j.driver_name || "Unknown"} • {j.vehicle_number || "—"}</Text>
              </View>
              <StatusBadge label={j.phase === "MISSION COMPLETE" ? "COMPLETED" : j.phase} />
            </View>
          ))
        )}
      </View>

      <MissionLogPanel logs={missionLogs} title="Mission Log Ledger" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#06160f",
  },
  content: {
    padding: 20,
    gap: 16,
    paddingBottom: 40,
  },
  hero: {
    backgroundColor: "#0b2017",
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: "#28d7a155",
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
    backgroundColor: "#10261c",
    borderRadius: 24,
    padding: 18,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 14,
  },
  feedTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 10,
  },
  feedCopy: {
    color: colors.textMuted,
    lineHeight: 21,
    marginBottom: 16,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#1f3b2f",
  },
  metricLabel: {
    color: colors.textMuted,
  },
  metricValue: {
    color: colors.text,
    fontWeight: "800",
  },
  trafficCard: {
    backgroundColor: "#0b2017",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  trafficName: {
    color: colors.text,
    fontWeight: "800",
    marginBottom: 4,
  },
  trafficMeta: {
    color: colors.textMuted,
  },
});
