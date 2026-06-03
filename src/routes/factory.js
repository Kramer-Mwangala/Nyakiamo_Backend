import { Router } from 'express';

import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';

function buildSearchFilter(searchFields, q) {
  if (!q || !searchFields.length) return {};

  const escapedQuery = String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    $or: searchFields.map((field) => ({
      [field]: { $regex: escapedQuery, $options: 'i' },
    })),
  };
}

export function createCrudRouter({ model, searchFields = [], defaultSort = { createdAt: -1 } }) {
  const router = Router();

  router.get('/', asyncHandler(async (req, res) => {
    const { q, limit = 100, skip = 0 } = req.query;
    const filter = buildSearchFilter(searchFields, q);
    const items = await model.find(filter).sort(defaultSort).limit(Number(limit)).skip(Number(skip));
    const total = await model.countDocuments(filter);
    res.json({ items, total });
  }));

  router.get('/:id', asyncHandler(async (req, res) => {
    const item = await model.findById(req.params.id);
    if (!item) throw createHttpError(404, 'Resource not found');
    res.json({ item });
  }));

  router.post('/', asyncHandler(async (req, res) => {
    const item = await model.create(req.body);
    res.status(201).json({ item });
  }));

  router.put('/:id', asyncHandler(async (req, res) => {
    const item = await model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) throw createHttpError(404, 'Resource not found');
    res.json({ item });
  }));

  router.delete('/:id', asyncHandler(async (req, res) => {
    const item = await model.findByIdAndDelete(req.params.id);
    if (!item) throw createHttpError(404, 'Resource not found');
    res.status(204).send();
  }));

  return router;
}