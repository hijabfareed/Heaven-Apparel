// ---------------------------------------------------------------------------
// validate.js
// Runs after an express-validator rule list. If any rule failed it stops the
// request and answers 400 with a list of { field, message } problems.
// Validating on the server is essential: the browser form can be bypassed.
// ---------------------------------------------------------------------------
import { validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return res.status(400).json({ success: false, message: errors[0].message, data: errors });
};
