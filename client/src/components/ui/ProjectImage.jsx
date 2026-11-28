// Project cover image with a gradient fallback when there's no image (or it fails to load).
import { useState } from 'react'
import { FiImage } from 'react-icons/fi'
import { optimizedImage } from '../../lib/image'

const ProjectImage = ({ src, alt, className = '', width = 800 }) => {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className={`w-full h-full bg-gradient-to-br from-indigo-900/60 to-purple-900/60 flex items-center justify-center ${className}`}>
        <FiImage size={36} className="text-indigo-300/50" />
      </div>
    )
  }

  return <img src={optimizedImage(src, width)} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`w-full h-full object-cover ${className}`} />
}

export default ProjectImage
