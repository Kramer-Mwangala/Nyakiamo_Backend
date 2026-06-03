import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';
import { createCrudRouter } from './factory.js';

const router = Router();
router.use(createCrudRouter({ model: models.Invoice, searchFields: ['number', 'status'] }));

router.get('/:id/download', asyncHandler(async (req, res) => {
  const invoice = await models.Invoice.findById(req.params.id);
  if (!invoice) throw createHttpError(404, 'Invoice not found');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(`Invoice ${invoice.number}\nTotal: ${invoice.totalAmount}\nStatus: ${invoice.status}`);
}));

export default router;