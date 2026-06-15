const express = require('express');
const db = require('../database/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/shop — Get shop info (public)
router.get('/', (req, res) => {
  try {
    const shop = db.prepare('SELECT * FROM shop_info WHERE id = 1').get();

    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop info not found' });
    }

    // Parse JSON fields
    const shopInfo = {
      ...shop,
      opening_hours: shop.opening_hours ? JSON.parse(shop.opening_hours) : null,
      social_links: shop.social_links ? JSON.parse(shop.social_links) : null
    };

    res.json({ success: true, shop: shopInfo });
  } catch (err) {
    console.error('Error fetching shop info:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch shop info' });
  }
});

// PUT /api/shop — Update shop info (admin only)
router.put('/', authMiddleware, (req, res) => {
  try {
    const { shop_name, address, phone, email, map_embed, latitude, longitude, opening_hours, social_links } = req.body;

    // Get existing shop info
    const existing = db.prepare('SELECT * FROM shop_info WHERE id = 1').get();

    if (!existing) {
      // Insert if not exists
      const stmt = db.prepare(`
        INSERT INTO shop_info (id, shop_name, address, phone, email, map_embed, latitude, longitude, opening_hours, social_links)
        VALUES (1, @shop_name, @address, @phone, @email, @map_embed, @latitude, @longitude, @opening_hours, @social_links)
      `);

      stmt.run({
        shop_name: shop_name || 'IndeSpice',
        address: address || null,
        phone: phone || null,
        email: email || null,
        map_embed: map_embed || null,
        latitude: latitude !== undefined ? latitude : null,
        longitude: longitude !== undefined ? longitude : null,
        opening_hours: opening_hours ? (typeof opening_hours === 'string' ? opening_hours : JSON.stringify(opening_hours)) : null,
        social_links: social_links ? (typeof social_links === 'string' ? social_links : JSON.stringify(social_links)) : null
      });
    } else {
      // Update existing
      const stmt = db.prepare(`
        UPDATE shop_info
        SET shop_name = @shop_name,
            address = @address,
            phone = @phone,
            email = @email,
            map_embed = @map_embed,
            latitude = @latitude,
            longitude = @longitude,
            opening_hours = @opening_hours,
            social_links = @social_links
        WHERE id = 1
      `);

      stmt.run({
        shop_name: shop_name !== undefined ? shop_name : existing.shop_name,
        address: address !== undefined ? address : existing.address,
        phone: phone !== undefined ? phone : existing.phone,
        email: email !== undefined ? email : existing.email,
        map_embed: map_embed !== undefined ? map_embed : existing.map_embed,
        latitude: latitude !== undefined ? latitude : existing.latitude,
        longitude: longitude !== undefined ? longitude : existing.longitude,
        opening_hours: opening_hours !== undefined
          ? (typeof opening_hours === 'string' ? opening_hours : JSON.stringify(opening_hours))
          : existing.opening_hours,
        social_links: social_links !== undefined
          ? (typeof social_links === 'string' ? social_links : JSON.stringify(social_links))
          : existing.social_links
      });
    }

    // Return updated shop info
    const shop = db.prepare('SELECT * FROM shop_info WHERE id = 1').get();
    const shopInfo = {
      ...shop,
      opening_hours: shop.opening_hours ? JSON.parse(shop.opening_hours) : null,
      social_links: shop.social_links ? JSON.parse(shop.social_links) : null
    };

    res.json({
      success: true,
      message: 'Shop info updated successfully',
      shop: shopInfo
    });
  } catch (err) {
    console.error('Error updating shop info:', err);
    res.status(500).json({ success: false, message: 'Failed to update shop info' });
  }
});

module.exports = router;
