// A creature's movement modes, as its stat block prints them. The data's
// `speed` object holds feet per mode plus `flyManeuverability` (clumsy, poor,
// average, good or perfect) alongside `fly`.
const MODES = [
  ['land', 'Land'],
  ['fly', 'Fly'],
  ['swim', 'Swim'],
  ['burrow', 'Burrow'],
  ['climb', 'Climb'],
]

export function speedModes(speed) {
  return MODES.filter(([mode]) => speed?.[mode] != null).map(([mode, label]) => ({
    mode,
    label,
    feet: speed[mode],
    maneuverability: mode === 'fly' ? (speed.flyManeuverability ?? null) : null,
  }))
}

// "40 ft. land, 60 ft. fly (good)"
export function formatSpeed(speed) {
  return speedModes(speed)
    .map((m) => `${m.feet} ft. ${m.mode}${m.maneuverability ? ` (${m.maneuverability})` : ''}`)
    .join(', ')
}
