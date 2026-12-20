import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { attachClientId } from './middleware/clientMiddleware.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import profileRoutes from './routes/profileRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import flashcardRoutes from './routes/flashcardRoutes.js';
import testRoutes from './routes/testRoutes.js';

dotenv.config();

const app = express();

// Middlewares
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(attachClientId);

// Healthcheck Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    storage: 'local-json-file',
    access: 'open-public',
    message: 'CogniSpark AI Flashcard & Quiz API is running without a database!',
    timestamp: new Date().toISOString(),
  });
});

// Open API Routes (no login or demo account required)
app.use('/api/profile', profileRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/flashcards', flashcardRoutes);
app.use('/api/tests', testRoutes);

// Error Middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CogniSpark server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`API Base URL: http://localhost:${PORT}/api (database-free, open access)`);
});

export default app;
