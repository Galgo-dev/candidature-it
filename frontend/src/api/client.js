import axios from 'axios'

// shortcut: token JWT dans localStorage (exposé en cas de XSS) ; passer à un cookie httpOnly avant tout usage réel avec de vraies données.
const client = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  timeout: 10000,
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      // AuthProvider écoute cet évènement : le client Axios vit hors de React.
      window.dispatchEvent(new Event('auth:logout'))
    }
    return Promise.reject(error)
  },
)

// Ramène toute erreur Axios au format du contrat : { message, fields: { champ: message } }.
export function apiError(err) {
  const data = err.response?.data
  const fields = {}
  for (const d of data?.details ?? []) fields[d.field] ??= d.message
  return {
    message: data?.message ?? (err.response ? 'Erreur du serveur.' : 'Serveur injoignable.'),
    fields,
  }
}

export default client
