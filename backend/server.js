import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import './db.js';
import authRoutes from './routes/auth.js';
import equipmentRoutes from './routes/equipment.js';
import ordersRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/', (req, res) => {
  res.json({ ok: true, name: 'Farmer Mate API' });
});

app.use('/auth', authRoutes);
app.use('/equipment', equipmentRoutes);
app.use('/orders', ordersRoutes);
app.use('/admin', adminRoutes);

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  // eslint-disable-next-line no-console
  console.log(`Farmer Mate API listening on http://${HOST}:${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`Local access: http://localhost:${PORT}`);
});


