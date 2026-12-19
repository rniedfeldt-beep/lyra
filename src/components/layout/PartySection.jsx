import './partySection.css'

// A visually distinct, color-coded block with a sticky header, so whoever's
// stats you're looking at (Lyra, Quen, a summon) stays legible while you
// scroll the rest of the single long page.
//
// `jump` lists the section in the tab's section index under its title (or
// `jumpLabel`); `jumpDetail` and `jumpLast` are explained in SectionIndex.
export default function PartySection({
  color,
  title,
  subtitle,
  jump = false,
  jumpLabel,
  jumpDetail,
  jumpLast = false,
  children,
}) {
  return (
    <div
      className={`party-section party-section-${color}`}
      data-jump={jump ? (jumpLabel ?? title) : undefined}
      data-jump-detail={jumpDetail}
      data-jump-last={jumpLast ? '' : undefined}
    >
      <div className="party-section-header">
        <span className="party-section-title">{title}</span>
        {subtitle && <span className="party-section-subtitle">{subtitle}</span>}
      </div>
      <div className="party-section-body">{children}</div>
    </div>
  )
}
