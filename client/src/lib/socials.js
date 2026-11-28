// Social network → icon + label (used by Footer and Admin Settings)
import { FiLinkedin, FiInstagram, FiFacebook, FiTwitter, FiGithub, FiYoutube } from 'react-icons/fi'

export const SOCIALS = [
  { key: 'linkedin', label: 'LinkedIn', icon: FiLinkedin, placeholder: 'https://linkedin.com/company/…' },
  { key: 'instagram', label: 'Instagram', icon: FiInstagram, placeholder: 'https://instagram.com/…' },
  { key: 'facebook', label: 'Facebook', icon: FiFacebook, placeholder: 'https://facebook.com/…' },
  { key: 'twitter', label: 'X / Twitter', icon: FiTwitter, placeholder: 'https://x.com/…' },
  { key: 'github', label: 'GitHub', icon: FiGithub, placeholder: 'https://github.com/…' },
  { key: 'youtube', label: 'YouTube', icon: FiYoutube, placeholder: 'https://youtube.com/@…' },
]
