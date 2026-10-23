// components/ui/PriceTag.jsx
// PURPOSE: shows a product's price the same way everywhere: current price,
// the old price struck through when on sale, and a discount percentage.
// DATA FLOW: receives a product object -> uses utils/format.js helpers.
import { discountPercent, formatPrice } from '../../utils/format'
import { isOnSale } from '../../data/products'

export default function PriceTag({ product, size = 'sm' }) {
  const onSale = isOnSale(product)
  const big = size === 'lg'

  return (
    <div className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 ${big ? 'text-xl' : 'text-sm'}`}>
      <span className={`font-medium ${onSale ? 'text-sale' : 'text-charcoal'}`}>{formatPrice(product.price)}</span>
      {onSale && (
        <>
          {/* <s> = strikethrough text, used for the old price */}
          <s className="text-charcoal-muted/70">{formatPrice(product.compareAtPrice)}</s>
          <span className="text-xs font-medium text-sale">-{discountPercent(product.price, product.compareAtPrice)}%</span>
        </>
      )}
    </div>
  )
}
