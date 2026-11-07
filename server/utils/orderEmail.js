// ---------------------------------------------------------------------------
// orderEmail.js
// Customer emails for each order step:
//   Pending     -> "order confirmed"   (sent when the order is placed)
//   Processing  -> "order packed"
//   Shipped     -> "order shipped"
//   Delivered   -> "order delivered"
// The address is the one typed at checkout, or the account email if none was typed.
// ---------------------------------------------------------------------------
import { config } from '../config/env.js';
import { sendEmail } from './mailer.js';

const BRAND_COLOR = '#6B1D2A';

const STEP_MESSAGES = {
  Pending: {
    subject: 'Your Heaven Apparel order is confirmed',
    intro: 'Thank you for your order! We have received it and it is confirmed.',
  },
  Processing: {
    subject: 'Your Heaven Apparel order is packed',
    intro: 'Good news: your order has been packed and is getting ready to ship.',
  },
  Shipped: {
    subject: 'Your Heaven Apparel order has shipped',
    intro: 'Your order is on its way to you.',
  },
  Delivered: {
    subject: 'Your Heaven Apparel order has been delivered',
    intro: 'Your order has been delivered. We hope you love it!',
  },
};

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString('en-PK')}`;

// How the customer paid, for the email text
const paymentText = (order) => {
  if (order.paymentMethod === 'STRIPE') return order.payment?.status === 'Paid' ? 'Paid by card' : 'Card payment';
  if (order.paymentMethod === 'EASYPAISA') return 'Paid by Easypaisa';
  return 'Cash on Delivery';
};

const recipientOf = (order) => order.shippingAddress?.email || order.user?.email || '';

const itemLine = (item) => {
  const options = [item.size, item.color].filter(Boolean).join(' / ');
  return `${item.name}${options ? ` (${options})` : ''} x ${item.quantity} - ${formatPrice(item.price * item.quantity)}`;
};

// Sends the email for the order's current status. Does nothing for statuses without an email.
// Throws on SMTP failure; callers decide whether that should block the order.
export const sendOrderStatusEmail = async (order) => {
  const message = STEP_MESSAGES[order.status];
  const to = recipientOf(order);
  if (!message || !to) return;

  const name = order.shippingAddress?.fullName || 'there';
  const trackUrl = `${config.clientUrl}/orders/${order._id}`;

  const text =
    `Hello ${name},\n\n${message.intro}\n\n` +
    `Order number: ${order.orderNumber}\nStatus: ${order.status}\n\n` +
    `${order.items.map(itemLine).join('\n')}\n\n` +
    `Subtotal: ${formatPrice(order.subtotal)}\n` +
    `Shipping: ${order.shippingFee ? formatPrice(order.shippingFee) : 'Free'}\n` +
    `Total: ${formatPrice(order.total)} (${paymentText(order)})\n\n` +
    `Track your order: ${trackUrl}\n\nHeaven Apparel`;

  const itemRows = order.items
    .map(
      (item) =>
        `<tr><td style="padding:6px 0">${escapeHtml(item.name)}` +
        `${[item.size, item.color].filter(Boolean).length ? ` <span style="color:#777">(${escapeHtml([item.size, item.color].filter(Boolean).join(' / '))})</span>` : ''}` +
        ` x ${item.quantity}</td><td style="padding:6px 0;text-align:right">${formatPrice(item.price * item.quantity)}</td></tr>`
    )
    .join('');

  const html =
    `<p>Hello ${escapeHtml(name)},</p><p>${escapeHtml(message.intro)}</p>` +
    `<p><strong>Order number:</strong> ${escapeHtml(order.orderNumber)}<br><strong>Status:</strong> ${escapeHtml(order.status)}</p>` +
    `<table style="width:100%;border-collapse:collapse;font-size:14px">${itemRows}</table>` +
    `<p style="text-align:right;margin-top:12px">Subtotal: ${formatPrice(order.subtotal)}<br>` +
    `Shipping: ${order.shippingFee ? formatPrice(order.shippingFee) : 'Free'}<br>` +
    `<strong>Total: ${formatPrice(order.total)}</strong> (${escapeHtml(paymentText(order))})</p>` +
    `<p><a href="${trackUrl}" style="background:${BRAND_COLOR};color:#fff;padding:12px 22px;text-decoration:none;display:inline-block">Track your order</a></p>` +
    '<p>Heaven Apparel</p>';

  await sendEmail({ to, subject: `${message.subject} (${order.orderNumber})`, text, html });
};
