const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'indespice_jwt_secret';

// POST /api/customer/register — Create a new customer account
router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Name, phone, and password are required' });
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit phone number' });
    }

    if (password.length < 4) {
      return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
    }

    // Check if phone already registered
    const existing = db.prepare('SELECT id FROM customers WHERE phone = ?').get(phone.trim());
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this phone number already exists. Please login instead.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const stmt = db.prepare(
      'INSERT INTO customers (name, phone, email, password) VALUES (@name, @phone, @email, @password)'
    );
    const result = stmt.run({
      name: name.trim(),
      phone: phone.trim(),
      email: (email || '').trim(),
      password: hashedPassword,
    });

    // Generate token
    const token = jwt.sign(
      { id: result.lastInsertRowid, phone: phone.trim(), name: name.trim() },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      customer: { id: result.lastInsertRowid, name: name.trim(), phone: phone.trim(), email: (email || '').trim() },
    });
  } catch (err) {
    console.error('Error registering customer:', err);
    res.status(500).json({ success: false, message: 'Failed to create account' });
  }
});

// POST /api/customer/login — Login with phone + password
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ success: false, message: 'Phone and password are required' });
    }

    const customer = db.prepare('SELECT * FROM customers WHERE phone = ?').get(phone.trim());
    if (!customer) {
      return res.status(401).json({ success: false, message: 'No account found with this phone number' });
    }

    const passwordMatch = await bcrypt.compare(password, customer.password);
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect password' });
    }

    // Generate token
    const token = jwt.sign(
      { id: customer.id, phone: customer.phone, name: customer.name },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      customer: { id: customer.id, name: customer.name, phone: customer.phone, email: customer.email },
    });
  } catch (err) {
    console.error('Error logging in customer:', err);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// GET /api/customer/verify — Verify token and return customer info
router.get('/verify', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const customer = db.prepare('SELECT id, name, phone, email FROM customers WHERE id = ?').get(decoded.id);
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Account not found' });
    }

    res.json({ success: true, customer });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
});

module.exports = router;
