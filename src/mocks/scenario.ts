import { delay, HttpResponse } from 'msw'
import type { ApiError } from '@/types/api'

export const scenarios = [
  'padrao',
  'lento',
  'latencia-variavel',
  'vazio',
  'sem-conexao',
  'erro-servidor',
  'timeout',
  'sessao-expirada',
  'falha-favoritos',
  'carteira-recusada',
  'pagamento-recusado',
  'timeout-pedido',
] as const

export type Scenario = (typeof scenarios)[number]

const storageKey = 'kurio:mock-scenario'
const defaultDelay = 300
const slowDelay = 3000
const variableDelays = [1500, 200, 800]

function isScenario(value: string | null): value is Scenario {
  return scenarios.some((scenario) => scenario === value)
}

function readScenario(): Scenario {
  try {
    const stored = localStorage.getItem(storageKey)
    return isScenario(stored) ? stored : 'padrao'
  } catch {
    return 'padrao'
  }
}

let current = readScenario()
let requestCount = 0

export function getScenario() {
  return current
}

export function setScenario(scenario: Scenario) {
  current = scenario
  requestCount = 0
  try {
    localStorage.setItem(storageKey, scenario)
  } catch {
    return
  }
}

function nextDelay() {
  if (current === 'lento') return slowDelay
  if (current === 'latencia-variavel') {
    const value = variableDelays[requestCount % variableDelays.length]
    requestCount += 1
    return value
  }
  return defaultDelay
}

export async function simulateNetwork() {
  await delay(nextDelay())

  if (current === 'sem-conexao') return HttpResponse.error()

  if (current === 'timeout') await delay('infinite')

  if (current === 'erro-servidor') {
    const body: ApiError = {
      code: 'SERVICE_UNAVAILABLE',
      message: 'Serviço indisponível. Tente novamente em instantes.',
    }
    return HttpResponse.json(body, { status: 503 })
  }
}
