// Cloudinary can resize/convert images ON THE FLY via the URL:
//   …/image/upload/v123/scalecraft/projects/abc.jpg
//   …/image/upload/f_auto,q_auto,w_800,c_limit/v123/scalecraft/projects/abc.jpg
// f_auto → WebP/AVIF for browsers that support it, q_auto → smart compression,
// w_800  → no 4000px photo downloaded for a 400px card.
// Non-Cloudinary URLs (Unsplash, local /uploads) are returned unchanged.
export const optimizedImage = (url, width) => {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return url
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width},c_limit/`)
}
