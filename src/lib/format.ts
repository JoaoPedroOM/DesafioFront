export function formatEth(value: string) {
  return `${value} ETH`
}

export function formatEthRange(min: string, max: string) {
  return `${min.replace('.', ',')} - ${max.replace('.', ',')} ETH`
}

const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export function formatDate(value: string) {
  const date = new Date(value)
  return `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]}, ${date.getFullYear()}`
}
