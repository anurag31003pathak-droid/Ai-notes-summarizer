import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, getDbMode } from './config/db.js';
import { getAiMode } from './services/aiService.js';
import authRoutes from './routes/authRoutes.js';
import notesRoutes from './routes/notesRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import summaryRoutes from './routes/summaryRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

app.get('/api/health', (req, res) => {
  const dbMode = getDbMode();
  const aiMode = getAiMode();
  res.json({
    status: 'ok',
    service: 'AI Notes Summarizer API',
    dbMode,
    aiMode,
    isDemoMode: dbMode === 'demo' || aiMode === 'demo',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/summaries', summaryRoutes);

const frontendDistPath = path.resolve(__dirname, '../frontend/dist');
if (fs.existsSync(path.join(frontendDistPath, 'index.html'))) {
  app.use(express.static(frontendDistPath));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[Server] AI Notes Summarizer backend running on http://localhost:${PORT}`);
    console.log(`[Mode] Database: ${getDbMode().toUpperCase()} | AI Engine: ${getAiMode().toUpperCase()}`);
  });
};

startServer();
