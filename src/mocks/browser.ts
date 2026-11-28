import { setupWorker } from 'msw/browser'
import { resetDb } from './db'
import { handlers } from './handlers'
import { getScenario, scenarios, setScenario, type Scenario } from './scenario'

type MockControls = {
  scenarios: readonly Scenario[]
  getScenario: () => Scenario
  setScenario: (scenario: Scenario) => void
  reset: () => void
}

declare global {
  interface Window {
    kurioMocks: MockControls
  }
}

export async function startMocks() {
  window.kurioMocks = {
    scenarios,
    getScenario,
    setScenario,
    reset: () => {
      resetDb()
      setScenario('padrao')
      window.location.reload()
    },
  }

  await setupWorker(...handlers).start({ onUnhandledRequest: 'bypass', quiet: true })
  if (!navigator.serviceWorker.controller) {
    console.error(
      'A API simulada (MSW) não controla esta página. Este navegador pode bloquear service workers.',
    )
  }
}
