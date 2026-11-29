import { useId, useRef, useState } from 'react'
import ImageIcon from '@/assets/icons/image.svg?react'
import { avatarTypes, maxAvatarBytes, resizeImage } from '@/lib/image'

type AvatarFieldProps = {
  value: string | null
  onChange: (value: string | null) => void
  error?: string
}

export function AvatarField({ value, onChange, error }: AvatarFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const inputRef = useRef<HTMLInputElement>(null)
  const operation = useRef(0)
  const [localError, setLocalError] = useState<string | null>(null)
  const message = localError ?? error

  const pick = async (file: File | undefined) => {
    if (!file) return
    const current = ++operation.current
    if (!avatarTypes.includes(file.type) || file.size > maxAvatarBytes) {
      setLocalError('Envie uma imagem PNG, JPG ou WebP de até 2 MB.')
      return
    }
    try {
      const resized = await resizeImage(file)
      if (current !== operation.current) return
      onChange(resized)
      setLocalError(null)
    } catch {
      if (current === operation.current) {
        setLocalError('Não foi possível ler esta imagem. Tente outra.')
      }
    }
  }

  const remove = () => {
    operation.current += 1
    setLocalError(null)
    onChange(null)
  }

  return (
    <div role="group" aria-labelledby={id} className="flex w-full flex-col gap-2.5 lg:w-104.25">
      <span id={id} className="flex h-7.25 items-center text-[15px] leading-[15px]">
        Avatar
      </span>
      <div className="flex items-center gap-6">
        <span className="flex size-12.5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-raised text-text-secondary">
          {value ? (
            <img src={value} alt="Pré-visualização do avatar" className="size-full object-cover" />
          ) : (
            <ImageIcon aria-hidden className="size-6.5" />
          )}
        </span>
        <div className="flex items-center gap-5">
          <button
            type="button"
            aria-describedby={message ? errorId : undefined}
            onClick={() => inputRef.current?.click()}
            className="h-10 w-24.5 rounded-[3px] bg-primary text-sm leading-4 font-bold text-ink hover:bg-primary-dark"
          >
            Alterar
          </button>
          <button
            type="button"
            disabled={!value}
            onClick={remove}
            className="text-sm leading-4 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Remover
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={avatarTypes.join(',')}
          tabIndex={-1}
          aria-label="Escolher imagem do avatar"
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? errorId : undefined}
          className="sr-only"
          onChange={(event) => {
            void pick(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </div>
      {message && (
        <p id={errorId} role="alert" className="-mt-1 text-xs leading-4 text-error">
          {message}
        </p>
      )}
    </div>
  )
}
