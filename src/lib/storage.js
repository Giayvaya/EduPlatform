/** Small values kept in this browser. Private browsing can block storage; then nothing is kept and the page still works. */
const areaOf = (visit) => (visit ? window.sessionStorage : window.localStorage)

/** `visit`: kept only until this tab is closed. */
export function load(key, { visit = false } = {}) {
  try {
    return JSON.parse(areaOf(visit).getItem(key))
  } catch {
    return null
  }
}

/** `null` removes the value. */
export function save(key, value, { visit = false } = {}) {
  try {
    if (value === null) areaOf(visit).removeItem(key)
    else areaOf(visit).setItem(key, JSON.stringify(value))
  } catch {
    // Blocked or full.
  }
}
