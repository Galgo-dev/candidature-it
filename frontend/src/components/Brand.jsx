// Nom du produit et son signe : trois stations d'une ligne, la dernière atteinte.
export default function Brand() {
  return (
    <span className="brand">
      <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true">
        <path d="M6 6h22" style={{ stroke: 'var(--line)' }} strokeWidth="3" />
        <circle cx="6" cy="6" r="4" style={{ fill: 'var(--surface)' }} stroke="#8f9aa4" strokeWidth="3" />
        <circle cx="17" cy="6" r="4" style={{ fill: 'var(--surface)' }} stroke="#5b93f0" strokeWidth="3" />
        <circle cx="28" cy="6" r="5.5" style={{ fill: 'var(--pine)' }} />
      </svg>
      Candidatures IT
    </span>
  )
}

export function StatusBadge({ status, children }) {
  return (
    <span className="status" data-status={status}>
      {children}
    </span>
  )
}
