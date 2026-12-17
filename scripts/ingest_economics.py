#!/usr/bin/env python3
from __future__ import annotations

import json
import urllib.error
import urllib.request
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path

WB_POP_URL = "https://worldbank.org{iso3}/indicator/SP.POP.TOTL?format=json&per_page=1"
WB_GDP_URL = "https://worldbank.org{iso3}/indicator/NY.GDP.PCAP.CD?format=json&per_page=1"


@dataclass(frozen=True)
class CountryMetric:
    iso3: str
    name: str
    role: str
    lat: float
    lon: float
    pop_millions: float
    gdp_per_capita_usd: float
    hs9202_net_import_musd: float
    guitars_per_1k_pop: float
    handbuilt_per_100k_pop: float
    cites_tonewood_export_m3: float
    primary_forest_loss_kha_yr: float


COUNTRY_SEEDS: list[CountryMetric] = [
    # North & Central America
    CountryMetric("USA", "United States", "consumer", 39.8, -98.6, 336.0, 82700.0, 412.0, 62.0, 14.5, 0.0, 185.0),
    CountryMetric("CAN", "Canada", "both", 56.1, -106.3, 40.5, 53500.0, 52.0, 58.0, 15.1, 45.0, 610.0),
    CountryMetric("MEX", "Mexico", "both", 23.6, -102.5, 129.0, 13800.0, 34.0, 24.0, 2.8, 310.0, 165.0),
    CountryMetric("GTM", "Guatemala", "producer", 16.8, -89.9, 18.1, 5800.0, 1.4, 8.2, 0.5, 520.0, 72.0),
    CountryMetric("HND", "Honduras", "producer", 14.8, -86.5, 10.6, 3200.0, 0.8, 6.5, 0.3, 410.0, 58.0),
    CountryMetric("NIC", "Nicaragua", "producer", 12.9, -85.2, 7.0, 2500.0, 0.5, 5.8, 0.3, 480.0, 64.0),
    # South America
    CountryMetric("BRA", "Brazil", "producer", -10.8, -52.9, 216.0, 10200.0, 14.0, 18.0, 1.4, 210.0, 1450.0),
    CountryMetric("PER", "Peru", "producer", -9.2, -75.0, 34.4, 7700.0, 2.8, 9.5, 0.6, 680.0, 210.0),
    CountryMetric("BOL", "Bolivia", "producer", -16.5, -64.5, 12.4, 3700.0, 0.9, 7.2, 0.4, 590.0, 290.0),
    CountryMetric("CHL", "Chile", "consumer", -33.4, -70.6, 19.6, 17100.0, 16.0, 26.0, 3.1, 0.0, 42.0),
    # Europe
    CountryMetric("DEU", "Germany", "consumer", 51.1, 10.4, 84.5, 54200.0, 118.0, 48.0, 16.2, 0.0, 14.0),
    CountryMetric("GBR", "United Kingdom", "consumer", 54.0, -2.5, 68.3, 49500.0, 84.0, 51.0, 13.8, 0.0, 8.0),
    CountryMetric("FRA", "France", "consumer", 46.6, 2.2, 68.2, 44400.0, 64.0, 41.0, 11.5, 0.0, 22.0),
    CountryMetric("ESP", "Spain", "consumer", 40.4, -3.7, 48.3, 33000.0, 49.0, 46.0, 14.9, 0.0, 15.0),
    CountryMetric("ITA", "Italy", "consumer", 42.8, 12.6, 58.8, 38300.0, 54.0, 39.0, 12.6, 0.0, 11.0),
    CountryMetric("SWE", "Sweden", "consumer", 62.0, 15.0, 10.6, 56300.0, 24.0, 59.0, 16.8, 0.0, 35.0),
    CountryMetric("ROU", "Romania", "producer", 45.9, 25.0, 19.0, 18400.0, 6.2, 19.0, 2.1, 180.0, 28.0),
    # Africa
    CountryMetric("CMR", "Cameroon", "producer", 5.6, 12.4, 28.6, 1680.0, 0.3, 1.5, 0.1, 1420.0, 165.0),
    CountryMetric("GAB", "Gabon", "producer", -0.8, 11.6, 2.4, 8800.0, 0.1, 2.1, 0.2, 1180.0, 48.0),
    CountryMetric("COD", "DR Congo", "producer", -2.9, 23.6, 102.3, 650.0, 0.2, 1.1, 0.1, 1310.0, 510.0),
    CountryMetric("TZA", "Tanzania", "producer", -6.4, 34.9, 67.4, 1210.0, 0.4, 1.9, 0.1, 760.0, 195.0),
    CountryMetric("MDG", "Madagascar", "producer", -18.8, 46.8, 30.3, 520.0, 0.2, 1.8, 0.1, 940.0, 240.0),
    CountryMetric("ZAF", "South Africa", "consumer", -29.0, 24.0, 60.4, 6200.0, 18.0, 21.0, 2.9, 0.0, 31.0),
    # Asia & Oceania
    CountryMetric("IND", "India", "producer", 15.8, 76.5, 1438.0, 2540.0, 11.0, 4.2, 0.3, 1850.0, 135.0),
    CountryMetric("CHN", "China", "both", 35.8, 104.1, 1410.0, 12700.0, 165.0, 19.0, 1.6, 1520.0, 210.0),
    CountryMetric("JPN", "Japan", "consumer", 36.2, 138.2, 124.0, 33900.0, 96.0, 44.0, 15.8, 0.0, 18.0),
    CountryMetric("KOR", "South Korea", "consumer", 36.5, 127.8, 51.7, 33100.0, 41.0, 36.0, 8.2, 0.0, 6.0),
    CountryMetric("VNM", "Vietnam", "producer", 15.9, 107.8, 100.3, 4300.0, 8.4, 9.2, 0.6, 1290.0, 115.0),
    CountryMetric("LAO", "Laos", "producer", 18.5, 103.8, 7.6, 2050.0, 0.2, 2.4, 0.1, 1120.0, 98.0),
    CountryMetric("MMR", "Myanmar", "producer", 21.9, 95.9, 54.6, 1180.0, 0.3, 2.1, 0.1, 1380.0, 260.0),
    CountryMetric("IDN", "Indonesia", "both", -2.2, 113.9, 278.0, 4940.0, 9.5, 7.4, 0.4, 1640.0, 920.0),
    CountryMetric("MYS", "Malaysia", "producer", 3.8, 102.2, 34.3, 11400.0, 7.8, 14.0, 1.2, 890.0, 180.0),
    CountryMetric("AUS", "Australia", "both", -25.3, 133.8, 26.8, 65400.0, 38.0, 55.0, 12.4, 30.0, 140.0),
    CountryMetric("NZL", "New Zealand", "consumer", -41.5, 172.8, 5.2, 48500.0, 12.0, 57.0, 13.5, 0.0, 12.0),
]

INSTRUMENT_TIERS: list[dict[str, object]] = [
    {"tier": "Entry Factory Acoustic", "price_usd": 350, "bench_hours": 3, "wood_cost_usd": 18, "wood_mass_kg": 1.85},
    {"tier": "Pro Factory Acoustic", "price_usd": 2400, "bench_hours": 14, "wood_cost_usd": 145, "wood_mass_kg": 1.75},
    {"tier": "Bench-Built Guitar", "price_usd": 7500, "bench_hours": 160, "wood_cost_usd": 650, "wood_mass_kg": 1.68},
    {
        "tier": "Master Luthier Guitar",
        "price_usd": 14000,
        "bench_hours": 220,
        "wood_cost_usd": 1150,
        "wood_mass_kg": 1.65,
    },
    {"tier": "Bench-Built Violin", "price_usd": 24000, "bench_hours": 165, "wood_cost_usd": 850, "wood_mass_kg": 0.42},
]


def fetch_wb_indicator(url_tmpl: str, iso3: str, timeout: float = 8.0) -> float | None:
    req = urllib.request.Request(url_tmpl.format(iso3=iso3), headers={"User-Agent": "TonewoodAtlas/0.1"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    if isinstance(data, list) and len(data) > 1 and isinstance(data[1], list) and data[1]:
        val = data[1][0].get("value")
        if isinstance(val, (int, float)):
            return float(val)
    return None


def build_economics_bundle(use_live_wb: bool = True) -> dict[str, object]:
    rows: list[dict[str, object]] = []
    for c in COUNTRY_SEEDS:
        rec = asdict(c)
        source = "un_comtrade_cites_seed"
        if use_live_wb:
            try:
                pop = fetch_wb_indicator(WB_POP_URL, c.iso3)
                gdp = fetch_wb_indicator(WB_GDP_URL, c.iso3)
                if pop and pop > 0:
                    rec["pop_millions"] = round(pop / 1e6, 2)
                    source = "worldbank_live+comtrade_cites"
                if gdp and gdp > 0:
                    rec["gdp_per_capita_usd"] = round(gdp, 0)
            except (urllib.error.URLError, TimeoutError, ValueError):
                pass
        rec["data_source"] = source
        rows.append(rec)

    return {
        "schema_version": "1.0.0",
        "generated_at": datetime.now(tz=timezone.utc).isoformat(),
        "countries": rows,
        "instrument_tiers": INSTRUMENT_TIERS,
        "citations": [
            "UN Comtrade HS 9202 (String Musical Instruments Trade Flows)",
            "CITES Trade Database & UNODC World Wildlife Crime Report (Rosewood/Mahogany)",
            "World Bank Open Data API (SP.POP.TOTL, NY.GDP.PCAP.CD)",
            "NAMM Global Report & NEA Arts Participation Benchmarks",
        ],
    }


if __name__ == "__main__":
    out = Path(__file__).resolve().parent.parent / "data" / "processed" / "economics.json"
    bundle = build_economics_bundle(use_live_wb=True)
    out.write_text(json.dumps(bundle, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(COUNTRY_SEEDS)} country records to {out}")
