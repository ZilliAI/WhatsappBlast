// ARQUIVO: /whatsapp-blast/backend/services/queue.js
import { readFileSync, existsSync, unlinkSync } from 'fs';
import path from 'path';
import { getSocket } from './baileys.js';

const state = {
  queue: [],      // tarefas pendentes
  isProcessing: false,
  current: null,  // { connectionId, recipient, total, index }
  stats: { total: 0, sent: 0, failed: 0, errors: [] },
};

function formatJID(number) {
  // Remove tudo que não for dígito
  const clean = number.replace(/\D/g, '');
  if (clean.length < 10 || clean.length > 15) return null;
  return `${clean}@s.whatsapp.net`;
}

function detectMediaType(mimetype) {
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype.startsWith('audio/')) return 'audio';
  return 'document';
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendOne(sock, jid, message, mediaPath, mimetype, originalName) {
  if (mediaPath && existsSync(mediaPath)) {
    const fileBuffer = readFileSync(mediaPath);
    const mediaType = detectMediaType(mimetype);

    if (mediaType === 'image') {
      await sock.sendMessage(jid, { image: fileBuffer, caption: message || '' });
    } else if (mediaType === 'video') {
      await sock.sendMessage(jid, { video: fileBuffer, caption: message || '' });
    } else if (mediaType === 'audio') {
      await sock.sendMessage(jid, { audio: fileBuffer, mimetype, ptt: false });
    } else {
      // document
      await sock.sendMessage(jid, {
        document: fileBuffer,
        mimetype,
        fileName: originalName || path.basename(mediaPath),
        caption: message || '',
      });
    }
  } else if (message) {
    await sock.sendMessage(jid, { text: message });
  }
}

async function processQueue() {
  if (state.isProcessing || state.queue.length === 0) return;
  state.isProcessing = true;

  while (state.queue.length > 0) {
    const task = state.queue[0];
    const { connectionId, recipients, message, mediaPath, mimetype, originalName, delay } = task;

    const sock = getSocket(connectionId);
    if (!sock) {
      console.error(`[queue] Socket não encontrado para conexão ${connectionId}. Abortando tarefa.`);
      state.queue.shift();
      state.stats.failed += recipients.length;
      state.stats.errors.push(`Conexão ${connectionId} não encontrada`);
      continue;
    }

    const total = recipients.length;
    let taskIndex = 0;

    for (const number of recipients) {
      taskIndex++;
      state.current = { connectionId, recipient: number, index: taskIndex, total };

      const jid = formatJID(number);
      if (!jid) {
        console.warn(`[queue] Número inválido ignorado: ${number}`);
        state.stats.failed++;
        state.stats.errors.push(`Número inválido: ${number}`);
        continue;
      }

      try {
        await sendOne(sock, jid, message, mediaPath, mimetype, originalName);
        state.stats.sent++;
        console.log(`[queue] ✓ Enviado para ${number} (${taskIndex}/${total})`);
      } catch (err) {
        state.stats.failed++;
        state.stats.errors.push(`Erro ao enviar para ${number}: ${err.message}`);
        console.error(`[queue] ✗ Falha ao enviar para ${number}: ${err.message}`);
      }

      // Delay entre mensagens (exceto após a última)
      if (taskIndex < total || state.queue.length > 1) {
        await sleep(delay);
      }
    }

    // Limpa arquivo de mídia após processar a tarefa
    if (mediaPath && existsSync(mediaPath)) {
      try { unlinkSync(mediaPath); } catch (_) {}
    }

    state.queue.shift();
  }

  state.current = null;
  state.isProcessing = false;
}

export function addToQueue({ connectionId, recipients, message, mediaPath, mimetype, originalName, delay = 3000 }) {
  const validDelay = Math.max(1000, Number(delay) || 3000); // mínimo 1s

  state.stats = { total: state.stats.total + recipients.length, sent: state.stats.sent, failed: state.stats.failed, errors: state.stats.errors };

  state.queue.push({ connectionId, recipients, message, mediaPath, mimetype, originalName, delay: validDelay });

  console.log(`[queue] ${recipients.length} destinatário(s) adicionado(s). Fila total: ${state.queue.length} tarefa(s)`);

  // Inicia processamento de forma assíncrona
  processQueue().catch((err) => console.error('[queue] Erro inesperado:', err.message));
}

export function getQueueStatus() {
  return {
    isProcessing: state.isProcessing,
    pendingTasks: state.queue.length,
    current: state.current,
    stats: { ...state.stats },
  };
}

export function resetStats() {
  state.stats = { total: 0, sent: 0, failed: 0, errors: [] };
}
