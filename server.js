const express = require('express');
const path = require('path');
const store = require('./lib/store');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Seed data
const SEED_MENUS = [
  { name: 'Espresso', description: 'Rich single-origin shot', priceKsh: 250, category: 'coffee' },
  { name: 'Cappuccino', description: 'Espresso with steamed milk foam', priceKsh: 350, category: 'coffee' },
  { name: 'Pain au chocolat', description: 'Buttery croissant with dark chocolate', priceKsh: 400, category: 'pastries' }
];
const SEED_ORDERS = [
  { customerName: 'Grace', phone: '0712345678', items: ['Espresso'], totalKsh: 250, status: 'placed' },
  { customerName: 'Samuel', phone: '0723456789', items: ['Cappuccino', 'Pain au chocolat'], totalKsh: 750, status: 'brewing' },
  { customerName: 'Amina', phone: '0734567890', items: ['Espresso', 'Pain au chocolat'], totalKsh: 650, status: 'ready' }
];

const menus = store.collection('menus');
const orders = store.collection('orders');

async function start() {
  await menus.init(SEED_MENUS);
  await orders.init(SEED_ORDERS);

  // Health
  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  // Menus
  app.get('/api/menus', async (req, res) => {
    try {
      const items = await menus.list();
      res.json(items);
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  app.post('/api/menus', async (req, res) => {
    try {
      const { name, description, priceKsh, category } = req.body;
      const item = await menus.create({ name, description, priceKsh, category });
      res.status(201).json(item);
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  app.get('/api/menus/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const item = await menus.get(id);
      if (!item) return res.status(404).json({ error: 'not found' });
      res.json(item);
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  app.put('/api/menus/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { name, description, priceKsh, category } = req.body;
      const item = await menus.update(id, { name, description, priceKsh, category });
      if (!item) return res.status(404).json({ error: 'not found' });
      res.json(item);
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  app.delete('/api/menus/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const removed = await menus.remove(id);
      if (!removed) return res.status(404).json({ error: 'not found' });
      res.status(204).end();
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  // Orders
  app.get('/api/orders', async (req, res) => {
    try {
      const items = await orders.list();
      res.json(items);
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  app.post('/api/orders', async (req, res) => {
    try {
      const { customerName, phone, items, totalKsh, status } = req.body;
      const order = await orders.create({ customerName, phone, items, totalKsh, status });
      res.status(201).json(order);
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  app.get('/api/orders/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const order = await orders.get(id);
      if (!order) return res.status(404).json({ error: 'not found' });
      res.json(order);
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  app.patch('/api/orders/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { status } = req.body;
      const order = await orders.update(id, { status });
      if (!order) return res.status(404).json({ error: 'not found' });
      res.json(order);
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  app.delete('/api/orders/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const removed = await orders.remove(id);
      if (!removed) return res.status(404).json({ error: 'not found' });
      res.status(204).end();
    } catch (e) {
      res.status(500).json({ error: 'internal error' });
    }
  });

  // Catch unknown API routes
  app.use('/api/*', (req, res) => {
    res.status(404).json({ error: 'not found' });
  });

  // Start server
  app.listen(PORT, () => {
    console.log(`Kahawa House server running on port ${PORT}`);
  });
}

start().catch(err => {
  console.error('Startup error:', err);
  process.exit(1);
});

// Safety net added by Agent Bera: a throwing handler must not kill the app.
process.on('unhandledRejection', (e) => { console.error('[unhandledRejection]', e && e.message); });
