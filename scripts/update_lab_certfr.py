"""Refresh the Dridex exercise CSV from the public CERT-FR MISP feed."""

import csv
import json
import re
from pathlib import Path
from urllib.request import Request, urlopen

EVENT_ID = "5eeb348a-cb74-40eb-9678-7c1d0aba047c"
SOURCE = f"https://misp.cert.ssi.gouv.fr/feed-misp/{EVENT_ID}.json"
DESTINATION = Path(__file__).resolve().parents[1] / "malware-atlas" / "lab" / "samples" / "cert-fr-dridex.csv"


def records(event):
    labels = {tag["name"].casefold() for tag in event["Tag"]}
    if event["uuid"] != EVENT_ID or "tlp:clear" not in labels:
        raise ValueError("Expected the public CERT-FR Dridex event")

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


def main():
    request = Request(SOURCE, headers={"Accept": "application/json", "User-Agent": "dRafaleD-Malware-Atlas"})
    with urlopen(request, timeout=15) as response:
        event = json.load(response)["Event"]
    rows = records(event)
    temporary = DESTINATION.with_suffix(".tmp")
    with temporary.open("w", encoding="utf-8", newline="") as output:
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(["record", "size_bytes", "sha256_prefix_12"])
        for number, (size, prefix) in enumerate(rows, start=1):
            writer.writerow([number, size, prefix])
    temporary.replace(DESTINATION)
    print(f"CERT-FR Dridex: {len(rows)} file metadata records")


if __name__ == "__main__":
    main()
