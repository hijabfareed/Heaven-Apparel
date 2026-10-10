// ProductImage: the product's photo, used everywhere a product is shown
// (cards, product page, cart, checkout, search).
// Photos live in public/assets/products/ and each product points at its file
// in data/products.js. The parent box decides the size; the photo fills it,
// cropped around `imageFocus` so the face and neckline stay in view.

export default function ProductImage({ product, eager = false, sizes = '(max-width: 520px) 50vw, 300px' }) {
  return (
    <img
      className="product-img"
      src={product.image}
      sizes={sizes}
      alt={`${product.colorName} ${product.work.toLowerCase()} ${product.name.toLowerCase()}`}
      style={{ objectPosition: product.imageFocus }}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
