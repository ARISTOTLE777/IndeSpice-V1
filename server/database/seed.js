const db = require('./db');

console.log('Seeding IndeSpice database...\n');

// Clear existing data
db.exec('DELETE FROM products');
db.exec('DELETE FROM shop_info');

// Reset autoincrement counters (may not exist on fresh DB)
try { db.exec("DELETE FROM sqlite_sequence WHERE name='products'"); } catch(e) {}

console.log('Cleared existing data.');

// Insert products
const insertProduct = db.prepare(`
  INSERT INTO products (name, description, category, price, unit, stock, image, featured)
  VALUES (@name, @description, @category, @price, @unit, @stock, @image, @featured)
`);

const products = [
  {
    name: 'Kashmiri Red Chilli',
    description: 'Vibrant red Kashmiri chillies known for their rich color and mild heat. Perfect for curries, tandoori dishes, and adding a beautiful red hue to any recipe.',
    category: 'spice',
    price: 180,
    unit: 'per 100g',
    stock: 150,
    image: 'kashmiri-red-chilli.jpg',
    featured: 1
  },
  {
    name: 'Turmeric Powder',
    description: 'Pure organic turmeric powder with high curcumin content. Known for its anti-inflammatory properties and deep golden color. A kitchen essential.',
    category: 'spice',
    price: 120,
    unit: 'per 100g',
    stock: 200,
    image: 'turmeric-powder.jpg',
    featured: 1
  },
  {
    name: 'Whole Black Pepper',
    description: 'Premium Malabar black peppercorns, hand-picked and sun-dried. Bold, pungent flavor that elevates any dish. The king of spices.',
    category: 'spice',
    price: 250,
    unit: 'per 100g',
    stock: 120,
    image: 'whole-black-pepper.jpg',
    featured: 1
  },
  {
    name: 'Premium Medjool Dates',
    description: "Large, soft, and incredibly sweet Medjool dates sourced from the finest farms. Nature's candy — perfect for snacking or desserts.",
    category: 'dry_fruit',
    price: 350,
    unit: 'per 250g',
    stock: 80,
    image: 'premium-medjool-dates.jpg',
    featured: 1
  },
  {
    name: 'California Almonds',
    description: 'Premium grade California almonds, crunchy and packed with nutrients. Rich in vitamin E, protein, and healthy fats. Perfect for daily consumption.',
    category: 'dry_fruit',
    price: 699,
    unit: 'per 250g',
    stock: 100,
    image: 'california-almonds.jpg',
    featured: 1
  }
];

const insertMany = db.transaction((items) => {
  for (const item of items) {
    insertProduct.run(item);
  }
});

insertMany(products);
console.log(`Inserted ${products.length} products.`);

// Insert default shop info
const insertShop = db.prepare(`
  INSERT OR REPLACE INTO shop_info (id, shop_name, address, phone, email, latitude, longitude, opening_hours, social_links)
  VALUES (1, @shop_name, @address, @phone, @email, @latitude, @longitude, @opening_hours, @social_links)
`);

insertShop.run({
  shop_name: 'IndeSpice - Premium Spices & Dry Fruits',
  address: 'Shop No. 42, Chandni Chowk, Old Delhi, Delhi 110006',
  phone: '+91 98765 43210',
  email: 'contact@indespice.com',
  latitude: 28.6506,
  longitude: 77.2334,
  opening_hours: JSON.stringify({
    monday: '9:00 AM - 8:00 PM',
    tuesday: '9:00 AM - 8:00 PM',
    wednesday: '9:00 AM - 8:00 PM',
    thursday: '9:00 AM - 8:00 PM',
    friday: '9:00 AM - 8:00 PM',
    saturday: '9:00 AM - 8:00 PM',
    sunday: '10:00 AM - 6:00 PM'
  }),
  social_links: JSON.stringify({
    instagram: 'https://instagram.com/indespice',
    facebook: 'https://facebook.com/indespice',
    twitter: 'https://twitter.com/indespice'
  })
});

console.log('Inserted shop info.');
console.log('\n✅ Database seeded successfully!');
