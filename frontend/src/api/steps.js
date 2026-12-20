import client from './client.js'

export const createStep = (applicationId, body) =>
  client.post(`/applications/${applicationId}/steps`, body).then((res) => res.data)
export const updateStep = (id, body) => client.patch(`/steps/${id}`, body).then((res) => res.data)
export const deleteStep = (id) => client.delete(`/steps/${id}`)
