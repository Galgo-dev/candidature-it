import client from './client.js'

// params : { status, contract, stack, page, limit }
export const getApplications = (params, signal) =>
  client.get('/applications', { params, signal }).then((res) => res.data)
export const getApplicationsToFollowUp = (signal) =>
  client.get('/applications/to-follow-up', { signal }).then((res) => res.data)
export const getApplication = (id, signal) =>
  client.get(`/applications/${id}`, { signal }).then((res) => res.data)
export const createApplication = (body) =>
  client.post('/applications', body).then((res) => res.data)
export const updateApplication = (id, body) =>
  client.patch(`/applications/${id}`, body).then((res) => res.data)
export const deleteApplication = (id) => client.delete(`/applications/${id}`)
