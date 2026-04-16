import React, { useRef, useState } from "react";
import {
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { WebView } from "react-native-webview";
import { colors } from "../theme";

// Mysore city center
const MYSORE_CENTER = { lat: 12.3051, lon: 76.6551 };
const DEFAULT_ZOOM = 13;
const FULLSCREEN_ZOOM = 14;

function makeLeafletHTML({ lat, lon, zoom, pinLat, pinLon, readonly, accent }) {
  const pinInit = pinLat && pinLon
    ? `
      marker = L.marker([${pinLat}, ${pinLon}], { icon: pinIcon, draggable: ${!readonly} }).addTo(map);
      marker.on('dragend', function(e) {
        var p = e.target.getLatLng();
        window.ReactNativeWebView.postMessage(JSON.stringify({ lat: p.lat, lon: p.lng }));
      });
    `
    : "";

  const tapHandler = readonly ? "" : `
    map.on('click', function(e) {
      if (marker) map.removeLayer(marker);
      marker = L.marker(e.latlng, { icon: pinIcon, draggable: true }).addTo(map);
      marker.on('dragend', function(ev) {
        var p = ev.target.getLatLng();
        window.ReactNativeWebView.postMessage(JSON.stringify({ lat: p.lat, lon: p.lng }));
      });
      window.ReactNativeWebView.postMessage(JSON.stringify({ lat: e.latlng.lat, lon: e.latlng.lng }));
    });
  `;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; background: #060e1c; }
    .leaflet-tile-pane { filter: invert(1) hue-rotate(200deg) saturate(0.6) brightness(0.85); }
    .crosshair {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      pointer-events: none; z-index: 1000; opacity: 0.5;
      font-size: 28px; color: ${accent};
    }
  </style>
</head>
<body>
  <div id="map"></div>
  ${!readonly ? '<div class="crosshair">+</div>' : ''}
  <script>
    var map = L.map('map', { zoomControl: true, attributionControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);
    map.setView([${lat}, ${lon}], ${zoom});

    var pinIcon = L.divIcon({
      className: '',
      html: '<div style="width:28px;height:28px;background:${accent};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.6);"></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    });

    var marker = null;
    ${pinInit}
    ${tapHandler}
  </script>
</body>
</html>`;
}

export function IncidentMapPicker({ accent = "#ff5a5f", onLocationSelect, selectedLocation }) {
  const [pin,        setPin]        = useState(selectedLocation || null);
  const [tempPin,    setTempPin]    = useState(null);
  const [fullscreen, setFullscreen] = useState(false);
  const webRef   = useRef(null);
  const fsWebRef = useRef(null);

  function handleSmallMsg(event) {
    try {
      const { lat, lon } = JSON.parse(event.nativeEvent.data);
      const loc = { latitude: lat, longitude: lon };
      setPin(loc);
      onLocationSelect(loc);
    } catch (_) {}
  }

  function handleFsMsg(event) {
    try {
      const { lat, lon } = JSON.parse(event.nativeEvent.data);
      setTempPin({ latitude: lat, longitude: lon });
    } catch (_) {}
  }

  function openFullscreen() {
    setTempPin(pin);
    setFullscreen(true);
  }

  function handleConfirm() {
    if (tempPin) {
      setPin(tempPin);
      onLocationSelect(tempPin);
    }
    setFullscreen(false);
  }

  const smallHtml = makeLeafletHTML({
    lat: MYSORE_CENTER.lat, lon: MYSORE_CENTER.lon, zoom: DEFAULT_ZOOM,
    pinLat: pin?.latitude, pinLon: pin?.longitude,
    readonly: false, accent,
  });

  const fsHtml = makeLeafletHTML({
    lat: pin?.latitude || MYSORE_CENTER.lat,
    lon: pin?.longitude || MYSORE_CENTER.lon,
    zoom: FULLSCREEN_ZOOM,
    pinLat: tempPin?.latitude, pinLon: tempPin?.longitude,
    readonly: false, accent,
  });

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.label}>📍 Incident Location</Text>
        <View style={styles.headerActions}>
          {pin && (
            <View style={[styles.coordBadge, { borderColor: accent }]}>
              <Text style={[styles.coordText, { color: accent }]}>
                {pin.latitude.toFixed(4)}, {pin.longitude.toFixed(4)}
              </Text>
            </View>
          )}
          <Pressable
            style={[styles.fullscreenBtn, { borderColor: accent + "66", backgroundColor: accent + "18" }]}
            onPress={openFullscreen}
          >
            <Text style={[styles.fullscreenBtnTxt, { color: accent }]}>⤢ Fullscreen</Text>
          </Pressable>
        </View>
      </View>

      {/* Inline real map */}
      <View style={styles.mapShell}>
        <WebView
          ref={webRef}
          originWhitelist={["*"]}
          source={{ html: smallHtml }}
          onMessage={handleSmallMsg}
          style={{ flex: 1, backgroundColor: "#060e1c" }}
          scrollEnabled={false}
          javaScriptEnabled
        />
        {!pin && (
          <View pointerEvents="none" style={styles.tapHint}>
            <Text style={styles.tapHintText}>Tap the map to drop a pin</Text>
          </View>
        )}
      </View>

      {/* Coord strip */}
      {pin && (
        <View style={[styles.detailStrip, { borderColor: accent + "44" }]}>
          <View style={styles.detailItem}>
            <Text style={styles.detailKey}>LAT</Text>
            <Text style={[styles.detailVal, { color: accent }]}>{pin.latitude.toFixed(5)}°</Text>
          </View>
          <View style={styles.detailDivider} />
          <View style={styles.detailItem}>
            <Text style={styles.detailKey}>LON</Text>
            <Text style={[styles.detailVal, { color: accent }]}>{pin.longitude.toFixed(5)}°</Text>
          </View>
          <View style={styles.detailDivider} />
          <Pressable onPress={() => { setPin(null); onLocationSelect(null); }} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕ Clear</Text>
          </Pressable>
        </View>
      )}

      {/* ── Fullscreen Modal ─────────────────────────────────────────────── */}
      <Modal visible={fullscreen} animationType="slide" statusBarTranslucent>
        <View style={styles.fsContainer}>
          {/* Header */}
          <View style={styles.fsHeader}>
            <View>
              <Text style={styles.fsTitle}>📍 Select Incident Location</Text>
              <Text style={styles.fsHint}>Tap the map · Drag the pin to adjust</Text>
            </View>
            <Pressable onPress={() => setFullscreen(false)} style={styles.fsCloseBtn}>
              <Text style={styles.fsCloseTxt}>✕</Text>
            </Pressable>
          </View>

          {/* Full-screen real map */}
          <View style={{ flex: 1 }}>
            <WebView
              ref={fsWebRef}
              originWhitelist={["*"]}
              source={{ html: fsHtml }}
              onMessage={handleFsMsg}
              style={{ flex: 1, backgroundColor: "#060e1c" }}
              javaScriptEnabled
            />
          </View>

          {/* Bottom bar */}
          <View style={[styles.fsBottom, { borderTopColor: accent + "33" }]}>
            {tempPin ? (
              <View style={[styles.fsCoordBox, { backgroundColor: accent + "18", borderColor: accent + "55" }]}>
                <Text style={[styles.fsCoordLabel, { color: accent }]}>PINNED LOCATION</Text>
                <Text style={[styles.fsCoordValue, { color: accent }]}>
                  {tempPin.latitude.toFixed(5)}°  ·  {tempPin.longitude.toFixed(5)}°
                </Text>
              </View>
            ) : (
              <View style={styles.fsCoordBox}>
                <Text style={styles.fsTapHint}>👆  Tap anywhere on the map to mark the incident</Text>
              </View>
            )}
            <View style={styles.fsBtnRow}>
              <Pressable style={styles.fsCancelBtn} onPress={() => setFullscreen(false)}>
                <Text style={styles.fsCancelTxt}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.fsConfirmBtn, { backgroundColor: accent, opacity: tempPin ? 1 : 0.4 }]}
                onPress={handleConfirm}
                disabled={!tempPin}
              >
                <Text style={styles.fsConfirmTxt}>✓  Confirm Location</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper:      { gap: 10, marginBottom: 4 },
  headerRow:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerActions:{ flexDirection: "row", alignItems: "center", gap: 8 },
  label:        { color: colors.text, fontWeight: "800", fontSize: 14 },
  coordBadge:   { borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  coordText:    { fontSize: 10, fontWeight: "700", letterSpacing: 0.3 },
  fullscreenBtn:{ borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  fullscreenBtnTxt: { fontSize: 12, fontWeight: "700" },

  mapShell: { height: 240, borderRadius: 18, overflow: "hidden", borderWidth: 1, borderColor: "#1d3560" },
  tapHint:  { position: "absolute", bottom: 10, alignSelf: "center", backgroundColor: "#0a152799", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  tapHintText: { color: "#97a8c4", fontSize: 12, fontWeight: "600" },

  detailStrip:   { flexDirection: "row", alignItems: "center", backgroundColor: "#0a1527", borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  detailItem:    { flex: 1, alignItems: "center" },
  detailKey:     { color: colors.textMuted, fontSize: 9, fontWeight: "700", letterSpacing: 1, marginBottom: 2 },
  detailVal:     { fontSize: 12, fontWeight: "800" },
  detailDivider: { width: 1, height: 28, backgroundColor: "#1d3356", marginHorizontal: 8 },
  clearBtn:      { paddingHorizontal: 10, paddingVertical: 4 },
  clearText:     { color: colors.textMuted, fontSize: 11, fontWeight: "700" },

  // Fullscreen
  fsContainer: { flex: 1, backgroundColor: "#060e1c" },
  fsHeader:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 52, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: "#1d3456" },
  fsTitle:     { color: "#f6f8ff", fontWeight: "800", fontSize: 16 },
  fsHint:      { color: "#97a8c4", fontSize: 11, marginTop: 2 },
  fsCloseBtn:  { width: 36, height: 36, borderRadius: 18, backgroundColor: "#0c1a30", alignItems: "center", justifyContent: "center" },
  fsCloseTxt:  { color: "#97a8c4", fontWeight: "700", fontSize: 16 },
  fsBottom:    { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 32, borderTopWidth: 1, gap: 14, backgroundColor: "#060e1c" },
  fsCoordBox:  { borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, borderColor: "transparent" },
  fsCoordLabel:{ fontSize: 9, fontWeight: "800", letterSpacing: 1.5, marginBottom: 4 },
  fsCoordValue:{ fontSize: 15, fontWeight: "800" },
  fsTapHint:   { color: "#97a8c4", fontSize: 13, textAlign: "center", paddingVertical: 8 },
  fsBtnRow:    { flexDirection: "row", gap: 12 },
  fsCancelBtn: { flex: 1, borderWidth: 1, borderColor: "#ffffff22", borderRadius: 18, paddingVertical: 15, alignItems: "center" },
  fsCancelTxt: { color: "#97a8c4", fontWeight: "700", fontSize: 15 },
  fsConfirmBtn:{ flex: 2, borderRadius: 18, paddingVertical: 15, alignItems: "center" },
  fsConfirmTxt:{ color: "#08111f", fontWeight: "900", fontSize: 15 },
});
