#!/usr/bin/env python3
from __future__ import annotations

import json
import math
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from species_catalog import CATALOG, TonewoodSpecies

GBIF_OCCURRENCE_URL = "https://gbif.org"


def compute_acoustics(density_kg_m3: float, youngs_modulus_gpa: float) -> dict[str, float]:
    e_pa = youngs_modulus_gpa * 1e9
    sound_speed_ms = math.sqrt(e_pa / density_kg_m3)
    radiation_ratio = sound_speed_ms / density_kg_m3
    impedance_rayl_1e6 = (density_kg_m3 * sound_speed_ms) / 1e6
    return {
        "sound_speed_ms": round(sound_speed_ms, 1),
        "radiation_ratio": round(radiation_ratio, 2),
        "impedance_mrayl": round(impedance_rayl_1e6, 2),
    }


def fetch_gbif_occurrences(
    taxon_key: int,
    limit: int = 80,
    timeout_sec: float = 12.0,
) -> tuple[int, list[tuple[float, float]]]:
    params = urllib.parse.urlencode(
        {
            "taxonKey": taxon_key,
            "hasCoordinate": "true",
            "hasGeospatialIssue": "false",
            "limit": limit,
        }
    )
    url = f"{GBIF_OCCURRENCE_URL}?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "TonewoodAtlas/0.1 (research)"})
    with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
        payload = json.loads(resp.read().decode("utf-8"))

    total_count = int(payload.get("count", 0))
    coords: list[tuple[float, float]] = []
    for rec in payload.get("results", []):
        lat = rec.get("decimalLatitude")
        lon = rec.get("decimalLongitude")
        if isinstance(lat, (int, float)) and isinstance(lon, (int, float)):
            coords.append((round(float(lat), 4), round(float(lon), 4)))
    return total_count, coords


def build_species_record(sp: TonewoodSpecies, use_live_gbif: bool = True) -> dict[str, object]:
    gbif_count = len(sp.sample_points)
    coords = list(sp.sample_points)
    source_mode = "seed_fallback"

    if use_live_gbif:
        try:
            live_count, live_coords = fetch_gbif_occurrences(sp.gbif_taxon_key)
            if live_coords:
                gbif_count = live_count
                coords = live_coords
                source_mode = "gbif_live"
        except (urllib.error.URLError, TimeoutError, ValueError):
            source_mode = "seed_fallback"

    base = sp.to_dict()
    base["gbif_total_records"] = gbif_count
    base["occurrences"] = [{"lat": lat, "lon": lon} for lat, lon in coords]
    base["occurrence_source"] = source_mode
    base["acoustics"] = compute_acoustics(sp.density_kg_m3, sp.youngs_modulus_gpa)
    del base["sample_points"]
    return base


def run_ingestion(output_path: Path, use_live_gbif: bool = True) -> dict[str, object]:
    records = [build_species_record(sp, use_live_gbif=use_live_gbif) for sp in CATALOG]
    bundle: dict[str, object] = {
        "schema_version": "1.0.0",
        "generated_at": datetime.now(tz=timezone.utc).isoformat(),
        "species_count": len(records),
        "species": records,
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(bundle, indent=2) + "\n", encoding="utf-8")
    return bundle


if __name__ == "__main__":
    out = Path(__file__).resolve().parent.parent / "data" / "processed" / "tonewoods.json"
    result = run_ingestion(out, use_live_gbif=True)
    print(f"Wrote {result['species_count']} species records to {out}")
