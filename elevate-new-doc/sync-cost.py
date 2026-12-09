#!/usr/bin/env python3
"""Copy the staffing cost figures from 06-staffing-cost-model.xlsx into 01-project-elevate.md.

Replaces the text between <!-- cost:start --> and <!-- cost:end -->.
The workbook must have been recalculated (values cached) after its last change.
Usage: python3 sync-cost.py
"""
from pathlib import Path
from openpyxl import load_workbook

D = Path(__file__).resolve().parent
wb = load_workbook(D / "06-staffing-cost-model.xlsx", data_only=True)
sm, y1, ph = wb["Summary"], wb["Year 1"], wb["Per Hospital"]


def block(title):
    """Rows of the Summary table that follows the given title, up to and including Total."""
    rows, on = [], False
    for r in sm.iter_rows(values_only=True):
        if r[0] == title:
            on = True
            continue
        if on:
            if r[0] in ("Based", "Team", None) and not rows:
                continue  # header row
            rows.append(r)
            if r[0] in ("Total", "All first go-live hospitals"):
                break
    return rows


def usd(v):
    v = round((v or 0) / 1000) * 1000
    return "–" if v == 0 else f"${v:,.0f}"


def fte(v):
    return f"{v:.1f}"


out = []
by_base = block("Year 1 (December 2026 to December 2027) by where staff are based")
out.append("**Year 1, December 2026 to December 2027, by where staff are based**")
out.append("")
out.append("| Based | Average FTE | Cash cost |")
out.append("|---|---|---|")
for r in by_base:
    if r[0] == "Total":
        out.append(f"| **Total** | {fte(r[1])} | {usd(r[2])} |")
    else:
        out.append(f"| {r[0]} | {fte(r[1])} | {usd(r[2]) if r[0] == 'SunPlus Global' else 'Donated'} |")
out.append("")
out.append("**Year 1 by team**")
out.append("")
out.append("| By team | Paid FTE | Donated FTE | Cash cost |")
out.append("|---|---|---|---|")
for r in block("Year 1 by team"):
    name = "**Total**" if r[0] == "Total" else r[0]
    out.append(f"| {name} | {fte(r[1])} | {fte(r[2])} | {usd(r[3])} |")
out.append("")
out.append("**Each year from 2028, by where staff are based**")
out.append("")
out.append("| Based | FTE | Cash cost per year |")
out.append("|---|---|---|")
for r in block("Run rate from 2028 (per year) by where staff are based"):
    if r[0] == "Total":
        out.append(f"| **Total** | {fte(r[1])} | {usd(r[2])} |")
    else:
        out.append(f"| {r[0]} | {fte(r[1])} | {usd(r[2]) if r[0] == 'SunPlus Global' else 'Donated'} |")
out.append("")

po = [r for r in y1.iter_rows(min_row=5, values_only=True) if r[1] and str(r[1]).startswith("Product engineer:")]
po_paid = [r for r in po if r[3] == "SunPlus Global"]
one = po_paid[0][12] if po_paid else 0
per = [r for r in ph.iter_rows(values_only=True) if r[0] == "Per hospital"][0]
allh = [r for r in ph.iter_rows(values_only=True) if r[0] == "All first go-live hospitals"][0]
n_h = ph["D3"].value
out.append(
    f"The cash cost assumes {len(po_paid)} of the {len(po)} product engineers are paid by SunPlus. "
    f"Each team led instead by a hospital-committed product owner saves about {usd(one)} in cash in Year 1, "
    f"and adds to the donated time."
)
out.append("")
out.append(
    f"Each hospital going live also gives about {per[5]:.0f} FTE-months of its own staff's time: "
    f"about {allh[5]:.0f} FTE-months for {n_h} hospitals in the first go-live."
)

p = D / "01-project-elevate.md"
s = p.read_text()
a, b = "<!-- cost:start -->", "<!-- cost:end -->"
i, j = s.index(a) + len(a), s.index(b)
s = s[:i] + "\n" + "\n".join(out) + "\n" + s[j:]
# Staff cost in the 9.1 Development table, by team
import re
team = {r[0]: r[3] for r in block("Year 1 by team")}  # cash cost column
fill = {
    "Product and clinical design": "Product",
    "Engineering": "Technical",
    "Quality and safety assurance": "Quality and Safety",
    "Project leadership and governance": "Mission",
    "Implementation and support team (central)": "Implementation",
}
for element, t in fill.items():
    s, n = re.subn(rf"^(\| {re.escape(element)} \|[^\n]*\| )[^|\n]*( \|)$",
                   lambda m: m.group(1) + f"Staff {usd(team[t])} in Year 1; other costs to be estimated" + m.group(2),
                   s, count=1, flags=re.M)
    assert n == 1, element
p.write_text(s)
print("\n".join(out))
