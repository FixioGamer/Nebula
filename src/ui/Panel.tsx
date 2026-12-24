import type { ReactNode } from 'react'

interface Props {
  readonly title: string
  readonly open?: boolean
  readonly children: ReactNode
}

/** Panneau repliable, utilisable au clavier. */
export function Panel({ title, open = false, children }: Props) {
  return (
    <details className="panel" open={open}>
      <summary>{title}</summary>
      <div className="panel-body">{children}</div>
    </details>
  )
}
