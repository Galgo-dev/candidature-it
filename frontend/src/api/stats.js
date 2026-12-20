import client from './client.js'

export const getStats = (signal) => client.get('/stats', { signal }).then((res) => res.data)
export const getHealth = (signal) => client.get('/health', { signal }).then((res) => res.data)
