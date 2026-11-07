// ---------------------------------------------------------------------------
// cartController.js (all routes need a logged-in user)
//   GET    /api/cart              current cart with live prices + totals
//   POST   /api/cart/items        add an item (merges same product+size+colour)
//   PUT    /api/cart/items/:itemId   change quantity
//   DELETE /api/cart/items/:itemId   remove one item
//   DELETE /api/cart              empty the cart
//   POST   /api/cart/merge        merge a guest cart (from localStorage) at login
// ---------------------------------------------------------------------------
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { FREE_SHIPPING_THRESHOLD, MAX_ITEM_QUANTITY, SHIPPING_FEE, TAX_RATE } from '../utils/constants.js';

// Finds (or creates) the cart that belongs to this user
const getOrCreateCart = async (userId) =>
  (await Cart.findOne({ user: userId })) || Cart.create({ user: userId, items: [] });

// Builds the response: populated items, per-line totals and cart totals.
// Totals are calculated HERE on the server from the database prices.
export const buildCartResponse = async (cart) => {
  await cart.populate('items.product', 'name slug price oldPrice images fabric stock sizes colors');

  const items = [];
  let dirty = false;
  // Drop lines whose product was deleted since being added
  for (const line of cart.items) {
    if (!line.product) dirty = true;
    else items.push(line);
  }
  if (dirty) {
    cart.items = items;
    await cart.save();
  }

  const lines = items.map((line) => ({
    _id: line._id,
    productId: line.product._id,
    name: line.product.name,
    slug: line.product.slug,
    fabric: line.product.fabric,
    image: line.product.images[0],
    price: line.product.price,
    oldPrice: line.product.oldPrice,
    stock: line.product.stock,
    size: line.size,
    color: line.color,
    quantity: line.quantity,
    lineTotal: line.product.price * line.quantity,
  }));

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0); // reduce: adds all line totals
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE); // same rule as the order (currently 0%)

  return { items: lines, itemCount, subtotal, shipping, tax, total: subtotal + shipping + tax };
};

// Validates product, size, colour and stock; returns the product document
const checkAddable = async (productId, size, quantity) => {
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.isInquiryOnly) {
    throw new ApiError(400, 'This piece is sold by inquiry. Please contact us on WhatsApp.');
  }
  if (product.stock < 1) throw new ApiError(400, `${product.name} is out of stock`);
  if (product.sizes.length && !product.sizes.includes(size)) {
    throw new ApiError(400, 'Please choose a valid size');
  }
  if (quantity > product.stock) throw new ApiError(400, `Only ${product.stock} of ${product.name} left`);
  return product;
};

// Adds quantity to an existing identical line, or pushes a new line
const addLine = (cart, { productId, size = '', color = '', quantity = 1 }) => {
  const existing = cart.items.find(
    (i) => String(i.product) === String(productId) && i.size === size && i.color === color
  );
  if (existing) existing.quantity = Math.min(existing.quantity + quantity, MAX_ITEM_QUANTITY);
  else cart.items.push({ product: productId, size, color, quantity });
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  sendSuccess(res, await buildCartResponse(cart));
});

export const addItem = asyncHandler(async (req, res) => {
  const { productId, size = '', color = '', quantity = 1 } = req.body;
  const qty = Number(quantity);
  await checkAddable(productId, size, qty);

  const cart = await getOrCreateCart(req.user._id);
  addLine(cart, { productId, size, color, quantity: qty });
  await cart.save();
  sendSuccess(res, await buildCartResponse(cart), 'Added to cart', 201);
});

export const updateItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const line = cart.items.id(req.params.itemId);
  if (!line) throw new ApiError(404, 'Item not in cart');

  const product = await Product.findById(line.product);
  const qty = Number(req.body.quantity);
  if (product && qty > product.stock) throw new ApiError(400, `Only ${product.stock} left in stock`);

  line.quantity = qty;
  await cart.save();
  sendSuccess(res, await buildCartResponse(cart), 'Cart updated');
});

export const removeItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const line = cart.items.id(req.params.itemId);
  if (!line) throw new ApiError(404, 'Item not in cart');
  line.deleteOne(); // removes the sub-document
  await cart.save();
  sendSuccess(res, await buildCartResponse(cart), 'Item removed');
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  sendSuccess(res, await buildCartResponse(cart), 'Cart cleared');
});

// Guest cart arrives as [{ productId, size, color, quantity }]. Invalid lines
// (deleted product, out of stock, inquiry-only) are skipped, not fatal.
export const mergeCart = asyncHandler(async (req, res) => {
  const incoming = Array.isArray(req.body.items) ? req.body.items.slice(0, 50) : [];
  const cart = await getOrCreateCart(req.user._id);

  for (const item of incoming) {
    const qty = Math.min(Math.max(parseInt(item.quantity, 10) || 1, 1), MAX_ITEM_QUANTITY);
    try {
      // eslint-disable-next-line no-await-in-loop
      await checkAddable(item.productId, item.size || '', qty);
      addLine(cart, { productId: item.productId, size: item.size || '', color: item.color || '', quantity: qty });
    } catch {
      // skip lines that can no longer be bought
    }
  }
  await cart.save();
  sendSuccess(res, await buildCartResponse(cart), 'Cart merged');
});
