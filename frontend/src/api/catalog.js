import { createHttp } from '../lib/http'
import { ENV } from '../lib/env'

const http = createHttp(ENV.API_BASE)

/**
 * Catalog (Medicamentos)
 * Gateway: /api/medicamentos
 * En este cliente, baseURL = /api  => aquí usamos /medicamentos
 */
export const CatalogApi = {
  list: async () => (await http.get('/medicamentos')).data,
  get: async (id) => (await http.get(`/medicamentos/${id}`)).data,
  create: async (payload) => (await http.post('/medicamentos', payload)).data,
  update: async (id, payload) => (await http.put(`/medicamentos/${id}`, payload)).data,
  remove: async (id) => (await http.delete(`/medicamentos/${id}`)).data,
}