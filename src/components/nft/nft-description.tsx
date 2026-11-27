import { networkLabels } from '@/lib/labels'
import type { Nft } from '@/types/api'

export function NftDescription({ nft }: { nft: Nft }) {
  const details = [
    {
      label: 'Rede:',
      value: `Cunhado na ${networkLabels[nft.network]} com procedência imutável e metadados armazenados no IPFS.`,
    },
    {
      label: 'Contrato:',
      value: `${nft.contractAddress} • Contrato inteligente ERC-721 verificado.`,
    },
    {
      label: 'Direitos autorais:',
      value: `Direitos autorais do criador: ${nft.royalty}% nas vendas secundárias, pagos automaticamente pelos mercados compatíveis.`,
    },
  ]

  return (
    <section aria-label="Descrição" className="hidden flex-col gap-3 lg:flex">
      <div className="flex gap-10 border-b-[0.3px] border-primary">
        <h2 className="relative pb-3 text-[17px] leading-4 font-bold text-text-accent after:absolute after:inset-x-0 after:-bottom-px after:h-0.75 after:bg-primary">
          Detalhes do NFT
        </h2>
        <span aria-disabled="true" className="pb-3 text-[17px] leading-4">
          Avaliações de colecionadores ({nft.reviewCount})
        </span>
      </div>
      <p className="text-sm leading-6 text-text-secondary">{nft.story}</p>
      <dl className="text-sm leading-6">
        {details.map((item) => (
          <div key={item.label}>
            <dt className="font-bold">{item.label}</dt>
            <dd className="text-text-secondary">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
