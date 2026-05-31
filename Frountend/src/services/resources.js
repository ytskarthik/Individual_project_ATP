import { api } from './api'

export async function getExpenses() {
  const response = await api.get('/expenses')
  return response.data.payload || []
}

export async function createExpense(values) {
  const response = await api.post('/expenses', values)
  return response.data.payload
}

export async function updateExpense(id, values) {
  const response = await api.put(`/expenses/${id}`, values)
  return response.data.payload
}

export async function deleteExpense(id) {
  await api.delete(`/expenses/${id}`)
}

export async function getIncome() {
  const response = await api.get('/income')
  return response.data.payload || []
}

export async function createIncome(values) {
  const response = await api.post('/income', values)
  return response.data.payload
}

export async function updateIncome(id, values) {
  const response = await api.put(`/income/${id}`, values)
  return response.data.payload
}

export async function deleteIncome(id) {
  await api.delete(`/income/${id}`)
}

export async function getBudgets() {
  const response = await api.get('/budget')
  return response.data.payload || []
}

export async function createBudget(values) {
  const response = await api.post('/budget', values)
  return response.data.payload
}

export async function deleteBudget(id) {
  await api.delete(`/budget/${id}`)
}

export async function calculateTax(values) {
  const response = await api.post('/tax/calculate', values)
  return response.data.payload
}

export async function getTaxHistory() {
  const response = await api.get('/tax/history')
  return response.data.payload || []
}