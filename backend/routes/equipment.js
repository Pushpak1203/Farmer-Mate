import express from 'express';
import { db } from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = express.Router();

// List all equipment (simple filters later)
router.get('/', (req, res) => {
  const { owner } = req.query;
  let sql = 'SELECT * FROM equipment ORDER BY created_at DESC';
  const params = [];
  if (owner === 'me') {
    return res.status(400).json({ error: 'Auth required for owner=me' });
  }
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load equipment' });
    res.json(rows);
  });
});

// List equipment for current owner
router.get('/mine', authRequired, (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Owners only' });
  db.all('SELECT * FROM equipment WHERE owner_id = ? ORDER BY created_at DESC', [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load equipment' });
    res.json(rows);
  });
});

// Create equipment (owner)
router.post('/', authRequired, (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Owners only' });
  const { title, category, price_per_day, image_base64, description } = req.body || {};
  if (!title || !price_per_day) return res.status(400).json({ error: 'Missing title or price' });
  db.run(
    'INSERT INTO equipment (owner_id, title, category, price_per_day, image_base64, description) VALUES (?,?,?,?,?,?)',
    [req.user.id, title.trim(), category || '', Number(price_per_day), image_base64 || '', description || ''],
    function (err) {
      if (err) return res.status(500).json({ error: 'Create failed' });
      db.get('SELECT * FROM equipment WHERE id = ?', [this.lastID], (err2, row) => {
        if (err2) return res.status(500).json({ error: 'Create failed' });
        res.status(201).json(row);
      });
    }
  );
});

// Delete equipment (owner)
router.delete('/:id', authRequired, (req, res) => {
  if (req.user.role !== 'owner') return res.status(403).json({ error: 'Owners only' });
  const { id } = req.params;
  db.get('SELECT * FROM equipment WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Delete failed' });
    if (!row) return res.status(404).json({ error: 'Not found' });
    if (row.owner_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    db.run('DELETE FROM equipment WHERE id = ?', [id], function (err2) {
      if (err2) return res.status(500).json({ error: 'Delete failed' });
      res.json({ success: true });
    });
  });
});

export default router;


