from dataclasses import asdict, dataclass
from typing import Literal

Role = Literal["soundboard", "back_sides", "neck", "fingerboard_bridge", "purfling_rosette"]
Cites = Literal["None", "Appendix II", "Appendix I", "Precautionary (App. I/II)"]
Risk = Literal["Low", "Moderate", "High"]


@dataclass(frozen=True)
class Species:
    id: str
    common_name: str
    scientific_name: str
    gbif_taxon_key: int
    region: str
    biome: str
    role: Role
    cites: Cites
    cites_note: str
    governance_risk: Risk
    governance_note: str
    rotation_years: int
    is_abstraction: bool
    density_kg_m3: float
    density_range: tuple[float, float]
    youngs_modulus_gpa: float
    modulus_range: tuple[float, float]
    janka_n: int
    radial_shrink_pct: float
    tangential_shrink_pct: float
    damping_tan_delta: float
    landmark: bool
    sample_points: list[tuple[float, float]]
    source_citation: str

    def to_dict(self) -> dict[str, object]:
        return asdict(self)
