import { loadingLabel, loadingPercent, type LoadingState } from './loading.ts'

export function LoadingBar({ state }: { readonly state: LoadingState }) {
  const percent = loadingPercent(state)
  return (
    <div className={percent === 100 ? 'loading done' : 'loading'}>
      <progress max={100} value={percent} aria-label="Chargement" />
      <span className="muted">
        {loadingLabel(state)}, {percent} %
      </span>
    </div>
  )
}
