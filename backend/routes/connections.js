// ARQUIVO: /whatsapp-blast/backend/routes/connections.js
import { Router } from 'express';
import { randomUUID } from 'crypto';
import {
  createConnection,
  getAllConnections,
  getQRCode,
  getStatus,
  deleteConnection,
} from '../services/baileys.js';

const router = Router();

// GET /api/connections — lista todas as conexões
router.get('/', (_req, res) => {
  res.json(getAllConnections());
});

// POST /api/connections — cria nova conexão
router.post('/', async (_req, res) => {
  try {
    const connectionId = `conn-${randomUUID().slice(0, 8)}`;
    await createConnection(connectionId);
    res.status(201).json({ connectionId });
  } catch (err) {
    console.error('[POST /connections]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/connections/:id/qr — retorna QR code em base64
router.get('/:id/qr', (req, res) => {
  const qrCode = getQRCode(req.params.id);
  if (!qrCode) {
    return res.status(404).json({ qrCode: null, message: 'QR não disponível' });
  }
  res.json({ qrCode });
});

// GET /api/connections/:id/status — retorna status atual
router.get('/:id/status', (req, res) => {
  const status = getStatus(req.params.id);
  res.json({ status });
});

// DELETE /api/connections/:id — desconecta e remove sessão
router.delete('/:id', async (req, res) => {
  try {
    await deleteConnection(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error('[DELETE /connections/:id]', err.message);
    res.status(500).json({ error: err.message });
  }
});

export default router;
