// ─── Stations ───────────────────────────────────────────────────────────────
const seedStations = [
  // Medical
  { id: 1, name: "KR Hospital",         type: "medical", latitude: 12.3081, longitude: 76.6497, vehiclesAvailable: 4 },
  { id: 2, name: "Cheluvamba Hospital",  type: "medical", latitude: 12.2958, longitude: 76.6563, vehiclesAvailable: 3 },
  { id: 3, name: "District Hospital",   type: "medical", latitude: 12.3194, longitude: 76.6342, vehiclesAvailable: 2 },
  // Fire
  { id: 4, name: "Hebbal Fire Station",          type: "fire", latitude: 12.3472, longitude: 76.6205, vehiclesAvailable: 3 },
  { id: 5, name: "Bannimantap Fire Station",     type: "fire", latitude: 12.3211, longitude: 76.6118, vehiclesAvailable: 2 },
  { id: 6, name: "Saraswathipuram Fire Station", type: "fire", latitude: 12.3088, longitude: 76.6302, vehiclesAvailable: 2 },
  // Police
  { id: 7, name: "Nazarbad Police Station",    type: "police", latitude: 12.3018, longitude: 76.6637, vehiclesAvailable: 5 },
  { id: 8, name: "Devaraja Police Station",    type: "police", latitude: 12.3046, longitude: 76.6559, vehiclesAvailable: 4 },
  { id: 9, name: "Lakshmipuram Police Station",type: "police", latitude: 12.3154, longitude: 76.6471, vehiclesAvailable: 3 },
];

const seedTraffic = [
  { name: "Palace Road", intensity: 84, status: "SEVERE" },
  { name: "KR Hospital Area", intensity: 68, status: "HEAVY" },
  { name: "Hebbal Ring Road", intensity: 43, status: "MODERATE" },
  { name: "Nazarbad Junction", intensity: 27, status: "LIGHT" },
];

// ─── Login Credentials ───────────────────────────────────────────────────────
const users = [
  // Dispatchers
  { username: "dispatch_med",  password: "Med@108",    role: "dispatcher", serviceType: "medical", label: "Medical Dispatcher" },
  { username: "dispatch_fire", password: "Fire@101",   role: "dispatcher", serviceType: "fire",    label: "Fire Dispatcher" },
  { username: "dispatch_pol",  password: "Police@100", role: "dispatcher", serviceType: "police",  label: "Police Dispatcher" },
  // Medical drivers
  { username: "driver_kr",   password: "Drv@01Mys", role: "driver", serviceType: "medical", stationId: 1, label: "KR Hospital Driver" },
  { username: "driver_chel", password: "Drv@02Mys", role: "driver", serviceType: "medical", stationId: 2, label: "Cheluvamba Driver" },
  { username: "driver_dist", password: "Drv@03Mys", role: "driver", serviceType: "medical", stationId: 3, label: "District Hospital Driver" },
  // Fire drivers
  { username: "driver_heb", password: "Drv@04Mys", role: "driver", serviceType: "fire", stationId: 4, label: "Hebbal Fire Driver" },
  { username: "driver_ban", password: "Drv@05Mys", role: "driver", serviceType: "fire", stationId: 5, label: "Bannimantap Fire Driver" },
  { username: "driver_sar", password: "Drv@06Mys", role: "driver", serviceType: "fire", stationId: 6, label: "Saraswathipuram Fire Driver" },
  // Police drivers
  { username: "driver_naz", password: "Drv@07Mys", role: "driver", serviceType: "police", stationId: 7, label: "Nazarbad Police Driver" },
  { username: "driver_dev", password: "Drv@08Mys", role: "driver", serviceType: "police", stationId: 8, label: "Devaraja Police Driver" },
  { username: "driver_lak", password: "Drv@09Mys", role: "driver", serviceType: "police", stationId: 9, label: "Lakshmipuram Police Driver" },
  // Medical monitors
  { username: "monitor_kr",   password: "Mon@01Mys", role: "monitor", serviceType: "medical", stationId: 1, label: "KR Hospital Monitor" },
  { username: "monitor_chel", password: "Mon@02Mys", role: "monitor", serviceType: "medical", stationId: 2, label: "Cheluvamba Monitor" },
  // Fire monitors
  { username: "monitor_heb", password: "Mon@03Mys", role: "monitor", serviceType: "fire", stationId: 4, label: "Hebbal Fire Monitor" },
  { username: "monitor_ban", password: "Mon@04Mys", role: "monitor", serviceType: "fire", stationId: 5, label: "Bannimantap Monitor" },
  // Police monitors
  { username: "monitor_naz", password: "Mon@05Mys", role: "monitor", serviceType: "police", stationId: 7, label: "Nazarbad Monitor" },
  { username: "monitor_dev", password: "Mon@06Mys", role: "monitor", serviceType: "police", stationId: 8, label: "Devaraja Monitor" },
];

// ─── Field Personnel Directory ────────────────────────────────────────────────
const seedPersonnel = [
  // Medical
  { id: "drv-001", name: "Ravi Kumar",   role: "driver",  serviceType: "medical", stationId: 1, stationName: "KR Hospital",        phone: "+91 98432 11034", status: "AVAILABLE" },
  { id: "drv-002", name: "Suresh Nayak", role: "driver",  serviceType: "medical", stationId: 2, stationName: "Cheluvamba Hospital", phone: "+91 97314 85623", status: "AVAILABLE" },
  { id: "drv-003", name: "Anand Hegde",  role: "driver",  serviceType: "medical", stationId: 3, stationName: "District Hospital",   phone: "+91 94482 67891", status: "OFF DUTY" },
  { id: "mon-001", name: "Priya Sharma", role: "monitor", serviceType: "medical", stationId: 1, stationName: "KR Hospital",        phone: "+91 80912 34567", status: "AVAILABLE" },
  { id: "mon-002", name: "Divya Rao",    role: "monitor", serviceType: "medical", stationId: 2, stationName: "Cheluvamba Hospital", phone: "+91 99006 78234", status: "AVAILABLE" },
  // Fire
  { id: "drv-004", name: "Mahesh Patil",  role: "driver",  serviceType: "fire", stationId: 4, stationName: "Hebbal Fire Station",          phone: "+91 96321 44587", status: "AVAILABLE" },
  { id: "drv-005", name: "Girish Shetty", role: "driver",  serviceType: "fire", stationId: 5, stationName: "Bannimantap Fire Station",     phone: "+91 88234 19034", status: "AVAILABLE" },
  { id: "drv-006", name: "Vinod Kale",    role: "driver",  serviceType: "fire", stationId: 6, stationName: "Saraswathipuram Fire Station", phone: "+91 73894 56712", status: "ON CALL" },
  { id: "mon-003", name: "Seema Joshi",   role: "monitor", serviceType: "fire", stationId: 4, stationName: "Hebbal Fire Station",          phone: "+91 91256 87345", status: "AVAILABLE" },
  { id: "mon-004", name: "Rekha Pillai",  role: "monitor", serviceType: "fire", stationId: 5, stationName: "Bannimantap Fire Station",     phone: "+91 84530 62178", status: "AVAILABLE" },
  // Police
  { id: "drv-007", name: "Deepak Singh",  role: "driver",  serviceType: "police", stationId: 7, stationName: "Nazarbad Police Station",     phone: "+91 94567 23190", status: "AVAILABLE" },
  { id: "drv-008", name: "Arun Verma",    role: "driver",  serviceType: "police", stationId: 8, stationName: "Devaraja Police Station",     phone: "+91 87654 31029", status: "AVAILABLE" },
  { id: "drv-009", name: "Sanjay Naik",   role: "driver",  serviceType: "police", stationId: 9, stationName: "Lakshmipuram Police Station", phone: "+91 99871 45630", status: "PATROL" },
  { id: "mon-005", name: "Kavita Reddy",  role: "monitor", serviceType: "police", stationId: 7, stationName: "Nazarbad Police Station",     phone: "+91 80456 72318", status: "AVAILABLE" },
  { id: "mon-006", name: "Leela Menon",   role: "monitor", serviceType: "police", stationId: 8, stationName: "Devaraja Police Station",     phone: "+91 93217 65840", status: "AVAILABLE" },
];

function stamp(label) {
  const now = new Date();
  return {
    id: `${now.getTime()}-${Math.random().toString(16).slice(2, 8)}`,
    at: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    label,
  };
}

function roundCoord(value) {
  return Number(value.toFixed(4));
}

function buildRoute(start, end) {
  const latDiff = end.latitude - start.latitude;
  const lonDiff = end.longitude - start.longitude;
  const northSouthBias = Math.abs(latDiff) >= Math.abs(lonDiff);
  const bendLat = Math.max(0.0012, Math.abs(latDiff) * 0.18);
  const bendLon = Math.max(0.0012, Math.abs(lonDiff) * 0.22);

  const route = [{ latitude: start.latitude, longitude: start.longitude, label: "Station" }];

  if (northSouthBias) {
    route.push(
      {
        latitude: roundCoord(start.latitude + latDiff * 0.24),
        longitude: roundCoord(start.longitude + lonDiff * 0.05),
        label: "Central Ave",
      },
      {
        latitude: roundCoord(start.latitude + latDiff * 0.42),
        longitude: roundCoord(start.longitude + lonDiff * 0.05 + Math.sign(lonDiff || 1) * bendLon),
        label: "Signal Turn",
      },
      {
        latitude: roundCoord(start.latitude + latDiff * 0.68),
        longitude: roundCoord(start.longitude + lonDiff * 0.58 + Math.sign(lonDiff || 1) * bendLon),
        label: "Ring Road",
      },
      {
        latitude: roundCoord(start.latitude + latDiff * 0.84),
        longitude: roundCoord(end.longitude - Math.sign(lonDiff || 1) * bendLon * 0.35),
        label: "Access Road",
      }
    );
  } else {
    route.push(
      {
        latitude: roundCoord(start.latitude + latDiff * 0.06),
        longitude: roundCoord(start.longitude + lonDiff * 0.22),
        label: "Central Ave",
      },
      {
        latitude: roundCoord(start.latitude + latDiff * 0.06 + Math.sign(latDiff || 1) * bendLat),
        longitude: roundCoord(start.longitude + lonDiff * 0.44),
        label: "Flyover Turn",
      },
      {
        latitude: roundCoord(start.latitude + latDiff * 0.62 + Math.sign(latDiff || 1) * bendLat),
        longitude: roundCoord(start.longitude + lonDiff * 0.72),
        label: "Market Road",
      },
      {
        latitude: roundCoord(end.latitude - Math.sign(latDiff || 1) * bendLat * 0.3),
        longitude: roundCoord(start.longitude + lonDiff * 0.9),
        label: "Access Road",
      }
    );
  }

  route.push({ latitude: end.latitude, longitude: end.longitude, label: "Incident" });
  return route;
}

export function createMockBackend() {
  let mission = null;
  let missionTimer = null;
  let missionLogs = [stamp("ResQFlow mobile demo booted and awaiting operations.")];

  function pulseTraffic() {
    return seedTraffic.map((zone) => {
      const jitter = Math.floor(Math.random() * 9) - 4;
      const intensity = Math.max(8, Math.min(96, zone.intensity + jitter));
      return {
        ...zone,
        intensity,
        etaMultiplier: Number((1 + intensity / 100).toFixed(2)),
      };
    });
  }

  function clearMissionTimer() {
    if (missionTimer) {
      clearInterval(missionTimer);
      missionTimer = null;
    }
  }

  function advanceMission() {
    clearMissionTimer();
    missionTimer = setInterval(() => {
      if (!mission) {
        clearMissionTimer();
        return;
      }

      if (mission.phase === "EN ROUTE TO INCIDENT") {
        mission.progressPct = Math.min(100, mission.progressPct + 14);
        mission.etaSeconds = Math.max(0, mission.etaSeconds - 24);
        mission.speed = 54 + Math.floor(Math.random() * 18);

        if (mission.progressPct >= 100) {
          mission.phase = "AT INCIDENT LOCATION";
          mission.speed = 0;
          mission.awaitingLeave = true;
          mission.etaSeconds = 0;
          mission.timeline.unshift("Unit reached the emergency scene.");
          missionLogs.unshift(stamp(`${mission.stationName} reached ${mission.incidentLabel}.`));
        }
      } else if (mission.phase === "RETURNING TO BASE") {
        mission.progressPct = Math.min(100, mission.progressPct + 20);
        mission.etaSeconds = Math.max(0, mission.etaSeconds - 18);
        mission.speed = 42 + Math.floor(Math.random() * 12);

        if (mission.progressPct >= 100) {
          mission.phase = "MISSION COMPLETE";
          mission.speed = 0;
          mission.timeline.unshift("Mission closed. Vehicle restored to station.");
          missionLogs.unshift(stamp(`Mission completed and ${mission.stationName} is ready again.`));
          clearMissionTimer();
        }
      }
    }, 2200);
  }

  return {
    async login({ username, password, role }) {
      const user = users.find(
        (entry) => entry.username === username && entry.password === password && entry.role === role
      );

      if (!user) {
        return { ok: false, message: "Invalid credentials for this role." };
      }

      missionLogs.unshift(stamp(`${user.label} signed into the operations deck.`));

      return { ok: true, ...user, user };
    },

    async getStations() {
      return seedStations;
    },

    async getPersonnel() {
      return seedPersonnel;
    },

    async getTrafficHeatmap() {
      return pulseTraffic();
    },

    async getStatus() {
      return mission;
    },

    async getMissionLogs() {
      return missionLogs;
    },

    async dispatchMission({ serviceType, incidentLabel, notes, priority, incidentLocation: pickedLocation }) {
      const station = seedStations.find((entry) => entry.type === serviceType) || seedStations[0];
      const incidentLocation = pickedLocation || {
        latitude: Number((station.latitude + 0.018).toFixed(4)),
        longitude: Number((station.longitude + 0.012).toFixed(4)),
      };
      
      const driver = seedPersonnel.find((p) => p.role === 'driver' && p.stationId === station.id);

      mission = {
        stationId: station.id,
        stationName: station.name,
        stationType: station.type,
        stationLatitude: station.latitude,
        stationLongitude: station.longitude,
        incidentLabel,
        notes,
        priority,
        incidentLatitude: incidentLocation.latitude,
        incidentLongitude: incidentLocation.longitude,
        route: buildRoute(station, incidentLocation),
        phase: "PENDING DRIVER",
        speed: 0,
        etaSeconds: 0,
        progressPct: 0,
        awaitingLeave: false,
        timeline: [
          `Mission created for ${incidentLabel}.`,
          `Priority ${priority} case assigned to ${station.name}.`,
        ],
        driverName: driver ? driver.name : "Unknown",
        driverPhone: driver ? driver.phone : "—",
        vehicleNumber: "KA 09 F" + station.id.toString().padStart(3, '0'),
      };

      missionLogs.unshift(
        stamp(`Dispatcher opened ${priority} priority mission "${incidentLabel}" for ${station.name}.`)
      );

      return {
        ok: true,
        message: `Mission dispatched to ${station.name}.`,
      };
    },

    async startMission() {
      if (!mission) {
        return { ok: false, message: "No mission to start." };
      }

      mission.phase = "EN ROUTE TO INCIDENT";
      mission.progressPct = 4;
      mission.etaSeconds = 180;
      mission.speed = 48;
      mission.timeline.unshift("Driver confirmed departure from the station.");
      missionLogs.unshift(stamp(`Driver departed ${mission.stationName} for ${mission.incidentLabel}.`));
      advanceMission();
      return { ok: true };
    },

    async leaveScene() {
      if (!mission) {
        return { ok: false, message: "No mission to update." };
      }

      mission.phase = "RETURNING TO BASE";
      mission.progressPct = 6;
      mission.speed = 38;
      mission.etaSeconds = 110;
      mission.awaitingLeave = false;
      mission.timeline.unshift("Driver left the scene and began return leg.");
      missionLogs.unshift(stamp(`Driver cleared the scene and started return to ${mission.stationName}.`));
      advanceMission();
      return { ok: true };
    },

    logout() {
      missionLogs.unshift(stamp("An operator signed out of the operations deck."));
      return true;
    },
  };
}
