"""
Generate ResQFlow Mobile — Login Credentials Excel Sheet (Full)
"""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
import os

OUTPUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ResQFlow_Mobile_Logins.xlsx")

DARK_BG     = "0D1A2F"
HEADER_BG   = "0A1220"
MED_BG      = "1A0505"; MED_SEC = "3D0A0A"; MED_ACC = "FF5A5F"
FIRE_BG     = "1A0900"; FIRE_SEC = "3D1A00"; FIRE_ACC = "FF8A3D"
POL_BG      = "050D1A"; POL_SEC  = "071530"; POL_ACC  = "5EA1FF"
DISP_BG     = "0A1520"; DISP_SEC = "102030"; DISP_ACC = "A0E0FF"
WHITE       = "F6F8FF"; MUTED = "97A8C4"; TITLE_BG = "060E1C"

def fill(c): return PatternFill("solid", fgColor=c)
def bdr():
    s = Side(style="thin", color="1D3456")
    return Border(left=s, right=s, top=s, bottom=s)
def ctr(): return Alignment(horizontal="center", vertical="center", wrap_text=True)
def lft(): return Alignment(horizontal="left",   vertical="center", wrap_text=True)

CREDENTIALS = [
    # role, service, display_service, full_name, username, password, station
    ("DISPATCHER","medical","Medical","Arjun Mehta",   "dispatch_med",  "Med@108",    "All Medical Stations"),
    ("DISPATCHER","fire",   "Fire",   "Rekha Sharma",  "dispatch_fire", "Fire@101",   "All Fire Stations"),
    ("DISPATCHER","police", "Police", "Sunil Nair",    "dispatch_pol",  "Police@100", "All Police Stations"),
    # Medical drivers
    ("DRIVER","medical","Medical","Ravi Kumar",       "driver_m01","Drv@M01","K.R. Hospital (Government)"),
    ("DRIVER","medical","Medical","Suresh Nayak",     "driver_m02","Drv@M02","Cheluvamba Hospital"),
    ("DRIVER","medical","Medical","Praveen Kumar",    "driver_m03","Drv@M03","Columbia Asia Hospital Mysore"),
    ("DRIVER","medical","Medical","Anand Hegde",      "driver_m04","Drv@M04","JSS Hospital"),
    ("DRIVER","medical","Medical","Kiran Shetty",     "driver_m05","Drv@M05","Manipal Hospital Mysore"),
    ("DRIVER","medical","Medical","Rajesh Gowda",     "driver_m06","Drv@M06","Apollo BGS Hospital"),
    ("DRIVER","medical","Medical","Shiva Raju",       "driver_m07","Drv@M07","Basappa Memorial Hospital"),
    ("DRIVER","medical","Medical","Manjunath Rao",    "driver_m08","Drv@M08","Vikram Hospital"),
    ("DRIVER","medical","Medical","Srinivas Prasad",  "driver_m09","Drv@M09","Government Ayurvedic Hospital"),
    ("DRIVER","medical","Medical","Venkatesh Murthy", "driver_m10","Drv@M10","District Hospital Nanjangud Road"),
    ("DRIVER","medical","Medical","Satish Kumar",     "driver_m11","Drv@M11","Vani Vilas Women & Children Hosp."),
    ("DRIVER","medical","Medical","Nagaraj Iyengar",  "driver_m12","Drv@M12","Narayana Multispeciality Hospital"),
    # Fire drivers
    ("DRIVER","fire","Fire","Mahesh Patil",  "driver_f01","Drv@F01","Mysuru Central Fire Station"),
    ("DRIVER","fire","Fire","Vinayak Joshi", "driver_f02","Drv@F02","Vijayanagar Fire Station"),
    ("DRIVER","fire","Fire","Ramu Nagaraj",  "driver_f03","Drv@F03","Kuvempunagar Fire Station"),
    ("DRIVER","fire","Fire","Girish Shetty", "driver_f04","Drv@F04","Bannimantap Fire Station"),
    ("DRIVER","fire","Fire","Vinod Kale",    "driver_f05","Drv@F05","Hebbal Fire Station"),
    ("DRIVER","fire","Fire","Sunil Verma",   "driver_f06","Drv@F06","Hootagalli Fire Station"),
    ("DRIVER","fire","Fire","Pradeep Kumar", "driver_f07","Drv@F07","Nanjangud Road Fire Post"),
    # Police drivers
    ("DRIVER","police","Police","Deepak Singh",   "driver_p01","Drv@P01","Mysuru City Police Headquarters"),
    ("DRIVER","police","Police","Arun Verma",     "driver_p02","Drv@P02","Devaraja Police Station"),
    ("DRIVER","police","Police","Ramesh Rao",     "driver_p03","Drv@P03","Lakshmipuram Police Station"),
    ("DRIVER","police","Police","Sunil Kumar",    "driver_p04","Drv@P04","Kuvempunagar Police Station"),
    ("DRIVER","police","Police","Sanjay Naik",    "driver_p05","Drv@P05","Nazarbad Police Station"),
    ("DRIVER","police","Police","Ajay Kumar",     "driver_p06","Drv@P06","Jayalakshmipuram Police Station"),
    ("DRIVER","police","Police","Bhaskar Reddy",  "driver_p07","Drv@P07","Vijayanagar Police Station"),
    ("DRIVER","police","Police","Naveen Raj",     "driver_p08","Drv@P08","Hebbal Police Station"),
    ("DRIVER","police","Police","Ranjit Kumar",   "driver_p09","Drv@P09","Bannimantap Police Station"),
    ("DRIVER","police","Police","Santosh Gowda",  "driver_p10","Drv@P10","Bogadi Police Station"),
    ("DRIVER","police","Police","Krishna Murthy", "driver_p11","Drv@P11","Metagalli Police Station"),
    ("DRIVER","police","Police","Harish Babu",    "driver_p12","Drv@P12","V.V. Mohalla Police Station"),
    ("DRIVER","police","Police","Dinesh Patil",   "driver_p13","Drv@P13","Krishnamurthypuram Police Station"),
    ("DRIVER","police","Police","Umesh Kumar",    "driver_p14","Drv@P14","Mandi Mohalla Police Station"),
    ("DRIVER","police","Police","Yogesh Shetty",  "driver_p15","Drv@P15","Saraswathipuram Police Station"),
    # Medical monitors
    ("MONITOR","medical","Medical","Priya Sharma",   "monitor_m01","Mon@M01","K.R. Hospital (Government)"),
    ("MONITOR","medical","Medical","Divya Rao",      "monitor_m02","Mon@M02","Cheluvamba Hospital"),
    ("MONITOR","medical","Medical","Anitha Kumar",   "monitor_m03","Mon@M03","Columbia Asia Hospital Mysore"),
    ("MONITOR","medical","Medical","Suma Prakash",   "monitor_m04","Mon@M04","JSS Hospital"),
    ("MONITOR","medical","Medical","Lakshmi Devi",   "monitor_m05","Mon@M05","Manipal Hospital Mysore"),
    ("MONITOR","medical","Medical","Geetha Nair",    "monitor_m06","Mon@M06","Apollo BGS Hospital"),
    ("MONITOR","medical","Medical","Shobha Rani",    "monitor_m07","Mon@M07","Basappa Memorial Hospital"),
    ("MONITOR","medical","Medical","Radha Krishna",  "monitor_m08","Mon@M08","Vikram Hospital"),
    ("MONITOR","medical","Medical","Pushpa Kumari",  "monitor_m09","Mon@M09","Government Ayurvedic Hospital"),
    ("MONITOR","medical","Medical","Savitha Reddy",  "monitor_m10","Mon@M10","District Hospital Nanjangud Road"),
    ("MONITOR","medical","Medical","Usha Rani",      "monitor_m11","Mon@M11","Vani Vilas Women & Children Hosp."),
    ("MONITOR","medical","Medical","Meena Kumari",   "monitor_m12","Mon@M12","Narayana Multispeciality Hospital"),
    # Fire monitors
    ("MONITOR","fire","Fire","Seema Joshi",   "monitor_f01","Mon@F01","Mysuru Central Fire Station"),
    ("MONITOR","fire","Fire","Rekha Pillai",  "monitor_f02","Mon@F02","Vijayanagar Fire Station"),
    ("MONITOR","fire","Fire","Anjali Singh",  "monitor_f03","Mon@F03","Kuvempunagar Fire Station"),
    ("MONITOR","fire","Fire","Vandana Kumar", "monitor_f04","Mon@F04","Bannimantap Fire Station"),
    ("MONITOR","fire","Fire","Mamatha Gowda", "monitor_f05","Mon@F05","Hebbal Fire Station"),
    ("MONITOR","fire","Fire","Pooja Rao",     "monitor_f06","Mon@F06","Hootagalli Fire Station"),
    ("MONITOR","fire","Fire","Sunita Devi",   "monitor_f07","Mon@F07","Nanjangud Road Fire Post"),
    # Police monitors
    ("MONITOR","police","Police","Kavita Reddy",  "monitor_p01","Mon@P01","Mysuru City Police Headquarters"),
    ("MONITOR","police","Police","Leela Menon",   "monitor_p02","Mon@P02","Devaraja Police Station"),
    ("MONITOR","police","Police","Anitha Rao",    "monitor_p03","Mon@P03","Lakshmipuram Police Station"),
    ("MONITOR","police","Police","Nirmala Kumar", "monitor_p04","Mon@P04","Kuvempunagar Police Station"),
    ("MONITOR","police","Police","Sangeetha Raj", "monitor_p05","Mon@P05","Nazarbad Police Station"),
    ("MONITOR","police","Police","Shweta Nair",   "monitor_p06","Mon@P06","Jayalakshmipuram Police Station"),
    ("MONITOR","police","Police","Rashmi Kumar",  "monitor_p07","Mon@P07","Vijayanagar Police Station"),
    ("MONITOR","police","Police","Sneha Patil",   "monitor_p08","Mon@P08","Hebbal Police Station"),
    ("MONITOR","police","Police","Amitha Rao",    "monitor_p09","Mon@P09","Bannimantap Police Station"),
    ("MONITOR","police","Police","Bhavana Gowda", "monitor_p10","Mon@P10","Bogadi Police Station"),
    ("MONITOR","police","Police","Chitra Devi",   "monitor_p11","Mon@P11","Metagalli Police Station"),
    ("MONITOR","police","Police","Deepika Kumar", "monitor_p12","Mon@P12","V.V. Mohalla Police Station"),
    ("MONITOR","police","Police","Esha Reddy",    "monitor_p13","Mon@P13","Krishnamurthypuram Police Station"),
    ("MONITOR","police","Police","Farah Malik",   "monitor_p14","Mon@P14","Mandi Mohalla Police Station"),
    ("MONITOR","police","Police","Gauri Shankar", "monitor_p15","Mon@P15","Saraswathipuram Police Station"),
]

SVC_STYLE = {
    "medical": (MED_BG,  MED_SEC,  MED_ACC),
    "fire":    (FIRE_BG, FIRE_SEC, FIRE_ACC),
    "police":  (POL_BG,  POL_SEC,  POL_ACC),
    "dispatch":(DISP_BG, DISP_SEC, DISP_ACC),
}

wb = Workbook()
ws = wb.active
ws.title = "All Logins"
ws.sheet_view.showGridLines = False
ws.sheet_view.zoomScale = 90

WIDTHS = [4, 12, 10, 24, 20, 14, 36]
HDRS   = ["#", "ROLE", "SERVICE", "FULL NAME", "USERNAME", "PASSWORD", "STATION"]
for i, w in enumerate(WIDTHS, 1):
    ws.column_dimensions[get_column_letter(i)].width = w

# Title
ws.row_dimensions[1].height = 38
ws.merge_cells("A1:G1")
t = ws["A1"]
t.value = "ResQFlow Mobile  —  Login Credentials  (All 71 Accounts)"
t.font = Font(color=WHITE, bold=True, size=15, name="Calibri")
t.fill = fill(TITLE_BG); t.alignment = ctr(); t.border = bdr()

# Subtitle
ws.row_dimensions[2].height = 20
ws.merge_cells("A2:G2")
s = ws["A2"]
s.value = "Database: resqflow_mobile.db  |  34 Stations  |  3 Dispatchers  |  34 Drivers  |  34 Monitors"
s.font = Font(color=MUTED, size=9, name="Calibri")
s.fill = fill(HEADER_BG); s.alignment = ctr(); s.border = bdr()

# Headers
ws.row_dimensions[3].height = 24
for col, h in enumerate(HDRS, 1):
    c = ws.cell(row=3, column=col, value=h)
    c.font = Font(color=WHITE, bold=True, size=9, name="Calibri")
    c.fill = fill("111D30"); c.alignment = ctr(); c.border = bdr()

r = 4
prev_group = None
for idx, row in enumerate(CREDENTIALS, 1):
    role, svc, svc_disp, name, uname, pwd, station = row
    grp = (role, svc)
    row_bg, sec_bg, acc = SVC_STYLE.get(svc, SVC_STYLE["medical"])

    # Section header
    if grp != prev_group:
        prev_group = grp
        ws.row_dimensions[r].height = 18
        ws.merge_cells(f"A{r}:G{r}")
        icons = {"DISPATCHER":"📡","DRIVER":"🚑","MONITOR":"👁"}
        sec = ws[f"A{r}"]
        sec.value = f"  {role}S  —  {svc_disp.upper()} SERVICE"
        sec.font = Font(color=acc, bold=True, size=9, name="Calibri")
        sec.fill = fill(sec_bg); sec.alignment = lft(); sec.border = bdr()
        r += 1

    ws.row_dimensions[r].height = 21
    vals = [idx, role, svc_disp, name, uname, pwd, station]
    for col, val in enumerate(vals, 1):
        c = ws.cell(row=r, column=col, value=val)
        c.fill = fill(row_bg); c.border = bdr()
        if col == 1:
            c.font = Font(color=MUTED, size=8, name="Calibri"); c.alignment = ctr()
        elif col == 2:
            c.font = Font(color=acc, bold=True, size=9, name="Calibri"); c.alignment = ctr()
        elif col == 3:
            c.font = Font(color=acc, size=9, name="Calibri"); c.alignment = ctr()
        elif col == 5:
            c.font = Font(color="A8D8FF", bold=True, size=9, name="Courier New"); c.alignment = lft()
        elif col == 6:
            c.font = Font(color="FFD580", bold=True, size=9, name="Courier New"); c.alignment = lft()
        else:
            c.font = Font(color=WHITE, size=9, name="Calibri"); c.alignment = lft()
    r += 1

# Footer
ws.row_dimensions[r].height = 18
ws.merge_cells(f"A{r}:G{r}")
f2 = ws[f"A{r}"]
f2.value = "ResQFlow  |  DBMS Project  |  Mysuru City Emergency Response System  |  2026"
f2.font = Font(color=MUTED, size=8, name="Calibri", italic=True)
f2.fill = fill(TITLE_BG); f2.alignment = ctr(); f2.border = bdr()

ws.freeze_panes = "A4"

wb.save(OUTPUT)
print(f"[OK] Excel saved: {OUTPUT}")
