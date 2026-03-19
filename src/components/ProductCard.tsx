import React from 'react'
import { Link } from 'react-router-dom'
import { getImageUrl } from '../utils/image'

interface ProductCardProps {
  product: {
    id: string | number
    title?: string
    name?: string
    cover?: string
    image?: string
    price: number
    originalPrice?: number
    salesNum?: number
    sales?: number
  }
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  // 适配后端返回的字段名
  const name = product.title || product.name || ''
  const image = getImageUrl(product.cover || product.image)
  const sales = product.salesNum || product.sales || 0
  
  return (
    <Link to={`/product/${product.id}`} className="bg-white rounded-[6px] shadow-sm hover:shadow-md transition-shadow p-0 overflow-hidden group">
      <div className="aspect-square overflow-hidden rounded-t-[6px]">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect fill="%23f5f5f5" width="300" height="300"/><text x="150" y="155" text-anchor="middle" fill="%23999" font-size="14">暂无图片</text></svg>'
          }}
        />
      </div>
      <div className="p-3">
        <h3 className="text-[14px] text-text-primary line-clamp-2 mb-2 h-[42px]">
          {name}
        </h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-[16px] font-bold text-primary">
            ¥{(product.price / 100).toFixed(2)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[12px] text-text-tertiary line-through">
              ¥{(product.originalPrice / 100).toFixed(2)}
            </span>
          )}
        </div>
        {sales > 0 && (
          <div className="text-[12px] text-text-tertiary mt-1">
            已售 {sales}
          </div>
        )}
      </div>
    </Link>
  )
}

export default ProductCard
