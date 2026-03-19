// 统一的图片 URL 处理函数
export const getImageUrl = (image: string | undefined): string => {
  if (!image) return 'https://via.placeholder.com/60'
  if (image.startsWith('http')) return image
  return `http://localhost:8081${image}`
}
