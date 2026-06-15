const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../database/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// GET /api/products — List all products with optional filters
router.get('/', (req, res) => {
  try {
    const { category, search } = req.query;

    let query = 'SELECT * FROM products WHERE 1=1';
    const params = {};

    if (category) {
      query += ' AND category = @category';
      params.category = category;
    }

    if (search) {
      query += ' AND (name LIKE @search OR description LIKE @search)';
      params.search = `%${search}%`;
    }

    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    const products = stmt.all(params);

    res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch products' });
  }
});

// GET /api/products/:id — Get single product
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, product });
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch product' });
  }
});

// POST /api/products — Create product (admin only)
router.post('/', authMiddleware, upload.single('image'), (req, res) => {
  try {
    const { name, description, category, price, unit, stock, featured } = req.body;

    if (!name || !category || !price || !unit) {
      return res.status(400).json({
        success: false,
        message: 'Name, category, price, and unit are required'
      });
    }

    const validCategories = ['spice', 'dry_fruit', 'seed'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Category must be one of: spice, dry_fruit, seed'
      });
    }

    const image = req.file ? req.file.filename : null;

    const stmt = db.prepare(`
      INSERT INTO products (name, description, category, price, unit, stock, image, featured)
      VALUES (@name, @description, @category, @price, @unit, @stock, @image, @featured)
    `);

    const result = stmt.run({
      name,
      description: description || null,
      category,
      price: parseFloat(price),
      unit,
      stock: stock ? parseInt(stock) : 100,
      image,
      featured: featured ? parseInt(featured) : 0
    });

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (err) {
    console.error('Error creating product:', err);
    res.status(500).json({ success: false, message: 'Failed to create product' });
  }
});

// PUT /api/products/:id — Update product (admin only)
router.put('/:id', authMiddleware, upload.single('image'), (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { name, description, category, price, unit, stock, featured } = req.body;

    if (category) {
      const validCategories = ['spice', 'dry_fruit', 'seed'];
      if (!validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: 'Category must be one of: spice, dry_fruit, seed'
        });
      }
    }

    let image = existing.image;
    if (req.file) {
      // Delete old image if it exists and is not a seed image
      if (existing.image) {
        const oldImagePath = path.join(__dirname, '..', 'uploads', existing.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      image = req.file.filename;
    }

    const stmt = db.prepare(`
      UPDATE products
      SET name = @name,
          description = @description,
          category = @category,
          price = @price,
          unit = @unit,
          stock = @stock,
          image = @image,
          featured = @featured
      WHERE id = @id
    `);

    stmt.run({
      id: parseInt(id),
      name: name || existing.name,
      description: description !== undefined ? description : existing.description,
      category: category || existing.category,
      price: price ? parseFloat(price) : existing.price,
      unit: unit || existing.unit,
      stock: stock !== undefined ? parseInt(stock) : existing.stock,
      image,
      featured: featured !== undefined ? parseInt(featured) : existing.featured
    });

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ success: false, message: 'Failed to update product' });
  }
});

// DELETE /api/products/:id — Delete product (admin only)
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Delete image file if it exists
    if (existing.image) {
      const imagePath = path.join(__dirname, '..', 'uploads', existing.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    db.prepare('DELETE FROM products WHERE id = ?').run(id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ success: false, message: 'Failed to delete product' });
  }
});

module.exports = router;
