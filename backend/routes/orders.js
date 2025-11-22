import express from 'express';
import { db } from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();

// Create order (farmer)
router.post('/', authRequired, (req, res) => {
  if (req.user.role !== 'farmer') return res.status(403).json({ error: 'Farmers only' });
  const { equipment_id, start_date, end_date } = req.body || {};
  if (!equipment_id || !start_date || !end_date) return res.status(400).json({ error: 'Missing fields' });
  db.run(
    'INSERT INTO orders (farmer_id, equipment_id, start_date, end_date, status) VALUES (?,?,?,?,?)',
    [req.user.id, Number(equipment_id), String(start_date), String(end_date), 'pending'],
    function (err) {
      if (err) return res.status(500).json({ error: 'Create failed' });
      db.get('SELECT * FROM orders WHERE id = ?', [this.lastID], (err2, row) => {
        if (err2) return res.status(500).json({ error: 'Create failed' });
        res.status(201).json(row);
      });
    }
  );
});

// List orders for current user
router.get('/', authRequired, (req, res) => {
  if (req.user.role === 'farmer') {
    db.all('SELECT * FROM orders WHERE farmer_id = ? ORDER BY created_at DESC', [req.user.id], (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to load orders' });
      res.json(rows);
    });
  } else if (req.user.role === 'owner') {
    const sql = `SELECT o.* FROM orders o
      JOIN equipment e ON e.id = o.equipment_id
      WHERE e.owner_id = ?
      ORDER BY o.created_at DESC`;
    db.all(sql, [req.user.id], (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to load orders' });
      res.json(rows);
    });
  } else {
    res.status(403).json({ error: 'Use admin endpoint for all orders' });
  }
});

// Update order status (owner)
router.patch('/:id', authRequired, (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Owners only' });
  const { id } = req.params;
  const { status } = req.body || {};
  const allowed = ['pending', 'accepted', 'rejected', 'completed'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  // ensure order belongs to owner's equipment
  const sql = `SELECT o.* FROM orders o JOIN equipment e ON e.id = o.equipment_id WHERE o.id = ? AND e.owner_id = ?`;
  db.get(sql, [id, req.user.id], (err, order) => {
    if (err) return res.status(500).json({ error: 'Update failed' });
    if (!order) return res.status(404).json({ error: 'Not found' });
    db.run('UPDATE orders SET status = ? WHERE id = ?', [status, id], function (err2) {
      if (err2) return res.status(500).json({ error: 'Update failed' });
      db.get('SELECT * FROM orders WHERE id = ?', [id], (err3, row) => {
        if (err3) return res.status(500).json({ error: 'Update failed' });
        res.json(row);
      });
    });
  });
});

export default router;


