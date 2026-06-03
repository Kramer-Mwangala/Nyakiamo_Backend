import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/summary', asyncHandler(async (_req, res) => {
  const [users, products, orders, payments, lowStock] = await Promise.all([
    models.User.countDocuments(),
    models.Product.countDocuments(),
    models.Order.countDocuments(),
    models.Payment.countDocuments(),
    models.Inventory.countDocuments({ $expr: { $lte: ['$quantityOnHand', '$reorderLevel'] } }),
  ]);

  res.json({ users, products, orders, payments, lowStock });
}));

router.get('/revenue', asyncHandler(async (_req, res) => {
  const items = await models.Payment.find({ status: 'verified' });
  const revenue = items.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  res.json({ revenue, items });
}));

router.get('/top-products', asyncHandler(async (_req, res) => {
  const items = await models.Product.find().sort({ stockQty: -1 }).limit(10);
  res.json({ items, total: items.length });
}));

router.get('/stock-status', asyncHandler(async (_req, res) => {
  const items = await models.Inventory.find().populate('productId');
  res.json({ items, total: items.length });
}));

export default router;