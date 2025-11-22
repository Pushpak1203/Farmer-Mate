import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_farmer_mate_secret';

function signToken(user) {
  const payload = { id: user.id, role: user.role, name: user.name, email: user.email };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

router.post('/register', (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password || !role) return res.status(400).json({ error: 'Missing fields' });
  if (!['owner', 'farmer'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  const password_hash = bcrypt.hashSync(password, 10);
  const approved = role === 'farmer' ? 1 : 0;
  db.run(
    'INSERT INTO users (name, email, password_hash, role, approved) VALUES (?,?,?,?,?)',
    [name.trim(), email.trim().toLowerCase(), password_hash, role, approved],
    function (err) {
      if (err) {
        if (String(err.message).includes('UNIQUE')) {
          return res.status(409).json({ error: 'Email already registered' });
        }
        return res.status(500).json({ error: 'Registration failed' });
      }
      const user = { id: this.lastID, name, email, role, approved };
      if (approved) {
        const token = signToken(user);
        return res.json({ user, token });
      } else {
        return res.json({ user, message: 'Registration successful. Awaiting admin approval.' });
      }
    }
  );
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });
  db.get('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()], (err, user) => {
    if (err) return res.status(500).json({ error: 'Login failed' });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = bcrypt.compareSync(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    if (user.role === 'owner' && user.approved !== 1) {
      return res.status(403).json({ error: 'Owner not approved yet' });
    }
    const token = signToken(user);
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, approved: user.approved };
    return res.json({ user: safeUser, token });
  });
});

export default router;


