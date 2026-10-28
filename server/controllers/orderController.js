// ---------------------------------------------------------------------------
// orderController.js
//   POST /api/orders          place an order from the user's server cart (COD)
//   GET  /api/orders/mine     the logged-in user's orders, newest first
//   GET  /api/orders/:id      one order (owner or admin only)
// ---------------------------------------------------------------------------
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../utils/constants.js';
import { sendOrderStatusEmail } from '../utils/orderEmail.js';

// HA-YYMMDD-#### (random suffix is enough here; the unique index is the safety net)
const makeOrderNumber = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `HA-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
};

export const createOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  const lines = (cart?.items || []).filter((i) => i.product); // ignore deleted products
  if (!lines.length) throw new ApiError(400, 'Your cart is empty');

  // Re-check stock and build the snapshot from CURRENT database prices
  const items = lines.map((line) => {
    const p = line.product;
    if (p.isInquiryOnly) throw new ApiError(400, `${p.name} is sold by WhatsApp inquiry only`);
    if (line.quantity > p.stock) {
      throw new ApiError(400, p.stock ? `Only ${p.stock} of ${p.name} left` : `${p.name} is out of stock`);
    }
    return {
      product: p._id,
      name: p.name,
      slug: p.slug,
      fabric: p.fabric,
      image: p.images[0],
      price: p.price,
      size: line.size,
      color: line.color,
      quantity: line.quantity,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const { fullName, phone, email, city, address, postalCode } = req.body.shippingAddress;

  // Retry a few times in the rare case two orders draw the same number
  let order;
  for (let attempt = 0; attempt < 5 && !order; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      order = await Order.create({
        orderNumber: makeOrderNumber(),
        user: req.user._id,
        items,
        shippingAddress: { fullName, phone, email, city, address, postalCode },
        paymentMethod: 'COD',
        notes: req.body.notes || '',
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        status: 'Pending',
        statusHistory: [{ status: 'Pending' }],
      });
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
  }
  if (!order) throw new ApiError(500, 'Could not create the order, please try again');

  // Reduce stock, then empty the cart
  await Promise.all(
    items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: -i.quantity } }))
  );
  cart.items = [];
  await cart.save();

  // Confirmation email. A mail failure must not fail an order that is already saved.
  try {
    await order.populate('user', 'name email');
    await sendOrderStatusEmail(order);
  } catch (err) {
    console.error(`Order ${order.orderNumber} confirmation email failed:`, err.message);
  }

  sendSuccess(res, { order }, 'Order placed', 201);
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  sendSuccess(res, { orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  // A customer may only read their own order
  const isOwner = String(order.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw new ApiError(404, 'Order not found');

  sendSuccess(res, { order });
});
