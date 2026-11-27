import { useCallback } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { CatalogSearch } from '@/lib/catalog-search'

export function useCatalogNavigation() {
  const navigate = useNavigate({ from: '/' })

  const update = useCallback(
    (patch: Partial<CatalogSearch>, options: { replace?: boolean } = {}) =>
      navigate({
        search: (prev) => ({ ...prev, pagina: undefined, ...patch }),
        replace: options.replace,
        resetScroll: false,
      }),
    [navigate],
  )

  const search = useCallback((busca?: string) => update({ busca }, { replace: true }), [update])

  return { update, search }
}
