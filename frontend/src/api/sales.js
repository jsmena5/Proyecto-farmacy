import { createHttp } from '../lib/http'
import { ENV } from '../lib/env'

const http = createHttp(ENV.API_BASE)

/**
 * Sales (Ventas)
 * Gateway: /api/ventas
 * baseURL = /api => usamos /ventas
 */
export const SalesApi = {
  list: async ({ sucursalId, from, to } = {}) =>
    (await http.get('/ventas', { params: { sucursalId, from, to } })).data,
  get: async (id) => (await http.get(`/ventas/${id}`)).data,
  create: async (payload) => (await http.post('/ventas', payload)).data,
}