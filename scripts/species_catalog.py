from data_abstractions import ABSTRACTION_SPECIES
from data_temperate import TEMPERATE_SPECIES
from data_tropical import TROPICAL_SPECIES
from schema import Species

TonewoodSpecies = Species
CATALOG: list[Species] = TEMPERATE_SPECIES + TROPICAL_SPECIES + ABSTRACTION_SPECIES
