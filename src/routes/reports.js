import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/sales', asyncHandler(async (_req, res) => {
  const payments = await models.Payment.find({ status: 'verified' });
  const total = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  res.json({ total, items: payments });
}));

router.get('/inventory', asyncHandler(async (_req, res) => {
  const items = await models.Inventory.find().populate('productId');
  res.json({ items, total: items.length });
}));

router.get('/procurement', asyncHandler(async (_req, res) => {
  const items = await models.PurchaseOrder.find().populate('supplierId');
  res.json({ items, total: items.length });
}));

router.get('/payments', asyncHandler(async (_req, res) => {
  const items = await models.Payment.find().sort({ createdAt: -1 });
  res.json({ items, total: items.length });
}));

export default router;