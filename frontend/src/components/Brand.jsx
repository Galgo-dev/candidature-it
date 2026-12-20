// Nom du produit et son signe : trois stations d'une ligne, la dernière atteinte.
export default function Brand() {
  return (
    <span className="brand">
      <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true">
        <path d="M6 6h22" stroke="#d5dbd8" strokeWidth="3" />
        <circle cx="6" cy="6" r="4" fill="#fff" stroke="#7a8691" strokeWidth="3" />
        <circle cx="17" cy="6" r="4" fill="#fff" stroke="#2f6fdb" strokeWidth="3" />
        <circle cx="28" cy="6" r="5.5" fill="#0b5d57" />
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
