# Your own photos go here

Files in `public/images` are served from the site root, so
`public/images/products/masaya-1.jpg` is used in code as `'/images/products/masaya-1.jpg'`.

To replace a placeholder photo, open `src/data/products.js` (products) or
`src/data/collections.js` (hero, categories, banners, Instagram grid) and swap
the `unsplash('...')` call for your file path. Portrait 3:4 images (for example
1200 x 1600 px) look best on product cards.
