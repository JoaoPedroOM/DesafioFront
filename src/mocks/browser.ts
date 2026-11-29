import { setupWorker } from 'msw/browser'
import { resetDb } from './db'
import { handlers } from './handlers'
import { resumePendingOrders } from './handlers/orders'
import { publishStaleNft, updateNft, type NftChanges } from './nft-events'
import { connectedClients, dropConnections, replayLastEvent } from './realtime'
import { getScenario, scenarios, setScenario, type Scenario } from './scenario'

type MockControls = {
  scenarios: readonly Scenario[]
  getScenario: () => Scenario
  setScenario: (scenario: Scenario) => void
  reset: () => void
  updateNft: (nftId: string, changes: NftChanges) => unknown
  publishStaleNft: (nftId: string) => unknown
  replayLastEvent: () => unknown
  dropRealtime: () => void
  realtimeClients: () => number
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
    updateNft,
    publishStaleNft,
    replayLastEvent,
    dropRealtime: dropConnections,
    realtimeClients: connectedClients,
  }

  await setupWorker(...handlers).start({ onUnhandledRequest: 'bypass', quiet: true })
  resumePendingOrders()
  if (!navigator.serviceWorker.controller) {
    console.error(
      'A API simulada (MSW) não controla esta página. Este navegador pode bloquear service workers.',
    )
  }
}
