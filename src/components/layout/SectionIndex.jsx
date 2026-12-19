import { useEffect, useRef, useState } from 'react'
import './sectionIndex.css'

// A jump list for the current tab, opened from the pinned combat bar. It is
// read from the page each time it opens, never hand-listed, so it follows
// sections as they move, appear (a new summon) or go. An entry is:
//  - any element with `data-jump` (PartySection's `jump` props, or a block
//    inside a card); an empty value means "use my own heading";
//  - any `section.card`, under its h2, unless it sits inside a party section
//    that is itself an entry (that one already covers it).
// `data-jump-last` entries are listed after the rest; `data-jump-detail` adds
// a short line to tell look-alike entries apart.
function headingText(el) {
  const heading = el.querySelector('h2, h3, .collapsible-toggle')
  if (!heading) return ''
  const copy = heading.cloneNode(true)
  copy.querySelectorAll('.chevron').forEach((c) => c.remove())
  return copy.textContent.trim()
}

function collectSections(root) {
  const entries = [...root.querySelectorAll('[data-jump], section.card')]
    .filter((el) => el.matches('.party-section') || !el.closest('.party-section[data-jump]'))
    .map((el) => ({
      el,
      label: el.dataset.jump || headingText(el),
      detail: el.dataset.jumpDetail ?? null,
      last: el.dataset.jumpLast != null,
    }))
    .filter((e) => e.label)
  return [...entries.filter((e) => !e.last), ...entries.filter((e) => e.last)]
}

// Puts the section just under everything pinned above it: the combat bar, the
// tab bar and, for a card inside a party section, that section's own header.
function scrollToSection(el) {
  const height = (node) => node?.offsetHeight ?? 0
  let pinned = height(document.querySelector('.combat-bar')) + height(document.querySelector('.tab-bar'))
  const party = el.closest('.party-section')
  if (party && party !== el) pinned += height(party.querySelector(':scope > .party-section-header'))
  window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - pinned - 4)
}

export default function SectionIndex() {
  const [entries, setEntries] = useState(null)
  const ref = useRef(null)
  const open = entries != null

  useEffect(() => {
    if (!open) return
    const closeOutside = (e) => {
      if (!ref.current?.contains(e.target)) setEntries(null)
    }
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') setEntries(null)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  function jump(entry) {
    setEntries(null)
    scrollToSection(entry.el)
  }

  return (
    <div className="section-index" ref={ref}>
      <button
        type="button"
        className="section-index-toggle"
        aria-label="Jump to section"
        aria-expanded={open}
        onClick={() => setEntries(open ? null : collectSections(document.querySelector('.sheet')))}
      >
        ☰
      </button>
      {open && (
        <nav className="section-index-panel" aria-label="Sections">
          <ul>
            {entries.map((entry, i) => (
              <li key={i}>
                <button type="button" onClick={() => jump(entry)}>
                  <span>{entry.label}</span>
                  {entry.detail && <span className="section-index-detail">{entry.detail}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}
