export function formatEth(value: string) {
  return `${value} ETH`
}

export function formatEthRange(min: string, max: string) {
  return `${min.replace('.', ',')} - ${max.replace('.', ',')} ETH`
}
