import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';
import { createCrudRouter } from './factory.js';

const router = Router();
const baseRouter = createCrudRouter({
  model: models.Product,
  searchFields: ['name', 'sku', 'description', 'unit'],
});

router.get('/search', asyncHandler(async (req, res) => {
  const { q = '' } = req.query;
  const escapedQuery = String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = escapedQuery
    ? { $or: [
      { name: { $regex: escapedQuery, $options: 'i' } },
      { sku: { $regex: escapedQuery, $options: 'i' } },
      { description: { $regex: escapedQuery, $options: 'i' } },
    ] }
    : {};

  const items = await models.Product.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json({ items, total: items.length });
}));

router.use(baseRouter);

export default router;