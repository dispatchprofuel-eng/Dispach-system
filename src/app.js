const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const customerRoutes = require('./modules/customers/customer.routes');
const orderRoutes = require('./modules/orders/order.routes');
const refillRoutes = require('./modules/refill/refill.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Home
app.get('/', (req, res) => {
  res.send('🚀 Gas Dispatch Backend Running');
});

// Use routes
app.use('/api/customers', customerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/refill', refillRoutes);
app.use('/api/inventory', inventoryRoutes);

module.exports = app;
