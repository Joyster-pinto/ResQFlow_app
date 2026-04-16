import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";

const STATUS_COLORS = {
  AVAILABLE: "#2ee6a6",
  "OFF DUTY": "#97a8c4",
  "ON CALL": "#ffbf69",
  PATROL: "#5ea1ff",
};

const ROLE_ICONS = {
  driver: "🚑",
  monitor: "📡",
};

export function PersonnelPanel({ personnel, serviceType, accent }) {
  const filtered = (personnel || []).filter((p) => p.serviceType === serviceType);
  const drivers = filtered.filter((p) => p.role === "driver");
  const monitors = filtered.filter((p) => p.role === "monitor");

  function renderCard(person) {
    const statusColor = STATUS_COLORS[person.status] || colors.textMuted;
    const icon = ROLE_ICONS[person.role] || "👤";

    return (
      <View key={person.id} style={styles.card}>
        {/* Avatar */}
        <View style={[styles.avatar, { borderColor: accent + "66" }]}>
          <Text style={styles.avatarIcon}>{icon}</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.name}>{person.name}</Text>
          <Text style={styles.station} numberOfLines={1}>{person.stationName}</Text>
          <Text style={[styles.phone, { color: accent }]}>{person.phone}</Text>
        </View>

        {/* Status badge */}
        <View style={[styles.statusBadge, { backgroundColor: statusColor + "22", borderColor: statusColor + "55" }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>{person.status}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.panel}>
      <Text style={styles.sectionTitle}>Field Personnel</Text>

      {/* Drivers */}
      <View style={styles.group}>
        <View style={[styles.groupHeader, { borderColor: accent + "44" }]}>
          <Text style={styles.groupIcon}>🚑</Text>
          <Text style={styles.groupLabel}>DRIVERS</Text>
          <Text style={[styles.groupCount, { color: accent }]}>{drivers.length}</Text>
        </View>
        {drivers.map(renderCard)}
      </View>

      {/* Monitors */}
      <View style={styles.group}>
        <View style={[styles.groupHeader, { borderColor: accent + "44" }]}>
          <Text style={styles.groupIcon}>📡</Text>
          <Text style={styles.groupLabel}>MONITORS</Text>
          <Text style={[styles.groupCount, { color: accent }]}>{monitors.length}</Text>
        </View>
        {monitors.map(renderCard)}
      </View>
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
  group: {
    marginBottom: 16,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    paddingBottom: 8,
    marginBottom: 10,
  },
  groupIcon: {
    fontSize: 14,
  },
  groupLabel: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  groupCount: {
    fontWeight: "900",
    fontSize: 13,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0c1628",
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    backgroundColor: "#0a1527",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarIcon: {
    fontSize: 18,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 13,
  },
  station: {
    color: colors.textMuted,
    fontSize: 11,
  },
  phone: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 2,
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
