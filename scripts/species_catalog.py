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
