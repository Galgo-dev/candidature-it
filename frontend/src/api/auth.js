import client from './client.js'

export const register = (body) => client.post('/auth/register', body).then((res) => res.data)
export const login = (body) => client.post('/auth/login', body).then((res) => res.data)
export const getMe = (signal) => client.get('/auth/me', { signal }).then((res) => res.data)
