// ARQUIVO: /whatsapp-blast/backend/services/baileys.js
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} from '@whiskeysockets/baileys';
import QRCode from 'qrcode';
import EventEmitter from 'events';
import { existsSync, rmSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pino from 'pino';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SESSIONS_DIR = path.join(__dirname, '../sessions');
mkdirSync(SESSIONS_DIR, { recursive: true });

// Map<connectionId, { id, status, qrCode, socket }>
const connections = new Map();

export const emitter = new EventEmitter();
emitter.setMaxListeners(50);

const silentLogger = pino({ level: 'silent' });

async function startSocket(connectionId) {
  const conn = connections.get(connectionId);
  if (!conn) return;

  // Fecha socket anterior se existir
  if (conn.socket) {
    try { conn.socket.ws?.close(); } catch (_) {}
    conn.socket = null;
  }

  const sessionPath = path.join(SESSIONS_DIR, connectionId);
  mkdirSync(sessionPath, { recursive: true });

  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

  // Busca versão mais recente do WA; usa fallback se falhar
  let waVersion;
  try {
    const { version } = await fetchLatestBaileysVersion();
    waVersion = version;
  } catch (_) {
    console.warn(`[${connectionId}] Não foi possível buscar versão WA, usando padrão`);
  }

  const sock = makeWASocket({
    ...(waVersion && { version: waVersion }),
    auth: state,
    logger: silentLogger,
    printQRInTerminal: false,
    browser: ['WhatsApp Blast', 'Chrome', '120.0'],
    connectTimeoutMs: 30_000,
    retryRequestDelayMs: 2000,
  });

  conn.socket = sock;
  conn.status = 'connecting';

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      try {
        conn.qrCode = await QRCode.toDataURL(qr);
        conn.status = 'qr';
        emitter.emit('qr', { connectionId, qrCode: conn.qrCode });
        console.log(`[${connectionId}] QR code gerado`);
      } catch (err) {
        console.error(`[${connectionId}] Erro ao gerar QR:`, err.message);
      }
    }

    if (connection === 'open') {
      conn.status = 'connected';
      conn.qrCode = null;
      emitter.emit('connected', { connectionId });
      console.log(`[${connectionId}] Conectado!`);
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = statusCode === DisconnectReason.loggedOut;

      conn.status = 'disconnected';
      conn.qrCode = null;
      emitter.emit('disconnected', { connectionId, loggedOut });
      console.log(`[${connectionId}] Desconectado. Code: ${statusCode}. LoggedOut: ${loggedOut}`);

      if (!loggedOut && connections.has(connectionId)) {
        console.log(`[${connectionId}] Reconectando em 4s...`);
        setTimeout(() => startSocket(connectionId), 4000);
      }
    }
  });

  sock.ev.on('creds.update', saveCreds);
}

export async function createConnection(connectionId) {
  if (connections.has(connectionId)) {
    return connections.get(connectionId);
  }

  const conn = { id: connectionId, status: 'connecting', qrCode: null, socket: null };
  connections.set(connectionId, conn);

  await startSocket(connectionId);
  return conn;
}

export function getAllConnections() {
  return Array.from(connections.values()).map(({ id, status, qrCode }) => ({
    id,
    status,
    hasQR: !!qrCode,
  }));
}

export function getQRCode(connectionId) {
  return connections.get(connectionId)?.qrCode ?? null;
}

export function getStatus(connectionId) {
  return connections.get(connectionId)?.status ?? 'not_found';
}

export function getSocket(connectionId) {
  return connections.get(connectionId)?.socket ?? null;
}

export async function deleteConnection(connectionId) {
  const conn = connections.get(connectionId);
  if (!conn) return;

  try { conn.socket?.ws?.close(); } catch (_) {}
  connections.delete(connectionId);

  const sessionPath = path.join(SESSIONS_DIR, connectionId);
  if (existsSync(sessionPath)) {
    rmSync(sessionPath, { recursive: true, force: true });
  }
  console.log(`[${connectionId}] Conexão removida`);
}
