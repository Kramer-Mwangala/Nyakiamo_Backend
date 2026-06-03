import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';

const router = Router();

router.post('/initiate', asyncHandler(async (req, res) => {
  const { orderId, invoiceId, amount, method = 'other', gateway = 'local', reference, payload } = req.body;
  if (!amount) throw createHttpError(400, 'amount is required');
  const payment = await models.Payment.create({ orderId, invoiceId, amount, method, gateway, reference: reference || `PAY-${Date.now()}`, status: 'initiated', payload });
  res.status(201).json({ item: payment });
}));

router.post('/verify', asyncHandler(async (req, res) => {
  const { reference, paymentId } = req.body;
  const query = paymentId ? { _id: paymentId } : { reference };
  const payment = await models.Payment.findOne(query);
  if (!payment) throw createHttpError(404, 'Payment not found');
  payment.status = 'verified';
  payment.verifiedAt = new Date();
  await payment.save();
  res.json({ item: payment });
}));

router.get('/history', asyncHandler(async (_req, res) => {
  const items = await models.Payment.find().sort({ createdAt: -1 });
  res.json({ items, total: items.length });
}));

router.post('/refund', asyncHandler(async (req, res) => {
  const { paymentId } = req.body;
  const payment = await models.Payment.findById(paymentId);
  if (!payment) throw createHttpError(404, 'Payment not found');
  payment.status = 'refunded';
  payment.refundedAt = new Date();
  await payment.save();
  res.json({ item: payment });
}));

router.post('/webhook', asyncHandler(async (req, res) => {
  res.json({ received: true, payload: req.body });
}));

router.post('/mpesa/callback', asyncHandler(async (req, res) => {
  res.json({ received: true, gateway: 'mpesa', payload: req.body });
}));

router.post('/card/callback', asyncHandler(async (req, res) => {
  res.json({ received: true, gateway: 'card', payload: req.body });
}));

router.get('/:paymentId', asyncHandler(async (req, res) => {
  const payment = await models.Payment.findById(req.params.paymentId);
  if (!payment) throw createHttpError(404, 'Payment not found');
  res.json({ item: payment });
}));

export default router;