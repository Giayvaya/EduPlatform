import Icon from '../study/Icons'

/** The coloured top of a teacher or course page. `side` stands at its right on wide screens. */
export default function PageBand({ back, children, side, tall = false }) {
  return (
    <div className={`band ${tall ? 'band--tall' : ''}`}>
      <div className="wrap band__inner">
        <div className="band__text">
          <a className="text-link" href={back.href}>
            <Icon name="back" size={18} />
            {back.name}
          </a>
          {children}
        </div>
        {side}
      </div>
    </div>
  )
}

/** Buttons that move to a part of the page. The address after # is the page itself, so these are not links. */
export function PageParts({ label, parts }) {
  return (
    <nav className="page-parts" aria-label={label}>
      {parts.map(({ id, name }) => (
        <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}>
          {name}
        </button>
      ))}
    </nav>
  )
}
