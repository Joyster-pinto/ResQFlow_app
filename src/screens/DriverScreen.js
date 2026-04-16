import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MissionLogPanel } from "../components/MissionLogPanel";
import { SharedMapCard } from "../components/SharedMapCard";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { colors } from "../theme";

const ACCEPT_TIMEOUT = 60; // seconds before auto-reassignment

export function DriverScreen({
  mission,
  traffic,
  missionLogs,
  loading,
  user,
  onStart,
  onLeaveScene,
  onLogout,
}) {
  const topTraffic = traffic[0];
  const showStart  = mission?.phase === "PENDING DRIVER";
  const showLeave  = mission?.phase === "AT INCIDENT LOCATION" && mission?.awaitingLeave;

  // ── Emergency notification state ─────────────────────────────────────────
  const [emergencyVisible, setEmergencyVisible] = useState(false);
  const [countdown,        setCountdown]        = useState(ACCEPT_TIMEOUT);
  const [reassigning,      setReassigning]      = useState(false);
  const notifiedMissionRef = useRef(null); // track which mission already notified

  // Pulse animation for emergency modal background
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Show notification when a new PENDING DRIVER mission arrives for this station
    const isForThisStation =
      mission?.stationId === user?.stationId ||
      mission?.stationName === user?.stationName;

    if (
      mission?.phase === "PENDING DRIVER" &&
      isForThisStation &&
      mission?.incidentLabel !== notifiedMissionRef.current
    ) {
      notifiedMissionRef.current = mission.incidentLabel;
      setCountdown(ACCEPT_TIMEOUT);
      setReassigning(false);
      setEmergencyVisible(true);
      startPulse();
      startFlash();
    }

    // Auto-dismiss if driver accepted (phase changed away from PENDING DRIVER)
    if (mission?.phase && mission.phase !== "PENDING DRIVER") {
      setEmergencyVisible(false);
    }
  }, [mission?.phase, mission?.incidentLabel]);

  // Countdown timer inside modal
  useEffect(() => {
    if (!emergencyVisible) return;
    if (countdown <= 0) {
      setReassigning(true);
      setTimeout(() => setEmergencyVisible(false), 2000);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [emergencyVisible, countdown]);

  function startPulse() {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 700,  useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 700,  useNativeDriver: true }),
      ])
    ).start();
  }

  function startFlash() {
    Animated.loop(
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 0.2, duration: 500, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 1,   duration: 500, useNativeDriver: true }),
      ])
    ).start();
  }

  function handleAccept() {
    setEmergencyVisible(false);
    pulseAnim.stopAnimation();
    flashAnim.stopAnimation();
    onStart();
  }

  const bgOpacity = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.0, 0.18] });
  const countdownColor =
    countdown > 20 ? "#2ee6a6" :
    countdown > 10 ? "#ffbf69" : "#ff5a5f";

  return (
    <>
      {/* ── Emergency Incoming Dispatch Notification ──────────────────────── */}
      <Modal visible={emergencyVisible} animationType="fade" statusBarTranslucent transparent>
        <View style={em.overlay}>
          {/* Animated red background pulse */}
          <Animated.View style={[em.pulseBg, { opacity: bgOpacity }]} />

          <View style={em.card}>
            {/* Flashing header */}
            <Animated.View style={[em.headerBand, { opacity: flashAnim }]}>
              <Text style={em.headerIcon}>🚨</Text>
              <Text style={em.headerText}>EMERGENCY DISPATCH</Text>
              <Text style={em.headerIcon}>🚨</Text>
            </Animated.View>

            {reassigning ? (
              /* Auto-reassign message */
              <View style={em.reassignBox}>
                <Text style={em.reassignIcon}>🔄</Text>
                <Text style={em.reassignTitle}>Auto-Reassigning</Text>
                <Text style={em.reassignSub}>No response received. Dispatching to next nearest station...</Text>
              </View>
            ) : (
              <>
                {/* Countdown ring */}
                <View style={em.countdownRow}>
                  <View style={[em.countdownRing, { borderColor: countdownColor }]}>
                    <Text style={[em.countdownNum, { color: countdownColor }]}>{countdown}</Text>
                    <Text style={em.countdownUnit}>sec</Text>
                  </View>
                  <View style={em.countdownLabels}>
                    <Text style={em.countdownTitle}>Time to Accept</Text>
                    <Text style={em.countdownSub}>Auto-reassign after {ACCEPT_TIMEOUT}s</Text>
                    <View style={em.countdownBar}>
                      <View style={[em.countdownBarFill, { width: `${(countdown / ACCEPT_TIMEOUT) * 100}%`, backgroundColor: countdownColor }]} />
                    </View>
                  </View>
                </View>

                {/* Mission details */}
                <View style={em.detailsBox}>
                  <Text style={em.incidentTitle}>{mission?.incidentLabel || "Emergency Incident"}</Text>
                  {mission?.notes ? <Text style={em.incidentNotes}>{mission.notes}</Text> : null}

                  <View style={em.infoGrid}>
                    <View style={em.infoCell}>
                      <Text style={em.infoKey}>PRIORITY</Text>
                      <Text style={[em.infoVal, { color: mission?.priority === "HIGH" ? "#ff5a5f" : mission?.priority === "MEDIUM" ? "#ffbf69" : "#2ee6a6" }]}>
                        {mission?.priority || "HIGH"}
                      </Text>
                    </View>
                    <View style={em.infoCell}>
                      <Text style={em.infoKey}>STATION</Text>
                      <Text style={em.infoVal} numberOfLines={1}>{mission?.stationName || "—"}</Text>
                    </View>
                    <View style={em.infoCell}>
                      <Text style={em.infoKey}>LAT</Text>
                      <Text style={em.infoVal}>
                        {mission?.incidentLatitude ? mission.incidentLatitude.toFixed(4) + "°" : "—"}
                      </Text>
                    </View>
                    <View style={em.infoCell}>
                      <Text style={em.infoKey}>LON</Text>
                      <Text style={em.infoVal}>
                        {mission?.incidentLongitude ? mission.incidentLongitude.toFixed(4) + "°" : "—"}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Accept button */}
                <Pressable style={em.acceptBtn} onPress={handleAccept}>
                  <Text style={em.acceptIcon}>✓</Text>
                  <Text style={em.acceptText}>ACCEPT & DEPART STATION</Text>
                </Pressable>

                <Pressable onPress={() => setEmergencyVisible(false)} style={em.dismissBtn}>
                  <Text style={em.dismissText}>Dismiss notification</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ── Main Driver Dashboard ─────────────────────────────────────────── */}
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.heroRow}>
            <View>
              <Text style={styles.title}>Driver Mission HUD</Text>
              <Text style={styles.subtitle}>{user?.label || "Driver"} connected</Text>
            </View>
            <Pressable onPress={onLogout}>
              <Text style={styles.logout}>Logout</Text>
            </Pressable>
          </View>

          {topTraffic ? <StatusBadge label={topTraffic.status} /> : null}

          <View style={styles.statRow}>
            <StatCard label="Mission Phase" value={mission?.phase || "STANDBY"} accent="#ffd166" />
            <StatCard label="Current Speed" value={mission ? `${mission.speed || 0} km/h` : "0 km/h"} accent="#ffd166" />
          </View>
        </View>

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Mission Overview</Text>
          <Text style={styles.bigValue}>{mission?.incidentLabel || "Awaiting dispatch..."}</Text>
          <Text style={styles.copy}>{mission?.notes || "No active mission has been assigned yet."}</Text>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${mission?.progressPct || 0}%` }]} />
          </View>
          <Text style={styles.copy}>ETA: {mission?.etaSeconds || 0}s</Text>

          {showStart ? (
            <Pressable
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={() => { setEmergencyVisible(false); onStart(); }}
            >
              <Text style={styles.buttonText}>{loading ? "Starting..." : "Leave Station"}</Text>
            </Pressable>
          ) : null}

          {showLeave ? (
            <Pressable style={[styles.button, loading && styles.buttonDisabled]} onPress={onLeaveScene}>
              <Text style={styles.buttonText}>{loading ? "Updating..." : "Leave the Location"}</Text>
            </Pressable>
          ) : null}
        </View>

        <SharedMapCard mission={mission} traffic={traffic} accent="#ffd166" title="Live Route Map" />

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Activity Timeline</Text>
          {(mission?.timeline || ["No activity yet."]).map((entry) => (
            <View key={entry} style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <Text style={styles.timelineText}>{entry}</Text>
            </View>
          ))}
        </View>

        <MissionLogPanel logs={missionLogs} title="Mission Log Ledger" />
      </ScrollView>
    </>
  );
}

// ── Emergency modal styles ────────────────────────────────────────────────────
const em = StyleSheet.create({
  overlay:   { flex: 1, backgroundColor: "rgba(4,8,18,0.92)", justifyContent: "center", alignItems: "center", padding: 16 },
  pulseBg:   { ...StyleSheet.absoluteFillObject, backgroundColor: "#ff2040" },
  card:      { width: "100%", maxWidth: 420, backgroundColor: "#080f20", borderRadius: 28, overflow: "hidden", borderWidth: 1, borderColor: "#ff304055" },

  headerBand: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 10, backgroundColor: "#ff1a30", paddingVertical: 14, paddingHorizontal: 20 },
  headerIcon: { fontSize: 20 },
  headerText: { color: "#fff", fontWeight: "900", fontSize: 16, letterSpacing: 2 },

  countdownRow:    { flexDirection: "row", alignItems: "center", gap: 16, padding: 20, paddingBottom: 10 },
  countdownRing:   { width: 76, height: 76, borderRadius: 38, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  countdownNum:    { fontSize: 28, fontWeight: "900" },
  countdownUnit:   { fontSize: 9, color: "#97a8c4", marginTop: -4 },
  countdownLabels: { flex: 1, gap: 4 },
  countdownTitle:  { color: "#f6f8ff", fontWeight: "800", fontSize: 14 },
  countdownSub:    { color: "#97a8c4", fontSize: 10 },
  countdownBar:    { height: 5, backgroundColor: "#0c1a30", borderRadius: 5, overflow: "hidden", marginTop: 6 },
  countdownBarFill:{ height: "100%", borderRadius: 5 },

  detailsBox:    { marginHorizontal: 16, marginVertical: 8, backgroundColor: "#0a1527", borderRadius: 18, padding: 16 },
  incidentTitle: { color: "#f6f8ff", fontWeight: "800", fontSize: 18, marginBottom: 6 },
  incidentNotes: { color: "#97a8c4", fontSize: 12, marginBottom: 12, lineHeight: 18 },
  infoGrid:      { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  infoCell:      { minWidth: "45%", gap: 2 },
  infoKey:       { color: "#97a8c4", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  infoVal:       { color: "#f6f8ff", fontWeight: "700", fontSize: 13 },

  acceptBtn:  { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, margin: 16, marginBottom: 8, backgroundColor: "#ff1a30", borderRadius: 20, paddingVertical: 16 },
  acceptIcon: { color: "#fff", fontWeight: "900", fontSize: 20 },
  acceptText: { color: "#fff", fontWeight: "900", fontSize: 15, letterSpacing: 1 },

  dismissBtn: { alignItems: "center", paddingBottom: 18 },
  dismissText: { color: "#97a8c4", fontSize: 12 },

  reassignBox:   { alignItems: "center", padding: 30, gap: 12 },
  reassignIcon:  { fontSize: 40 },
  reassignTitle: { color: "#ffbf69", fontSize: 18, fontWeight: "800" },
  reassignSub:   { color: "#97a8c4", fontSize: 12, textAlign: "center", lineHeight: 18 },
});

// ── Main screen styles ────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen:   { flex: 1, backgroundColor: colors.canvas },
  content:  { padding: 20, gap: 16, paddingBottom: 40 },
  hero:     { backgroundColor: colors.card, borderRadius: 28, padding: 20, borderWidth: 1, borderColor: "#ffd16655" },
  heroRow:  { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  title:    { color: colors.text, fontSize: 28, fontWeight: "900" },
  subtitle: { color: colors.textMuted, marginTop: 6 },
  logout:   { color: "#d7e5ff", fontWeight: "700" },
  statRow:  { flexDirection: "row", gap: 12, marginTop: 16 },
  panel:    { backgroundColor: colors.cardMuted, borderRadius: 24, padding: 18 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: 14 },
  bigValue:     { color: colors.text, fontSize: 22, fontWeight: "800", marginBottom: 10 },
  copy:         { color: colors.textMuted, lineHeight: 21, marginBottom: 12 },
  progressTrack:{ height: 12, borderRadius: 999, overflow: "hidden", backgroundColor: "#0a1527", marginBottom: 14 },
  progressFill: { height: "100%", backgroundColor: "#ffd166" },
  button:        { backgroundColor: "#ffd166", borderRadius: 18, paddingVertical: 15, alignItems: "center", marginTop: 6 },
  buttonDisabled:{ opacity: 0.7 },
  buttonText:    { color: "#08111f", fontWeight: "900", fontSize: 15 },
  timelineItem:  { flexDirection: "row", gap: 12, marginBottom: 12, alignItems: "flex-start" },
  timelineDot:   { width: 10, height: 10, borderRadius: 999, backgroundColor: "#ffd166", marginTop: 5 },
  timelineText:  { color: colors.textMuted, flex: 1, lineHeight: 20 },
});
