import csv
from collections import Counter

rows, skipped = [], 0
with open("data.csv", newline="", encoding="utf-8-sig") as f:
    for r in csv.DictReader(f):
        try:
            r = {k: (v or "").strip().lower() for k, v in r.items()}
            r["hour"] = int(r["time"].split(":")[0])  # 24-hour time, e.g. 16:30
            r["strength"] = int(r["strength_1to10"])
            if not (0 <= r["hour"] <= 23 and 1 <= r["strength"] <= 10):
                raise ValueError
            if r["gave_in"] not in ("yes", "no") or not r["activity"]:
                raise ValueError
            rows.append(r)
        except (ValueError, KeyError, AttributeError):
            skipped += 1

if not rows:
    raise SystemExit("No usable rows. Add real entries to data.csv.")

print(f"Cravings logged: {len(rows)} (skipped rows: {skipped})")
if len(rows) < 20:
    print(f"Need {20 - len(rows)} more entries. Results are not reliable yet.")
print(f"Gave in: {sum(r['gave_in'] == 'yes' for r in rows)} of {len(rows)}")
print(f"Average strength: {sum(r['strength'] for r in rows) / len(rows):.1f}/10")

for label, key in [("activity", "activity"), ("hour", "hour"), ("mood", "mood")]:
    value, n = Counter(r[key] for r in rows).most_common(1)[0]
    shown = f"{value:02d}:00-{value:02d}:59" if key == "hour" else value
    print(f"Most common {label}: {shown} ({n} of {len(rows)})")

activity, n = Counter(r["activity"] for r in rows).most_common(1)[0]
print(f"\nPlan for this first: when the activity is '{activity}', decide beforehand what to do instead.")
