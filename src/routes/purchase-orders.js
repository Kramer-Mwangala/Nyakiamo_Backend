import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';
import { createCrudRouter } from './factory.js';

const router = Router();
router.use(createCrudRouter({ model: models.PurchaseOrder, searchFields: ['number', 'status', 'notes'] }));

router.post('/:id/approve', asyncHandler(async (req, res) => {
  const item = await models.PurchaseOrder.findByIdAndUpdate(
    req.params.id,
    { status: 'approved', approvedAt: new Date() },
    { new: true },
  );
  if (!item) throw createHttpError(404, 'Purchase order not found');
  res.json({ item });
}));

router.post('/:id/receive', asyncHandler(async (req, res) => {
  const order = await models.PurchaseOrder.findById(req.params.id);
  if (!order) throw createHttpError(404, 'Purchase order not found');

  order.status = 'received';
  order.receivedAt = new Date();
  await order.save();

  for (const line of order.items) {
    await models.Inventory.findOneAndUpdate(
      { productId: line.productId },
      { $inc: { quantityOnHand: line.quantity } },
      { upsert: true, new: true },
    );
    await models.InventoryMovement.create({ productId: line.productId, quantity: line.quantity, type: 'receive', referenceId: order._id });
  }

  res.json({ item: order });
}));

export default router;