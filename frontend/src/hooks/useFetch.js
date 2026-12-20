import axios from 'axios'
import { useEffect, useState } from 'react'
import { apiError } from '../api/client.js'

// Charge fn(signal) et expose les trois états. `key` relance le chargement quand il change.
export function useFetch(fn, key = '') {
  const [state, setState] = useState({ data: null, error: null, key })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fn(controller.signal)
      .then((data) => setState({ data, error: null, key }))
      .catch((err) => {
        if (!axios.isCancel(err)) setState({ data: null, error: apiError(err).message, key })
      })
    return () => controller.abort()
    // fn est recréée à chaque rendu : c'est `key` qui dit quand recharger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick])

  // Un résultat obtenu pour une autre clé est périmé ; après reload(), l'ancien reste affiché jusqu'au nouveau.
  const fresh = state.key === key
  return {
    data: fresh ? state.data : null,
    error: fresh ? state.error : null,
    reload: () => setTick((t) => t + 1),
  }
}
