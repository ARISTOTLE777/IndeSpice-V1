const express = require('express');
const crypto = require('crypto');
const db = require('../database/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Initialize Razorpay only if keys are configured
let razorpay = null;
try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    const Razorpay = require('razorpay');
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    console.log('   Razorpay: configured ✓');
  } else {
    console.log('   Razorpay: not configured (online payments disabled)');
  }
} catch(e) {
  console.log('   Razorpay: failed to initialize -', e.message);
}

// POST /api/payments/create-order — Create Razorpay order
router.post('/create-order', async (req, res) => {
  if (!razorpay) {
    return res.status(503).json({ success: false, message: 'Online payments are not configured. Please use Cash on Delivery.' });
  }

  try {
    const { amount, order_id } = req.body;

    if (!amount) {
      return res.status(400).json({ success: false, message: 'Amount is required' });
    }

    const amountInPaise = Math.round(parseFloat(amount) * 100);

    if (amountInPaise <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: order_id || `receipt_${Date.now()}`,
      notes: {
        order_id: order_id || ''
      }
    };

    const razorpayOrder = await razorpay.orders.create(options);

    if (order_id) {
      db.prepare('UPDATE orders SET razorpay_order_id = ? WHERE order_id = ?')
        .run(razorpayOrder.id, order_id);
    }

    res.json({
      success: true,
      order: razorpayOrder,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    console.error('Error creating Razorpay order:', err);
    res.status(500).json({ success: false, message: 'Failed to create payment order' });
  }
});

// POST /api/payments/verify — Verify Razorpay payment signature
router.post('/verify', (req, res) => {
  if (!razorpay) {
    return res.status(503).json({ success: false, message: 'Online payments are not configured.' });
  }

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required'
      });
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      if (order_id) {
        db.prepare(`
          UPDATE orders
          SET payment_status = 'paid',
              razorpay_order_id = @razorpay_order_id,
              razorpay_payment_id = @razorpay_payment_id
          WHERE order_id = @order_id
        `).run({ razorpay_order_id, razorpay_payment_id, order_id });
      }

      res.json({ success: true, message: 'Payment verified successfully' });
    } else {
      if (order_id) {
        db.prepare("UPDATE orders SET payment_status = 'failed' WHERE order_id = ?")
          .run(order_id);
      }

      res.status(400).json({ success: false, message: 'Payment verification failed. Invalid signature.' });
    }
  } catch (err) {
    console.error('Error verifying payment:', err);
    res.status(500).json({ success: false, message: 'Failed to verify payment' });
  }
});

// GET /api/payments — List all payment transactions (admin only)
router.get('/', authMiddleware, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT id, order_id, customer_name, email, phone, total_amount,
             payment_status, razorpay_order_id, razorpay_payment_id, created_at
      FROM orders
      WHERE razorpay_order_id IS NOT NULL OR razorpay_payment_id IS NOT NULL
      ORDER BY created_at DESC
    `).all();

    res.json({ success: true, count: orders.length, transactions: orders });
  } catch (err) {
    console.error('Error fetching payment transactions:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch payment transactions' });
  }
});

module.exports = router;
