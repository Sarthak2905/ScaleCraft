// Shows a photo, or the person's initials if there's no photo or it fails to load.
import { useState } from 'react'
import { optimizedImage } from '../../lib/image'

const initialsOf = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const Avatar = ({ src, name, className = 'w-10 h-10 text-sm', width = 160 }) => {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        className={`rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white flex-shrink-0 ${className}`}
        aria-label={name}
      >
        {initialsOf(name)}
      </div>
    )
  }

  return (
    <img
      src={optimizedImage(src, width)}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`rounded-full object-cover flex-shrink-0 ${className}`}
    />
  )
}

export default Avatar
