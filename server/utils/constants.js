// ---------------------------------------------------------------------------
// constants.js
// Business rules and fixed lists shared by models, validators and controllers.
// The client keeps matching copies in client/src/data/constants.js.
// ---------------------------------------------------------------------------

// The three seasonal collections (slug values stored on products)
export const COLLECTIONS = ['winter-warmth-26', 'spring-bloom-26', 'wedding-formals-26'];

// Sizes a product may offer. Unstitched fabric has none; shawls use Free Size.
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'S/M', 'L/XL', 'Free Size'];

// Products priced above this are "inquiry only": sold via WhatsApp, not the cart
export const INQUIRY_THRESHOLD = 90000;

// Shipping: free at or above the threshold, flat fee below it
export const FREE_SHIPPING_THRESHOLD = 15000;
export const SHIPPING_FEE = 250;

// Order lifecycle, in order (used by the status timeline)
export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered'];

// Maximum quantity of one line item in a cart
export const MAX_ITEM_QUANTITY = 10;

// Order statuses that can be set on an order. "Cancelled" is a terminal status
// kept OUT of ORDER_STATUSES so it does not appear as a step in the timeline.
export const ORDER_STATUS_ALL = [...ORDER_STATUSES, 'Cancelled'];

// Payment lifecycle, tracked separately from the order status.
// Pending: awaiting payment | Processing: gateway says payment is still clearing
// Paid: verified by the server | Failed: gateway reported a failure
// Cancelled: customer left / session expired / order cancelled | Refunded: money returned
export const PAYMENT_STATUSES = ['Pending', 'Processing', 'Paid', 'Failed', 'Cancelled', 'Refunded'];

// How the customer pays. COD needs no gateway; STRIPE and EASYPAISA are online gateways.
export const PAYMENT_METHODS = ['COD', 'STRIPE', 'EASYPAISA'];

// Sales tax rate applied at checkout. 0 = prices already include all taxes (no separate tax is charged).
// Change this only after confirming the tax rules with the business.
export const TAX_RATE = 0;
