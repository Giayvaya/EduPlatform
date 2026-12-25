import { Fragment } from 'react'

/**
 * Puts elements into a translated text, so each language keeps its own word order:
 * <Fill text="{done} of {total}" values={{ done: <strong>1</strong>, total: 5 }} />
 */
export default function Fill({ text, values }) {
  return text.split(/\{(\w+)\}/).map((part, index) => (
    <Fragment key={index}>{index % 2 ? values[part] : part}</Fragment>
  ))
}
