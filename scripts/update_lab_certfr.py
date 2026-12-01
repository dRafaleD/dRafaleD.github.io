"""Refresh the lab metadata files from the public CERT-FR MISP feed."""

import csv
import json
import re
from collections import Counter
from pathlib import Path
from urllib.request import Request, urlopen

DRIDEX = "5eeb348a-cb74-40eb-9678-7c1d0aba047c"
WINELOADER = ("65df11f4-0cf0-4f14-9c7c-4ef00abe1822", "665ee410-9c20-44dd-8692-02de0abe1822")
SOURCE = "https://misp.cert.ssi.gouv.fr/feed-misp/"
SAMPLES = Path(__file__).resolve().parents[1] / "malware-atlas" / "lab" / "samples"


def read_event(event_id):
    request = Request(f"{SOURCE}{event_id}.json",
                      headers={"Accept": "application/json", "User-Agent": "dRafaleD-Malware-Atlas"})
    with urlopen(request, timeout=15) as response:
        event = json.load(response)["Event"]
    labels = {tag["name"].casefold() for tag in event["Tag"]}
    if event["uuid"] != event_id or "tlp:clear" not in labels:
        raise ValueError(f"Expected the public CERT-FR event {event_id}")
    return event


def dridex_records(event):
    rows = []
    for item in event["Object"]:
        if item["name"] != "file":
            continue
        fields = {attribute["type"]: attribute["value"] for attribute in item["Attribute"]
                  if attribute["type"] in {"sha256", "size-in-bytes"}}
        digest = fields.get("sha256", "")
        size = fields.get("size-in-bytes", "")
        if re.fullmatch(r"[0-9a-f]{64}", digest) and re.fullmatch(r"[1-9][0-9]{0,11}", size):
            rows.append((int(size), digest[:12]))
    if not rows:
        raise ValueError("No Dridex file records matched the schema")
    return sorted(rows)


def sha256_counts(event):
    attributes = event.get("Attribute", []) + [
        attribute for item in event.get("Object", []) for attribute in item.get("Attribute", [])
    ]
    values = (attribute["value"].lower() for attribute in attributes if attribute["type"] == "sha256")
    digests = Counter(value for value in values if re.fullmatch(r"[0-9a-f]{64}", value))
    if not digests:
        raise ValueError(f"No SHA-256 records found for {event['uuid']}")
    return digests


def write_csv(filename, header, rows):
    destination = SAMPLES / filename
    temporary = destination.with_suffix(".tmp")
    with temporary.open("w", encoding="utf-8", newline="") as output:
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(header)
        writer.writerows(rows)
    temporary.replace(destination)


def main():
    dridex = dridex_records(read_event(DRIDEX))
    february, june = (sha256_counts(read_event(event_id)) for event_id in WINELOADER)
    wine = [(f"W{number:02}", february[digest], june[digest])
            for number, digest in enumerate(sorted(february.keys() | june.keys()), start=1)]
    write_csv("cert-fr-dridex.csv", ["record", "size_bytes", "sha256_prefix_12"],
              ((number, size, prefix) for number, (size, prefix) in enumerate(dridex, start=1)))
    write_csv("cert-fr-wineloader.csv", ["record", "report_2024_02_28", "report_2024_06_04"], wine)
    print(f"CERT-FR Dridex: {len(dridex)} file metadata records")
    print(f"CERT-FR WINELOADER: {len(february)} February, {len(june)} June, "
          f"{len(february.keys() & june.keys())} shared, {len(wine)} distinct")


if __name__ == "__main__":
    main()
