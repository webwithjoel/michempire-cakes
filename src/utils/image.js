export function imageUrl(value) {
  if (!value) return ''
  if (value.startsWith('/')) return value
  if (value.startsWith('http://') || value.startsWith('https://')) return value

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  if (!supabaseUrl) return '/images/favicon.png'
  return `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/product-images/${value}`
}

export function fileToThumbnail(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('Unable to read the selected image.'))
      image.onload = () => {
        const canvas = document.createElement('canvas')
        const maxSize = 240
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height))
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.72))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
