import { spawn } from 'node:child_process'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as chromeLauncher from 'chrome-launcher'
import lighthouse from 'lighthouse'
import { categories, chromeFlags, metrics, pages, port, profiles, runs } from './config.mjs'

const root = path.dirname(fileURLToPath(import.meta.url))
const reportsDir = path.join(root, 'reports')
const baseUrl = `http://localhost:${port}`

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(baseUrl)
      if (response.ok) return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }
  throw new Error(`Servidor de preview não respondeu em ${baseUrl}`)
}

function startPreview() {
  return spawn(`corepack pnpm exec vite preview --port ${port} --strictPort`, {
    shell: true,
    stdio: 'ignore',
  })
}

function stopPreview(server) {
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(server.pid), '/t', '/f'], { stdio: 'ignore' })
  } else {
    server.kill('SIGTERM')
  }
}

async function audit(url, config) {
  for (let attempt = 1; ; attempt += 1) {
    const result = await auditOnce(url, config)
    if (!result.lhr.runtimeError || attempt === 3) return result
    console.warn(`Nova tentativa após ${result.lhr.runtimeError.code} em ${url}`)
  }
}

async function auditOnce(url, config) {
  const chrome = await chromeLauncher.launch({
    chromeFlags,
  })
  try {
    const result = await lighthouse(
      url,
      { port: chrome.port, output: ['html', 'json'], logLevel: 'error' },
      config,
    )
    if (!result) throw new Error(`Lighthouse não retornou resultado para ${url}`)
    return result
  } finally {
    await chrome.kill()
  }
}

function formatMetric(id, value) {
  if (id === 'cumulative-layout-shift') return value.toFixed(3)
  return `${Math.round(value)} ms`
}

async function main() {
  await rm(reportsDir, { recursive: true, force: true })
  await mkdir(reportsDir, { recursive: true })
  const server = startPreview()
  const summary = []
  let environment = null

  try {
    await waitForServer()
    for (const page of pages) {
      for (const profile of profiles) {
        const samples = []
        for (let run = 1; run <= runs; run += 1) {
          const { lhr, report } = await audit(`${baseUrl}${page.path}`, profile.config)
          const name = `${page.name}-${profile.name}-${run}`
          await writeFile(path.join(reportsDir, `${name}.html`), report[0])
          await writeFile(path.join(reportsDir, `${name}.json`), report[1])
          environment ??= {
            lighthouse: lhr.lighthouseVersion,
            chrome: lhr.environment.hostUserAgent,
            benchmarkIndex: lhr.environment.benchmarkIndex,
          }
          const sample = {
            run,
            scores: Object.fromEntries(
              categories.map((id) => [id, Math.round((lhr.categories[id].score ?? 0) * 100)]),
            ),
            metrics: Object.fromEntries(
              metrics.map(({ id }) => [id, lhr.audits[id].numericValue ?? 0]),
            ),
          }
          samples.push(sample)
          console.log(name, JSON.stringify(sample.scores))
        }
        summary.push({
          page: page.name,
          path: page.path,
          profile: profile.name,
          median: {
            scores: Object.fromEntries(
              categories.map((id) => [id, median(samples.map((sample) => sample.scores[id]))]),
            ),
            metrics: Object.fromEntries(
              metrics.map(({ id }) => [id, median(samples.map((sample) => sample.metrics[id]))]),
            ),
          },
          samples,
        })
      }
    }
  } finally {
    stopPreview(server)
  }

  const execution = {
    date: new Date().toISOString(),
    node: process.version,
    os: `${os.type()} ${os.release()} ${os.arch()}`,
    cpu: os.cpus()[0]?.model,
    memoryGb: Math.round(os.totalmem() / 1024 ** 3),
    runs,
    server: `vite preview (build de produção) em ${baseUrl}`,
    mocks: 'MSW ativo (VITE_API_MOCKING=enabled), cenário padrao, banco inicial',
    ...environment,
  }
  await writeFile(
    path.join(root, 'results.json'),
    `${JSON.stringify({ execution, summary }, null, 2)}\n`,
  )

  const lines = [
    '# Resultados Lighthouse',
    '',
    `Mediana de ${runs} medições por página e perfil. Relatórios completos em \`lighthouse/reports\`.`,
    '',
    '| Página | Perfil | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...summary.map(({ page, profile, median: result }) =>
      [
        '',
        page,
        profile,
        ...categories.map((id) => result.scores[id]),
        ...metrics.map(({ id }) => formatMetric(id, result.metrics[id])),
        '',
      ]
        .join(' | ')
        .trim(),
    ),
    '',
    '## Ambiente',
    '',
    ...Object.entries(execution).map(([key, value]) => `- ${key}: ${value}`),
    '',
  ]
  await writeFile(path.join(root, 'results.md'), lines.join('\n'))
  console.log(lines.join('\n'))
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
