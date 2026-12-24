import { Panel } from './Panel.tsx'

/** Fiche d'un objet. Chaque type d'objet fournit la sienne à partir de ses données. */
export interface Inspection {
  readonly kind: string
  readonly name: string
  readonly sections: readonly {
    readonly title: string
    readonly properties: readonly { readonly label: string; readonly value: string }[]
  }[]
}

interface Props {
  readonly inspection: Inspection
  readonly onClose: () => void
}

export function Inspector({ inspection, onClose }: Props) {
  return (
    <aside className="inspector" aria-label={`Fiche : ${inspection.name}`}>
      <header>
        <div>
          <h2>{inspection.name}</h2>
          <p className="muted">{inspection.kind}</p>
        </div>
        <button type="button" className="secondary" onClick={onClose}>
          Fermer la fiche
        </button>
      </header>
      {inspection.sections.map((section) => (
        <Panel key={section.title} title={section.title} open>
          <dl>
            {section.properties.map((property) => (
              <div key={property.label}>
                <dt>{property.label}</dt>
                <dd>{property.value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      ))}
    </aside>
  )
}
