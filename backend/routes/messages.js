// ARQUIVO: /whatsapp-blast/backend/routes/messages.js
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync } from 'fs';
import { addToQueue, getQueueStatus, resetStats } from '../services/queue.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, '../uploads');
mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 64 * 1024 * 1024 }, // 64 MB
});

const router = Router();

// POST /api/messages/blast — enfileira disparo em massa
router.post('/blast', upload.single('media'), (req, res) => {
  try {
    const { connectionId, recipients: recipientsRaw, message, delay } = req.body;

    if (!connectionId) {
      return res.status(400).json({ error: 'connectionId é obrigatório' });
    }

    if (!recipientsRaw) {
      return res.status(400).json({ error: 'recipients é obrigatório' });
    }

    // Aceita string com quebras de linha ou JSON array
    let recipients;
    try {
      recipients = JSON.parse(recipientsRaw);
    } catch (_) {
      recipients = recipientsRaw
        .split(/[\n,]+/)
        .map((n) => n.trim())
        .filter(Boolean);
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: 'Nenhum destinatário válido' });
    }

    if (!message && !req.file) {
      return res.status(400).json({ error: 'Informe mensagem ou arquivo de mídia' });
    }

    addToQueue({
      connectionId,
      recipients,
      message: message || '',
      mediaPath: req.file?.path ?? null,
      mimetype: req.file?.mimetype ?? null,
      originalName: req.file?.originalname ?? null,
      delay: delay ? Number(delay) * 1000 : 3000,
    });

    res.json({ success: true, queued: recipients.length });
  } catch (err) {
    console.error('[POST /messages/blast]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/messages/queue — status atual da fila
router.get('/queue', (_req, res) => {
  res.json(getQueueStatus());
});

// POST /api/messages/queue/reset — zera estatísticas
router.post('/queue/reset', (_req, res) => {
  resetStats();
  res.json({ success: true });
});

export default router;
