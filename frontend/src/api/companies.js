import client from './client.js'

export const getCompanies = (signal) => client.get('/companies', { signal }).then((res) => res.data)
export const getCompany = (id, signal) =>
  client.get(`/companies/${id}`, { signal }).then((res) => res.data)
export const createCompany = (body) => client.post('/companies', body).then((res) => res.data)
export const updateCompany = (id, body) =>
  client.patch(`/companies/${id}`, body).then((res) => res.data)
export const deleteCompany = (id) => client.delete(`/companies/${id}`)
