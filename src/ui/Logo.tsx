/** Une étoile, son orbite inclinée et une planète. */
export function Logo({ size = '1.4em' }: { readonly size?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse
        cx="32"
        cy="32"
        rx="29"
        ry="12"
        fill="none"
        stroke="var(--color-oxygen)"
        strokeWidth="3"
        transform="rotate(-28 32 32)"
      />
      <circle cx="32" cy="32" r="9" fill="var(--color-hydrogen)" />
      <circle cx="57.6" cy="18.4" r="5" fill="var(--color-starlight)" />
    </svg>
  )
}
