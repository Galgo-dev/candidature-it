// Les trois états d'un useFetch : chargement, erreur, données (children est une fonction des données).
export default function Fetched({ state, children }) {
  if (state.error) {
    return (
      <p role="alert" className="error">
        {state.error}{' '}
        <button type="button" onClick={state.reload}>
          Réessayer
        </button>
      </p>
    )
  }
  if (state.data === null) return <p role="status">Chargement…</p>
  return children(state.data)
}
