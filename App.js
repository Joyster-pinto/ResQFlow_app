import React, { useEffect, useMemo, useState } from "react";
import { Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View } from "react-native";
import { LandingScreen } from "./src/screens/LandingScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { DispatcherScreen } from "./src/screens/DispatcherScreen";
import { DriverScreen } from "./src/screens/DriverScreen";
import { MonitorScreen } from "./src/screens/MonitorScreen";
import { createResQFlowApi } from "./src/services/api";
import { appTheme } from "./src/theme";

const initialSession = {
  screen: "landing",
  pendingRole: null,
  activeRole: null,
};

export default function App() {
  const api = useMemo(() => createResQFlowApi(), []);
  const [session, setSession] = useState(initialSession);
  const [roleSessions, setRoleSessions] = useState({});
  const [mission, setMission] = useState(null);
  const [traffic, setTraffic] = useState([]);
  const [stations, setStations] = useState([]);
  const [personnel, setPersonnel] = useState([]);
  const [missionLogs, setMissionLogs] = useState([]);
  const [pastJourneys, setPastJourneys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const activeRole = session.activeRole;
  const activeUser = activeRole ? roleSessions[activeRole] : null;
  const activeTheme = appTheme.roles[activeRole || "guest"];

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      const [initialTraffic, initialStations, initialPersonnel, status] = await Promise.all([
        api.getTrafficHeatmap(),
        api.getStations(),
        api.getPersonnel(),
        api.getStatus(),
      ]);
      const logs = await api.getMissionLogs(activeRole, activeUser?.stationId);
      const journeys = await api.getPastJourneys(activeUser?.stationId);

      if (!mounted) {
        return;
      }

      setTraffic(initialTraffic);
      setStations(initialStations);
      setPersonnel(initialPersonnel);
      setMission(status);
      setMissionLogs(logs);
      setPastJourneys(journeys);
    }

    bootstrap();

    const intervalId = setInterval(async () => {
      const [nextTraffic, nextStatus] = await Promise.all([
        api.getTrafficHeatmap(),
        api.getStatus(),
      ]);
      const logs = await api.getMissionLogs(activeRole, activeUser?.stationId);
      const journeys = await api.getPastJourneys(activeUser?.stationId);

      if (!mounted) {
        return;
      }

      setTraffic(nextTraffic);
      setMission(nextStatus);
      setMissionLogs(logs);
      setPastJourneys(journeys);
    }, 2500);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, [api, activeRole, activeUser?.stationId]);

  async function handleLogin(credentials) {
    setLoading(true);
    setMessage("");
    const result = await api.login(credentials);
    setLoading(false);

    if (!result.ok) {
      setMessage(result.message);
      return;
    }

    setRoleSessions((current) => ({
      ...current,
      [result.role]: result.user,
    }));
    setSession({
      screen: "operations",
      pendingRole: null,
      activeRole: result.role,
    });
    setMessage("");
  }

  async function handleDispatch(payload) {
    setLoading(true);
    const result = await api.dispatchMission(payload);
    const [status, logs] = await Promise.all([api.getStatus(), api.getMissionLogs(activeRole, activeUser?.stationId)]);
    setMission(status);
    setMissionLogs(logs);
    setLoading(false);
    setMessage(result.message);
  }

  async function handleDriverStart() {
    setLoading(true);
    await api.startMission();
    const [status, logs] = await Promise.all([api.getStatus(), api.getMissionLogs(activeRole, activeUser?.stationId)]);
    setMission(status);
    setMissionLogs(logs);
    setLoading(false);
  }

  async function handleDriverLeaveScene() {
    setLoading(true);
    await api.leaveScene();
    const [status, logs] = await Promise.all([api.getStatus(), api.getMissionLogs(activeRole, activeUser?.stationId)]);
    setMission(status);
    setMissionLogs(logs);
    setLoading(false);
  }

  function handleRolePick(role) {
    setSession((current) => ({
      ...current,
      screen: "login",
      pendingRole: role,
    }));
    setMessage("");
  }

  function handleShowOperations() {
    setSession((current) => ({
      ...current,
      screen: "operations",
      pendingRole: null,
      activeRole: current.activeRole || Object.keys(roleSessions)[0] || null,
    }));
    setMessage("");
  }

  function handleRoleFocus(role) {
    setSession((current) => ({
      ...current,
      screen: "operations",
      activeRole: role,
    }));
    setMessage("");
  }

  function handleLogout() {
    api.logout();
    setRoleSessions((current) => {
      const next = { ...current };
      delete next[activeRole];

      const remainingRoles = Object.keys(next);
      setSession({
        screen: remainingRoles.length ? "operations" : "landing",
        pendingRole: null,
        activeRole: remainingRoles[0] || null,
      });
      return next;
    });
    setMessage("");
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: activeTheme.background }]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.appFrame}>
        {session.screen === "landing" && <LandingScreen onSelectRole={handleRolePick} />}

        {session.screen === "login" && (
          <LoginScreen
            role={session.pendingRole}
            loading={loading}
            message={message}
            onBack={() =>
              Object.keys(roleSessions).length ? handleShowOperations() : setSession(initialSession)
            }
            onLogin={handleLogin}
          />
        )}

        {session.screen === "operations" && (
          <View style={styles.operationsFrame}>
            <View style={styles.deckHeader}>
              <View>
                <Text style={styles.deckTitle}>Operations Deck</Text>
                <Text style={styles.deckSubtitle}>
                  Manage multiple assignments and keep track of live mission states.
                </Text>
              </View>
              <Pressable style={styles.addRoleButton} onPress={() => setSession((current) => ({ ...current, screen: "landing" }))}>
                <Text style={styles.addRoleText}>Add Role</Text>
              </Pressable>
            </View>

            <View style={styles.roleTabRow}>
              {Object.keys(roleSessions).map((role) => (
                <Pressable
                  key={role}
                  style={[
                    styles.roleTab,
                    activeRole === role && { borderColor: appTheme.roles[role]?.accent || "#8fe3ff" },
                  ]}
                  onPress={() => handleRoleFocus(role)}
                >
                  <Text style={styles.roleTabText}>{role.toUpperCase()}</Text>
                </Pressable>
              ))}
            </View>

            {activeRole === "dispatcher" && (
              <DispatcherScreen
                mission={mission}
                stations={stations}
                personnel={personnel}
                traffic={traffic}
                missionLogs={missionLogs}
                loading={loading}
                user={activeUser}
                serviceType={activeUser?.serviceType}
                message={message}
                onDispatch={handleDispatch}
                onLogout={handleLogout}
              />
            )}

            {activeRole === "driver" && (
              <DriverScreen
                mission={(mission && mission.stationId === activeUser?.stationId) ? mission : null}
                traffic={traffic}
                missionLogs={missionLogs}
                loading={loading}
                user={activeUser}
                onStart={handleDriverStart}
                onLeaveScene={handleDriverLeaveScene}
                onLogout={handleLogout}
              />
            )}

            {activeRole === "monitor" && (
              <MonitorScreen
                mission={(mission && mission.stationId === activeUser?.stationId) ? mission : null}
                traffic={traffic}
                missionLogs={missionLogs}
                pastJourneys={pastJourneys}
                user={activeUser}
                onLogout={handleLogout}
              />
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  appFrame: {
    flex: 1,
  },
  operationsFrame: {
    flex: 1,
  },
  deckHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deckTitle: {
    color: "#f6f8ff",
    fontSize: 24,
    fontWeight: "900",
  },
  deckSubtitle: {
    color: "#97a8c4",
    marginTop: 4,
    maxWidth: 260,
  },
  addRoleButton: {
    backgroundColor: "#10213a",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#27456d",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addRoleText: {
    color: "#8fe3ff",
    fontWeight: "800",
  },
  roleTabRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  roleTab: {
    backgroundColor: "#0d1a2f",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1d3456",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  roleTabText: {
    color: "#f6f8ff",
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 0.6,
  },
});
