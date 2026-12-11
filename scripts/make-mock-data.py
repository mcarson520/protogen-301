#!/usr/bin/env python3
"""Regenerate the mock JSON in data/ and print the shortages the data produces.

Run from the repo root: python3 scripts/make-mock-data.py
"""
import json
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

TODAY = date(2026, 12, 15)  # Demo "today" is frozen: Tue Dec 15, 2026, 6:45 AM
NOW = "2026-12-15T06:45:00-05:00"


def d(offset):
    """ISO date relative to demo today (0 = Dec 15)."""
    return (TODAY + timedelta(days=offset)).isoformat()


def job(job_id, client, market, product, install, sqft, offset, start, end,
        base, crew, min_crew, status="scheduled", film=(), **extra):
    j = {
        "id": job_id,
        "client": client,
        "market": market,
        "product": product,
        "install": install,
        "sqft": sqft,
        "date": d(offset),
        "start": start,
        "end": end,
        "baseId": base,
        "crewId": crew,
        "minCrew": min_crew,
        "status": status,
        "lift": False,
        "siteAccessRequired": market == "commercial",
        "siteAccessConfirmed": True if market == "commercial" else None,
        "film": [{"sku": sku, "rolls": rolls} for sku, rolls in film],
        "filmNeededBy": None,
        "dayCount": 1,
        "carryOverFrom": None,
        "carryOverTo": None,
        "notes": "",
    }
    j.update(extra)
    return j


company = {
    "name": "Harbor & Pine Window Film",
    "tagline": "Window film and glass coatings across West Michigan and the east side",
    "demoNow": NOW,
    "bases": [
        {"id": "west", "name": "West Michigan base"},
        {"id": "east", "name": "East side base"},
        {"id": "shop", "name": "Shop and warehouse"},
    ],
    "thresholds": {
        "callbackTargetDays": 7,
        "bigQuoteUsd": 10000,
        "quoteNoResponseDays": 10,
        "quoteExpiryWarningDays": 5,
        "earlyStartTime": "07:00",
        "exteriorMinGlassTempF": 40,
    },
    "assumptions": [
        "[CHECK] Exterior minimum glass temperature is assumed to be 40°F.",
        "[CHECK] Callback target is assumed to be 7 days.",
        "[CHECK] A big quote is assumed to be $10,000 or more.",
        "[CHECK] Reorder points per film SKU are assumed, not confirmed.",
        "[CHECK] Whether the morning check happens on desktop or phone is open.",
        "[CHECK] Number of people per site is assumed.",
    ],
}

crews = {
    "crews": [
        {"id": "C1", "name": "Crew 1", "baseId": "west", "truck": "Truck 1",
         "lift": True, "skills": ["residential", "commercial", "solar", "safety"]},
        {"id": "C2", "name": "Crew 2", "baseId": "west", "truck": "Truck 2",
         "lift": False, "skills": ["residential", "commercial", "safety"]},
        {"id": "C3", "name": "Crew 3", "baseId": "west", "truck": "Truck 3",
         "lift": True, "skills": ["residential", "commercial", "solar", "decorative"]},
        {"id": "C4", "name": "Crew 4", "baseId": "east", "truck": "Truck 4",
         "lift": False, "skills": ["residential", "commercial", "decorative"]},
        {"id": "C5", "name": "Crew 5", "baseId": "shop", "truck": "Shop van",
         "lift": False, "skills": ["automotive"]},
    ],
    "people": [
        {"id": "P01", "name": "Ana Torres", "crewId": "C1", "baseId": "west", "role": "lead", "status": "available", "note": ""},
        {"id": "P02", "name": "Mike Doyle", "crewId": "C1", "baseId": "west", "role": "installer", "status": "available", "note": ""},
        {"id": "P03", "name": "Sam Pike", "crewId": "C1", "baseId": "west", "role": "installer", "status": "available", "note": ""},
        {"id": "P04", "name": "Pat Owens", "crewId": "C2", "baseId": "west", "role": "lead", "status": "available", "note": ""},
        {"id": "P05", "name": "Jordan Blake", "crewId": "C2", "baseId": "west", "role": "installer", "status": "available", "note": ""},
        {"id": "P06", "name": "Luis Herrera", "crewId": "C2", "baseId": "west", "role": "installer", "status": "out", "note": "Out sick today"},
        {"id": "P07", "name": "Derek Vance", "crewId": "C3", "baseId": "west", "role": "lead", "status": "available", "note": ""},
        {"id": "P08", "name": "Nico Brandt", "crewId": "C3", "baseId": "west", "role": "installer", "status": "available", "note": ""},
        {"id": "P09", "name": "Owen Park", "crewId": "C3", "baseId": "west", "role": "installer", "status": "available", "note": ""},
        {"id": "P10", "name": "Tara Nguyen", "crewId": "C4", "baseId": "east", "role": "lead", "status": "available", "note": ""},
        {"id": "P11", "name": "Eli Warren", "crewId": "C4", "baseId": "east", "role": "installer", "status": "available", "note": ""},
        {"id": "P12", "name": "Ray Kowalski", "crewId": "C5", "baseId": "shop", "role": "lead", "status": "available", "note": ""},
        {"id": "P13", "name": "Hannah Lee", "crewId": "C5", "baseId": "shop", "role": "installer", "status": "available", "note": ""},
        {"id": "P14", "name": "Grace Kim", "crewId": None, "baseId": "east", "role": "floater", "status": "available", "note": "Floater, not assigned to a crew"},
    ],
}

film_inventory = {
    "skus": [
        {"sku": "SOL-DYE-40", "name": "Dyed solar 40", "line": "solar", "onHand": 12, "reorderPoint": 4},
        {"sku": "SOL-CER-50", "name": "Ceramic solar 50", "line": "solar", "onHand": 10, "reorderPoint": 3},
        {"sku": "SEC-4CL-60", "name": "4 mil clear security 60", "line": "safety", "onHand": 6, "reorderPoint": 2},
        {"sku": "SEC-8CL-60", "name": "8 mil clear security 60", "line": "safety", "onHand": 4, "reorderPoint": 3},
        {"sku": "SEC-14CL-60", "name": "14 mil clear security 60", "line": "safety", "onHand": 3, "reorderPoint": 2},
        {"sku": "DEC-FROST-30", "name": "Frosted privacy 30", "line": "decorative", "onHand": 5, "reorderPoint": 2},
        {"sku": "DEC-GRAD-30", "name": "Gradient decorative 30", "line": "decorative", "onHand": 3, "reorderPoint": 1},
        {"sku": "AUTO-CER70-40", "name": "Automotive ceramic 70 (40 in)", "line": "automotive", "onHand": 1, "reorderPoint": 1},
    ],
}

jobs = {
    "jobs": [
        # Yesterday, Mon Dec 14
        job("J-1036", "Okafor residence", "residential", "solar", "interior", 220, -1, "07:30", "11:30", "west", "C1", 2, status="done", film=[("SOL-DYE-40", 1)]),
        job("J-1037", "Ruiz sedan", "automotive", "solar", "interior", 0, -1, "09:00", "11:00", "shop", "C5", 1, status="done", film=[("AUTO-CER70-40", 1)]),
        job("J-1038", "Eastwood Library stairwell", "commercial", "safety", "interior", 1400, -1, "08:00", "16:00", "west", "C3", 2,
            status="partial", lift=True, siteAccessConfirmed=True, carryOverTo="J-1058",
            notes="Partial: stairwell glazing left for a lift on the return visit."),
        job("J-1039", "Holt residence", "residential", "decorative", "interior", 180, -1, "09:00", "12:00", "east", "C4", 2, status="done", film=[("DEC-FROST-30", 1)]),
        job("J-1040", "Brightline Dental", "commercial", "decorative", "interior", 650, -1, "13:00", "15:30", "west", "C2", 2, status="done", film=[("DEC-FROST-30", 1)]),

        # Today, Tue Dec 15
        job("J-1041", "Pruitt residence", "residential", "solar", "interior", 300, 0, "07:30", "10:00", "west", "C1", 2, film=[("SOL-DYE-40", 1)]),
        job("J-1042", "Lakeshore Elementary", "commercial", "safety", "interior", 2100, 0, "08:00", "12:30", "west", "C2", 3,
            film=[("SEC-8CL-60", 2)], notes="Security film on entry glass."),
        job("J-1043", "Marsh sedan", "automotive", "solar", "interior", 0, 0, "09:00", "10:30", "shop", "C5", 1, film=[("AUTO-CER70-40", 1)]),
        job("J-1044", "Lindqvist residence", "residential", "decorative", "interior", 240, 0, "13:00", "15:00", "west", None, 2,
            film=[("DEC-FROST-30", 2)], notes="Frosted privacy for the bathroom and side office."),
        job("J-1045", "Gale residence", "residential", "solar", "interior", 410, 0, "07:30", "11:30", "west", "C3", 2, film=[("SOL-DYE-40", 1)]),
        job("J-1046", "Northgate Pharmacy", "commercial", "solar", "interior", 1100, 0, "10:00", "15:00", "east", "C4", 2, film=[("SOL-CER-50", 2)]),

        # Wed Dec 16
        job("J-1048", "Ostrander residence", "residential", "solar", "interior", 260, 1, "06:30", "09:00", "west", "C1", 2, film=[("SOL-DYE-40", 1)]),
        job("J-1050", "Hartley residence", "residential", "decorative", "interior", 190, 1, "08:00", "12:00", "west", "C3", 2, film=[("DEC-GRAD-30", 1)]),
        job("J-1052", "Summit Credit Union", "commercial", "safety", "interior", 3800, 1, "09:30", "16:00", "west", "C1", 3,
            dayCount=4, filmNeededBy=d(2), siteAccessConfirmed=False, film=[("SEC-14CL-60", 4)],
            notes="Four-day install. Early site access is needed before Thursday's start."),
        job("J-1058", "Eastwood Library stairwell (return)", "commercial", "safety", "interior", 1400, 1, "08:00", "14:00", "east", "C4", 2,
            lift=True, siteAccessConfirmed=True, carryOverFrom="J-1038", notes="Needs a lift."),

        # Thu Dec 17
        job("J-1051", "Corner Cafe storefront", "commercial", "solar", "exterior", 640, 2, "08:00", "13:00", "west", "C3", 2,
            siteAccessRequired=False, siteAccessConfirmed=None, film=[("SOL-CER-50", 3)]),
        job("J-1054", "Pine Ridge Office", "commercial", "decorative", "interior", 520, 2, "10:00", "14:00", "east", "C4", 2, film=[("DEC-FROST-30", 1)]),

        # Fri Dec 18
        job("J-1055", "Mendez residence", "residential", "solar", "interior", 330, 3, "08:00", "12:00", "west", "C2", 2, film=[("SOL-DYE-40", 2)]),
        job("J-1056", "Kowal residence", "residential", "solar", "interior", 280, 3, "08:00", "12:00", "west", "C3", 2, film=[("SOL-CER-50", 1)]),

        # Sat Dec 19
        job("J-1047", "Ortiz SUV", "automotive", "solar", "interior", 0, 4, "09:00", "11:00", "shop", "C5", 1, film=[("AUTO-CER70-40", 1)]),
        job("J-1060", "Lee pickup", "automotive", "solar", "interior", 0, 4, "13:00", "15:00", "shop", "C5", 1, film=[("AUTO-CER70-40", 1)]),
    ]
}

quotes = {
    "quotes": [
        {"id": "Q-3117", "client": "Riverbend Office Tower", "market": "commercial", "line": "solar", "amountUsd": 48600,
         "sentOn": d(-16), "expiresOn": d(5), "status": "open", "lastContactOn": None, "followedUp": False},
        {"id": "Q-3088", "client": "Ridgeway Lofts", "market": "commercial", "line": "solar", "amountUsd": 11900,
         "sentOn": d(-6), "expiresOn": d(15), "status": "open", "lastContactOn": None, "followedUp": False},
        {"id": "Q-3125", "client": "Mill Street Shoe Co", "market": "commercial", "line": "safety", "amountUsd": 9400,
         "sentOn": d(-10), "expiresOn": d(7), "status": "open", "lastContactOn": None, "followedUp": False},
        {"id": "Q-3102", "client": "Eastbrook Clinic", "market": "commercial", "line": "decorative", "amountUsd": 3200,
         "sentOn": d(-14), "expiresOn": d(16), "status": "open", "lastContactOn": None, "followedUp": False},
        {"id": "Q-3094", "client": "Carver residence", "market": "residential", "line": "solar", "amountUsd": 2600,
         "sentOn": d(-13), "expiresOn": d(17), "status": "open", "lastContactOn": None, "followedUp": False},
        {"id": "Q-3110", "client": "Ahern residence", "market": "residential", "line": "decorative", "amountUsd": 1800,
         "sentOn": d(-5), "expiresOn": d(25), "status": "open", "lastContactOn": None, "followedUp": False},
        {"id": "Q-3130", "client": "Ruiz sedan (ceramic)", "market": "automotive", "line": "solar", "amountUsd": 420,
         "sentOn": d(-1), "expiresOn": d(29), "status": "open", "lastContactOn": None, "followedUp": False},
    ]
}

callbacks = {
    "callbacks": [
        {"id": "CB-208", "client": "Vasquez residence", "baseId": "west", "market": "residential", "openedOn": d(-11), "issue": "Bubbling film at the bottom edge of the pane",
         "status": "open", "crewId": None, "scheduledFor": None, "closedOn": None},
        {"id": "CB-211", "client": "Bell residence", "baseId": "west", "market": "residential", "openedOn": d(-3), "issue": "Scratch on film edge",
         "status": "open", "crewId": None, "scheduledFor": None, "closedOn": None},
        {"id": "CB-205", "client": "Harbor Bakery", "baseId": "west", "market": "commercial", "openedOn": d(-6), "issue": "Lifting corner on the front door glass",
         "status": "scheduled", "crewId": "C2", "scheduledFor": d(1), "closedOn": None},
        {"id": "CB-199", "client": "Oakes Dental", "baseId": "west", "market": "commercial", "openedOn": d(-21), "issue": "Edge peel on operatory window",
         "status": "closed", "crewId": "C2", "scheduledFor": d(-19), "closedOn": d(-15)},
    ]
}

forecast_dates = [d(n) for n in range(0, 5)]
weather = {
    "updatedAt": NOW,
    "forecast": {
        "west": [
            {"date": dt, "highF": hi, "lowF": lo, "condition": cond}
            for dt, hi, lo, cond in zip(forecast_dates, [31, 27, 19, 33, 36], [22, 15, 9, 21, 25],
                                        ["Flurries", "Cloudy", "Clear", "Sunny", "Partly cloudy"])
        ],
        "east": [
            {"date": dt, "highF": hi, "lowF": lo, "condition": cond}
            for dt, hi, lo, cond in zip(forecast_dates, [29, 25, 21, 30, 34], [19, 12, 6, 18, 22],
                                        ["Snow showers", "Cloudy", "Clear", "Sunny", "Partly cloudy"])
        ],
    },
}

# Quiet day: nothing scheduled today, no quotes, no callbacks.
scenario_empty = {
    "company": company,
    "crews": crews["crews"],
    "people": crews["people"],
    "jobs": [j for j in jobs["jobs"] if j["date"] > d(0)],
    "skus": film_inventory["skus"],
    "quotes": [],
    "callbacks": [],
    "weather": weather,
}


def report():
    """Print the flags and film shortages this data produces, for checking against the brief."""
    lines = []
    thresholds = company["thresholds"]
    people = crews["people"]
    crew_by_id = {c["id"]: c for c in crews["crews"]}
    future_jobs = [j for j in jobs["jobs"] if j["date"] >= d(0) and j["status"] != "done"]

    lines.append("BLOCKERS")
    for j in future_jobs:
        if j["date"] != d(0):
            continue
        if j["crewId"] is None:
            lines.append(f"  no crew: {j['id']} {j['client']} at {j['start']}")
            continue
        available = [p for p in people if p["crewId"] == j["crewId"] and p["status"] == "available"]
        if len(available) < j["minCrew"]:
            lines.append(f"  crew below minimum: {j['id']} needs {j['minCrew']}, {j['crewId']} has {len(available)}")
    for j in future_jobs:
        if j["date"] == d(0):
            for f in j["film"]:
                sku = next(s for s in film_inventory["skus"] if s["sku"] == f["sku"])
                if sku["onHand"] < f["rolls"]:
                    lines.append(f"  film not in stock today: {j['id']} needs {f['sku']}")

    lines.append("WARNINGS")
    for sku in film_inventory["skus"]:
        events = sorted(
            (j["filmNeededBy"] or j["date"], f["rolls"], j["id"])
            for j in future_jobs for f in j["film"] if f["sku"] == sku["sku"]
        )
        balance = sku["onHand"]
        shorted = False
        for when, rolls, job_id in events:
            balance -= rolls
            if balance < 0 and not shorted:
                shorted = True
                lines.append(f"  film short: {sku['sku']} needs {sum(r for w, r, _ in events)} by {when}, has {sku['onHand']} (job {job_id})")
        if balance < sku["reorderPoint"]:
            lines.append(f"  below reorder point: {sku['sku']} ends the week at {balance}, reorder at {sku['reorderPoint']}")
    for j in future_jobs:
        if j["siteAccessRequired"] and j["siteAccessConfirmed"] is False:
            lines.append(f"  site access not confirmed: {j['id']} {j['client']} ({j['date']})")
        if j["install"] == "exterior":
            fc = next(x for x in weather["forecast"][j["baseId"]] if x["date"] == j["date"])
            if fc["highF"] < thresholds["exteriorMinGlassTempF"]:
                lines.append(f"  exterior below min glass temp: {j['id']} forecast high {fc['highF']}°F")
    for cb in callbacks["callbacks"]:
        if cb["status"] == "open" and (TODAY - date.fromisoformat(cb["openedOn"])).days > thresholds["callbackTargetDays"]:
            age = (TODAY - date.fromisoformat(cb["openedOn"])).days
            lines.append(f"  callback past target: {cb['id']} {cb['client']} open {age} days")

    lines.append("HEADS-UP")
    for q in quotes["quotes"]:
        if q["status"] != "open":
            continue
        age = (TODAY - date.fromisoformat(q["sentOn"])).days
        left = (date.fromisoformat(q["expiresOn"]) - TODAY).days
        if q["amountUsd"] > thresholds["bigQuoteUsd"] and age >= thresholds["quoteNoResponseDays"]:
            lines.append(f"  big quote quiet: {q['id']} ${q['amountUsd']:,} sent {age} days ago")
        if left <= thresholds["quoteExpiryWarningDays"]:
            lines.append(f"  quote expiring: {q['id']} in {left} days")
    tomorrow = sorted(j["start"] for j in jobs["jobs"] if j["date"] == d(1))
    if tomorrow and tomorrow[0] < thresholds["earlyStartTime"]:
        lines.append(f"  early first job tomorrow: {tomorrow[0]}")
    return lines


def write(name, payload):
    (DATA / name).write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")


def main():
    DATA.mkdir(exist_ok=True)
    write("company.json", company)
    write("crews.json", crews)
    write("jobs.json", jobs)
    write("film-inventory.json", film_inventory)
    write("quotes.json", quotes)
    write("callbacks.json", callbacks)
    write("weather.json", weather)
    write("scenario-empty.json", scenario_empty)
    print(f"Wrote 8 files to {DATA.relative_to(ROOT)}/")
    print("\n".join(report()))


if __name__ == "__main__":
    main()
