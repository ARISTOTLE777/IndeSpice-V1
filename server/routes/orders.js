const express = require('express');
const db = require('../database/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

/**
 * Generate a unique order ID in format: IND-YYYYMMDD-XXX
 * XXX is a sequential counter for orders placed on that date.
 */
function generateOrderId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;
  const prefix = `IND-${dateStr}-`;

  // Count how many orders already exist for today
  const countResult = db.prepare(
    "SELECT COUNT(*) as count FROM orders WHERE order_id LIKE ?"
  ).get(`${prefix}%`);

  const nextNum = (countResult.count || 0) + 1;
  const paddedNum = String(nextNum).padStart(3, '0');

  return `${prefix}${paddedNum}`;
}

// POST /api/orders — Create new order
router.post('/', (req, res) => {
  try {
    const { customer_name, phone, email, address, city, state, pincode, items, total_amount, payment_method, payment_status } = req.body;

    // Validate required fields
    if (!customer_name || !phone || !email || !address || !city || !state || !pincode || !items || !total_amount) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: customer_name, phone, email, address, city, state, pincode, items, total_amount'
      });
    }

    // Validate items is an array
    let itemsStr;
    if (typeof items === 'string') {
      try {
        JSON.parse(items);
        itemsStr = items;
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Items must be a valid JSON array' });
      }
    } else if (Array.isArray(items)) {
      if (items.length === 0) {
        return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
      }
      itemsStr = JSON.stringify(items);
    } else {
      return res.status(400).json({ success: false, message: 'Items must be an array' });
    }

    const orderId = generateOrderId();

    // Determine payment status — for COD orders, set to 'cod_pending'
    const finalPaymentStatus = payment_status || (payment_method === 'cod' ? 'cod_pending' : 'pending');
    const finalPaymentMethod = payment_method || 'razorpay';

    const stmt = db.prepare(`
      INSERT INTO orders (order_id, customer_name, phone, email, address, city, state, pincode, items, total_amount, payment_status, payment_method)
      VALUES (@order_id, @customer_name, @phone, @email, @address, @city, @state, @pincode, @items, @total_amount, @payment_status, @payment_method)
    `);

    const result = stmt.run({
      order_id: orderId,
      customer_name,
      phone,
      email,
      address,
      city,
      state,
      pincode,
      items: itemsStr,
      total_amount: parseFloat(total_amount),
      payment_status: finalPaymentStatus,
      payment_method: finalPaymentMethod,
    });

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid);

    // Parse items back to JSON for response
    order.items = JSON.parse(order.items);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order
    });
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ success: false, message: 'Failed to create order' });
  }
});

// GET /api/orders — List all orders (admin only), with optional filters
router.get('/', authMiddleware, (req, res) => {
  try {
    const { status, payment } = req.query;

    let query = 'SELECT * FROM orders WHERE 1=1';
    const params = {};

    if (status) {
      query += ' AND order_status = @status';
      params.status = status;
    }

    if (payment) {
      query += ' AND payment_status = @payment';
      params.payment = payment;
    }

    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    const orders = stmt.all(params);

    // Parse items JSON for each order
    const parsedOrders = orders.map(order => ({
      ...order,
      items: JSON.parse(order.items)
    }));

    res.json({
      success: true,
      count: parsedOrders.length,
      orders: parsedOrders
    });
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

// GET /api/orders/my — Get all orders for the authenticated customer (JWT required)
router.get('/my', (req, res) => {
  try {
    // Verify customer JWT token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Login required to view orders' });
    }

    const jwt = require('jsonwebtoken');
    const JWT_SECRET = process.env.JWT_SECRET || 'indespice_jwt_secret';
    let decoded;
    try {
      decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ success: false, message: 'Invalid or expired session. Please login again.' });
    }

    const phone = decoded.phone;
    if (!phone) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const orders = db.prepare(
      'SELECT * FROM orders WHERE phone = ? ORDER BY created_at DESC'
    ).all(phone);

    const parsedOrders = orders.map(order => ({
      ...order,
      items: JSON.parse(order.items)
    }));

    res.json({ success: true, count: parsedOrders.length, orders: parsedOrders });
  } catch (err) {
    console.error('Error fetching customer orders:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

// GET /api/orders/:orderId — Get single order by order_id (for customer tracking)
router.get('/:orderId', (req, res) => {
  try {
    const { orderId } = req.params;

    const order = db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.items = JSON.parse(order.items);

    res.json({ success: true, order });
  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
});

// PUT /api/orders/:id/status — Update order status (admin only)
router.put('/:id/status', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const { order_status, estimated_delivery, payment_status } = req.body;

    const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order_status) {
      const validStatuses = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
      if (!validStatuses.includes(order_status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid order status. Must be one of: placed, confirmed, processing, shipped, delivered'
        });
      }
    }

    const stmt = db.prepare(`
      UPDATE orders
      SET order_status = @order_status,
          estimated_delivery = @estimated_delivery,
          payment_status = @payment_status
      WHERE id = @id
    `);

    stmt.run({
      id: parseInt(id),
      order_status: order_status || existing.order_status,
      estimated_delivery: estimated_delivery !== undefined ? estimated_delivery : existing.estimated_delivery,
      payment_status: payment_status || existing.payment_status,
    });

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    order.items = JSON.parse(order.items);

    res.json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ success: false, message: 'Failed to update order status' });
  }
});

module.exports = router;
