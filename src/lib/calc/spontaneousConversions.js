// The spells Lyra can cast spontaneously at a given spell level: every spell
// in a conversion family (data/tables/spontaneousConversions.json) whose
// druid level is that level. A family with no spell at a level contributes
// nothing there — druids have no Cure spell at 2nd — and a level Lyra gains
// later picks up its spells with no edit to the table.
//
// `spellGroups` are the merged data/spells entries. Returns spell names in
// family order.
export function conversionsForLevel(spellGroups, families, level) {
  return families.flatMap((family) => {
    const pattern = new RegExp(family.namePattern, 'i')
    return spellGroups
      .filter((g) => g.levels.includes(level) && pattern.test(g.name))
      .map((g) => g.name)
      .sort((a, b) => a.localeCompare(b))
  })
}
