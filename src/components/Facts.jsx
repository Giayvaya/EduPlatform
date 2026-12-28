import { Fragment } from 'react'

/** "a · b · c" on one line. A line that is too long breaks between two facts, never inside one. */
export default function Facts({ items }) {
  const shown = items.filter(Boolean)
  return shown.map((item, index) => (
    <Fragment key={index}>
      <span className="fact">
        {item}
        {index < shown.length - 1 && ' ·'}
      </span>{' '}
    </Fragment>
  ))
}
