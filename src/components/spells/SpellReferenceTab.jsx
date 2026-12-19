import { useMemo, useState } from 'react'
import {
  spellGroups,
  spellFileCounts,
  spellFileIssueBreakdown,
  sourceBooks,
} from '../../lib/spellReferenceData'
import { normalizeSourceKey, groupedSourceLabel } from '../../lib/calc/spellReference'
import { SPELL_LEVEL_LABELS } from '../../lib/format'
import ErrorBoundary from '../ErrorBoundary'
import { PrintingBlock } from './SpellPrinting'
import './spellReference.css'

const LEVELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

// Defaults collapsed — a diagnostic aid for spotting a truncated or
// malformed sourcebook extraction, not something read on every visit.
function Collapsible({ title, defaultExpanded, children }) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  return (
    <div className="collapsible">
      <button type="button" className="collapsible-toggle" onClick={() => setExpanded((e) => !e)}>
        <span className={`chevron${expanded ? '' : ' collapsed'}`}>▾</span>
        {title}
      </button>
      {expanded && <div className="collapsible-body">{children}</div>}
    </div>
  )
}

// A grouped title (e.g. "Dragon Magazine") stands in for however many
// distinct issues its file actually contains — expandable, defaulting to
// collapsed, so the per-issue counts are available without cluttering the
// list by default. A title with no breakdown renders as the plain leaf row
// it always has.
function SourcebookRow({ title, count, breakdown }) {
  const [expanded, setExpanded] = useState(false)
  if (!breakdown) {
    return (
      <li>
        <span className="spell-load-report-title">{title}</span>
        <span className="spell-load-report-count">{count}</span>
      </li>
    )
  }
  const issues = Object.keys(breakdown).sort()
  return (
    <li className="spell-load-report-group">
      <button type="button" className="spell-load-report-row-toggle" onClick={() => setExpanded((e) => !e)}>
        <span className="spell-load-report-row-toggle-label">
          <span className={`chevron${expanded ? '' : ' collapsed'}`}>▾</span>
          <span className="spell-load-report-title">{title}</span>
        </span>
        <span className="spell-load-report-count">{count}</span>
      </button>
      {expanded && (
        <ul className="spell-load-report-sublist">
          {issues.map((issue) => (
            <li key={issue}>
              <span className="spell-load-report-title">{issue}</span>
              <span className="spell-load-report-count">{breakdown[issue]}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

function LoadReport() {
  const bookTitles = Object.keys(spellFileCounts).sort()
  return (
    <div className="spell-load-report">
      <p className="breakdown">Spell count: {spellGroups.length}</p>
      <Collapsible title="Sourcebooks" defaultExpanded={false}>
        <ul className="spell-load-report-list">
          {bookTitles.map((title) => (
            <SourcebookRow
              key={title}
              title={title}
              count={spellFileCounts[title]}
              breakdown={spellFileIssueBreakdown[title]}
            />
          ))}
        </ul>
      </Collapsible>
    </div>
  )
}

// The level results are grouped/sorted by. A specific numeric level filter
// pins every result to that level (they all share it, by construction of
// the filter); browsing "All" or "Sp" both fall back to each spell's lowest
// printed level, so a spell whose printings disagree still lands in one
// sensible place, and a dual spell/spell-like entry like Intensify Manifest
// Zone still groups under its real level (7th) rather than getting pulled
// into a generic spell-like bucket.
function sortLevelFor(group, levelFilter) {
  if (typeof levelFilter === 'number') return levelFilter
  return group.levels.length ? Math.min(...group.levels) : null
}

// Spells with no druid level sort after every level, each kind together.
function unlevelledSection(group) {
  if (group.isCantrip) return 'Arcane Cantrips'
  return group.hasSpellLike ? 'Spell-Like Ability' : 'Level Unknown'
}

function levelHeaderLabel(level, group) {
  if (level == null) return unlevelledSection(group)
  if (level === 0) return 'Orisons'
  return `${SPELL_LEVEL_LABELS[level]} Level`
}

function SpellCard({ group, levelHeader }) {
  return (
    <>
      {levelHeader && <h4 className="spell-level-header">{levelHeader}</h4>}
      <div className="spell-card">
        <div className="spell-card-header">
          <h3>{group.name}</h3>
          {group.levelsDisagree && (
            <span className="spell-level-disagree-badge">Levels differ across printings</span>
          )}
        </div>
        {group.printings.map((p) => (
          <PrintingBlock key={p.source} printing={p} />
        ))}
      </div>
    </>
  )
}

export default function SpellReferenceTab() {
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const sourceKey = sourceFilter === 'all' ? null : normalizeSourceKey(sourceFilter)
    const matches = spellGroups.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q)) return false
      if (levelFilter === 'sp' && !g.hasSpellLike) return false
      if (typeof levelFilter === 'number' && !g.levels.includes(levelFilter)) return false
      if (sourceKey && !g.printings.some((p) => normalizeSourceKey(groupedSourceLabel(p.source)) === sourceKey))
        return false
      return true
    })
    return matches.sort((a, b) => {
      const aLevel = sortLevelFor(a, levelFilter) ?? Infinity
      const bLevel = sortLevelFor(b, levelFilter) ?? Infinity
      if (aLevel !== bLevel) return aLevel - bLevel
      if (aLevel === Infinity) {
        const bySection = unlevelledSection(a).localeCompare(unlevelledSection(b))
        if (bySection !== 0) return bySection
      }
      return a.name.localeCompare(b.name)
    })
  }, [search, levelFilter, sourceFilter])

  return (
    <div className="spell-reference">
      <LoadReport />

      <div className="spell-filters">
        <input
          type="text"
          className="spell-search"
          placeholder="Search spell name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="spell-level-filter">
          <button
            type="button"
            className={levelFilter === 'all' ? 'active' : ''}
            onClick={() => setLevelFilter('all')}
          >
            All
          </button>
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              className={levelFilter === l ? 'active' : ''}
              onClick={() => setLevelFilter(l)}
            >
              {SPELL_LEVEL_LABELS[l]}
            </button>
          ))}
          <button
            type="button"
            className={levelFilter === 'sp' ? 'active' : ''}
            onClick={() => setLevelFilter('sp')}
          >
            Sp
          </button>
        </div>
        <select
          className="spell-source-filter"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
        >
          <option value="all">All sources</option>
          {sourceBooks.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <p className="spell-results-count">
        {filtered.length} of {spellGroups.length} spells
      </p>

      {filtered.length === 0 ? (
        <p className="breakdown">No spells match.</p>
      ) : (
        <div className="spell-results-list">
          {filtered.map((g, i) => {
            const level = sortLevelFor(g, levelFilter)
            const header = levelHeaderLabel(level, g)
            const prev = i > 0 ? filtered[i - 1] : null
            const prevHeader = prev && levelHeaderLabel(sortLevelFor(prev, levelFilter), prev)
            return (
              <ErrorBoundary key={g.name} label={`"${g.name}"`}>
                <SpellCard
                  group={g}
                  levelHeader={header !== prevHeader ? header : null}
                />
              </ErrorBoundary>
            )
          })}
        </div>
      )}
    </div>
  )
}
