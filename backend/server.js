// backend/server.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import businessRoutes from './routes/businessRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import ratingRoutes from './routes/ratingRoutes.js';

dotenv.config();
connectDB();

const app = express();

// --- CORS configuration ---
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));
app.use(express.json());

// --- Health check endpoint ---
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// --- API routes ---
app.use('/api/users', userRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/businesses/:id/comments', commentRoutes);
app.use('/api/businesses/:id/ratings', ratingRoutes);

// --- Serve frontend static files and SPA fallback ---

// Resolve paths for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ⚙️ Using Vite → build output folder = frontend/dist
const frontendPath = path.join(__dirname, '../frontend/dist');

// Serve static files
app.use(express.static(frontendPath));

// Catch-all for client-side routes (Express v5 compatible)
// This regex means: any route that starts with '/' but NOT with '/api'
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'), (err) => {
    if (err) {
      console.error('Error sending index.html:', err);
      res
        .status(500)
        .send('Frontend build not found. Please run `npm run build` inside the frontend folder.');
    }
  });
});

// --- Start the server ---
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
