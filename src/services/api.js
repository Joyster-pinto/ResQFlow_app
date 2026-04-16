import { createMockBackend } from "../data/mockData";

export function createResQFlowApi() {
  // 10.0.2.2 = host machine localhost from inside Android emulator
  const baseUrl = "http://10.0.2.2:5001";
  const mockBackend = createMockBackend();

  async function request(path, options = {}) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);

      const response = await fetch(`${baseUrl}${path}`, {
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        ...options,
      });
      
      clearTimeout(timeoutId);
      return response.json();
    } catch (err) {
      // Intentionally suppressing console.warn to avoid console spam 
      // during the offline demo mock fallback.
      return null; // Signals to fallback to mockBackend
    }
  }

  return {
    async login(credentials) {
      const result = await request("/api/login", {
        method: "POST",
        body: JSON.stringify({
          username: credentials.username,
          password: credentials.password,
          role:     credentials.role?.toUpperCase(),
        }),
      });
      if (result) return result;
      // Offline fallback
      return mockBackend.login(credentials);
    },

    async getStations() {
      const result = await request("/api/stations");
      if (result) return result;
      return mockBackend.getStations();
    },

    async getPersonnel() {
      const result = await request("/api/personnel");
      if (result) return result;
      return mockBackend.getPersonnel();
    },

    async getTrafficHeatmap() {
      // Traffic is still generated locally (no real traffic API)
      return mockBackend.getTrafficHeatmap();
    },

    async getStatus() {
      const result = await request("/api/status");
      if (result !== null) return result;
      return mockBackend.getStatus();
    },

    async getMissionLogs(role, stationId) {
      const params = new URLSearchParams();
      if (role) params.append("role", role);
      if (stationId) params.append("stationId", stationId);
      const qs = params.toString() ? `?${params.toString()}` : "";
      
      const result = await request(`/api/logs${qs}`);
      if (result) return result;
      return mockBackend.getMissionLogs();
    },

    async getPastJourneys(stationId) {
      if (!stationId) return [];
      const result = await request(`/api/missions?stationId=${stationId}`);
      if (result) return result;
      return [];
    },

    async dispatchMission(payload) {
      const result = await request("/api/dispatch", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (result) return result;
      return mockBackend.dispatchMission(payload);
    },

    async startMission() {
      const result = await request("/api/start_mission", { method: "POST", body: "{}" });
      if (result) return result;
      return mockBackend.startMission();
    },

    async leaveScene() {
      const result = await request("/api/leave_scene", { method: "POST", body: "{}" });
      if (result) return result;
      return mockBackend.leaveScene();
    },

    logout() {
      request("/api/logout", { method: "POST", body: "{}" });
      return mockBackend.logout();
    },
  };
}
