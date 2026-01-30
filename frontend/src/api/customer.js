import { createHttp } from '../lib/http'
import { ENV } from '../lib/env'

const http = createHttp(ENV.API_BASE)

/**
 * Customer (Clientes + Prescripciones)
 * Gateway: /api/clientes, /api/prescripciones
 * baseURL = /api => usamos /clientes, /prescripciones
 */
export const CustomerApi = {
  // Clientes
  listCustomers: async (q) =>
    (await http.get('/clientes', { params: q ? { q } : {} })).data,
  getCustomer: async (id) => (await http.get(`/clientes/${id}`)).data,
  createCustomer: async (payload) => (await http.post('/clientes', payload)).data,
  updateCustomer: async (id, payload) => (await http.put(`/clientes/${id}`, payload)).data,
  removeCustomer: async (id) => (await http.delete(`/clientes/${id}`)).data,

  // Prescripciones
  listPrescriptions: async (clienteId) =>
    (await http.get('/prescripciones', { params: clienteId ? { clienteId } : {} })).data,
  getPrescription: async (id) => (await http.get(`/prescripciones/${id}`)).data,
  createPrescription: async (clienteId, payload) =>
    (await http.post('/prescripciones', payload, { params: { clienteId } })).data,
}