import { useId } from 'react'

// Champ avec son label et l'erreur de l'API dessous. `as` : 'input' (défaut), 'select' ou 'textarea'.
export default function Field({ label, error, as: Tag = 'input', children, ...props }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      >
        {children}
      </Tag>
      {error && (
        <p id={`${id}-error`} className="error">
          {error}
        </p>
      )}
    </div>
  )
}

// Liste déroulante à partir d'un objet { valeur: libellé } ; `empty` ajoute une option vide.
export function SelectField({ options, empty, ...props }) {
  return (
    <Field as="select" {...props}>
      {empty !== undefined && <option value="">{empty}</option>}
      {Object.entries(options).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </Field>
  )
}
