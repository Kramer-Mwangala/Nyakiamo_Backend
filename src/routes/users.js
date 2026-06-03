import { Router } from 'express';

import { models } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createHttpError } from '../utils/httpError.js';

const router = Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

router.get('/', asyncHandler(async (req, res) => {
  const { q, limit = 100, skip = 0 } = req.query;
  const filter = q
    ? {
        $or: [
          { name: { $regex: String(q), $options: 'i' } },
          { email: { $regex: String(q), $options: 'i' } },
          { role: { $regex: String(q), $options: 'i' } },
          { phone: { $regex: String(q), $options: 'i' } },
        ],
      }
    : {};

  const items = await models.User.find(filter).sort({ createdAt: -1 }).limit(Number(limit)).skip(Number(skip));
  const total = await models.User.countDocuments(filter);
  res.json({ items: items.map(sanitizeUser), total });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const user = await models.User.findById(req.params.id);
  if (!user) throw createHttpError(404, 'User not found');
  res.json({ item: sanitizeUser(user) });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { name, email, role = 'Viewer', phone, status = 'active' } = req.body;
  if (!name || !email) throw createHttpError(400, 'Name and email are required');

  const user = await models.User.create({
    name: String(name).trim(),
    email: String(email).toLowerCase().trim(),
    role,
    phone,
    status,
  });

  res.status(201).json({ item: sanitizeUser(user) });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const update = { ...req.body };

  if (update.email) update.email = String(update.email).toLowerCase().trim();
  if (update.name) update.name = String(update.name).trim();

  const user = await models.User.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!user) throw createHttpError(404, 'User not found');
  res.json({ item: sanitizeUser(user) });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const user = await models.User.findByIdAndDelete(req.params.id);
  if (!user) throw createHttpError(404, 'User not found');
  res.status(204).send();
}));

export default router;