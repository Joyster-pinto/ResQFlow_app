import React, { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { colors } from "../theme";

function buildStatusCopy(mission) {
  if (!mission) return "Waiting for a dispatch to start live tracking.";
  if (mission.phase === "EN ROUTE TO INCIDENT")   return `Driver is heading toward ${mission.incidentLabel}.`;
  if (mission.phase === "AT INCIDENT LOCATION")   return `Unit has arrived at ${mission.incidentLabel}.`;
  if (mission.phase === "RETURNING TO BASE")      return `Driver is returning from scene to ${mission.stationName}.`;
  if (mission.phase === "MISSION COMPLETE")       return `${mission.stationName} is back online.`;
  return `${mission.stationName} is queued for ${mission.incidentLabel}.`;
}

function makeMissionMapHTML({ mission, accent }) {
  const route = mission?.route || [];

  // Station marker
  const stationLat  = mission?.stationLatitude  || 12.3076;
  const stationLon  = mission?.stationLongitude || 76.6556;
  // Incident marker
  const incidentLat = mission?.incidentLatitude  || 12.325;
  const incidentLon = mission?.incidentLongitude || 76.665;

  // Route polyline coords [[lat, lon], ...]
  const routeCoords = route.length >= 2
    ? route.map(p => `[${p.latitude}, ${p.longitude}]`).join(",")
    : `[${stationLat}, ${stationLon}],[${incidentLat}, ${incidentLon}]`;

  // Center map between station and incident
  const centerLat = (stationLat + incidentLat) / 2;
  const centerLon = (stationLon + incidentLon) / 2;

  // Vehicle progress
  const progress  = mission?.progressPct || 0;
  const phase     = mission?.phase || "";
  let vehicleLat  = stationLat;
  let vehicleLon  = stationLon;

  if (route.length >= 2) {
    const allPts = route;
    const totalSeg = allPts.length - 1;
    let t;
    if (phase === "EN ROUTE TO INCIDENT")  t = (progress / 100) * totalSeg;
    else if (phase === "AT INCIDENT LOCATION") t = totalSeg;
    else if (phase === "RETURNING TO BASE") t = totalSeg * (1 - progress / 100);
    else t = 0;
    t = Math.max(0, Math.min(totalSeg, t));
    const segIdx = Math.min(Math.floor(t), totalSeg - 1);
    const frac = t - segIdx;
    const pA = allPts[segIdx];
    const pB = allPts[segIdx + 1] || allPts[segIdx];
    vehicleLat = pA.latitude  + (pB.latitude  - pA.latitude)  * frac;
    vehicleLon = pA.longitude + (pB.longitude - pA.longitude) * frac;
  }

  const vehicleEmoji = phase.includes("POLICE") ? "🚓" : phase.includes("FIRE") ? "🚒" : "🚑";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; background: #060e1c; }
    .leaflet-tile-pane { filter: invert(1) hue-rotate(200deg) saturate(0.5) brightness(0.8); }
    .leaflet-control-attribution { display: none; }
  </style>
</head>
<body>
<div id="map"></div>
<script>
  var map = L.map('map', { zoomControl: true, attributionControl: false });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map);
  map.setView([${centerLat}, ${centerLon}], 14);

  // Route polyline
  var routeCoords = [${routeCoords}];
  if (routeCoords.length >= 2) {
    L.polyline(routeCoords, { color: '${accent}', weight: 5, opacity: 0.85, dashArray: '12 6' }).addTo(map);
  }

  // Station marker
  var stationIcon = L.divIcon({
    className: '',
    html: '<div style="background:#2ee6a6;width:18px;height:18px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 10px #2ee6a655;"></div>',
    iconSize: [18, 18], iconAnchor: [9, 9]
  });
  L.marker([${stationLat}, ${stationLon}], { icon: stationIcon })
    .addTo(map)
    .bindPopup('<b>${mission?.stationName || "Station"}</b>');

  // Incident marker
  var incidentIcon = L.divIcon({
    className: '',
    html: '<div style="background:${accent};width:22px;height:22px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 14px ${accent}88;"></div>',
    iconSize: [22, 22], iconAnchor: [11, 11]
  });
  L.marker([${incidentLat}, ${incidentLon}], { icon: incidentIcon })
    .addTo(map)
    .bindPopup('<b>${mission?.incidentLabel || "Incident"}</b>');

  // Vehicle marker
  var vehicleIcon = L.divIcon({
    className: '',
    html: '<div style="font-size:26px;line-height:1;filter:drop-shadow(0 2px 6px #000a);">🚑</div>',
    iconSize: [30, 30], iconAnchor: [15, 15]
  });
  var vehicleMarker = L.marker([${vehicleLat}, ${vehicleLon}], { icon: vehicleIcon }).addTo(map);
</script>
</body>
</html>`;
}

export function SharedMapCard({ mission, traffic, accent = "#ff5a5f", title }) {
  const webRef = useRef(null);
  const htmlRef = useRef("");

  // Rebuild HTML when mission changes and inject update script
  const newHtml = makeMissionMapHTML({ mission, accent });

  useEffect(() => {
    if (!webRef.current || !mission) return;
    // Instead of full reload, inject a JS update for vehicle position
    const r  = mission?.route || [];
    const p  = mission?.progressPct || 0;
    const ph = mission?.phase || "";
    const totalSeg = r.length - 1;
    let t = 0;
    if (r.length >= 2) {
      if (ph === "EN ROUTE TO INCIDENT")   t = (p / 100) * totalSeg;
      else if (ph === "AT INCIDENT LOCATION") t = totalSeg;
      else if (ph === "RETURNING TO BASE") t = totalSeg * (1 - p / 100);
      t = Math.max(0, Math.min(totalSeg, t));
      const si = Math.min(Math.floor(t), totalSeg - 1);
      const fr = t - si;
      const pA = r[si];
      const pB = r[si + 1] || r[si];
      const vLat = pA.latitude  + (pB.latitude  - pA.latitude)  * fr;
      const vLon = pA.longitude + (pB.longitude - pA.longitude) * fr;
      webRef.current.injectJavaScript(
        `if(typeof vehicleMarker!=='undefined'){vehicleMarker.setLatLng([${vLat},${vLon}]);} true;`
      );
    }
  }, [mission?.progressPct, mission?.phase]);

  return (
    <View style={styles.panel}>
      <Text style={styles.sectionTitle}>{title}</Text>

      <View style={styles.mapShell}>
        <WebView
          ref={webRef}
          originWhitelist={["*"]}
          source={{ html: newHtml }}
          style={{ flex: 1, backgroundColor: "#060e1c" }}
          scrollEnabled={false}
          javaScriptEnabled
          key={mission?.stationId ?? "no-mission"}  // remount on new mission
        />

        {/* Floating status card */}
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>{mission?.phase || "STANDBY"}</Text>
          <Text style={styles.statusCopy}>{buildStatusCopy(mission)}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${mission?.progressPct || 0}%`, backgroundColor: accent }]} />
          </View>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryChip}>
          <Text style={styles.summaryLabel}>Traffic</Text>
          <Text style={styles.summaryValue}>{traffic?.[0]?.status || "LIGHT"}</Text>
        </View>
        <View style={styles.summaryChip}>
          <Text style={styles.summaryLabel}>ETA</Text>
          <Text style={styles.summaryValue}>{mission?.etaSeconds || 0}s</Text>
        </View>
        <View style={styles.summaryChip}>
          <Text style={styles.summaryLabel}>Progress</Text>
          <Text style={styles.summaryValue}>{mission?.progressPct || 0}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel:        { backgroundColor: colors.cardMuted, borderRadius: 24, padding: 18 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "800", marginBottom: 14 },
  mapShell:     { height: 280, borderRadius: 22, overflow: "hidden", borderWidth: 1, borderColor: "#223b61", position: "relative" },

  statusCard:    { position: "absolute", left: 12, right: 12, bottom: 12, backgroundColor: "#0d1a2fee", borderRadius: 16, padding: 12 },
  statusTitle:   { color: colors.text, fontWeight: "900", marginBottom: 4 },
  statusCopy:    { color: colors.textMuted, lineHeight: 18, fontSize: 12, marginBottom: 10 },
  progressTrack: { height: 6, borderRadius: 999, overflow: "hidden", backgroundColor: "#1b2b48" },
  progressFill:  { height: "100%", borderRadius: 999 },

  summaryRow:   { flexDirection: "row", gap: 10, marginTop: 14 },
  summaryChip:  { flex: 1, backgroundColor: "#0c1628", borderRadius: 16, padding: 12 },
  summaryLabel: { color: colors.textMuted, fontSize: 12, marginBottom: 4 },
  summaryValue: { color: colors.text, fontWeight: "800" },
});
