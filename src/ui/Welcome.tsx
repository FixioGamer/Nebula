/** Présentation d'accueil : seulement ce qui existe réellement aujourd'hui. */
export function Welcome({ onClose }: { readonly onClose: () => void }) {
  return (
    <section className="welcome" aria-label="Bienvenue">
      <h2>Bienvenue</h2>
      <ol>
        <li>Créez un univers avec un nom et une graine.</li>
        <li>Ouvrez-le depuis la bibliothèque et regardez autour de vous.</li>
        <li>Voyez une planète de près dans le banc d’essai graphique.</li>
      </ol>
      <p className="muted">
        NEBULA est en construction : les univers ne sont pas encore générés, et la planète
        du banc est un essai.
      </p>
      <button type="button" className="secondary" onClick={onClose}>
        J’ai compris
      </button>
    </section>
  )
}
