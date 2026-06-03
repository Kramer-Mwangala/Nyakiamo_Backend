import { models } from '../models/index.js';
import { createCrudRouter } from './factory.js';

export default createCrudRouter({
  model: models.Supplier,
  searchFields: ['name', 'contactName', 'email', 'phone', 'address'],
});