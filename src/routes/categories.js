import { models } from '../models/index.js';
import { createCrudRouter } from './factory.js';

export default createCrudRouter({
  model: models.Category,
  searchFields: ['name', 'description'],
});