from __future__ import annotations

import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

from ingest_gbif import compute_acoustics, run_ingestion
from species_catalog import CATALOG


def test_acoustic_physics_equations() -> None:
    # Sitka spruce reference: rho = 400 kg/m^3, E = 10.8 GPa
    res = compute_acoustics(400.0, 10.8)
    expected_c = math.sqrt(10.8e9 / 400.0)
    assert math.isclose(res["sound_speed_ms"], expected_c, rel_tol=1e-3)
    assert math.isclose(res["radiation_ratio"], expected_c / 400.0, rel_tol=1e-2)
    assert math.isclose(res["impedance_mrayl"], (400.0 * expected_c) / 1e6, rel_tol=1e-2)


def test_offline_ingestion_bundle_schema(tmp_path: Path) -> None:
    out_file = tmp_path / "tonewoods.json"
    bundle = run_ingestion(out_file, use_live_gbif=False)
    assert out_file.exists()
    assert bundle["species_count"] == len(CATALOG)
    species = bundle["species"]
    assert isinstance(species, list)
    for item in species:
        assert isinstance(item, dict)
        assert len(item["occurrences"]) >= 4
        assert item["acoustics"]["radiation_ratio"] > 0
