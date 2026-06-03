import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';

const router = Router();

async function getOrCreateCart(userId) {
  const normalizedUserId = userId || 'mvp-default-user';
  return models.Cart.findOneAndUpdate({ userId: normalizedUserId }, { $setOnInsert: { userId: normalizedUserId, items: [] } }, { upsert: true, new: true });
}

router.get('/', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.query.userId);
  res.json({ item: cart });
}));

router.post('/items', asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId) throw createHttpError(400, 'productId is required');

  const product = await models.Product.findById(productId);
  if (!product) throw createHttpError(404, 'Product not found');

  const cart = await getOrCreateCart(req.body.userId || req.query.userId);
  const existing = cart.items.find((item) => String(item.productId) === String(productId));
  if (existing) existing.quantity += Number(quantity);
  else cart.items.push({ productId, quantity: Number(quantity), price: product.price });

  await cart.save();
  res.status(201).json({ item: cart });
}));

router.put('/items/:itemId', asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.body.userId || req.query.userId);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw createHttpError(404, 'Cart item not found');
  item.quantity = Number(quantity ?? item.quantity);
  await cart.save();
  res.json({ item: cart });
}));

router.delete('/items/:itemId', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.body.userId || req.query.userId);
  cart.items.pull(req.params.itemId);
  await cart.save();
  res.status(204).send();
}));

router.delete('/clear', asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.body.userId || req.query.userId);
  cart.items = [];
  await cart.save();
  res.status(204).send();
}));

export default router;