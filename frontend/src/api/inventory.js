import { createHttp } from '../lib/http'
import { ENV } from '../lib/env'

const http = createHttp(ENV.API_BASE)

/**
 * Inventory (Sucursales + Inventarios)
 * Gateway: /api/sucursales, /api/inventarios
 * baseURL = /api => usamos /sucursales, /inventarios
 */
export const InventoryApi = {
  // Sucursales
  listBranches: async () => (await http.get('/sucursales')).data,
  getBranch: async (id) => (await http.get(`/sucursales/${id}`)).data,
  createBranch: async (payload) => (await http.post('/sucursales', payload)).data,
  updateBranch: async (id, payload) => (await http.put(`/sucursales/${id}`, payload)).data,
  removeBranch: async (id) => (await http.delete(`/sucursales/${id}`)).data,

  // Inventarios
  listInventory: async () => (await http.get('/inventarios')).data,
  createInventory: async (payload) => (await http.post('/inventarios', payload)).data,
}