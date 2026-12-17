from data_abstractions import ABSTRACTION_SPECIES
from data_batch2_a import BATCH2_A
from data_batch2_b import BATCH2_B
from data_batch2_c import BATCH2_C
from data_batch2_d import BATCH2_D
from data_sheet_backs import SHEET_BACK_SPECIES
from data_sheet_tops import SHEET_TOP_SPECIES
from data_temperate import TEMPERATE_SPECIES
from data_tropical import TROPICAL_SPECIES
from schema import Species

TonewoodSpecies = Species
CATALOG: list[Species] = (
    TEMPERATE_SPECIES
    + SHEET_TOP_SPECIES
    + BATCH2_A
    + BATCH2_B
    + TROPICAL_SPECIES
    + SHEET_BACK_SPECIES
    + BATCH2_C
    + BATCH2_D
    + ABSTRACTION_SPECIES
)

MULTI_ROLE_OVERRIDES: dict[str, list[str]] = {
    "honduran_mahogany": ["neck", "back_sides"],
    "african_mahogany": ["neck", "back_sides"],
    "sapele": ["back_sides", "neck"],
    "spanish_cedar": ["neck", "back_sides"],
    "black_walnut": ["back_sides", "neck"],
    "bigleaf_maple": ["back_sides", "neck"],
    "eastern_hard_maple": ["neck", "back_sides"],
    "east_indian_rosewood": ["back_sides", "fingerboard_bridge"],
    "honduran_rosewood": ["back_sides", "fingerboard_bridge"],
    "cocobolo": ["back_sides", "fingerboard_bridge"],
    "bocote": ["back_sides", "fingerboard_bridge"],
    "padauk": ["back_sides", "fingerboard_bridge"],
    "bubinga": ["back_sides", "fingerboard_bridge"],
    "purpleheart": ["back_sides", "fingerboard_bridge", "neck"],
    "wenge": ["fingerboard_bridge", "neck", "back_sides"],
    "gaboon_ebony": ["fingerboard_bridge", "purfling_rosette"],
    "macassar_ebony": ["fingerboard_bridge", "back_sides"],
    "western_red_cedar": ["soundboard", "neck"],
    "alaskan_yellow_cedar": ["soundboard", "neck"],
    "port_orford_cedar": ["soundboard", "neck"],
}


def _dedupe_catalog(items: list[Species]) -> list[Species]:
    seen: set[str] = set()
    unique: list[Species] = []
    for sp in items:
        if sp.id in seen:
            continue
        seen.add(sp.id)
        unique.append(sp)
    return unique


def get_compatible_roles(sp: Species) -> list[str]:
    return MULTI_ROLE_OVERRIDES.get(sp.id, [sp.role])


CATALOG = _dedupe_catalog(CATALOG)
