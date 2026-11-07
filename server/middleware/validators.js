// ---------------------------------------------------------------------------
// validators.js
// express-validator rule lists, one per endpoint. Each list is followed by the
// `validate` middleware in the route file.
// ---------------------------------------------------------------------------
import { body } from 'express-validator';
import { ORDER_STATUS_ALL, PAYMENT_METHODS } from '../utils/constants.js';

const PK_PHONE = /^(\+92|0092|92|0)3\d{9}$/;

export const signupRules = [
  body('name').isString().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters'),
  body('email').isString().trim().isEmail().withMessage('Enter a valid email').normalizeEmail({ gmail_remove_dots: false }),
  body('password')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password needs at least one letter')
    .matches(/\d/)
    .withMessage('Password needs at least one number'),
];

export const loginRules = [
  body('email').isString().trim().isEmail().withMessage('Enter a valid email').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

// ---- Cart ----
export const cartAddRules = [
  body('productId').isMongoId().withMessage('Invalid product'),
  body('quantity').optional().isInt({ min: 1, max: 10 }).withMessage('Quantity must be 1 to 10'),
  body('size').optional({ values: 'falsy' }).isString().trim().isLength({ max: 10 }),
  body('color').optional({ values: 'falsy' }).isString().trim().isLength({ max: 30 }),
];
export const wishlistAddRules = [body('productId').isMongoId().withMessage('Invalid product')];
export const wishlistMergeRules = [
  body('productIds').isArray({ max: 100 }).withMessage('Send a list of product ids'),
  body('productIds.*').isMongoId().withMessage('Invalid product'),
];
export const cartUpdateRules = [
  body('quantity').isInt({ min: 1, max: 10 }).withMessage('Quantity must be 1 to 10'),
];

// ---- Orders ----
export const orderRules = [
  body('shippingAddress.fullName').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Full name is required'),
  body('shippingAddress.phone')
    .isString()
    .customSanitizer((v) => v.replace(/[\s-]/g, ''))
    .matches(PK_PHONE)
    .withMessage('Enter a valid Pakistani mobile number, e.g. 03001234567'),
  body('shippingAddress.email').optional({ values: 'falsy' }).isEmail().withMessage('Enter a valid email'),
  body('shippingAddress.city').isString().trim().isLength({ min: 2, max: 40 }).withMessage('City is required'),
  body('shippingAddress.address').isString().trim().isLength({ min: 8, max: 250 }).withMessage('Enter your full address'),
  body('shippingAddress.postalCode').optional({ values: 'falsy' }).isString().trim().isLength({ max: 10 }),
  body('paymentMethod').optional().isIn(PAYMENT_METHODS).withMessage(`Payment method must be one of: ${PAYMENT_METHODS.join(', ')}`),
  body('notes').optional({ values: 'falsy' }).isString().trim().isLength({ max: 300 }),
  // Guests are not allowed; items come from the server cart, but the client may
  // also send items (used when the cart has not synced yet).
];

// ---- Products (admin) ----
// Fields arrive as strings (multipart/form-data), so we check them as strings.
export const productCreateRules = [
  body('name').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Product name is required (2 to 80 characters)'),
  body('fabric').isString().trim().notEmpty().withMessage('Fabric label is required'),
  body('description').isString().trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('category').isMongoId().withMessage('Choose a valid category'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('oldPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }).withMessage('Old price must be a positive number'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be 0 or more'),
];

// Same rules, but every field is optional on update
export const productUpdateRules = [
  body('name').optional().isString().trim().isLength({ min: 2, max: 80 }),
  body('fabric').optional().isString().trim().notEmpty(),
  body('description').optional().isString().trim().isLength({ min: 10 }),
  body('category').optional().isMongoId().withMessage('Choose a valid category'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('oldPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('stock').optional().isInt({ min: 0 }),
];

// ---- Admin: change an order's status ----
export const orderStatusRules = [
  body('status').isIn(ORDER_STATUS_ALL).withMessage(`Status must be one of: ${ORDER_STATUS_ALL.join(', ')}`),
];

// ---- Admin: categories (multipart form, so numbers arrive as strings) ----
const FILTERS = ['none', 'newArrival', 'sale'];
export const categoryCreateRules = [
  body('name').isString().trim().isLength({ min: 2, max: 40 }).withMessage('Category name must be 2 to 40 characters'),
  body('description').optional({ values: 'falsy' }).isString().trim().isLength({ max: 200 }).withMessage('Description is too long (max 200)'),
  body('order').optional({ values: 'falsy' }).isInt({ min: 0, max: 99 }).withMessage('Order must be a number from 0 to 99'),
  body('filter').optional().isIn(FILTERS).withMessage('Invalid category type'),
];
export const categoryUpdateRules = [
  body('name').optional().isString().trim().isLength({ min: 2, max: 40 }).withMessage('Category name must be 2 to 40 characters'),
  body('description').optional({ values: 'falsy' }).isString().trim().isLength({ max: 200 }).withMessage('Description is too long (max 200)'),
  body('order').optional({ values: 'falsy' }).isInt({ min: 0, max: 99 }).withMessage('Order must be a number from 0 to 99'),
  body('filter').optional().isIn(FILTERS).withMessage('Invalid category type'),
];

// ---- Password reset / change ----
// One reusable strength rule: 8 to 72 characters with a letter and a number
const strongPassword = (field, label = 'Password') =>
  body(field)
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage(`${label} must be at least 8 characters`)
    .matches(/[A-Za-z]/)
    .withMessage(`${label} needs at least one letter`)
    .matches(/\d/)
    .withMessage(`${label} needs at least one number`);

export const changePasswordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Enter your current password'),
  strongPassword('newPassword', 'New password'),
];
export const forgotPasswordRules = [
  body('email').isString().trim().isEmail().withMessage('Enter a valid email').normalizeEmail({ gmail_remove_dots: false }),
];
export const resetPasswordRules = [
  body('token').isString().isLength({ min: 20, max: 200 }).withMessage('This reset link is not valid'),
  strongPassword('password', 'Password'),
];
// A super admin sets a temporary password for another admin
export const adminResetRules = [strongPassword('password', 'Temporary password')];

export const reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Choose a rating from 1 to 5'),
  body('title').optional({ values: 'falsy' }).isString().trim().isLength({ max: 80 }).withMessage('Title is too long'),
  body('comment').isString().trim().isLength({ min: 10, max: 1000 }).withMessage('Review must be 10 to 1000 characters'),
];
