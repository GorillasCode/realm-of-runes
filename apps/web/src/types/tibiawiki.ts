export interface TibiaLootEntry {
  itemName?: string;
  amount?: string;
  rarity?: string;
}

/** Subset of TibiaWikiApi creature JSON used by the Monsters page. */
export interface TibiaCreature {
  name?: string;
  hp?: string;
  exp?: string;
  speed?: string;
  armor?: string;
  occurrence?: string;
  creatureclass?: string;
  bestiaryclass?: string;
  bestiarytext?: string;
  behaviour?: string;
  location?: string;
  loot?: TibiaLootEntry[];
  sounds?: string[];
}

/** Subset of TibiaWikiApi item JSON used by the Items page. */
export interface TibiaItem {
  name?: string;
  weight?: string;
  value?: string;
  npcvalue?: string;
  attack?: string;
  defense?: string;
  defensemod?: string;
  objectclass?: string;
  primarytype?: string;
  slot?: string;
  weapontype?: string;
  levelrequired?: string;
  pickupable?: string;
  marketable?: string;
  usable?: string;
  hands?: string;
  notes?: string;
  droppedby?: string[];
}

export interface TibiaHuntingLowerLevel {
  areaname?: string;
  lvlpaladins?: string;
  lvlmages?: string;
  lvlknights?: string;
}

/** Subset of TibiaWikiApi geography / location JSON used by the Locations page. */
export interface TibiaLocation {
  name?: string;
  ruler?: string;
  organization?: string;
  near?: string;
  implemented?: string;
  population?: string;
  map?: string;
  map2?: string;
}

/** Subset of TibiaWikiApi hunting place JSON used by the Hunting places page. */
export interface TibiaHuntingPlace {
  name?: string;
  city?: string;
  location?: string;
  vocation?: string;
  loot?: string;
  exp?: string;
  lvlmages?: string;
  lvlknights?: string;
  lvlpaladins?: string;
  skpaladins?: string;
  skknights?: string;
  skmages?: string;
  defknights?: string;
  implemented?: string;
  bestloot?: string;
  map?: string;
  map2?: string;
  lowerlevels?: TibiaHuntingLowerLevel[];
}
