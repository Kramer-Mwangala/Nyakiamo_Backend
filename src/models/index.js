import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    role: { type: String, required: true, enum: ['Admin', 'Finance', 'Procurement', 'Viewer', 'Manager', 'Worker', 'Customer'], default: 'Viewer' },
    phone: { type: String, trim: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true },
);

const categorySchema = new Schema(
  { name: { type: String, required: true, trim: true, unique: true, index: true }, description: { type: String, trim: true }, active: { type: Boolean, default: true } },
  { timestamps: true },
);

const supplierSchema = new Schema(
  { name: { type: String, required: true, trim: true, unique: true, index: true }, contactName: { type: String, trim: true }, email: { type: String, trim: true, lowercase: true }, phone: { type: String, trim: true }, address: { type: String, trim: true }, status: { type: String, enum: ['active', 'inactive'], default: 'active' } },
  { timestamps: true },
);

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    sku: { type: String, required: true, trim: true, unique: true, index: true },
    description: { type: String, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
    supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier' },
    unit: { type: String, trim: true, default: 'unit' },
    price: { type: Number, required: true, default: 0 },
    cost: { type: Number, default: 0 },
    stockQty: { type: Number, default: 0 },
    reorderLevel: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const inventoryMovementSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    type: { type: String, enum: ['adjustment', 'receive', 'issue', 'sale', 'purchase'], required: true },
    quantity: { type: Number, required: true },
    reason: { type: String, trim: true },
    referenceId: { type: Schema.Types.ObjectId },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

const inventorySnapshotSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, unique: true, index: true },
    quantityOnHand: { type: Number, default: 0 },
    reservedQuantity: { type: Number, default: 0 },
    reorderLevel: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const purchaseOrderSchema = new Schema(
  {
    number: { type: String, required: true, unique: true, index: true },
    supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true },
        unitCost: { type: Number, required: true },
      },
    ],
    status: { type: String, enum: ['draft', 'pending', 'approved', 'received', 'cancelled'], default: 'draft' },
    notes: { type: String, trim: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    receivedAt: { type: Date },
    totalAmount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const cartItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },
  },
  { _id: true },
);

const cartSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', unique: true, index: true, required: true },
    items: [cartItemSchema],
  },
  { timestamps: true },
);

const orderSchema = new Schema(
  {
    number: { type: String, required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
      },
    ],
    status: { type: String, enum: ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
    paymentStatus: { type: String, enum: ['unpaid', 'pending', 'paid', 'refunded'], default: 'unpaid' },
    totalAmount: { type: Number, default: 0 },
    shippingAddress: { type: String, trim: true },
    cancelledAt: { type: Date },
  },
  { timestamps: true },
);

const paymentSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
    invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice' },
    amount: { type: Number, required: true },
    method: { type: String, enum: ['mpesa', 'card', 'bank', 'cash', 'other'], default: 'other' },
    gateway: { type: String, trim: true },
    reference: { type: String, trim: true, unique: true, sparse: true, index: true },
    status: { type: String, enum: ['initiated', 'pending', 'verified', 'failed', 'refunded'], default: 'initiated' },
    payload: { type: Schema.Types.Mixed },
    verifiedAt: { type: Date },
    refundedAt: { type: Date },
  },
  { timestamps: true },
);

const invoiceSchema = new Schema(
  {
    number: { type: String, required: true, unique: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    status: { type: String, enum: ['draft', 'sent', 'paid', 'void'], default: 'draft' },
    totalAmount: { type: Number, default: 0 },
    dueDate: { type: Date },
    lines: [
      {
        description: String,
        quantity: Number,
        unitPrice: Number,
      },
    ],
  },
  { timestamps: true },
);

export const models = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Category: mongoose.models.Category || mongoose.model('Category', categorySchema),
  Supplier: mongoose.models.Supplier || mongoose.model('Supplier', supplierSchema),
  Product: mongoose.models.Product || mongoose.model('Product', productSchema),
  InventoryMovement: mongoose.models.InventoryMovement || mongoose.model('InventoryMovement', inventoryMovementSchema),
  Inventory: mongoose.models.Inventory || mongoose.model('Inventory', inventorySnapshotSchema),
  PurchaseOrder: mongoose.models.PurchaseOrder || mongoose.model('PurchaseOrder', purchaseOrderSchema),
  Cart: mongoose.models.Cart || mongoose.model('Cart', cartSchema),
  Order: mongoose.models.Order || mongoose.model('Order', orderSchema),
  Payment: mongoose.models.Payment || mongoose.model('Payment', paymentSchema),
  Invoice: mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema),
};