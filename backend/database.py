"""
ResQFlow Mobile — Database Setup
=================================
Creates and seeds the standalone SQLite database for the mobile app.
Run automatically when the Flask server starts for the first time.
"""
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "resqflow_mobile.db")

# ─── Schema ───────────────────────────────────────────────────────────────────
SCHEMA = """
CREATE TABLE IF NOT EXISTS stations (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    name                TEXT    NOT NULL,
    type                TEXT    NOT NULL CHECK(type IN ('HOSPITAL','FIRE_STATION','POLICE_STATION')),
    address             TEXT,
    latitude            REAL    NOT NULL,
    longitude           REAL    NOT NULL,
    phone               TEXT,
    vehicles_available  INTEGER NOT NULL DEFAULT 0,
    status              TEXT    NOT NULL DEFAULT 'ACTIVE'
);

CREATE TABLE IF NOT EXISTS users (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    username     TEXT    UNIQUE NOT NULL,
    password     TEXT    NOT NULL,
    role         TEXT    NOT NULL CHECK(role IN ('DISPATCHER','DRIVER','MONITOR')),
    service_type TEXT    NOT NULL,
    station_id   INTEGER REFERENCES stations(id),
    full_name    TEXT    NOT NULL,
    label        TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS personnel (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,
    role         TEXT    NOT NULL CHECK(role IN ('driver','monitor')),
    service_type TEXT    NOT NULL,
    station_id   INTEGER NOT NULL REFERENCES stations(id),
    station_name TEXT    NOT NULL,
    phone        TEXT    NOT NULL,
    status       TEXT    NOT NULL DEFAULT 'AVAILABLE',
    vehicle_number TEXT  NOT NULL DEFAULT 'N/A'
);

CREATE TABLE IF NOT EXISTS missions (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    station_id     INTEGER REFERENCES stations(id),
    station_name   TEXT,
    incident_label TEXT    NOT NULL,
    notes          TEXT,
    priority       TEXT    NOT NULL DEFAULT 'HIGH',
    incident_lat   REAL,
    incident_lon   REAL,
    phase          TEXT    NOT NULL DEFAULT 'PENDING DRIVER',
    created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);
"""

# ─── Seed Data ────────────────────────────────────────────────────────────────

STATIONS = [
    # ── Hospitals (12) ────────────────────────────────────────────────────────
    ("K.R. Hospital (Government)",          "HOSPITAL",       "Irwin Road, Mysuru",              12.3050, 76.6551, "+91 821 242 5201", 4),
    ("Cheluvamba Hospital",                 "HOSPITAL",       "Irwin Road, Mysuru",              12.3101, 76.6452, "+91 821 242 5001", 3),
    ("Columbia Asia Hospital Mysore",       "HOSPITAL",       "Hinkal, Mysuru",                  12.3338, 76.6140, "+91 821 404 5000", 3),
    ("JSS Hospital",                        "HOSPITAL",       "Ramanuja Road, Mysuru",           12.3008, 76.5945, "+91 821 254 8325", 4),
    ("Manipal Hospital Mysore",             "HOSPITAL",       "Vijayanagar, Mysuru",             12.3272, 76.6468, "+91 821 422 2222", 3),
    ("Apollo BGS Hospital",                 "HOSPITAL",       "Adichunchanagiri Road, Mysuru",   12.2931, 76.6196, "+91 821 255 0000", 3),
    ("Basappa Memorial Hospital",           "HOSPITAL",       "V.V. Mohalla, Mysuru",            12.3131, 76.6591, "+91 821 242 4600", 2),
    ("Vikram Hospital",                     "HOSPITAL",       "Nazarbad, Mysuru",                12.3044, 76.6611, "+91 821 244 0011", 2),
    ("Government Ayurvedic Hospital",       "HOSPITAL",       "Mysuru Palace Rd, Mysuru",        12.3068, 76.6534, "+91 821 242 0052", 2),
    ("District Hospital Nanjangud Road",    "HOSPITAL",       "Nanjangud Road, Mysuru",          12.2749, 76.6450, "+91 821 248 0021", 3),
    ("Vani Vilas Women & Children Hosp.",   "HOSPITAL",       "Irwin Road, Mysuru",              12.3052, 76.6548, "+91 821 242 5001", 2),
    ("Narayana Multispeciality Hospital",   "HOSPITAL",       "Narayana Health City, Mysuru",    12.3396, 76.6078, "+91 821 422 0000", 3),

    # ── Fire Stations (7) ─────────────────────────────────────────────────────
    ("Mysuru Central Fire Station",         "FIRE_STATION",   "Irwin Road, Mysuru",              12.3076, 76.6556, "+91 821 242 3101", 4),
    ("Vijayanagar Fire Station",            "FIRE_STATION",   "Vijayanagar, Mysuru",             12.3323, 76.6063, "+91 821 241 6101", 3),
    ("Kuvempunagar Fire Station",           "FIRE_STATION",   "Kuvempunagar, Mysuru",            12.3238, 76.6462, "+91 821 251 6101", 3),
    ("Bannimantap Fire Station",            "FIRE_STATION",   "Bannimantap, Mysuru",             12.3181, 76.6285, "+91 821 248 7101", 3),
    ("Hebbal Fire Station",                 "FIRE_STATION",   "Hebbal, Mysuru",                  12.3552, 76.6224, "+91 821 248 5101", 2),
    ("Hootagalli Fire Station",             "FIRE_STATION",   "Hootagalli, Mysuru",              12.2900, 76.5890, "+91 821 258 2101", 2),
    ("Nanjangud Road Fire Post",            "FIRE_STATION",   "Nanjangud Road, Mysuru",          12.2660, 76.6380, "+91 821 257 1101", 2),

    # ── Police Stations (15) ──────────────────────────────────────────────────
    ("Mysuru City Police Headquarters",     "POLICE_STATION", "Nazarbad, Mysuru",                12.3062, 76.6553, "+91 821 242 0100", 5),
    ("Devaraja Police Station",             "POLICE_STATION", "Devaraja Mohalla, Mysuru",        12.3042, 76.6571, "+91 821 242 1100", 4),
    ("Lakshmipuram Police Station",         "POLICE_STATION", "Lakshmipuram, Mysuru",            12.3173, 76.6485, "+91 821 243 1100", 3),
    ("Kuvempunagar Police Station",         "POLICE_STATION", "Kuvempunagar, Mysuru",            12.3249, 76.6449, "+91 821 251 3100", 3),
    ("Nazarbad Police Station",             "POLICE_STATION", "Nazarbad, Mysuru",                12.3093, 76.6390, "+91 821 244 0100", 3),
    ("Jayalakshmipuram Police Station",     "POLICE_STATION", "Jayalakshmipuram, Mysuru",        12.3214, 76.6350, "+91 821 245 1100", 3),
    ("Vijayanagar Police Station",          "POLICE_STATION", "Vijayanagar 4th Stage, Mysuru",   12.3318, 76.6074, "+91 821 241 4100", 3),
    ("Hebbal Police Station",               "POLICE_STATION", "Hebbal, Mysuru",                  12.3582, 76.6231, "+91 821 248 4100", 3),
    ("Bannimantap Police Station",          "POLICE_STATION", "Bannimantap, Mysuru",             12.3178, 76.6258, "+91 821 248 6100", 3),
    ("Bogadi Police Station",               "POLICE_STATION", "Bogadi, Mysuru",                  12.2931, 76.6086, "+91 821 259 3100", 3),
    ("Metagalli Police Station",            "POLICE_STATION", "Metagalli, Mysuru",               12.3411, 76.5890, "+91 821 241 9100", 2),
    ("V.V. Mohalla Police Station",         "POLICE_STATION", "V.V. Mohalla, Mysuru",            12.2986, 76.6567, "+91 821 242 8100", 3),
    ("Krishnamurthypuram Police Station",   "POLICE_STATION", "Krishnamurthypuram, Mysuru",      12.3135, 76.6596, "+91 821 243 5100", 3),
    ("Mandi Mohalla Police Station",        "POLICE_STATION", "Mandi Mohalla, Mysuru",           12.3073, 76.6652, "+91 821 244 7100", 3),
    ("Saraswathipuram Police Station",      "POLICE_STATION", "Saraswathipuram, Mysuru",         12.3268, 76.6579, "+91 821 251 0100", 3),
]

# (username, password, role, service_type, station_name_key, full_name, label)
# station_name_key = None for dispatchers (no station)
USERS_RAW = [
    # ── Dispatchers (3) ──────────────────────────────────────────────────────
    ("dispatch_med",  "Med@108",    "DISPATCHER", "medical", None, "Arjun Mehta",  "Medical Dispatcher"),
    ("dispatch_fire", "Fire@101",   "DISPATCHER", "fire",    None, "Rekha Sharma", "Fire Dispatcher"),
    ("dispatch_pol",  "Police@100", "DISPATCHER", "police",  None, "Sunil Nair",   "Police Dispatcher"),

    # ── Medical Drivers — one per hospital (12) ───────────────────────────────
    ("driver_m01", "Drv@M01", "DRIVER", "medical", "K.R. Hospital (Government)",        "Ravi Kumar",       "KR Hospital Driver"),
    ("driver_m02", "Drv@M02", "DRIVER", "medical", "Cheluvamba Hospital",               "Suresh Nayak",     "Cheluvamba Driver"),
    ("driver_m03", "Drv@M03", "DRIVER", "medical", "Columbia Asia Hospital Mysore",     "Praveen Kumar",    "Columbia Asia Driver"),
    ("driver_m04", "Drv@M04", "DRIVER", "medical", "JSS Hospital",                      "Anand Hegde",      "JSS Hospital Driver"),
    ("driver_m05", "Drv@M05", "DRIVER", "medical", "Manipal Hospital Mysore",           "Kiran Shetty",     "Manipal Hospital Driver"),
    ("driver_m06", "Drv@M06", "DRIVER", "medical", "Apollo BGS Hospital",               "Rajesh Gowda",     "Apollo BGS Driver"),
    ("driver_m07", "Drv@M07", "DRIVER", "medical", "Basappa Memorial Hospital",         "Shiva Raju",       "Basappa Memorial Driver"),
    ("driver_m08", "Drv@M08", "DRIVER", "medical", "Vikram Hospital",                   "Manjunath Rao",    "Vikram Hospital Driver"),
    ("driver_m09", "Drv@M09", "DRIVER", "medical", "Government Ayurvedic Hospital",     "Srinivas Prasad",  "Ayurvedic Hospital Driver"),
    ("driver_m10", "Drv@M10", "DRIVER", "medical", "District Hospital Nanjangud Road",  "Venkatesh Murthy", "District Hospital Driver"),
    ("driver_m11", "Drv@M11", "DRIVER", "medical", "Vani Vilas Women & Children Hosp.", "Satish Kumar",     "Vani Vilas Driver"),
    ("driver_m12", "Drv@M12", "DRIVER", "medical", "Narayana Multispeciality Hospital", "Nagaraj Iyengar",  "Narayana Hospital Driver"),

    # ── Fire Drivers — one per fire station (7) ───────────────────────────────
    ("driver_f01", "Drv@F01", "DRIVER", "fire", "Mysuru Central Fire Station",  "Mahesh Patil",  "Central Fire Driver"),
    ("driver_f02", "Drv@F02", "DRIVER", "fire", "Vijayanagar Fire Station",     "Vinayak Joshi", "Vijayanagar Fire Driver"),
    ("driver_f03", "Drv@F03", "DRIVER", "fire", "Kuvempunagar Fire Station",    "Ramu Nagaraj",  "Kuvempunagar Fire Driver"),
    ("driver_f04", "Drv@F04", "DRIVER", "fire", "Bannimantap Fire Station",     "Girish Shetty", "Bannimantap Fire Driver"),
    ("driver_f05", "Drv@F05", "DRIVER", "fire", "Hebbal Fire Station",          "Vinod Kale",    "Hebbal Fire Driver"),
    ("driver_f06", "Drv@F06", "DRIVER", "fire", "Hootagalli Fire Station",      "Sunil Verma",   "Hootagalli Fire Driver"),
    ("driver_f07", "Drv@F07", "DRIVER", "fire", "Nanjangud Road Fire Post",     "Pradeep Kumar", "Nanjangud Fire Driver"),

    # ── Police Drivers — one per police station (15) ──────────────────────────
    ("driver_p01", "Drv@P01", "DRIVER", "police", "Mysuru City Police Headquarters",   "Deepak Singh",   "Police HQ Driver"),
    ("driver_p02", "Drv@P02", "DRIVER", "police", "Devaraja Police Station",           "Arun Verma",     "Devaraja Driver"),
    ("driver_p03", "Drv@P03", "DRIVER", "police", "Lakshmipuram Police Station",       "Ramesh Rao",     "Lakshmipuram Driver"),
    ("driver_p04", "Drv@P04", "DRIVER", "police", "Kuvempunagar Police Station",       "Sunil Kumar",    "Kuvempunagar Driver"),
    ("driver_p05", "Drv@P05", "DRIVER", "police", "Nazarbad Police Station",           "Sanjay Naik",    "Nazarbad Driver"),
    ("driver_p06", "Drv@P06", "DRIVER", "police", "Jayalakshmipuram Police Station",   "Ajay Kumar",     "Jayalakshmipuram Driver"),
    ("driver_p07", "Drv@P07", "DRIVER", "police", "Vijayanagar Police Station",        "Bhaskar Reddy",  "Vijayanagar Driver"),
    ("driver_p08", "Drv@P08", "DRIVER", "police", "Hebbal Police Station",             "Naveen Raj",     "Hebbal Police Driver"),
    ("driver_p09", "Drv@P09", "DRIVER", "police", "Bannimantap Police Station",        "Ranjit Kumar",   "Bannimantap Driver"),
    ("driver_p10", "Drv@P10", "DRIVER", "police", "Bogadi Police Station",             "Santosh Gowda",  "Bogadi Driver"),
    ("driver_p11", "Drv@P11", "DRIVER", "police", "Metagalli Police Station",          "Krishna Murthy", "Metagalli Driver"),
    ("driver_p12", "Drv@P12", "DRIVER", "police", "V.V. Mohalla Police Station",       "Harish Babu",    "VV Mohalla Driver"),
    ("driver_p13", "Drv@P13", "DRIVER", "police", "Krishnamurthypuram Police Station", "Dinesh Patil",   "Krishnamurthypuram Driver"),
    ("driver_p14", "Drv@P14", "DRIVER", "police", "Mandi Mohalla Police Station",      "Umesh Kumar",    "Mandi Mohalla Driver"),
    ("driver_p15", "Drv@P15", "DRIVER", "police", "Saraswathipuram Police Station",    "Yogesh Shetty",  "Saraswathipuram Driver"),

    # ── Medical Monitors — one per hospital (12) ──────────────────────────────
    ("monitor_m01", "Mon@M01", "MONITOR", "medical", "K.R. Hospital (Government)",        "Priya Sharma",   "KR Hospital Monitor"),
    ("monitor_m02", "Mon@M02", "MONITOR", "medical", "Cheluvamba Hospital",               "Divya Rao",      "Cheluvamba Monitor"),
    ("monitor_m03", "Mon@M03", "MONITOR", "medical", "Columbia Asia Hospital Mysore",     "Anitha Kumar",   "Columbia Asia Monitor"),
    ("monitor_m04", "Mon@M04", "MONITOR", "medical", "JSS Hospital",                      "Suma Prakash",   "JSS Hospital Monitor"),
    ("monitor_m05", "Mon@M05", "MONITOR", "medical", "Manipal Hospital Mysore",           "Lakshmi Devi",   "Manipal Monitor"),
    ("monitor_m06", "Mon@M06", "MONITOR", "medical", "Apollo BGS Hospital",               "Geetha Nair",    "Apollo BGS Monitor"),
    ("monitor_m07", "Mon@M07", "MONITOR", "medical", "Basappa Memorial Hospital",         "Shobha Rani",    "Basappa Memorial Monitor"),
    ("monitor_m08", "Mon@M08", "MONITOR", "medical", "Vikram Hospital",                   "Radha Krishna",  "Vikram Hospital Monitor"),
    ("monitor_m09", "Mon@M09", "MONITOR", "medical", "Government Ayurvedic Hospital",     "Pushpa Kumari",  "Ayurvedic Monitor"),
    ("monitor_m10", "Mon@M10", "MONITOR", "medical", "District Hospital Nanjangud Road",  "Savitha Reddy",  "District Hospital Monitor"),
    ("monitor_m11", "Mon@M11", "MONITOR", "medical", "Vani Vilas Women & Children Hosp.", "Usha Rani",      "Vani Vilas Monitor"),
    ("monitor_m12", "Mon@M12", "MONITOR", "medical", "Narayana Multispeciality Hospital", "Meena Kumari",   "Narayana Monitor"),

    # ── Fire Monitors — one per fire station (7) ──────────────────────────────
    ("monitor_f01", "Mon@F01", "MONITOR", "fire", "Mysuru Central Fire Station", "Seema Joshi",   "Central Fire Monitor"),
    ("monitor_f02", "Mon@F02", "MONITOR", "fire", "Vijayanagar Fire Station",    "Rekha Pillai",  "Vijayanagar Fire Monitor"),
    ("monitor_f03", "Mon@F03", "MONITOR", "fire", "Kuvempunagar Fire Station",   "Anjali Singh",  "Kuvempunagar Monitor"),
    ("monitor_f04", "Mon@F04", "MONITOR", "fire", "Bannimantap Fire Station",    "Vandana Kumar", "Bannimantap Monitor"),
    ("monitor_f05", "Mon@F05", "MONITOR", "fire", "Hebbal Fire Station",         "Mamatha Gowda", "Hebbal Fire Monitor"),
    ("monitor_f06", "Mon@F06", "MONITOR", "fire", "Hootagalli Fire Station",     "Pooja Rao",     "Hootagalli Monitor"),
    ("monitor_f07", "Mon@F07", "MONITOR", "fire", "Nanjangud Road Fire Post",    "Sunita Devi",   "Nanjangud Monitor"),

    # ── Police Monitors — one per police station (15) ─────────────────────────
    ("monitor_p01", "Mon@P01", "MONITOR", "police", "Mysuru City Police Headquarters",   "Kavita Reddy",   "Police HQ Monitor"),
    ("monitor_p02", "Mon@P02", "MONITOR", "police", "Devaraja Police Station",           "Leela Menon",    "Devaraja Monitor"),
    ("monitor_p03", "Mon@P03", "MONITOR", "police", "Lakshmipuram Police Station",       "Anitha Rao",     "Lakshmipuram Monitor"),
    ("monitor_p04", "Mon@P04", "MONITOR", "police", "Kuvempunagar Police Station",       "Nirmala Kumar",  "Kuvempunagar Monitor"),
    ("monitor_p05", "Mon@P05", "MONITOR", "police", "Nazarbad Police Station",           "Sangeetha Raj",  "Nazarbad Monitor"),
    ("monitor_p06", "Mon@P06", "MONITOR", "police", "Jayalakshmipuram Police Station",   "Shweta Nair",    "Jayalakshmipuram Monitor"),
    ("monitor_p07", "Mon@P07", "MONITOR", "police", "Vijayanagar Police Station",        "Rashmi Kumar",   "Vijayanagar Monitor"),
    ("monitor_p08", "Mon@P08", "MONITOR", "police", "Hebbal Police Station",             "Sneha Patil",    "Hebbal Police Monitor"),
    ("monitor_p09", "Mon@P09", "MONITOR", "police", "Bannimantap Police Station",        "Amitha Rao",     "Bannimantap Monitor"),
    ("monitor_p10", "Mon@P10", "MONITOR", "police", "Bogadi Police Station",             "Bhavana Gowda",  "Bogadi Monitor"),
    ("monitor_p11", "Mon@P11", "MONITOR", "police", "Metagalli Police Station",          "Chitra Devi",    "Metagalli Monitor"),
    ("monitor_p12", "Mon@P12", "MONITOR", "police", "V.V. Mohalla Police Station",       "Deepika Kumar",  "VV Mohalla Monitor"),
    ("monitor_p13", "Mon@P13", "MONITOR", "police", "Krishnamurthypuram Police Station", "Esha Reddy",     "Krishnamurthypuram Monitor"),
    ("monitor_p14", "Mon@P14", "MONITOR", "police", "Mandi Mohalla Police Station",      "Farah Malik",    "Mandi Mohalla Monitor"),
    ("monitor_p15", "Mon@P15", "MONITOR", "police", "Saraswathipuram Police Station",    "Gauri Shankar",  "Saraswathipuram Monitor"),
]

# (name, role, service_type, station_name, phone, status)
PERSONNEL = [
    # ── Medical Drivers ───────────────────────────────────────────────────────
    ("Ravi Kumar",       "driver",  "medical", "K.R. Hospital (Government)",        "+91 98432 11034", "AVAILABLE"),
    ("Suresh Nayak",     "driver",  "medical", "Cheluvamba Hospital",               "+91 97314 85623", "AVAILABLE"),
    ("Praveen Kumar",    "driver",  "medical", "Columbia Asia Hospital Mysore",     "+91 94821 33091", "AVAILABLE"),
    ("Anand Hegde",      "driver",  "medical", "JSS Hospital",                      "+91 94482 67891", "OFF DUTY"),
    ("Kiran Shetty",     "driver",  "medical", "Manipal Hospital Mysore",           "+91 96201 54320", "AVAILABLE"),
    ("Rajesh Gowda",     "driver",  "medical", "Apollo BGS Hospital",               "+91 98761 20934", "AVAILABLE"),
    ("Shiva Raju",       "driver",  "medical", "Basappa Memorial Hospital",         "+91 93412 78056", "AVAILABLE"),
    ("Manjunath Rao",    "driver",  "medical", "Vikram Hospital",                   "+91 99234 61782", "AVAILABLE"),
    ("Srinivas Prasad",  "driver",  "medical", "Government Ayurvedic Hospital",     "+91 87654 39012", "ON CALL"),
    ("Venkatesh Murthy", "driver",  "medical", "District Hospital Nanjangud Road",  "+91 96540 82317", "AVAILABLE"),
    ("Satish Kumar",     "driver",  "medical", "Vani Vilas Women & Children Hosp.", "+91 94310 56789", "AVAILABLE"),
    ("Nagaraj Iyengar",  "driver",  "medical", "Narayana Multispeciality Hospital", "+91 98123 47650", "AVAILABLE"),
    # ── Medical Monitors ──────────────────────────────────────────────────────
    ("Priya Sharma",     "monitor", "medical", "K.R. Hospital (Government)",        "+91 80912 34567", "AVAILABLE"),
    ("Divya Rao",        "monitor", "medical", "Cheluvamba Hospital",               "+91 99006 78234", "AVAILABLE"),
    ("Anitha Kumar",     "monitor", "medical", "Columbia Asia Hospital Mysore",     "+91 81234 56098", "AVAILABLE"),
    ("Suma Prakash",     "monitor", "medical", "JSS Hospital",                      "+91 80345 67912", "AVAILABLE"),
    ("Lakshmi Devi",     "monitor", "medical", "Manipal Hospital Mysore",           "+91 82134 90567", "AVAILABLE"),
    ("Geetha Nair",      "monitor", "medical", "Apollo BGS Hospital",               "+91 83412 01256", "AVAILABLE"),
    ("Shobha Rani",      "monitor", "medical", "Basappa Memorial Hospital",         "+91 84560 23178", "AVAILABLE"),
    ("Radha Krishna",    "monitor", "medical", "Vikram Hospital",                   "+91 85671 34289", "AVAILABLE"),
    ("Pushpa Kumari",    "monitor", "medical", "Government Ayurvedic Hospital",     "+91 86782 45390", "AVAILABLE"),
    ("Savitha Reddy",    "monitor", "medical", "District Hospital Nanjangud Road",  "+91 87893 56401", "AVAILABLE"),
    ("Usha Rani",        "monitor", "medical", "Vani Vilas Women & Children Hosp.", "+91 88904 67512", "AVAILABLE"),
    ("Meena Kumari",     "monitor", "medical", "Narayana Multispeciality Hospital", "+91 89015 78623", "AVAILABLE"),
    # ── Fire Drivers ──────────────────────────────────────────────────────────
    ("Mahesh Patil",     "driver",  "fire", "Mysuru Central Fire Station",  "+91 96321 44587", "AVAILABLE"),
    ("Vinayak Joshi",    "driver",  "fire", "Vijayanagar Fire Station",     "+91 97432 55698", "AVAILABLE"),
    ("Ramu Nagaraj",     "driver",  "fire", "Kuvempunagar Fire Station",    "+91 98543 66709", "AVAILABLE"),
    ("Girish Shetty",    "driver",  "fire", "Bannimantap Fire Station",     "+91 88234 19034", "AVAILABLE"),
    ("Vinod Kale",       "driver",  "fire", "Hebbal Fire Station",          "+91 73894 56712", "ON CALL"),
    ("Sunil Verma",      "driver",  "fire", "Hootagalli Fire Station",      "+91 96654 77820", "AVAILABLE"),
    ("Pradeep Kumar",    "driver",  "fire", "Nanjangud Road Fire Post",     "+91 97765 88931", "AVAILABLE"),
    # ── Fire Monitors ─────────────────────────────────────────────────────────
    ("Seema Joshi",      "monitor", "fire", "Mysuru Central Fire Station",  "+91 91256 87345", "AVAILABLE"),
    ("Rekha Pillai",     "monitor", "fire", "Vijayanagar Fire Station",     "+91 92367 98456", "AVAILABLE"),
    ("Anjali Singh",     "monitor", "fire", "Kuvempunagar Fire Station",    "+91 93478 09567", "AVAILABLE"),
    ("Vandana Kumar",    "monitor", "fire", "Bannimantap Fire Station",     "+91 84530 62178", "AVAILABLE"),
    ("Mamatha Gowda",    "monitor", "fire", "Hebbal Fire Station",          "+91 95600 21789", "AVAILABLE"),
    ("Pooja Rao",        "monitor", "fire", "Hootagalli Fire Station",      "+91 96711 32890", "AVAILABLE"),
    ("Sunita Devi",      "monitor", "fire", "Nanjangud Road Fire Post",     "+91 97822 43901", "AVAILABLE"),
    # ── Police Drivers ────────────────────────────────────────────────────────
    ("Deepak Singh",     "driver",  "police", "Mysuru City Police Headquarters",   "+91 94567 23190", "AVAILABLE"),
    ("Arun Verma",       "driver",  "police", "Devaraja Police Station",           "+91 87654 31029", "AVAILABLE"),
    ("Ramesh Rao",       "driver",  "police", "Lakshmipuram Police Station",       "+91 98876 54321", "AVAILABLE"),
    ("Sunil Kumar",      "driver",  "police", "Kuvempunagar Police Station",       "+91 97987 65432", "AVAILABLE"),
    ("Sanjay Naik",      "driver",  "police", "Nazarbad Police Station",           "+91 99871 45630", "PATROL"),
    ("Ajay Kumar",       "driver",  "police", "Jayalakshmipuram Police Station",   "+91 96098 76543", "AVAILABLE"),
    ("Bhaskar Reddy",    "driver",  "police", "Vijayanagar Police Station",        "+91 95109 87654", "AVAILABLE"),
    ("Naveen Raj",       "driver",  "police", "Hebbal Police Station",             "+91 94210 98765", "AVAILABLE"),
    ("Ranjit Kumar",     "driver",  "police", "Bannimantap Police Station",        "+91 93321 09876", "AVAILABLE"),
    ("Santosh Gowda",    "driver",  "police", "Bogadi Police Station",             "+91 92432 10987", "AVAILABLE"),
    ("Krishna Murthy",   "driver",  "police", "Metagalli Police Station",          "+91 91543 21098", "AVAILABLE"),
    ("Harish Babu",      "driver",  "police", "V.V. Mohalla Police Station",       "+91 90654 32109", "AVAILABLE"),
    ("Dinesh Patil",     "driver",  "police", "Krishnamurthypuram Police Station", "+91 98765 43210", "AVAILABLE"),
    ("Umesh Kumar",      "driver",  "police", "Mandi Mohalla Police Station",      "+91 97876 54321", "AVAILABLE"),
    ("Yogesh Shetty",    "driver",  "police", "Saraswathipuram Police Station",    "+91 96987 65432", "AVAILABLE"),
    # ── Police Monitors ───────────────────────────────────────────────────────
    ("Kavita Reddy",     "monitor", "police", "Mysuru City Police Headquarters",   "+91 80456 72318", "AVAILABLE"),
    ("Leela Menon",      "monitor", "police", "Devaraja Police Station",           "+91 93217 65840", "AVAILABLE"),
    ("Anitha Rao",       "monitor", "police", "Lakshmipuram Police Station",       "+91 81234 56789", "AVAILABLE"),
    ("Nirmala Kumar",    "monitor", "police", "Kuvempunagar Police Station",       "+91 82345 67890", "AVAILABLE"),
    ("Sangeetha Raj",    "monitor", "police", "Nazarbad Police Station",           "+91 83456 78901", "AVAILABLE"),
    ("Shweta Nair",      "monitor", "police", "Jayalakshmipuram Police Station",   "+91 84567 89012", "AVAILABLE"),
    ("Rashmi Kumar",     "monitor", "police", "Vijayanagar Police Station",        "+91 85678 90123", "AVAILABLE"),
    ("Sneha Patil",      "monitor", "police", "Hebbal Police Station",             "+91 86789 01234", "AVAILABLE"),
    ("Amitha Rao",       "monitor", "police", "Bannimantap Police Station",        "+91 87890 12345", "AVAILABLE"),
    ("Bhavana Gowda",    "monitor", "police", "Bogadi Police Station",             "+91 88901 23456", "AVAILABLE"),
    ("Chitra Devi",      "monitor", "police", "Metagalli Police Station",          "+91 89012 34567", "AVAILABLE"),
    ("Deepika Kumar",    "monitor", "police", "V.V. Mohalla Police Station",       "+91 80123 45678", "AVAILABLE"),
    ("Esha Reddy",       "monitor", "police", "Krishnamurthypuram Police Station", "+91 81234 56790", "AVAILABLE"),
    ("Farah Malik",      "monitor", "police", "Mandi Mohalla Police Station",      "+91 82345 67901", "AVAILABLE"),
    ("Gauri Shankar",    "monitor", "police", "Saraswathipuram Police Station",    "+91 83456 78912", "AVAILABLE"),
]


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Create schema and seed data if the database is new."""
    conn = get_connection()
    cur = conn.cursor()
    cur.executescript(SCHEMA)

    # Only seed if stations table is empty
    cur.execute("SELECT COUNT(*) FROM stations")
    if cur.fetchone()[0] > 0:
        conn.close()
        print("[DB] Database already seeded — skipping.")
        return

    print(f"[DB] Seeding {len(STATIONS)} stations...")
    station_sql = """
        INSERT INTO stations (name, type, address, latitude, longitude, phone, vehicles_available)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """
    cur.executemany(station_sql, STATIONS)

    # Build station name → id lookup
    cur.execute("SELECT id, name FROM stations")
    station_map = {row["name"]: row["id"] for row in cur.fetchall()}

    print(f"[DB] Seeding {len(USERS_RAW)} users...")
    for (uname, pwd, role, stype, station_name, full_name, label) in USERS_RAW:
        sid = station_map.get(station_name) if station_name else None
        cur.execute(
            "INSERT OR IGNORE INTO users (username,password,role,service_type,station_id,full_name,label) VALUES (?,?,?,?,?,?,?)",
            (uname, pwd, role, stype, sid, full_name, label)
        )

    print(f"[DB] Seeding {len(PERSONNEL)} personnel...")
    import random
    for (name, role, stype, station_name, phone, status) in PERSONNEL:
        sid = station_map.get(station_name, 1)
        vehicle_num = "N/A"
        if role == 'driver':
            prefix = 'M' if stype == 'medical' else 'F' if stype == 'fire' else 'P'
            # simple deterministic seed per name guarantees the same vehicle number
            random.seed(name) 
            vehicle_num = f"KA-09 {prefix}-{random.randint(1000, 9999)}"
        cur.execute(
            "INSERT INTO personnel (name,role,service_type,station_id,station_name,phone,status,vehicle_number) VALUES (?,?,?,?,?,?,?,?)",
            (name, role, stype, sid, station_name, phone, status, vehicle_num)
        )
    random.seed() # reset random state

    conn.commit()
    conn.close()

    # Print summary
    conn2 = get_connection()
    cur2 = conn2.cursor()
    cur2.execute("SELECT type, COUNT(*) as cnt, SUM(vehicles_available) as veh FROM stations GROUP BY type")
    rows = cur2.fetchall()
    print("\n[DB] Database seeded successfully!\n")
    print(f"{'TYPE':<30} {'STATIONS':>8} {'VEHICLES':>9}")
    print("-" * 50)
    for row in rows:
        print(f"{row['type']:<30} {row['cnt']:>8} {row['veh']:>9}")
    print("-" * 50)
    cur2.execute("SELECT COUNT(*) as c FROM users")
    print(f"Users seeded:     {cur2.fetchone()['c']}")
    cur2.execute("SELECT COUNT(*) as c FROM personnel")
    print(f"Personnel seeded: {cur2.fetchone()['c']}")
    conn2.close()


if __name__ == "__main__":
    init_db()
