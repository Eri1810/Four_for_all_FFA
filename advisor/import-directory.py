"""Convert the official IPEDS HD2024 CSV (ZIP) into CreditPath's directory."""
import csv
import io
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile

SOURCE = "https://nces.ed.gov/ipeds/datacenter/data/HD2024.zip"
EXTRA_ALIASES = {
    "190521": ["BMCC"],
    "193900": ["NYU", "New York University"],
    "190150": ["Columbia", "Columbia Engineering", "Colmbia", "Colubmia"],
    "190415": ["Cornell", "Cornel"],
    "196097": ["Stony Brook", "Stoney Brook", "SBU"],
    "196413": ["Syracuse", "Syracuze"],
    "196088": ["University at Buffalo", "SUNY Buffalo", "UB"],
    "196060": ["UAlbany", "University at Albany", "SUNY Albany"],
    "196079": ["Binghamton University", "SUNY Binghamton"],
    "195003": ["RIT"],
    "194824": ["RPI"],
}


def web_url(value):
    if not value.strip() or value.strip() == "-2":
        return None
    value = value.strip()
    if "://" not in value:
        value = "https://" + value
    parsed = urlsplit(value)
    if parsed.scheme in {"https", "http"} and parsed.hostname and "." in parsed.hostname and not parsed.username:
        return value
    return None


with ZipFile(sys.argv[1]) as archive, archive.open("HD2024.csv") as raw:
    rows = csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig"))
    schools = []
    for row in rows:
        if row["STABBR"] != "NY" or row["CYACTIVE"] != "1":
            continue
        school_id = row["UNITID"]
        aliases = [alias.strip() for alias in row["IALIAS"].strip().split("|")]
        schools.append({
            "id": school_id,
            "name": row["INSTNM"],
            "aliases": sorted(set(filter(None, aliases + EXTRA_ALIASES.get(school_id, [])))),
            "city": row["CITY"],
            "region": row["COUNTYNM"],
            "sector": int(row["SECTOR"]),
            "highestOffering": int(row["HLOFFER"]),
            "undergraduate": row["UGOFFER"] == "1",
            "graduate": row["GROFFER"] == "1",
            "website": web_url(row["WEBADDR"]),
            "admissions": web_url(row["ADMINURL"]),
            "financialAid": web_url(row["FAIDURL"]),
        })

target = Path(__file__).with_name("institutions.json")
target.write_text(json.dumps({"source": SOURCE, "vintage": "2024", "schools": schools},
                             ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(schools)} New York directory entries")
