import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';
import { createCrudRouter } from './factory.js';

const router = Router();

router.post('/', asyncHandler(async (req, res) => {
  const payload = req.body;
  const customerId = payload.customerId || payload.userId || 'mvp-default-customer';

  if (!customerId) throw createHttpError(400, 'customerId is required');

  const items = Array.isArray(payload.items) ? payload.items : [];
  const totalAmount = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);

  const order = await models.Order.create({
    ...payload,
    customerId,
    items,
    totalAmount,
    number: payload.number || `ORD-${Date.now()}`,
  });

  res.status(201).json({ item: order });
}));

router.put('/:id/status', asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await models.Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!order) throw createHttpError(404, 'Order not found');
  res.json({ item: order });
}));

router.post('/:id/cancel', asyncHandler(async (req, res) => {
  const order = await models.Order.findByIdAndUpdate(req.params.id, { status: 'cancelled', cancelledAt: new Date() }, { new: true });
  if (!order) throw createHttpError(404, 'Order not found');
  res.json({ item: order });
}));

router.get('/customer/:customerId', asyncHandler(async (req, res) => {
  const items = await models.Order.find({ customerId: req.params.customerId }).sort({ createdAt: -1 });
  res.json({ items, total: items.length });
}));

router.use(createCrudRouter({ model: models.Order, searchFields: ['number', 'status', 'paymentStatus', 'shippingAddress'] }));

export default router;