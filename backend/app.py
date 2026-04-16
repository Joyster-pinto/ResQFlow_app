"""
ResQFlow Mobile — Standalone Flask API
========================================
A self-contained backend for the ResQFlow mobile app.
Runs on port 5001 (separate from the main web app on 5000).

Start with:  python app.py
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from database import init_db, get_connection
import threading
import time
import math

app = Flask(__name__)
CORS(app)  # Allow Android emulator cross-origin requests

# ─── In-memory mission state (same pattern as existing app) ──────────────────
_mission = None
_mission_timer = None
_mission_logs = []
_leave_event = threading.Event()
_offer_timer = None           # auto-reassign countdown
ACCEPT_TIMEOUT = 60           # seconds before auto-reassign


def _stamp(label, sid=None):
    import datetime
    import uuid
    return {
        "id":    str(uuid.uuid4()),
        "at":    datetime.datetime.now().strftime("%I:%M %p"),
        "label": label,
        "stationId": sid
    }


def _clear_timer():
    global _mission_timer
    if _mission_timer:
        _mission_timer.cancel()
        _mission_timer = None


def _cancel_offer_timer():
    global _offer_timer
    if _offer_timer:
        _offer_timer.cancel()
        _offer_timer = None


def _auto_reassign():
    """Called after ACCEPT_TIMEOUT if driver hasn't accepted — pick next nearest station."""
    global _mission
    if not _mission or _mission.get("phase") != "PENDING DRIVER":
        return

    current_sid = _mission["stationId"]
    service_type = _mission.get("stationType", "HOSPITAL")
    inc_lat = _mission["incidentLatitude"]
    inc_lon = _mission["incidentLongitude"]

    _mission_logs.insert(0, _stamp(
        f"No response from {_mission['stationName']}. Auto-reassigning to next station...",
        current_sid
    ))

    # Restore vehicle at old station
    _restore_vehicle(current_sid)

    # Find next nearest available station (excluding current)
    try:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute(
            "SELECT * FROM stations WHERE type=? AND vehicles_available>0 AND id!=? ORDER BY vehicles_available DESC",
            (service_type, current_sid)
        )
        candidates = [dict(r) for r in cur.fetchall()]
        conn.close()
    except Exception as e:
        print(f"[AUTO-REASSIGN] DB error: {e}")
        return

    if not candidates:
        _mission_logs.insert(0, _stamp("No other stations available. Mission cancelled.", None))
        _mission["phase"] = "NO UNITS AVAILABLE"
        return

    # Pick nearest
    station = min(candidates, key=lambda s: math.sqrt(
        (s["latitude"] - inc_lat) ** 2 + (s["longitude"] - inc_lon) ** 2
    ))

    # Decrement vehicle at new station
    try:
        conn = get_connection()
        conn.execute("UPDATE stations SET vehicles_available=vehicles_available-1 WHERE id=?", (station["id"],))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"[AUTO-REASSIGN] Decrement error: {e}")

    start = {"latitude": station["latitude"], "longitude": station["longitude"]}
    incident = {"latitude": inc_lat, "longitude": inc_lon}

    _mission["stationId"]        = station["id"]
    _mission["stationName"]      = station["name"]
    _mission["stationType"]      = station["type"]
    _mission["stationLatitude"]  = station["latitude"]
    _mission["stationLongitude"] = station["longitude"]
    _mission["route"]            = _build_route(start, incident)
    _mission["phase"]            = "PENDING DRIVER"
    _mission["progressPct"]      = 0
    _mission["etaSeconds"]       = 0
    _mission["speed"]            = 0

    try:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("SELECT name, phone, vehicle_number FROM personnel WHERE role='driver' AND station_id=?", (station["id"],))
        driver_row = cur.fetchone()
        conn.close()
        _mission["driverName"] = driver_row[0] if driver_row else "Unknown"
        _mission["driverPhone"] = driver_row[1] if driver_row else "—"
        _mission["vehicleNumber"] = driver_row[2] if driver_row else "—"
    except:
        _mission["driverName"] = "Unknown"
        _mission["driverPhone"] = "—"
        _mission["vehicleNumber"] = "—"


    _mission_logs.insert(0, _stamp(
        f"Mission re-assigned to {station['name']}. Awaiting driver confirmation...",
        station['id']
    ))

    # Restart the offer timer for the new station
    _start_offer_timer()


def _start_offer_timer():
    global _offer_timer
    _cancel_offer_timer()
    _offer_timer = threading.Timer(ACCEPT_TIMEOUT, _auto_reassign)
    _offer_timer.daemon = True
    _offer_timer.start()


def _advance_mission():
    global _mission, _mission_timer

    def tick():
        global _mission
        if not _mission:
            return

        if _mission["phase"] == "EN ROUTE TO INCIDENT":
            _mission["progressPct"] = min(100, _mission["progressPct"] + 14)
            _mission["etaSeconds"]  = max(0, _mission["etaSeconds"] - 22)
            _mission["speed"]       = 54 + int((time.time() * 7) % 18)

            if _mission["progressPct"] >= 100:
                _mission["phase"]        = "AT INCIDENT LOCATION"
                _mission["speed"]        = 0
                _mission["awaitingLeave"] = True
                _mission["etaSeconds"]   = 0
                _mission_logs.insert(0, _stamp(f"Unit reached {_mission['incidentLabel']}.", _mission["stationId"]))
                _save_mission_to_db()
                return  # stop recurring — wait for leave_scene

            _mission_timer = threading.Timer(2.2, tick)
            _mission_timer.daemon = True
            _mission_timer.start()

        elif _mission["phase"] == "RETURNING TO BASE":
            _mission["progressPct"] = min(100, _mission["progressPct"] + 20)
            _mission["etaSeconds"]  = max(0, _mission["etaSeconds"] - 18)
            _mission["speed"]       = 42 + int((time.time() * 5) % 12)

            if _mission["progressPct"] >= 100:
                _mission["phase"] = "MISSION COMPLETE"
                _mission["speed"] = 0
                _mission_logs.insert(0, _stamp(f"Mission complete. {_mission['stationName']} is back online.", _mission["stationId"]))
                _restore_vehicle(_mission["stationId"])
                _save_mission_to_db()
                return

            _mission_timer = threading.Timer(2.2, tick)
            _mission_timer.daemon = True
            _mission_timer.start()

    _mission_timer = threading.Timer(2.2, tick)
    _mission_timer.daemon = True
    _mission_timer.start()


def _restore_vehicle(station_id):
    try:
        conn = get_connection()
        conn.execute(
            "UPDATE stations SET vehicles_available = vehicles_available + 1 WHERE id = ?",
            (station_id,)
        )
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"[DB] Error restoring vehicle: {e}")


def _save_mission_to_db():
    if not _mission:
        return
    try:
        conn = get_connection()
        conn.execute(
            """INSERT OR IGNORE INTO missions
               (station_id, station_name, incident_label, notes, priority,
                incident_lat, incident_lon, phase)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                _mission.get("stationId"),
                _mission.get("stationName"),
                _mission.get("incidentLabel"),
                _mission.get("notes"),
                _mission.get("priority"),
                _mission.get("incidentLatitude"),
                _mission.get("incidentLongitude"),
                _mission.get("phase"),
            )
        )
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"[DB] Error saving mission: {e}")


def _build_route(start, end):
    """Generate a route between two GPS points using OSRM road networks."""
    import urllib.request
    import json
    
    url = f"http://router.project-osrm.org/route/v1/driving/{start['longitude']},{start['latitude']};{end['longitude']},{end['latitude']}?overview=simplified&geometries=geojson"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'ResQFlowMobile/1.0'})
        with urllib.request.urlopen(req, timeout=5) as response:
            data = json.loads(response.read().decode())
            if data['code'] == 'Ok':
                coords = data['routes'][0]['geometry']['coordinates']
                return [{"latitude": lat, "longitude": lon} for lon, lat in coords]
    except Exception as e:
        print(f"[OSRM] Routing error: {e}")
        
    # Fallback to straight line
    return [
        {"latitude": start["latitude"], "longitude": start["longitude"]},
        {"latitude": end["latitude"], "longitude": end["longitude"]}
    ]


# ─── Helpers ─────────────────────────────────────────────────────────────────

TYPE_MAP = {
    "medical": "HOSPITAL",
    "fire":    "FIRE_STATION",
    "police":  "POLICE_STATION",
}

TYPE_REVERSE = {v: k for k, v in TYPE_MAP.items()}


# ─── Routes ──────────────────────────────────────────────────────────────────

@app.route("/api/login", methods=["POST"])
def api_login():
    data     = request.get_json(force=True) or {}
    username = data.get("username", "").strip()
    password = data.get("password", "").strip()
    role     = data.get("role", "").strip().upper()

    if not all([username, password, role]):
        return jsonify({"ok": False, "message": "Username, password and role are required."})

    conn = get_connection()
    cur  = conn.cursor()
    cur.execute(
        "SELECT * FROM users WHERE username=? AND password=? AND role=?",
        (username, password, role)
    )
    user = cur.fetchone()
    conn.close()

    if not user:
        return jsonify({"ok": False, "message": "Invalid credentials for this role."})

    user_dict = dict(user)
    _mission_logs.insert(0, _stamp(f"{user_dict['label']} signed into the operations deck.", user_dict["station_id"]))

    return jsonify({
        "ok":          True,
        "role":        user_dict["role"].lower(),
        "username":    user_dict["username"],
        "full_name":   user_dict["full_name"],
        "label":       user_dict["label"],
        "serviceType": user_dict["service_type"],
        "stationId":   user_dict["station_id"],
        "user":        {
            "username":    user_dict["username"],
            "full_name":   user_dict["full_name"],
            "label":       user_dict["label"],
            "serviceType": user_dict["service_type"],
            "stationId":   user_dict["station_id"],
        }
    })


@app.route("/api/stations", methods=["GET"])
def api_stations():
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("SELECT * FROM stations ORDER BY type, name")
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()

    # Normalise type for mobile app
    for row in rows:
        row["type"] = TYPE_REVERSE.get(row["type"], row["type"].lower())

    return jsonify(rows)


@app.route("/api/personnel", methods=["GET"])
def api_personnel():
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("SELECT * FROM personnel ORDER BY service_type, role, name")
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify(rows)


@app.route("/api/status", methods=["GET"])
def api_status():
    data = dict(_mission) if _mission else None
    if data and _offer_timer and _mission and _mission.get("phase") == "PENDING DRIVER":
        # Include remaining seconds so mobile app can show the same countdown
        data["offerSecondsLeft"] = ACCEPT_TIMEOUT
    return jsonify(data)


@app.route("/api/logs", methods=["GET"])
def api_logs():
    role = request.args.get("role")
    sid_str = request.args.get("stationId")
    if role == "dispatcher":
        return jsonify(_mission_logs)
    
    if sid_str and sid_str.isdigit():
        target_sid = int(sid_str)
        filtered = [l for l in _mission_logs if l.get("stationId") == target_sid]
        return jsonify(filtered)
        
    # fallback
    return jsonify([])


@app.route("/api/missions", methods=["GET"])
def api_missions():
    sid_str = request.args.get("stationId")
    if not sid_str or not sid_str.isdigit():
        return jsonify([])
    target_sid = int(sid_str)
    
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT m.*, p.name as driver_name, p.vehicle_number 
        FROM missions m 
        LEFT JOIN personnel p ON p.station_id = m.station_id AND p.role='driver' 
        WHERE m.station_id=? AND m.phase='MISSION COMPLETE' 
        ORDER BY m.id DESC LIMIT 10
    """, (target_sid,))
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return jsonify(rows)


@app.route("/api/dispatch", methods=["POST"])
def api_dispatch():
    global _mission
    data         = request.get_json(force=True) or {}
    service_type = data.get("serviceType", "medical")
    incident_label = data.get("incidentLabel", "Unnamed Incident")
    notes        = data.get("notes", "")
    priority     = data.get("priority", "HIGH")
    picked_loc   = data.get("incidentLocation")   # may be None

    db_type = TYPE_MAP.get(service_type, "HOSPITAL")

    conn = get_connection()
    cur  = conn.cursor()
    cur.execute(
        "SELECT * FROM stations WHERE type=? AND vehicles_available>0 ORDER BY vehicles_available DESC",
        (db_type,)
    )
    stations = [dict(r) for r in cur.fetchall()]

    if not stations:
        conn.close()
        return jsonify({"ok": False, "message": "No vehicles available at any station."})

    # If a map pin was dropped, pick nearest station; otherwise pick first available
    if picked_loc and picked_loc.get("latitude") and picked_loc.get("longitude"):
        inc_lat, inc_lon = picked_loc["latitude"], picked_loc["longitude"]
        station = min(stations, key=lambda s: math.sqrt(
            (s["latitude"] - inc_lat) ** 2 + (s["longitude"] - inc_lon) ** 2
        ))
    else:
        station = stations[0]
        inc_lat = round(station["latitude"]  + 0.018, 4)
        inc_lon = round(station["longitude"] + 0.012, 4)

    # Reduce vehicle count
    conn.execute(
        "UPDATE stations SET vehicles_available=vehicles_available-1 WHERE id=?",
        (station["id"],)
    )
    
    # Fetch assigned driver info
    cur.execute("SELECT name, phone, vehicle_number FROM personnel WHERE role='driver' AND station_id=?", (station["id"],))
    driver_row = cur.fetchone()
    driver_name = driver_row[0] if driver_row else "Unknown"
    driver_phone = driver_row[1] if driver_row else "—"
    vehicle_num = driver_row[2] if driver_row else "—"

    conn.commit()
    conn.close()

    incident = {"latitude": inc_lat, "longitude": inc_lon}
    start    = {"latitude": station["latitude"], "longitude": station["longitude"]}

    _mission = {
        "stationId":         station["id"],
        "stationName":       station["name"],
        "stationType":       station["type"],
        "stationLatitude":   station["latitude"],
        "stationLongitude":  station["longitude"],
        "incidentLabel":     incident_label,
        "notes":             notes,
        "priority":          priority,
        "incidentLatitude":  inc_lat,
        "incidentLongitude": inc_lon,
        "route":             _build_route(start, incident),
        "phase":             "PENDING DRIVER",
        "speed":             0,
        "etaSeconds":        0,
        "progressPct":       0,
        "awaitingLeave":     False,
        "driverName":        driver_name,
        "driverPhone":       driver_phone,
        "vehicleNumber":     vehicle_num,
    }

    _mission_logs.insert(
        0,
        _stamp(f"Dispatcher opened {priority} priority mission \"{incident_label}\" → {station['name']}.", station['id'])
    )

    # Start the acceptance countdown — auto-reassign if no driver responds in time
    _start_offer_timer()

    return jsonify({"ok": True, "message": f"Mission dispatched to {station['name']}."})


@app.route("/api/start_mission", methods=["POST"])
def api_start_mission():
    global _mission
    if not _mission:
        return jsonify({"ok": False, "message": "No active mission."})

    _mission["phase"]       = "EN ROUTE TO INCIDENT"
    _mission["progressPct"] = 4
    _mission["etaSeconds"]  = 180
    _mission["speed"]       = 48
    _leave_event.clear()
    _cancel_offer_timer()   # driver accepted — stop auto-reassign countdown
    _mission_logs.insert(0, _stamp(f"Driver departed {_mission['stationName']} for {_mission['incidentLabel']}.", _mission["stationId"]))
    _advance_mission()
    return jsonify({"ok": True})


@app.route("/api/leave_scene", methods=["POST"])
def api_leave_scene():
    global _mission
    if not _mission:
        return jsonify({"ok": False, "message": "No active mission."})

    _clear_timer()
    _mission["phase"]        = "RETURNING TO BASE"
    _mission["progressPct"]  = 6
    _mission["etaSeconds"]   = 110
    _mission["speed"]        = 38
    _mission["awaitingLeave"] = False
    _mission_logs.insert(0, _stamp(f"Driver cleared the scene and is returning to {_mission['stationName']}.", _mission["stationId"]))
    _advance_mission()
    return jsonify({"ok": True})


@app.route("/api/logout", methods=["POST"])
def api_logout():
    # Usually we'd track who logged out, but we'll leave this simple
    return jsonify({"ok": True})


@app.route("/api/health", methods=["GET"])
def api_health():
    return jsonify({"status": "ok", "service": "ResQFlow Mobile API", "port": 5001})


# ─── Boot ─────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 50)
    print("  ResQFlow Mobile API")
    print("  Port: 5001")
    print("=" * 50)
    init_db()
    _mission_logs.append(_stamp("ResQFlow Mobile API server started."))
    app.run(host="0.0.0.0", port=5001, debug=False)
