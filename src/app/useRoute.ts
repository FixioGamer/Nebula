import { useEffect, useRef, useSyncExternalStore } from 'react'
import { formatRoute, parseRoute, ROUTE_TITLES, type Route } from './route.ts'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function navigate(route: Route, { replace = false } = {}) {
  const hash = formatRoute(route)
  if (replace) window.location.replace(hash)
  else window.location.hash = hash
}

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const route = parseRoute(hash)
  const previous = useRef(hash)

  useEffect(() => {
    document.title = ROUTE_TITLES[parseRoute(hash).screen]
    if (previous.current === hash) return
    previous.current = hash
    // Le clavier et les lecteurs d'écran repartent du nouvel écran.
    const main = document.querySelector('main')
    if (main && !main.contains(document.activeElement)) {
      main.tabIndex = -1
      main.focus()
    }
  }, [hash])

  return { route, hash }
}
