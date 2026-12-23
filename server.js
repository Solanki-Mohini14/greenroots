import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase } from './server/utils/dbRepository.js';
import authRoutes from './server/routes/authRoutes.js';
import productRoutes from './server/routes/productRoutes.js';
import cartRoutes from './server/routes/cartRoutes.js';
import orderRoutes from './server/routes/orderRoutes.js';
import plantCareRoutes from './server/routes/plantCareRoutes.js';
import newsletterRoutes from './server/routes/newsletterRoutes.js';
import adminRoutes from './server/routes/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  await connectDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Serve uploaded product images & static public files
  const publicDir = path.resolve(__dirname, 'public');
  app.use('/uploads', express.static(path.join(publicDir, 'uploads')));

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api', orderRoutes);
  app.use('/api/plant-care', plantCareRoutes);
  app.use('/api', newsletterRoutes);
  app.use('/api/admin', adminRoutes);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'GreenRoots API' });
  });

  app.get('/api/download-zip', (_req, res) => {
    const zipPath = path.join(publicDir, 'greenroots-ecommerce.zip');
    if (!fs.existsSync(zipPath)) {
      return res.status(404).json({ success: false, message: 'Project zip archive not found.' });
    }
    res.download(zipPath, 'greenroots-ecommerce.zip');
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GreenRoots server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start GreenRoots server:', err);
  process.exit(1);
});
