import desktopConfig from 'lighthouse/core/config/desktop-config.js'

export const port = 4280

export const runs = 3

export const pages = [
  { name: 'inicio', path: '/' },
  { name: 'detalhe', path: '/mercado/nft-001' },
]

export const profiles = [
  { name: 'mobile', config: { extends: 'lighthouse:default' } },
  { name: 'desktop', config: desktopConfig },
]

export const categories = ['performance', 'accessibility', 'best-practices', 'seo']

export const metrics = [
  { id: 'largest-contentful-paint', label: 'LCP' },
  { id: 'cumulative-layout-shift', label: 'CLS' },
  { id: 'total-blocking-time', label: 'TBT' },
]

export const chromeFlags = ['--headless=new', '--no-first-run', '--no-default-browser-check']
