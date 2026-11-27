import FacebookIcon from '@/assets/icons/facebook.svg?react'
import InstagramIcon from '@/assets/icons/instagram.svg?react'
import LinkedinIcon from '@/assets/icons/linkedin.svg?react'
import TwitterIcon from '@/assets/icons/twitter.svg?react'
import YoutubeIcon from '@/assets/icons/youtube.svg?react'

const icons = [
  { label: 'Facebook', Icon: FacebookIcon },
  { label: 'Instagram', Icon: InstagramIcon },
  { label: 'Twitter', Icon: TwitterIcon },
  { label: 'LinkedIn', Icon: LinkedinIcon },
  { label: 'YouTube', Icon: YoutubeIcon },
]

export function SocialIcons() {
  return (
    <ul className="flex gap-2.5">
      {icons.map(({ label, Icon }) => (
        <li key={label}>
          <Icon role="img" aria-label={label} className="-m-px block text-primary" />
        </li>
      ))}
    </ul>
  )
}
