import csv
import json

with open("scalemons_dex_named.csv", newline="", encoding="utf-8-sig") as f:
    rows = csv.DictReader(f)
    stats = {
        str(int(row["index"])): [
            int(row["hp"]), int(row["attack"]), int(row["def"]),
            int(row["speed"]), int(row["spatk"]), int(row["spdef"])
        ]
        for row in rows
    }

with open("scalemons_stats.json", "w", encoding="utf-8") as f:
    json.dump(stats, f, separators=(",", ":"), ensure_ascii=False)

print(f"Generated stats for {len(stats)} CSV entries.")
