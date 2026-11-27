import EmailIcon from '@/assets/icons/share-email.svg?react'
import LinkedinIcon from '@/assets/icons/share-linkedin.svg?react'
import TwitterIcon from '@/assets/icons/share-twitter.svg?react'

export function ShareLinks({ name }: { name: string }) {
  const url = encodeURIComponent(window.location.href)
  const text = encodeURIComponent(name)
  const links = [
    {
      label: 'Compartilhar no LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      Icon: LinkedinIcon,
    },
    {
      label: 'Compartilhar por e-mail',
      href: `mailto:?subject=${text}&body=${url}`,
      Icon: EmailIcon,
    },
    {
      label: 'Compartilhar no Twitter',
      href: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      Icon: TwitterIcon,
    },
  ]

  return (
    <div className="flex items-center gap-2">
      <p className="text-[15px] leading-4 font-bold">Compartilhar este NFT:</p>
      <ul className="flex items-center gap-2">
        {links.map(({ label, href, Icon }) => (
          <li key={label} className="flex">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="flex size-4.5 items-center justify-center hover:text-primary"
            >
              <Icon aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
