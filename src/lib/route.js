import { useSyncExternalStore } from 'react'

const subscribe = (onChange) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Reads "#/courses?exam=ielts" as { page: 'courses', id: undefined, query }. */
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const [path, search = ''] = hash.replace(/^#\/?/, '').split('?')
  const [page = '', id] = path.split('/')
  return { hash, page: page || 'home', id, query: new URLSearchParams(search) }
}
