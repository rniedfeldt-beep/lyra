import { speedModes } from '../lib/speed'

// Speed as its own row of pills, one per movement mode, for any creature
// stat block (summons, Quen, wild shape forms).
export default function SpeedRow({ speed, note }) {
  return (
    <div className="speed-row">
      <div className="stat-row-group">
        {speedModes(speed).map((m) => (
          <div className="stat-pill" key={m.mode}>
            <span className="stat-pill-label">{m.label} speed</span>
            <span className="stat-pill-value">{m.feet} ft.</span>
            {m.maneuverability && <span className="speed-maneuverability">{m.maneuverability}</span>}
          </div>
        ))}
      </div>
      {note && <p className="note">{note}</p>}
    </div>
  )
}
