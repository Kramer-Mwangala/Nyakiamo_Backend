import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  const items = await models.Inventory.find().populate('productId').sort({ updatedAt: -1 });
  res.json({ items, total: items.length });
}));

router.get('/low-stock', asyncHandler(async (_req, res) => {
  const items = await models.Inventory.find({ $expr: { $lte: ['$quantityOnHand', '$reorderLevel'] } }).populate('productId');
  res.json({ items, total: items.length });
}));

router.get('/history/:productId', asyncHandler(async (req, res) => {
  const items = await models.InventoryMovement.find({ productId: req.params.productId }).sort({ createdAt: -1 });
  res.json({ items, total: items.length });
}));

router.get('/:productId', asyncHandler(async (req, res) => {
  const item = await models.Inventory.findOne({ productId: req.params.productId }).populate('productId');
  if (!item) throw createHttpError(404, 'Inventory record not found');
  res.json({ item });
}));

router.post('/adjust', asyncHandler(async (req, res) => {
  const { productId, quantity, type = 'adjustment', reason, referenceId } = req.body;
  if (!productId || typeof quantity !== 'number') throw createHttpError(400, 'productId and quantity are required');

  const snapshot = await models.Inventory.findOneAndUpdate(
    { productId },
    { $inc: { quantityOnHand: quantity }, $setOnInsert: { reorderLevel: 0 } },
    { upsert: true, new: true },
  );

  await models.InventoryMovement.create({ productId, quantity, type, reason, referenceId });
  await models.Product.updateOne({ _id: productId }, { $inc: { stockQty: quantity } });

  res.json({ item: snapshot });
}));

export default router;