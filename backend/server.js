// ARQUIVO: /whatsapp-blast/backend/server.js
import express from 'express';
import cors from 'cors';
import { mkdirSync } from 'fs';
import connectionsRouter from './routes/connections.js';
import messagesRouter from './routes/messages.js';

const HOST = '192.168.100.22';
const PORT = 3001;
const FRONTEND_ORIGIN = `http://${HOST}:5173`;

// Garante que pastas necessárias existam
mkdirSync('./sessions', { recursive: true });
mkdirSync('./uploads', { recursive: true });

const app = express();

app.use(cors({
  origin: FRONTEND_ORIGIN,
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/connections', connectionsRouter);
app.use('/api/messages', messagesRouter);

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: Date.now() }));

// 404 genérico para rotas desconhecidas
app.use((_req, res) => res.status(404).json({ error: 'Rota não encontrada' }));

app.listen(PORT, HOST, () => {
  console.log(`Backend rodando em http://${HOST}:${PORT}`);
  console.log(`CORS permitido para: ${FRONTEND_ORIGIN}`);
});
