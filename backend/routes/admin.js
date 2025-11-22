import express from 'express';
import { db } from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Admin: list pending owners
router.get('/pending-owners', authRequired, requireRole(['admin']), (req, res) => {
  db.all("SELECT id, name, email, approved FROM users WHERE role='owner' AND approved != 1 ORDER BY created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load' });
    res.json(rows);
  });
});

// Admin: approve/reject owner
router.post('/approve/:id', authRequired, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  const { approved } = req.body || {};
  const val = approved ? 1 : 0;
  db.run('UPDATE users SET approved = ? WHERE id = ? AND role = "owner"', [val, id], function (err) {
    if (err) return res.status(500).json({ error: 'Update failed' });
    db.get('SELECT id, name, email, role, approved FROM users WHERE id = ?', [id], (err2, row) => {
      if (err2) return res.status(500).json({ error: 'Update failed' });
      res.json(row || { success: true });
    });
  });
});

// Admin: list users
router.get('/users', authRequired, requireRole(['admin']), (req, res) => {
  db.all('SELECT id, name, email, role, approved, created_at FROM users ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load users' });
    res.json(rows);
  });
});

// Admin: list all orders
router.get('/orders', authRequired, requireRole(['admin']), (req, res) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load orders' });
    res.json(rows);
  });
});

export default router;


