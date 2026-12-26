import { Fragment } from 'react'

interface Props {
  readonly objects: readonly {
    readonly id: string
    readonly name: string
    readonly note: string
    readonly facts?: readonly { readonly label: string; readonly value: string }[]
  }[]
  readonly selected: string | null
  readonly onClear: () => void
}

/** Ce que l'on sait de l'objet sélectionné. Rien si rien ne l'est. */
export function SelectionPanel({ objects, selected, onClear }: Props) {
  const object = objects.find((item) => item.id === selected)
  return (
    <>
      {/* Toujours présent : un lecteur d'écran annonce ses changements. */}
      <p role="status" className="sr-only">
        {object ? `Sélection : ${object.name}` : ''}
      </p>
      {object && (
        <section className="readout selection" aria-label="Sélection">
          <h2>{object.name}</h2>
          <p>{object.note}</p>
          {object.facts && (
            <dl>
              {object.facts.map(({ label, value }) => (
                <Fragment key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </Fragment>
              ))}
            </dl>
          )}
          <button type="button" className="secondary" onClick={onClear}>
            Désélectionner
          </button>
        </section>
      )}
    </>
  )
}
